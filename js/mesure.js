/* Pas ce soir · compteurs anonymes et demande d'avis (appli Android seulement ; sans effet sur le site).
   Compteurs : une étape n'est envoyée qu'une fois par installation (« soirée 5 atteinte », « rachat »…), avec la version du jeu.
   Ni identifiant, ni appareil, ni date précise : le serveur (serveur/compteurs/) ne garde qu'un total par jour.
   Rien ne part tant que l'adresse est vide (« compteurs » dans android-app/ids.json) ou si le joueur a coupé l'option. */
'use strict';
const MESURE = (() => {
  const CLE = 'pas-ce-soir-mesure', ADRESSE = window.PCS_APPLI && window.PCS_IDS && window.PCS_IDS.compteurs || '';
  const ETAPES = [1, 2, 3, 5, 10, 15, 21, 30, 50, 100];
  const AVIS = { soiree: 6, entre: 60, max: 3 }; // première demande à cette soirée, puis au plus tous les 60 jours, trois fois en tout
  let e = {}; try { e = JSON.parse(localStorage.getItem(CLE) || '{}') || {}; } catch (err) { /* stockage indisponible */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (err) { /* stockage indisponible */ } };
  const actif = () => !!ADRESSE, permis = () => !e.non;
  function basculer() { e.non = !e.non; garder(); return !e.non; }
  /** Envoie une étape, la première fois seulement. Hors connexion, elle repart à l'étape suivante. */
  function noter(nom) {
    if (!actif() || !permis()) return;
    e.faits = e.faits || []; e.attente = e.attente || [];
    if (!e.faits.includes(nom)) { e.faits.push(nom); e.attente.push(nom); }
    garder(); envoyer();
  }
  let enCours = false;
  async function envoyer() {
    if (enCours || !e.attente || !e.attente.length) return;
    enCours = true; const lot = e.attente.slice();
    try {
      const r = await fetch(ADRESSE, { method: 'POST', body: JSON.stringify({ v: PN[0].v, e: lot }), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (r.ok) { e.attente = e.attente.filter(x => !lot.includes(x)); garder(); }
    } catch (err) { /* hors connexion */ }
    enCours = false;
  }
  const soiree = m => { if (ETAPES.includes(m.soiree)) noter('soiree_' + m.soiree); };
  /** Fenêtre d'avis officielle de Google Play. Google décide seul de l'afficher ou non. Renvoie vrai si elle a été demandée. */
  async function avis(soir) {
    const C = window.Capacitor, A = window.PCS_APPLI && C && C.Plugins && C.Plugins.InAppReview;
    if (!A || soir < AVIS.soiree || (e.avis || 0) >= AVIS.max || Date.now() - (e.avisLe || 0) < AVIS.entre * 864e5) return false;
    e.avis = (e.avis || 0) + 1; e.avisLe = Date.now(); garder();
    try { await Promise.race([A.requestReview(), new Promise(r => setTimeout(r, 4000))]); return true; } catch (err) { return false; }
  }
  return { actif, permis, basculer, noter, soiree, avis };
})();
