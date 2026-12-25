# Implementation Plan: Facturation électronique DGI

**Branch**: `spec-kit` (fonctionnalité `001-facturation-electronique-dgi`) | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Rendre la facturation du Système Informatique Laboratoire BOUAYAD (SIL) prête pour la facture
électronique de la DGI : numéro unique « année sur deux chiffres + numéro d'ordre » (27-000001)
attribué par le serveur, facture inaltérable après émission, corrections par avoir (AV27-000001),
mention d'exonération de TVA (article 91 VI-1° du CGI), données structurées au format UBL 2.1
annoncé, transmission pour validation préalable activable par paramètres, file d'attente, journal
chaîné non modifiable et conservation 10 ans.

Approche technique : la logique de facturation passe du client (page index.html, état fusionné
dans etat.json) au serveur PowerShell du SIL, seul à attribuer les numéros et à écrire les
factures, dans un journal annuel en ajout seul, chaîné par empreintes SHA-256. Un générateur UBL
et un connecteur DGI interchangeable (« Simulation » aujourd'hui, « Plateforme DGI » dès la
publication du décret et du cahier des charges) complètent le module. Aucune bibliothèque
extérieure, aucune modification réseau.

## Technical Context

**Language/Version**: JavaScript ES2017 dans le navigateur (client monopage `index.html`, Edge ou
Chrome) ; Windows PowerShell 5.1 pour le serveur (`serveur.ps1`), code compatible PowerShell 7.

**Primary Dependencies**: aucune bibliothèque extérieure ; classes .NET intégrées à Windows
(HttpListener, System.Security.Cryptography, ProtectedData, magasin de certificats Windows) ;
générateur PDF et encodeur QR déjà présents dans le SIL.

**Storage**: fichiers du serveur dans `C:\SIL-Bouayad\donnees` : `etat.json` existant (dossiers,
catalogue, tarifs) ; nouveaux journaux annuels en ajout seul pour les factures, les avoirs et les
envois DGI ; secrets DGI chiffrés par DPAPI (portée machine) ou dans le magasin de certificats.

**Testing**: Pester 5 sous PowerShell 7 pour la logique serveur (numérotation concurrente,
inaltérabilité, chaînage, UBL, file d'envoi) ; Playwright avec Chrome sans interface pour les
parcours à l'écran ; connecteur « Simulation » pour les réponses de la DGI ; données fictives
uniquement.

**Target Platform**: PC Windows 10/11 du laboratoire (192.168.1.200, port 8080) comme serveur ;
postes du réseau du laboratoire et accès distant existant par Tailscale comme clients.

**Project Type**: application web locale : client monopage + serveur PowerShell.

**Performance Goals**: émission d'une facture en moins d'une seconde côté serveur ; export d'un
mois en moins de 5 minutes (SC-006) ; jusqu'à 500 factures par jour.

**Constraints**: fonctionnement sans Internet pour la facturation (file d'attente DGI) ; aucune
adresse IP ni règle réseau modifiée, aucun port entrant ouvert, seule une sortie HTTPS du serveur
vers la DGI une fois la transmission activée ; aucun secret dans le code ni dans un dépôt public ;
interface en français.

**Scale/Scope**: une dizaine de postes, six rôles, environ 150 000 factures par an au maximum ;
quatre écrans nouveaux ou modifiés (facturation du dossier, avoirs, registre et export,
paramètres DGI).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Résultat |
|----------|--------------|----------|
| I. Sécurité du patient | Module de facturation, sans interprétation de résultat ni contenu médical nouveau | Conforme |
| II. ISO 15189 et traçabilité | Journal en ajout seul, chaîné, vérifié au démarrage ; chaque action tracée (FR-021) | Conforme |
| III. Confidentialité | Pas de CIN ; envoi à la DGI = échange réglementaire (principe VI) ; aucun libellé transmis, code NABM seul (FR-012, décision du 2026-12-20) ; rôles | Conforme, décision du laboratoire notée |
| IV. Infrastructure intouchable | Aucune adresse IP, règle de pare-feu ou réglage Tailscale modifié ; sortie HTTPS seulement | Conforme |
| V. Simple, en français | Aucune dépendance nouvelle ; PowerShell et .NET intégrés ; écrans en français | Conforme |
| VI. Échanges DGI et CNSS | Numérotation, inaltérabilité, avoirs, données structurées, activation par paramètres, secrets protégés, mise en service après tests officiels | Conforme |
| Exigences du laboratoire | Tarifs NABM et valeurs du B avec dates d'effet ; aucune donnée patient dans un dépôt public | Conforme, voir R8 |
| Développement et qualité | Tests automatisés, numéro de version, retour arrière (version précédente gardée) | Conforme |

Résultat avant la phase 0 : aucune violation. Résultat après la phase 1 : aucune violation ; le
code du SIL devra être placé dans un dépôt privé avant l'implémentation (research.md, R8).

## Project Structure

### Documentation (this feature)

```text
specs/001-facturation-electronique-dgi/
├── plan.md              # Ce plan
├── research.md          # Phase 0 : décisions techniques
├── data-model.md        # Phase 1 : entités, règles, états
├── quickstart.md        # Phase 1 : scénarios de validation
├── contracts/
│   ├── api-factures.md      # API entre la page du SIL et le serveur
│   ├── ubl-facture.md       # Correspondance facture SIL → UBL 2.1
│   └── connecteur-dgi.md    # Interface du connecteur DGI (Simulation, Plateforme)
└── tasks.md             # Phase 2 (/speckit-tasks, pas créé par ce plan)
```

### Source Code (repository root)

```text
sil/                                  # code du SIL (dépôt privé, voir research.md R8)
├── www/
│   └── index.html                    # client existant : écrans Facturation, Avoirs, Registre, Paramètres DGI
├── serveur/
│   ├── serveur.ps1                   # serveur existant : nouvelles routes /api/factures, /api/avoirs, /api/dgi
│   └── modules/
│       ├── Factures.psm1             # numérotation, émission, avoirs, journal chaîné
│       ├── Ubl.psm1                  # production des documents UBL 2.1 (facture, avoir)
│       ├── ConnecteurDgi.psm1        # file d'envoi, connecteurs Simulation et Plateforme
│       └── Secrets.psm1              # DPAPI et magasin de certificats
└── installation/
    ├── installer.bat
    ├── mettre-a-jour.bat             # copie aussi les modules
    └── Lisez-moi.txt

tests/
├── serveur/                          # Pester : Factures, Ubl, ConnecteurDgi, Secrets
├── interface/                        # Playwright : émission, avoir, registre, export, paramètres
└── donnees-fictives/                 # patients et dossiers fictifs uniquement
```

**Structure Decision**: le SIL reste une application web locale (une page servie par un serveur
PowerShell). Le module ajoute des fichiers de serveur séparés pour pouvoir les tester seuls, et des
écrans dans la page existante. Le code vit dans `sil/`, les tests dans `tests/`.

## Complexity Tracking

Aucune violation de la constitution à justifier.
