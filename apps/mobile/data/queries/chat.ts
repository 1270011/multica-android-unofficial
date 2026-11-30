/**
 * Chat query keys + queryOptions factories.
 *
 * Keys:
 *   - sessions(wsId)        → ChatSession[] for the workspace dropdown / sheet
 *   - messages(sessionId)   → ChatMessage[] for the active session
 *   - pendingTask(sessionId)→ ChatPendingTask, populated when an agent task is
 *                             in flight; refreshed on terminal task events
 *
 * Same shape as web's `chatKeys` in packages/core/chat/queries.ts (mobile
 * owns its own copy per the "mirror, don't import" rule in apps/mobile/CLAUDE.md).
 *
 * Base caches use `staleTime: Infinity` and WS updates. The run detail
 * overrides freshness to backfill whenever its selected task becomes active.
 * Reconnect invalidates are scoped to each owning realtime hook.
 */
import { queryOptions } from "@tanstack/react-query";
import type { TaskMessagePayload } from "@multica/core/types";
import type { ChatSession } from "@multica/core/types";

import { api } from "@/data/api";

export const chatKeys = {
  all: (wsId: string | null) => ["chat", wsId] as const,
  sessions: (wsId: string | null) =>
    [...chatKeys.all(wsId), "sessions"] as const,
  /** Archived sessions, shown on demand in the session sheet. Fetched via
   *  `?status=all` and filtered here; separate from `sessions` (active only)
   *  so the default list keeps its existing shape. */
  archivedSessions: (wsId: string | null) =>
    [...chatKeys.all(wsId), "sessions-archived"] as const,
  /** One session read on its own: the open chat when it is in neither list
   *  cache (archived and the Archive view never opened, deep link), and the
   *  rename sheet. Prefix `session` for invalidating all of them. */
  session: (wsId: string | null, id: string) =>
    [...chatKeys.all(wsId), "session", id] as const,
  sessionPrefix: (wsId: string | null) => [...chatKeys.all(wsId), "session"] as const,
  messages: (sessionId: string) => ["chat", "messages", sessionId] as const,
  pendingTask: (sessionId: string) =>
    ["chat", "pending-task", sessionId] as const,
  /** Per-task live execution timeline (thinking / tool_use / tool_result /
   *  text / error rows). Cache is workspace-agnostic — keyed only on
   *  `taskId` — matching web's `chatKeys.taskMessages` shape so future
   *  cross-feature consumers (issue agent cards) can share the cache.
   *  `task:message` WS events append rows in place; once the task
   *  completes the cache stays warm so the persisted assistant message
   *  can render the same trace without refetching. */
  taskMessages: (taskId: string) => ["task-messages", taskId] as const,
};

// UUID gate mirrors `packages/core/chat/queries.ts`: optimistic task ids
// (`optimistic-…`) are not real backend rows, so the query must be
// disabled until we have a server-issued UUID. Returning the cache for
// an optimistic id would 404 the API.
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isTaskMessageTaskId(
  taskId: string | null | undefined,
): taskId is string {
  return typeof taskId === "string" && UUID_PATTERN.test(taskId);
}

export const chatSessionsOptions = (wsId: string | null) =>
  queryOptions({
    queryKey: chatKeys.sessions(wsId),
    queryFn: ({ signal }) => api.listChatSessions({ signal }),
    enabled: !!wsId,
    staleTime: Infinity,
  });

export const chatMessagesOptions = (sessionId: string | null) =>
  queryOptions({
    queryKey: chatKeys.messages(sessionId ?? ""),
    queryFn: ({ signal }) => api.listChatMessages(sessionId!, { signal }),
    enabled: !!sessionId,
    staleTime: Infinity,
  });

export const pendingChatTaskOptions = (sessionId: string | null) =>
  queryOptions({
    queryKey: chatKeys.pendingTask(sessionId ?? ""),
    queryFn: ({ signal }) => api.getPendingChatTask(sessionId!, { signal }),
    enabled: !!sessionId,
    staleTime: Infinity,
  });

export const taskMessagesOptions = (taskId: string | null | undefined) =>
  queryOptions({
    queryKey: chatKeys.taskMessages(taskId ?? ""),
    queryFn: ({ signal }) => api.listTaskMessages(taskId!, { signal }),
    enabled: isTaskMessageTaskId(taskId),
    staleTime: Infinity,
    // A backfill can snapshot before a live frame is persisted. Keep both
    // sets of seqs so its later response cannot erase the realtime tail.
    structuralSharing: (previous, incoming) => {
      const existing = previous as TaskMessagePayload[] | undefined;
      const bySeq = new Map(
        (existing ?? []).map((m) => [m.seq, m]),
      );
      let changed = !existing;
      for (const message of incoming as TaskMessagePayload[]) {
        if (bySeq.get(message.seq) !== message) changed = true;
        bySeq.set(message.seq, message);
      }
      if (!changed) return existing!;
      return [...bySeq.values()].sort((a, b) => a.seq - b.seq);
    },
  });

export const runTranscriptMessagesOptions = (taskId: string | null | undefined) =>
  queryOptions({
    ...taskMessagesOptions(taskId),
    // A cached cancelled run may predate the final flush. Also backfill when
    // the initial issue/task lookup resolves after this observer mounted.
    staleTime: 0,
  });

export const archivedChatSessionsOptions = (wsId: string | null) =>
  queryOptions({
    queryKey: chatKeys.archivedSessions(wsId),
    queryFn: async ({ signal }) =>
      selectArchivedSessions(await api.listChatSessions({ signal, status: "all" })),
    enabled: !!wsId,
  });

export function selectArchivedSessions(sessions: ChatSession[]): ChatSession[] {
  return sessions.filter((s) => s.status === "archived");
}

/** Single chat session. Only real ids hit the API. */
export const chatSessionOptions = (wsId: string | null, id: string | null) =>
  queryOptions({
    queryKey: chatKeys.session(wsId, id ?? ""),
    queryFn: ({ signal }) => api.getChatSession(id!, { signal }),
    enabled: !!wsId && !!id && UUID_PATTERN.test(id),
  });
