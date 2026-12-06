// Keepalive endpoint. A Vercel Cron calls it every 3 days so the free Supabase
// project never sees 7 days without database activity (it pauses itself after
// that and the chat then fails). One tiny read, no data returned.
import { USING_SUPABASE } from "../lib/db.js";

export default async function handler(req, res) {
  const startedAt = Date.now();
  if (!USING_SUPABASE) {
    res.status(200).json({ ok: true, reason: "no database configured" });
    return;
  }
  try {
    const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/conversations?select=id&limit=1`, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
      },
      signal: AbortSignal.timeout(20000),
    });
    res.status(r.ok ? 200 : 502).json({
      ok: r.ok,
      reason: "keepalive",
      timestamp: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    });
  } catch {
    res.status(502).json({ ok: false, error: "Keepalive failed", durationMs: Date.now() - startedAt });
  }
}
