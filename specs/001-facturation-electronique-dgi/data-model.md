# Data Model : Facturation électronique DGI

Entités issues de la spécification. Les noms de champs sont indicatifs ; les règles de validation
renvoient aux exigences (FR-xxx).

## Facture

| Champ | Description | Règles |
|-------|-------------|--------|
| numero | Numéro unique | Format `AA-NNNNNN` (27-000001) ; attribué par le serveur ; série annuelle continue (FR-001) |
| dateEmission | Date et heure d'émission, heure du Maroc | Fixée par le serveur ; détermine l'année du numéro |
| dossierId | Dossier patient facturé | Une facture par dossier et par payeur (FR-008) |
| client | Patient payant ou organisme payeur | Voir Client ; jamais de CIN (FR-005) |
| lignes | Liste de Ligne de facture | Au moins une ligne ; total > 0 |
| total | Somme des montants des lignes, en dirhams | Calculé, arrondi au centime |
| mentionTva | « Exonération de TVA, article 91 (VI-1°) du Code général des impôts » | Obligatoire (FR-024) |
| etatDgi | État de transmission | Voir les transitions ; « émise » à la création |
| validationDgi | Identifiant de validation, date, code QR éventuel | Rempli à la validation (FR-013) |
| mode | `production` ou `test` | En test : numéro `TEST-AA-NNNNNN`, jamais transmis (FR-023) |
| auteur | Compte qui a émis | Rôle accueil ou administrateur (FR-010) |

Une facture émise ne change plus : aucune route ne permet de la modifier ni de la supprimer
(FR-002). Seuls `etatDgi` et `validationDgi` évoluent, par des événements ajoutés au journal.

## Ligne de facture

| Champ | Description | Règles |
|-------|-------------|--------|
| codeNabm | Code de l'analyse dans la NABM | Obligatoire |
| libelle | Nom de l'analyse | Obligatoire, aussi dans les données DGI (FR-012) |
| coefficientB | Nombre de B de l'analyse | Entier ou décimal > 0 |
| valeurB | Valeur du B appliquée | Selon la catégorie du payeur et la date d'émission (FR-003, FR-004) |
| montant | coefficientB × valeurB | Arrondi au centime |

## Avoir

| Champ | Description | Règles |
|-------|-------------|--------|
| numero | Numéro unique | Format `AVAA-NNNNNN` (AV27-000001), série annuelle continue (FR-009) |
| factureOrigine | Numéro de la facture corrigée | Obligatoire ; facture existante |
| type | `total` ou `partiel` | Un avoir partiel reprend une partie des lignes |
| lignes | Lignes annulées | Ne dépassent pas les lignes restantes de la facture d'origine |
| motif | Raison de la correction | Obligatoire, texte libre |
| auteur | Compte qui a émis | Rôle administrateur ou biologiste responsable (FR-010) |
| etatDgi, validationDgi | Comme pour la facture | Mêmes transitions |

## Client

- **Patient payant** : nom et prénom, adresse si connue ; aucun numéro de CIN.
- **Organisme payeur** : raison sociale, catégorie (CNSS, CNOPS, CMIM, mutuelle, assurance), ICE.

## Grille de la valeur du B

| Champ | Description | Règles |
|-------|-------------|--------|
| categorie | CNSS, CNOPS, CMIM, patient payant, assurance | Une valeur en vigueur par catégorie et par date |
| valeur | 1,10 ; 1,34 ; 1,80 aujourd'hui | Modifiable par un administrateur |
| dateEffet | Date à partir de laquelle la valeur s'applique | Ne modifie jamais une facture déjà émise (FR-004) |

## Paramètres DGI

Transmission active ou non par catégorie (patients, organismes) et date d'effet (FR-017) ; version
du format ; adresse de la plateforme ; délai d'alerte de la file d'attente ; règle « remise
seulement après validation » (research.md, R6) ; identifiants du laboratoire (ICE, identifiant
fiscal, autres identifiants exigés).

## Accès DGI

Référence au secret (jamais le secret lui-même), type (identifiant, certificat), date d'expiration,
date d'installation, auteur. Secrets conservés par DPAPI ou dans le magasin de certificats
(FR-019) ; alerte 30 jours avant expiration (FR-020).

## Envoi DGI

| Champ | Description |
|-------|-------------|
| document | Numéro de la facture ou de l'avoir |
| tentative | Numéro de tentative, date et heure |
| resultat | `accepte`, `rejete` ou `indisponible` |
| identifiantValidation, qr | Si accepté |
| motifRejet | Si rejeté, tel que renvoyé par la DGI |

## Événement du journal

Une ligne par événement, dans un journal annuel en ajout seul : type (émission, avoir, envoi,
réponse, paramètre, activation, tentative de modification refusée), données, auteur, date et heure,
empreinte de la ligne précédente, empreinte de la ligne. Conservation 10 ans (FR-021, FR-022).

## États de transmission (facture et avoir)

```text
émise ──(transmission inactive)──> émise           (données UBL prêtes, aucun envoi)
émise ──(transmission active)───> en attente
en attente ──(DGI accepte)──────> validée
en attente ──(DGI rejette)──────> rejetée
en attente ──(plateforme muette)> en attente       (nouvel essai automatique, alerte après délai)
rejetée ──(correction selon les règles DGI)──> en attente
```

Aucune transition ne supprime un document ni ne change son numéro.
