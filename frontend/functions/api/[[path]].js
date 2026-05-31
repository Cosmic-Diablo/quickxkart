// Cloudflare Pages Function: same-origin reverse proxy for the API.
// The browser calls https://quickxkart.com/api/* (valid HTTPS, same origin as the SPA),
// and this Function forwards the request to the backend over the server-side network.
// This avoids mixed-content (the backend is plain HTTP), cross-origin CORS, and any
// extra DNS record — all API traffic rides the existing quickxkart.com certificate.
const BACKEND = "http://m99yvma3439endjg0q92htvn.187.127.173.41.sslip.io";

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const target = BACKEND + url.pathname + url.search;

  const headers = new Headers(request.headers);
  headers.delete("host"); // let fetch set Host from the target URL (Traefik routes by it)

  const init = { method: request.method, headers, redirect: "manual" };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  return fetch(target, init);
}
