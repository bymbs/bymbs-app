// EMPLACEMENT 1 : ENCAISSEMENT AU CANADA (Virement Interac, débit Interac avec Apple Pay, Visa Débit, carte de crédit)
// Aujourd'hui : simulé. Plus tard : garder ces fonctions et leurs réponses,
// et remplacer leur contenu par un appel au serveur ByMBS.
// Le serveur parle au partenaire. Aucune clé secrète ne doit se trouver ici.
// Le numéro de carte se saisit chez le prestataire de paiement : ByMBS ne le voit pas et ne le garde pas.
BYMBS.paiement = {
  nom: 'Interac, Apple Pay, Visa Débit et carte de crédit (simulés)',
  // Réponse : { statut, reference } avec statut =
  // 'paye' (Apple Pay, Visa Débit, carte de crédit), 'refuse' (rien n'est débité) ou 'attente' (demande Interac à accepter)
  async demander(transfert) {
    if (transfert.moyen === 'interac') return { statut: 'attente', reference: 'DEMO-PAI-' + transfert.id };
    if (transfert.scenario === 'refus') return { statut: 'refuse' };
    return { statut: 'paye', reference: 'DEMO-PAI-' + transfert.id };
  },
  // Rend l'argent au client, par le même moyen. Réponse : { reference }
  async rembourser(transfert) { return { reference: 'DEMO-REM-' + transfert.id }; }
};
