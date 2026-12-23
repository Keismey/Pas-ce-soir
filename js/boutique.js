/* Pas ce soir · pubs légères et Pack Patron (appli Android seulement ; le site n'a ni pub ni achat).
   Règles voulues : tout le jeu est gratuit ; les pubs récompensées sont toujours au choix du joueur ; une seule pub imposée
   au plus entre deux soirées, jamais à la porte ni en salle. Le Pack Patron supprime les pubs imposées et donne les bonus sans pub.
   Identifiants Google : android-app/ids.json (vides = pubs de démonstration de Google), ajoutés à l'appli par outils/appli.js.
   Essai sans l'appli : ?pubs=1 (sur le site aussi) ou ?debug=1 en local, les pubs et l'achat sont simulés. */
'use strict';
const BOUTIQUE = (() => {
  /* ---------------- RÉGLAGES ⚙ ---------------- */
  const R = {
    imposeeDes: 3,            // première pub imposée possible : après cette soirée
    imposeeToutes: 1,         // une pub imposée toutes les N soirées (1 = entre chaque soirée)
    imposeeEcart: 3 * 60e3,   // jamais deux pubs imposées à moins de 3 minutes
    recompenseDes: 2,         // les pubs récompensées sont proposées à partir de cette soirée
    pourboires: 2,            // multiplicateur des pourboires à la fermeture
    sursis: 30,               // confiance de Gustave quand il redonne une chance (une fois par soirée)
    prix: '2,99 €',           // affiché seulement si Google Play n'a pas donné le prix ; le vrai prix se règle dans la Play Console
    attente: 45e3,            // au-delà, le jeu continue même si la pub imposée ne s'est pas refermée
  };
  const IDS = Object.assign({ recompense: '', imposee: '', pack: '' }, window.PCS_IDS);
  const DEMO = { recompense: 'ca-app-pub-3940256099942544/5224354917', imposee: 'ca-app-pub-3940256099942544/1033173712' };
  const PRODUIT = IDS.pack || 'pack_patron';
  const CONFIDENTIALITE = 'https://keismey.github.io/confidentialite-pas-ce-soir.html';

  /* ---------------- ÉTAT ---------------- */
  // Le pack et les compteurs restent sur l'appareil, jamais dans la sauvegarde : un code de sauvegarde partagé ne donne pas le pack.
  const CLE = 'pas-ce-soir-boutique';
  let etat = { pack: false, decor: true, propose: false, soirees: 0 };
  try { etat = Object.assign(etat, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) { /* stockage indisponible */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ } };
  const plugin = nom => { const C = window.Capacitor; return (APPLI && C && C.Plugins && C.Plugins[nom]) || null; };
  // ?pubs=1 : sur le site, montre où tombent les pubs et le pack, sans vraie pub ni vrai paiement
  const ESSAI = new URLSearchParams(location.search).get('pubs') === '1';
  const simule = () => !APPLI && (DEBUG || ESSAI);
  const active = () => APPLI || DEBUG || ESSAI;
  const pack = () => active() && etat.pack;

  /* ---------------- PUBS (AdMob) ---------------- */
  let pret = null, choixPub = false, enCours = false, derniere = 0, vueCeSoir = false, imposeeChargee = false, chargement = false;
  /** Un réseau très lent ne doit jamais bloquer les boutons du bilan : au-delà de ce délai, pas de pub. */
  const limite = p => Promise.race([p, new Promise((_, non) => setTimeout(() => non(new Error('délai')), 12000))]);
  /** Consentement (RGPD) puis démarrage d'AdMob. Une seule fois ; réessayé plus tard si ça échoue (hors connexion). */
  function demarrer() {
    if (pret) return pret;
    const A = plugin('AdMob'); if (!A) return Promise.resolve(false);
    pret = (async () => {
      let i = await limite(A.requestConsentInfo());
      if (i.isConsentFormAvailable && i.status === 'REQUIRED') i = await A.showConsentForm();
      choixPub = i.privacyOptionsRequirementStatus === 'REQUIRED';
      if (!i.canRequestAds) return false;
      await limite(A.initialize({ initializeForTesting: !IDS.recompense, maxAdContentRating: 'Teen' }));
      return true;
    })().catch(() => false);
    pret.then(ok => { if (!ok) pret = null; else precharger(); });
    return pret;
  }
  /** À appeler entre deux soirées ou au titre, jamais pendant le jeu : le formulaire de consentement peut s'ouvrir. */
  function preparer(soiree) { if (soiree >= Math.min(R.recompenseDes, R.imposeeDes) && !pack()) demarrer(); }
  function precharger() {
    const A = plugin('AdMob'); if (!A || pack() || imposeeChargee || chargement) return;
    chargement = true;
    A.prepareInterstitial({ adId: IDS.imposee || DEMO.imposee, isTesting: !IDS.imposee })
      .then(() => { imposeeChargee = true; }).catch(() => {}).finally(() => { chargement = false; });
  }
  const son = on => { const c = AUDIO.ctx; if (c) (on ? c.resume() : c.suspend()).catch(() => {}); };
  /** Écoute les événements d'une pub ; rend une fonction qui retire les écoutes. */
  function ecouter(A, liste) {
    const poignees = Object.entries(liste).map(([ev, f]) => Promise.resolve(A.addListener(ev, f)).catch(() => null));
    return () => poignees.forEach(p => p.then(h => h && h.remove()));
  }
  function fenetreSimulee(titre, boutons) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'ov';
      o.innerHTML = `<div class="box parch fade-in" style="text-align:center"><div class="nm" style="margin-bottom:14px">${esc(titre)}</div>${boutons.map(([l], i) => `<button class="btn" data-i="${i}" style="width:100%;margin-top:8px">${esc(l)}</button>`).join('')}</div>`;
      app.appendChild(o);
      o.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { o.remove(); res(boutons[b.dataset.i][1]); } };
    });
  }
  /** Pub récompensée (ou bonus direct avec le pack). Rend 'ok', 'non' (fermée avant la fin) ou 'erreur' (aucune pub disponible). */
  async function recompense() {
    if (pack()) return 'ok';
    if (enCours) return 'non';
    enCours = true;
    try {
      if (simule()) { const r = await fenetreSimulee('Pub simulée', [['Vue jusqu’au bout', 'ok'], ['Fermée avant la fin', 'non'], ['Pas de pub disponible', 'erreur']]); if (r === 'ok') vueCeSoir = true; return r; }
      const A = plugin('AdMob');
      if (!A || !await demarrer()) return 'erreur';
      await limite(A.prepareRewardVideoAd({ adId: IDS.recompense || DEMO.recompense, isTesting: !IDS.recompense }));
      let gagnee = false, retirer = null;
      const r = await new Promise(res => {
        retirer = ecouter(A, {
          onRewardedVideoAdReward: () => { gagnee = true; },
          onRewardedVideoAdDismissed: () => setTimeout(() => res(gagnee ? 'ok' : 'non'), 150), // la récompense peut arriver juste après la fermeture
          onRewardedVideoAdFailedToShow: () => res('erreur'),
        });
        son(false);
        A.showRewardVideoAd().then(() => { gagnee = true; }).catch(() => res('erreur'));
      });
      retirer(); if (r === 'ok') vueCeSoir = true;
      return r;
    } catch (e) { return 'erreur'; } finally { enCours = false; son(true); }
  }
  /** Entre deux soirées : au plus une pub imposée, puis la suite. Aucune si le joueur vient d'en regarder une de lui-même. */
  function entreSoirees(soiree, suite) {
    if (enCours) return;
    if (!active() || pack()) { suite(); return; }
    const vue = vueCeSoir; vueCeSoir = false;
    if (soiree >= R.imposeeDes) { etat.soirees++; garder(); }
    const due = soiree >= R.imposeeDes && !vue && etat.soirees >= R.imposeeToutes && Date.now() - derniere >= R.imposeeEcart;
    const montree = () => { derniere = Date.now(); etat.soirees = 0; garder(); };
    if (due && simule()) { montree(); enCours = true; fenetreSimulee('Pub imposée simulée', [['Fermer la pub', 1]]).then(() => { enCours = false; suite(); }); return; }
    const A = plugin('AdMob');
    if (!A || !due || !imposeeChargee) { suite(); preparer(soiree + 1); if (pret) precharger(); return; }
    enCours = true; imposeeChargee = false;
    let fini = false, retirer = () => {};
    const fin = () => { if (fini) return; fini = true; enCours = false; retirer(); son(true); precharger(); suite(); };
    retirer = ecouter(A, { interstitialAdDismissed: fin, interstitialAdFailedToShow: fin });
    son(false);
    A.showInterstitial().then(montree).catch(fin);
    setTimeout(fin, R.attente);
  }

  /* ---------------- PACK PATRON (achat unique Google Play) ---------------- */
  let offre = null, achatEnCours = false;
  async function chargerPrix() {
    const B = plugin('NativePurchases'); if (!B) return;
    try {
      const r = await B.getProducts({ productIdentifiers: [PRODUIT], productType: 'inapp' });
      const l = ((r && r.products) || []).filter(x => x && x.identifier === PRODUIT && x.priceString);
      if (l.length) { const o = l.reduce((a, b) => (+b.price < +a.price ? b : a)); offre = { prix: o.priceString, jeton: o.offerToken || null }; }
    } catch (e) { /* hors connexion ou produit pas encore créé */ }
  }
  function donner() { etat.pack = true; etat.decor = true; garder(); }
  /** 'ok', 'attente', 'aucun' ou 'erreur'. Un achat remboursé retire le pack ; une panne ne retire jamais rien. */
  async function restaurer() {
    if (simule()) return etat.pack ? 'ok' : 'aucun';
    const B = plugin('NativePurchases'); if (!B) return 'erreur';
    try {
      const r = await B.getPurchases({ productType: 'inapp' });
      if (!r || !Array.isArray(r.purchases)) return 'erreur';
      const miens = r.purchases.filter(x => x.productIdentifier === PRODUIT), a = miens.find(x => String(x.purchaseState) === '1');
      if (!a) { if (etat.pack) { etat.pack = false; garder(); } return miens.length ? 'attente' : 'aucun'; }
      if (a.isAcknowledged === false && a.purchaseToken) await B.acknowledgePurchase({ purchaseToken: a.purchaseToken }).catch(() => {});
      if (!etat.pack) donner();
      return 'ok';
    } catch (e) { return 'erreur'; }
  }
  /** 'ok', 'annule', 'attente' ou 'erreur'. */
  async function acheter(sansOffre) {
    if (simule()) { const r = await fenetreSimulee('Achat simulé', [['Acheter', 'ok'], ['Annuler', 'annule'], ['Paiement en attente', 'attente']]); if (r === 'ok') donner(); return r; }
    const B = plugin('NativePurchases'); if (!B) return 'erreur';
    if (!offre) await chargerPrix();
    const jeton = !sansOffre && offre && offre.jeton;
    try {
      const t = await B.purchaseProduct(Object.assign({ productIdentifier: PRODUIT, productType: 'inapp', quantity: 1 }, jeton ? { offerToken: jeton } : {}));
      if (t && t.purchaseState !== undefined && String(t.purchaseState) !== '1') return 'attente';
      donner(); return 'ok';
    } catch (e) {
      const m = String((e && (e.code || '')) + ' ' + (e && (e.message || '')));
      if (/cancel/i.test(m)) return 'annule';
      if (/own/i.test(m)) return (await restaurer()) === 'ok' ? 'ok' : 'erreur';
      if (/pending/i.test(m)) return 'attente';
      if (jeton && /offer/i.test(m)) { offre = null; return acheter(true); } // promo terminée entre-temps : prix de base
      return 'erreur';
    }
  }
  /** Au lancement : rend le pack à qui l'a acheté (réinstallation, nouveau téléphone) et suit un paiement en attente. */
  function lancer() {
    const B = plugin('NativePurchases'); if (!B) return;
    restaurer(); chargerPrix();
    try { B.addListener('transactionUpdated', t => { if (t && t.productIdentifier === PRODUIT) restaurer(); }); } catch (e) { /* rien */ }
  }
  /** Fenêtre du pack ; « apres » est appelé à la fermeture. */
  function fenetrePack(apres) {
    const o = document.createElement('div'); o.className = 'ov';
    const dessiner = (msg = '') => {
      const a = etat.pack, li = [
        T('Plus aucune pub entre les soirées', 'No more ads between nights'),
        T('Pourboires doublés à chaque fermeture, sans pub', 'Tips doubled at every closing, no ad needed'),
        T('Gustave te redonne une chance, sans pub', 'Gustave gives you a second chance, no ad needed'),
        T('Un décor exclusif : lanternes et tentures vertes', 'An exclusive decor: lanterns and green tapestries')];
      o.innerHTML = `<div class="box parch opts pack"><div class="nm">${T('Pack Patron', 'Owner Pack')}</div>
        <div class="pvue" style="background-image:url(img/bg_salle_patron.webp)"></div>
        <ul>${li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${a ? `<div class="row"><span>${T('Décor exclusif dans la salle', 'Exclusive decor in the tavern')}</span><button class="tg ${etat.decor ? 'on' : ''}" id="pk-decor" aria-pressed="${etat.decor}" aria-label="${T('Décor exclusif', 'Exclusive decor')}"></button></div>`
          : `<p>${T('Achat unique. Le jeu entier reste gratuit sans lui.', 'One-time purchase. The whole game stays free without it.')}</p>`}
        <div class="etat" id="pk-etat" aria-live="polite">${esc(msg || (a ? T('Merci ! Le pack est actif.', 'Thank you! The pack is active.') : ''))}</div>
        ${a ? '' : `<button class="btn primary" id="pk-ach">${T('Acheter', 'Buy')} · ${esc(offre ? offre.prix : R.prix)}</button><button class="btn" id="pk-rest">${T('Restaurer l’achat', 'Restore purchase')}</button>`}
        <button class="btn" id="pnok">${a ? T('Fermer', 'Close') : T('Plus tard', 'Later')}</button></div>`;
      const fin = r => dessiner(({ attente: T('Paiement en attente : le pack arrivera dès qu’il sera validé.', 'Payment pending: the pack will arrive once it clears.'),
        aucun: T('Aucun achat trouvé sur ce compte Google.', 'No purchase found on this Google account.'), erreur: T('Google Play ne répond pas. Réessaie plus tard.', 'Google Play isn’t responding. Try again later.') })[r] || '');
      const lancerAction = f => async () => { if (achatEnCours) return; achatEnCours = true; $('#pk-etat', o).textContent = '…'; try { fin(await f()); } finally { achatEnCours = false; } };
      $('#pnok', o).onclick = () => { if (achatEnCours) return; o.remove(); if (G.cur === 'salle') setBg(salleBg(), 'salle'); if (apres) apres(); };
      if (a) $('#pk-decor', o).onclick = e => { etat.decor = !etat.decor; garder(); e.currentTarget.classList.toggle('on', etat.decor); e.currentTarget.setAttribute('aria-pressed', etat.decor); };
      else { $('#pk-ach', o).onclick = lancerAction(() => acheter()); $('#pk-rest', o).onclick = lancerAction(restaurer); }
    };
    dessiner(); app.appendChild(o);
    if (!offre && !etat.pack) chargerPrix().then(() => { const b = $('#pk-ach', o); if (b && offre) b.textContent = `${T('Acheter', 'Buy')} · ${offre.prix}`; });
  }
  /** Proposé une seule fois, quand le joueur vient de racheter la taverne. */
  function proposer(suite) {
    if (!active() || etat.pack || etat.propose) { suite(); return; }
    etat.propose = true; garder(); fenetrePack(suite);
  }

  /* ---------------- BOUTONS ---------------- */
  const possible = soiree => active() && (pack() || soiree >= R.recompenseDes);
  const etiquette = texte => pack() ? esc(texte) : `<span class="pub">${T('Pub', 'Ad')}</span> ${esc(texte)}`;
  const raison = r => r === 'erreur' ? T('Pas de pub disponible pour l’instant.', 'No ad available right now.') : T('Pub fermée avant la fin : pas de bonus.', 'Ad closed early: no bonus.');
  const options = b => active() ? b('o-pack', T('Pack Patron', 'Owner Pack')) : '';
  /** Deuxième page des options : ce qu'on ne cherche qu'une fois. */
  const optionsAide = b => active() ? (choixPub ? b('o-cons', T('Choix des pubs', 'Ad choices')) : '') + b('o-conf', T('Confidentialité', 'Privacy')) : '';
  function brancherOptions(o) {
    const on = (id, f) => { const e = $('#' + id, o); if (e) e.onclick = f; };
    on('o-pack', () => fenetrePack());
    on('o-conf', () => window.open(CONFIDENTIALITE, '_blank', 'noopener'));
    on('o-cons', async () => { const A = plugin('AdMob'); if (!A) return; try { await A.showPrivacyOptionsForm(); } catch (e) { /* fermé */ } pret = null; imposeeChargee = false; demarrer(); });
  }
  return { R, active, pack, decor: () => pack() && etat.decor, possible, etiquette, raison, recompense, entreSoirees, preparer, lancer, proposer, fenetrePack, options, optionsAide, brancherOptions };
})();
