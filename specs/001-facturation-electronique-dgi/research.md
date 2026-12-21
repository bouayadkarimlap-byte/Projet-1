# Research : Facturation électronique DGI

Phase 0 du plan. Chaque point inconnu du contexte technique est tranché ci-dessous.

## R1. Format et circuit de la DGI

- **Decision** : construire un modèle interne de facture, un générateur UBL 2.1 (facture et
  avoir) et un connecteur DGI interchangeable. Le connecteur « Simulation » sert aux essais
  aujourd'hui ; le connecteur « Plateforme DGI » sera branché quand le décret d'application et le
  cahier des charges technique seront publiés. Version de format, adresse de la plateforme,
  catégories concernées et dates d'effet sont des paramètres (FR-018).
- **Rationale** : en décembre 2026, la plateforme de la DGI est annoncée prête mais le décret
  d'application, qui fixe le calendrier et les modalités, est attendu ; le modèle annoncé est
  centralisé, avec validation préalable (« clearance ») et format UBL. Un modèle interne évite de
  dépendre d'un détail technique encore inconnu.
- **Alternatives considered** : attendre le décret avant de développer (rejeté : la constitution
  impose de préparer dès maintenant) ; écrire directement le format final (rejeté : non publié).
- **Mise à jour du 2026-12-20** : la loi de finances 2027 (loi n° 60-26, Bulletin officiel
  n° 7568 bis du 11 décembre 2026) modifie l'article 145-IX du CGI : facture électronique
  optionnelle, application progressive selon un seuil de chiffre d'affaires fixé par voie
  réglementaire, ouverte aux fournisseurs des marchés publics quel que soit leur chiffre
  d'affaires. Décret, seuil, calendrier et cahier des charges non publiés. Le laboratoire attend
  le seuil (spec, FR-025 et FR-027). Texte du Bulletin officiel à relire avant la réalisation
  (non consulté directement : comptes rendus ci-dessous).
- **Sources** :
  - https://medias24.com/2026/12/08/toutes-les-mesures-fiscales-de-la-loi-de-finances-2027-dans-le-detail-1800286
  - https://www.lodj.ma/Facturation-electronique-le-PLF-2027-prevoit-une-adoption-d-abord-facultative_a195753.html
  - https://www.maroc-compta.com/2026/12/loi-de-finances-2027-publiee-au-bo-7568.html
  - https://lematin.ma/economie/facturation-electronique-au-maroc-la-plateforme-de-la-dgi-est-prete/380274
  - https://edicomgroup.com/fr/blog/maroc-obligation-facturation-electronique
  - https://upsilon-consulting.com/facturation-electronique-maroc-2026/

## R2. Numérotation sans trou avec plusieurs postes

- **Decision** : le serveur seul attribue le numéro, au moment de l'enregistrement de la facture,
  sous un verrou global ; l'attribution et l'écriture dans le journal forment une seule opération.
  Format `AA-NNNNNN` (27-000001), `AVAA-NNNNNN` pour les avoirs, `TEST-AA-NNNNNN` en mode test ;
  l'année est celle de la date d'émission à l'heure du Maroc, et la série repart à 1 chaque année.
- **Rationale** : la base actuelle fusionne les modifications de plusieurs postes et renumérote un
  dossier en conflit ; ce comportement est acceptable pour un dossier, pas pour une facture.
- **Alternatives considered** : numéro choisi par le poste (rejeté : doublons, renumérotation) ;
  réservation de plages par poste (rejeté : crée des trous).

## R3. Inaltérabilité et preuve

- **Decision** : journal annuel en ajout seul (une ligne JSON par événement : facture, avoir,
  envoi, réponse, paramètre), chaque ligne portant l'empreinte SHA-256 de la précédente ;
  vérification complète de la chaîne au démarrage du serveur et chaque nuit, avec alerte en cas
  de rupture ; dossier des journaux en lecture seule pour tous sauf le compte du service.
- **Rationale** : prouve qu'aucune facture n'a été modifiée ni supprimée (FR-002, FR-021,
  principe II) sans moteur de base de données supplémentaire.
- **Alternatives considered** : base de données avec déclencheurs (rejeté : nouvelle dépendance) ;
  signature électronique de chaque facture (gardée en réserve si le décret l'exige ; la validation
  de la DGI apporte déjà une preuve extérieure).

## R4. Secrets d'accès à la DGI

- **Decision** : identifiants chiffrés avec DPAPI en portée machine ; certificats importés dans le
  magasin de certificats Windows de l'ordinateur, clé privée non exportable ; routes
  d'administration réservées au rôle administrateur, qui ne renvoient jamais un secret ; alerte
  30 jours avant l'expiration d'un certificat.
- **Rationale** : protections intégrées à Windows, sans dépendance, conformes à FR-019, FR-020 et
  au principe VI.
- **Alternatives considered** : fichier de configuration en clair (rejeté) ; fichier PFX protégé
  par mot de passe sur le disque (solution de secours seulement).

## R5. Correspondance avec UBL 2.1

- **Decision** : chaque analyse devient une ligne dont la quantité est le coefficient B et le prix
  unitaire la valeur du B du payeur ; la ligne porte le code NABM, sans libellé (FR-012, décision du 2026-12-20) ; TVA en
  catégorie « exonérée » avec le motif « Exonération de TVA, article 91 (VI-1°) du CGI » ; l'avoir
  est un document « avoir » qui renvoie à la facture d'origine. Détail dans
  [contracts/ubl-facture.md](./contracts/ubl-facture.md).
- **Rationale** : exprime naturellement « coefficient B au lieu du prix unitaire » (FR-005) avec
  les éléments standard d'UBL.
- **Alternatives considered** : prix unitaire calculé par analyse (rejeté : contraire à FR-005).

## R6. Remise de la facture quand la plateforme ne répond pas

- **Decision** : la facture est émise et numérotée localement, remise au patient, puis envoyée dès
  que la plateforme répond ; une fois validée, la version portant l'identifiant de validation (et
  le code QR s'il existe) peut être réimprimée ou renvoyée. Un paramètre « remise seulement après
  validation » permettra de suivre une règle plus stricte si le décret l'impose.
- **Rationale** : l'accueil ne doit jamais être bloqué (SC-003) ; la règle finale dépend du décret.
- **Alternatives considered** : bloquer l'émission sans réponse de la DGI (rejeté pour l'instant :
  arrêterait l'accueil lors d'une coupure).

## R7. Stratégie de test

- **Decision** : Pester 5 sous PowerShell 7 pour les modules serveur, y compris des émissions
  simultanées ; Playwright pour les écrans ; connecteur « Simulation » configurable (accepté,
  rejeté, indisponible) ; validation des documents UBL contre les schémas OASIS UBL 2.1 ; données
  fictives uniquement ; vérification finale sur le PC Windows du laboratoire.
- **Rationale** : reprend les outils déjà utilisés pour le SIL et couvre chaque exigence.

## R8. Emplacement du code et confidentialité

- **Decision** : le code du SIL sera placé dans un dépôt GitHub **privé** dédié, par exemple
  `sil-bouayad`, avec Spec Kit et cette spécification ; `Projet-1` reste public pour l'assistant
  des patients et peut garder une copie de la documentation.
- **Rationale** : la constitution interdit tout secret dans un dépôt public, et le code du SIL
  décrit ses comptes, ses droits et ses procédures d'installation ; un dépôt public sert seulement
  aux pages publiques.
- **Alternatives considered** : rendre `Projet-1` privé (possible, mais l'hébergement gratuit de
  l'assistant sur GitHub Pages demande un dépôt public ; l'assistant pourrait alors passer sur
  Netlify) ; garder le code hors de GitHub (rejeté : pas d'historique ni de retour arrière).
- **Action** : le laboratoire crée le dépôt privé (Claude ne peut pas créer de dépôt), puis le code
  actuel du SIL y est déposé avant `/speckit-implement`.

## R9. Données à fournir par le laboratoire

Pas d'inconnue technique, mais des valeurs à saisir dans les paramètres avant la mise en service :
ICE et identifiant fiscal du laboratoire (et les autres identifiants exigés sur ses factures), ICE
de chaque organisme payeur, et, au moment de l'activation, les accès fournis par la DGI.
