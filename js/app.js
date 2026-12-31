// Relie les écrans, les données et les partenaires.
{
const B = BYMBS, R = B.regles, M = B.moteur, S = B.donnees, C = B.config, racine = document.getElementById('racine');
const CLE_UI = 'bymbs-demo-ecran';
const depart = () => ({ ecran: 'envoyer', montant: '200', pays: 'BJ', op: '', numero: '', titulaire: '', scenario: 'normal', moyen: 'interac', refus: false, devis: null, tx: null, reprise: null, retour: 'aide',
  piece: false, selfie: false, brouillon: '', form: { prenom: '', nom: '', courriel: '', province: '', accord: false }, periode: 'semaine', filtre: 'tous', detail: null, reponse: '' });
let u = depart();
try { u = { ...u, ...JSON.parse(sessionStorage.getItem(CLE_UI)) }; } catch {}
Object.assign(u, { verif: false, ouvertA: Date.now(), copie: '', sur: false });

const $ = i => document.getElementById(i), reglages = () => ({ ...S.get().reglages, marche: B.tauxMarche(S.get().reglages) });
const enTableau = () => location.hash === '#tableau';
const trouver = id => S.get().transferts.find(t => t.id === id);
B.txChat = (u, D) => D.transferts.find(t => t.id === u.tx) || D.transferts.at(-1) || null;

function dessiner(neuf) {
  const D = S.get(), f = document.activeElement, id = !neuf && f && racine.contains(f) ? f.id : '', pos = id && f.selectionStart;
  const reg = !neuf && enTableau() ? [...Object.keys(B.moyens).map(k => 'r-' + k), 'r-cfa', 'r-gnf'].map(i => [i, $(i)?.value]) : [];
  const zone = racine.querySelector('main'), haut = !neuf && zone ? zone.scrollTop : 0;
  if (enTableau()) { document.body.className = ''; racine.innerHTML = B.tableau(u, D, Date.now()); }
  else { document.body.className = 'app'; racine.innerHTML = B.app(u, D); complements(); }
  reg.forEach(([i, v]) => { if (v !== undefined && $(i)) $(i).value = v; });
  if (neuf) { if (enTableau()) scrollTo(0, 0); racine.querySelector('h1')?.focus({ preventScroll: true }); }
  else { const m = racine.querySelector('main'); if (m) m.scrollTop = haut; const e = id && $(id); if (e) { e.focus({ preventScroll: true }); try { if (pos !== null) e.setSelectionRange(pos, pos); } catch {} } }
  const fil = $('fil'); if (fil) fil.scrollTop = fil.scrollHeight;
  garder();
}
const garder = () => { try { sessionStorage.setItem(CLE_UI, JSON.stringify(u)); } catch {} };
const aller = (ecran, plus) => { Object.assign(u, { info: '', copie: '', sur: false, refus: false }, plus, { ecran }); if (ecran === 'chat' && S.get().nonLu) S.changer(D => { D.nonLu = 0; }); dessiner(true); };
const sortie = (k, html) => { const e = racine.querySelector(`[data-o=${k}]`); if (e) e.innerHTML = html; };

// Parties mises à jour pendant la frappe, sans redessiner le champ.
function complements() {
  if (u.ecran === 'envoyer') {
    const m = R.lireMontant(u.montant), err = R.erreurMontant(m), d = R.devis(m >= 0 ? Math.min(m, 99999) : 0, u.pays, reglages(), Date.now(), u.moyen);
    sortie('recu', err ? '–' : R.argent(d.recu, d.devise));
    sortie('lignes', B.lignes([['Paiement', B.moyens[u.moyen].nom], ['Taux de change ByMBS', R.ecrireTaux(d.taux, d.devise)], ['Frais', R.dollars(C.frais[u.moyen])]]));
    $('err').textContent = err; $('err').hidden = !err; racine.querySelector('[data-o=suite]').disabled = !!err;
  }
  if (u.ecran === 'destinataire') {
    const err = R.erreurNumero(u.numero, u.pays), pret = u.op && R.numeroOk(u.numero, u.pays) && u.titulaire;
    sortie('trouve', err ? `<p class="bad">${err}</p>` : pret ? `<div class="or"><span>Ce compte ${u.op} est au nom de</span><span class="gros" style="font-size:28px">${B.esc(u.titulaire)}</span><span>Nom inventé pour la démo. En vrai, vérifiez-le bien : un envoi au mauvais numéro est difficile à récupérer.</span></div>`
      : `<p class="soft">${!u.op ? 'Choisissez l’opérateur, puis entrez' : 'Entrez'} les ${R.longueur(u.pays)} chiffres du numéro. Nous afficherons le nom du titulaire avant l’envoi.</p>`);
    sortie('confirmer', B.bouton('confirmer', 'Oui, c’est la bonne personne', 'p', pret ? '' : 'disabled'));
  }
}
async function chercherTitulaire() {
  u.titulaire = '';
  const op = u.op, numero = u.numero, pays = u.pays;
  if (op && R.numeroOk(numero, pays)) { const r = await B.versement.titulaire({ pays, op, numero }); if (u.op !== op || u.numero !== numero || u.pays !== pays) return; u.titulaire = r.nom; }
  complements(); garder();
}
function versRecap(info = '') {
  const D = S.get();
  if (!D.compte) return aller('inscription');
  if (!D.compte.identite) return aller('identite');
  aller('recap', { devis: R.devis(R.lireMontant(u.montant), u.pays, reglages(), Date.now(), u.moyen), info });
}
const devisPerime = () => !u.devis || Date.now() >= u.devis.expire || u.devis.moyen !== u.moyen;
const agirSur = (id, f) => { S.changer(D => { const t = D.transferts.find(x => x.id === id); if (t) f(t, D); }); dessiner(); };
const idTx = v => v || u.tx;

function dire(texte) {
  texte = texte.trim(); if (!texte) return;
  u.brouillon = '';
  S.changer(D => {
    D.messages.push({ de: 'moi', texte });
    if (D.humain) { D.humain = 'attente'; return; }
    const t = B.txChat(u, D), r = B.aide.repondre(texte, t, u.pays, reglages());
    if (r === 'personne') { D.humain = 'attente'; D.messages.push({ de: 'bot', texte: B.aide.RELAIS }); }
    else D.messages.push({ de: 'bot', ...r, ...(t && { tx: t.id }) });
  });
  dessiner();
}
const humain = texte => S.changer(D => { D.humain = 'actif'; D.messages.push({ de: 'humain', texte }); if (enTableau() || u.ecran !== 'chat') D.nonLu++; });

const actions = {
  aller: v => aller(v, v === 'envoyer' ? { reprise: null } : {}),
  retour: () => u.reprise ? aller('suivi', { tx: u.reprise, reprise: null }) : aller('envoyer'),
  versMontant: () => aller('envoyer'), versTransferts: () => aller('transferts'), versDestinataire: () => aller('destinataire'),
  versRecap: () => devisPerime() ? versRecap('Le taux a été actualisé.') : aller('recap'),
  choisirPays: v => aller('envoyer', v === u.pays ? {} : { pays: v, op: '', numero: '', titulaire: '' }),
  versProche: () => { if (!R.erreurMontant(R.lireMontant(u.montant))) aller('destinataire', { reprise: null }); },
  choisirOp: v => { u.op = v; dessiner(); chercherTitulaire(); },
  prendreProche: v => { const x = S.get().proches.find(p => p.id === v); if (x) { Object.assign(u, { op: x.op, numero: x.numero, titulaire: x.titulaire }); dessiner(); racine.querySelector('[data-a=confirmer]')?.focus(); } },
  numeroInvente: () => { const p = B.pays[u.pays]; u.op = u.op || p.ops[0]; let n = p.debut || ''; while (n.length < R.longueur(u.pays)) n += Math.floor(Math.random() * 10); u.numero = n; dessiner(); chercherTitulaire(); },
  confirmer: () => {
    if (!u.titulaire || !R.numeroOk(u.numero, u.pays)) return;
    const x = { pays: u.pays, op: u.op, numero: u.numero, titulaire: u.titulaire };
    S.changer(D => { if (!D.proches.some(p => p.pays === x.pays && p.op === x.op && p.numero === x.numero)) D.proches.push({ ...x, id: 'P' + Date.now().toString(36) }); });
    if (u.reprise) { const id = u.reprise; S.changer(D => M.reessayer(D.transferts.find(t => t.id === id), x, Date.now())); return aller('suivi', { tx: id, reprise: null }); }
    versRecap();
  },
  remplir: () => { u.form = { prenom: 'Awa', nom: 'Exemple', courriel: 'awa@exemple.ca', province: 'Ontario', accord: true }; dessiner(); },
  photo: v => { u[v] = !u[v]; dessiner(); },
  verifier: async () => {
    if (!u.piece || !u.selfie || u.verif) return;
    u.verif = true; dessiner();
    const r = await B.identite.verifier(); u.verif = false;
    if (r.statut === 'verifiee') { S.changer(D => { if (D.compte) D.compte.identite = true; }); if (u.ecran === 'identite') return versRecap(); }
    dessiner();
  },
  choisirMoyen: v => {
    if (devisPerime()) { u.moyen = v; return versRecap('Le taux a été actualisé.'); }
    u.devis = R.changerMoyen(u.devis, v, reglages()); u.moyen = v; u.refus = false; if (v === 'interac' && u.scenario === 'refus') u.scenario = 'normal'; dessiner();
  },
  scenario: v => { u.scenario = v; dessiner(); },
  demander: async () => {
    if (devisPerime()) return versRecap('Le taux a été actualisé. Vérifiez le montant avant de payer.');
    const t = M.creer({ id: 'BY' + Date.now().toString(36).slice(-6).toUpperCase(), devis: u.devis, proche: u, courriel: S.get().compte.courriel, scenario: u.scenario }, Date.now());
    const r = await B.paiement.demander(t);
    if (r.statut === 'refuse') { u.refus = true; u.scenario = 'normal'; return dessiner(true); }
    u.devis = null; t.refPaiement = r.reference; if (r.statut === 'paye') M.payer(t, Date.now());
    S.changer(D => { D.transferts.push(t); }); aller('suivi', { tx: t.id, scenario: 'normal' });
  },
  payer: v => agirSur(idTx(v), t => M.payer(t, Date.now())),
  annuler: v => agirSur(idTx(v), t => M.annuler(t, Date.now())),
  debloquer: v => agirSur(idTx(v), t => M.debloquer(t, Date.now())),
  echouer: v => agirSur(idTx(v), t => M.echouer(t, Date.now())),
  contester: v => agirSur(idTx(v), t => M.contester(t, Date.now())),
  contestationGagnee: v => agirSur(idTx(v), t => M.trancher(t, true, Date.now())),
  contestationPerdue: v => agirSur(idTx(v), t => M.trancher(t, false, Date.now())),
  rembourser: async v => { const t = trouver(idTx(v)); if (!t) return; const r = await B.paiement.rembourser(t); agirSur(t.id, x => { if (M.rembourser(x, Date.now())) x.refRemboursement = r.reference; }); },
  autreNumero: () => { const t = trouver(u.tx); if (t) aller('destinataire', { reprise: t.id, pays: t.pays, op: '', numero: '', titulaire: '' }); },
  renvoyer: v => { const t = trouver(v); if (t) aller('envoyer', { montant: String(t.montant).replace('.', ','), pays: t.pays, op: t.op, numero: t.numero, titulaire: t.titulaire, reprise: null }); },
  ouvrir: v => aller('suivi', { tx: v }),
  copier: async () => {
    const t = trouver(u.tx);
    const texte = `DÉMONSTRATION, aucun argent envoyé\nReçu ByMBS ${t.id}\n${R.dollars(R.total(t))} payés, dont ${R.dollars(t.frais || 0)} de frais\n${R.argent(t.recu, t.devise)} reçus par ${t.titulaire}\n${t.op}, ${B.pays[t.pays].nom}\n${R.ecrireTaux(t.taux, t.devise)}`;
    try { await navigator.clipboard.writeText(texte); u.copie = 'Reçu copié'; } catch { u.copie = 'Copie refusée par le navigateur'; }
    dessiner();
  },
  chat: () => aller('chat', { retour: u.ecran }), fermerChat: () => aller(u.retour === 'chat' ? 'aide' : u.retour), dire,
  humainRepond: () => { const t = B.txChat(u, S.get()); humain(t ? `Bonjour, je vois votre transfert de ${R.dollars(t.montant)} vers ${B.prenom(t.titulaire)}. Je m’en occupe avec vous.` : 'Bonjour, j’ai lu votre message. Comment puis-je vous aider ?'); dessiner(); },
  retirerProche: v => { S.changer(D => { D.proches = D.proches.filter(p => p.id !== v); }); dessiner(); },
  effacer: () => { if (!u.sur) { u.sur = true; return dessiner(); } S.effacer(); u = { ...depart(), ouvertA: Date.now() }; dessiner(true); },
  tableau: () => { location.hash = 'tableau'; }, application: () => { location.hash = 'app'; },
  toutVoir: () => { u.toutVoir = !u.toutVoir; dessiner(); },
  periode: v => { u.periode = v; dessiner(); }, filtre: v => { u.filtre = v; dessiner(); }, detail: v => { u.detail = u.detail === v ? null : v; dessiner(); }
};
const formulaires = {
  inscrire: () => {
    const f = u.form, err = (i, m) => { $('err').textContent = m; $('err').hidden = false; $(i).focus(); };
    if (!f.prenom.trim()) return err('prenom', 'Indiquez un prénom.');
    if (!f.nom.trim()) return err('nom', 'Indiquez un nom.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.courriel.trim())) return err('courriel', 'Vérifiez le courriel, par exemple awa@exemple.ca.');
    if (!f.province) return err('province', 'Choisissez une province ou un territoire.');
    if (!f.accord) return err('accord', 'Cochez la case pour continuer.');
    S.changer(D => { D.compte = { prenom: f.prenom.trim(), nom: f.nom.trim(), courriel: f.courriel.trim(), province: f.province, identite: false }; });
    versRecap();
  },
  dire: () => dire(u.brouillon),
  repondre: () => { const t = u.reponse.trim(); if (!t) return; u.reponse = ''; humain(t); dessiner(); },
  reglages: () => {
    const n = i => Number($(i).value.replace(/\s/g, '').replace(',', '.')) || 0, marges = Object.fromEntries(Object.keys(B.moyens).map(k => [k, n('r-' + k)])), cfa = n('r-cfa'), gnf = n('r-gnf');
    const ok = Object.entries(marges).every(([k, m]) => m >= 0 && m <= 20 && $('r-' + k).value.trim() !== '') && cfa >= 100 && cfa <= 2000 && gnf >= 1000 && gnf <= 50000;
    if (ok) S.changer(D => { D.reglages = { marges, marche: { XOF: cfa, XAF: cfa, GNF: gnf } }; });
    u.reg = ok ? '' : 'Entrez des marges de 0 à 20 %, un taux FCFA de 100 à 2 000 et un taux GNF de 1 000 à 50 000.'; u.regKo = !ok; dessiner();
  }
};
const saisies = {
  montant: e => { u.montant = e.value.slice(0, 9); complements(); },
  numero: e => { const fin = e.selectionStart === e.value.length; u.numero = R.lireNumero(e.value, u.pays); if (fin) e.value = R.ecrireNumero(u.numero, u.pays); chercherTitulaire(); },
  form: e => { u.form[e.id] = e.type === 'checkbox' ? e.checked : e.value; }, brouillon: e => { u.brouillon = e.value; }, reponse: e => { u.reponse = e.value; },
  exemples: e => { S.changer(D => { D.exemples = e.checked; }); dessiner(); }
};
racine.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) actions[b.dataset.a]?.(b.dataset.v); });
racine.addEventListener('submit', e => { e.preventDefault(); formulaires[e.target.dataset.f]?.(); });
racine.addEventListener('input', e => { const k = e.target.dataset.i; if (k) { saisies[k](e.target); garder(); } });
addEventListener('hashchange', () => dessiner(true));
addEventListener('storage', e => { if (e.key === S.CLE || e.key === null) { S.lire(); if (e.newValue === null) u = { ...depart(), ouvertA: Date.now() }; dessiner(); } });

// Chaque demi-seconde : fait avancer les transferts et surveille la durée du taux.
setInterval(() => {
  const now = Date.now(), bouge = S.get().transferts.some(t => ['attente', 'controle', 'versement'].includes(t.etat)) && S.changer(D => D.transferts.map(t => M.avancer(t, now)).some(Boolean));
  if (bouge && (enTableau() || ['suivi', 'transferts', 'chat'].includes(u.ecran))) dessiner();
  if (!enTableau() && u.ecran === 'recap' && devisPerime()) versRecap('Les 15 minutes sont passées, le taux a été actualisé.');
}, 500);

// Si le navigateur ne garde rien, une mise à jour de la page ne doit pas effacer la démo en cours.
const h = globalThis.claude?.hot;
h?.snapshot?.(() => ({ d: S.get(), u }));
h?.ready?.(x => { if (x?.u && !sessionStorageOk()) { S.remplacer(x.d); u = { ...u, ...x.u, verif: false }; dessiner(); } });
function sessionStorageOk() { try { sessionStorage.setItem('t', '1'); sessionStorage.removeItem('t'); return true; } catch { return false; } }
if (['recap', 'paiement'].includes(u.ecran) && (!u.devis || !S.get().compte)) u.ecran = 'envoyer';
dessiner();
}
