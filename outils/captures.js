/* Pas ce soir · captures de la fiche Google Play : de vrais écrans de la version appli, dans les cinq langues.
   Usage : node outils/captures.js [langue]   (sans langue : toutes)
   À relancer quand les images ou les écrans du jeu changent. Demande Playwright. Sortie : store/graphismes/captures-<langue>/, 1080 × 1920. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const RACINE = path.join(__dirname, '..');
const LANGUES = process.argv[2] ? [process.argv[2]] : ['fr', 'en', 'es', 'de', 'pt'];
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff: 'font/woff', mp3: 'audio/mpeg', json: 'application/json' };

/* Chaque écran part d'une soirée générée par le jeu lui-même. */
const ECRANS = [
  ['1-porte', () => { soiree(7); porte(c => c.traits.includes('arme') && visibleFaults(c, G.n.consignes, 0).length > 0); }],
  ['2-regle', () => { soiree(9); porte(c => c.traits.includes('capuche') && visibleFaults(c, G.n.consignes, 0).length > 0); }],
  // un client refusé qui le prend mal : son sceau et sa réplique, figés en plein mouvement
  ['3-humeur', async () => {
    soiree(10); G.n.consignes = ['C1', 'C3', 'C8']; 
    const c = makeClient(G.rng, 'guerrier', new Set()); c.traits = ['bete']; c.line = TEXTES.excuse.bete[0]; G.n.queue[0] = c; screenPorte();
    await new Promise(ok => setTimeout(ok, 700)); document.querySelector('#a-no').click();
    // image figée : la carte, le sceau et la réplique au même instant, quelle que soit la vitesse de la machine
    clearTimers(); document.getAnimations().forEach(a => { a.pause(); if (a.effect.getTiming().iterations === 1) a.currentTime = a.effect.target.closest('.humeur,.say') ? 400 : Math.min(150, a.effect.getComputedTiming().endTime); });
  }, 60],
  ['4-histoire', () => { soiree(6); G.n.queue.unshift(makeHabitue(G.rng, 'isolde', 0, G.meta)); screenPorte(); }],
  ['5-salle', () => { soiree(12); remplir(); screenSalle(); }],
  ['6-bilan', () => {
    soiree(8); remplir();
    G.n.quests.forEach((q, i) => { const s = c => Object.keys(q.thr).reduce((t, k) => t + stat(c, k), 0);
      G.n.salle.filter(c => !questOf(G.n, c)).sort((a, b) => s(b) - s(a)).slice(0, q.n).forEach(c => { if (i < 2) assign(G.n, c, q.id); }); });
    G.n.recettes = 46; G.n.tips = 0; screenBilan(); document.querySelectorAll('#bil,.plaque').forEach(x => x.classList.add('skip'));
  }],
  ['7-atelier', () => { soiree(12); G.meta.epargne = 430; G.ui.atTab = 'Boissons'; screenAtelier(); }],
  ['8-patron', () => { soiree(23, true); G.n.consignes = ['C1', 'C3', 'C6']; screenBriefingPatron(); document.querySelectorAll('.ov').forEach(x => x.remove()); }],
];
function outilsDansLaPage() {
  window.soiree = (s, patron) => {
    document.querySelectorAll('.ov,.coach').forEach(x => x.remove()); clearTimers();
    const m = PCS.newMeta(11); m.soiree = s; m.vuJour = true; m.epargne = 60 + s * 38; m.rep = Math.min(90, 14 + 3 * s); m.caisse = 90 + s * 9;
    m.owned = s > 14 ? ['bancs', 'tentures', 'rhum', 'cheminee'] : s > 7 ? ['bancs', 'tentures'] : []; m.places = m.owned.length ? 8 : 6;
    if (patron) { m.fini = true; m.caisse = 385; startPatron(m); }
    G.meta = m; G.ui = {}; startNight();
    if (!patron) G.n.consignes = [...new Set([...G.n.consignes, 'C1', ...(s > 15 ? ['C7', 'C8'] : [])])].slice(-4);
    G.n.queue = genQueue(G.rng, G.meta, G.n); G.n.idx = 0;
  };
  window.porte = ok => {
    for (let i = 0; i < 200; i++) { const k = G.n.queue.findIndex(ok); if (k >= 0) { G.n.idx = k; break; } G.n.queue = genQueue(G.rng, G.meta, G.n); }
    screenPorte();
  };
  window.remplir = () => { G.n.salle = G.n.queue.filter(c => !visibleFaults(c, G.n.consignes, 0).length).slice(0, G.meta.places); startService(G.rng, G.n, G.meta); G.n.pending = []; };
}
(async () => {
  const www = fs.mkdtempSync(path.join(os.tmpdir(), 'pcs-'));
  execFileSync('node', [path.join(__dirname, 'appli.js'), www]);
  const serveur = http.createServer((q, r) => {
    const f = path.join(www, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => serveur.listen(0, ok));
  const nav = await chromium.launch();
  for (const l of LANGUES) {
    const dossier = path.join(RACINE, 'store/graphismes/captures-' + l); fs.mkdirSync(dossier, { recursive: true });
    const p = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
    p.on('pageerror', e => { console.error(l, e.message); process.exitCode = 1; });
    await p.goto(`http://localhost:${serveur.address().port}/?lang=${l}`); await p.waitForTimeout(3300);
    await p.evaluate(outilsDansLaPage);
    await p.addStyleTag({ content: '.coach{display:none!important}' });
    for (const [nom, f, attente = 1500] of ECRANS) {
      await p.evaluate(() => { document.getAnimations().forEach(a => a.play()); document.querySelectorAll('.humeur,.say,.toast').forEach(x => x.remove()); });
      await p.evaluate(f); await p.waitForTimeout(attente);
      await p.screenshot({ path: path.join(dossier, nom + '.jpg'), type: 'jpeg', quality: 88 });
    }
    await p.close(); console.log(l, 'ok');
  }
  await nav.close(); serveur.close(); fs.rmSync(www, { recursive: true, force: true });
})();
