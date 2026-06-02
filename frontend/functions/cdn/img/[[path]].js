// Cloudflare Pages Function: same-origin image proxy.
//
// The browser requests https://quickxkart.com/cdn/img/<path>; this Function fetches
// the image from the upstream CDN server-side and streams it back under our OWN
// domain — so the storefront DOM never exposes the supplier's domain in any <img src>.
// Cloudflare caches the response at the edge (immutable, 1 year), so each image is
// fetched upstream at most once and subsequent hits are served from Cloudflare.
//
// This is the "clean, Amazon-like" image layer: products keep working with zero
// per-image storage, and there is no third-party domain visible to a customer or a
// payment-gateway reviewer. (Swap UPSTREAM / add R2 later without touching the DB.)
const UPSTREAM = "https://img.nihaojewelry.com";

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  // Everything after /cdn/img/ is the upstream path; preserve any query string.
  const path = url.pathname.replace(/^\/cdn\/img\//, "");
  if (!path || path.includes("..")) {
    return new Response("Not found", { status: 404 });
  }
  const target = `${UPSTREAM}/${path}${url.search}`;

  const upstream = await fetch(target, {
    method: "GET",
    headers: {
      "user-agent": request.headers.get("user-agent") || "Mozilla/5.0",
      accept: "image/avif,image/webp,image/*,*/*;q=0.8",
    },
    // Cache the upstream fetch at Cloudflare's edge.
    cf: { cacheTtl: 31536000, cacheEverything: true },
  });

  if (!upstream.ok) {
    return new Response("Image unavailable", { status: upstream.status });
  }

  const headers = new Headers();
  headers.set("content-type", upstream.headers.get("content-type") || "image/jpeg");
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("access-control-allow-origin", "*");
  return new Response(upstream.body, { status: 200, headers });
}
