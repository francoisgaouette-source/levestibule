// Le Vestibule : compte HoldingAI obligatoire (norme commune à toutes les apps HoldingAI).
// Démarrage commun (holdingai.js) : retour de chez Philippe, puis le compte suit. Sans session : barrière de Philippe (porte.js).
// app.js attend window.VESTIBULE_DEMARRAGE pour savoir qui est connecté.
window.VESTIBULE_DEMARRAGE = (async () => {
  "use strict";
  const cfg = window.VESTIBULE_CONFIG || {};
  if (!cfg.supabaseUrl) return { session: null, demo: true }; // mode démonstration : pas de compte
  // Sur téléphone et tablette, l'app s'utilise depuis son icône sur l'écran d'accueil (installer.js commun).
  // Exceptions : le retour de connexion du compte, et le lien d'achat (?acheter) qui mène au paiement.
  const exception = HoldingAI.estRetour() || new URLSearchParams(location.search).has("acheter");
  if (!Installer.verifier({ nom: "Le Vestibule", personnage: "Charlotte", portrait: "https://compte.letabli.ai/personnages/charlotte.webp",
    marque: "#0E4C4B", douce: "#DBDDD2", tu: false, exception })) return { installer: true };
  const dep = await HoldingAI.demarrer({ obligatoire: true });
  if (dep.redirection) return dep;
  window.HOLDINGAI_PORTE = {
    app: "le-vestibule", nomApp: "Le Vestibule", personnage: "Charlotte",
    connecte: !!dep.session, prenom: dep.session ? dep.session.nom : "",
    surDeconnexion: () => { HoldingAI.deconnexion(); location.reload(); },
  };
  if (!dep.session) {
    window.HOLDINGAI_PORTE.barriere = true;
    if (window.HoldingAIPorte) HoldingAIPorte.barriere();
  }
  return dep;
})();
