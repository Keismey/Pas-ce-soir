/* Pas ce soir · compteurs anonymes (Cloudflare Worker + base D1, liaison « DB »).
   POST /  { v: "1.4.0", e: ["soiree_5", …] }  ajoute 1 au total du jour de chaque étape. Aucune adresse, aucun identifiant n'est gardé.
   GET  /  le tableau des totaux. */
const ETAPES = /^(soiree_(1|2|3|5|10|15|21|30|50|100)|renvoi|rachat|histoire|jour|etoile_[1-5])$/;
const CORS = { 'access-control-allow-origin': 'https://localhost', 'access-control-allow-methods': 'POST, OPTIONS' }; // adresse de l'appli Capacitor
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (req.method === 'POST') {
      const brut = await req.text(); if (brut.length > 1000) return new Response('trop long', { status: 413, headers: CORS });
      let d; try { d = JSON.parse(brut); } catch (e) { return new Response('illisible', { status: 400, headers: CORS }); }
      const v = /^\d+(\.\d+){1,2}$/.test(d && d.v) ? d.v : null, e = [...new Set(Array.isArray(d && d.e) ? d.e : [])].filter(x => typeof x === 'string' && ETAPES.test(x)).slice(0, 20);
      if (!v || !e.length) return new Response('vide', { status: 400, headers: CORS });
      const jour = new Date().toISOString().slice(0, 10);
      const q = env.DB.prepare('INSERT INTO compteurs (jour, version, etape, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (jour, version, etape) DO UPDATE SET n = n + 1');
      await env.DB.batch(e.map(x => q.bind(jour, v, x)));
      return new Response(null, { status: 204, headers: CORS });
    }
    if (req.method !== 'GET') return new Response(null, { status: 405 });
    const { results } = await env.DB.prepare('SELECT version, etape, SUM(n) AS total FROM compteurs GROUP BY version, etape ORDER BY version DESC, total DESC').all();
    return new Response(['version  étape  total', ...results.map(r => `${r.version}  ${r.etape}  ${r.total}`)].join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
};
