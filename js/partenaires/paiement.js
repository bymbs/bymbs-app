// EMPLACEMENT 1 : ENCAISSEMENT AU CANADA (Interac)
// Aujourd'hui : simulé. Plus tard : garder ces fonctions et leurs réponses,
// et remplacer leur contenu par un appel au serveur ByMBS.
// Le serveur parle au partenaire. Aucune clé secrète ne doit se trouver ici.
BYMBS.paiement = {
  nom: 'Interac (simulé)',
  // Envoie une demande de paiement au client. Réponse : { reference }
  async demander(transfert) { return { reference: 'DEMO-PAI-' + transfert.id }; },
  // Rend l'argent au client. Réponse : { reference }
  async rembourser(transfert) { return { reference: 'DEMO-REM-' + transfert.id }; }
};
