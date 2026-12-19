# Constitution des logiciels du Laboratoire Bouayad

## Principes fondamentaux

### I. Sécurité du patient et validation biologique (NON NÉGOCIABLE)

- Toute information médicale destinée aux patients ou au personnel (préparation des analyses,
  consignes de prélèvement, valeurs de référence, commentaires types) DOIT être validée par le
  biologiste responsable avant sa mise en service.
- Chaque contenu médical DOIT citer ses sources et porter un numéro de version et une date de
  validation.
- Les outils destinés aux patients NE DOIVENT PAS interpréter un résultat ni poser un
  diagnostic : ils renvoient vers le médecin traitant ou le biologiste.
- Toute situation d'urgence DOIT renvoyer vers le 141 (SAMU) ou le 15 (Protection civile).

Justification : une consigne fausse peut fausser un résultat ou nuire au patient, et la norme
ISO 15189 exige la maîtrise des informations remises aux patients.

### II. Conformité ISO 15189 et traçabilité

- Chaque action qui crée ou modifie une donnée du laboratoire (dossier patient, résultat,
  validation, stock, non-conformité, document) DOIT être enregistrée : qui, quand, quoi, valeur
  avant et après.
- Les journaux de traçabilité NE DOIVENT PAS pouvoir être modifiés ni effacés par les
  utilisateurs.
- Les documents produits par les logiciels DOIVENT être maîtrisés : identifiant, version, date,
  statut (brouillon, validé, archivé) et approbateur.

Justification : la norme ISO 15189 impose la maîtrise des documents et des enregistrements, et
la traçabilité de chaque étape pré-analytique, analytique et post-analytique.

### III. Confidentialité des données de santé

- Les données personnelles et de santé DOIVENT rester sous le contrôle du laboratoire, sur ses
  propres postes ou serveurs ; aucune n'est envoyée à un service tiers sans accord écrit du
  laboratoire, en dehors des échanges réglementaires prévus au principe VI.
- L'accès aux données DOIT se faire par compte nominatif, avec des droits selon le rôle
  (accueil, préleveur, technicien, biologiste, qualité, administrateur).
- Les outils publics (site internet, assistant patient) NE DOIVENT PAS collecter de données de
  santé permettant d'identifier une personne.
- Tout résultat transmis à distance DOIT être chiffré et accessible pour une durée limitée.
- Les traitements DOIVENT respecter la loi marocaine 09-08 et les déclarations à la CNDP.

Justification : le secret médical et la loi 09-08 protègent les patients, et une fuite de
données engage la responsabilité du laboratoire.

### IV. Infrastructure du laboratoire intouchable

- Les adresses IP du laboratoire (SIL, serveur EasyLab, passerelle des automates, postes et
  automates) NE DOIVENT JAMAIS être modifiées par un logiciel, un script ou une procédure
  d'installation.
- Une adresse ou un paramètre réseau manquant DOIT être demandé au laboratoire, jamais deviné.
- Toute modification qui touche le réseau, le serveur ou la connexion des automates (RS232,
  ASTM, HL7) DOIT être approuvée par le laboratoire avant d'être appliquée, avec un retour
  arrière prévu.

Justification : une coupure du réseau ou d'un automate arrête la production des résultats.

### V. Simple, en français, sur ordinateur comme sur téléphone

- Les interfaces DOIVENT être en français ; les messages destinés aux patients PEUVENT être
  proposés aussi en arabe ou en darija.
- Les outils DOIVENT fonctionner sur les postes Windows du laboratoire et sur téléphone, sans
  installation compliquée.
- Une page ou un outil NE DOIT PAS dépendre d'un service extérieur chargé depuis Internet
  lorsqu'une solution locale existe.
- Les outils destinés aux patients DOIVENT rester utilisables sur un téléphone d'entrée de
  gamme, fonctionner sans connexion quand c'est possible, et respecter l'accessibilité
  (contrastes, taille de texte, animations réduites sur demande).

Justification : le matériel et le réseau varient, et les patients ont tous les âges et tous les
niveaux de familiarité avec le numérique.

### VI. Échanges électroniques prévus avec la DGI et la CNSS

- La facturation DOIT être conçue dès maintenant pour la facture électronique de la Direction
  générale des impôts (DGI) : numérotation continue et chronologique, facture non modifiable
  une fois émise (toute correction passe par un avoir), données structurées prêtes à être
  produites au format et transmises par le circuit que fixera la DGI.
- Le module de facturation DOIT pouvoir passer à la transmission électronique dès que
  l'obligation s'applique au laboratoire, sans ressaisie des factures.
- Le SIL DOIT être conçu pour l'échange électronique avec la CNSS au titre de l'AMO (feuille de
  soins électronique, prise en charge, facturation en tiers payant), uniquement par les canaux
  et interfaces homologués par la CNSS, avec chaque envoi et chaque accusé de réception
  enregistrés.
- Pendant la période de transition, le circuit papier et le circuit électronique DOIVENT
  pouvoir fonctionner ensemble.
- Les identifiants, certificats et clés d'accès aux plateformes de la DGI et de la CNSS DOIVENT
  être conservés de façon sécurisée ; ils NE DOIVENT JAMAIS figurer dans le code ni dans un
  dépôt public.
- Avant chaque développement, les formats, calendriers et règles DOIVENT être vérifiés auprès
  des sources officielles (DGI, CNSS), et un module n'est mis en service qu'après les tests ou
  l'homologation officiels lorsqu'ils existent.

Justification : la facture électronique et la feuille de soins électronique sont en cours de
déploiement au Maroc ; un logiciel conçu dès le départ pour ces échanges évite une refonte et
des interruptions de facturation.

## Exigences propres au laboratoire

- Tarifs : les prix DOIVENT suivre la Nomenclature des actes de biologie médicale (NABM) et les
  conventions CNSS, CNOPS et AMO en vigueur ; chaque coefficient DOIT indiquer sa source.
- Informations pratiques : l'adresse, les horaires et les numéros du laboratoire DOIVENT venir
  d'un seul endroit de réglages par logiciel, vérifié par le laboratoire.
- Hébergement : les données patients NE DOIVENT PAS être placées sur un hébergement public
  (GitHub, Netlify ou autre) ; ces hébergements servent uniquement aux pages publiques sans
  données de santé.
- Automates : chaque connexion d'automate DOIT être testée sur un poste de test ou en mode
  simulation avant la mise en production.

## Développement et contrôles qualité

- Chaque nouvelle fonctionnalité suit le cycle Spec Kit : spécification, plan, tâches, puis
  réalisation ; le plan DOIT vérifier le respect de cette constitution.
- Avant toute livraison : les tests automatisés DOIVENT tous passer, l'outil DOIT être vérifié à
  l'écran sur téléphone et sur ordinateur, sans erreur dans la console.
- Toute livraison DOIT porter un numéro de version (MAJEUR.MINEUR.CORRECTIF) et une note des
  changements, et la version précédente DOIT rester disponible pour un retour arrière.
- Tout contenu médical nouveau ou modifié DOIT être accompagné d'une fiche de validation
  imprimable pour le biologiste, et n'est mis en service qu'une fois validé.
- La branche principale du dépôt correspond à ce qui est en service ; les changements passent
  par une branche séparée puis une demande de fusion.

## Gouvernance

- Cette constitution prime sur toute autre pratique de développement des logiciels du
  laboratoire. Chaque spécification et chaque plan DOIVENT en vérifier le respect.
- Toute modification de la constitution DOIT être proposée par écrit, justifiée, puis approuvée
  par le biologiste responsable du laboratoire.
- Numérotation des versions : MAJEUR quand un principe est retiré ou redéfini, MINEUR quand un
  principe ou une section est ajouté ou nettement élargi, CORRECTIF pour une clarification.
- Le respect de la constitution DOIT être revu à chaque livraison, et au moins une fois par an
  lors de la revue de direction ISO 15189.

**Version** : 1.0.0 | **Adoptée le** : 2026-12-19 | **Dernière modification** : 2026-12-19
