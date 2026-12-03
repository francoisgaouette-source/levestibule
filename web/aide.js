// aide.js — commun à toutes les apps de L'Établi (garder ce fichier identique partout ; seul Aide.regler change d'une app à l'autre).
// La petite fenêtre « Une idée? » (ampoule) et « Questions et pépins » (point d'interrogation) : on écrit, on envoie,
// et on reste dans l'app. Les messages vont dans la table « idees » du compte commun (dépôt seulement, aucune lecture publique).
//   Aide.regler({ app: "Le Coup de main", source: "app.lecoupdemain.ai", marque: "#3D5A73", tu: true });
//   Aide.ouvrir("idee") ou Aide.ouvrir("question"), ou un bouton avec data-aide="idee" / data-aide="question".
(function () {
  "use strict";
  var API = "https://wwakxuzuhmdmweluafiz.supabase.co/rest/v1/idees";
  var CLE = "sb_publishable_OyU2dc38EwE-kS8qdbkqpg_w2g-rTYd";
  var PHILIPPE = "https://compte.letabli.ai/personnages/philippe.webp";
  var R = { app: "", source: location.host, marque: "#3D5A73", tu: true };
  var fen = null, retour = null;

  function css() {
    if (document.getElementById("aide-css")) return;
    var s = document.createElement("style"); s.id = "aide-css";
    s.textContent =
      ".aide-fond{position:fixed;inset:0;z-index:1000;background:rgba(20,20,20,.45);display:flex;align-items:flex-end;justify-content:center}" +
      "@media(min-width:700px){.aide-fond{align-items:center}}" +
      ".aide-boite{background:#FFFDF8;color:#22201C;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom));box-shadow:0 20px 60px rgba(0,0,0,.3);font:16px/1.45 -apple-system,system-ui,'Segoe UI',sans-serif}" +
      "@media(min-width:700px){.aide-boite{border-radius:20px}}" +
      ".aide-haut{display:flex;align-items:center;gap:12px;margin-bottom:12px}.aide-haut img{width:48px;height:48px;border-radius:50%;object-fit:cover;flex:none}" +
      ".aide-haut b{display:block;font:800 20px/1.15 Fraunces,Georgia,serif}.aide-haut small{color:#6A6359}" +
      ".aide-x{margin-left:auto;width:44px;height:44px;border:0;background:none;font-size:26px;line-height:1;cursor:pointer;color:#6A6359;border-radius:50%}" +
      ".aide-onglets{display:flex;gap:6px;margin:4px 0 14px}.aide-onglets button{flex:1;min-height:44px;border:1px solid #E6DCC6;background:#fff;border-radius:999px;font:600 15px inherit;cursor:pointer;color:#22201C}" +
      ".aide-onglets button[aria-selected=true]{background:var(--aide-marque);border-color:var(--aide-marque);color:#fff}" +
      ".aide-boite label{display:block;font-weight:600;font-size:14px;margin:10px 0 4px}" +
      ".aide-boite textarea,.aide-boite input{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid #E6DCC6;border-radius:10px;background:#fff;color:inherit}" +
      ".aide-boite textarea{min-height:110px;resize:vertical}.aide-rang{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:420px){.aide-rang{grid-template-columns:1fr}}" +
      ".aide-envoyer{margin-top:14px;width:100%;min-height:48px;border:0;border-radius:12px;background:#C4511B;color:#fff;font:700 18px Fraunces,Georgia,serif;cursor:pointer}.aide-envoyer:disabled{opacity:.6}" +
      ".aide-note{font-size:13px;color:#6A6359;margin:10px 0 0}.aide-pot{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
      ".aide-merci{text-align:center;padding:18px 4px}.aide-merci b{display:block;font:800 22px Fraunces,Georgia,serif;margin-bottom:6px}" +
      "@media(prefers-reduced-motion:no-preference){.aide-boite{animation:aide-in .2s ease-out}@keyframes aide-in{from{transform:translateY(16px);opacity:0}}}";
    document.head.appendChild(s);
  }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function textes(genre) {
    var tu = R.tu;
    return genre === "idee"
      ? { titre: "Une idée pour L’Établi?", sous: "Philippe lit toutes les idées", lab: tu ? "Qu’est-ce qui te complique la vie?" : "Qu’est-ce qui vous complique la vie?",
          ph: (tu ? "Raconte" : "Racontez") + " la situation, pas le logiciel. Ex. : « Chaque printemps, on cherche qui a prêté la remorque. »", bouton: "Envoyer mon idée", contexte: "" }
      : { titre: "Une question? Un pépin?", sous: (R.app ? R.app + " · " : "") + "on répond à tous les messages", lab: tu ? "Qu’est-ce qui se passe?" : "Que se passe-t-il?",
          ph: tu ? "Ex. : « Le bouton Je m’en occupe ne répond pas sur mon iPhone. »" : "Ex. : « Le bouton ne répond pas sur mon iPhone. »", bouton: "Envoyer", contexte: "Question ou pépin" };
  }
  function fermer() { if (!fen) return; fen.remove(); fen = null; document.removeEventListener("keydown", touche); if (retour && retour.focus) retour.focus(); }
  function touche(e) { if (e.key === "Escape") fermer(); }
  function rendre(genre) {
    var T = textes(genre);
    fen.querySelector(".aide-contenu").innerHTML =
      '<div class="aide-onglets" role="tablist">' +
        '<button type="button" role="tab" data-genre="idee" aria-selected="' + (genre === "idee") + '">💡 Une idée</button>' +
        '<button type="button" role="tab" data-genre="question" aria-selected="' + (genre === "question") + '">? Question ou pépin</button></div>' +
      '<form class="aide-form" novalidate>' +
        '<label for="aide-msg">' + esc(T.lab) + '</label><textarea id="aide-msg" maxlength="2000" required placeholder="' + esc(T.ph) + '"></textarea>' +
        '<div class="aide-rang"><div><label for="aide-prenom">Prénom (facultatif)</label><input id="aide-prenom" type="text" maxlength="60" autocomplete="given-name"></div>' +
        '<div><label for="aide-courriel">' + (R.tu ? "Courriel (pour te répondre)" : "Courriel (pour vous répondre)") + '</label><input id="aide-courriel" type="email" maxlength="200" autocomplete="email"></div></div>' +
        '<div class="aide-pot" aria-hidden="true"><input id="aide-site" type="text" tabindex="-1" autocomplete="off"></div>' +
        '<button class="aide-envoyer" type="submit">' + esc(T.bouton) + '</button>' +
        '<p class="aide-note">' + (genre === "idee" ? "On ne promet pas d’en faire une app, mais on lit tout." : (R.tu ? "Ton" : "Votre") + " message va à l’équipe de L’Établi, pas aux autres personnes de l’app.") + '</p></form>';
    fen.querySelector(".aide-haut b").textContent = T.titre;
    fen.querySelector(".aide-haut small").textContent = T.sous;
    fen.querySelectorAll("[data-genre]").forEach(function (b) { b.onclick = function () { rendre(b.dataset.genre); }; });
    var f = fen.querySelector(".aide-form"), msg = fen.querySelector("#aide-msg");
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = function (id) { return fen.querySelector(id).value.trim(); };
      if (v("#aide-site")) return; // pot de miel : un robot a rempli le champ caché
      if (v("#aide-msg").length < 10) { msg.focus(); msg.setCustomValidity((R.tu ? "Écris-en un peu plus, s’il te plaît." : "Écrivez-en un peu plus, s’il vous plaît.")); msg.reportValidity(); msg.setCustomValidity(""); return; }
      var c = v("#aide-courriel"); if (c && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c)) { fen.querySelector("#aide-courriel").focus(); return; }
      var b = f.querySelector("button[type=submit]"); b.disabled = true; b.textContent = "Envoi…";
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json", apikey: CLE, Authorization: "Bearer " + CLE, Prefer: "return=minimal" },
        body: JSON.stringify({ probleme: v("#aide-msg"), contexte: T.contexte, prenom: v("#aide-prenom"), courriel: c, visibilite: "privee", source: R.source }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status);
          fen.querySelector(".aide-contenu").innerHTML = '<div class="aide-merci" role="status"><b>Merci!</b>' + (genre === "idee" ? (R.tu ? "Philippe a bien reçu ton idée." : "Philippe a bien reçu votre idée.") : "C’est bien reçu.") + (c ? (R.tu ? " On t’écrit à " : " On vous écrit à ") + esc(c) + "." : "") + '</div><button type="button" class="aide-envoyer">Revenir à ' + esc(R.app || "l’app") + '</button>';
          fen.querySelector(".aide-merci + .aide-envoyer").onclick = fermer; })
        .catch(function () { b.disabled = false; b.textContent = T.bouton; alert((R.tu ? "L’envoi n’a pas fonctionné. Réessaie dans un instant, ou écris à bonjour@letabli.ai." : "L’envoi n’a pas fonctionné. Réessayez dans un instant, ou écrivez à bonjour@letabli.ai.")); });
    };
    setTimeout(function () { msg.focus(); }, 30);
  }
  function ouvrir(genre) {
    css(); if (fen) fermer(); retour = document.activeElement;
    fen = document.createElement("div"); fen.className = "aide-fond";
    fen.style.setProperty("--aide-marque", R.marque);
    fen.innerHTML = '<div class="aide-boite" role="dialog" aria-modal="true" aria-labelledby="aide-titre"><div class="aide-haut"><img src="' + PHILIPPE + '" alt=""><div><b id="aide-titre"></b><small></small></div>' +
      '<button type="button" class="aide-x" aria-label="Fermer">×</button></div><div class="aide-contenu"></div></div>';
    fen.addEventListener("click", function (e) { if (e.target === fen) fermer(); });
    fen.querySelector(".aide-x").onclick = fermer;
    document.addEventListener("keydown", touche);
    document.body.appendChild(fen);
    rendre(genre === "question" ? "question" : "idee");
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-aide]"); if (!el) return;
    e.preventDefault(); ouvrir(el.dataset.aide);
  });
  window.Aide = { regler: function (o) { for (var k in o) R[k] = o[k]; }, ouvrir: ouvrir, fermer: fermer };
})();
