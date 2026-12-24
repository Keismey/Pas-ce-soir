/* Pas ce soir · version appli Android.
   Usage : node outils/appli.js DOSSIER   (le workflow « Appli Android » utilise app/www)
   Option --sans-pub : version pour le test fermé, sans pub ni Pack Patron. La version de production se fabrique sans cette option.
   Copie le jeu dans DOSSIER, prêt pour Capacitor, avec ces différences :
   - pas de service worker (les fichiers sont déjà dans l'appli) ni de mesure Cloudflare ;
   - window.PCS_APPLI = true : pas de hub, pas de lien de soutien, mais les pubs et le Pack Patron (boutique.js) ;
   - ks-back.js remplacé par android-app/ks-back.js (retour Android, quitter ferme l'appli) ;
   - ks-studio.js : nom du jeu fixé (l'adresse est https://localhost/ ; le code de sauvegarde garde « KS1.Pas-ce-soir. »
     et passe donc du site à l'appli), synchro de compte coupée, formulaire de bug ouvert dans le navigateur,
     pas de bouton « Télécharger le fichier ». */
'use strict';
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..');
const OUT = process.argv[2];
if (!OUT) { console.error('Usage : node outils/appli.js DOSSIER'); process.exit(1); }
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
function remplacer(t, a, b, f) {
  if (!t.includes(a)) throw new Error(`${f} : introuvable « ${a.slice(0, 60)} »`);
  return t.split(a).join(b);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const d of ['audio', 'lang', 'fonts', 'icons', 'img']) fs.cpSync(path.join(RACINE, d), path.join(OUT, d), { recursive: true });
fs.rmSync(path.join(OUT, 'img/cover.webp'), { force: true }); // couverture du hub, inutile dans l'appli

// identifiants Google (pubs, achat) et adresse des compteurs anonymes : android-app/ids.json
const { admob_recompense: recompense, admob_imposee: imposee, pack_patron: pack, compteurs } = JSON.parse(lire('android-app/ids.json'));
const ids = { recompense, imposee, pack, compteurs };
if (process.argv.includes('--sans-pub')) ids.sans_pub = true;

// page
let page = lire('index.html').replace(/\.(js|css)\?v=\w+/g, '.$1');
page = page.replace(/<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->\n?/, '');
if (/cloudflareinsights/.test(page)) throw new Error('index.html : mesure Cloudflare encore présente');
page = page.replace(/<link rel="manifest"[^>]*>\n/, '').replace(/<meta (property|name)="(og|twitter):[^>]*>\n/g, '');
page = remplacer(page, '<script src="ks-studio.js"></script>',
  '<script>window.PCS_APPLI = true; window.PCS_IDS = ' + JSON.stringify(ids) + ';</script>\n<style>#ks-file{display:none}</style>\n<script src="ks-studio.js"></script>', 'index.html');
fs.writeFileSync(path.join(OUT, 'index.html'), page);

fs.mkdirSync(path.join(OUT, 'js'));
for (const f of ['js/boutique.js', 'js/mesure.js']) fs.copyFileSync(path.join(RACINE, f), path.join(OUT, f));

// fichiers communs du studio
fs.copyFileSync(path.join(RACINE, 'android-app/ks-back.js'), path.join(OUT, 'ks-back.js'));
let ks = lire('ks-studio.js');
for (const [a, b] of [
  ["var DIR = location.pathname.split('/')[1] || '';", "var DIR = 'Pas-ce-soir';"],
  ["var SYNC_API = 'https://ks-sync.keismeystudio.workers.dev/v1/';", "var SYNC_API = '';"],
  ["return '/?contact=bug&jeu='", "return 'https://keismey.github.io/?contact=bug&jeu='"],
  ['bug: function (jeu, lang) { location.assign(window.KS.bugUrl(jeu, lang)); },',
   "bug: function (jeu, lang) { window.open(window.KS.bugUrl(jeu, lang), '_blank', 'noopener'); },"]
]) ks = remplacer(ks, a, b, 'ks-studio.js');
fs.writeFileSync(path.join(OUT, 'ks-studio.js'), ks);

const VERSION = /const PN = \[\s*\{ v: '([^']+)'/.exec(page)[1];
if (process.argv.includes('--version')) console.log(VERSION);
else console.log(`Pas ce soir ${VERSION} · version appli dans ${OUT}`);
