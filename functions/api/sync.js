/* SOMO System – Cloud Sync endpoint (Cloudflare Pages Function).
   Needs a KV namespace bound to this Pages project with the variable name: SYNC
   Stores only encrypted data; the key never leaves the user's devices.
   Nothing is kept for long: the cloud copy is deleted 7 days after the last change. */
const KEEP_S = 7 * 24 * 3600;
const old = v => !v || typeof v.t !== "number" || Date.now() - v.t > KEEP_S * 1000;
/* copies saved before this rule have no end date: delete the old ones, give the others an end date */
async function sweep(kv) {
  try {
    const l = await kv.list({ limit: 1000 });
    for (const k of l.keys.filter(k => /^[a-f0-9]{64}$/.test(k.name) && !k.expiration).slice(0, 15)) {
      const v = await kv.get(k.name, "json");
      if (old(v)) await kv.delete(k.name);
      else await kv.put(k.name, JSON.stringify(v), { expirationTtl: Math.max(60, Math.ceil(KEEP_S - (Date.now() - v.t) / 1000)) });
    }
  } catch (e) {}
}
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function onRequest({ request, env, waitUntil }) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[a-f0-9]{64}$/.test(id)) return J({ error: "bad id" }, 400);
  if (!env.SYNC) return J({ error: "KV namespace SYNC is not bound" }, 500);

  if (request.method === "GET") {
    const v = await env.SYNC.get(id);
    return new Response(v || "null", { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
  if (request.method === "PUT") {
    const body = await request.text();
    if (body.length > 500000) return J({ error: "too large" }, 413);
    let o;
    try { o = JSON.parse(body); } catch (e) { return J({ error: "bad json" }, 400); }
    if (typeof o.t !== "number" || typeof o.c !== "string") return J({ error: "bad data" }, 400);
    const cur = await env.SYNC.get(id, "json");
    if (cur && cur.t > o.t) return J({ conflict: true, t: cur.t }, 409);
    await env.SYNC.put(id, JSON.stringify({ t: o.t, c: o.c }), { expirationTtl: KEEP_S });
    waitUntil(sweep(env.SYNC));
    return J({ ok: true, t: o.t });
  }
  return J({ error: "method not allowed" }, 405);
}
