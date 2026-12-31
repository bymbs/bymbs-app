// Transferts inventés pour que le tableau de bord ne soit pas vide. Ils ne sont jamais enregistrés.
{
const B = BYMBS, R = B.regles, H = 3600e3;
// [heures avant maintenant, client, pays, opérateur, titulaire, montant, état]
const LISTE = [
  [0.4, 'Awa S.', 'CM', 'Orange Money', 'ESTELLE N.', 280, 'retard'], [1.2, 'Didier K.', 'BJ', 'MTN', 'ROSINE H.', 150, 'recu'],
  [2.1, 'Nadège M.', 'CM', 'MTN', 'BLAISE T.', 300, 'recu'], [3.4, 'Ibrahima B.', 'GN', 'Orange Money', 'FATOU D.', 200, 'recu'],
  [5, 'Clarisse A.', 'CI', 'Wave', 'YVES O.', 120, 'echec'], [7.5, 'Patrick N.', 'CM', 'Orange Money', 'GRÂCE M.', 250, 'recu'],
  [22, 'Mamadou D.', 'SN', 'Wave', 'AMINATA K.', 100, 'recu'], [26, 'Awa S.', 'BJ', 'Moov', 'KOFFI A.', 200, 'recu'],
  [31, 'Serge T.', 'CM', 'MTN', 'BLAISE T.', 180, 'recu'], [47, 'Clarisse A.', 'CI', 'Orange Money', 'YVES O.', 90, 'rembourse'],
  [52, 'Didier K.', 'BJ', 'MTN', 'ROSINE H.', 300, 'recu'], [70, 'Ibrahima B.', 'GN', 'Areeba', 'FATOU D.', 150, 'recu'],
  [76, 'Afi L.', 'TG', 'Mixx', 'KOFFI A.', 80, 'recu'], [95, 'Nadège M.', 'CM', 'Orange Money', 'ESTELLE N.', 200, 'recu'],
  [101, 'Mamadou D.', 'SN', 'Orange Money', 'AMINATA K.', 250, 'recu'], [122, 'Patrick N.', 'CG', 'MTN', 'GRÂCE M.', 140, 'recu'],
  [130, 'Serge T.', 'BJ', 'Celtiis', 'ROSINE H.', 220, 'recu'], [150, 'Afi L.', 'TG', 'Moov', 'KOFFI A.', 60, 'recu']
];
const CHEMIN = { recu: ['controle', 'versement', 'recu'], retard: ['controle', 'versement', 'retard'], echec: ['controle', 'versement', 'echec'], rembourse: ['controle', 'versement', 'echec', 'rembourse'] };
B.exemples = maintenant => LISTE.map(([h, client, pays, op, titulaire, montant, etat], i) => {
  const a = maintenant - h * H, moyen = Object.keys(B.moyens)[i % 4], d = R.devis(montant, pays, B.config, a, moyen);
  return { ...d, frais: B.config.frais[moyen], id: 'EX' + String(LISTE.length - i).padStart(3, '0'), client, op, titulaire, etat, exemple: true, paye: a,
    numero: (B.pays[pays].debut || '').padEnd(R.longueur(pays), '0'),
    journal: [{ etat: 'attente', a: a - 40e3 }, ...CHEMIN[etat].map((e, k) => ({ etat: e, a: a + k * 20e3 }))] };
});

// Chiffres du tableau de bord, à partir d'une liste de transferts.
B.bilan = liste => {
  const payes = liste.filter(t => t.paye), actifs = payes.filter(t => !['rembourse', 'echec', 'conteste', 'perdu'].includes(t.etat));
  const verse = t => ['recu', 'conteste', 'perdu'].includes(t.etat);
  const termines = payes.filter(t => verse(t) || t.etat === 'echec' || t.etat === 'rembourse'), somme = (l, f) => l.reduce((s, t) => s + f(t), 0);
  const parPays = {};
  actifs.forEach(t => { parPays[t.pays] = (parPays[t.pays] || 0) + t.montant; });
  return { envoye: somme(actifs, t => t.montant), marge: somme(actifs, t => R.margeEnDollars(t)), revenu: somme(actifs, t => R.revenu(t)), nombre: actifs.length,
    reussite: termines.length ? termines.filter(verse).length / termines.length : null,
    aTraiter: payes.filter(t => ['retard', 'echec', 'conteste'].includes(t.etat)),
    conteste: somme(payes.filter(t => t.etat === 'conteste'), t => R.total(t)), perdu: somme(payes.filter(t => t.etat === 'perdu'), t => R.total(t)),
    parPays: Object.entries(parPays).sort((a, b) => b[1] - a[1]) };
};
// Ce qui reste dans chaque réserve après les versements partis.
B.reserves = liste => Object.entries(B.config.reserves).map(([devise, depart]) => {
  const sorti = liste.filter(t => t.devise === devise && ['versement', 'retard', 'recu', 'conteste', 'perdu'].includes(t.etat)).reduce((s, t) => s + t.recu, 0);
  const reste = Math.max(0, depart - sorti);
  return { devise, depart, reste, part: reste / depart, alerte: reste / depart < B.config.alerteReserve };
});
}
