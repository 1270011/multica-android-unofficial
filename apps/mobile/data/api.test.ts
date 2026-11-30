// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./api";

// The base URL comes from the user's server setup at request time; the real
// store pulls in expo-secure-store, so stub the sync getters the client uses.
vi.mock("@/data/server-config-store", () => ({
  getServerBaseUrl: () => "https://api.example.test",
  getCfAccessHeaders: () => ({}),
}));
vi.mock("@/lib/client-os", () => ({ CLIENT_OS: "android" }));

// The real store pulls in expo-secure-store; the client only needs the slug.
vi.mock("@/data/workspace-store", () => ({ getCurrentSlug: () => null }));

describe("api.listAgents", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [undefined, "/api/agents"],
    [{ includeArchived: false }, "/api/agents"],
    [{ includeArchived: true }, "/api/agents?include_archived=true"],
  ])("with %j requests %s", async (opts, path) => {
    const fetchMock = vi.fn(async () => Response.json([]));
    vi.stubGlobal("fetch", fetchMock);
    await expect(api.listAgents(opts)).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`https://api.example.test${path}`, expect.any(Object));
  });
});

// The server leaves guests out of the member list unless the caller declares
// it can render them; useIsGuest reads the caller's own row from that list.
describe("api.listMembers", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("advertises the guest capability", async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => Response.json([]));
    vi.stubGlobal("fetch", fetchMock);
    await api.listMembers("ws-1");
    const headers = fetchMock.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers["X-Client-Capabilities"]).toBe("workspace-guests-v1");
  });
});

describe("api.deleteComment", () => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));

  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // #8296: servers that keep a deleted comment's replies also route
  // /keep-replies; older servers do not, so a keep-replies delete that reaches
  // one fails instead of deleting the replies too.
  it.each([
    [{ keepReplies: true }, "https://api.example.test/api/comments/comment-1/keep-replies"],
    [{ keepReplies: false }, "https://api.example.test/api/comments/comment-1"],
    [undefined, "https://api.example.test/api/comments/comment-1"],
  ])("with %j sends DELETE %s", async (opts, url) => {
    await api.deleteComment("comment-1", opts);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(url, expect.objectContaining({ method: "DELETE" }));
  });
});

describe("api.listIssues", () => {
  const fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify({ issues: [], total: 0 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
  );

  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // Actor filters went out as "[object Object]" and the server
  // answered 400; web sends `type:id`, comma-separated.
  it("sends actor filters as type:id lists", async () => {
    await api.listIssues({
      assignee_filters: [
        { type: "member", id: "u1" },
        { type: "agent", id: "a1" },
      ],
      creator_filters: [{ type: "member", id: "u2" }],
      assignee_types: ["agent", "squad"],
      include_no_assignee: true,
      limit: 100,
    });

    const url = new URL(String((fetchMock.mock.calls[0] as unknown[])[0]));
    expect(url.searchParams.get("assignee_filters")).toBe("member:u1,agent:a1");
    expect(url.searchParams.get("creator_filters")).toBe("member:u2");
    expect(url.searchParams.get("assignee_types")).toBe("agent,squad");
    expect(url.searchParams.get("include_no_assignee")).toBe("true");
  });

  // The server reads `sort`/`direction`, like web's client.
  it("sends the sort as sort/direction", async () => {
    await api.listIssues({ sort_by: "priority", sort_direction: "desc", limit: 100 });
    const url = new URL(String((fetchMock.mock.calls[0] as unknown[])[0]));
    expect(url.searchParams.get("sort")).toBe("priority");
    expect(url.searchParams.get("direction")).toBe("desc");
    expect(url.searchParams.has("sort_by")).toBe(false);
    expect(url.searchParams.has("sort_direction")).toBe(false);
  });
});

describe("api.getAttachmentDownloadUrls", () => {
  const fetchMock = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          id: "att-1",
          download_url: "/api/attachments/att-1/signed-download?sig=a",
          attachment_download_url: "/api/attachments/att-1/signed-download?sig=b&dl=1",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
  );

  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("requests the authenticated metadata route and returns the signed URLs", async () => {
    api.setToken("tok");
    try {
      const meta = await api.getAttachmentDownloadUrls("att-1");

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.example.test/api/attachments/att-1",
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: "Bearer tok" }),
        }),
      );
      expect(meta).toMatchObject({
        download_url: "/api/attachments/att-1/signed-download?sig=a",
        attachment_download_url: "/api/attachments/att-1/signed-download?sig=b&dl=1",
      });
    } finally {
      api.setToken(null);
    }
  });
});
