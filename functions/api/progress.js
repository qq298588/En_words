/**
 * Cloudflare Pages Function: /api/progress
 * Stores & merges per-ID EN 2809 learning progress in Cloudflare KV (binding name: PROGRESS_KV).
 */

function sanitizeId(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\-\u4e00-\u9fff]/g, "")
    .slice(0, 32);
}

function mergeProgress(existing, incoming) {
  const base = existing || { mastered: [], retry: [], dailyGoal: 20, dailyLogs: {} };
  const inc = incoming || {};

  const masteredSet = new Set([...(base.mastered || []), ...(inc.mastered || [])]);
  const retrySet = new Set([...(base.retry || []), ...(inc.retry || [])]);
  // Once mastered, remove from retry
  for (const m of masteredSet) retrySet.delete(m);

  const mergedLogs = { ...(base.dailyLogs || {}) };
  for (const [day, rec] of Object.entries(inc.dailyLogs || {})) {
    const prev = mergedLogs[day] || { practiced: [], passed: [], seconds: 0 };
    const practiced = [...new Set([...(prev.practiced || []), ...(rec.practiced || [])])];
    const passed = [...new Set([...(prev.passed || []), ...(rec.passed || [])])];
    const seconds = Math.max(Number(prev.seconds || 0), Number(rec.seconds || 0));
    mergedLogs[day] = { practiced, passed, seconds };
  }

  return {
    userId: inc.userId || base.userId || "",
    mastered: [...masteredSet],
    retry: [...retrySet],
    dailyGoal: Number(inc.dailyGoal || base.dailyGoal || 20),
    dailyLogs: mergedLogs,
    updatedAt: new Date().toISOString(),
  };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export async function onRequestGet(context) {
  const kv = context.env && context.env.PROGRESS_KV;
  if (!kv) {
    return jsonResponse({ ok: false, cloudEnabled: false, error: "KV binding PROGRESS_KV not configured" }, 200);
  }
  const url = new URL(context.request.url);
  const id = sanitizeId(url.searchParams.get("id"));
  if (!id) return jsonResponse({ ok: false, error: "Missing id" }, 400);

  const raw = await kv.get(`user:${id}`);
  const data = raw ? JSON.parse(raw) : null;
  return jsonResponse({ ok: true, cloudEnabled: true, data });
}

export async function onRequestPost(context) {
  const kv = context.env && context.env.PROGRESS_KV;
  if (!kv) {
    return jsonResponse({ ok: false, cloudEnabled: false, error: "KV binding PROGRESS_KV not configured" }, 200);
  }
  let payload;
  try {
    payload = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }
  const id = sanitizeId(payload.userId);
  if (!id) return jsonResponse({ ok: false, error: "Missing userId" }, 400);

  const key = `user:${id}`;
  const prevRaw = await kv.get(key);
  const prev = prevRaw ? JSON.parse(prevRaw) : null;
  const merged = mergeProgress(prev, payload);
  await kv.put(key, JSON.stringify(merged));
  return jsonResponse({ ok: true, cloudEnabled: true, data: merged });
}
