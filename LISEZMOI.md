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

## Ce qui manque avant le vrai argent
- **Un serveur ByMBS.** Il garde les comptes, calcule les taux et parle aux partenaires. Le téléphone ne doit jamais décider qu'un paiement est reçu, ni contenir de clé secrète.
- **Une vraie connexion** (code par courriel ou SMS) et un tableau de bord protégé, séparé de l'application.
- **Les contrôles** : fraude, sanctions, plafonds par jour et par mois, conservation des preuves.
- **Une revue de sécurité** par un spécialiste et l'accord des partenaires autorisés.
