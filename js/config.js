// Réglages de ByMBS : pays, opérateurs, taux et limites.
// C'est le premier fichier à ouvrir pour changer une valeur.
var BYMBS = globalThis.BYMBS = globalThis.BYMBS || {};

BYMBS.config = {
  // true = tout est simulé, aucun argent ne bouge.
  demo: true,
  // La grille de prix, par moyen de paiement.
  // marges : en %, comprises dans le taux montré au client. Le taux change donc selon le moyen choisi.
  marges: { interac: 2, apple: 2, visa: 3, carte: 4.5 },
  // Frais fixes en $, ajoutés au montant envoyé et affichés avant le paiement.
  frais: { interac: 0.99, apple: 1.3, visa: 1.3, carte: 1.3 },
  // Taux du marché FICTIFS, pour 1 $ canadien.
  marche: { XOF: 400, XAF: 400, GNF: 6200 },
  montantMin: 10,
  montantMax: 300,
  dureeDevis: 15 * 60 * 1000,  // le taux reste bloqué 15 minutes
  // Réserves FICTIVES déposées chez le partenaire de versement, par monnaie.
  reserves: { XOF: 1500000, XAF: 1000000, GNF: 12000000 },
  alerteReserve: 0.5           // alerte quand il reste moins de 50 %
};

// Moyens de paiement, dans l'ordre où ils sont proposés. Le premier est choisi d'avance.
// rendu = où va l'argent en cas de remboursement. contestable = le client peut contester auprès de sa banque.
BYMBS.moyens = {
  interac: { nom: 'Virement Interac', note: 'Depuis votre banque canadienne', par: 'par Virement Interac', rendu: 'Par Interac', contestable: false },
  apple: { nom: 'Débit Interac avec Apple Pay', note: 'Votre carte de débit, sur un appareil Apple', par: 'avec Apple Pay', rendu: 'Sur la carte de débit utilisée avec Apple Pay', contestable: true },
  visa: { nom: 'Visa Débit', note: 'Votre carte de débit', par: 'par Visa Débit', rendu: 'Sur la carte Visa Débit utilisée', contestable: true },
  carte: { nom: 'Carte de crédit', note: 'Le moyen le plus cher', par: 'par carte de crédit', rendu: 'Sur la carte de crédit utilisée', contestable: true }
};
// Les transferts enregistrés avant l'arrivée de la carte étaient tous payés par Interac.
BYMBS.moyenDe = t => BYMBS.moyens[t.moyen] || BYMBS.moyens.interac;

BYMBS.monnaies = {
  XOF: { nom: 'FCFA', long: 'Franc CFA, Afrique de l’Ouest' },
  XAF: { nom: 'FCFA', long: 'Franc CFA, Afrique centrale' },
  GNF: { nom: 'GNF', long: 'Franc guinéen' }
};

// groupes = façon d'écrire le numéro. ouvert = disponible au lancement.
// Liste et opérateurs à confirmer par écrit avec les partenaires de versement.
BYMBS.pays = {
  BJ: { nom: 'Bénin', a: 'au Bénin', ind: '+229', groupes: [2, 2, 2, 2, 2], debut: '01', ops: ['MTN', 'Moov', 'Celtiis'], devise: 'XOF', region: 'ouest', ouvert: true },
  CI: { nom: 'Côte d’Ivoire', a: 'en Côte d’Ivoire', ind: '+225', groupes: [2, 2, 2, 2, 2], ops: ['Wave', 'Orange Money', 'MTN', 'Moov'], devise: 'XOF', region: 'ouest', ouvert: true },
  GN: { nom: 'Guinée', a: 'en Guinée', ind: '+224', groupes: [3, 2, 2, 2], ops: ['Orange Money', 'Areeba'], devise: 'GNF', region: 'ouest', ouvert: true },
  SN: { nom: 'Sénégal', a: 'au Sénégal', ind: '+221', groupes: [2, 3, 2, 2], ops: ['Wave', 'Orange Money', 'Mixx'], devise: 'XOF', region: 'ouest', ouvert: true },
  TG: { nom: 'Togo', a: 'au Togo', ind: '+228', groupes: [2, 2, 2, 2], ops: ['Mixx', 'Moov'], devise: 'XOF', region: 'ouest', ouvert: true },
  BF: { nom: 'Burkina Faso', region: 'ouest' },
  GW: { nom: 'Guinée-Bissau', region: 'ouest' },
  ML: { nom: 'Mali', region: 'ouest' },
  NE: { nom: 'Niger', region: 'ouest' },
  CM: { nom: 'Cameroun', a: 'au Cameroun', ind: '+237', groupes: [1, 2, 2, 2, 2], ops: ['MTN', 'Orange Money'], devise: 'XAF', region: 'centre', ouvert: true },
  CG: { nom: 'Congo-Brazzaville', a: 'au Congo-Brazzaville', ind: '+242', groupes: [2, 3, 4], ops: ['MTN', 'Airtel Money'], devise: 'XAF', region: 'centre', ouvert: true },
  CF: { nom: 'Centrafrique', region: 'centre' },
  GA: { nom: 'Gabon', region: 'centre' },
  GQ: { nom: 'Guinée équatoriale', region: 'centre' },
  TD: { nom: 'Tchad', region: 'centre' }
};

BYMBS.provinces = ['Alberta', 'Colombie-Britannique', 'Île-du-Prince-Édouard', 'Manitoba', 'Nouveau-Brunswick', 'Nouvelle-Écosse', 'Nunavut', 'Ontario', 'Québec', 'Saskatchewan', 'Terre-Neuve-et-Labrador', 'Territoires du Nord-Ouest', 'Yukon'];
