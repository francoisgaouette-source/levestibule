// Le Vestibule (HoldingAI) : une minute entre le travail et la maison, avec Charlotte.
// Sans Supabase configuré (config.js), l'app tourne en mode démo, avec des données d'exemple gardées sur l'appareil.
// Compte HoldingAI (compte.js). « Résultat d'abord » : sans compte, un essai montre une soirée d'exemple, gardée sur l'appareil;
// le compte se demande au moment de créer son foyer. Essai jusqu'au 30 septembre 2027 (30 jours au moins), puis 19,99 $ par année pour le foyer.
(function () {
  "use strict";
  const cfg = window.VESTIBULE_CONFIG || {};
  let DEMO = !cfg.supabaseUrl;  // mode démonstration (sans Supabase), ou essai sans compte (ESSAI)
  let ESSAI = false;             // essai sans compte : comme la démo, données d'exemple sur l'appareil, aucun appel payant
  const sb = !cfg.supabaseUrl ? null : window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { accessToken: async () => (await HoldingAI.jeton()) || null });
  const $app = document.getElementById("app");
  if (window.Aide) Aide.regler({ app: "Le Vestibule", slug: "le-vestibule", source: "app.levestibule.ai", marque: "#0E4C4B", tu: false, portrait: "https://compte.letabli.ai/personnages/charlotte.webp",
    // « Continuer » (sans compte) : sur téléphone, d'abord l'écran d'accueil, comme « Créer mon foyer »
    installer: { nom: "Le Vestibule", personnage: "Charlotte", portrait: "https://compte.letabli.ai/personnages/charlotte.webp", marque: "#0E4C4B", douce: "#DBDDD2", tu: false,
      raison: "Pour nous écrire, mettez d'abord Le Vestibule sur votre écran d'accueil; vous vous connecterez en l'ouvrant." },
    // Exemples tirés de l'app, montrés dans la case (9 décembre 2026)
    exemples: { idee: "Les journées pédagogiques nous prennent toujours par surprise, et on cherche quelqu'un pour garder à la dernière minute.",
      question: "Le courriel de l'école que j'ai transféré n'apparaît pas dans l'onglet École." } });

  // ---------- outils
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = (d) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); };
  const plus = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  let AUJ = iso(new Date()), DEMAIN = plus(AUJ, 1);
  const fmt = (s) => s ? new Date(s + "T12:00:00").toLocaleDateString("fr-CA", { weekday: "short", day: "numeric", month: "short" }) : "Sans date";
  const dans = (s) => Math.round((new Date(s + "T12:00:00") - new Date(AUJ + "T12:00:00")) / 864e5);
  const hm = (t) => (t || "").slice(0, 5);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
  const LUCIE = `<img class="charlotte" src="charlotte.webp" alt="" width="320" height="320">`;
  let prenomCompte = "";
  const GENRE = { activite: "Activité", apporter: "À apporter", formulaire: "Formulaire", payer: "À payer", conge: "Congé" };
  const fuseauAppareil = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Toronto"; } catch (e) { return "America/Toronto"; } };
  let toastT = null;
  function toast(m) { const t = document.getElementById("toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3800); }
  async function copier(txt) { try { await navigator.clipboard.writeText(txt); toast("Copié."); } catch (e) { toast("Sélectionnez le texte pour le copier."); } }

  // ---------- état
  // S : foyer, moi (fiche membre), membres, enfants, elements, achats, gens, depots, moments, prives
  let S = null, onglet = (location.hash || "#ce-soir").slice(1), occupe = "", statut = "", brouillon = "", cal = null, calErr = "", garde = null; // garde : élément pour lequel on cherche un gardien
  const ONGLETS = [["ce-soir", "Ce soir"], ["ecole", "École"], ["acheter", "À acheter"], ["gens", "Gens"], ["reglages", "Réglages"]]; // le compte est dans le rond du haut (barre commune, 3 décembre 2026)

  // =====================================================================
  // Données : Supabase, ou mode démo (localStorage)
  // =====================================================================
  function exemple() {
    const d = (n) => plus(AUJ, n), moi = uid(), alex = uid();
    return {
      demo: true,
      foyer: { id: "demo", nom: "Notre famille", code_courriel: "a1b2c3d4", jeton_calendrier: "0".repeat(32), fuseau: fuseauAppareil(), expediteurs: "", confirmation_gmail: null, dernier_courriel: null },
      moi: null,
      membres: [{ id: moi, prenom: "", role: "proprio", user_id: "moi", fin_travail: "17:30", rappel_soir: true, rappel_matin: true }, { id: alex, prenom: "Alex", telephone: "+15145550002", role: "membre", user_id: "alex" }],
      enfants: [{ id: uid(), prenom: "Léa", ordre: 1 }, { id: uid(), prenom: "Hugo", ordre: 2 }],
      elements: [
        { id: uid(), genre: "activite", titre: "Sortie au Musée des sciences", jour: d(0), heure: null, enfant: "Léa", question: "Qu'est-ce que tu as préféré au musée?", source: "Courriel : Sortie de fin d'étape", responsable: null, fait: false, planifie: false },
        { id: uid(), genre: "apporter", titre: "Jour de bibliothèque : rapporter le livre", jour: d(1), heure: null, enfant: "Léa", question: "", source: "Courriel : Horaire de la semaine", responsable: null, fait: false, planifie: false },
        { id: uid(), genre: "apporter", titre: "Éducation physique : vêtements de sport", jour: d(1), heure: null, enfant: "Hugo", question: "", source: "Photo", responsable: alex, fait: false, planifie: false },
        { id: uid(), genre: "formulaire", titre: "Formulaire de la journée pizza à remettre", jour: d(2), heure: null, enfant: "Hugo", question: "", source: "Message collé", responsable: null, fait: false, planifie: false },
        { id: uid(), genre: "activite", titre: "Sortie hâtive : fin des cours à 14 h 30", jour: d(1), heure: "14:30", enfant: "Hugo", question: "", source: "Courriel : Horaire de la semaine", responsable: null, fait: false, planifie: false },
        { id: uid(), genre: "activite", titre: "Photo scolaire", jour: d(6), heure: null, enfant: "Léa", question: "Comment ça s'est passé, la photo?", source: "Courriel : Photo scolaire", responsable: null, fait: false, planifie: false },
        { id: uid(), genre: "conge", titre: "Journée pédagogique", jour: d(12), heure: null, enfant: "", question: "", source: "Calendrier scolaire", responsable: null, fait: false, planifie: false },
      ],
      achats: [{ id: uid(), texte: "Carton à affiche", pour: d(2), fait: false }, { id: uid(), texte: "Costume pour le spectacle", pour: d(9), fait: false }],
      gens: [{ id: uid(), nom: "Papa", note: "Lui raconter le voyage", dernier: null }, { id: uid(), nom: "Marie", note: "Déménage le mois prochain : offrir un coup de main", dernier: null },
        { id: uid(), nom: "Grand-maman Lise", note: "", dernier: null, gardien: true, telephone: "+15145550101" }, { id: uid(), nom: "Sophie (voisine)", note: "", dernier: null, gardien: true, telephone: "+15145550102" }],
      depots: [], moments: [], prives: { ical_url: "" },
      // Courriels inventés : ce que Charlotte propose, à confirmer (visible par vous seul)
      adresse: { code: "0123456789ab", confirmation_gmail: null, dernier: null },
      propositions: [
        { id: uid(), action: "rappel", categorie: "facture", titre: "Payer la facture d'électricité", jour: d(4), heure: null, enfant: "", lien: null, expediteur: "energie-exemple.ca", statut: "proposee" },
        { id: uid(), action: "lien", categorie: "activite", titre: "Inscription au cours de natation", jour: d(3), heure: null, enfant: "Léa", lien: "https://www.example.com/inscription", lien_domaine: "www.example.com", expediteur: "piscine-exemple.ca", statut: "proposee" },
        { id: uid(), action: "repondre", categorie: "garderie", titre: "Confirmer la fête de Noël à la garderie", jour: d(2), heure: null, enfant: "", lien: null, reponse: "Bonjour, nous serons présents à la fête. Merci et à bientôt!", repondre_a: "garderie@example.com", expediteur: "example.com", statut: "proposee" },
        { id: uid(), action: "calendrier", categorie: "sante", titre: "Rendez-vous de santé", jour: d(7), heure: "09:15", enfant: "Hugo", lien: null, expediteur: "", statut: "proposee" },
        { id: uid(), action: "achat", categorie: "activite", titre: "Lunettes de piscine", jour: d(6), heure: null, enfant: "Léa", lien: null, expediteur: "piscine-exemple.ca", statut: "proposee" },
        { id: uid(), action: "attention", categorie: "autre", titre: "Courriel douteux", jour: null, heure: null, enfant: "", lien: null, expediteur: "colis-urgent.example", statut: "proposee" },
      ],
    };
  }
  const CLE_DEMO = () => (ESSAI ? "vestibule.essai" : "vestibule.demo");
  const demoSauver = () => { try { localStorage.setItem(CLE_DEMO(), JSON.stringify(Object.assign({}, S, { moi: null }))); } catch (e) {} };

  async function charger() {
    if (DEMO) {
      try { S = JSON.parse(localStorage.getItem(CLE_DEMO()) || "null"); } catch (e) { S = null; }
      if (!S) { S = exemple(); demoSauver(); }
      S.moi = S.membres.find((m) => m.user_id === "moi") || S.membres[0];
      S.propositions = S.propositions || []; S.adresse = S.adresse || null;
      return true;
    }
    await sb.rpc("lier_compte");
    const [f, ms, en, el, ac, ge, de, mo, pr, po, ad] = await Promise.all([
      sb.from("foyers").select("*").limit(1).maybeSingle(),
      sb.from("membres").select("id, user_id, prenom, telephone, role, fin_travail, rappel_soir, rappel_matin").order("cree"),
      sb.from("enfants").select("*").order("ordre"),
      sb.from("elements").select("*").gte("jour", plus(AUJ, -1)).order("jour").limit(500),
      sb.from("achats").select("*").order("cree").limit(300),
      sb.from("gens").select("*").order("cree").limit(100),
      sb.from("depots").select("*").eq("fait", false).order("cree").limit(100),
      sb.from("moments").select("*").gte("jour", plus(AUJ, -14)),
      sb.from("prives").select("*").maybeSingle(),
      sb.from("propositions").select("*").order("cree", { ascending: false }).limit(60),
      sb.from("adresses_privees").select("code, confirmation_gmail, dernier").maybeSingle(),
    ]);
    if (!f.data) { S = null; return false; }
    const session = await HoldingAI.session();
    const membres = ms.data || [];
    S = { foyer: f.data, membres, moi: membres.find((m) => m.user_id === (session && session.uid)) || membres[0] || {},
      enfants: en.data || [], elements: el.data || [], achats: ac.data || [], gens: ge.data || [], depots: de.data || [], moments: mo.data || [], prives: pr.data || { ical_url: "" }, propositions: po.data || [], adresse: ad.data || null };
    return true;
  }

  // Écritures : mise à jour immédiate de l'écran, puis la base
  const TABLES = { elements: 1, achats: 1, gens: 1, depots: 1, moments: 1, enfants: 1, membres: 1 };
  async function ajouter(table, row) {
    if (!TABLES[table] || !peutEcrire()) return;
    const r = Object.assign({ id: uid() }, row);
    S[table].push(r); rendre();
    if (DEMO) return demoSauver();
    const { data, error } = await sb.from(table).insert(row).select().single();
    if (error) { S[table] = S[table].filter((x) => x !== r); rendre(); return erreurBase(error); }
    Object.assign(r, data); rendre();
  }
  async function modifier(table, id, patch) {
    if (!peutEcrire()) return;
    const lst = table === "foyers" ? [S.foyer] : S[table], r = lst.find((x) => x.id === id); if (!r) return;
    const avant = Object.assign({}, r);
    Object.assign(r, patch); rendre();
    if (DEMO) return demoSauver();
    const { error } = await sb.from(table).update(patch).eq("id", id);
    if (error) { Object.assign(r, avant); rendre(); erreurBase(error); }
  }
  async function supprimer(table, id) {
    if (!peutEcrire()) return;
    const avant = S[table].slice();
    S[table] = S[table].filter((x) => x.id !== id); rendre();
    if (DEMO) return demoSauver();
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) { S[table] = avant; rendre(); erreurBase(error); }
  }
  function erreurBase(e) {
    const m = String((e && e.message) || "");
    toast(m.includes("limite_membres") ? "Quatre personnes au plus par foyer." : m.includes("cellulaire_invalide") ? "Ce numéro de cellulaire n'est pas valide."
      : m.includes("dernier_membre") ? "Le foyer doit garder au moins une personne." : m.includes("duplicate") ? "C'est déjà noté." : "Ça n'a pas été enregistré. Vérifiez la connexion et réessayez.");
  }

  // Temps réel : ce que le coparent ajoute arrive aussitôt
  let canal = null, rechargeT = null;
  function ecouter() {
    if (DEMO || canal) return;
    canal = sb.channel("vestibule");
    for (const t of ["elements", "achats", "gens", "membres", "foyers"]) {
      canal.on("postgres_changes", { event: "*", schema: "public", table: t }, () => { clearTimeout(rechargeT); rechargeT = setTimeout(async () => { if (!champActif()) { await charger(); rendre(); } }, 600); });
    }
    canal.subscribe();
  }
  const champActif = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };

  // Fonctions serveur (Claude, calendrier, rappels). En démo, Claude passe par l'artefact si c'est offert.
  async function fonction(nom, corps) {
    if (!DEMO) {
      const { data, error } = await sb.functions.invoke(nom, { body: corps });
      if (error) { let d = null; try { d = await error.context.json(); } catch (e) {} throw new Error((d && d.erreur) || "Le service n'a pas répondu."); }
      return data;
    }
    if (nom === "extraire") return extraireDemo(corps);
    if (nom === "calendrier") return { evenements: null };
    throw new Error("Pas offert en mode démo.");
  }
  let sampleP = null;
  const sampleDemo = () => sampleP || (sampleP = (window.claude && window.claude.use ? window.claude.use("sample").catch(() => null) : Promise.resolve(null)));
  async function extraireDemo(c) {
    const sample = await sampleDemo();
    if (!sample) throw new Error(ESSAI ? "Dans l'essai, Charlotte ne lit pas encore vos vrais messages. Créez votre foyer pour qu'elle lise ceux de l'école." : "En mode démo, la lecture par Claude fonctionne seulement dans l'aperçu Claude. Une fois l'app branchée sur Supabase, elle fonctionne partout.");
    const p = "Tu aides des parents occupés au Québec à ne rien manquer de l'école. Aujourd'hui : " + AUJ + ". Enfants : " + S.enfants.map((e) => e.prenom).join(", ") +
      ".\nRetiens SEULEMENT ce qui a une date ou demande une action des parents. Réponds uniquement en JSON : {\"elements\":[{\"genre\":\"activite|apporter|formulaire|payer|conge\",\"achat\":false,\"titre\":\"court, en français\",\"jour\":\"AAAA-MM-JJ\",\"heure\":\"HH:MM ou vide\",\"enfant\":\"prénom ou vide\",\"question\":\"pour une sortie ou un spectacle : question à poser à l'enfant le soir même, sinon vide\"}]}\n\nCONTENU :\n" + (c.texte || "(voir l'image)");
    const opts = {};
    if (c.image) { const b = await (await fetch("data:" + (c.media_type || "image/jpeg") + ";base64," + c.image)).blob(); opts.images = [b]; }
    const r = await sample(p, opts), t = r.text || "", v = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
    let n = 0;
    for (const x of v.elements || []) {
      if (!x.titre || !/^\d{4}-\d{2}-\d{2}$/.test(x.jour || "") || x.jour < AUJ) continue;
      if (x.achat) { S.achats.push({ id: uid(), texte: x.titre, pour: x.jour, fait: false }); n++; continue; }
      if (S.elements.some((e) => e.titre.toLowerCase() === x.titre.toLowerCase() && e.jour === x.jour)) continue;
      S.elements.push({ id: uid(), genre: GENRE[x.genre] ? x.genre : "activite", titre: x.titre, jour: x.jour, heure: /^\d{2}:\d{2}$/.test(x.heure || "") ? x.heure : null,
        enfant: x.enfant || "", question: x.question || "", source: c.image ? "Photo" : "Message collé", responsable: null, fait: false, planifie: false });
      n++;
    }
    demoSauver();
    return { ajoutes: n };
  }

  // =====================================================================
  // Logique du soir
  // =====================================================================
  const nomDe = (id) => { const m = S.membres.find((x) => x.id === id); return m ? (m.id === S.moi.id ? "Moi" : m.prenom || "Coparent") : ""; };
  const momentFait = (cle) => S.moments.some((m) => m.cle === cle && m.jour === AUJ);
  function moment() {
    const auj = S.elements.find((e) => e.jour === AUJ && e.question && !momentFait(e.id));
    // La question s'adresse à l'enfant (« tu »); Charlotte, elle, vouvoie le parent.
    if (auj) return { cle: auj.id, texte: "Demandez " + (auj.enfant ? "à " + auj.enfant : "aux enfants") + " : « " + auj.question.replace(/^./, (c) => c.toUpperCase()) + " »", pourquoi: "Aujourd'hui : " + auj.titre + (auj.enfant ? " (" + auj.enfant + ")" : "") + "." };
    const p = S.gens.filter((g) => g.note && !momentFait(g.id)).sort((a, b) => (a.dernier || "").localeCompare(b.dernier || ""))[0];
    if (p) return { cle: p.id, texte: p.nom + " : " + p.note, pourquoi: p.dernier ? "Dernier moment noté le " + fmt(p.dernier) + "." : "Vous l'avez noté, et ce n'est pas encore fait." };
    return null;
  }
  function conflits() {
    if (!cal || !cal.length) return [];
    const out = [];
    S.elements.filter((e) => e.jour === DEMAIN && e.heure && !e.fait).forEach((e) => {
      const [h, m] = hm(e.heure).split(":").map(Number), t = h * 60 + m;
      cal.filter((v) => !v.journee).forEach((v) => {
        const a = v.debut.split(":").map(Number), b = v.fin.split(":").map(Number), da = a[0] * 60 + a[1], db = b[0] * 60 + b[1];
        if (da <= t + 60 && db >= t - 60) out.push({ id: e.id, texte: e.titre + " : vous avez « " + v.titre + " » de " + v.debut + " à " + v.fin + "." });
      });
    });
    return out;
  }
  async function chargerCal() {
    // Démo et essai : un agenda d'exemple (un appel demain à 14 h), pour voir Charlotte repérer un conflit
    if (DEMO) { cal = [{ titre: "Appel avec un client (exemple)", debut: "14:00", fin: "14:30", journee: false }]; return; }
    if (!(S.prives && S.prives.ical_url)) { cal = null; return; }
    try { const r = await fonction("calendrier", { action: "demain" }); cal = r.evenements; calErr = ""; }
    catch (e) { cal = null; calErr = e.message; }
    if (onglet === "ce-soir") rendre();
  }

  // =====================================================================
  // Écrans
  // =====================================================================
  // Forfait : essai jusqu'au 30 septembre 2027 (30 jours au moins), puis 19,99 $ par année pour le foyer (paiement sur le site, comme Le Commis)
  function etatForfait() {
    const f = S && S.foyer; if (!f || DEMO) return { actif: true, type: "demo" };
    const now = Date.now(), essai = f.essai_fin ? new Date(f.essai_fin).getTime() : 0, paye = f.paye_jusqua ? new Date(f.paye_jusqua).getTime() : 0;
    if (paye > now) return { actif: true, type: "paye", jusqua: f.paye_jusqua };
    if (essai > now) return { actif: true, type: "essai", jours: Math.max(1, Math.ceil((essai - now) / 864e5)), fin: new Date(essai).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Toronto" }) };
    return { actif: false, type: "termine" };
  }
  const estProprio = () => S && S.moi && S.moi.role === "proprio";
  const lienAchat = () => `${cfg.siteUrl || "https://levestibule.ai/"}achat?foyer=${encodeURIComponent(S.foyer.id)}&nom=${encodeURIComponent(S.foyer.nom || "")}`;
  function bandeauForfait() {
    const e = etatForfait(), proprio = estProprio(), nomProprio = ((S.membres.find((m) => m.role === "proprio") || {}).prenom) || "Le propriétaire du foyer";
    const acheter = proprio ? `<a class="btn small" href="${esc(lienAchat())}" target="_blank" rel="noopener">Acheter · ${esc(cfg.prix || "19,99 $ par année")}</a>` : `<span>${esc(nomProprio)} pourra acheter l'app.</span>`;
    if (e.type === "essai" && e.jours <= 7) return `<div class="bandeau"><span><b>Essai gratuit</b> : ${e.jours} jour${e.jours > 1 ? "s" : ""} restant${e.jours > 1 ? "s" : ""}.</span>${acheter}</div>`;
    if (e.type === "termine") return `<div class="bandeau fini"><span><b>L'essai gratuit est terminé.</b> Vos données sont gardées : vous pouvez les consulter, mais plus les modifier.</span>${acheter}</div>`;
    return "";
  }
  function blocForfait() {
    const e = etatForfait(), proprio = estProprio();
    if (e.type === "demo") return "";
    const btn = proprio ? `<div class="row"><a class="btn" href="${esc(lienAchat())}" target="_blank" rel="noopener">${e.type === "paye" ? "Renouveler" : "Acheter"} · ${esc(cfg.prix || "19,99 $ par année")}</a></div>` : "";
    return `<div class="card"><h2>Forfait du foyer</h2><p>${e.type === "paye" ? `Forfait actif jusqu'au ${esc(fmt(String(e.jusqua).slice(0, 10)))}.` : e.type === "essai" ? (e.jours > 30 ? `Essai gratuit <b>jusqu'au ${esc(e.fin)}</b>. Tout est ouvert.` : `Essai gratuit : <b>${e.jours} jour${e.jours > 1 ? "s" : ""}</b> restant${e.jours > 1 ? "s" : ""}. Tout est ouvert.`) : "L'essai gratuit est terminé : lecture seule."}</p>
      <p class="muted">Un seul paiement pour 12 mois, fait par le propriétaire du foyer. Toute la famille en profite, jusqu'à 4 personnes. Sans renouvellement automatique.</p>${btn}</div>`;
  }
  // En lecture seule, on prévient au lieu d'écrire
  const peutEcrire = () => { if (etatForfait().actif) return true; toast("L'essai est terminé : le propriétaire du foyer peut acheter l'app pour continuer."); return false; };

  function ligne(e, avecDate) {
    return `<li class="${e.fait ? "done" : ""}"><button class="check${e.fait ? " on" : ""}" data-a="el-fait" data-id="${esc(e.id)}" aria-label="${e.fait ? "Remettre à faire" : "Marquer comme fait"}"></button><div class="grow"><div class="t">${esc(e.titre)}</div><div>` +
      `<span class="tag">${esc(GENRE[e.genre] || "Note")}</span>${e.enfant ? `<span class="tag">${esc(e.enfant)}</span>` : ""}${avecDate ? `<span class="tag">${esc(fmt(e.jour))}${e.heure ? " · " + esc(hm(e.heure)) : ""}</span>` : e.heure ? `<span class="tag">${esc(hm(e.heure))}</span>` : ""}` +
      (e.garde_par && nomGardien(e.garde_par) ? `<span class="tag ok">Garde : ${esc(nomGardien(e.garde_par))}</span>` : "") +
      `</div><div class="row"><button class="ghost small" data-a="el-qui" data-id="${esc(e.id)}">${esc(nomDe(e.responsable) || "Qui s'en occupe?")}</button>${e.source ? `<span class="muted">${esc(e.source)}</span>` : ""}</div></div>` +
      `<button class="icon" data-a="el-suppr" data-id="${esc(e.id)}" aria-label="Supprimer">×</button></li>`;
  }

  function vueSoir() {
    const dem = S.elements.filter((e) => e.jour === DEMAIN && e.genre !== "conge");
    const bientot = S.elements.filter((e) => (e.genre === "formulaire" || e.genre === "payer") && !e.fait && dans(e.jour) > 1 && dans(e.jour) <= 3);
    const ach = S.achats.filter((a) => !a.fait && a.pour && dans(a.pour) <= 3);
    const conges = S.elements.filter((e) => e.genre === "conge" && !e.planifie && dans(e.jour) >= 1 && dans(e.jour) <= 14);
    const cf = conflits(), m = moment(), dep = S.depots.filter((d) => !d.fait);
    const vide = !dem.length && !bientot.length && !ach.length && !conges.length && !cf.length;
    const micro = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    return vueCourriels() + `<div class="card"><h2><span class="n">1</span>Déposer le travail</h2><p class="muted">Ce qui vous trotte dans la tête. Ça vous attendra demain matin.</p>
      <textarea id="depot" placeholder="Rappeler le fournisseur, finir la présentation…">${esc(brouillon)}</textarea>
      <div class="row">${micro ? `<button class="ghost" data-a="micro" id="micro">Dicter</button>` : ""}<button data-a="deposer">Déposer</button></div>
      ${micro ? "" : `<p class="muted" style="margin-top:8px">Astuce : le micro du clavier permet de dicter.</p>`}
      ${dep.length ? `<ul class="list" style="margin-top:10px">${dep.map((d) => `<li><button class="check" data-a="dep-fait" data-id="${esc(d.id)}" aria-label="Réglé"></button><div class="grow">${esc(d.texte)}<div class="muted">Déposé ${esc(d.jour === AUJ ? "aujourd'hui" : fmt(d.jour))}</div></div></li>`).join("")}</ul>` : ""}</div>
    <div class="card"><h2><span class="n">2</span>Demain à la maison</h2>
      ${cf.map((c) => `<div class="alerte"><p>Conflit : ${esc(c.texte)}</p>${(() => { const e = S.elements.find((x) => x.id === c.id); return e && e.garde_par && nomGardien(e.garde_par) ? `<span class="tag ok">Garde : ${esc(nomGardien(e.garde_par))}</span>` : boutonGarde(c.id); })()}</div>`).join("")}
      ${dem.length ? `<ul class="list">${dem.map((e) => ligne(e, false)).join("")}</ul>` : ""}
      ${bientot.length ? `<div class="date">BIENTÔT</div><ul class="list">${bientot.map((e) => ligne(e, true)).join("")}</ul>` : ""}
      ${ach.length ? `<div class="date">À ACHETER</div><ul class="list">${ach.map((a) => `<li><button class="check" data-a="ach-fait" data-id="${esc(a.id)}" aria-label="Acheté"></button><div class="grow"><div class="t">${esc(a.texte)}</div><span class="tag warn">Pour ${esc(fmt(a.pour))}</span></div></li>`).join("")}</ul>` : ""}
      ${conges.map((c) => `<div class="row" style="justify-content:space-between"><span><b>${esc(c.titre)}</b> dans ${dans(c.jour)} jours (${esc(fmt(c.jour))}). Rien de prévu pour les enfants?</span><span class="row" style="margin:0">${boutonGarde(c.id)}<button class="ghost small" data-a="conge-prevu" data-id="${esc(c.id)}">C'est prévu</button></span></div>`).join("")}
      ${vide ? `<p class="muted">Rien pour demain. Bonne soirée.</p>` : ""}
      ${cal ? `<p class="muted" style="margin-top:8px">Votre calendrier demain : ${cal.length ? esc(cal.filter((v) => !v.journee).slice(0, 4).map((v) => v.debut + " " + v.titre).join(", ") || "rien d'heure fixe") : "rien"}</p>` : calErr ? `<p class="muted">${esc(calErr)}</p>` : ""}</div>
    <div class="card"><h2><span class="n">3</span>Un moment ce soir</h2>
      ${m ? `<div class="moment">${LUCIE}<div><div class="qui">Charlotte vous suggère</div>${esc(m.texte)}<div class="why">${esc(m.pourquoi)}</div></div></div><div class="row"><button data-a="m-fait" data-cle="${esc(m.cle)}">C'est fait</button><button class="ghost" data-a="m-pas" data-cle="${esc(m.cle)}">Pas ce soir</button></div>`
        : `<p class="muted">Ajoutez quelqu'un dans Gens, ou laissez l'école me donner des idées. — Charlotte</p>`}</div>`;
  }

  // ---------- Vos courriels : ce que Charlotte propose (adresse personnelle). Elle n'envoie, ne paie et ne supprime jamais rien :
  // chaque action se confirme d'un toucher, et seule la personne la voit tant qu'elle ne la partage pas.
  let tousCourriels = false;
  const coparents = () => S.membres.filter((m) => m.id !== S.moi.id && m.user_id);
  function carteProposition(p) {
    const i = esc(p.id), quand = p.jour ? `<span class="tag">${esc(fmt(p.jour))}${p.heure ? " · " + esc(hm(p.heure)) : ""}</span>` : "";
    const tags = quand + (p.enfant ? `<span class="tag">${esc(p.enfant)}</span>` : "");
    const ignorer = `<button class="lien" data-a="pr-ecarter" data-id="${i}">Ignorer</button>`;
    if (p.action === "attention") return `<li class="prop douteux"><div class="t">Attention : ce courriel ressemble à une arnaque</div>
      <p>${p.expediteur ? `Il vient de <b>${esc(p.expediteur)}</b>. ` : ""}N'ouvrez aucun lien et ne répondez pas. En cas de doute, passez par le site ou le numéro que vous connaissez déjà.</p><div class="suite">${ignorer.replace("Ignorer", "Compris")}</div></li>`;
    const lien = p.action === "lien" && /^https:\/\//.test(p.lien || "");
    const mail = p.action === "repondre" && p.reponse ? `mailto:${encodeURIComponent(p.repondre_a || "").replace(/%40/g, "@")}?body=${encodeURIComponent(p.reponse)}` : "";
    const principal = p.action === "achat" ? `<button data-a="pr-achat" data-id="${i}">Mettre dans À acheter</button>`
      : lien ? `<a class="btn" href="${esc(p.lien)}" target="_blank" rel="noopener noreferrer">Ouvrir ${esc(p.lien_domaine || "")}</a>`
      : mail ? `<a class="btn" href="${esc(mail)}">Répondre dans mon courriel</a>`
      : p.action === "rappel" ? `<button data-a="pr-moi" data-id="${i}">Me le rappeler la veille</button>`
      : `<button data-a="pr-agenda" data-id="${i}">Ajouter à mon calendrier</button>`;
    const suite = [];
    if (mail) suite.push(`<button class="lien" data-a="copier" data-t="${esc(p.reponse)}">Copier la réponse</button>`);
    if (p.jour && (lien || mail)) suite.push(`<button class="lien" data-a="pr-moi" data-id="${i}">Me le rappeler la veille</button>`);
    if (p.jour && p.action !== "achat") {
      suite.push(...coparents().map((m) => `<button class="lien" data-a="pr-famille" data-id="${i}" data-qui="${esc(m.id)}">Confier à ${esc(m.prenom || "l'autre parent")}</button>`));
      suite.push(`<button class="lien" data-a="pr-famille" data-id="${i}">Partager à la famille</button>`);
    }
    suite.push(ignorer);
    return `<li class="prop"><div class="t">${esc(p.titre)}</div><div>${tags}</div>
      ${p.expediteur ? `<p class="muted">Courriel de ${esc(p.expediteur)}${lien && p.lien_domaine && !p.expediteur.endsWith(p.lien_domaine.replace(/^www\./, "")) ? `. Le lien mène à <b>${esc(p.lien_domaine)}</b> : vérifiez que c'est bien le bon site` : ""}.</p>` : lien ? `<p class="muted">Vous avez transféré ce courriel. Le lien mène à <b>${esc(p.lien_domaine)}</b> : vérifiez que c'est bien le bon site.</p>` : ""}
      ${mail ? `<p class="reponse">« ${esc(p.reponse)} »</p>` : ""}
      <div class="row">${principal}</div><div class="suite">${suite.join("")}</div></li>`;
  }
  function vueCourriels() {
    const l = (S.propositions || []).filter((p) => p.statut !== "gardee" && (!p.jour || dans(p.jour) >= 0)).sort((a, b) => (b.action === "attention") - (a.action === "attention")); // une arnaque possible passe en premier
    const g = (S.propositions || []).filter((p) => p.statut === "gardee" && dans(p.jour) >= 0).sort((a, b) => a.jour.localeCompare(b.jour));
    if (!l.length && !g.length) return "";
    const vus = tousCourriels ? l : l.slice(0, 2);
    return `<div class="card" id="courriels"><h2>Vos courriels</h2><p class="muted">Vous seul voyez ceci. Charlotte propose, vous confirmez.</p>
      ${vus.length ? `<ul class="list">${vus.map(carteProposition).join("")}</ul>` : ""}
      ${l.length > 2 ? `<div class="row"><button class="ghost small" data-a="pr-tous">${tousCourriels ? "Montrer moins" : `Voir les ${l.length - 2} autres`}</button></div>` : ""}
      ${g.length ? `<div class="date">À NE PAS OUBLIER</div><ul class="list">${g.map((p) => `<li><button class="check" data-a="pr-ecarter" data-id="${esc(p.id)}" aria-label="Fait"></button><div class="grow"><div class="t">${esc(p.titre)}</div><span class="tag">${esc(fmt(p.jour))}${p.heure ? " · " + esc(hm(p.heure)) : ""}</span>${p.enfant ? `<span class="tag">${esc(p.enfant)}</span>` : ""}</div></li>`).join("")}</ul>` : ""}</div>`;
  }
  // Régler une proposition : l'écran tout de suite, puis la base (tout ou rien, fonction regler_proposition)
  async function regler(id, choix, qui) {
    if (choix !== "ecarter" && !peutEcrire()) return false;
    const p = S.propositions.find((x) => x.id === id); if (!p) return false;
    const avant = S.propositions.slice(), copie = Object.assign({}, p);
    if (choix === "moi") Object.assign(p, { statut: "gardee", lien: null, reponse: null, expediteur: "" });
    else S.propositions = S.propositions.filter((x) => x.id !== id);
    if (DEMO) {
      if (choix === "achat") S.achats.push({ id: uid(), texte: p.titre, pour: p.jour, fait: false });
      if (choix === "famille") S.elements.push({ id: uid(), genre: p.categorie === "facture" ? "payer" : p.action === "lien" ? "formulaire" : "activite", titre: p.titre, jour: p.jour, heure: p.heure, enfant: p.enfant, question: "", source: "Courriel", responsable: qui || null, fait: false, planifie: false });
      rendre(); demoSauver(); return true;
    }
    rendre();
    const { error } = await sb.rpc("regler_proposition", { p_id: id, p_choix: choix, p_responsable: qui || null });
    if (error) { Object.assign(p, copie); S.propositions = avant; rendre(); erreurBase(error); return false; }
    if (choix === "famille" || choix === "achat") { await charger(); rendre(); }
    return true;
  }
  // Un rendez-vous dans le calendrier du téléphone (fichier .ics fait sur l'appareil, rien n'est envoyé)
  async function versCalendrier(p) {
    const t = (x) => String(x).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\r?\n/g, " "), j = p.jour.replace(/-/g, ""), h = hm(p.heure).replace(":", "");
    const fin = h ? (Number(h.slice(0, 2)) < 23 ? String(Number(h.slice(0, 2)) + 1).padStart(2, "0") + h.slice(2) : "2359") : "";
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//L'Etabli//Le Vestibule//FR", "BEGIN:VEVENT", `UID:${p.id}@levestibule`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}`,
      h ? `DTSTART:${j}T${h}00` : `DTSTART;VALUE=DATE:${j}`, h ? `DTEND:${j}T${fin}00` : `DTEND;VALUE=DATE:${plus(p.jour, 1).replace(/-/g, "")}`,
      "SUMMARY:" + t(p.titre + (p.enfant ? ` (${p.enfant})` : "")), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const f = new File([ics], "rendez-vous.ics", { type: "text/calendar" });
    if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e && e.name === "AbortError") return false; }
    }
    const u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    return true;
  }

  function vueEcole() {
    const avenir = S.elements.filter((e) => e.genre !== "conge" && dans(e.jour) >= 0).sort((a, b) => (a.jour + (a.heure || "")).localeCompare(b.jour + (b.heure || "")));
    let jour = "", liste = "";
    for (const e of avenir) { if (e.jour !== jour) { liste += (jour ? "</ul>" : "") + `<div class="date">${esc(fmt(e.jour).toUpperCase())}</div><ul class="list">`; jour = e.jour; } liste += ligne(e, false); }
    if (jour) liste += "</ul>";
    const conges = S.elements.filter((e) => e.genre === "conge" && dans(e.jour) >= 0).sort((a, b) => a.jour.localeCompare(b.jour));
    const adr = `famille-${S.foyer.code_courriel}@${cfg.domaineCourriel || "levestibule.ai"}`;
    return `<div class="card" id="ajouter"><h2>Ajouter une activité de l'école</h2><p class="muted">Claude en retire les dates et les choses à faire. Le texte des messages n'est pas conservé.</p>
      <div class="row"><label class="btn" style="margin:0">Photo ou capture<input type="file" accept="image/*" id="photo" hidden></label></div>
      <textarea id="coller" placeholder="Ou collez un message de Mozaïk, de Clic école ou du groupe de la classe" style="margin-top:10px"></textarea>
      <div class="row"><button class="ghost" data-a="extraire"${occupe ? " disabled" : ""}>Lire le message</button></div>
      <div class="status" aria-live="polite">${esc(occupe || statut)}</div>
      ${S.foyer.dernier_courriel ? `<p class="muted">Dernier courriel de l'école reçu : ${esc(new Date(S.foyer.dernier_courriel).toLocaleString("fr-CA", { dateStyle: "medium", timeStyle: "short" }))}.</p>`
        : `<p class="muted" style="margin-top:6px">Les courriels transférés à <b>${esc(adr)}</b> arrivent ici tout seuls. <button class="lien" data-a="aller" data-o="reglages">Comment faire</button></p>`}</div>
    <div class="card"><h2>À venir</h2>${liste || `<p class="muted">Rien à venir pour l'instant.</p>`}</div>
    <div class="card"><h2>Calendrier scolaire</h2>
      ${conges.length ? `<ul class="list">${conges.map((c) => `<li><div class="grow"><div class="t">${esc(c.titre)}</div><span class="tag">${esc(fmt(c.jour))}</span>${c.planifie ? `<span class="tag">Prévu</span>` : ""}</div><button class="icon" data-a="el-suppr" data-id="${esc(c.id)}" aria-label="Supprimer">×</button></li>`).join("")}</ul>` : `<p class="muted">Aucun congé noté.</p>`}
      <p class="muted" style="margin-top:8px">Collez le calendrier annuel de votre centre de services scolaire (journées pédagogiques et congés) dans la boîte ci-dessus, ou prenez-le en photo.</p></div>`;
  }

  function vueAchats() {
    const l = S.achats.slice().sort((a, b) => (a.fait - b.fait) || (a.pour || "9").localeCompare(b.pour || "9"));
    return `<div class="card"><h2>À acheter</h2><div class="row"><input id="ach-t" placeholder="Carton à affiche, costume…" maxlength="160"><input id="ach-d" type="date" style="flex:0 1 170px" aria-label="Pour quand"><button data-a="ach-ajout">Ajouter</button></div>
      <ul class="list" style="margin-top:8px">${l.map((a) => `<li class="${a.fait ? "done" : ""}"><button class="check${a.fait ? " on" : ""}" data-a="ach-fait" data-id="${esc(a.id)}" aria-label="Acheté"></button><div class="grow"><div class="t">${esc(a.texte)}</div>${a.pour ? `<span class="tag${dans(a.pour) <= 3 && !a.fait ? " warn" : ""}">Pour ${esc(fmt(a.pour))}</span>` : ""}</div><button class="icon" data-a="ach-suppr" data-id="${esc(a.id)}" aria-label="Supprimer">×</button></li>`).join("")}</ul>
      ${l.length ? "" : `<p class="muted">Rien à acheter.</p>`}</div>`;
  }

  function vueGens() {
    const gardiens = S.gens.filter((g) => g.gardien);
    return `<div class="card"><h2>Les gens qui comptent</h2><p class="muted">Notez ce que vous voulez leur dire ou leur demander. Charlotte vous le rappellera au bon moment.</p>
      <div class="row"><input id="g-n" placeholder="Nom" style="flex:0 1 140px" maxlength="60"><input id="g-t" placeholder="Lui demander comment s'est passée l'entrevue" maxlength="300"><button data-a="g-ajout">Ajouter</button></div>
      <ul class="list" style="margin-top:8px">${S.gens.filter((g) => !g.gardien || g.note).map((g) => `<li><div class="grow"><div class="t">${esc(g.nom)}</div><div>${esc(g.note)}</div>${g.dernier ? `<div class="muted">Dernier moment : ${esc(fmt(g.dernier))}</div>` : ""}</div><button class="icon" data-a="g-suppr" data-id="${esc(g.id)}" aria-label="Supprimer">×</button></li>`).join("")}</ul></div>
    <div class="card" id="gardiens"><h2>Gardiens de confiance</h2><p class="muted">Les gens de votre entourage qui peuvent garder les enfants. Devant un congé ou une sortie hâtive, Charlotte prépare un texto que vous leur envoyez vous-même. L'app ne leur écrit jamais.</p>
      <div class="row"><input id="gd-n" placeholder="Grand-maman, la voisine…" style="flex:1 1 160px" maxlength="60"><input id="gd-tel" type="tel" inputmode="tel" autocomplete="off" placeholder="Cellulaire" style="flex:1 1 140px" maxlength="30"><button data-a="gd-ajout">Ajouter</button></div>
      <ul class="list" style="margin-top:8px">${gardiens.map((g) => `<li><div class="grow"><div class="t">${esc(g.nom)}</div>${g.telephone ? `<div class="muted">${esc(g.telephone)}</div>` : `<div class="muted">Sans cellulaire</div>`}</div><button class="icon" data-a="g-suppr" data-id="${esc(g.id)}" aria-label="Retirer ${esc(g.nom)}">×</button></li>`).join("")}</ul>
      ${gardiens.length ? "" : `<p class="muted">Aucun gardien pour l'instant.</p>`}</div>`;
  }

  // ---------- Trouver un gardien (étape 1 : dans l'entourage, par texto envoyé du téléphone du parent)
  const nomGardien = (id) => ((S.gens.find((g) => g.id === id) || {}).nom) || "";
  const boutonGarde = (id) => `<button class="ghost small" data-a="garde" data-id="${esc(id)}">Trouver un gardien</button>`;
  function messageGarde(e) {
    const jour = new Date(e.jour + "T12:00:00").toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" });
    const enfants = e.enfant || S.enfants.map((x) => x.prenom).join(" et ") || "les enfants";
    const quand = e.genre === "conge" ? `le ${jour} (${e.titre.toLowerCase()})` : `le ${jour}${e.heure ? " à partir de " + hm(e.heure).replace(":", " h ").replace(" h 00", " h") : ""}`;
    const moi = S.moi && S.moi.prenom && S.moi.prenom !== "Moi" ? " " + S.moi.prenom : "";
    return `Bonjour! Serais-tu disponible ${quand} pour garder ${enfants}? Merci!${moi}`;
  }
  const lienTexto = (tel, msg) => `sms:${String(tel).replace(/[^\d+]/g, "")}?&body=${encodeURIComponent(msg)}`; // « ?&body= » marche sur iPhone et Android
  function vueGarde() {
    const e = S.elements.find((x) => x.id === garde); if (!e) return "";
    const gardiens = S.gens.filter((g) => g.gardien), msg = messageGarde(e);
    return `<div class="card garde" id="carte-garde"><h2>Trouver un gardien</h2>
      <p><b>${esc(e.titre)}</b> · ${esc(fmt(e.jour))}${e.heure ? " · " + esc(hm(e.heure)) : ""}${e.enfant ? " · " + esc(e.enfant) : ""}</p>
      ${gardiens.length ? `<label for="garde-msg">Le texto (vous pouvez le changer)</label><textarea id="garde-msg">${esc(msg)}</textarea>
        <ul class="list">${gardiens.map((g) => `<li><div class="grow"><div class="t">${esc(g.nom)}</div></div>${g.telephone ? `<a class="btn ghost garde-sms" data-tel="${esc(g.telephone)}" href="${esc(lienTexto(g.telephone, msg))}">Texto</a>` : ""}<button class="ghost small" data-a="garde-oui" data-id="${esc(g.id)}">A dit oui</button></li>`).join("")}</ul>
        <div class="row"><button class="ghost" data-a="garde-copier">Copier le texto</button><button class="ghost" data-a="garde-fermer">Fermer</button></div>
        <p class="muted" style="margin-top:8px">Le texto part de votre téléphone. Quand quelqu'un accepte, touchez « A dit oui ».</p>`
      : `<p class="muted">Ajoutez d'abord vos gardiens de confiance : grand-maman, la voisine, une gardienne connue.</p><div class="row"><button data-a="aller" data-o="gens">Ajouter des gardiens</button><button class="ghost" data-a="garde-fermer">Fermer</button></div>`}</div>`;
  }

  function vueReglages() {
    const f = S.foyer, moi = S.moi, adr = `famille-${f.code_courriel}@${cfg.domaineCourriel || "levestibule.ai"}`;
    const exp = f.expediteurs.split(",").map((s) => s.trim()).filter(Boolean);
    const filtre = exp.length ? `from:(${exp.join(" OR ")})` : "";
    const moiAdr = S.adresse && S.adresse.code ? `moi-${S.adresse.code}@${cfg.domaineCourriel || "levestibule.ai"}` : "";
    const confirmer = (u, nom) => (/^https:\/\//.test(u || "") ? `<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener">Confirmer ${nom}</a> ` : "");
    const confirmations = confirmer(f.confirmation_gmail, "l'adresse de la famille") + confirmer(S.adresse && S.adresse.confirmation_gmail, "votre adresse");
    const lienCal = DEMO ? "" : `${cfg.supabaseUrl}/functions/v1/calendrier?jeton=${f.jeton_calendrier}`;
    // Réglages (compétence etabli-reglages, 6 décembre 2026) : d'abord le bloc commun de L’Établi (reglages.js, monté dans brancher()),
    // puis « Réglages du Vestibule ». En démo et en essai (sans compte), seulement les réglages du Vestibule.
    const communs = !DEMO && !ESSAI ? `<div id="rg-communs"></div><h2 class="sous-titre rg-titre-propres">Réglages du Vestibule</h2>` : "";
    return `${communs}<div class="card"><h2>Vous</h2>
      <label for="r-prenom">Votre prénom</label><input id="r-prenom" value="${esc(moi.prenom || "")}" maxlength="40">
      <label for="r-fin">Fin habituelle de votre journée de travail</label><input id="r-fin" type="time" value="${esc(hm(moi.fin_travail) || "17:30")}">
      <label class="inline"><input type="checkbox" id="r-soir"${moi.rappel_soir !== false ? " checked" : ""}> Rappel du soir à cette heure (lundi au vendredi)</label>
      <label class="inline"><input type="checkbox" id="r-matin"${moi.rappel_matin !== false ? " checked" : ""}> Rappel vers 7 h, seulement si quelque chose doit partir avec un enfant</label>
      <div class="row"><button data-a="r-moi">Enregistrer</button>${DEMO ? "" : `<button class="ghost" data-a="notif">Activer les notifications sur ce téléphone</button>`}</div>
      <p class="muted" id="notif-etat" style="margin-top:8px"></p></div>

    <div class="card"><h2>La famille</h2>
      <h3>Enfants</h3><ul class="list">${S.enfants.map((e) => `<li><div class="grow t">${esc(e.prenom)}</div><button class="icon" data-a="enf-suppr" data-id="${esc(e.id)}" aria-label="Retirer">×</button></li>`).join("")}</ul>
      <div class="row"><input id="enf-p" placeholder="Prénom" maxlength="40"><button class="ghost" data-a="enf-ajout">Ajouter</button></div>
      <h3>Coparent</h3><ul class="list">${S.membres.map((m) => `<li><div class="grow"><div class="t">${esc(m.id === moi.id ? (m.prenom || "Moi") + " (vous)" : m.prenom || "Coparent")}</div>${m.user_id ? "" : `<div class="muted">Invité : ${esc(m.telephone || "")}. Il se connecte avec son compte L’Établi, sur ce numéro.</div>`}</div>${m.id === moi.id ? "" : `<button class="icon" data-a="mem-suppr" data-id="${esc(m.id)}" aria-label="Retirer">×</button>`}</li>`).join("")}</ul>
      ${S.membres.length < 4 ? `<div class="row"><input id="mem-p" placeholder="Prénom" style="flex:0 1 140px" maxlength="40"><input id="mem-t" type="tel" placeholder="Cellulaire" autocomplete="off"><button class="ghost" data-a="mem-ajout">Inviter</button></div>` : ""}
      <p class="muted" style="margin-top:8px">Vous voyez tous les deux les mêmes éléments, et chacun peut en prendre un. Ce que vous déposez du travail reste à vous.</p></div>

    <div class="card" id="r-courriels"><h2>Vos courriels</h2>
      <p>Transférez un courriel au Vestibule : Charlotte en retire ce qu'il y a à faire, puis oublie le texte. Elle n'a aucun accès à votre boîte, et elle n'envoie, ne paie et ne supprime jamais rien.</p>
      <h3>Pour les enfants : l'adresse de la famille</h3>
      <p class="muted">École, garderie, activités. <b>Les deux parents voient</b> ce qui y arrive.</p>
      <div class="adresse">${esc(adr)}</div><div class="row"><button class="ghost small" data-a="copier" data-t="${esc(adr)}">Copier l'adresse</button></div>
      <h3>Pour tout le reste : votre adresse à vous</h3>
      <p class="muted">Rendez-vous, factures, livraisons. <b>Vous seul voyez</b> ce qui y arrive, tant que vous ne le partagez pas. Ne donnez cette adresse à personne.</p>
      ${moiAdr ? `<div class="adresse">${esc(moiAdr)}</div><div class="row"><button class="ghost small" data-a="copier" data-t="${esc(moiAdr)}">Copier mon adresse</button></div>` : DEMO ? "" : `<div class="row"><button class="ghost small" data-a="mon-adresse">Créer mon adresse</button></div>`}
      <h3>Un courriel à la fois</h3>
      <p class="muted">Dans votre courriel, touchez Transférer, puis collez l'adresse. Enregistrez-la dans vos contacts sous « Charlotte » : ce sera plus vite la prochaine fois.</p>
      <h3>Automatique, avec Gmail</h3>
      <ol class="etapes"><li>Sur un ordinateur : Paramètres, <b>Voir tous les paramètres</b>, onglet <b>Transfert et POP/IMAP</b>, puis <b>Ajouter une adresse de transfert</b>. Collez l'une des deux adresses.</li>
        <li>Gmail envoie une confirmation à cette adresse. ${confirmations || "Elle apparaîtra ici dans une minute ou deux, avec un bouton."}</li>
        <li>Créez un filtre pour l'expéditeur, puis choisissez <b>Transférer à</b>. Ne transférez pas tout votre courriel.</li></ol>
      <label for="r-filtre">L'expéditeur à filtrer</label><div class="row"><input id="r-filtre" placeholder="info@clinique.ca" autocapitalize="off" autocomplete="off"><button class="ghost" data-a="filtre">Copier la recherche</button></div>
      <p class="muted">À coller dans le filtre Gmail. Cette adresse n'est pas enregistrée.</p>
      <label for="r-exp">Adresses de l'école (séparées par des virgules)</label><input id="r-exp" value="${esc(f.expediteurs)}" placeholder="ecole-du-quartier.qc.ca, enseignante@…">
      <div class="row"><button class="ghost small" data-a="r-exp">Enregistrer</button></div>
      ${filtre ? `<p style="margin-top:8px">Recherche à coller dans le filtre Gmail :</p><div class="adresse">${esc(filtre)}</div><div class="row"><button class="ghost small" data-a="copier" data-t="${esc(filtre)}">Copier la recherche</button></div>` : ""}
      <p class="muted" style="margin-top:8px">Avec Outlook ou une autre boîte, créez une règle de transfert vers la même adresse. Charlotte lit jusqu'à 20 courriels par jour pour votre foyer; les suivants ne sont pas lus. Ne transférez jamais de mots de passe ni de résultats médicaux.</p></div>

    <div class="card"><h2>Les calendriers</h2>
      <h3>Voir les conflits avec votre agenda</h3>
      <p class="muted">Google Agenda sur ordinateur : Paramètres, choisissez votre agenda, puis <b>Adresse secrète au format iCal</b>. Collez-la ici. Elle reste à vous : votre coparent ne la voit pas.</p>
      <div class="row"><input id="r-ical" type="url" value="${esc((S.prives && S.prives.ical_url) || "")}" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics"><button class="ghost" data-a="r-ical">Enregistrer</button></div>
      ${lienCal ? `<h3>L'école dans votre agenda</h3><p class="muted">Abonnez-vous à ce lien (Google Agenda : Autres agendas, +, À partir de l'URL; iPhone : Réglages, Calendrier, Comptes, Ajouter un calendrier avec abonnement).</p>
        <div class="adresse">${esc(lienCal)}</div><div class="row"><button class="ghost small" data-a="copier" data-t="${esc(lienCal)}">Copier le lien</button></div>` : ""}</div>

    ${blocForfait()}
    ${ESSAI ? `<div class="card"><h2>Essai</h2><p class="muted">Une soirée d'exemple, gardée sur cet appareil. Rien n'est envoyé.</p><div class="row"><button data-a="commencer">Créer mon foyer</button><button class="ghost" data-a="demo-exemple">Remettre l'exemple</button></div></div>` : ""}
    <div class="card"${ESSAI ? " hidden" : ""}><h2>${DEMO ? "Mode démo" : "Le foyer"}</h2>
      ${DEMO ? `<p class="muted">Les données d'exemple restent sur cet appareil.</p><div class="row"><button class="ghost" data-a="demo-vider">Tout effacer</button><button class="ghost" data-a="demo-exemple">Remettre l'exemple</button></div>`
        : `<p class="muted">Fuseau horaire : ${esc(f.fuseau)}</p><div class="row"><button class="ghost" type="button" data-hai-inviter>Inviter quelqu'un</button></div>`}</div>`;
  }

  // ---------- Gabarit « L'app selon l'appareil » (29 novembre 2026)
  const PORTRAIT = "https://compte.letabli.ai/personnages/charlotte.webp";
  // Les deux icônes communes de L'Établi (30 novembre 2026), sans texte : « Une idée? » et « Questions et problèmes »
  const AMPOULE = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const QUESTION = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.2" fill="currentColor"/></svg>`;
  // Barre du haut commune (3 décembre 2026) : logo de l'app, puis 💡 et ? qui ouvrent la petite fenêtre aide.js (on reste dans l'app),
  // et le rond des initiales à la place de « Mon compte ».
  const LOGO_ETABLI = `<img src="/etabli-symbole.svg" alt="" width="30" height="30">`; // le logo de L’Établi dans le rond (5 décembre 2026)
  const SILHOUETTE = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1-4.4 4.2-6.5 8-6.5s7 2.1 8 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  const initiales = (n) => String(n || "").trim().split(/[\s-]+/).filter(Boolean).slice(0, 2).map((m) => m[0].toUpperCase()).join("");
  function barre() {
    const ini = initiales(prenomCompte || (S && S.moi && S.moi.prenom !== "Moi" ? S.moi.prenom : ""));
    const rond = DEMO && !ESSAI ? "" : ESSAI || !S
      ? `<button type="button" class="rond" data-a="commencer" aria-label="Se connecter" title="Se connecter">${LOGO_ETABLI}</button>`
      // Le rond ouvre la page du compte commun, sur l'onglet du Vestibule (4 décembre 2026 ; avant : la petite fenêtre porte.js)
      : `<a class="rond" href="https://compte.letabli.ai/compte?app=le-vestibule" aria-label="Votre compte" title="Votre compte">${LOGO_ETABLI}</a>`;
    return `<header class="barre" id="entete"><a class="id" href="#ce-soir"><span class="symb"><img src="/icons/icon.svg" alt="" width="30" height="30"></span><span class="id-texte"><b class="nom">Le Vestibule</b><span class="promesse">Laissez le travail à la porte.</span></span></a>
      <span class="aide"><button type="button" class="ico-btn" data-aide="idee" aria-label="Une idée?" title="Une idée?">${AMPOULE}</button><button type="button" class="ico-btn" data-aide="question" aria-label="Questions et problèmes" title="Questions et problèmes">${QUESTION}</button></span>${rond}</header>`;
  }
  // Première visite (essai, sans compte) : la promesse et le bouton d'abord, puis Charlotte et « Demain en un coup d'œil »
  function vueEssaiHaut() {
    const dem = S.elements.filter((e) => e.jour === DEMAIN && e.genre !== "conge").sort((a, b) => (a.heure || "99").localeCompare(b.heure || "99"));
    const cf = conflits();
    return `<section class="essai-haut">
      <div class="essai-texte"><h2 class="promesse">Laissez le travail à la porte.</h2>
        <p>Chaque soir, une minute : déposer le travail, voir ce qu'il faut pour l'école demain, et penser à quelqu'un qui compte.</p>
        <button class="bouton-essai" data-a="commencer">Créer mon foyer</button>
        <p class="muted petit">Gratuit jusqu’au 30 septembre 2027. Un seul compte pour toutes les apps de L’Établi.</p></div>
      <figure class="essai-portrait"><img src="${PORTRAIT}" alt="Charlotte" width="320" height="320"><figcaption><b>Charlotte</b> · Votre guide</figcaption></figure>
      <div class="carte-resultat"><h3>Demain en un coup d'œil <span class="tag">Exemple</span></h3>
        ${cf.map((c) => `<p class="alerte">Charlotte a repéré un conflit : ${esc(c.texte)}</p>`).join("")}
        <ul class="coup-oeil">${dem.map((e) => `<li><span class="h">${esc(e.heure ? hm(e.heure) : "Toute la journée")}</span><span>${esc(e.titre)}</span><b>${esc(e.enfant || "")}</b></li>`).join("")}</ul></div>
    </section>`;
  }
  // Panneau de détail (iPad paysage et ordinateur) : la semaine en un coup d'œil, à partir des vrais éléments
  function vueSemaine() {
    const sem = S.elements.filter((e) => !e.fait && dans(e.jour) >= 0 && dans(e.jour) <= 7);
    const sansQui = sem.filter((e) => e.genre !== "conge" && !e.responsable).length;
    const papiers = sem.filter((e) => e.genre === "formulaire" || e.genre === "payer");
    const conge = S.elements.filter((e) => e.genre === "conge" && dans(e.jour) >= 0).sort((a, b) => a.jour.localeCompare(b.jour))[0];
    return `<h2>Cette semaine</h2>
      <div class="chiffre-carte"><b>${sansQui}</b><span>élément${sansQui > 1 ? "s" : ""} de l'école sans « qui s'en occupe »</span></div>
      ${papiers.length ? `<h3>Formulaires et paiements</h3><ul class="list">${papiers.map((e) => `<li><div class="grow"><div class="t">${esc(e.titre)}</div><span class="tag">${esc(fmt(e.jour))}</span>${e.enfant ? `<span class="tag">${esc(e.enfant)}</span>` : ""}</div></li>`).join("")}</ul>` : ""}
      ${conge ? `<h3>Prochain congé</h3><p>${esc(conge.titre)} : ${esc(fmt(conge.jour))}${conge.planifie ? " (prévu)" : ""}</p>` : ""}
      <p><a class="lien-fort" href="#ecole">Voir tout ce qui vient de l'école</a></p>`;
  }

  function vueAccueil(etat) {
    if (etat === "creer") return `<section class="accueil">${LUCIE}<h1>Bienvenue au vestibule.</h1><p class="grand">Je suis Charlotte. Chaque soir, une minute entre le travail et la maison. Commençons par la famille : l'essai est gratuit jusqu'au 30 septembre 2027.</p>
      <form id="f-foyer"><label for="c-prenom">Votre prénom</label><input id="c-prenom" required maxlength="40" autocomplete="given-name" value="${esc(prenomCompte)}">
      <label for="c-enf">Prénoms des enfants (séparés par des virgules)</label><input id="c-enf" placeholder="Léa, Hugo" maxlength="200">
      <div class="row"><button type="submit">C'est parti</button></div></form><p class="status">${esc(statut)}</p>
      <p class="muted">Votre coparent vous a invité? Connectez-vous avec le même cellulaire que celui qu'il a inscrit. <button class="lien" data-a="deconnexion">Changer de compte</button></p></section>`;
    return `<section class="accueil">${LUCIE}<h1>Le Vestibule</h1><p class="grand">Laissez le travail à la porte. L'école, le calendrier et les gens qui comptent, en une minute chaque soir, avec Charlotte.</p>
      <div class="row"><button data-a="connexion">Continuer avec L’Établi</button></div><p class="status">${esc(statut)}</p>
      <p class="muted">Le même compte que vos autres apps de L’Établi.</p></section>`;
  }

  function rendre() {
    const h = new Date().getHours(), salut = h < 12 ? "Bon matin" : h < 17 ? "Bonjour" : "Bonsoir";
    if (!S || S.accueil) { $app.innerHTML = barre() + vueAccueil(S && S.accueil); brancher(); return; }
    const vues = { "ce-soir": vueSoir, ecole: vueEcole, acheter: vueAchats, gens: vueGens, reglages: vueReglages };
    if (!vues[onglet]) onglet = "ce-soir";
    const titre = onglet === "ce-soir" ? "Laissez le travail ici." : ONGLETS.find((o) => o[0] === onglet)[1];
    const prenom = S.moi && S.moi.prenom;
    const essaiAccueil = ESSAI && onglet === "ce-soir";
    const liens = (cls) => ONGLETS.map((o) => `<a href="#${o[0]}" class="${o[0] === onglet ? cls : ""}"${o[0] === onglet ? ' aria-current="page"' : ""}>${o[1]}</a>`).join("");
    const action = !ESSAI && onglet === "ce-soir" ? `<div class="action-principale"><button data-a="ajouter-activite">Ajouter une activité</button></div>` : "";
    document.body.classList.toggle("avec-action", !!action);
    document.body.classList.toggle("essai-accueil", essaiAccueil);
    $app.innerHTML = `${barre()}<div class="cadre">
      <aside class="menu-lateral" aria-label="Menu"><nav>${liens("actif")}</nav><p class="ml-etabli">Fait à L’Établi</p></aside>
      <div class="espace">
        ${essaiAccueil ? "" : `<header class="hero"><p>${esc(salut + (prenom && prenom !== "Moi" ? ", " + prenom : ""))} · ${esc(fmt(AUJ))}</p><h1>${esc(titre)}</h1><p>${onglet === "ce-soir" ? "Une minute, puis la maison." : "Le Vestibule, avec Charlotte"}</p></header>`}
        ${essaiAccueil ? "" : ESSAI ? `<div class="bandeau"><span>Essai : une soirée d'exemple, sans compte.</span><button class="small" data-a="commencer">Créer mon foyer</button></div>`
          : DEMO ? `<div class="bandeau"><span>Mode démo : données d'exemple sur cet appareil.</span></div>` : bandeauForfait()}
        <main>${essaiAccueil ? vueEssaiHaut() + `<h2 class="sous-titre">La soirée d'exemple</h2>` : ""}${garde && onglet === "ce-soir" ? vueGarde() : ""}${vues[onglet]()}${action}</main>
      </div>
      <aside class="detail" aria-label="Cette semaine">${vueSemaine()}</aside>
    </div>
    <nav class="onglets" aria-label="Onglets"><div class="in">${liens("on")}</div></nav>`;
    brancher();
  }

  function brancher() {
    const ph = document.getElementById("photo"); if (ph) ph.onchange = surPhoto;
    const dp = document.getElementById("depot"); if (dp) dp.oninput = (e) => { brouillon = e.target.value; };
    const gm = document.getElementById("garde-msg"); if (gm) gm.oninput = () => document.querySelectorAll(".garde-sms").forEach((a) => { a.href = lienTexto(a.dataset.tel, gm.value); });
    const ff = document.getElementById("f-foyer"); if (ff) ff.onsubmit = creerFoyer;
    if (onglet === "reglages") etatNotif();
    const rg = document.getElementById("rg-communs");
    if (rg && window.Reglages) Reglages.monter(rg, { app: "le-vestibule", nom: "Le Vestibule", tu: false,
      base: { url: cfg.supabaseUrl, cle: cfg.supabaseAnonKey }, surDeconnexion: () => location.reload() });
  }

  // =====================================================================
  // Actions
  // =====================================================================
  const val = (id) => ((document.getElementById(id) || {}).value || "").trim();
  async function lire(corps, source) {
    if (!peutEcrire()) return;
    occupe = source === "photo" ? "Claude lit l'image…" : "Claude lit le message…"; statut = ""; rendre();
    try {
      const r = await fonction("extraire", corps);
      occupe = ""; statut = r.ajoutes ? `${r.ajoutes} élément${r.ajoutes > 1 ? "s" : ""} ajouté${r.ajoutes > 1 ? "s" : ""}.` : "Rien de daté ou à faire dans ce message.";
      if (!DEMO) await charger();
    } catch (e) { occupe = ""; statut = e.message || "La lecture n'a pas fonctionné."; }
    rendre();
  }
  // Photo réduite (1600 px au plus) avant l'envoi
  async function surPhoto(ev) {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    try {
      const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(f); });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", 0.85).split(",")[1];
      await lire({ image: data, media_type: "image/jpeg" }, "photo");
    } catch (e) { statut = "Cette image n'a pas pu être lue."; rendre(); }
  }
  let reco = null;
  function micro() {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
    if (reco) { reco.stop(); return; }
    reco = new R(); reco.lang = "fr-CA"; reco.interimResults = true; reco.continuous = true;
    const base = brouillon ? brouillon.trim() + " " : "";
    let fin = "";
    const mettre = (t) => { brouillon = t; const el = document.getElementById("depot"); if (el) el.value = t; };
    reco.onresult = (e) => { let inter = ""; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript + " "; else inter += e.results[i][0].transcript; } mettre(base + fin + inter); };
    reco.onend = () => { reco = null; const b = document.getElementById("micro"); if (b) b.textContent = "Dicter"; };
    reco.onerror = () => { toast("La dictée n'est pas disponible ici. Utilisez le micro du clavier."); };
    try { reco.start(); const b = document.getElementById("micro"); if (b) b.textContent = "Arrêter"; } catch (e) { reco = null; }
  }
  async function creerFoyer(e) {
    e.preventDefault();
    const prenom = val("c-prenom"), enfants = val("c-enf").split(",").map((s) => s.trim()).filter(Boolean);
    if (!prenom) return;
    statut = "Création de votre foyer…"; rendre();
    const { error } = await sb.rpc("creer_foyer", { p_prenom: prenom, p_enfants: enfants, p_fuseau: fuseauAppareil() });
    if (error) { statut = String(error.message || "").includes("deja_membre") ? "Vous faites déjà partie d'un foyer." : "Le foyer n'a pas pu être créé. Réessayez."; rendre(); return; }
    statut = ""; await demarrerSession(); location.hash = "#reglages";
  }

  // Notifications (Web Push), comme Le Commis
  const urlB64 = (b) => { const p = "=".repeat((4 - (b.length % 4)) % 4), s = atob((b + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...s].map((c) => c.charCodeAt(0))); };
  async function etatNotif() {
    const el = document.getElementById("notif-etat"); if (!el || DEMO) return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      el.textContent = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone ? "Sur iPhone, ajoutez d'abord l'app à l'écran d'accueil (Partager, Sur l'écran d'accueil), puis ouvrez-la depuis son icône." : "Ce navigateur ne permet pas les notifications. Utilisez l'app installée sur l'écran d'accueil.";
      return;
    }
    if (Notification.permission === "denied") { el.textContent = "Les notifications sont bloquées. Autorisez-les dans les réglages du téléphone."; return; }
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    el.textContent = sub ? "Notifications activées sur ce téléphone." : "Notifications pas encore activées sur ce téléphone.";
  }
  async function activerNotif() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return etatNotif();
      if ((await Notification.requestPermission()) !== "granted") return etatNotif();
      const { cle } = await fonction("rappel", { action: "cle" });
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(cle) });
      const j = sub.toJSON();
      const { error } = await sb.from("abonnements").upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: "endpoint" });
      if (error) throw error;
      await fonction("rappel", { action: "test" });
      toast("Notifications activées : un essai vient d'être envoyé.");
    } catch (e) { toast("Les notifications n'ont pas pu être activées. Vérifiez que l'app est installée sur l'écran d'accueil."); }
    etatNotif();
  }

  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a, id = b.dataset.id;
    const el = () => S.elements.find((x) => x.id === id);
    switch (a) {
      case "ajouter-activite": // les activités arrivent par photo, capture ou message collé (Claude en retire les dates)
        location.hash = "#ecole"; setTimeout(() => { const c = document.getElementById("coller"); if (c) { c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); } }, 60); break;
      case "commencer": // fin de l'essai : sur téléphone, d'abord l'écran d'accueil, puis le compte depuis l'icône (l'iPhone ne partage pas la connexion de Safari)
        if (!Installer.demander({ nom: "Le Vestibule", personnage: "Charlotte", portrait: "https://compte.letabli.ai/personnages/charlotte.webp", marque: "#0E4C4B", douce: "#DBDDD2", tu: false,
          raison: "Pour créer votre foyer, mettez d'abord Le Vestibule sur votre écran d'accueil; vous créerez votre compte en l'ouvrant." })) break;
        b.disabled = true; try { await HoldingAI.connecter(); } catch (e) { statut = "La connexion n'a pas pu démarrer. Réessayez."; b.disabled = false; rendre(); } break;
      case "connexion": b.disabled = true; try { await HoldingAI.connecter(); } catch (e) { statut = "La connexion n'a pas pu démarrer. Réessayez."; b.disabled = false; rendre(); } break;
      case "deconnexion": if (!DEMO) { HoldingAI.deconnexion(); location.reload(); } break;
      case "aller": location.hash = "#" + b.dataset.o; break;
      case "copier": copier(b.dataset.t); break;
      case "micro": micro(); break;
      case "deposer": { const t = val("depot"); if (!t) return; brouillon = ""; await ajouter("depots", { texte: t.slice(0, 2000), jour: AUJ, fait: false }); toast("Déposé. Ça vous attendra demain."); break; }
      case "dep-fait": modifier("depots", id, { fait: true }); break;
      case "el-fait": modifier("elements", id, { fait: !el().fait }); break;
      case "el-suppr": supprimer("elements", id); break;
      case "el-qui": { // personne → moi → l'autre parent → personne
        const ordre = [null, S.moi.id].concat(S.membres.filter((m) => m.id !== S.moi.id && m.user_id).map((m) => m.id));
        const i = ordre.indexOf(el().responsable || null); modifier("elements", id, { responsable: ordre[(i + 1) % ordre.length] }); break;
      }
      case "conge-prevu": modifier("elements", id, { planifie: true }); break;
      case "m-fait": case "m-pas": {
        const cle = b.dataset.cle; await ajouter("moments", { cle, jour: AUJ, fait: a === "m-fait" });
        const g = S.gens.find((x) => x.id === cle); if (g && a === "m-fait") modifier("gens", g.id, { dernier: AUJ });
        break;
      }
      case "ach-ajout": { const t = val("ach-t"); if (!t) return; ajouter("achats", { texte: t, pour: val("ach-d") || null, fait: false }); break; }
      case "ach-fait": { const x = S.achats.find((y) => y.id === id); modifier("achats", id, { fait: !x.fait }); break; }
      case "ach-suppr": supprimer("achats", id); break;
      case "g-ajout": { const n = val("g-n"), t = val("g-t"); if (!n) return; ajouter("gens", { nom: n, note: t, dernier: null }); break; }
      case "g-suppr": supprimer("gens", id); break;
      case "gd-ajout": { const n = val("gd-n"), tel = val("gd-tel").replace(/[^\d+]/g, ""); if (!n) return;
        if (tel && tel.length < 7) { toast("Ce cellulaire semble incomplet."); return; }
        ajouter("gens", { nom: n, note: "", dernier: null, gardien: true, telephone: tel || null }); break; }
      case "garde": garde = id; location.hash = "#ce-soir"; onglet = "ce-soir"; rendre(); setTimeout(() => { const c = document.getElementById("carte-garde"); if (c) c.scrollIntoView({ block: "start" }); }, 30); break;
      case "garde-fermer": garde = null; rendre(); break;
      case "garde-copier": copier(val("garde-msg")); break;
      case "garde-oui": { const e = S.elements.find((x) => x.id === garde); if (!e) break; const nom = nomGardien(id); garde = null;
        await modifier("elements", e.id, e.genre === "conge" ? { garde_par: id, planifie: true } : { garde_par: id }); toast(`Noté : ${nom} garde les enfants.`); break; }
      case "pr-tous": tousCourriels = !tousCourriels; rendre(); break;
      case "pr-ecarter": regler(id, "ecarter"); break;
      case "pr-achat": if (await regler(id, "achat")) toast("Ajouté dans À acheter, visible par toute la famille."); break;
      case "pr-moi": if (await regler(id, "moi")) toast("Noté, pour vous seul. Rappel la veille au soir, si vos notifications sont activées."); break;
      case "pr-famille": { const m = S.membres.find((x) => x.id === b.dataset.qui);
        if (await regler(id, "famille", b.dataset.qui)) toast(m ? `Confié à ${m.prenom || "l'autre parent"} : toute la famille le voit.` : "Partagé : toute la famille le voit."); break; }
      case "pr-agenda": { const p = S.propositions.find((x) => x.id === id); if (p && await versCalendrier(p) && await regler(id, "moi")) toast("Noté aussi ici, pour vous seul."); break; }
      case "mon-adresse": { b.disabled = true; const { error } = await sb.rpc("mon_adresse"); if (error) { b.disabled = false; erreurBase(error); break; } await charger(); rendre(); break; }
      case "filtre": { const v = val("r-filtre").split(/[\s,;]+/).filter((x) => /^[^\s"(){}]+\.[a-z]{2,}$/i.test(x)); if (!v.length) { toast("Entrez une adresse, par exemple info@clinique.ca"); break; } copier(`from:(${v.join(" OR ")})`); break; }
      case "extraire": { const t = val("coller"); if (!t) return; lire({ texte: t.slice(0, 20000) }, "texte"); break; }
      case "r-moi": await modifier("membres", S.moi.id, { prenom: val("r-prenom"), fin_travail: val("r-fin") || "17:30", rappel_soir: document.getElementById("r-soir").checked, rappel_matin: document.getElementById("r-matin").checked });
        toast("Enregistré."); break;
      case "notif": activerNotif(); break;
      case "enf-ajout": { const p = val("enf-p"); if (!p) return; ajouter("enfants", { prenom: p, ordre: S.enfants.length + 1 }); break; }
      case "enf-suppr": supprimer("enfants", id); break;
      case "mem-ajout": { const p = val("mem-p"), t = val("mem-t"); if (!p || !t) return toast("Entrez le prénom et le cellulaire."); ajouter("membres", { prenom: p, telephone: t, foyer_id: S.foyer.id }); toast("Invité. Il se connecte avec son compte L’Établi, sur ce cellulaire."); break; }
      case "mem-suppr": supprimer("membres", id); break;
      case "r-exp": modifier("foyers", S.foyer.id, { expediteurs: val("r-exp") }); toast("Enregistré."); break;
      case "r-ical": {
        const u = val("r-ical");
        if (u && !/^https:\/\//.test(u.replace(/^webcal:/, "https:"))) return toast("L'adresse doit commencer par https://");
        S.prives.ical_url = u.replace(/^webcal:/, "https:") || null;
        if (DEMO) { demoSauver(); toast("Enregistré. Les conflits s'affichent une fois l'app en ligne."); break; }
        const { error } = await sb.from("prives").upsert({ ical_url: S.prives.ical_url, maj: new Date().toISOString() });
        if (error) { erreurBase(error); break; }
        toast("Enregistré."); chargerCal(); break;
      }
      case "demo-vider": S = exemple(); Object.assign(S, { elements: [], achats: [], gens: [], depots: [], moments: [] }); S.moi = S.membres[0]; demoSauver(); rendre(); break;
      case "demo-exemple": S = exemple(); S.moi = S.membres[0]; demoSauver(); location.hash = "#ce-soir"; rendre(); break;
    }
  });
  window.addEventListener("hashchange", () => { onglet = (location.hash || "#ce-soir").slice(1); statut = ""; rendre(); window.scrollTo(0, 0); });
  // Retour dans l'app le lendemain : les dates avancent
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || !S || S.accueil) return;
    const n = iso(new Date());
    if (n !== AUJ) { AUJ = n; DEMAIN = plus(AUJ, 1); if (!DEMO) await charger(); chargerCal(); }
    else if (!DEMO && !champActif()) { const { data } = await sb.from("propositions").select("*").order("cree", { ascending: false }).limit(60); if (data) S.propositions = data; }
    if (!champActif()) rendre();
  });

  // =====================================================================
  // Démarrage
  // =====================================================================
  async function demarrerSession() {
    const ok = await charger();
    if (!ok) { S = { accueil: "creer" }; rendre(); return; }
    rendre(); ecouter(); chargerCal();
  }
  (async () => {
    if (DEMO) { await charger(); chargerCal(); rendre(); return; }
    const dep = await (window.VESTIBULE_DEMARRAGE || Promise.resolve({}));
    if (dep && dep.redirection) return; // on part chez Philippe (compte HoldingAI) et on revient
    if (dep && dep.installer) { $app.innerHTML = ""; return; } // téléphone dans le navigateur : écran « Mettez Le Vestibule sur votre écran d'accueil »
    const s = await HoldingAI.session();
    // Résultat d'abord : sans compte, l'essai (une soirée d'exemple sur l'appareil, aucun appel payant)
    if (!s) { ESSAI = true; DEMO = true; await charger(); chargerCal(); rendre(); if (dep && dep.erreur) toast("La connexion n'a pas fonctionné. Réessayez."); return; }
    prenomCompte = s.nom || "";
    await demarrerSession();
    if (new URLSearchParams(location.search).has("acheter") && S && S.foyer && estProprio()) { history.replaceState(null, "", location.pathname + location.hash); location.href = lienAchat(); }
  })();

  /* Mise à jour : quand une nouvelle version est publiée (VERSION dans sw.js), l'app propose « Mettre à jour ». */
  if ("serviceWorker" in navigator && location.protocol === "https:" && !DEMO) {
    navigator.serviceWorker.register("/sw.js").then((reg) => {
      const offrir = (w) => { const t = document.getElementById("maj"); t.hidden = false; document.getElementById("maj-btn").onclick = () => w.postMessage("activer"); };
      if (reg.waiting && navigator.serviceWorker.controller) offrir(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offrir(w); });
      });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {});
    let recharge = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!recharge) { recharge = true; location.reload(); } });
  }
})();
