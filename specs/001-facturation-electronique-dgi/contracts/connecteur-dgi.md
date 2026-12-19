# Contrat : connecteur DGI

Interface interne du serveur entre la file d'envoi et la plateforme de la DGI. Elle permet de
remplacer le connecteur « Simulation » par le connecteur « Plateforme DGI » sans toucher au reste
du module (research.md, R1).

## Opération

`Envoyer(document)` reçoit le document UBL d'une facture ou d'un avoir, avec son numéro, et rend :

| Champ | Valeurs |
|-------|---------|
| resultat | `accepte`, `rejete`, `indisponible` |
| identifiantValidation | Si `accepte` |
| qr | Contenu du code QR, si la DGI en fournit un |
| motif | Si `rejete` : code et texte renvoyés par la DGI |
| reessayerApres | Si `indisponible` : délai conseillé avant le nouvel essai |

## Règles

- La file d'envoi traite les documents dans l'ordre d'émission ; un document `indisponible` est
  renvoyé automatiquement, et une alerte part au-delà du délai paramétré (FR-015).
- Chaque appel et chaque réponse sont inscrits au journal (FR-021).
- Les secrets d'accès sont lus au moment de l'appel depuis le magasin protégé (FR-019) ; ils ne
  passent jamais par la page du SIL.
- En mode test, la file refuse tout document (FR-023).

## Connecteur « Simulation »

Réglable par les tests : accepter tout, rejeter avec un motif donné, rester indisponible pendant
une durée donnée, ou alterner. Il fournit un identifiant de validation et un code QR fictifs,
marqués « SIMULATION ».

## Connecteur « Plateforme DGI »

À écrire quand la DGI publiera le cahier des charges : authentification, adresse, format des
réponses. Il ne sera activé qu'après les tests ou l'homologation officiels (constitution,
principe VI).
