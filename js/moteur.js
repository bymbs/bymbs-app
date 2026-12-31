// Vie d'un transfert, du paiement jusqu'à l'argent reçu.
// attente > controle > versement > recu
// versement > retard > recu      versement > echec > rembourse (ou nouvel essai)
// attente > annule
// recu > conteste > recu (contestation gagnée) ou perdu (la banque a rendu l'argent au client)
{
const B = BYMBS;
const noter = (t, etat, a, note) => { t.etat = etat; t.journal.push({ etat, a, ...(note && { note }) }); };

B.moteur = {
  EN_COURS: ['controle', 'versement', 'retard'],
  creer({ id, devis, proche, courriel, scenario }, maintenant) {
    const moyen = devis.moyen, t = { id, montant: devis.montant, frais: B.config.frais[moyen], pays: devis.pays, devise: devis.devise, marche: devis.marche, taux: devis.taux,
      recu: devis.recu, expire: devis.expire, op: proche.op, numero: proche.numero, titulaire: proche.titulaire, courriel, scenario, moyen, journal: [] };
    noter(t, 'attente', maintenant);
    return t;
  },
  payer(t, maintenant) {
    if (t.etat !== 'attente') return false;
    if (maintenant >= t.expire) { this.annuler(t, maintenant, 'Le délai de 15 minutes est dépassé.'); return false; }
    t.depart = maintenant; t.paye = maintenant;
    noter(t, 'controle', maintenant);
    return true;
  },
  annuler(t, maintenant, note) {
    if (t.etat !== 'attente') return false;
    noter(t, 'annule', maintenant, note); return true;
  },
  // À appeler régulièrement : reporte ce que dit le partenaire. Rend true si quelque chose a changé.
  avancer(t, maintenant) {
    if (t.etat === 'attente') return maintenant >= t.expire && this.annuler(t, maintenant, 'Le délai de 15 minutes est dépassé.');
    if (t.etat !== 'controle' && t.etat !== 'versement') return false;
    const vus = B.versement.avancement(t, maintenant), rang = vus.findIndex(e => e.etat === t.etat);
    const neufs = vus.slice(rang + 1);
    neufs.forEach(e => noter(t, e.etat, e.a));
    return neufs.length > 0;
  },
  debloquer(t, maintenant) {
    if (t.etat !== 'retard') return false;
    noter(t, 'recu', maintenant); return true;
  },
  echouer(t, maintenant) {
    if (t.etat !== 'retard') return false;
    noter(t, 'echec', maintenant); return true;
  },
  // Nouvel essai vers un autre numéro du même pays : même montant, même taux, sans repayer.
  reessayer(t, proche, maintenant) {
    if (t.etat !== 'echec' || proche.pays !== t.pays) return false;
    Object.assign(t, { op: proche.op, numero: proche.numero, titulaire: proche.titulaire, depart: maintenant, scenario: 'normal' });
    noter(t, 'controle', maintenant, 'Nouvel essai vers un autre numéro'); return true;
  },
  rembourser(t, maintenant) {
    if (t.etat !== 'echec' && t.etat !== 'retard') return false;
    noter(t, 'rembourse', maintenant); return true;
  },
  // Contestation : le client demande à sa banque de reprendre un paiement par carte, alors que le proche a déjà reçu l'argent.
  contester(t, maintenant) {
    if (t.etat !== 'recu' || !B.moyenDe(t).contestable) return false;
    noter(t, 'conteste', maintenant); return true;
  },
  trancher(t, gagnee, maintenant) {
    if (t.etat !== 'conteste') return false;
    noter(t, gagnee ? 'recu' : 'perdu', maintenant, gagnee ? 'Contestation gagnée' : 'La banque a rendu l’argent au client.'); return true;
  }
};
}
