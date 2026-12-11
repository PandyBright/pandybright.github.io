import { handleDiscussion } from "../guestbook-worker/discussion.mjs";

const siteOrigin = "https://pandybright.github.io";

function createRateLimiter(db) {
  return {
    async limit({ key }) {
      const minute = Math.floor(Date.now() / 60000);
      const { salt } = await db.prepare("SELECT salt FROM rate_limit_config WHERE id = 1").first();
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${minute}:${key}`));
      const token = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      const [, result] = await db.batch([
        db.prepare("DELETE FROM rate_limits WHERE minute < ?1").bind(minute - 1),
        db.prepare(`INSERT INTO rate_limits (minute, token, count) VALUES (?1, ?2, 1)
          ON CONFLICT (minute, token) DO UPDATE SET count = count + 1 WHERE count < 3`).bind(minute, token),
      ]);
      return { success: result.meta.changes > 0 };
    },
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = { "Cache-Control": "no-store", Vary: "Origin" };
    if (origin === siteOrigin) headers["Access-Control-Allow-Origin"] = origin;
    const json = (body, status = 200) => Response.json(body, { status, headers });

    const url = new URL(request.url);
    if (url.pathname !== "/api/musing-comments") return json({ error: "Not found" }, 404);
    if (origin && origin !== siteOrigin) return json({ error: "Forbidden origin" }, 403);
    const essay = url.searchParams.get("essay");
    if (!essay || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(essay)) return json({ error: "Invalid essay" }, 400);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: { ...headers, "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type" },
      });
    }

    return handleDiscussion(request, {
      DB: env.DB,
      SITE_ORIGIN: siteOrigin,
      OWNER_DEVICE_HASH: env.OWNER_DEVICE_HASH,
      POST_LIMIT: createRateLimiter(env.DB),
    }, origin, json, essay);
  },
};
