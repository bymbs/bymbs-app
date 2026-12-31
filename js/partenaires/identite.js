// EMPLACEMENT 2 : VÉRIFICATION D'IDENTITÉ
// Aujourd'hui : simulée. Aucune photo n'est prise ni demandée.
// Plus tard : ouvrir ici le parcours sécurisé du fournisseur choisi.
BYMBS.identite = {
  nom: 'Vérification simulée',
  // Réponse : { statut: 'verifiee' | 'refusee' | 'a-revoir' }
  async verifier() { await new Promise(r => setTimeout(r, 1200)); return { statut: 'verifiee' }; }
};
