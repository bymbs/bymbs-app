// Règles de calcul : aucun affichage ici, ce qui permet de les tester seules.
{
const B = BYMBS, C = B.config;
const NB = '\u00a0';
const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);

B.regles = {
  tauxClient(marche, marge) { return Math.round(marche * (100 - marge)) / 100; },

  // Le devis fige le taux. Tout le reste de l'application lit le devis.
  devis(montant, pays, reglages, maintenant, moyen = 'interac') {
    const devise = B.pays[pays].devise, marche = reglages.marche[devise];
    const taux = this.tauxClient(marche, reglages.marges[moyen]);
    return { montant, pays, moyen, devise, marche, taux, recu: Math.floor(montant * taux + 1e-6),
      expire: maintenant + C.dureeDevis };
  },

  // Autre moyen de paiement : la marge change, mais le taux du marché et l'heure limite restent bloqués.
  changerMoyen(d, moyen, reglages) {
    return { ...this.devis(d.montant, d.pays, { marges: reglages.marges, marche: { [d.devise]: d.marche } }, 0, moyen), expire: d.expire };
  },

  // Ce que la marge rapporte sur l'envoi, en $, sans les frais fixes et avant les coûts.
  margeEnDollars(t) { return t.montant - t.recu / t.marche; },
  // Total payé par le client. Les transferts d'avant la nouvelle grille n'ont pas de frais.
  total(t) { return Math.round((t.montant + (t.frais || 0)) * 100) / 100; },
  revenu(t) { return this.margeEnDollars(t) + (t.frais || 0); },

  lireMontant(texte) {
    const t = String(texte).replace(/\s/g, '').replace(',', '.');
    return /^\d+(\.\d{0,2})?$/.test(t) ? Number(t) : NaN;
  },
  erreurMontant(m) {
    if (!(m >= 0)) return 'Entrez un montant, par exemple 200 ou 49,50.';
    if (m < C.montantMin) return `Le minimum est de ${C.montantMin}${NB}$.`;
    if (m > C.montantMax) return `Pour commencer, la limite est de ${C.montantMax}${NB}$ par envoi.`;
    return '';
  },

  longueur(pays) { return B.pays[pays].groupes.reduce((a, b) => a + b, 0); },
  // Garde les chiffres et accepte un numéro collé avec son indicatif (+229 ou 00229).
  lireNumero(texte, pays) {
    const p = B.pays[pays], ind = p.ind.slice(1), n = this.longueur(pays);
    let d = String(texte).replace(/\D/g, '');
    if (/^\s*(\+|00)/.test(texte) || d.length > n) d = d.replace(new RegExp('^(00)?' + ind), '');
    return d.slice(0, n);
  },
  erreurNumero(d, pays) {
    const p = B.pays[pays];
    if (p.debut && d.length >= p.debut.length && !d.startsWith(p.debut)) return `Un numéro ${p.a} commence par ${p.debut}.`;
    return '';
  },
  numeroOk(d, pays) { return d.length === this.longueur(pays) && !this.erreurNumero(d, pays); },
  ecrireNumero(d, pays) {
    let k = 0;
    return B.pays[pays].groupes.map(l => { const x = d.slice(k, k + l); k += l; return x; }).filter(Boolean).join(' ');
  },

  argent(n, devise) { return milliers(Math.round(n)) + NB + B.monnaies[devise].nom; },
  dollars(n) { const [a, b] = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '−' : '') + milliers(a) + ',' + b + NB + '$'; },
  ecrireTaux(taux, devise) {
    const [a, b] = String(taux).split('.');
    return `1${NB}$ = ${milliers(a)}${b ? ',' + b.padEnd(2, '0') : ''}${NB}${B.monnaies[devise].nom}`;
  }
};
}
