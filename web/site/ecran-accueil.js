// ecran-accueil.js — sur le site d'une app de L'Établi, la fenêtre « Ajouter à mon écran d'accueil ».
// Règle de Francois (1er décembre 2026) : bien visible, comme une fenêtre, mais seulement sur téléphone et iPad.
// Sur ordinateur, rien. « Plus tard » la fait revenir dans 3 jours. Ne s'affiche pas si l'app est déjà installée.
// Garder ce fichier IDENTIQUE sur tous les sites ; chaque site ne change que les réglages de sa balise :
//   <script src="ecran-accueil.js" defer data-nom="Le Gousset" data-app="https://app.legousset.ai/" data-tu="1"
//           data-marque="#3C020D" data-icone="apple-touch-icon.png"></script>
// Le bouton mène à l'app avec ?ecran-accueil : l'app (installer.js) y montre tout de suite les étapes d'installation.
// Styles par feuille construite (adoptedStyleSheets) : passe même quand le site interdit les styles en ligne.
(function () {
  "use strict";
  var s = document.currentScript;
  if (!s) return;
  var nom = s.getAttribute("data-nom") || document.title.split(/\s[·:|-]\s/)[0];
  var app = s.getAttribute("data-app") || "/";
  var tu = s.getAttribute("data-tu") === "1";
  var marque = s.getAttribute("data-marque") || "#26221d";
  var douce = s.getAttribute("data-douce") || "#FAF5EC";
  var icone = s.getAttribute("data-icone") || ((document.querySelector('link[rel="apple-touch-icon"]') || {}).href || "");

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var mobile = ios || /Android|Mobi|Tablet|Silk|Kindle/i.test(ua);
  var installee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (!mobile || installee) return;

  var lien = app + (app.indexOf("?") < 0 ? "?" : "&") + "ecran-accueil=" + (tu ? "tu" : "vous");
  // Code de parrainage reçu sur le site : il suit jusqu'à l'app
  try { var ref = new URLSearchParams(location.search).get("ref"); if (ref && /^[A-Za-z0-9_-]{3,40}$/.test(ref)) lien += "&ref=" + encodeURIComponent(ref); } catch (e) {}

  function css(texte) {
    try {
      if (document.adoptedStyleSheets && window.CSSStyleSheet && CSSStyleSheet.prototype.replaceSync) {
        var f = new CSSStyleSheet(); f.replaceSync(texte);
        document.adoptedStyleSheets = document.adoptedStyleSheets.concat([f]); return;
      }
    } catch (e) {}
    var st = document.createElement("style"); st.textContent = texte; document.head.appendChild(st);
  }
  css("#ea-pop{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,18,16,.5);opacity:0;pointer-events:none;transition:opacity .25s}" +
    "#ea-pop.ouvert{opacity:1;pointer-events:auto}" +
    "#ea-pop .ea-carte{position:relative;box-sizing:border-box;width:100%;max-width:480px;background:" + douce + ";color:#1D1B18;border-radius:22px 22px 0 0;padding:22px 22px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.25);transform:translateY(40px);transition:transform .3s cubic-bezier(.2,.8,.2,1);font:17px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:left}" +
    "#ea-pop.ouvert .ea-carte{transform:none}" +
    "@media (min-width:700px){#ea-pop{align-items:center}#ea-pop .ea-carte{border-radius:22px;padding-bottom:22px}}" +
    "#ea-pop .ea-tete{display:flex;align-items:center;gap:14px;margin:0 0 10px;padding-right:30px}" +
    "#ea-pop .ea-tete img{width:60px;height:60px;border-radius:14px;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.18);background:#fff}" +
    "#ea-pop .ea-titre{font:800 23px/1.15 Fraunces,Georgia,serif;color:" + marque + ";margin:0;letter-spacing:-.01em}" +
    "#ea-pop .ea-texte{margin:0 0 16px;color:#1D1B18}" +
    "#ea-pop .ea-oui{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;border-radius:14px;background:" + marque + ";color:#fff;font-weight:700;font-size:18px;text-decoration:none;padding:0 14px;text-align:center}" +
    "#ea-pop .ea-non{display:block;width:100%;min-height:48px;margin-top:6px;border:0;background:none;color:#5C574E;font:600 16px inherit;font-family:inherit;cursor:pointer}" +
    "#ea-pop .ea-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;background:none;font-size:26px;line-height:1;color:#5C574E;cursor:pointer}");

  var CLE = "letabli.ecran-accueil.plustard", DELAI = 3 * 24 * 3600e3, quand = 0;
  try { quand = +localStorage.getItem(CLE) || 0; } catch (e) {}
  if (Date.now() - quand < DELAI) return;

  function el(tag, cls, texte) { var e = document.createElement(tag); if (cls) e.className = cls; if (texte) e.textContent = texte; return e; }
  function ouvrir() {
    if (document.getElementById("ea-pop")) return;
    var d = el("div"); d.id = "ea-pop";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "ea-titre");
    var carte = el("div", "ea-carte");
    var x = el("button", "ea-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Fermer");
    var tete = el("div", "ea-tete");
    if (icone) { var im = el("img"); im.src = icone; im.alt = ""; im.width = 60; im.height = 60; tete.appendChild(im); }
    var h = el("h2", "ea-titre", (tu ? "Mets " : "Mettez ") + nom + (tu ? " sur ton écran d'accueil" : " sur votre écran d'accueil")); h.id = "ea-titre";
    tete.appendChild(h);
    var p = el("p", "ea-texte", nom + " s'ouvre comme une vraie app, depuis son icône, à côté de " + (tu ? "tes" : "vos") + " autres apps. Ça prend dix secondes, et rien à télécharger.");
    var oui = el("a", "ea-oui", "📲 Ajouter à mon écran d'accueil"); oui.href = lien;
    var non = el("button", "ea-non", "Plus tard"); non.type = "button";
    carte.appendChild(x); carte.appendChild(tete); carte.appendChild(p); carte.appendChild(oui); carte.appendChild(non);
    d.appendChild(carte);
    function noter() { try { localStorage.setItem(CLE, String(Date.now())); } catch (e) {} }
    function echap(e) { if (e.key === "Escape") fermer(); }
    function fermer() {
      noter(); d.classList.remove("ouvert"); document.removeEventListener("keydown", echap);
      setTimeout(function () { d.remove(); }, 260);
    }
    x.addEventListener("click", fermer); non.addEventListener("click", fermer);
    oui.addEventListener("click", noter);
    d.addEventListener("click", function (e) { if (e.target === d) fermer(); });
    document.addEventListener("keydown", echap);
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add("ouvert"); try { oui.focus({ preventScroll: true }); } catch (e) {} }, 30);
  }
  var lancer = function () { setTimeout(ouvrir, 1200); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lancer); else lancer();
})();
