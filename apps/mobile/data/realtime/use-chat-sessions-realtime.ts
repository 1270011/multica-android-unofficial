/**
 * Chat sessions list-level realtime — Layer 3.
 *
 * Mounted globally in workspace `_layout.tsx` via `<RealtimeSubscriptions />`.
 * Keeps the chatKeys.sessions(wsId) cache fresh regardless of which tab
 * the user is on — so when they DO open Chat tab, the dropdown / sheet
 * already reflects reality (latest titles, has_unread flags, deletions).
 *
 * Events handled here are listing-level only — per-session events
 * (chat:message, task:*) belong in `use-chat-session-realtime.ts` because
 * they target a specific session id known only inside the chat screen.
 */
import { useQueryClient } from "@tanstack/react-query";
import { chatKeys } from "@/data/queries/chat";
import { useWSSubscriptions } from "@/lib/use-ws-subscriptions";
import { applySessionUpdated, dropSessionFromList } from "./chat-ws-updaters";
import { markChatMessagesStale } from "./live-refresh";

export function useChatSessionsRealtime() {
  const qc = useQueryClient();

  useWSSubscriptions(
    (ws, wsId) => {
      const invalidateSessions = () =>
        qc.invalidateQueries({ queryKey: chatKeys.sessions(wsId) });

      return [
        // chat:done flips `has_unread` server-side; refetch so the dot shows
        // even when the user isn't in the chat screen.
        ws.on("chat:done", (payload) => {
          invalidateSessions();
          // The open session is patched by useChatSessionRealtime; a closed
          // one must not reopen on its cached (Infinity-stale) messages.
          markChatMessagesStale(qc, payload.chat_session_id);
        }),
        // A message sent from another device (or the web) moves the session
        // up and changes its preview, and a closed session's message cache
        // is now behind.
        ws.on("chat:message", (payload) => {
          invalidateSessions();
          markChatMessagesStale(qc, payload.chat_session_id);
        }),
        // Cancellation may delete a queued prompt or append "Stopped.", both
        // of which change the session preview.
        ws.on("task:cancelled", invalidateSessions),
        ws.on("chat:cancel_finalized", invalidateSessions),
        // chat:session_read clears the unread flag (could be triggered from
        // web/desktop on the same account).
        ws.on("chat:session_read", invalidateSessions),
        // A channel /new creates a visible session without navigating this
        // device; refresh the list and leave the current screen untouched.
        ws.on("chat:session_created", (payload) => {
          if (payload.workspace_id === wsId) invalidateSessions();
        }),
        // chat:session_updated has no formal payload type yet — server
        // emits {chat_session_id, title, pinned?, status?, updated_at}
        // (protocol.ChatSessionUpdatedPayload). Narrow inline.
        ws.on("chat:session_updated", (p) => {
          applySessionUpdated(
            qc,
            wsId,
            p as Parameters<typeof applySessionUpdated>[2],
          );
        }),
        ws.on("chat:session_deleted", (payload) => {
          dropSessionFromList(qc, wsId, payload);
        }),
        // Reconnect: we may have missed events while disconnected — also
        // archive/restore from another device.
        ws.onReconnect(() => {
          invalidateSessions();
          // Every session's messages may have missed events; only the open
          // one refetches now, the rest on their next open.
          qc.invalidateQueries({ queryKey: ["chat", "messages"] });
          qc.invalidateQueries({ queryKey: ["chat", "pending-task"] });
          qc.invalidateQueries({ queryKey: chatKeys.archivedSessions(wsId) });
        }),
      ];
    },
    [qc],
  );
}
