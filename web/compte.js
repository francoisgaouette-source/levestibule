// Le Vestibule : le compte HoldingAI (norme commune à toutes les apps HoldingAI).
// « Résultat d'abord » (29 novembre 2026) : sans compte, l'app montre un essai (une soirée d'exemple, gardée sur l'appareil).
// Le compte se demande seulement quand la personne veut créer son foyer (app.js, action « commencer »).
// app.js attend window.VESTIBULE_DEMARRAGE pour savoir qui est connecté.
window.VESTIBULE_DEMARRAGE = (async () => {
  "use strict";
  const cfg = window.VESTIBULE_CONFIG || {};
  if (!cfg.supabaseUrl) return { session: null, demo: true }; // mode démonstration : pas de compte
  const retour = HoldingAI.estRetour();
  // Pas de connexion forcée : si la personne s'est déjà connectée ici, le compte suit tout seul.
  let dep;
  try { dep = await HoldingAI.demarrer({ obligatoire: false }); } catch (e) { dep = { session: null, erreur: e }; }
  if (dep.redirection) return dep;
  // Avec un compte, sur téléphone et tablette, l'app s'utilise depuis son icône sur l'écran d'accueil (installer.js commun).
  // Exceptions : le retour de connexion du compte, et le lien d'achat (?acheter) qui mène au paiement.
  const exception = retour || new URLSearchParams(location.search).has("acheter");
  if (dep.session && !Installer.verifier({ nom: "Le Vestibule", personnage: "Charlotte", portrait: "https://compte.letabli.ai/personnages/charlotte.webp",
    marque: "#0E4C4B", douce: "#DBDDD2", tu: false, exception })) return { installer: true };
  window.HOLDINGAI_PORTE = {
    app: "le-vestibule", nomApp: "Le Vestibule", personnage: "Charlotte",
    connecte: !!dep.session, prenom: dep.session ? dep.session.nom : "",
    surDeconnexion: () => { HoldingAI.deconnexion(); location.reload(); },
  };
  // « Se connecter » sur le site (app.levestibule.ai/?connexion=1) : sans compte, droit à la connexion, sans l'essai
  // (sur téléphone, d'abord l'écran d'accueil).
  const q = new URLSearchParams(location.search);
  if (q.has("connexion")) {
    q.delete("connexion");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    if (!dep.session && Installer.demander({ nom: "Le Vestibule", personnage: "Charlotte", portrait: "https://compte.letabli.ai/personnages/charlotte.webp",
      marque: "#0E4C4B", douce: "#DBDDD2", tu: false,
      raison: "Pour vous connecter, mettez d'abord Le Vestibule sur votre écran d'accueil; vous retrouverez votre compte en l'ouvrant." })) {
      try { await HoldingAI.connecter(); return { session: null, redirection: true }; } catch (e) { /* l'essai reste affiché */ }
    }
  }
  return dep;
})();
