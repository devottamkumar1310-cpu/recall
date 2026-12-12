const json = (payload, status = 200) =>
  Response.json(payload, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
export async function workspace(request, env) {
  const id = request.headers.get("oai-authenticated-user-id");
  if (!id) return json({ guest: true }, 401);
  const owner = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id)),
    ),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  if (request.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT revision,payload FROM workspaces WHERE owner=?",
    )
      .bind(owner)
      .first();
    return json({
      owner,
      revision: row?.revision ?? 0,
      state: row ? JSON.parse(row.payload) : null,
    });
  }
  if (request.method !== "PUT") return json({}, 405);
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    request.headers.get("x-recall-owner") !== owner ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return json({}, 403);
  if (+request.headers.get("content-length") > 1900000) return json({}, 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > 1900000) return json({}, 413);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return json({}, 400);
  }
  let { state, revision } = data || {};
  if (
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !Array.isArray(state?.sets) ||
    !Number.isInteger(state.id) ||
    !state.sets[state.id] ||
    !state.sets.every((s) => Array.isArray(s?.cards) && s.cards.length)
  )
    return json({}, 400);
  const payload = JSON.stringify(state);
  const result =
    revision === 0
      ? await env.DB.prepare(
          "INSERT OR IGNORE INTO workspaces(owner,revision,payload) VALUES(?,1,?)",
        )
          .bind(owner, payload)
          .run()
      : await env.DB.prepare(
          "UPDATE workspaces SET payload=?, revision=revision+1 WHERE owner=? AND revision=?",
        )
          .bind(payload, owner, revision)
          .run();
  return result.meta.changes === 1
    ? json({ revision: revision + 1 })
    : json({}, 409);
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === "/api/workspace") {
      try {
        return await workspace(req, env);
      } catch {
        return json({}, 503);
      }
    }
    if (!["GET", "HEAD"].includes(req.method))
      return new Response(null, { status: 405 });
    const name = path === "/" ? "index.html" : path.slice(1);
    if (!Object.hasOwn(assets, name))
      return new Response("Not found", { status: 404 });
    const [type, body] = assets[name];
    const stream =
      req.method === "HEAD"
        ? null
        : new Response(
            Uint8Array.from(atob(body), (c) => c.charCodeAt(0)),
          ).body.pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  },
};
