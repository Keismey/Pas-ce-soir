/* Vérifie les traductions : node outils/langues.js   (Playwright nécessaire)
   Pour chaque langue de lang/ : textes du jeu sans traduction (ils s'afficheraient en anglais) et traductions devenues inutiles. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const RACINE = path.join(__dirname, '..');
const sources = ['index.html', 'js/boutique.js'].map(f => fs.readFileSync(path.join(RACINE, f), 'utf8')).join('\n');
// textes de l'interface : deuxième argument de T('français', 'anglais')
const CHAINE = "'(?:\\\\.|[^'\\\\])*'|`(?:\\\\.|[^`\\\\])*`";
const appels = [...sources.matchAll(new RegExp(`\\bT\\((?:${CHAINE}), (${CHAINE})\\)`, 'g'))].map(m => m[1]);
/** Texte d'exemple : « ${…} » devient 7, comme le jeu y mettrait un nombre ou un nom. */
const exemple = lit => { let t = lit.slice(1, -1); for (let p; (p = t.replace(/\$\{[^{}]*\}/g, '7')) !== t;) t = p; return JSON.parse('"' + t.replace(/\\'/g, "'").replace(/"/g, '\\"') + '"'); };
const serveur = http.createServer((q, r) => {
  const f = path.join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(d); });
});
serveur.listen(0, async () => {
  const nav = await chromium.launch(); let faute = false;
  for (const l of fs.readdirSync(path.join(RACINE, 'lang')).map(f => f.replace('.js', ''))) {
    const page = await nav.newPage();
    await page.goto(`http://localhost:${serveur.address().port}/?lang=${l}`);
    const r = await page.evaluate(textes => {
      for (const t of textes) tr(t);
      for (const n of PN[0].en) tr(n);
      for (const o of [WHY_EN, STAT_EN]) Object.values(o).forEach(tr);
      return [...MANQUE];
    }, appels.map(exemple));
    console.log(`${l} : ${r.length ? r.length + ' textes sans traduction\n  ' + r.join('\n  ') : 'complet'}`);
    if (r.length) faute = true;
    await page.close();
  }
  await nav.close(); serveur.close(); process.exit(faute ? 1 : 0);
});
