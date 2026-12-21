# Feature Specification: Facturation électronique DGI

**Feature Branch**: `spec-kit` (dossier `specs/001-facturation-electronique-dgi`)

**Created**: 2026-12-19

**Status**: Draft — révision 1.1 proposée le 2026-12-20, en attente de validation du laboratoire

**Input**: User description: "Facturation électronique DGI dans le Système Informatique Laboratoire
BOUAYAD (SIL du laboratoire d'analyses médicales Bouayad, Fès, Maroc). Le module de facturation du
SIL doit être prêt pour la facture électronique obligatoire de la Direction générale des impôts
(DGI) : numérotation continue et chronologique sans trou, facture non modifiable une fois émise
(toute correction passe par un avoir lié à la facture d'origine), données structurées prêtes à être
produites au format annoncé par la DGI (UBL) et transmises pour validation préalable
(« clearance ») dès que l'obligation s'appliquera au laboratoire, sans ressaisie. Les factures
concernent les patients payants et les organismes payeurs (CNSS, CNOPS, CMIM, mutuelles et
assurances privées comme Saham, Wafa Assurance) ; les tarifs suivent la NABM avec la valeur du B
selon le payeur (CNSS, CNOPS et CMIM 1,10 ; payants 1,34 ; assurances 1,80), les factures
affichent le coefficient B au lieu du prix unitaire et ne portent pas le numéro de CIN du patient.
Pendant la période de transition, la facture papier ou PDF continue de fonctionner à côté du
circuit électronique. Chaque facture, avoir, envoi à la DGI et réponse de la DGI est tracé et
archivé ; les identifiants et certificats d'accès à la plateforme DGI sont conservés de façon
sécurisée. Le calendrier et le format définitifs dépendent du décret d'application encore
attendu : ces paramètres doivent pouvoir être ajustés sans refaire le module."

## Clarifications

### Session 2026-12-19

- Q: Comment facturer les organismes payeurs ? → A: une facture par dossier patient (FR-008).
- Q: Quel détail des analyses envoyer à la DGI ? → A: d'abord codes NABM sans libellé, puis
  décision révisée : code NABM, libellé, coefficient B et montant de chaque analyse (FR-012).
- Q: Quel format de numéro ? → A: les deux derniers chiffres de l'année suivis d'un numéro d'ordre,
  par exemple 27-000001 (FR-001).
- Q: Quelle durée de conservation ? → A: 10 ans (FR-022).
- Q: Quel régime de TVA ? → A: analyses exonérées de TVA (FR-024).

### Session 2026-12-20 (révision 1.1, à valider)

- Fait nouveau : la loi de finances 2027 (loi n° 60-26, Bulletin officiel n° 7568 bis du
  11 décembre 2026) modifie l'article 145-IX du CGI. Selon les comptes rendus de presse et de
  cabinets (texte du Bulletin officiel non relu), la facture électronique y devient possible
  « à titre optionnel », avec une application progressive selon un seuil de chiffre d'affaires
  fixé par voie réglementaire ; les fournisseurs des marchés publics peuvent l'utiliser quel que
  soit leur chiffre d'affaires. Le décret, le seuil, le calendrier et le cahier des charges
  technique ne sont pas publiés au 2026-12-20. Conséquences : FR-025 et FR-026 ajoutées,
  hypothèses mises à jour.
- Q: Le libellé de l'analyse doit-il figurer dans les données transmises à la DGI ? → A: non,
  sans libellé : code NABM, coefficient B et montant seulement (FR-012). Décision du laboratoire du
  2026-12-20, qui remplace la décision révisée du 2026-12-19. Le libellé reste sur la facture
  remise au patient ou à l'organisme.
- Q: Comment identifier le patient dans les données DGI d'une facture à un organisme ? → A: par
  son numéro de dossier et son nom (FR-026). Décision du laboratoire du 2026-12-20.
- Q: Le laboratoire transmet-il volontairement dès l'ouverture de la plateforme, ou attend-il le
  seuil obligatoire ? → A: il attend le seuil ; régime « non concerné » par défaut, avec un essai
  en environnement de test dès que la DGI en ouvre un (FR-025, FR-027). Décision du laboratoire
  du 2026-12-21.
- Q: Le laboratoire facture-t-il des clients publics dans le cadre de marchés publics ? → A: non,
  pas aujourd'hui ; la catégorie « clients publics » de FR-025 reste prévue, réglée sur « non
  concerné ». Réponse du laboratoire du 2026-12-21.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Émettre une facture définitive et conforme (Priority: P1)

À la fin de l'inscription d'un patient, l'agent d'accueil émet la facture du dossier, soit au
patient payant, soit à l'organisme payeur. Le SIL calcule chaque analyse à partir de son code NABM
et de son coefficient B, avec la valeur du B propre au payeur. La facture reçoit un numéro unique
qui suit le précédent, sans trou. Elle affiche le coefficient B de chaque analyse au lieu d'un prix
unitaire, ne porte pas le numéro de CIN du patient, et reste imprimable ou envoyée en PDF comme
aujourd'hui. Dès qu'elle est émise, plus personne ne peut la modifier.

**Why this priority**: c'est le socle exigé par la facture électronique et par la DGI dès
aujourd'hui (numérotation et inaltérabilité). Sans lui, aucune transmission future n'est possible
sans reprise des factures.

**Independent Test**: émettre une série de factures pour des payeurs différents depuis deux postes
en même temps, vérifier les montants et les numéros, puis tenter de modifier une facture émise.

**Acceptance Scenarios**:

1. **Given** un dossier de 5 analyses pour un patient couvert par la CNSS, **When** l'agent émet
   la facture, **Then** chaque ligne est calculée avec un B à 1,10, la facture affiche les
   coefficients B, ne contient pas le CIN, et reçoit le numéro qui suit immédiatement la dernière
   facture émise.
2. **Given** deux agents qui émettent une facture à la même seconde depuis deux postes, **When**
   les deux factures sont enregistrées, **Then** elles ont deux numéros différents qui se suivent,
   sans doublon ni trou.
3. **Given** une facture émise, **When** un utilisateur, quel que soit son rôle, tente d'en
   changer une ligne, le montant, le client, la date ou le numéro, **Then** le SIL refuse,
   propose d'émettre un avoir, et enregistre la tentative dans le journal.

---

### User Story 2 - Corriger une facture par un avoir (Priority: P1)

Une erreur est découverte sur une facture émise : analyse en trop, mauvais payeur, prise en charge
refusée. Un utilisateur autorisé émet un avoir total ou partiel lié à la facture d'origine, avec un
motif obligatoire, puis, si besoin, une nouvelle facture correcte. La facture d'origine reste
intacte et consultable.

**Why this priority**: l'inaltérabilité de l'histoire 1 n'est utilisable au quotidien que si les
corrections sont possibles proprement.

**Independent Test**: sur une facture émise, émettre un avoir partiel puis un avoir total, et
vérifier les liens, les numéros d'avoir et les montants nets.

**Acceptance Scenarios**:

1. **Given** une facture de 5 analyses dont une facturée par erreur, **When** un utilisateur
   autorisé émet un avoir partiel pour cette analyse en indiquant le motif, **Then** l'avoir reçoit
   un numéro dans la série des avoirs, il est lié à la facture d'origine, et le montant net du
   dossier est recalculé.
2. **Given** un patient facturé à l'organisme dont la prise en charge est refusée, **When**
   l'utilisateur émet un avoir total puis une nouvelle facture au patient, **Then** la nouvelle
   facture applique la valeur du B des patients payants (1,34) et les trois documents restent liés.
3. **Given** un agent d'accueil sans droit d'émettre un avoir, **When** il tente d'en créer un,
   **Then** le SIL refuse et lui indique qui peut le faire.

---

### User Story 3 - Préparer et transmettre les factures à la DGI (Priority: P2)

Pour chaque facture et chaque avoir, le SIL prépare les données électroniques complètes au format
exigé par la DGI, sans ressaisie. Tant que l'obligation ne s'applique pas au laboratoire, ces
données sont seulement conservées. Une fois la transmission activée par l'administrateur, chaque
document est envoyé à la plateforme de la DGI pour validation préalable ; le SIL enregistre la
réponse (validation avec son identifiant et ses éléments de contrôle, ou rejet avec son motif) et
affiche l'état du document.

**Why this priority**: indispensable dès que l'obligation s'appliquera au laboratoire, mais
dépendant du décret d'application ; les histoires 1 et 2 apportent déjà de la valeur sans elle.

**Independent Test**: avec un environnement de test de la DGI (ou une simulation fidèle tant qu'il
n'existe pas), émettre des factures et des avoirs, activer la transmission, et vérifier les états,
les réponses enregistrées et le traitement d'un rejet.

**Acceptance Scenarios**:

1. **Given** la transmission désactivée, **When** une facture est émise, **Then** ses données
   électroniques sont préparées et conservées, sans aucun envoi, et son état est « émise ».
2. **Given** la transmission activée, **When** une facture est émise, **Then** elle est envoyée
   pour validation, son état passe à « en attente », puis à « validée » avec l'identifiant de
   validation renvoyé par la DGI.
3. **Given** une facture rejetée par la DGI, **When** l'utilisateur ouvre le message, **Then** le
   SIL affiche le motif du rejet et guide la correction selon les règles de la DGI, sans casser la
   numérotation et en gardant l'historique complet.
4. **Given** la plateforme de la DGI injoignable, **When** des factures sont émises, **Then** elles
   sont mises en file d'attente et renvoyées automatiquement, et l'administrateur est alerté si un
   envoi attend plus longtemps que le délai paramétré.

---

### User Story 4 - Ajuster les règles quand le décret sera publié (Priority: P2)

Quand la DGI publiera le décret d'application, l'administrateur du SIL renseigne lui-même les
nouvelles règles : date d'entrée en vigueur pour le laboratoire, catégories de factures concernées
(patients, organismes), version du format, adresse de la plateforme, délais. Il installe les
identifiants et certificats d'accès fournis par la DGI, qui sont conservés de façon sécurisée.

**Why this priority**: le calendrier et le format définitifs sont inconnus ; le module ne doit pas
être refait quand ils seront connus.

**Independent Test**: changer chaque paramètre réglementaire depuis l'écran d'administration, puis
vérifier que les nouvelles factures suivent les nouvelles règles et que les anciennes restent
inchangées.

**Acceptance Scenarios**:

1. **Given** une date d'effet fixée au 1er du mois suivant pour les factures aux organismes,
   **When** ce jour arrive, **Then** les factures aux organismes sont transmises et celles des
   patients ne le sont pas encore.
2. **Given** un certificat d'accès qui expire dans 30 jours, **When** l'administrateur ouvre le
   SIL, **Then** une alerte l'en avertit.
3. **Given** un utilisateur qui n'est pas administrateur, **When** il ouvre les paramètres DGI,
   **Then** il ne voit ni ne peut modifier les identifiants et certificats.

---

### User Story 5 - Retrouver, exporter et archiver (Priority: P3)

Le comptable, le biologiste responsable ou un contrôleur retrouve n'importe quelle facture ou
n'importe quel avoir avec tout son historique (émission, envois, réponses de la DGI), et exporte
les documents d'une période, d'un payeur ou d'un état donné. Tout est conservé pendant la durée
légale.

**Why this priority**: nécessaire pour la comptabilité, les contrôles fiscaux et les audits
ISO 15189, mais utilisable une fois les documents produits par les histoires précédentes.

**Independent Test**: rechercher une facture par numéro, patient, payeur et période, afficher son
historique, puis exporter un mois complet.

**Acceptance Scenarios**:

1. **Given** une facture validée puis corrigée par un avoir, **When** le comptable l'ouvre,
   **Then** il voit la facture, l'avoir lié, les envois, les réponses de la DGI et les auteurs de
   chaque action, avec leurs dates.
2. **Given** le mois de mars terminé, **When** le comptable demande l'export de mars, **Then** il
   obtient toutes les factures et tous les avoirs du mois, avec leurs montants et leurs états DGI.

---

### Edge Cases

- La plateforme de la DGI est indisponible pendant plusieurs heures : les factures restent émises
  et remises au patient, les envois attendent, puis partent automatiquement dans l'ordre.
- La DGI rejette une facture : le numéro reste tracé, la correction suit les règles de la DGI, et
  rien n'est effacé.
- Un dossier est annulé après facturation : un avoir total est émis, la facture n'est jamais
  supprimée.
- La valeur du B ou un coefficient NABM change : les factures déjà émises gardent leurs valeurs, et
  les nouvelles appliquent les nouvelles valeurs à partir de leur date d'effet.
- La prise en charge d'un patient couvert est refusée : avoir total, puis nouvelle facture au tarif
  des patients payants.
- Changement d'année : le 1er janvier, la série repart à 1 avec le nouveau préfixe ; après la
  dernière facture de 2027, la première facture de 2028 porte le numéro 28-000001.
- Le certificat d'accès expire : l'administrateur est alerté avant l'expiration, et les envois
  restent en attente au lieu d'échouer en silence.
- Le laboratoire répond un jour à un marché public (hôpital, collectivité, établissement public) :
  il peut utiliser la facture électronique quel que soit son chiffre d'affaires ; il suffit de
  régler la catégorie « clients publics » (FR-025), aujourd'hui sur « non concerné » car le
  laboratoire n'a pas de marché public.
- La DGI fixe un seuil que le laboratoire n'atteint pas : la transmission reste désactivée, et le
  laboratoire peut choisir de l'activer à titre volontaire (FR-025).
- Version pilote : les factures émises en mode test utilisent une série distincte, marquée
  « TEST », et ne sont jamais transmises à la DGI.

## Requirements *(mandatory)*

### Functional Requirements

**Émission des factures**

- **FR-001**: Le système DOIT attribuer à chaque facture émise un numéro unique dans une série
  continue et chronologique, sans trou ni doublon, y compris lorsque plusieurs postes facturent en
  même temps. Le numéro se compose des deux derniers chiffres de l'année suivis d'un numéro d'ordre
  (par exemple 27-000001 pour la première facture de 2027), et la série repart à 1 chaque année.
- **FR-002**: Le système DOIT empêcher toute modification et toute suppression d'une facture émise
  (lignes, montants, client, date, numéro) et enregistrer chaque tentative.
- **FR-003**: Le système DOIT calculer chaque ligne à partir du code NABM et du coefficient B de
  l'analyse, multiplié par la valeur du B du payeur (CNSS, CNOPS et CMIM : 1,10 ; patients
  payants : 1,34 ; assurances : 1,80).
- **FR-004**: Les administrateurs DOIVENT pouvoir modifier la valeur du B de chaque catégorie de
  payeur avec une date d'effet, sans changer les factures déjà émises.
- **FR-005**: La facture DOIT afficher le coefficient B de chaque analyse au lieu du prix unitaire,
  et NE DOIT PAS porter le numéro de CIN du patient.
- **FR-006**: La facture DOIT porter les mentions obligatoires exigées par l'article 145-III du
  Code général des impôts en vigueur, vérifiées dans le texte officiel avant la réalisation :
  raison sociale et adresse du laboratoire, identifiant fiscal, numéro de taxe professionnelle,
  ICE (et registre du commerce le cas échéant), numéro et date de la facture, identité du client
  et, pour un organisme payeur, son ICE, détail des analyses, total, mention d'exonération de TVA
  (FR-024) et mode de paiement. Chaque mention DOIT venir des paramètres du laboratoire, saisis
  une seule fois.
- **FR-007**: Le système DOIT produire pour chaque facture et chaque avoir une version imprimable
  et PDF, remise au patient ou à l'organisme comme aujourd'hui, pendant toute la période de
  transition.
- **FR-024**: La facture DOIT indiquer que les analyses sont exonérées de TVA, avec la mention
  « Exonération de TVA, article 91 (VI-1°) du Code général des impôts », et les données
  électroniques DOIVENT porter l'indication d'exonération exigée par la DGI.
- **FR-008**: Les factures aux organismes payeurs DOIVENT être émises à raison d'une facture par
  dossier patient, jamais sous forme de facture récapitulative.

**Avoirs**

- **FR-009**: Toute correction d'une facture émise DOIT se faire par un avoir total ou partiel lié
  à la facture d'origine, avec un motif obligatoire, numéroté dans une série d'avoirs continue
  construite comme celle des factures, avec un préfixe distinct (par exemple AV27-000001).
- **FR-010**: Seuls l'administrateur et le biologiste responsable DOIVENT pouvoir émettre un avoir ;
  l'accueil et l'administrateur peuvent émettre une facture.

**Données électroniques et transmission à la DGI**

- **FR-011**: Le système DOIT préparer, pour chaque facture et chaque avoir, des données
  électroniques complètes au format exigé par la DGI, sans aucune ressaisie.
- **FR-012**: Les lignes des données transmises à la DGI DOIVENT reprendre, pour chaque analyse,
  son code NABM, son coefficient B et son montant, et NE DOIVENT PAS contenir le libellé de
  l'analyse, qui reste seulement sur la facture remise au patient ou à l'organisme.
- **FR-013**: Lorsque la transmission est activée, le système DOIT envoyer chaque facture et chaque
  avoir à la plateforme de la DGI pour validation préalable, et enregistrer la réponse : identifiant
  de validation, date, éléments de contrôle fournis (par exemple un code QR), ou motif de rejet.
- **FR-014**: Le système DOIT afficher l'état de chaque document : émis, en attente de validation,
  validé, rejeté.
- **FR-015**: Si la plateforme est injoignable, le système DOIT mettre les envois en file d'attente,
  les renvoyer automatiquement dans l'ordre d'émission, et alerter l'administrateur au-delà d'un
  délai paramétrable.
- **FR-016**: En cas de rejet, le système DOIT afficher le motif et permettre la correction selon
  les règles de la DGI, sans rupture de numérotation ni perte d'historique.
- **FR-017**: L'administrateur DOIT pouvoir activer ou désactiver la transmission par catégorie de
  client (patients, organismes) et à partir d'une date d'effet.
- **FR-018**: Les paramètres réglementaires (version du format, adresse de la plateforme, catégories
  concernées, dates d'effet, délais d'alerte) DOIVENT être modifiables par l'administrateur, sans
  redéveloppement.

**Sécurité, traçabilité et conservation**

- **FR-019**: Les identifiants, certificats et clés d'accès à la plateforme de la DGI DOIVENT être
  conservés chiffrés, réservés aux administrateurs, jamais affichés en clair ni exportés.
- **FR-020**: Le système DOIT alerter l'administrateur 30 jours avant l'expiration d'un certificat
  d'accès.
- **FR-021**: Le système DOIT enregistrer dans un journal non modifiable chaque émission, avoir,
  envoi, réponse de la DGI, changement de paramètre et activation, avec l'utilisateur, la date et
  l'heure.
- **FR-022**: Le système DOIT conserver les factures, les avoirs, leurs données électroniques et
  les réponses de la DGI pendant au moins 10 ans, consultables par numéro, patient, payeur, période
  et état, et exportables par période.
- **FR-025**: L'administrateur DOIT pouvoir régler le régime du laboratoire vis-à-vis de la
  facture électronique, par catégorie de client (patients, organismes payeurs, clients publics) et
  avec une date d'effet : « non concerné » (par
  défaut, aucune transmission), « option volontaire » ou « obligatoire ». La transmission (FR-013)
  ne fonctionne que dans les deux derniers régimes, et chaque changement de régime est tracé
  (FR-021).
- **FR-027**: Dès que la DGI ouvre un environnement de test, le système DOIT permettre d'y envoyer
  des factures et des avoirs de la série « TEST » (FR-023), sans changer le régime du laboratoire
  ni transmettre aucune facture réelle.
- **FR-026**: Pour une facture adressée à un organisme payeur, les données transmises à la DGI
  DOIVENT identifier le patient par son numéro de dossier et par son nom (nom et prénom), comme sur
  la facture remise à l'organisme. Elles NE DOIVENT JAMAIS contenir le numéro de CIN ni un résultat
  d'analyse.
- **FR-023**: En mode test (version pilote), les factures DOIVENT utiliser une série distincte,
  marquée « TEST », et ne jamais être transmises à la DGI.

### Key Entities *(include if feature involves data)*

- **Facture**: document définitif adressé à un client ; numéro de série, date d'émission, client,
  lignes, total, état DGI, version PDF, données électroniques.
- **Ligne de facture**: une analyse facturée ; code NABM, libellé, coefficient B, valeur du B
  appliquée, montant.
- **Avoir**: correction totale ou partielle d'une facture ; numéro dans la série des avoirs, facture
  d'origine, lignes concernées, motif, auteur.
- **Client**: patient payant ou organisme payeur (CNSS, CNOPS, CMIM, mutuelle, assurance) ; pour un
  organisme, son ICE.
- **Grille de la valeur du B**: valeur du B par catégorie de payeur, avec dates d'effet.
- **Envoi DGI**: transmission d'une facture ou d'un avoir ; date, tentative, réponse, identifiant de
  validation ou motif de rejet.
- **Paramètres réglementaires**: version du format, adresse de la plateforme, catégories et dates
  d'effet, délais d'alerte.
- **Accès DGI**: identifiants, certificats et clés, conservés chiffrés, avec date d'expiration.
- **Journal**: enregistrement non modifiable de chaque action sur les documents et les paramètres.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sur chaque mois contrôlé, 100 % des factures et des avoirs ont un numéro unique, sans
  trou ni doublon.
- **SC-002**: 100 % des tentatives de modification d'une facture émise sont refusées et tracées
  lors des tests d'acceptation.
- **SC-003**: L'agent d'accueil émet la facture d'un dossier en moins d'une minute, sans étape de
  plus qu'avec la facturation actuelle.
- **SC-004**: Une fois la transmission activée, au moins 99 % des factures sont validées par la DGI
  sans ressaisie, et chaque rejet est traité en moins de 24 heures ouvrées.
- **SC-005**: L'entrée en vigueur pour une nouvelle catégorie de factures, ou un changement de
  version du format annoncé par la DGI, se règle par les paramètres en moins d'une journée, sans
  redéveloppement.
- **SC-006**: Le comptable obtient l'export complet d'un mois (factures, avoirs, états DGI) en moins
  de 5 minutes.
- **SC-007**: Sur un échantillon de 50 factures transmises, chaque ligne porte le code NABM et le
  coefficient B de l'analyse, les données envoyées à la DGI ne contiennent que ce que FR-012 et
  FR-026 autorisent, et aucun numéro de CIN ni résultat d'analyse n'y apparaît.

## Assumptions

- Au 2026-12-20, l'article 145-IX du CGI modifié par la loi de finances 2027 prévoit une facture
  électronique d'abord optionnelle, puis une application progressive selon un seuil de chiffre
  d'affaires que fixera un texte réglementaire. Le décret, le seuil, le calendrier, le cahier des
  charges technique et la plateforme ne sont pas publiés ni en service. Le texte du Bulletin
  officiel doit être relu avant la réalisation (constitution, principe VI).
- La validation préalable (« clearance ») et le format UBL signé sont ceux annoncés oralement par
  la DGI en 2026 ; ils seront confirmés ou ajustés par paramètres (FR-018).
- La date qui s'appliquera au laboratoire n'est pas connue, et dépend du seuil. Le laboratoire a
  choisi d'attendre ce seuil plutôt que d'opter volontairement : la transmission est désactivée
  par défaut (FR-025, régime « non concerné »), et seul un essai en environnement de test est
  prévu avant l'obligation (FR-027).
- Les histoires 1, 2 et 5 (numérotation, avoirs, archivage) restent utiles même si la
  transmission n'est jamais activée : elles répondent déjà aux règles de facturation en vigueur.
- Le module s'intègre au SIL existant : dossiers patients, catalogue NABM, comptes et rôles. La
  version pilote installée le 17 décembre 2026 sert aux essais en mode test.
- Le laboratoire dispose d'une connexion Internet pour la transmission ; la facturation continue de
  fonctionner sans connexion grâce à la file d'attente.
- L'échange électronique avec la CNSS (feuille de soins électronique, tiers payant) fera l'objet
  d'une spécification séparée.
