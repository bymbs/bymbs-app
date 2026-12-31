// Lancer depuis le dossier bymbs-app : node --test
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
for (const f of ['config', 'regles', 'partenaires/paiement', 'partenaires/versement', 'moteur', 'aide', 'exemples'])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f });
const B = globalThis.BYMBS, R = B.regles, M = B.moteur, net = s => s.replace(/\u00a0/g, ' ');
const devis = (m = 200, p = 'BJ', t = 0) => R.devis(m, p, B.config, t);
const proche = { op: 'MTN', numero: '0190000000', titulaire: 'KOFFI A.', pays: 'BJ' };
const creer = (scenario = 'normal') => M.creer({ id: 'T1', devis: devis(), proche, courriel: 'a@exemple.ca', scenario }, 0);

test('200 $ donnent 77 600 FCFA et 1 202 800 GNF, marge de 3 % comprise', () => {
  assert.equal(devis().taux, 388); assert.equal(devis().recu, 77600); assert.equal(devis(200, 'GN').recu, 1202800);
  assert.ok(Math.abs(R.margeEnDollars(devis()) - 6) < 1e-9);
  assert.equal(net(R.argent(1202800, 'GNF')), '1 202 800 GNF'); assert.equal(net(R.dollars(1234.5)), '1 234,50 $');
  assert.equal(net(R.ecrireTaux(388.5, 'XOF')), '1 $ = 388,50 FCFA');
});
test('montants acceptés et refusés', () => {
  assert.equal(R.lireMontant('49,50'), 49.5);
  for (const x of ['', 'abc', '1,2,3', '-5', '1.234']) assert.ok(R.erreurMontant(R.lireMontant(x)), x);
  assert.ok(R.erreurMontant(9.99)); assert.ok(R.erreurMontant(300.01)); assert.equal(R.erreurMontant(300), ''); assert.equal(R.erreurMontant(10), '');
});
test('numéros selon le pays, y compris collés avec indicatif', () => {
  assert.equal(R.lireNumero('+229 01 90 00 00 00', 'BJ'), '0190000000'); assert.equal(R.lireNumero('00237690000000', 'CM'), '690000000');
  assert.equal(R.ecrireNumero('0190000000', 'BJ'), '01 90 00 00 00');
  assert.ok(R.numeroOk('0190000000', 'BJ')); assert.ok(!R.numeroOk('9190000000', 'BJ')); assert.ok(!R.numeroOk('019', 'BJ'));
});
test('envoi normal : toutes les étapes, même si la page était fermée', () => {
  const t = creer(); assert.ok(M.payer(t, 1000)); assert.equal(M.avancer(t, 1500), false);
  M.avancer(t, 4000); assert.equal(t.etat, 'versement'); M.avancer(t, 9e6); assert.equal(t.etat, 'recu');
  assert.deepEqual(t.journal.map(j => j.etat), ['attente', 'controle', 'versement', 'recu']); assert.equal(M.avancer(t, 9e7), false);
});
test('échec puis nouvel essai : même montant et même taux', () => {
  const t = creer('echec'); M.payer(t, 0); M.avancer(t, 9e5); assert.equal(t.etat, 'echec');
  assert.equal(M.reessayer(t, { ...proche, pays: 'CM' }, 1e6), false);
  assert.ok(M.reessayer(t, { ...proche, numero: '0140000000' }, 1e6)); M.avancer(t, 2e6);
  assert.equal(t.etat, 'recu'); assert.equal(t.recu, 77600);
});
test('échec puis remboursement, une seule fois', () => {
  const t = creer('echec'); M.payer(t, 0); M.avancer(t, 9e5); assert.ok(M.rembourser(t, 1e6)); assert.equal(M.rembourser(t, 1e6), false); assert.equal(M.reessayer(t, proche, 1e6), false);
});
test('un transfert reçu ne peut pas être remboursé ni un transfert impayé versé', () => {
  const t = creer(); assert.equal(M.rembourser(t, 0), false); assert.equal(M.avancer(t, 5000), false);
  M.payer(t, 0); M.avancer(t, 9e5); assert.equal(M.rembourser(t, 9e5), false); assert.equal(M.payer(t, 9e5), false);
});
test('retard puis déblocage', () => {
  const t = creer('retard'); M.payer(t, 0); M.avancer(t, 9e5); assert.equal(t.etat, 'retard'); assert.ok(M.debloquer(t, 1e6)); assert.equal(t.etat, 'recu');
});
test('après 15 minutes, le paiement est refusé et rien n’est versé', () => {
  const t = creer(); assert.equal(M.payer(t, 15 * 60e3), false); assert.equal(t.etat, 'annule');
});
test('assistant : une réponse pour chaque état', () => {
  for (const etat of ['attente', 'annule', 'controle', 'versement', 'retard', 'recu', 'echec', 'rembourse', 'conteste', 'perdu'])
    for (const q of [...B.aide.RACCOURCIS, 'quels sont les frais ?', 'zzz']) {
      const r = B.aide.repondre(q, { ...creer(), etat }, 'BJ', B.config);
      if (r !== 'personne') assert.ok(r.texte && !/undefined|NaN/.test(r.texte), etat + q);
    }
  assert.equal(B.aide.repondre('Parler à une personne', null, 'BJ', B.config), 'personne');
  assert.match(B.aide.repondre('Une personne me demande mon code secret', null, 'BJ', B.config).texte, /fraude/);
});
test('carte et Apple Pay payés tout de suite, refus sans débit, Interac en attente', async () => {
  assert.deepEqual(Object.keys(B.moyens), ['carte', 'apple', 'interac']);
  const statut = async (moyen, scenario) => (await B.paiement.demander({ id: 'T', moyen, scenario })).statut;
  assert.equal(await statut('carte', 'normal'), 'paye'); assert.equal(await statut('apple', 'echec'), 'paye');
  assert.equal(await statut('carte', 'refus'), 'refuse'); assert.equal(await statut('interac', 'normal'), 'attente');
});
test('contestation : seulement après réception et par carte, et la perte est comptée', () => {
  const t = creer(); t.moyen = 'carte'; assert.equal(M.contester(t, 0), false);
  M.payer(t, 1); M.avancer(t, 9e5); assert.ok(M.contester(t, 1e6)); assert.equal(M.rembourser(t, 1e6), false);
  let b = B.bilan([t]); assert.equal(b.marge, 0); assert.equal(b.conteste, 200); assert.equal(b.aTraiter.length, 1); assert.equal(b.reussite, 1);
  assert.ok(M.trancher(t, true, 2e6)); assert.equal(t.etat, 'recu');
  M.contester(t, 3e6); assert.ok(M.trancher(t, false, 4e6)); assert.equal(t.etat, 'perdu'); b = B.bilan([t]); assert.equal(b.perdu, 200); assert.equal(b.conteste, 0);
  const i = creer(); M.payer(i, 0); M.avancer(i, 9e5); assert.equal(i.etat, 'recu'); assert.equal(M.contester(i, 1e6), false);
});
test('tableau de bord : les remboursements ne comptent pas dans la marge', () => {
  const ex = B.exemples(1e12), b = B.bilan(ex);
  assert.equal(b.aTraiter.length, 2);
  assert.ok(Math.abs(b.marge - b.envoye * 0.03) < 0.01);
  assert.equal(b.parPays.reduce((s, x) => s + x[1], 0), b.envoye);
  console.log(b.envoye, b.marge, B.reserves(ex).map(r => r.devise + ' ' + r.part.toFixed(2)));
});
