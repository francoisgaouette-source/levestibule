# Génère les pages du site levestibule.ai (dossier web/site/).
# Lancer : python3 tools/site.py   — puis pousser sur GitHub.
import os, datetime

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'web', 'site')
APP = 'https://app.levestibule.ai'
COURRIEL = 'bonjour@letabli.ai'
PRIX = '19,99 $'
STRIPE = ''  # lien de paiement Stripe (buy.stripe.com/…) : vide = « Les ventes ouvrent bientôt »

LUCIE = '''<img class="charlotte" src="/charlotte.webp" alt="" width="320" height="320">'''

PORTE = '''<svg class="porte" viewBox="0 0 150 130" aria-hidden="true"><rect x="62" y="18" width="62" height="112" rx="4" fill="rgba(255,255,255,.12)"/><rect x="70" y="26" width="46" height="104" fill="#FAF3E6"/><path d="M70 26 L52 34 L52 130 L70 130 Z" fill="rgba(255,255,255,.22)"/><circle cx="57" cy="84" r="2.5" fill="#fff"/><circle cx="135" cy="22" r="6" fill="#D9662F"/></svg>'''

# Le symbole de l'app (maquettes de L'Établi) : la patère, le manteau et la porte d'entrée (le même que web/site/symbole.svg)
SYMBOLE = '''<svg class="symbole" viewBox="0 0 64 64" width="32" height="32" aria-hidden="true"><rect x="4" y="12" width="24" height="4" rx="2" fill="#0E4C4B"/><circle cx="9" cy="10" r="2.4" fill="#0E4C4B"/><circle cx="16" cy="10" r="2.4" fill="#0E4C4B"/><circle cx="23" cy="10" r="2.4" fill="#0E4C4B"/><path d="M16 16c-4 2-6 9-5 26 3 2 7 2 10 0 1-17-1-24-5-26z" fill="#0E4C4B"/><path d="M33 5h25v53H33z" fill="#0E4C4B"/><path d="M37 9h17v45H37z" fill="none" stroke="#FAF3E6" stroke-width="1.8"/><path d="M37 29h17" stroke="#FAF3E6" stroke-width="1.8"/><circle cx="50" cy="34" r="1.9" fill="#D9662F"/></svg>'''
# Le petit établi de la signature « Fait à L'Établi »
ETABLI = '''<svg width="12" height="12" viewBox="0 0 64 64" aria-hidden="true"><rect x="40" y="10" width="14" height="10" rx="2" fill="#B8954A"/><rect x="45" y="20" width="4" height="4" fill="#B8954A"/><rect x="4" y="24" width="56" height="9" rx="2.5" fill="currentColor"/><rect x="10" y="33" width="6" height="25" rx="1.5" fill="currentColor"/><rect x="48" y="33" width="6" height="25" rx="1.5" fill="currentColor"/><rect x="16" y="45" width="32" height="4" fill="currentColor"/><rect x="2" y="27" width="5" height="12" rx="1.5" fill="#B8954A"/></svg>'''
PORTRAIT = 'https://compte.letabli.ai/personnages/charlotte.webp'  # portrait officiel de Charlotte (compte commun)
ESSAYER = 'Essai gratuit'  # le bouton d'action, le même partout, menu compris (règle des deux boutons, 1er décembre 2026)

# Menu commun des sites de L'Établi : quatre liens vers les sections de l'accueil
MENU = [('#comment', 'Comment ça marche'), ('#personnage', 'Charlotte'), ('#prix', 'Prix'), ('#questions', 'Questions')]

def page(chemin, titre, description, corps, script='', haut=''):
    base = '' if chemin == '/' else '/'
    menu = ''.join(f'<a href="{base}{c}">{t}</a>' for c, t in MENU)
    return f'''<!DOCTYPE html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{description}">
<meta property="og:title" content="{titre}">
<meta property="og:description" content="{description}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://levestibule.ai{chemin}">
<meta name="theme-color" content="#0E4C4B">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,500&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
</head>
<body>
<div class="nuit">
<header id="entete" class="nav"><div class="wrap">
  <a class="logo" href="/"><b><span class="symb">{SYMBOLE}</span>Le Vestibule</b><i>Fait à L’Établi</i></a>
  <nav id="menu" class="liens" aria-label="Sections">{menu}</nav>
  <div class="droite"><a class="connexion" href="{APP}/?connexion=1">Se connecter</a><a class="ouvrir" href="{APP}">{ESSAYER}</a><button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button></div>
</div></header>
{haut}</div>
<main>
{corps}
</main>
<footer id="pied"><div class="wrap">
  <div class="signature">{SYMBOLE}<div><div class="sig-nom">Le Vestibule</div><div class="sig-etabli">{ETABLI}Fait à L'Établi</div></div></div>
  <nav aria-label="Pied de page"><a href="/confidentialite">Confidentialité</a><a href="/conditions">Conditions</a><a href="mailto:{COURRIEL}">Nous écrire</a><a href="https://letabli.ai/#apps">Les autres apps de L'Établi</a></nav>
  <p class="copy">© {datetime.date.today().year} L'Établi. Fait au Québec.</p>
</div></footer>
<script>
(function () {{
  // Sur téléphone, les quatre liens du menu se cachent derrière le bouton « Menu »
  var b = document.querySelector('.menu-btn'), m = document.getElementById('menu');
  function ouvrir(o) {{ b.setAttribute('aria-expanded', String(o)); m.classList.toggle('ouvert', o); }}
  b.addEventListener('click', function () {{ ouvrir(b.getAttribute('aria-expanded') !== 'true'); }});
  m.addEventListener('click', function (e) {{ if (e.target.tagName === 'A') ouvrir(false); }});
}})();
</script>
{script}
<script src="/ecran-accueil.js?v=1" defer data-nom="Le Vestibule" data-app="https://app.levestibule.ai/" data-tu="0" data-marque="#0E4C4B" data-icone="/favicon.png"></script>
</body>
</html>
'''

COMMENT = f'''<section class="bande"><div class="wrap narrow prose">
  <h1>Comment ça marche</h1>
  <p>Le Vestibule tient en un moment par jour : la fin de votre journée de travail. Voici comment le mettre en place, puis comment se passe un soir.</p>
  <div class="grille" style="margin:28px 0">
    <div class="bloc"><div class="num">1</div><h3>Créez votre foyer</h3><p>Connectez-vous avec votre compte, entrez le prénom des enfants et l'heure où finit votre journée.</p></div>
    <div class="bloc"><div class="num">2</div><h3>Branchez vos courriels</h3><p>Dans Gmail ou Outlook, un filtre transfère les courriels de l'école à l'adresse de votre famille. Pour le reste (rendez-vous, factures, livraisons), vous avez une adresse à vous seul. L'app vous guide pas à pas.</p></div>
    <div class="bloc"><div class="num">3</div><h3>Invitez le coparent</h3><p>Avec son cellulaire. Vous voyez les mêmes éléments, et chacun peut en prendre un.</p></div>
    <div class="bloc"><div class="num">4</div><h3>Chaque soir, une minute</h3><p>Charlotte vous fait signe : déposer le travail, demain à la maison, un moment pour quelqu'un.</p></div>
  </div>
  <h2>Les messages qui n'arrivent pas par courriel</h2>
  <p>Bien des écoles du Québec passent par Mozaïk Portail ou Clic école. Faites une capture d'écran du message, ou prenez en photo la feuille du sac à dos, et ajoutez-la dans l'onglet École : Charlotte la lit de la même façon.</p>
  <h2>Votre agenda</h2>
  <p>Collez l'adresse secrète iCal de votre agenda (Google, Outlook ou Apple) pour que Charlotte repère les conflits avec l'école. Et abonnez-vous au calendrier de l'école de votre famille pour le voir dans votre propre agenda.</p>
  <h2 id="installer">Installer l'app</h2>
  <p><strong>iPhone</strong> : ouvrez <a href="{APP}">app.levestibule.ai</a> dans Safari, touchez le bouton Partager, puis « Sur l'écran d'accueil ». Ouvrez l'app depuis son icône pour recevoir les rappels.</p>
  <p><strong>Android</strong> : ouvrez l'adresse dans Chrome, puis le menu ⋮ et « Installer l'application ».</p>
  <h2>Qui lit les messages?</h2>
  <p>Une intelligence artificielle (Claude, d'Anthropic) lit chaque message pour en retirer les dates et les choses à faire, puis le texte est oublié. Une lecture automatique peut se tromper : un coup d'œil au message original reste une bonne idée pour ce qui est important.</p>
  <p><a class="btn plein" href="{APP}">{ESSAYER}</a></p>
</div></section>'''

LUCIE_PAGE = f'''<section class="bande"><div class="wrap">
  <div class="charlotte-grand"><img class="portrait" src="/charlotte.webp" alt="Portrait de Charlotte, dessinée dans une cuisine, qui sourit." width="320" height="320"><div class="prose">
    <h1>Voici Charlotte</h1>
    <p>Charlotte est le personnage du Vestibule. Elle vous attend chaque soir à la porte, pendant que vous enlevez vos bottes : douce, attentive, et très bien organisée.</p>
    <p>Elle a lu les courriels de l'école pour vous, sait ce qui doit partir dans les sacs demain et se souvient que vous vouliez appeler votre père. Elle ne fait jamais la morale : si ce n'est pas ce soir, ce sera un autre soir.</p>
    <p>Charlotte fait partie de la famille des personnages de L’Établi, avec Simon du Pourquoi, LP du Tiroir, Colette du Plumeau et les autres.</p>
    <p><a class="btn plein" href="{APP}">{ESSAYER}</a></p>
  </div></div>
</div></section>'''

QR = [
 ("Combien de temps dure l'essai?", "Jusqu'au 30 septembre 2027, avec toutes les fonctions et pour tous les membres du foyer. Aucune carte de crédit n'est demandée pour l'essai."),
 ("Combien ça coûte?", f"L'essai est gratuit jusqu'au 30 septembre 2027, avec tout ouvert. Ensuite, {PRIX} par année pour tout le foyer (jusqu'à 4 personnes), plus les taxes. Un seul paiement, fait par le propriétaire du foyer, sans renouvellement automatique. Après l'essai, sans paiement, vos données restent consultables, mais plus modifiables."),
 ("Faut-il un compte?", "Oui : votre compte, le même pour toutes les apps de L’Établi (Le Commis, Le Pourquoi…). Votre coparent utilise le sien."),
 ("L'app lit-elle toute ma boîte courriel?", "Non. Elle n'a aucun accès à votre boîte. Elle reçoit seulement les messages que vous transférez, un à la fois ou avec un filtre."),
 ("Que fait Charlotte avec un courriel?", "Elle propose une action, et vous la confirmez d'un toucher : l'ajouter à votre calendrier, la mettre dans À acheter, vous la rappeler la veille, ouvrir le formulaire ou préparer une réponse. Elle n'envoie, ne paie, ne signe et ne supprime jamais rien elle-même."),
 ("Que gardez-vous des courriels?", "Seulement ce qui en a été retiré : le titre, la date, l'enfant concerné et d'où ça vient, ou l'action proposée. Une action proposée s'efface dès que vous la réglez, sinon après 30 jours. Le texte et les pièces jointes ne sont pas conservés, et les codes de connexion reconnus ne sont même pas lus par l'intelligence artificielle."),
 ("Et Mozaïk ou Clic école?", "Si l'école vous écrit aussi par courriel, le filtre suffit. Sinon, faites une capture d'écran du message et ajoutez-la dans l'onglet École."),
 ("Mon coparent voit-il tout?", "Il voit l'école, les achats et les gens à qui penser. Ce que vous déposez du travail, votre agenda et les courriels transférés à votre adresse personnelle restent à vous seul, tant que vous ne les partagez pas."),
 ("Les rappels arrivent quand?", "Du lundi au vendredi, à l'heure où finit votre journée de travail (le dimanche aussi s'il y a quelque chose pour lundi). Le matin vers 7 h, seulement si quelque chose doit partir avec un enfant. Sur iPhone, ouvrez l'app depuis l'écran d'accueil pour les recevoir."),
 ("Et si Charlotte se trompe?", "Une lecture automatique peut mal comprendre une date. Chaque élément montre d'où il vient; vous pouvez le corriger, le cocher ou le supprimer en un geste."),
 ("Comment vous joindre?", f"Écrivez-nous à {COURRIEL}."),
]
QUESTIONS = '<section class="bande"><div class="wrap narrow"><h1>Questions</h1>' + ''.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q, r in QR) + f'<p style="margin-top:24px"><a class="btn plein" href="{APP}">{ESSAYER}</a></p></div></section>'

# L'accueil suit le gabarit commun des sites de L'Établi :
# entete, accueil, probleme, comment, app, soir (propre au Vestibule), personnage, confiance, prix, questions, appel, pied.
# Le haut de l'accueil, comme la maquette de L'Établi : fond de nuit, grand titre crème, bouton orange,
# un écran de l'app (l'onglet Ce soir, avec ses vrais éléments) et la carte penchée de Charlotte.
HAUT = f'''<section id="accueil" class="hero"><div class="wrap">
  <div>
    <h1>Laissez le travail à la porte.</h1>
    <p class="lead">Chaque soir, Charlotte vous accueille au vestibule : une minute pour déposer le travail, voir ce qu'il faut pour demain à l'école, et penser à quelqu'un qui compte.</p>
    <div class="actions"><a class="cta" href="{APP}">{ESSAYER}</a><a class="btn clair" href="#comment">Comment ça marche</a></div>
    <p class="reass">Sur ordinateur, Le Vestibule s'ouvre dans votre navigateur. Sur téléphone, il s'installe sur votre écran d'accueil en dix secondes, sans magasin d'apps. <a href="/comment-ca-marche#installer">Comment l'installer</a></p>
    <p class="reass">Gratuit jusqu'au 30 septembre 2027 · Avec votre compte · iPhone, Android, ordinateur</p>
  </div>
  <div class="ecran" role="img" aria-label="Aperçu de l'app Le Vestibule : l'onglet Ce soir, avec ce qu'il faut pour demain, et Charlotte, votre guide.">
    <div class="app" aria-hidden="true">
      <div class="app-tete"><span class="symb">{SYMBOLE}</span><b>Le Vestibule</b><span class="app-heure">Ce soir · 17 h 30</span></div>
      <div class="app-onglets"><span class="on">Ce soir</span><span>École</span><span>À acheter</span><span>Gens</span></div>
      <h4>Demain à la maison</h4>
      <div class="el-l"><i class="cc"></i><div><b>Jour de bibliothèque : rapporter le livre</b><small>Léa · Courriel : Horaire de la semaine</small></div></div>
      <div class="el-l"><i class="cc on"></i><div><b>Éducation physique : vêtements de sport</b><small>Hugo · Photo · fait</small></div></div>
      <div class="el-l"><i class="cc"></i><div><b>Formulaire de la journée pizza à remettre</b><small>Hugo · Message collé</small></div></div>
      <p class="app-alerte">Sortie hâtive jeudi à 14 h 30 : vous avez un appel à 14 h</p>
    </div>
    <div class="carte-perso" aria-hidden="true"><img src="{PORTRAIT}" alt="" width="126" height="126"><b>Charlotte · Votre guide</b><i></i></div>
  </div>
</div></section>'''

ACCUEIL = f'''<section id="probleme" class="bande"><div class="wrap narrow">
  <h2>17 h 30. L'ordinateur est fermé, mais la tête est encore au bureau.</h2>
  <p class="lead-court">À la maison, il y a un courriel de l'école quelque part dans la boîte, une feuille au fond du sac à dos et un formulaire à remettre demain. Et l'appel promis à votre père attend encore.</p>
</div></section>

<section id="comment" class="bande teinte"><div class="wrap">
  <h2>Comment ça marche</h2>
  <ol class="trois">
    <li><b>1</b><div><h3>Branchez vos courriels</h3><p>Transférez ceux de l'école, et les autres qui demandent quelque chose : un rendez-vous, une facture, une inscription. L'app vous guide pas à pas.</p></div></li>
    <li><b>2</b><div><h3>Charlotte fait le tri</h3><p>Elle retire les dates, les choses à apporter, les formulaires et les paiements, et repère les conflits avec votre agenda.</p></div></li>
    <li><b>3</b><div><h3>Chaque soir, une minute</h3><p>À l'heure où finit votre journée : déposer le travail, voir demain à la maison, penser à quelqu'un.</p></div></li>
  </ol>
  <p><a href="/comment-ca-marche">Tous les détails de la mise en place</a></p>
</div></section>

<section id="app" class="bande"><div class="wrap ecran-app">
  <div class="carte" role="img" aria-label="L'onglet École du Vestibule : chaque élément montre l'enfant, la date, d'où il vient et qui s'en occupe.">
    <div class="carte-tete">{PORTE}<span>École</span></div>
    <div class="el"><small>Demain · Léa</small><p>Jour de bibliothèque : rapporter le livre</p><div class="el-bas"><span class="qui">Qui s'en occupe?</span><span>Courriel : Horaire de la semaine</span></div></div>
    <div class="el"><small>Demain · Hugo</small><p>Éducation physique : vêtements de sport</p><div class="el-bas"><span class="qui pris">Alex</span><span>Photo</span></div></div>
    <div class="el"><small>Mercredi · Hugo</small><p>Formulaire de la journée pizza à remettre</p><div class="el-bas"><span class="qui">Qui s'en occupe?</span><span>Message collé</span></div></div>
    <div class="el"><small>Dans 12 jours</small><p>Journée pédagogique</p><div class="el-bas"><span></span><span>Calendrier scolaire</span></div></div>
    <p class="exemple">Exemple</p>
  </div>
  <div>
    <h2>Les courriels de l'école, enfin à leur place</h2>
    <div class="legendes">
      <div class="bloc"><div class="num">L'école</div><h3>Rien à recopier</h3><p>Les courriels de l'école sont transférés à l'adresse de votre famille. Charlotte en retire les dates, les choses à apporter, les formulaires et les paiements. Pour vos autres courriels, elle propose une action, et vous confirmez.</p></div>
      <div class="bloc"><div class="num">Les photos</div><h3>La feuille du sac à dos</h3><p>Une photo de l'avis papier, ou une capture de Mozaïk ou de Clic école, et c'est noté.</p></div>
      <div class="bloc"><div class="num">L'agenda</div><h3>Les conflits, d'avance</h3><p>Une sortie hâtive pendant une réunion? Charlotte vous le dit la veille. Les congés et journées pédagogiques arrivent aussi d'avance.</p></div>
      <div class="bloc"><div class="num">À deux</div><h3>Le coparent voit tout</h3><p>Chacun peut prendre un élément : « je m'occupe du formulaire ». La charge mentale se partage enfin.</p></div>
    </div>
  </div>
</div></section>

<section id="soir" class="bande teinte"><div class="wrap">
  <div class="grille deux">
    <div><h2>Une minute, pas plus</h2><p>Un rappel à l'heure où vous quittez le travail, et un autre le matin seulement si quelque chose doit partir avec un enfant.</p></div>
    <div><h2>Les gens qui comptent</h2><p>Notez ce que vous voulez dire à votre père ou demander à une amie : Charlotte vous le rappelle au bon moment. Sans culpabilité si ce n'est pas ce soir.</p></div>
  </div>
</div></section>

<section id="personnage" class="bande"><div class="wrap">
  <div class="charlotte-grand"><img class="portrait" src="{PORTRAIT}" alt="Portrait de Charlotte, dessinée dans une cuisine, qui sourit." width="320" height="320" loading="lazy"><div class="prose">
    <h2>Charlotte</h2>
    <p>Elle vous attend chaque soir à la porte, pendant que vous enlevez vos bottes : douce, attentive, et très bien organisée. Elle a lu les courriels de l'école pour vous, sait ce qui doit partir dans les sacs demain et se souvient que vous vouliez appeler votre père.</p>
    <p>Elle ne fait jamais la morale : si ce n'est pas ce soir, ce sera un autre soir.</p>
    <div class="dit">{LUCIE}<div class="bulle"><small>Charlotte</small>Ce soir : le formulaire de la journée pizza à remettre (Hugo). Le reste peut attendre.</div></div>
    <p><a href="/charlotte">En savoir plus sur Charlotte</a></p>
  </div></div>
</div></section>

<section id="confiance" class="bande teinte"><div class="wrap narrow">
  <h2>Vos données restent à vous</h2>
  <ul class="checks">
    <li>Le texte des courriels, des messages et des photos n'est pas conservé : seulement les dates et les choses à faire.</li>
    <li>L'app n'a aucun accès à votre boîte courriel. Elle reçoit seulement ce que vous lui transférez, et n'envoie jamais rien à votre place.</li>
    <li>Ce que vous déposez du travail reste privé, même pour le coparent.</li>
    <li>La base de données est hébergée au Canada. Aucun témoin publicitaire.</li>
  </ul>
  <p><a href="/confidentialite">Lire la politique de confidentialité</a></p>
</div></section>

<section id="prix" class="bande"><div class="wrap narrow" style="text-align:center">
  <h2>Gratuit jusqu'au 30 septembre 2027, puis {PRIX} par année pour la famille</h2>
  <p>Jusqu'à 4 personnes dans le foyer. Un seul paiement, sans renouvellement automatique. Avec votre compte, le même pour toutes les apps de L’Établi.</p>
  <p><a class="btn plein" href="{APP}">{ESSAYER}</a></p>
  <p class="petit"><a href="/achat">Voir ce qui est inclus et acheter</a></p>
</div></section>

<section id="questions" class="bande teinte"><div class="wrap narrow">
  <h2>Questions</h2>
  {''.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q, r in QR[:8])}
  <p style="margin-top:20px"><a href="/questions">Toutes les questions</a></p>
</div></section>

<section id="appel" class="bande fin"><div class="wrap narrow" style="text-align:center">
  <div class="dit appel-dit">{LUCIE}<div class="bulle"><small>Charlotte</small>Je suis Charlotte. Chaque soir, une minute entre le travail et la maison.</div></div>
  <p><a class="btn plein" href="{APP}">{ESSAYER}</a></p>
</div></section>'''

ACHAT = f'''<section class="bande"><div class="wrap">
  <h1>Le Vestibule pour votre famille</h1>
  <p class="lead">Un seul paiement pour 12 mois, fait par le propriétaire du foyer. Toute la famille en profite, jusqu'à 4 personnes.</p>
  <div class="achat">
    <div class="bloc">
      <h3>Ce qui est inclus</h3>
      <ul><li>Jusqu'à 4 personnes dans le foyer</li><li>Lecture des courriels transférés, des photos et des captures de l'école</li><li>Rappels du soir et du matin</li><li>Conflits avec votre agenda, calendrier de l'école dans le vôtre</li><li>Charlotte, en français</li></ul>
      <h3>Comment ça marche</h3>
      <ol><li><b>Ouvrez cette page depuis l'app</b> : le bouton « Acheter » indique votre foyer.</li><li><b>Payez par carte</b> sur la page sécurisée de Stripe. Vous recevez un reçu par courriel.</li><li><b>Revenez dans l'app</b> : votre foyer est activé pour 12 mois, tout seul.</li></ol>
    </div>
    <div class="bloc commande">
      <h3>Forfait Famille</h3>
      <p class="prix"><span id="prix">{PRIX}</span> <small>par année, + TPS et TVQ</small></p>
      <p id="pour" hidden></p>
      <p id="bientot" hidden>Les ventes ouvrent bientôt. Votre essai gratuit continue d'ici là.</p>
      <label class="accord"><input type="checkbox" id="accord"> <span>J'ai lu et j'accepte les <a href="/conditions" target="_blank" rel="noopener">conditions d'utilisation</a>.</span></label>
      <a class="btn plein" id="payer" href="#" aria-disabled="true" rel="noopener">Payer par carte</a>
      <p class="petit">Paiement unique, sans renouvellement automatique. Paiement sécurisé par Stripe : nous ne voyons jamais votre numéro de carte.</p>
    </div>
  </div>
</div></section>'''
ACHAT_JS = f'''<script>
(function () {{
  var q = new URLSearchParams(location.search), foyer = q.get('foyer') || '', nom = q.get('nom') || '', lien = {STRIPE!r};
  var payer = document.getElementById('payer'), accord = document.getElementById('accord'), pour = document.getElementById('pour');
  if (nom) {{ pour.textContent = 'Pour le foyer « ' + nom + ' ».'; pour.hidden = false; }}
  if (!lien) {{ document.getElementById('bientot').hidden = false; accord.disabled = true; return; }}
  if (!/^[0-9a-f-]{{36}}$/i.test(foyer)) {{
    pour.textContent = 'Connectez-vous ou créez votre compte : on revient ensuite ici pour payer, au nom de votre foyer.'; pour.hidden = false;
    accord.closest('label').hidden = true; payer.textContent = 'Continuer'; payer.setAttribute('aria-disabled', 'false'); payer.href = '{APP}/?acheter'; return;
  }}
  var url = lien + (lien.indexOf('?') >= 0 ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(foyer);
  accord.addEventListener('change', function () {{ payer.setAttribute('aria-disabled', String(!accord.checked)); payer.href = accord.checked ? url : '#'; }});
  payer.addEventListener('click', function (e) {{ if (payer.getAttribute('aria-disabled') === 'true') e.preventDefault(); }});
}})();
</script>'''

# Confidentialité et Conditions : fabriquées par l'outil commun de L'Établi, pas par ce script.
# Refaire : node C:\Users\franc\code\epicerie\holdingai\outils\pages-legales.js pages-legales.json web/site

INTROUVABLE = f'''<section class="bande"><div class="wrap narrow" style="text-align:center">
  <div style="width:110px;margin:0 auto 12px">{LUCIE}</div>
  <h1>Cette porte ne mène nulle part</h1>
  <p>La page a peut-être changé d'adresse. Charlotte vous attend quand même à l'entrée.</p>
  <p><a class="btn plein" href="{APP}">{ESSAYER}</a> <a class="btn clair" href="/">Retour à l'accueil</a></p>
</div></section>'''

FICHIERS = {
  'index.html': page('/', "Le Vestibule : une minute entre le travail et la maison", "Chaque soir, Charlotte vous aide à déposer le travail, voir ce qu'il faut pour l'école demain et penser à quelqu'un qui compte. Gratuit jusqu'au 30 septembre 2027.", ACCUEIL, haut=HAUT),
  'comment-ca-marche.html': page('/comment-ca-marche', "Comment ça marche · Le Vestibule", "Les courriels de l'école transférés, les photos du sac à dos, votre agenda et le coparent : la mise en place en quatre étapes.", COMMENT),
  'charlotte.html': page('/charlotte', "Charlotte · Le Vestibule", "Charlotte, celle qui vous attend chaque soir à la porte.", LUCIE_PAGE),
  'questions.html': page('/questions', "Questions · Le Vestibule", "Prix, compte, courriels de l'école, Mozaïk, coparent, rappels : les réponses aux questions fréquentes.", QUESTIONS),
  'achat.html': page('/achat', "Acheter · Le Vestibule", f"{PRIX} par année pour toute la famille, après l'essai gratuit.", ACHAT, ACHAT_JS),
  '404.html': page('/404', "Page introuvable · Le Vestibule", "Cette page n'existe pas.", INTROUVABLE),
}
os.makedirs(SORTIE, exist_ok=True)
for nom, html in FICHIERS.items():
    with open(os.path.join(SORTIE, nom), 'w', encoding='utf-8') as f:
        f.write(html)
with open(os.path.join(SORTIE, 'robots.txt'), 'w') as f:
    f.write('User-agent: *\nAllow: /\nSitemap: https://levestibule.ai/sitemap.xml\n')
with open(os.path.join(SORTIE, 'sitemap.xml'), 'w') as f:
    urls = ''.join(f'<url><loc>https://levestibule.ai{c if c != "/" else "/"}</loc></url>' for c in ['/', '/comment-ca-marche', '/charlotte', '/questions', '/achat', '/confidentialite', '/conditions'])
    f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
print('Site généré :', ', '.join(FICHIERS))
