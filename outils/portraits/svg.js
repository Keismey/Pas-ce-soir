// Rend les .svg de ce dossier en PNG transparents de 512 px : node svg.js DOSSIER_SORTIE nom1 nom2…
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out, ...noms] = process.argv.slice(2);
  const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: 512, height: 512 } });
  for (const n of noms) {
    await page.setContent('<style>*{margin:0}svg{display:block;width:512px;height:512px}</style>' + fs.readFileSync(path.join(__dirname, n + '.svg'), 'utf8'));
    await page.screenshot({ path: path.join(out, n + '.png'), omitBackground: true });
  }
  await nav.close();
})();
