# ByMBS, version démo

Application web pour téléphone, en français. **Tout est simulé : aucun argent ne bouge.**

## L'essayer
Ouvrir `index.html` dans un navigateur. Rien à installer.
Le tableau de bord s'ouvre depuis l'onglet Compte, ou avec `index.html#tableau`.

## Changer une valeur
Les pays, les opérateurs, la marge (3 %), les taux fictifs, les limites et les réserves sont dans `js/config.js`.

## Où est quoi
| Fichier | Rôle |
|---|---|
| `js/config.js` | Réglages |
| `js/regles.js` | Calcul du taux, du montant reçu et de la marge, vérification des numéros |
| `js/moteur.js` | Étapes d'un transfert : payé, contrôlé, versé, retardé, échoué, remboursé |
| `js/partenaires/` | Les quatre emplacements à brancher plus tard |
| `js/aide.js` | Réponses de l'assistant |
| `js/ecrans.js`, `js/tableau.js` | Écrans du client et tableau de bord |
| `js/donnees.js` | Données gardées dans le navigateur |
| `tests/` | Vérifications automatiques, à lancer avec `node --test` |

## Brancher les vrais partenaires
| Fichier | Partenaire | État |
|---|---|---|
| `partenaires/paiement.js` | Interac | Simulé, aucun contrat |
| `partenaires/identite.js` | Vérification d'identité | Simulé, aucun contrat |
| `partenaires/versement.js` | Hub2, pawaPay, Cauridor ou dLocal | Simulé, aucun contrat |
| `partenaires/taux.js` | Taux de change | Taux fictifs |

## Taux de change de la vraie application
Demandé par ByMBS pour la vraie application. La démo garde ses taux fictifs.

**La règle :** le taux est actualisé plusieurs fois par jour avec le taux courant, et le client voit un taux où la marge de 3 % est déjà comprise.

| Monnaie | Taux du marché pour 1 $ canadien | Taux du client |
|---|---|---|
| FCFA (XOF, XAF) | 655,957 ÷ prix de 1 euro en dollars canadiens | taux du marché × 0,97 |
| Franc guinéen (GNF) | taux courant, sans parité fixe | taux du marché × 0,97 |

Le FCFA a une parité fixe avec l'euro (1 € = 655,957 FCFA). Son taux en dollars canadiens bouge donc avec l'euro.
Exemple inventé : si 1 € vaut 1,60 $, le marché est à 409,97 FCFA pour 1 $ et le client voit 397,67 FCFA.

**D'où vient le taux :**
- De préférence, le taux que le partenaire de versement facture vraiment à ByMBS. Sinon, la marge calculée ne serait pas la marge réelle.
- La Banque du Canada ne suffit pas : elle publie un taux moyen [une fois par jour ouvrable, à titre indicatif](https://www.bankofcanada.ca/rates/exchange/background-information-on-foreign-exchange-rates/). Elle peut servir à repérer un taux anormal.

**À construire sur le serveur ByMBS :**
- Lire le taux plusieurs fois par jour et garder l'historique : valeur, source, heure.
- Bloquer le taux du client pendant une courte durée (15 minutes dans la démo), puis en proposer un nouveau.
- Arrêter les nouveaux devis si le taux est trop ancien ou anormal, et prévenir l'équipe. Ne jamais utiliser un vieux taux sans le dire.
- Garder avec chaque transfert le taux du marché, la marge et le taux du client.

**À décider :** le partenaire, le nombre d'actualisations par jour, l'âge maximal d'un taux, l'écart jugé anormal, et la règle pour les soirs, fins de semaine et jours fériés, quand le marché est fermé.

## Ce qui manque avant le vrai argent
- **Un serveur ByMBS.** Il garde les comptes, calcule les taux et parle aux partenaires. Le téléphone ne doit jamais décider qu'un paiement est reçu, ni contenir de clé secrète.
- **Une vraie connexion** (code par courriel ou SMS) et un tableau de bord protégé, séparé de l'application.
- **Les contrôles** : fraude, sanctions, plafonds par jour et par mois, conservation des preuves.
- **Une revue de sécurité** par un spécialiste et l'accord des partenaires autorisés.
