// Le Vestibule : le compte HoldingAI (norme commune à toutes les apps HoldingAI).
// « Résultat d'abord » (29 novembre 2026) : sans compte, l'app montre un essai (une soirée d'exemple, gardée sur l'appareil).
// Le compte se demande seulement quand la personne veut créer son foyer (app.js, action « commencer »).
// app.js attend window.VESTIBULE_DEMARRAGE pour savoir qui est connecté.
window.VESTIBULE_DEMARRAGE = (async () => {
  "use strict";
  const cfg = window.VESTIBULE_CONFIG || {};
  if (!cfg.supabaseUrl) return { session: null, demo: true }; // mode démonstration : pas de compte
  // Pas de connexion forcée : si la personne s'est déjà connectée ici, le compte suit tout seul.
  let dep;
  try { dep = await HoldingAI.demarrer({ obligatoire: false }); } catch (e) { dep = { session: null, erreur: e }; }
  if (dep.redirection) return dep;
  // Depuis le 10 décembre 2026, l'app marche au complet dans le navigateur : l'écran d'accueil est facultatif (étapes dans les Réglages).
  window.HOLDINGAI_PORTE = {
    app: "le-vestibule", nomApp: "Le Vestibule", personnage: "Charlotte",
    connecte: !!dep.session, prenom: dep.session ? dep.session.nom : "",
    surDeconnexion: () => { HoldingAI.deconnexion(); location.reload(); },
  };
  // « Se connecter » sur le site (app.levestibule.ai/?connexion=1) : sans compte, droit à la connexion, sans l'essai
  const q = new URLSearchParams(location.search);
  if (q.has("connexion")) {
    q.delete("connexion");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    if (!dep.session) {
      try { await HoldingAI.connecter(); return { session: null, redirection: true }; } catch (e) { /* l'essai reste affiché */ }
    }
  }
  return dep;
})();
