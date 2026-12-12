// Un seul projet Cloudflare Pages (« le-vestibule ») sert deux choses :
// - levestibule.ai : le site (fichiers de web/site/)
// - app.levestibule.ai (et le-vestibule.pages.dev) : l'app (web/)
// www.levestibule.ai redirige vers levestibule.ai.
const PAGES = {
  "/": "/site/", "/comment-ca-marche": "/site/comment-ca-marche", "/charlotte": "/site/charlotte", "/lucie": "/site/charlotte", "/catherine": "/site/charlotte", "/questions": "/site/questions",
  "/achat": "/site/achat", "/confidentialite": "/site/confidentialite", "/conditions": "/site/conditions",
};
const FICHIERS = ["/site.css", "/ecran-accueil.js", "/favicon.png", "/symbole.svg", "/robots.txt", "/sitemap.xml", "/charlotte.webp"];
const SECURITE = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "DENY" };

// App fermée jusqu'à la fin du bêta (décision de Francois, 12 décembre 2026) : l'adresse de l'app montre « arrive bientôt ».
// Le site, la base, les comptes, les fonctions et la réception des courriels restent tels quels.
// Pour rouvrir : FERMEE = false (ou annuler le commit de fermeture avec git revert), puis pousser sur main.
const FERMEE = true;
const PAGE_FERMEE = `<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Le Vestibule arrive bientôt</title><meta name="robots" content="noindex"><meta name="theme-color" content="#0E4C4B">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0E4C4B;color:#F7F3EA;font:18px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
main{padding:32px 24px;max-width:30rem}h1{font:800 clamp(30px,8vw,44px)/1.1 Fraunces,Georgia,serif;margin:0 0 16px}p{margin:0 0 28px;color:#DBDDD2}
a{display:inline-block;padding:14px 24px;border-radius:12px;background:#F7F3EA;color:#0E4C4B;font-weight:700;text-decoration:none}a:focus-visible{outline:3px solid #DBDDD2;outline-offset:3px}</style></head>
<body><main><h1>Le Vestibule arrive bientôt.</h1><p>On le peaufine avec nos testeurs.</p><a href="https://letabli.ai/">Voir les apps de L’Établi</a></main></body></html>`;
// Les téléphones qui avaient l'app gardent une copie : ce service worker l'efface, puis se retire.
const SW_FERMEE = `self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",(e)=>e.waitUntil((async()=>{for(const k of await caches.keys())await caches.delete(k);await self.registration.unregister();
for(const c of await self.clients.matchAll({type:"window"}))c.navigate(c.url);})()));`;

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.hostname === "www.levestibule.ai") {
    return Response.redirect(`https://levestibule.ai${url.pathname}${url.search}`, 301);
  }
  if (url.hostname !== "levestibule.ai") {
    if (!FERMEE) return next();
    const h = { ...SECURITE, "Cache-Control": "no-store" };
    if (url.pathname === "/sw.js") return new Response(SW_FERMEE, { headers: { ...h, "Content-Type": "text/javascript; charset=utf-8" } });
    return new Response(PAGE_FERMEE, { headers: { ...h, "Content-Type": "text/html; charset=utf-8" } });
  }

  const chemin = url.pathname.replace(/\.html$/, "").replace(/(.)\/$/, "$1");
  let cible = PAGES[chemin] || (FICHIERS.includes(chemin) ? "/site" + chemin : null);
  let statut = 200;
  if (!cible) { cible = "/site/404"; statut = 404; }
  let r = await env.ASSETS.fetch(new Request(new URL(cible, url.origin), { headers: request.headers }));
  // Pages peut répondre par une redirection (adresses « propres ») : on la suit une fois, côté serveur.
  if (r.status >= 300 && r.status < 400 && r.headers.get("Location")) {
    r = await env.ASSETS.fetch(new Request(new URL(r.headers.get("Location"), url.origin), { headers: request.headers }));
  }
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SECURITE)) h.set(k, v);
  if (statut === 404 || r.status >= 300) h.delete("Location");
  return new Response(r.body, { status: statut === 404 ? 404 : r.status, headers: h });
}
