# Contrat : API de facturation entre la page du SIL et le serveur

Routes ajoutées au serveur PowerShell du SIL, sur le même port que l'existant (8080). Toutes
demandent une session ouverte ; le rôle exigé est indiqué. Réponses en JSON ; erreurs avec
`{ "erreur": "code", "message": "texte en français" }`.

| Méthode et route | Rôle | Effet |
|------------------|------|-------|
| `POST /api/factures` | accueil, administrateur | Émet la facture d'un dossier : `{ dossierId, payeur }` → facture complète avec son numéro |
| `GET /api/factures?du=&au=&payeur=&etat=&patient=` | accueil (lecture), administrateur, biologiste, qualité | Liste filtrée (FR-022) |
| `GET /api/factures/{numero}` | idem | Facture, avoirs liés, envois et réponses DGI, auteurs (US5) |
| `GET /api/factures/{numero}/pdf` | idem | Version imprimable (FR-007) |
| `POST /api/avoirs` | administrateur, biologiste responsable | Émet un avoir : `{ facture, type, lignes, motif }` → avoir avec son numéro (FR-009) |
| `GET /api/export?mois=AAAA-MM` | administrateur, qualité | Archive du mois : factures, avoirs, états DGI (SC-006) |
| `GET /api/dgi/etat` | administrateur | File d'attente, rejets à traiter, alertes (certificat, délai) |
| `POST /api/dgi/renvoyer/{numero}` | administrateur | Relance l'envoi d'un document en attente ou corrigé |
| `GET /api/dgi/parametres` | administrateur | Paramètres réglementaires, sans aucun secret |
| `PUT /api/dgi/parametres` | administrateur | Modifie les paramètres (FR-017, FR-018), tracé au journal |
| `POST /api/dgi/acces` | administrateur | Installe un identifiant ou un certificat ; la réponse ne contient jamais le secret (FR-019) |

## Refus attendus

- Toute requête `PUT`, `PATCH` ou `DELETE` sur une facture ou un avoir répond `409`
  `facture_emise_non_modifiable`, avec la suggestion d'émettre un avoir ; la tentative est inscrite
  au journal (FR-002).
- Un rôle non autorisé reçoit `403` `role_insuffisant` et le nom du rôle requis (US2, scénario 3).
- Un avoir qui dépasse les lignes restantes de la facture reçoit `422` `avoir_superieur_facture`.
- En mode test, toute demande d'envoi à la DGI reçoit `409` `mode_test_non_transmis` (FR-023).

## Garanties

- Deux `POST /api/factures` simultanés reçoivent deux numéros consécutifs distincts (FR-001).
- Une facture n'existe qu'une fois écrite au journal ; une erreur avant l'écriture ne consomme pas
  de numéro.
