# Quickstart : valider la facturation électronique DGI

Scénarios qui prouvent que le module fonctionne de bout en bout. Les détails sont dans
[data-model.md](./data-model.md) et [contracts/](./contracts/).

## Prérequis

- Code du SIL dans le dépôt privé (research.md, R8), avec ce module.
- Poste de développement : PowerShell 7 avec Pester 5, Python 3 avec Playwright, Chrome.
- Données fictives de `tests/donnees-fictives/` uniquement, jamais de vrais patients.
- Paramètres de test : identifiants du laboratoire fictifs, connecteur DGI « Simulation ».

## Scénarios

1. **Numérotation sans trou (FR-001)** : lancer les tests serveur de numérotation ; 50 émissions
   simultanées depuis 5 sessions donnent 50 numéros consécutifs, de 27-000001 à 27-000050, sans
   doublon.
2. **Changement d'année** : avec une date d'émission au 31 décembre 2027 puis au 1er janvier 2028,
   les numéros passent de 27-… à 28-000001.
3. **Facture conforme (FR-003, FR-005, FR-024)** : émettre depuis l'écran du dossier une facture
   CNSS de 5 analyses ; la facture affiche les coefficients B, un B à 1,10, la mention
   d'exonération de TVA, et aucun numéro de CIN.
4. **Inaltérabilité (FR-002)** : tenter de modifier puis de supprimer la facture par l'API ; les
   deux demandes reçoivent `409`, et le journal contient les deux tentatives.
5. **Journal chaîné (R3)** : modifier à la main une ligne d'une copie du journal ; la vérification
   au démarrage signale la rupture et l'endroit.
6. **Avoir (FR-009, FR-010)** : émettre un avoir partiel avec motif ; il reçoit AV27-000001, il est
   lié à la facture, et un compte « accueil » est refusé avec `403`.
7. **UBL (FR-011, FR-012)** : produire les documents des scénarios 3 et 6 ; ils sont valides au
   regard des schémas UBL 2.1 et chaque ligne contient le code NABM et le coefficient B, sans libellé.
8. **Transmission (FR-013 à FR-017)** : transmission inactive → aucun envoi ; activer pour les
   organismes ; régler la simulation sur « accepte » → état « validée » avec identifiant ;
   « rejete » → motif affiché ; « indisponible » 30 minutes → file d'attente puis envoi automatique
   et alerte après le délai.
9. **Secrets (FR-019, FR-020)** : installer un certificat de test qui expire dans 20 jours ; aucun
   écran ni aucune réponse de l'API ne montre le secret, et l'alerte d'expiration apparaît.
10. **Mode test (FR-023)** : en mode test, le numéro est TEST-27-000001 et l'envoi est refusé.
11. **Export (SC-006)** : exporter un mois de 5 000 factures fictives en moins de 5 minutes.
12. **Sur le PC du laboratoire** : installer la version sur une copie du serveur, refaire les
    scénarios 1, 3, 4 et 6, et vérifier qu'aucune adresse IP ni règle réseau n'a changé.

## Résultat attendu

Tous les scénarios réussissent, sans erreur dans la console du navigateur ni dans le journal du
serveur, avant toute mise en service au laboratoire.
