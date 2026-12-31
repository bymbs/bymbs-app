// EMPLACEMENT 3 : VERSEMENT MOBILE MONEY EN AFRIQUE
// Aujourd'hui : simulé. Partenaires envisagés, aucun signé : Hub2, pawaPay, Cauridor, dLocal.
// Plus tard : garder ces fonctions et appeler le serveur ByMBS à la place.
{
const NOMS = ['AMINATA K.', 'KOFFI A.', 'GRÂCE M.', 'BLAISE T.', 'FATOU D.', 'SERGE N.', 'MARIAM B.', 'YVES O.'];
// Durée fictive de chaque étape, en millisecondes.
const DUREES = { controle: 3000, versement: 4000, arrivee: 5000 };

BYMBS.versement = {
  nom: 'Partenaire mobile money (simulé)',
  // Nom du titulaire du compte. Ici, un nom inventé, toujours le même pour un numéro.
  async titulaire({ numero }) {
    const n = [...numero].reduce((a, c) => a * 7 + Number(c), 0);
    return { nom: NOMS[n % NOMS.length] };
  },
  // Étapes franchies depuis le paiement (ou depuis un nouvel essai).
  // Réponse : { etat, a } avec etat = 'controle' | 'versement' | 'recu' | 'retard' | 'echec'
  avancement(t, maintenant) {
    const debut = t.depart, v = debut + DUREES.controle, f = v + DUREES.versement, r = f + DUREES.arrivee;
    const etapes = [{ etat: 'controle', a: debut }, { etat: 'versement', a: v }];
    if (t.scenario === 'echec') etapes.push({ etat: 'echec', a: r });
    else if (t.scenario === 'retard') etapes.push({ etat: 'retard', a: r });
    else etapes.push({ etat: 'recu', a: r });
    return etapes.filter(e => e.a <= maintenant);
  }
};
}
