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
| `js/moteur.js` | Étapes d'un transfert : payé, contrôlé, versé, retardé, échoué, remboursé, contesté |
| `js/partenaires/` | Les quatre emplacements à brancher plus tard |
| `js/aide.js` | Réponses de l'assistant |
| `js/ecrans.js`, `js/tableau.js` | Écrans du client et tableau de bord |
| `js/donnees.js` | Données gardées dans le navigateur |
| `tests/` | Vérifications automatiques, à lancer avec `node --test` |

## Brancher les vrais partenaires
| Fichier | Partenaire | État |
|---|---|---|
| `partenaires/paiement.js` | Carte bancaire, Apple Pay et Interac | Simulé, aucun contrat |
| `partenaires/identite.js` | Vérification d'identité | Simulé, aucun contrat |
| `partenaires/versement.js` | Hub2, pawaPay, Cauridor ou dLocal | Simulé, aucun contrat |
| `partenaires/taux.js` | Taux de change | Taux fictifs |

## Paiement dans la vraie application
Demandé par ByMBS : la carte bancaire et Apple Pay sont proposés directement. Virement Interac reste le second choix.

**Ne jamais toucher aux numéros de carte.** La saisie se fait dans la page ou le module du prestataire de paiement. ByMBS ne voit pas le numéro, ne l'enregistre pas et ne le reçoit jamais par message.

**Le coût peut dépasser la marge.** Exemple avec le [tarif public de Stripe au Canada](https://stripe.com/en-ca/pricing), 2,9 % + 0,30 $ par carte canadienne, relevé en décembre 2026 : un envoi de 200 $ coûte 6,10 $ de frais, alors que la marge de 3 % rapporte 6,00 $. Il faut encore payer le versement. À décider avant l'ouverture : une marge plus haute par carte, des frais affichés, ou un tarif négocié.

**À vérifier avec le prestataire :**
- Il accepte le transfert d'argent. Stripe, par exemple, le classe parmi les [activités restreintes](https://stripe.com/en-gb-ca/legal/restricted-businesses) qui demandent son accord.
- Il prend en charge Apple Pay, à quel tarif, et selon quelles conditions d'Apple pour un site ou une application.
- Le coût d'une contestation et les délais de remboursement.

**Avance de fonds.** Au Canada, une banque peut traiter un envoi payé par carte de crédit comme une [opération assimilée à une avance de fonds](https://www.canada.ca/en/financial-consumer-agency/services/credit-cards/credit-card-work.html), avec des frais et des intérêts dès le premier jour. Prévenir le client avant qu'il paie.

**Paiement refusé.** Rien n'est débité, rien n'est versé, et le client choisit un autre moyen.

**Contestation.** Le client peut demander à sa banque de reprendre un paiement par carte alors que son proche a déjà reçu l'argent. ByMBS peut alors perdre le montant entier. Prévoir la vérification d'identité, l'authentification par la banque (3-D Secure), des plafonds pour les nouveaux clients et la conservation des preuves.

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
