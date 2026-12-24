/* À lancer avant chaque mise en ligne : node outils/publier.js
   Calcule l'identifiant de version d'après le contenu du jeu et l'écrit aux endroits qui doivent être d'accord :
   index.html (BUILD_ID et « ?v= » des scripts et des polices, pour qu'une page ne tourne jamais avec d'anciens fichiers), sw.js (nom du cache) et version.json. Sans ça, les joueurs du site gardent l'ancienne version. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const f = n => path.join(__dirname, '..', n);
const RE_PAGE = /const BUILD_ID = '[^']*'/, RE_SW = /const V = 'pcs-[^']*'/, RE_JS = /\.(js|css)\?v=\w+/g;
const page = fs.readFileSync(f('index.html'), 'utf8'), sw = fs.readFileSync(f('sw.js'), 'utf8');
if (!RE_PAGE.test(page) || !RE_SW.test(sw)) throw new Error('BUILD_ID ou nom du cache introuvable');
const h = crypto.createHash('sha256').update(page.replace(RE_PAGE, '').replace(RE_JS, '.$1')).update(sw.replace(RE_SW, ''));
for (const n of ['js/boutique.js', 'js/mesure.js', 'ks-back.js', 'ks-studio.js']) h.update(fs.readFileSync(f(n)));
for (const d of ['img', 'audio', 'lang', 'fonts']) for (const n of fs.readdirSync(f(d)).sort()) if (fs.statSync(f(d + '/' + n)).isFile()) h.update(n).update(fs.readFileSync(f(d + '/' + n)));
const id = 'p' + h.digest('hex').slice(0, 10);
fs.writeFileSync(f('index.html'), page.replace(RE_PAGE, `const BUILD_ID = '${id}'`).replace(RE_JS, '.$1?v=' + id));
fs.writeFileSync(f('sw.js'), sw.replace(RE_SW, `const V = 'pcs-${id}'`));
fs.writeFileSync(f('version.json'), `{"v": "${id}"}\n`);
console.log(id);
