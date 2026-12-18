/*!
 * Assistant « Préparation des analyses » — Laboratoire Bouayad, Fès
 * Version 1.1.0 — contenu v1.1 du 18/12/2026
 * Un seul fichier, sans dépendance, fonctionne hors ligne (site web, Android, iOS).
 *
 * >>> CONTENU À FAIRE VALIDER PAR LE BIOLOGISTE RESPONSABLE AVANT MISE EN LIGNE <<<
 *
 * INTÉGRATION (lignes exactes à copier : voir LISEZMOI.md)
 *   - Site web : charger ce fichier avec une balise script (attribut defer) en fin de page.
 *     Un bouton « Préparer mes analyses » apparaît en bas à droite.
 *   - Application mobile ou page dédiée : même balise avec l'attribut data-mode="fullpage".
 *   - Réglages (téléphone, adresse, horaires…) : objet window.BOUAYAD_CHATBOT_CONFIG
 *     défini AVANT le chargement de ce fichier.
 *
 * MODIFIER UNE RÉPONSE : section 2 « Base de connaissances ».
 * Une réponse = une liste de lignes. Mini-syntaxe :
 *   '- texte'    puce                 '1. texte'   étape numérotée
 *   '## Titre'   intertitre           '! texte'    encadré « attention »
 *   '> texte'    encadré « conseil »  '!! texte'   encadré rouge « urgence »
 *   '**gras**'   [texte](https://lien)
 *   {contact}    lien WhatsApp (et téléphone s'il est renseigné)
 * Mots-clés : '!mot' = mot fort (poids 3), 'mot:2.5' = poids choisi.
 * Après chaque modification : relancer les tests et régénérer la fiche de validation.
 */
(function (root, doc) {
  'use strict';
  if (root && root.BouayadChatbot) return;

  var VERSION = '1.2.0';
  var CONTENT_VERSION = 'Contenu v1.2 du 18/12/2026';

  /* ======================================================================
   * 1. RÉGLAGES PAR DÉFAUT  (modifiables via window.BOUAYAD_CHATBOT_CONFIG)
   * ====================================================================== */
  var DEFAULTS = {
    labName: 'Laboratoire Bouayad',
    city: 'Fès',
    subtitle: 'Préparation de vos analyses',
    launcherLabel: 'Préparer mes analyses',
    whatsapp: '06 51 24 09 42',
    phone: '05 35 76 80 68', // téléphone fixe (repris du site du laboratoire)
    email: '',
    address: 'N° 3, avenue Moulay Rachid, route de Sefrou, Fès',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Laboratoire%20Bouayad%2C%203%20avenue%20Moulay%20Rachid%2C%20route%20de%20Sefrou%2C%20F%C3%A8s',
    hours: [
      'Lundi au vendredi : 7 h 30 – 18 h 30, sans interruption',
      'Samedi : 7 h 30 – 15 h, sans interruption',
      'Dimanche : fermé',
      'Jours fériés : ouvert, sauf s’ils tombent un dimanche'
    ],
    resultsInfo: 'Les résultats sont **remis sur place**, ou **envoyés par e-mail** à votre médecin prescripteur ou à vous-même : pour un envoi par e-mail, indiquez l’adresse à l’accueil.',
    homeSampling: 'Le laboratoire fait les **prélèvements à domicile sur appel** : appelez-nous pour convenir du jour et de l’heure du passage.',
    emergency: '141',     // SAMU (Maroc)
    color: '#1D4E9E',     // bleu de Fès
    colorDark: '#12305F',
    position: 'right',    // 'right' ou 'left'
    mode: 'bubble',       // 'bubble' (site web) ou 'fullpage' (application, page dédiée)
    container: null,      // mode fullpage : sélecteur CSS d'un conteneur (sinon tout l'écran)
    openOnLoad: false,
    linkTarget: null,     // '_blank' en mode bulle, '_self' en plein écran
    logo: true,           // logo du laboratoire (microscope) ; false : icône simple
    logoAnimation: true,  // false : logo fixe, sans animation
    hero: true,           // bandeau d’accueil avec le logo animé et le ciel étoilé
    tagline: 'd’analyses médicales',
    onEvent: null         // function (type, data) : statistiques (questions sans réponse…)
  };

  /* ======================================================================
   * 2. BASE DE CONNAISSANCES
   *    id    identifiant (ne pas modifier)    t  titre affiché
   *    c     libellé court des boutons        k  mots-clés reconnus
   *    n     mots qui pénalisent la fiche     a  réponse (lignes)
   *    rel   fiches proposées ensuite
   * ====================================================================== */
  var CATS = [
    { id: 'jeun', label: 'À jeun et précautions', color: '#1D4E9E',
      ids: ['jeun', 'jeun-liste', 'sans-jeun', 'medicaments', 'precautions', 'horaire'] },
    { id: 'diabete', label: 'Glycémie et diabète', color: '#7D879A',
      ids: ['glycemie', 'gpp', 'hgpo', 'insuline', 'hba1c'] },
    { id: 'grossesse', label: 'Grossesse et fertilité', color: '#B8487A',
      ids: ['grossesse', 'osullivan', 'hgpo-grossesse', 'hcg', 'pv', 'huhner', 'spermo', 'uretral'] },
    { id: 'urines', label: 'Urines', color: '#D9A900',
      ids: ['ecbu', 'ecbu-bebe', 'urines24', 'addis', 'microalb'] },
    { id: 'selles', label: 'Selles', color: '#8B5A2B',
      ids: ['eps', 'copro', 'scotch', 'sang-selles', 'hp', 'calprotectine'] },
    { id: 'hormones', label: 'Hormones', color: '#C0392B',
      ids: ['cortisol', 'freinage', 'cortisol-salive', 'prolactine', 'hormones-f', 'thyroide', 'testo', 'renine', 'pth'] },
    { id: 'sang', label: 'Autres analyses de sang', color: '#7457C2',
      ids: ['marqueurs', 'psa', 'lipides', 'fer', 'vitamines', 'acide-urique', 'bilan-hepatique', 'bilan-renal', 'cpk',
        'electrophorese', 'electro-hb', 'serologies', 'allergie', 'inr', 'medoc-dosage'] },
    { id: 'prelevements', label: 'Autres prélèvements', color: '#2A9DB5',
      ids: ['ecbc', 'gorge', 'mycologie', 'hemoculture'] },
    { id: 'pratique', label: 'Infos pratiques', color: '#1F7A5A',
      ids: ['contact', 'documents', 'tarifs', 'resultats', 'interpretation', 'domicile', 'enfant', 'apres', 'peur', 'ramadan'] }
  ];

  // Sujets proposés à l'accueil
  var HOME = ['jeun', 'glycemie', 'hgpo', 'osullivan', 'ecbu', 'ecbu-bebe', 'eps', 'cortisol', 'urines24'];

  var KB = [
    /* ---------------------------- À JEUN ---------------------------- */
    {
      id: 'jeun', t: 'Être à jeun : comment faire ?', c: 'À jeun ?',
      k: ['!jeun', 'venir a jeun', 'sans manger', 'pas manger', 'rien manger', 'manger:1.5',
        'brosser dents:3', 'dentifrice:2', 'manger avant', 'petit dejeuner', 'boire', 'eau', 'boire eau:3', 'cafe:2', 'prendre cafe:3', 'the:1.5', 'lait:1.5', 'jus:1.5', 'chewing gum',
        'combien heures', 'diner veille', 'veille au soir', 'الريق:3', 'صايم:3', 'sayem:3', 'rri9:3',
        'makla', 'nakol'],
      a: [
        'Être à jeun, c’est **ne rien manger ni boire pendant 8 à 12 heures** avant la prise de sang, **sauf de l’eau**.',
        '- En pratique : dîner léger la veille, puis plus rien jusqu’au prélèvement **le matin**.',
        '- **Autorisé** : l’eau plate.',
        '- **Interdit** : café, thé, lait, jus, sodas, sucre, bonbons, chewing-gum, cigarette.',
        '- **Bilan lipidique** (cholestérol, triglycérides) : **12 heures** de jeûne.',
        '- Se **brosser les dents** est permis, sans avaler l’eau ni le dentifrice.',
        '- Évitez un jeûne trop long (plus de 14 heures).',
        '> Boire un verre d’eau avant de venir rend la prise de sang plus facile.',
        'Un doute sur votre ordonnance ? Contactez le laboratoire : {contact}.'
      ],
      rel: ['jeun-liste', 'sans-jeun', 'medicaments', 'precautions']
    },
    {
      id: 'jeun-liste', t: 'Quelles analyses demandent d’être à jeun ?', c: 'Analyses à jeun',
      k: ['quelles analyses jeun:4', 'analyses jeun:3', 'quelles analyses:3', 'jeun:1.5', 'liste analyses', 'liste', 'bilan sanguin:2',
        'bilan complet:2', 'check up:2', 'checkup:2', 'bilan annuel:2',
        'homocysteine:2', 'acides biliaires:2', 'obligatoire', 'necessaire', 'toutes analyses'],
      a: [
        '## À jeun obligatoire (8 à 12 heures)',
        '- **Glycémie à jeun** et **HGPO**',
        '- **Bilan lipidique** : cholestérol, HDL, LDL, triglycérides (**12 heures**)',
        '- **Insuline**, peptide C',
        '- **Fer sérique** (coefficient de saturation)',
        '- Certaines analyses spécialisées (homocystéine, acides biliaires…)',
        '## Le matin, à jeun de préférence',
        '- Cortisol (vers 8 h), prolactine, testostérone, rénine et aldostérone',
        '- Calcium, phosphore, PTH, acide urique, folates, bilan du foie',
        '## Sans jeûne',
        '- NFS, TSH, HbA1c, bêta-HCG, ferritine, vitamine D, sérologies…',
        '> Votre ordonnance contient plusieurs analyses ? Si l’une d’elles demande le jeûne, **venez à jeun pour l’ensemble**.'
      ],
      rel: ['jeun', 'sans-jeun', 'horaire']
    },
    {
      id: 'sans-jeun', t: 'Analyses sans besoin d’être à jeun', c: 'Analyses sans jeûne',
      k: ['sans jeun:4.5', 'pas besoin jeun:4', 'pas jeun:2', 'jeun:1', 'manger avant:1.5', 'petit dejeuner leger:3',
        '!nfs', 'numeration', 'formule sanguine:3', 'hemogramme:3', 'hemoglobine:2', 'globules', 'plaquettes', 'crp:3', 'vs',
        'vitesse sedimentation', 'groupe sanguin:3', 'groupage:3', 'rai:2', 'tca:1.5', 'd dimeres:3', 'dimeres:3'],
      a: [
        'Si elles sont seules sur l’ordonnance, ces analyses **ne demandent pas d’être à jeun** :',
        '- **NFS** (numération formule sanguine), plaquettes, CRP, VS',
        '- **HbA1c** (hémoglobine glyquée), **TSH**, **bêta-HCG**, AMH',
        '- **Ferritine**, **vitamine D**, vitamine B12',
        '- **Sérologies** (hépatites, VIH, toxoplasmose, rubéole…), **groupe sanguin**, RAI',
        '- **TP / INR** (voir la rubrique anticoagulants)',
        '- Urée, **créatinine**, ionogramme : évitez un repas très riche en viande la veille',
        'Un **petit-déjeuner léger** est possible : thé ou café, pain, sans beurre ni fromage.',
        '! Si une autre analyse de la même ordonnance demande le jeûne, venez à jeun.'
      ],
      rel: ['jeun-liste', 'jeun', 'inr']
    },
    {
      id: 'medicaments', t: 'Dois-je prendre mes médicaments avant la prise de sang ?', c: 'Médicaments',
      k: ['!medicament', '!medicaments', 'traitement:2', 'prendre:1.5', 'comprime', 'comprimes',
        'prendre traitement:3', 'prendre medicament:3', 'pilule', 'contraceptif', 'biotine:3', 'vitamine b8:3',
        'b8:2', 'b7:2', 'complement alimentaire:2', 'complements:1.5', 'cheveux ongles:2', 'corticoide',
        'cortisone:2', 'aspirine', 'دواء:3', 'الدواء:3', 'dwa:3', 'dwaya:3'],
      a: [
        'En général, **continuez vos médicaments habituels** avec un peu d’eau, même à jeun. Exceptions, sauf avis contraire de votre médecin :',
        '- **Antidiabétiques ou insuline du matin** (glycémie à jeun) : prenez-les **après** la prise de sang, avec votre petit-déjeuner. Apportez-les.',
        '- **Médicament dont on mesure le taux** (Dépakine, lithium, digoxine, antiépileptiques…) : prise de sang **juste avant** la prise habituelle.',
        '- **Levothyrox** (si la T4 est dosée) : prenez le comprimé **après** la prise de sang.',
        '- **Anticoagulant AVK** (Sintrom, Coumadine…) : prise habituelle ; indiquez la dose et l’heure.',
        'Signalez **tous vos traitements**, y compris la pilule, les corticoïdes, le fer et la **biotine** (vitamine B8, compléments cheveux et ongles), qui peut fausser certains dosages hormonaux.',
        '! N’arrêtez jamais un traitement sans l’avis de votre médecin.'
      ],
      rel: ['glycemie', 'medoc-dosage', 'thyroide', 'inr']
    },
    {
      id: 'precautions', t: 'Précautions avant une prise de sang', c: 'Précautions générales',
      k: ['!precautions', 'precaution', 'consignes', 'conseils', 'preparer:1.5', 'preparation:1.5',
        'avant prise sang:1', 'prise sang:0.5', 'tahlil dem:3', 'tahlil dyal dem:3', '9bel tahlil:3',
        'تحليل الدم:3', 'alcool:2', 'tabac:2', 'fumer:2', 'cigarette:2', 'chicha:2',
        'sport:2', 'effort:1.5', 'musculation:2', 'sommeil', 'dormir', 'stress', 'nuit blanche', 'regime:1.5'],
      a: [
        '- **Dormez normalement** et arrivez détendu ; reposez-vous quelques minutes avant le prélèvement.',
        '- **Pas d’alcool** la veille (48 heures avant un bilan lipidique ou hépatique).',
        '- **Pas de tabac** ni de chicha le matin du prélèvement.',
        '- **Pas de sport intense** dans les 48 heures précédentes.',
        '- Gardez votre **alimentation habituelle** les jours précédents (ni régime, ni excès).',
        '- Apportez **ordonnance, pièce d’identité, carte de couverture** et la liste de vos médicaments.',
        '- Signalez si vous êtes **enceinte**, sous **anticoagulant**, ou si vous avez déjà fait un **malaise**.'
      ],
      rel: ['jeun', 'apres', 'peur', 'documents']
    },
    {
      id: 'horaire', t: 'À quelle heure venir pour mon prélèvement ?', c: 'À quelle heure venir ?',
      k: ['quelle heure:1.5', 'heure:1', 'soir:2', 'apres midi:3', 'aprem:2', 'matin:1', 'quand venir:3', 'moment:1',
        'tard', 'tot', 'venir quand:3', 'horaire prelevement:3', 'quel moment:2', 'quelle heure venir:4'],
      a: function (cfg) {
        var L = [
          '## Le matin, de préférence avant 10 h',
          '- Analyses **à jeun** (glycémie, bilan lipidique, fer…) et **HGPO** (prévoir 2 h 30 sur place)',
          '- **Cortisol** (vers 8 h), **prolactine**, **testostérone**, **rénine et aldostérone**',
          '- Dosage d’un médicament : juste avant la prise habituelle',
          '## Toute la journée',
          '- Analyses **sans jeûne** : NFS, TSH, bêta-HCG, HbA1c, sérologies, vitamine D…',
          '- Dépôt des **urines** (ECBU dans les 2 heures après le recueil) et des **selles**'
        ];
        var h = cfg.hours;
        if (typeof h === 'string') h = [h];
        if (h && h.length) {
          L.push('## Horaires du laboratoire');
          for (var i = 0; i < h.length; i++) L.push('- ' + h[i]);
        }
        return L;
      },
      rel: ['jeun-liste', 'contact', 'cortisol']
    },

    /* ------------------------ GLYCÉMIE / DIABÈTE ----------------------- */
    {
      id: 'glycemie', t: 'Glycémie à jeun', c: 'Glycémie',
      k: ['!glycemie', 'glycemie jeun:4', 'glucose:2', 'sucre:2', 'taux sucre:3', 'diabete:2', 'diabetique:2.5',
        'insuline:2', 'metformine:2', 'glucophage:2', 'antidiabetique:2', 'jeun:1', 'السكر:3', 'السكري:3',
        'sokkar:3', 'sokar:3', 'skar:3'],
      a: [
        '- **À jeun depuis au moins 8 heures** (idéalement 8 à 12 heures) : seule l’eau est permise.',
        '- Venez **le matin** ; pas de café, thé, jus, tabac ni chewing-gum.',
        '- Gardez votre **alimentation habituelle** les jours précédents.',
        '- **Diabétique traité** : prenez vos comprimés ou votre insuline du matin **après** la prise de sang, avec votre petit-déjeuner, sauf avis contraire du médecin. Apportez-les avec une collation.',
        '! En attendant, si vous vous sentez mal (sueurs, tremblements, faiblesse), **prévenez immédiatement** le personnel.'
      ],
      rel: ['gpp', 'hgpo', 'hba1c', 'medicaments']
    },
    {
      id: 'gpp', t: 'Glycémie post-prandiale (après le repas)', c: 'Glycémie après repas',
      k: ['!post prandiale:5', 'postprandiale:4', 'prandiale:3', 'gpp:3', 'pp:1', 'apres repas:3', 'apres manger:3',
        'apres petit dejeuner:3', '2h apres:3', 'deux heures apres:3', 'glycemie:1', 'glycemie apres:3',
        'glycemie 2h:3'],
      a: [
        '- Prise de sang **2 heures après le début du repas** (petit-déjeuner ou déjeuner habituel).',
        '- **Notez l’heure** à laquelle vous avez commencé à manger et indiquez-la au laboratoire.',
        '- Prenez un **repas habituel** (ni plus léger, ni plus copieux) et votre traitement comme d’habitude, sauf avis contraire du médecin.',
        '- Pendant les 2 heures : **restez au calme**, ne mangez rien d’autre, pas d’effort ni de tabac ; l’eau est permise.',
        '> Glycémie à jeun et après repas le même jour ? Après la prise de sang à jeun, prenez votre petit-déjeuner, puis revenez (ou attendez sur place) 2 heures après.'
      ],
      rel: ['glycemie', 'hgpo', 'hba1c']
    },
    {
      id: 'hgpo', t: 'HGPO : hyperglycémie provoquée par voie orale', c: 'HGPO',
      k: ['!hgpo:4', '!hyperglycemie', 'hyperglycemie provoquee:4', 'provoquee:2', 'charge glucose:3',
        'surcharge glucose:3', 'boisson sucree:3', 'sirop:1.5', 'glucose 75:3', '75g:3', 'tolerance glucose:3',
        'test tolerance:3', 'test sucre:2.5', 'test glucose:2.5', 'test diabete:2.5', 'jeun:1'],
      a: [
        'Ce test mesure votre glycémie à jeun, puis après une boisson sucrée (**75 g de glucose**). **Prévoyez environ 2 h 30 sur place.**',
        '## Avant',
        '- Les **3 jours précédents** : alimentation **normale, avec des féculents** (pain, riz, pâtes…), sans régime.',
        '- Venez **le matin, à jeun depuis 8 à 14 heures** (eau autorisée).',
        '- Si vous êtes **malade** (fièvre, infection) le jour prévu, reportez le test.',
        '## Pendant',
        '- Une prise de sang à jeun, puis vous buvez la boisson sucrée **en moins de 5 minutes**.',
        '- Nouvelles prises de sang selon l’ordonnance (souvent **à 1 heure et/ou 2 heures**).',
        '- Restez **assis au laboratoire** : **ni manger, ni fumer**, ni chewing-gum ; seule l’eau est permise.',
        '- Nausées ou **vomissement** : prévenez le personnel (le test devra être refait un autre jour).',
        '> Apportez une collation pour après le test. Chez l’enfant, la quantité de glucose est adaptée au poids.'
      ],
      rel: ['hgpo-grossesse', 'glycemie', 'jeun']
    },
    {
      id: 'hgpo-grossesse', t: 'HGPO pendant la grossesse (diabète gestationnel)', c: 'HGPO grossesse',
      k: ['diabete gestationnel:5', 'gestationnel:4', 'hgpo grossesse:5', 'hgpo enceinte:5', 'enceinte:2.5', 'grossesse:2', 'femme enceinte:1', 'hgpo:1.5',
        'glycemie:0.5', 'diabete:1', 'sucre:0.5', '24 28 semaines:3', '24 semaines:2', '28 semaines:2'],
      a: [
        '- En général **entre 24 et 28 semaines d’aménorrhée** (vers le 6e mois), ou plus tôt si le médecin le demande.',
        '- **À jeun depuis au moins 8 heures** (eau autorisée), alimentation normale les jours précédents.',
        '- **3 prises de sang** : à jeun, puis **1 heure** et **2 heures** après la boisson sucrée (75 g de glucose), bue en moins de 5 minutes.',
        '- Restez **assise et au calme** pendant 2 heures, sans manger ni fumer. **Prévoyez 2 h 30.**',
        '- Prévenez le personnel en cas de nausées ou de **vomissement** (test à refaire).',
        '- **Test de O’Sullivan** (50 g, sans jeûne) : voir sa fiche.',
        '> Apportez une collation et de l’eau pour après le test.'
      ],
      rel: ['osullivan', 'hgpo', 'grossesse']
    },
    {
      id: 'osullivan', t: 'Test de O’Sullivan (dépistage du diabète de grossesse)', c: 'Test de O’Sullivan',
      k: ['!osullivan:5', 'o sullivan:5', '!sullivan:5', 'test sullivan:5', 'test 50g:4', '50g:3', 'glucose 50:4',
        'depistage diabete grossesse:5', 'test sucre grossesse:4', 'sucre enceinte:3', 'gestationnel:2', 'enceinte:1.5',
        'grossesse:1'],
      a: [
        'Test de dépistage du diabète de grossesse, fait en général entre 24 et 28 semaines d’aménorrhée. Prévoyez **environ 1 h 15** sur place.',
        '- **Pas besoin d’être à jeun** : vous pouvez manger et boire normalement avant de venir.',
        '- Vous buvez une boisson sucrée contenant **50 g de glucose**, **en 5 minutes**.',
        '- **1 heure après**, une prise de sang mesure la glycémie.',
        '- Pendant cette heure, restez **assise au laboratoire**, sans manger, sans fumer et sans effort ; l’eau est permise.',
        '- Nausées ou **vomissement** : prévenez le personnel (le test devra être refait un autre jour).',
        '> En cas de résultat anormal, le médecin peut demander une **HGPO** (75 g) de confirmation.'
      ],
      rel: ['hgpo-grossesse', 'grossesse', 'glycemie']
    },
    {
      id: 'insuline', t: 'Insuline, peptide C et indice HOMA', c: 'Insuline',
      k: ['!insuline:4', 'insulinemie:5', 'peptide c:5', 'homa:5', 'homa ir:5', 'resistance insuline:5',
        'insulinoresistance:5', 'insulino resistance:5', 'hyperinsulinisme:4', 'hyperinsulinemie:4', 'jeun:1'],
      a: [
        '- Prise de sang **le matin, à jeun depuis 8 à 12 heures** (eau autorisée).',
        '- La **glycémie** est dosée en même temps : l’indice **HOMA** se calcule à partir des deux résultats.',
        '- Ne prenez pas votre traitement antidiabétique du matin avant la prise de sang, sauf avis contraire du médecin. Signalez un traitement par **insuline**.',
        '- Si l’insuline est demandée à plusieurs temps (pendant une **HGPO**), suivez les consignes de l’HGPO.',
        '- Signalez la **biotine** (compléments cheveux et ongles) : elle peut fausser certains dosages.'
      ],
      rel: ['glycemie', 'hgpo', 'hba1c']
    },
    {
      id: 'hba1c', t: 'Hémoglobine glyquée (HbA1c)', c: 'HbA1c',
      k: ['!hba1c:4', 'hemoglobine glyquee:5', 'glyquee:3', 'hb a1c:3', 'a1c:3', 'hba1:3', 'glycosylee:3',
        'hemoglobine glycosylee:4', 'jeun:1', 'diabete:1'],
      a: [
        '- **Pas besoin d’être à jeun**, à n’importe quelle heure de la journée.',
        '- Elle reflète l’équilibre du diabète sur les **2 à 3 derniers mois**.',
        '- Le rythme des contrôles est fixé par votre médecin (souvent tous les 3 mois).',
        '! Si une **glycémie à jeun** est prescrite en même temps, venez à jeun.'
      ],
      rel: ['glycemie', 'gpp']
    },

    /* ------------------------------ URINES ----------------------------- */
    {
      id: 'ecbu', t: 'ECBU : recueil des urines (adulte)', c: 'ECBU',
      k: ['!ecbu:4', '!cbu:4', 'examen cytobacteriologique:4', 'cytobacteriologique:3', 'urine:2', 'urines:2',
        'urinaire:1.5', 'examen urine:3', 'prelevement urinaire:3',
        'analyse urine:2.5', 'infection urinaire:3', 'cystite:3', 'brulure:1.5', 'brulures urinaires:3',
        'flacon urine:2.5', 'pot urine:2.5', 'milieu jet:3', 'recueil urine:2.5', 'pipi:1.5', 'البول:3',
        'تحليل البول:4', 'lboul:3', 'boul:2'],
      n: ['bebe', 'nourrisson', 'nouveau', 'poche', 'urinocol', '24h', '3h', 'allonge', 'addis', 'hlm', 'microalbuminurie', 'chlamydia', 'pcr'],
      a: [
        '## Quand ?',
        '- De préférence les **premières urines du matin** (ou des urines restées **au moins 4 heures** dans la vessie).',
        '- **Avant tout antibiotique** si possible. Pour un contrôle après traitement, respectez le délai indiqué par votre médecin.',
        '## Comment ?',
        '1. Lavez-vous **soigneusement les mains**.',
        '2. Faites une **toilette intime** (savon doux ou lingette antiseptique) : chez la femme, de l’avant vers l’arrière ; chez l’homme, gland décalotté.',
        '3. **Éliminez le premier jet** d’urine dans les toilettes.',
        '4. Recueillez le **milieu du jet** dans le **flacon stérile**, sans toucher l’intérieur ni le bord.',
        '5. Fermez bien et notez **nom, prénom, date et heure** du recueil.',
        '## Apporter le flacon',
        '- **Dans les 2 heures** ; sinon au **réfrigérateur (+4 °C)**, et au laboratoire **dans les 12 heures** au maximum.',
        '! Femmes : évitez la période des règles ; sinon, signalez-le.',
        'Flacon stérile disponible au laboratoire ou en pharmacie.'
      ],
      rel: ['ecbu-bebe', 'urines24', 'grossesse']
    },
    {
      id: 'ecbu-bebe', t: 'ECBU chez le nourrisson et le nouveau-né (poche à urine)', c: 'ECBU bébé',
      k: ['!poche:4', '!urinocol:4', 'poche collectrice:5', 'poche urine:4', 'sac collecteur:4', 'collecteur:3',
        'nourrisson:3', 'nouveau ne:3', 'newborn:3', 'bebe:2.5', 'bebe urine:3', 'urine bebe:3', 'urine enfant:3', 'enfant urine:3', 'enfant:1.5', 'urinaire:1.5', 'ecbu bebe:4',
        'ecbu nourrisson:4', 'couche:2', 'pas propre:2', 'enfant pas propre:3', 'رضيع:3', 'الرضيع:3',
        'بيبي:3', 'baby:2.5', 'ecbu:1.5', 'cbu:1.5', 'urine:1', 'urines:1', 'fille:0.5', 'garcon:0.5'],
      a: [
        'Utilisez une **poche à urine stérile** (adhésive), disponible au laboratoire ou en pharmacie.',
        '1. Lavez-vous **soigneusement les mains**.',
        '2. Nettoyez les organes génitaux et le pourtour à l’eau et au savon, puis avec l’antiseptique conseillé par le laboratoire. Fille : de l’avant vers l’arrière ; garçon : sans forcer sur le prépuce. **Séchez bien.**',
        '3. **Collez la poche** sans toucher l’intérieur : fille, en commençant entre l’anus et la vulve puis vers le haut ; garçon, verge placée dans la poche.',
        '4. Remettez une couche **sans serrer**. Posez la poche de préférence juste après une tétée ou un biberon.',
        '5. Dès que bébé a uriné, retirez doucement la poche, **fermez-la** en collant ses bords et mettez-la dans le flacon ou le sachet fourni. Notez **nom, date et heure**.',
        '! **Pas plus de 30 minutes** : si bébé n’a pas uriné, retirez la poche, refaites la toilette et posez **une nouvelle poche**.',
        '! Apportez la poche au laboratoire **dans l’heure** qui suit le recueil.',
        '- Ne récupérez **jamais** l’urine d’une couche ou d’un pot : le résultat serait faux.',
        '- Enfant **propre** : même méthode que l’adulte (milieu du jet), avec l’aide d’un parent.'
      ],
      rel: ['ecbu', 'enfant', 'contact']
    },
    {
      id: 'urines24', t: 'Urines de 24 heures (diurèse des 24 h)', c: 'Urines de 24 h',
      k: ['24h:2.5', 'urines 24h:5', 'diurese:3', 'diurese 24h:5', 'recueil 24h:4', 'bidon:3', 'bocal:3',
        'proteinurie:3', 'clairance:3', 'clairance creatinine:6', 'cortisol urinaire:5', 'cortisol libre urinaire:5', 'calciurie:3',
        'ionogramme urinaire:4', 'toute journee:2', 'urines journee:3', 'creatinurie:3'],
      a: [
        'Utilisez le **récipient** remis par le laboratoire (ou acheté en pharmacie).',
        '1. **Jour 1, au lever** (ex. 7 h) : urinez **dans les toilettes** (ces urines ne sont pas gardées) et **notez l’heure**.',
        '2. Ensuite, recueillez **toutes les urines** du jour et de la nuit dans le récipient.',
        '3. **Jour 2, à la même heure** (ex. 7 h) : urinez une dernière fois **dans le récipient**. Le recueil est terminé.',
        '4. Pendant le recueil, gardez le récipient **fermé, au frais** (réfrigérateur ou endroit frais).',
        '5. Apportez **tout le récipient** le jour 2 au matin, avec nom, prénom, dates et heures de début et de fin.',
        '- Buvez **normalement**, sans excès. Une prise de sang peut être demandée le même jour (ex. clairance de la créatinine).',
        '! Une miction oubliée fausse le résultat : il faut **recommencer**. Pensez à uriner dans le récipient avant d’aller à la selle.',
        '! Si le récipient contient un **conservateur**, ne le videz pas et évitez tout contact avec la peau.'
      ],
      rel: ['ecbu', 'addis', 'cortisol']
    },
    {
      id: 'addis', t: 'Compte d’Addis (HLM)', c: 'Compte d’Addis',
      k: ['!addis:4', '!hlm:4', 'compte addis:5', 'hematies leucocytes minute:5', 'leucocytes minute:4',
        'hematies minute:4', '3h:1.5', 'allonge:2'],
      a: [
        '1. **3 heures avant votre lever habituel**, urinez dans les toilettes, **notez l’heure** et buvez un grand verre d’eau (environ 250 mL).',
        '2. Restez **allongé, au repos**, pendant 3 heures.',
        '3. **Exactement 3 heures plus tard**, urinez **la totalité** de vos urines dans le flacon fourni.',
        '4. Notez l’heure et apportez le flacon au laboratoire **dans les 2 heures**.',
        '- Si vous devez uriner avant la fin des 3 heures, faites-le dans le flacon et notez l’heure.',
        '> Exemple : lever à 8 h, vous urinez à 5 h dans les toilettes, puis à 8 h dans le flacon.'
      ],
      rel: ['urines24', 'ecbu']
    },
    {
      id: 'microalb', t: 'Microalbuminurie (albumine dans les urines)', c: 'Microalbuminurie',
      k: ['!microalbuminurie:4', 'microalbumine:4', 'micro albumine:4', 'micro albuminurie:4', 'albuminurie:3',
        'albumine urine:4', 'albumine:2', 'rapport albumine creatinine:5', 'rac:2'],
      a: [
        '- En général sur les **urines du matin** (échantillon), ou sur les **urines de 24 heures** si l’ordonnance le précise.',
        '- Évitez un **effort physique intense** la veille.',
        '- À éviter pendant les **règles**, une **infection urinaire** ou une **fièvre** (résultat faussement élevé) : signalez-le.',
        '- Recueil dans le flacon fourni, apporté **dans les 2 heures** (ou gardé au frais).'
      ],
      rel: ['urines24', 'hba1c', 'ecbu']
    },

    /* ------------------------------ SELLES ----------------------------- */
    {
      id: 'eps', t: 'Examen parasitologique des selles (coproparasitologie)', c: 'Selles : parasites',
      k: ['!parasitologie:4', 'coproparasitologie:5', 'coproparasito:5', 'copro parasito:5', 'parasitologique:4',
        'eps:3', 'parasite:3', 'parasites:3', 'selles:2', 'selle:2', 'analyse selles:3', 'examen selles:3',
        'selles enfant:3', 'enfant selles:3', 'amibe:3', 'amibes:3', 'giardia:3', 'kyste:2', 'vers intestinaux:3', 'ver:1', 'oeufs:1', 'copro:2',
        'البراز:3', 'الغائط:3', 'braz:3'],
      a: [
        '## Les 3 jours avant (sauf avis contraire)',
        '- Évitez les aliments **riches en fibres** : légumes verts, crudités, légumes secs, fruits à pépins (tomates, figues, kiwis…), céréales complètes. Évitez aussi le **foie** (bœuf, mouton).',
        '- Évitez **charbon**, **laxatifs huileux**, **pansements digestifs** (argile, bismuth) et suppositoires ; signalez tout antiparasitaire ou antibiotique récent.',
        '- Pas de **radio avec produit de contraste** (baryte) dans les jours précédents.',
        '## Le recueil',
        '- Selles recueillies dans un **récipient propre**, **sans urine** ni eau des toilettes.',
        '- Avec la spatule, mettez l’équivalent d’**une noix** dans le **flacon stérile** (quelques cuillerées si elles sont liquides), en prenant les parties avec glaires ou sang s’il y en a.',
        '- Notez **nom, date et heure** et apportez le flacon **le plus vite possible** (idéalement dans les 2 heures).',
        '- Recherche d’**amibes** : renseignez-vous, le recueil peut devoir se faire au laboratoire.',
        '> En général, **3 examens sur des jours différents**, répartis sur une dizaine de jours : les parasites ne sont pas éliminés à chaque selle.',
        'Un ver est visible ? Mettez-le dans un flacon et apportez-le.'
      ],
      rel: ['copro', 'scotch', 'sang-selles']
    },
    {
      id: 'copro', t: 'Coproculture (bactéries dans les selles)', c: 'Coproculture',
      k: ['!coproculture:5', 'copro culture:5', 'culture selles:4', 'diarrhee:4.5', 'gastro:2', 'gastroenterite:3',
        'salmonelle:3', 'salmonella:3', 'shigelle:3', 'bacterie selles:4', 'bacteries:1.5',
        'intoxication alimentaire:3', 'selles:1', 'selle:1'],
      a: [
        '- Idéalement **pendant la diarrhée** et **avant tout antibiotique**.',
        '- Selles recueillies dans un récipient propre, **sans urine** ; avec la spatule, l’équivalent d’**une noix** dans le flacon stérile (quelques cuillerées si elles sont liquides).',
        '- Notez **nom, date et heure**.',
        '- Apportez le flacon **dans les 2 heures** ; sinon gardez-le au **réfrigérateur (+4 °C)** et apportez-le **le jour même**.',
        '- Signalez : voyage récent, fièvre, sang dans les selles, antibiotiques ou hospitalisation récents.'
      ],
      rel: ['eps', 'sang-selles', 'hp']
    },
    {
      id: 'scotch', t: 'Scotch-test (recherche d’oxyures)', c: 'Scotch-test',
      k: ['!scotch:4', 'scotch test:5', 'test scotch:5', '!oxyure:4', 'oxyures:4', 'cellophane:3',
        'ruban adhesif:4', 'demangeaison anale:4', 'demangeaisons anus:4', 'gratte fesses:3', 'petits vers:3',
        'vers blancs:3', 'anus:2', 'lame:1'],
      a: [
        'À faire **le matin au réveil**, **avant toute toilette** et avant d’aller à la selle.',
        '1. Prenez un morceau de **ruban adhésif transparent** (scotch lisse, type cristal).',
        '2. Écartez les fesses et appliquez la face collante **sur le pourtour de l’anus** quelques secondes, en appuyant.',
        '3. Collez-le **bien à plat sur la lame de verre** fournie par le laboratoire, sans plis ni bulles.',
        '4. Mettez la lame dans son étui, notez **nom et date**, et apportez-la **le jour même**.',
        '> Votre médecin peut demander de le faire **3 matins de suite** pour plus de fiabilité.'
      ],
      rel: ['eps', 'enfant']
    },
    {
      id: 'sang-selles', t: 'Test FOB : recherche de sang dans les selles', c: 'Test FOB (sang dans les selles)',
      k: ['!fob:6', 'test fob:7', 'fobt:6', 'ifobt:6', 'test fit:6', 'sang selles:5', 'sang occulte:5', 'sang cache:5',
        'sang invisible:5', 'hemoccult:4', 'test immunologique:4', 'depistage colorectal:5', 'cancer colorectal:4',
        'colorectal:3', 'colon:2', 'kit selles:3'],
      a: [
        'Ce test recherche du **sang invisible à l’œil nu** dans les selles. Le laboratoire vous remet le **kit de recueil**.',
        '- Avec le **test immunologique** (le plus utilisé), **aucun régime alimentaire** ni préparation n’est nécessaire.',
        '- Évitez la période des **règles** (et les 3 jours suivants) ; signalez des **hémorroïdes qui saignent** ou du sang dans les urines.',
        '- S’il y a un produit nettoyant dans la cuvette, tirez la chasse 2 à 3 fois avant le recueil. Recueillez les selles **sans urine ni eau** des toilettes.',
        '- Prélevez une **petite quantité** de selles avec la tige du tube, **selon la notice**, puis refermez bien le tube.',
        '- Notez nom, date et heure, et rapportez le tube **rapidement** (en général dans les **48 heures**).',
        '! Vous voyez du **sang rouge** dans les selles ou dans les toilettes ? Ce test n’est pas adapté : consultez votre médecin.',
        'Si le laboratoire vous remet un autre type de test, suivez les consignes de sa notice.'
      ],
      rel: ['calprotectine', 'copro', 'eps']
    },
    {
      id: 'hp', t: 'Helicobacter pylori (test respiratoire, antigène dans les selles)', c: 'Helicobacter pylori',
      k: ['!helicobacter:5', '!pylori:5', 'h pylori:5', 'hp:3', 'test respiratoire:4', 'breath test:4',
        'helikit:4', 'antigene helicobacter:5', 'ulcere:2', 'estomac:2', 'gastrite:2', 'ipp:3', 'omeprazole:3',
        'esomeprazole:3', 'pantoprazole:3', 'lansoprazole:3', 'rabeprazole:3', 'mopral:3', 'inexium:3'],
      a: [
        'Pour que le test soit fiable, arrêtez, **avec l’accord de votre médecin** :',
        '- les **IPP** (oméprazole, ésoméprazole, pantoprazole, lansoprazole, rabéprazole…) **2 semaines avant** ;',
        '- les **antibiotiques** et le **bismuth** **4 semaines avant**.',
        '- Contrôle après traitement : **au moins 4 semaines** après la fin des antibiotiques.',
        '- **Test respiratoire** : venez **à jeun depuis au moins 6 heures**, sans fumer ; prévoyez environ 30 minutes sur place.',
        '- **Antigène dans les selles** : petit échantillon de selles dans le flacon fourni, apporté rapidement.',
        '> Si l’arrêt des IPP est difficile, parlez-en à votre médecin : un autre traitement peut les remplacer pendant cette période.'
      ],
      rel: ['eps', 'copro', 'medicaments']
    },
    {
      id: 'calprotectine', t: 'Calprotectine fécale', c: 'Calprotectine',
      k: ['!calprotectine:6', 'calprotectine fecale:7', 'calpro:4', 'crohn:4', 'rectocolite:4', 'mici:5', 'inflammation intestin:5',
        'inflammation intestinale:5', 'colite:3'],
      a: [
        '- Les **anti-inflammatoires** (ibuprofène, naproxène…) et l’**aspirine** peuvent fausser le résultat : demandez à votre médecin s’il faut les arrêter (souvent **2 semaines avant**).',
        '- Selles recueillies dans un récipient propre, **sans urine ni eau des toilettes** ; une petite quantité dans le flacon fourni.',
        '- Notez **nom, date et heure** et apportez le flacon rapidement.',
        '- Pas de régime alimentaire particulier.'
      ],
      rel: ['copro', 'sang-selles', 'eps']
    },

    /* ----------------------------- HORMONES ---------------------------- */
    {
      id: 'cortisol', t: 'Cortisol (prise de sang)', c: 'Cortisol',
      k: ['!cortisol:4', 'cortisolemie:4', 'acth:3', 'cortisol 8h:5', 'cortisol matin:5', 'cortisol 16h:5',
        'cycle cortisol:5', 'surrenale:2', 'surrenales:2', 'cushing:2', 'addison:2', 'jeun:1',
        'كورتيزول:4', 'الكورتيزول:4', 'kortizol:4'],
      a: [
        '- Le cortisol varie au cours de la journée : prise de sang **le matin vers 8 h** (entre 7 h et 9 h), sauf autre heure prescrite (16 h, minuit…).',
        '- Venez **reposé** et restez **au calme 10 à 15 minutes** avant le prélèvement (évitez stress, course, effort).',
        '- **À jeun de préférence.**',
        '- Signalez **tous vos traitements**, surtout les **corticoïdes** (comprimés, injections, crèmes, sprays nasaux ou inhalés) et la **pilule** ou un traitement hormonal. Ne les arrêtez pas sans avis médical.',
        '- Signalez si vous **travaillez de nuit**.',
        'L’ACTH, souvent dosée en même temps, suit les mêmes consignes.'
      ],
      rel: ['freinage', 'cortisol-salive', 'urines24']
    },
    {
      id: 'freinage', t: 'Test de freinage à la dexaméthasone', c: 'Freinage dexaméthasone',
      k: ['!freinage:5', '!dexamethasone:5', 'test freinage:5', 'freinage minute:5', 'dectancyl:4', 'dexa:2',
        'suppression:2', 'cortisol apres dexamethasone:5', 'cortisol:1'],
      a: [
        '1. **La veille au soir, entre 23 h et minuit** : prenez la dose de dexaméthasone prescrite (souvent **1 mg**) avec un peu d’eau. **Notez l’heure exacte.**',
        '2. **Le lendemain matin à 8 h** : prise de sang pour le cortisol (à jeun de préférence).',
        '- Respectez bien les **horaires** : un décalage peut fausser le résultat.',
        '- Signalez vos traitements : **pilule**, œstrogènes, certains **antiépileptiques** ou antibiotiques peuvent modifier le test.',
        '- Pour un freinage sur plusieurs jours (autre protocole), suivez exactement la prescription.'
      ],
      rel: ['cortisol', 'cortisol-salive']
    },
    {
      id: 'cortisol-salive', t: 'Cortisol salivaire (salive de minuit)', c: 'Cortisol salivaire',
      k: ['!salivaire:4', '!salivette:5', 'salive:3', 'cortisol salive:5', 'cortisol salivaire:5',
        'cortisol minuit:5', 'minuit:2', 'coton:1.5', 'cortisol:1'],
      a: [
        'Recueil **à domicile**, à l’heure prescrite (souvent **à minuit**, ou entre 23 h et minuit), avec le tube **Salivette** remis par le laboratoire. Gardez votre routine habituelle.',
        '## Avant le recueil',
        '- **La veille** : évitez stress et effort intense ; **pas d’alcool** dans les 12 heures.',
        '- **3 heures avant** : ne mangez pas, ne fumez pas, pas de chewing-gum (un peu d’eau est permise).',
        '- **1 heure avant** : ne vous brossez pas les dents. **10 minutes avant** : rincez-vous la bouche à l’eau.',
        '- Évitez tout contact avec une crème ou un spray à la **cortisone** (mains, lèvres).',
        '## Le recueil',
        '- Placez le coton **sous la langue, sans le toucher avec les doigts**, 2 à 3 minutes, jusqu’à ce qu’il soit bien imbibé (sans le mâchouiller).',
        '- Remettez-le dans le tube, fermez et notez **date et heure**.',
        '- Gardez-le au **réfrigérateur** et apportez-le **le lendemain matin**.'
      ],
      rel: ['cortisol', 'freinage']
    },
    {
      id: 'prolactine', t: 'Prolactine', c: 'Prolactine',
      k: ['!prolactine:5', 'prl:3', 'galactorrhee:3', 'ecoulement sein:3', 'lait seins:3', 'jeun:1'],
      a: [
        '- Prise de sang **le matin** (de préférence entre 8 h et 10 h), **à jeun de préférence**.',
        '- Restez **au repos 15 à 20 minutes** au laboratoire avant le prélèvement ; évitez stress et effort.',
        '- Évitez une **stimulation des seins** (examen, tétée) juste avant ; signalez si vous **allaitez** ou êtes **enceinte**.',
        '- Signalez vos **médicaments** : certains (antinauséeux, neuroleptiques, antidépresseurs, œstrogènes…) augmentent la prolactine. Ne les arrêtez pas sans avis médical.'
      ],
      rel: ['hormones-f', 'thyroide', 'cortisol']
    },
    {
      id: 'hormones-f', t: 'Bilan hormonal féminin (FSH, LH, œstradiol, progestérone, AMH)', c: 'Hormones féminines',
      k: ['!fsh:4', '!lh:3', '!oestradiol:4', '!estradiol:4', '!progesterone:4', '!amh:4', 'hormone feminine:4',
        'hormones feminines:4', 'hormone:2', 'quel jour:3', 'jour regles:3', 'bilan hormonal:4', 'jour cycle:4', 'cycle:2', 'j2:2', 'j3:3', 'j5:2', 'j21:3',
        'j22:3', 'j23:2', 'regles:1.5', 'dernieres regles:3', 'ovulation:2', 'fertilite:2', 'infertilite:2',
        'menopause:2', 'e2:2', 'anti mullerienne:4', 'jeun:1'],
      a: [
        'Le **jour 1 (J1)** est le **premier jour des règles**.',
        '- **FSH, LH, œstradiol** : en général **entre J2 et J5** du cycle (souvent **J3**), le matin.',
        '- **Progestérone** : en général **vers J21–J22** pour un cycle de 28 jours (environ 7 jours avant les règles suivantes).',
        '- **AMH** : **n’importe quel jour** du cycle.',
        '- **Pas besoin d’être à jeun** pour ces hormones (sauf si d’autres analyses l’exigent).',
        '- Indiquez au laboratoire la **date de vos dernières règles**.',
        '- Sous **pilule** ou traitement hormonal : signalez-le ; ne l’arrêtez pas sans avis médical.',
        '> Cycle irrégulier ? Suivez le jour indiqué par votre médecin.'
      ],
      rel: ['prolactine', 'thyroide', 'hcg']
    },
    {
      id: 'thyroide', t: 'Thyroïde (TSH, T4, T3) et Levothyrox', c: 'Thyroïde, TSH',
      k: ['!tsh:4', '!thyroide:4', 't4:3', 't3:3', 'ft4:3', 'ft3:3', 't4 libre:4', 'levothyrox:4',
        'levothyroxine:4', 'l thyroxine:4', 'thyroxine:3', 'euthyrox:4', 'thyrox:3', 'hypothyroidie:3',
        'hyperthyroidie:3', 'thyroidienne:3', 'thyroidiennes:3', 'goitre:2', 'tpo:2', 'anti tpo:3', 'الغدة الدرقية:4', 'الدرقية:3', 'jeun:1'],
      a: [
        '- **Pas besoin d’être à jeun**, à n’importe quelle heure ; pour un suivi, venez si possible **à la même heure** à chaque contrôle.',
        '- Sous **Levothyrox / L-Thyroxine** : si la **T4** est dosée, faites la prise de sang **avant** votre comprimé du matin, puis prenez-le juste après.',
        '- Continuez votre traitement normalement (n’arrêtez rien sans avis médical).',
        '- Signalez la **biotine** (vitamine B8, compléments cheveux et ongles) : elle peut fausser les résultats.'
      ],
      rel: ['medicaments', 'hormones-f']
    },
    {
      id: 'testo', t: 'Testostérone', c: 'Testostérone',
      k: ['!testosterone:5', 'testo:3', 'androgene:2', 'androgenes:2', 'hormone masculine:4', 'libido:2',
        'shbg:3', 'jeun:1'],
      a: [
        '- Prise de sang **le matin, entre 7 h et 10 h** (taux le plus élevé), **à jeun de préférence**.',
        '- Signalez vos traitements (hormones, compléments, anabolisants).',
        '- Chez la femme : suivez le jour du cycle indiqué par le médecin (souvent en début de cycle).'
      ],
      rel: ['hormones-f', 'prolactine']
    },
    {
      id: 'renine', t: 'Rénine et aldostérone', c: 'Rénine, aldostérone',
      k: ['!renine:5', '!aldosterone:5', 'aldo:3', 'rapport aldosterone renine:6', 'rar:3', 'hyperaldosteronisme:5',
        'renine active:5'],
      a: [
        'Ce dosage demande des conditions précises :',
        '- **Le matin**, plus de **2 heures après le lever** (en étant debout ou assis), puis **assis 5 à 15 minutes** juste avant la prise de sang, sauf autre position prescrite.',
        '- **Alimentation normalement salée** les jours précédents : ni régime sans sel, ni excès.',
        '- **Médicaments** : beaucoup modifient le résultat (diurétiques, spironolactone, certains traitements de la tension…). Votre médecin peut demander d’en arrêter certains plusieurs semaines avant : **n’arrêtez jamais un traitement de vous-même**.',
        '- Apportez la **liste de vos médicaments** ; signalez une grossesse ou la prise de la pilule.'
      ],
      rel: ['cortisol', 'medicaments', 'horaire']
    },
    {
      id: 'pth', t: 'Calcium, phosphore et parathormone (PTH)', c: 'Calcium, PTH',
      k: ['!pth:5', 'parathormone:5', 'parathyroide:4', 'parathyroidien:4', 'calcium:3', 'calcemie:4', 'phosphore:3',
        'phosphoremie:4', 'phosphatemie:4', 'magnesium:3', 'magnesemie:4', 'bilan phosphocalcique:6',
        'phosphocalcique:5', 'jeun:1'],
      a: [
        '- Prise de sang **le matin, à jeun de préférence** (le phosphore varie après les repas et au cours de la journée).',
        '- Signalez vos **compléments** de calcium ou de vitamine D et vos traitements.',
        '- Souvent prescrits avec la **vitamine D** et la **créatinine**.'
      ],
      rel: ['vitamines', 'bilan-renal', 'jeun']
    },
    {
      id: 'hcg', t: 'Test de grossesse sanguin (bêta-HCG)', c: 'Test de grossesse',
      k: ['!hcg:4', 'beta hcg:5', 'bhcg:4', 'b hcg:4', 'test grossesse:5', 'teste grossesse:5', 'retard regles:4',
        'enceinte ou pas:4', 'grossesse:1', 'enceinte:1', 'تحليل الحمل:5', 'الحمل:2', 'test hamla:3'],
      a: [
        '- **Pas besoin d’être à jeun**, à n’importe quelle heure.',
        '- Fiable **dès le jour prévu des règles** (environ **14 jours après le rapport**).',
        '- Pour un suivi (dosages répétés à 48 heures d’intervalle), faites les prises de sang **dans le même laboratoire**.',
        '- Le délai du résultat vous est indiqué à l’accueil.'
      ],
      rel: ['grossesse', 'hormones-f']
    },

    /* -------------------------- AUTRES ANALYSES ------------------------ */
    {
      id: 'lipides', t: 'Bilan lipidique (cholestérol, triglycérides)', c: 'Cholestérol',
      k: ['!cholesterol:4', '!triglycerides:4', 'triglyceride:4', 'bilan lipidique:5', 'lipidique:4', 'hdl:3',
        'ldl:3', 'lipides:3', 'lipidogramme:4', 'eal:3', 'exploration anomalie lipidique:5', 'graisses sang:3',
        'gras sang:3', 'كوليسترول:4', 'الكوليسترول:4', 'الدهون:3', 'kolesterol:4', 'jeun:1'],
      a: [
        '- **À jeun depuis 12 heures** (eau autorisée) : dîner léger la veille.',
        '- **Pas d’alcool** dans les **48 heures** précédentes.',
        '- Gardez votre **alimentation habituelle** les jours précédents (ni régime, ni excès).',
        '- Continuez votre traitement (statine…) sauf avis contraire du médecin.'
      ],
      rel: ['jeun', 'glycemie', 'precautions']
    },
    {
      id: 'fer', t: 'Fer sérique et ferritine', c: 'Fer, ferritine',
      k: ['!fer:4', '!ferritine:4', 'fer serique:5', 'sideremie:4', 'coefficient saturation:4',
        'saturation transferrine:4', 'transferrine:3', 'anemie:2', 'carence fer:4', 'manque fer:4',
        'الحديد:4', 'jeun:1'],
      a: [
        '- **Fer sérique** (et coefficient de saturation) : prise de sang **le matin, à jeun**.',
        '- Vous prenez du **fer en comprimés** ? Signalez-le : votre médecin peut demander une pause de quelques jours avant le dosage.',
        '- **Ferritine** : pas besoin d’être à jeun, mais elle est souvent prescrite avec le fer : venez alors à jeun.'
      ],
      rel: ['sans-jeun', 'jeun']
    },
    {
      id: 'marqueurs', t: 'Marqueurs tumoraux (CA\u00a019-9, CA\u00a015-3, CA\u00a0125, ACE, AFP)', c: 'Marqueurs tumoraux',
      k: ['marqueurs tumoraux:6', 'marqueur tumoral:6', '!marqueur:3', 'marqueurs:3', 'ca 19 9:6', 'ca19 9:6', 'ca199:6',
        'ca 199:6', '19 9:4', 'ca 15 3:6', 'ca15 3:6', 'ca153:6', 'ca 153:6', '15 3:4', 'ca 125:6', 'ca125:6', '125:2.5',
        'ca 72 4:6', 'ca724:6', 'ace:4', 'cea:4', 'antigene carcino embryonnaire:6', 'carcino embryonnaire:5', 'afp:4',
        'alpha foeto proteine:6', 'alphafoetoproteine:6', 'alpha foetoproteine:6', 'cancer antigene:5',
        'antigene cancer:4', 'cancer:2', 'tumeur:2', 'tumoral:3'],
      a: [
        '- **Pas besoin d’être à jeun**, à n’importe quelle heure, sauf si d’autres analyses de l’ordonnance l’exigent.',
        '- **CA 125** : de préférence **en dehors des règles** (le taux peut augmenter pendant les règles et la grossesse). Signalez une grossesse.',
        '- **ACE** : signalez si vous **fumez**.',
        '- Signalez la **biotine** (compléments cheveux et ongles) : elle peut fausser certains dosages.',
        '- Pour un **suivi**, faites vos dosages **toujours dans le même laboratoire** : les résultats peuvent varier d’une technique à l’autre.',
        'Ces marqueurs servent surtout au suivi d’un traitement : un résultat isolé ne permet pas de poser un diagnostic. Parlez-en avec votre médecin.'
      ],
      rel: ['psa', 'resultats', 'interpretation']
    },
    {
      id: 'vitamines', t: 'Vitamines (D, B12, folates)', c: 'Vitamines',
      k: ['!vitamine:4', 'vitamines:4', 'vit:2', 'vitamine d:5', 'vit d:5', '25 oh:4', 'b12:4', 'vitamine b12:5',
        'cobalamine:4', 'folate:4', 'folates:4', 'b9:4', 'acide folique:4', 'folique:3', 'carence vitamine:5', 'jeun:1'],
      a: [
        '- **Vitamine D** : **pas besoin d’être à jeun**. Signalez les ampoules ou comprimés de vitamine D et la date de la dernière prise.',
        '- **Vitamine B12** : pas besoin d’être à jeun.',
        '- **Folates (vitamine B9)** : **à jeun de préférence** (un repas récent peut modifier le résultat).',
        '- Vous prenez des **compléments vitaminiques** ? Signalez-les : votre médecin peut demander une pause avant le dosage.',
        '- Signalez la **biotine** (vitamine B8) : elle peut fausser certains dosages.'
      ],
      rel: ['pth', 'fer', 'sans-jeun']
    },
    {
      id: 'acide-urique', t: 'Acide urique', c: 'Acide urique',
      k: ['acide urique:6', '!urique:4', 'uricemie:5', 'goutte:3', 'crise goutte:5', 'jeun:1'],
      a: [
        '- Prise de sang **le matin, à jeun de préférence**, au repos (évitez un effort intense la veille).',
        '- La veille : évitez l’**alcool** (bière comprise) et un repas très riche en **viande, abats ou fruits de mer**.',
        '- Signalez vos traitements (allopurinol, diurétiques…) ; ne les arrêtez pas sans avis médical.'
      ],
      rel: ['bilan-renal', 'bilan-hepatique', 'jeun']
    },
    {
      id: 'bilan-hepatique', t: 'Bilan du foie (transaminases, gamma-GT)', c: 'Bilan du foie',
      k: ['bilan hepatique:6', 'transaminases:5', 'transaminase:5', 'asat:5', 'alat:5', 'sgot:5', 'sgpt:5', 'tgo:4',
        'tgp:4', 'ggt:5', 'gamma gt:6', 'gammagt:5', 'bilirubine:5', 'phosphatases alcalines:5', 'foie:3',
        'fonction hepatique:6', 'jeun:1'],
      a: [
        '- **À jeun de préférence**, le matin.',
        '- **Pas d’alcool** dans les **48 heures** précédentes (il augmente notamment les gamma-GT).',
        '- Évitez un **effort intense** la veille.',
        '- Signalez vos **médicaments** (paracétamol, antiépileptiques…) ainsi que les **plantes et compléments**.'
      ],
      rel: ['precautions', 'lipides', 'jeun']
    },
    {
      id: 'bilan-renal', t: 'Bilan rénal (créatinine, urée, ionogramme)', c: 'Bilan rénal',
      k: ['bilan renal:6', 'fonction renale:6', '!creatinine:4', 'creatininemie:5', 'uree:4', 'uremie:4',
        'ionogramme:4', 'iono:3', 'potassium:3', 'kaliemie:4', 'sodium:3', 'natremie:4', 'dfg:4', 'debit filtration:5',
        'rein:2', 'reins:2', 'insuffisance renale:4'],
      a: [
        '- **Pas besoin d’être à jeun.**',
        '- La veille : évitez un repas **très riche en viande** et un **effort physique intense**, qui augmentent la créatinine.',
        '- Buvez normalement.',
        '- Signalez vos médicaments, notamment **diurétiques**, **anti-inflammatoires** et traitements de la tension.'
      ],
      rel: ['urines24', 'microalb', 'sans-jeun']
    },
    {
      id: 'cpk', t: 'CPK (enzymes musculaires)', c: 'CPK',
      k: ['!cpk:5', 'ck:4', 'creatine kinase:6', 'creatine phosphokinase:6', 'creatinine kinase:6', 'bilan musculaire:6',
        'enzymes musculaires:6', 'muscle:2', 'muscles:2', 'douleurs musculaires:4', 'crampes:2'],
      a: [
        '- **Pas de sport intense** ni de travail physique inhabituel dans les **48 à 72 heures** précédentes.',
        '- Signalez une **injection intramusculaire**, une chute ou un choc récents.',
        '- Signalez vos traitements, notamment les **statines** (contre le cholestérol).',
        '- Pas besoin d’être à jeun.'
      ],
      rel: ['precautions', 'lipides']
    },
    {
      id: 'electrophorese', t: 'Électrophorèse des protéines (et immunofixation)', c: 'Électrophorèse des protéines',
      k: ['electrophorese:3', 'electrophorese proteines:6', 'epp:5', 'immunofixation:5', 'immunoelectrophorese:5',
        'proteines sang:4', 'proteinogramme:5', 'gammaglobulines:4', 'pic monoclonal:5', 'myelome:4'],
      a: [
        '- **À jeun de préférence** : un repas gras peut gêner l’analyse.',
        '- Signalez une **infection récente** et vos traitements.'
      ],
      rel: ['electro-hb', 'sans-jeun']
    },
    {
      id: 'electro-hb', t: 'Électrophorèse de l’hémoglobine (thalassémie, drépanocytose)', c: 'Électrophorèse de l’hémoglobine',
      k: ['electrophorese hemoglobine:7', 'electrophorese hb:6', 'etude hemoglobine:5', 'thalassemie:5',
        'drepanocytose:5', 'hemoglobinopathie:5', 'hba2:5', 'anemie mediterraneenne:5', 'electrophorese:1',
        'hemoglobine:1'],
      a: [
        '- **Pas besoin d’être à jeun.**',
        '- Signalez une **transfusion** dans les **3 derniers mois** : elle fausserait le résultat.',
        '- Signalez un **traitement par le fer** en cours ou récent, une grossesse et les antécédents familiaux connus.',
        '- Elle est souvent prescrite avec une **NFS** et un **bilan du fer**.'
      ],
      rel: ['fer', 'sans-jeun', 'grossesse']
    },
    {
      id: 'serologies', t: 'Sérologies et dépistage (VIH, hépatites, syphilis…)', c: 'Sérologies, dépistage',
      k: ['!serologie:4', 'serologies:4', 'vih:5', 'hiv:5', 'sida:5', 'test vih:6', 'depistage vih:6', 'hepatite:4',
        'hepatites:4', 'hepatite b:5', 'hepatite c:5', 'ag hbs:5', 'hbs:4', 'vhc:4', 'vhb:4', 'syphilis:5', 'tpha:5',
        'vdrl:5', 'rapport non protege:6', 'rapport risque:5', 'prise risque:5', 'exposition:2', 'depistage:2',
        'toxoplasmose:2', 'rubeole:2', 'cmv:3', 'ebv:3', 'mononucleose:4', 'jeun:1'],
      a: [
        '- **Pas besoin d’être à jeun**, à n’importe quelle heure.',
        '- **Après un risque** (rapport non protégé, piqûre, contact avec du sang) : consultez un médecin **le plus vite possible, au mieux dans les 4 heures et au plus tard dans les 48 heures** ; un traitement préventif peut être proposé.',
        '- **Test VIH** : un test fait **6 semaines** après le risque permet en général de conclure ; un test plus précoce est possible mais devra être contrôlé.',
        '- Hépatites B et C, syphilis : le délai à respecter vous est indiqué par le médecin.',
        '- Pendant la grossesse (toxoplasmose, rubéole…), apportez vos **résultats précédents**.',
        'Vos résultats sont confidentiels.'
      ],
      rel: ['uretral', 'grossesse', 'contact']
    },
    {
      id: 'allergie', t: 'Bilan allergique (IgE)', c: 'Bilan allergique',
      k: ['!allergie:4', 'allergies:4', 'allergique:4', 'bilan allergique:6', 'test allergie:6', 'tests allergiques:6',
        'ige:4', 'ige totales:5', 'ige specifiques:6', 'phadiatop:6', 'trophatop:6', 'rast:4', 'antihistaminique:4',
        'antihistaminiques:4', 'aerius:4', 'xyzall:4', 'cetirizine:4', 'zyrtec:4', 'clarityne:4', 'desloratadine:4'],
      a: [
        '- **Pas besoin d’être à jeun.**',
        '- **Les antihistaminiques n’ont pas besoin d’être arrêtés** pour une prise de sang : ils ne modifient pas les IgE dans le sang (contrairement aux tests cutanés chez l’allergologue).',
        '- Continuez vos autres traitements habituels.',
        '- Signalez les allergies que vous suspectez (aliments, pollens, animaux…).'
      ],
      rel: ['sans-jeun', 'medicaments']
    },
    {
      id: 'psa', t: 'PSA (prostate)', c: 'PSA',
      k: ['!psa:5', 'prostate:3', 'antigene prostatique:5', 'psa libre:5', 'psa total:5', 'jeun:1'],
      a: [
        '- **Pas besoin d’être à jeun.**',
        '- Évitez dans les **48 heures** avant (idéalement quelques jours) : **éjaculation**, **vélo** ou moto.',
        '- Après un **toucher rectal**, une **biopsie**, une sonde urinaire ou une intervention sur la prostate : demandez à votre médecin le délai à respecter.',
        '- Signalez une **infection urinaire** ou une fièvre récente, et un traitement de la prostate (finastéride, dutastéride…).'
      ],
      rel: ['ecbu', 'sans-jeun']
    },
    {
      id: 'spermo', t: 'Spermogramme et spermoculture', c: 'Spermogramme',
      k: ['!spermogramme:5', '!spermoculture:5', 'spermocytogramme:5', 'sperme:3', 'fertilite homme:4',
        'fertilite masculine:4', 'abstinence:3', 'masturbation:3', 'ejaculat:2', 'recueil sperme:5'],
      a: [
        '- **Abstinence sexuelle de 2 à 7 jours** (idéalement 3 à 5 jours).',
        '- Recueil **au laboratoire**, dans une pièce dédiée ; renseignez-vous sur les horaires (rendez-vous conseillé).',
        '- Avant : **urinez**, lavez-vous les **mains** et le **gland** au savon, puis rincez bien.',
        '- Recueil par masturbation, **la totalité** de l’éjaculat dans le flacon stérile, **sans lubrifiant ni préservatif**.',
        '- Signalez une **fièvre** dans les 3 derniers mois, vos médicaments, et toute perte d’une partie du recueil.'
      ],
      rel: ['uretral', 'contact']
    },
    {
      id: 'pv', t: 'Prélèvement vaginal', c: 'Prélèvement vaginal',
      k: ['prelevement vaginal:5', '!vaginal:4', 'pv:2', 'pertes:2', 'pertes blanches:4', 'mycose:3',
        'vaginose:3', 'streptocoque b:4', 'strepto b:4', 'ovule:2', 'ovules:2', 'toilette intime:2',
        'cervico vaginal:4', 'auto prelevement:3', 'autoprelevement:3', 'vierge:3', 'hymen:3', 'jeune fille:1.5',
        'infection vaginale:4', 'demangeaisons vaginales:4', 'pv enceinte:4'],
      a: [
        '- **En dehors des règles**, sauf avis contraire du médecin.',
        '- Dans les **24 heures** avant : **pas de rapport sexuel**, **pas de toilette intime** ni de douche vaginale, **pas de crème, gel ou ovule**.',
        '- Idéalement **avant tout traitement antibiotique ou antifongique** (ovules compris) ; sinon, respectez le délai indiqué par votre médecin.',
        '- Le prélèvement est réalisé **au laboratoire** ; il est rapide et en général indolore.',
        '- **Jeune fille vierge** : signalez-le avant le prélèvement, qui est alors adapté (sans spéculum).',
        '- **Femme enceinte** (recherche du streptocoque B en fin de grossesse) : à la date fixée par le médecin, mêmes consignes.',
        '- Recherche de **Chlamydia ou de gonocoque** : un **auto-prélèvement vaginal** peut être proposé (écouvillon que vous introduisez vous-même, selon les explications du laboratoire).'
      ],
      rel: ['uretral', 'ecbu', 'grossesse']
    },
    {
      id: 'huhner', t: 'Test de Hühner (test post-coïtal)', c: 'Test de Hühner',
      k: ['!huhner:6', 'hahner:5', 'hunner:5', 'huner:5', 'test huhner:6', 'test post coital:6', 'post coital:6',
        'postcoital:6', 'glaire cervicale:5', 'glaire:2.5', 'test glaire:5', 'infertilite couple:4',
        'bilan infertilite couple:4'],
      a: [
        'Ce test étudie les spermatozoïdes dans la **glaire du col de l’utérus**, quelques heures après un rapport. Prenez **rendez-vous** : il se fait au moment de l’ovulation.',
        '- **Date** : fixée par votre médecin, juste avant l’ovulation (souvent **vers J12–J14** pour un cycle de 28 jours).',
        '- **Abstinence** : pas de rapport pendant **3 à 5 jours** avant le rapport du test.',
        '- **Rapport sexuel 6 à 12 heures avant** le prélèvement, **sans préservatif ni lubrifiant**.',
        '- **Après le rapport** : pas de toilette intime ni de douche vaginale, pas d’ovule ni de crème.',
        '- Le prélèvement de glaire se fait **au laboratoire**, comme un examen gynécologique ; il est rapide.',
        'Indiquez le jour du cycle, la durée de vos cycles, l’heure du rapport, la durée d’abstinence et un éventuel traitement de stimulation.'
      ],
      rel: ['spermo', 'hormones-f', 'contact']
    },
    {
      id: 'uretral', t: 'Prélèvement urétral et recherche d’IST', c: 'IST, prélèvement urétral',
      k: ['!uretral:4', 'prelevement uretral:5', '!ist:3', '!chlamydia:4', 'chlamydiae:4', 'gonocoque:4',
        'gonorrhee:4', 'mycoplasme:3', 'mycoplasmes:3', 'trichomonas:3', 'ecoulement:2', 'mst:3',
        'infection sexuellement transmissible:5', 'pcr urine:4', 'premier jet:3', 'uretre:3'],
      a: [
        '- **Prélèvement urétral (homme)** : n’urinez pas pendant **au moins 2 heures** avant (idéalement le matin, avant la première miction).',
        '- **Recherche par PCR sur les urines** (Chlamydia, gonocoque…) : recueillez le **premier jet** d’urine (environ 10 à 20 mL), **pas le milieu du jet**, au moins **1 heure** après avoir uriné.',
        '- Idéalement **avant tout antibiotique**.',
        '- Chez la femme, un **prélèvement vaginal** est souvent préféré : suivez l’ordonnance.'
      ],
      rel: ['pv', 'ecbu']
    },
    {
      id: 'ecbc', t: 'Crachats (ECBC, recherche de BK)', c: 'Crachats',
      k: ['!ecbc:4', '!crachat:4', 'crachats:4', 'expectoration:4', 'expectorations:4', 'bk:3', 'tuberculose:4',
        'mycobacterie:3', 'toux:2', 'tousser:2', 'sputum:3', 'البلغم:4'],
      a: [
        '- **Le matin au réveil**, avant de manger, après un simple **rinçage de la bouche à l’eau** (sans dentifrice).',
        '- Inspirez profondément et **toussez fort** pour ramener des crachats **venant des poumons** (pas de salive).',
        '- Crachez directement dans le **flacon stérile**, fermez-le et notez **nom, date et heure**.',
        '- Apportez-le **dans les 2 heures**.',
        '- **Recherche de BK (tuberculose)** : en général **3 matins de suite**, un flacon par jour.'
      ],
      rel: ['contact', 'horaire']
    },
    {
      id: 'gorge', t: 'Prélèvement de gorge (angine)', c: 'Prélèvement de gorge',
      k: ['!gorge:4', 'prelevement gorge:6', 'angine:4', 'mal gorge:4', 'pharyngite:4', 'amygdale:3', 'amygdales:3',
        'streptocoque gorge:6', 'test angine:5', 'frottis gorge:5', 'ecouvillon gorge:5'],
      a: [
        '- Pas de préparation particulière.',
        '- Idéalement **avant tout antibiotique** ; signalez un traitement déjà commencé.',
        '- Le prélèvement se fait **au laboratoire**, avec un écouvillon passé au fond de la gorge : il ne dure que quelques secondes et peut provoquer un réflexe nauséeux.'
      ],
      rel: ['ecbc', 'hemoculture', 'contact']
    },
    {
      id: 'mycologie', t: 'Examen mycologique : ongles, peau, cheveux', c: 'Mycologie (ongles, peau, cheveux)',
      k: ['!mycologie:5', 'mycologique:5', 'examen mycologique:6', 'champignon:4', 'champignons:4', 'mycose ongle:6',
        'mycose ongles:6', 'mycose peau:6', 'mycose pied:6', 'ongle:3', 'ongles:3', 'onychomycose:6', 'teigne:5',
        'cuir chevelu:5', 'phanere:5', 'phaneres:5', 'cheveux:3', 'cheveu:3', 'mycose cheveux:6', 'mycose cuir chevelu:6',
        'plaque cheveux:4', 'chute cheveux:2.5', 'barbe:2.5', 'poils:2', 'pied athlete:5', 'intertrigo:4', 'pityriasis:4',
        'dermatophyte:5', 'prelevement ongle:6', 'mycose:2'],
      a: [
        'Le prélèvement (ongle, squames de peau ou cheveux) se fait **au laboratoire** ; il est rapide et en général indolore.',
        '- À faire **avant tout traitement antifongique**, ou après une pause, avec l’accord de votre médecin : **15 jours** sans crème, poudre, spray ou shampooing antifongique ; **1 à 3 mois** sans comprimés antifongiques (selon le médicament) ; **3 mois** sans vernis antifongique.',
        '- Signalez les traitements déjà pris ou appliqués.',
        '## Ongles',
        '- **Pas de vernis** (même non médicamenteux) depuis au moins **48 heures**.',
        '- Ne coupez pas les ongles atteints dans les jours qui précèdent : il faut de la matière à prélever.',
        '- Le jour du prélèvement, lavez les mains ou les pieds à l’eau et au savon, sans crème ensuite.',
        '## Peau',
        '- Toilette normale à l’eau et au savon le jour du prélèvement ; **pas de crème, de poudre ni de soin** sur la zone.',
        '## Cheveux et cuir chevelu (teigne)',
        '- Évitez de couper ou de raser les cheveux de la zone atteinte : le laboratoire prélève les **cheveux cassés ou ternes** et les squames.',
        '- Signalez les produits mis sur les cheveux (huile, henné, lotion, gel).',
        '- Chez l’enfant, signalez si d’autres personnes de la famille ou un animal ont des plaques.'
      ],
      rel: ['pv', 'contact']
    },
    {
      id: 'hemoculture', t: 'Hémocultures', c: 'Hémocultures',
      k: ['!hemoculture:6', 'hemocultures:6', 'fievre frissons:4', 'frissons:3', 'septicemie:5', 'bacteriemie:5',
        'infection sang:5', 'sang infection:4'],
      a: [
        '- Prélèvement de sang dans des **flacons spéciaux**, souvent **plusieurs** (2 ou plus), au laboratoire ou par un infirmier.',
        '- **De préférence avant tout antibiotique** : prévenez si vous en avez déjà commencé un.',
        '- Souvent demandées en cas de **fièvre ou de frissons** : signalez votre température et l’heure des frissons.',
        '- **Pas besoin d’être à jeun.**',
        '! Fièvre élevée avec malaise, confusion ou difficulté à respirer : consultez en urgence (**{urgence}**).'
      ],
      rel: ['gorge', 'contact']
    },
    {
      id: 'inr', t: 'TP / INR (anticoagulant AVK)', c: 'INR, anticoagulant',
      k: ['!inr:4', 'tp:2.5', 'taux prothrombine:5', 'prothrombine:4', 'avk:4', 'sintrom:4', 'acenocoumarol:4',
        'coumadine:4', 'warfarine:4', 'previscan:4', 'anticoagulant:3', 'anticoagulants:3', 'fluidifiant:2',
        'tca:2', 'xarelto:3', 'eliquis:3', 'pradaxa:3', 'jeun:1'],
      a: [
        '- **Pas besoin d’être à jeun.**',
        '- Prenez votre AVK (Sintrom, Coumadine, Préviscan, warfarine…) **comme d’habitude**, en général le soir ; prise de sang de préférence **le matin**.',
        '- Indiquez **le nom du médicament, la dose, l’heure de la dernière prise** et votre **INR cible** ; apportez votre carnet de suivi.',
        '- Signalez tout **nouveau médicament** (antibiotique…) ou changement de dose.',
        '- Après la prise de sang, **appuyez 5 minutes**.',
        '> Anticoagulants directs (Xarelto, Eliquis, Pradaxa…) : l’INR ne sert pas à leur suivi ; suivez l’ordonnance.'
      ],
      rel: ['medicaments', 'apres', 'sans-jeun']
    },
    {
      id: 'medoc-dosage', t: 'Dosage d’un médicament dans le sang', c: 'Dosage de médicament',
      k: ['dosage medicament:5', 'dosage medicaments:5', 'taux residuel:5', 'residuel:3', 'taux medicament:4',
        'depakine:4', 'valproate:4', 'acide valproique:4', 'lithium:4', 'teralithe:4', 'tegretol:4',
        'carbamazepine:4', 'digoxine:4', 'ciclosporine:4', 'tacrolimus:4', 'phenobarbital:4', 'gardenal:4',
        'vancomycine:3', 'gentamicine:3', 'antiepileptique:3', 'concentration medicament:4'],
      a: [
        '- En général, prise de sang **juste avant la prise suivante** (taux « résiduel »), le matin avant le comprimé.',
        '- **Lithium** : **12 heures** après la dernière prise.',
        '- Notez **la dose et l’heure de la dernière prise** et indiquez-les au laboratoire.',
        '- Pour certains médicaments (antibiotiques à l’hôpital…), les horaires précis sont indiqués sur l’ordonnance.'
      ],
      rel: ['medicaments', 'horaire']
    },

    /* -------------------------- INFOS PRATIQUES ------------------------ */
    {
      id: 'contact', t: 'Horaires, adresse et contact', c: 'Horaires et contact',
      k: ['!horaire:3', '!horaires:3', 'heures ouverture:5', 'heure ouverture:5', 'quelle heure ouvrez:5',
        'ouvrez:3', 'ouvre:2.5', 'ouvert:2.5', 'ouverture:3', 'fermez:3', 'ferme:2', 'fermeture:3', 'samedi:2',
        'dimanche:2', 'jours feries:3', 'ferie:3', 'aid:2.5', 'eid:2.5', 'adresse:3', 'google maps:4', 'maps:3', 'carte:1.5',
        'plan:2', 'route sefrou:4', 'sefrou:2', 'moulay rachid:4', 'situe:2', 'localisation:3', 'itineraire:3',
        'trouver laboratoire:4', 'trouve laboratoire:4', 'trouve labo:4', 'trouve:1.5', 'acces:2', 'telephone:3', 'numero:2.5', 'appeler:2.5', 'whatsapp:3', 'contact:3',
        'contacter:3', 'joindre:3', 'parler quelqu un:4', 'parler humain:4', 'humain:2', 'conseiller:2',
        'biologiste:2.5', 'rendez vous:2', 'rdv:2', 'العنوان:4', 'الهاتف:4', 'رقم:3', 'واتساب:4', 'فين:2',
        'mnin:2'],
      a: function (cfg) {
        var L = ['**' + cfg.labName + '**, ' + cfg.city];
        L.push('- **Adresse** : ' + (cfg.address || '[adresse à compléter]'));
        if (cfg.mapsUrl) L.push('- **Plan** : [ouvrir dans Google Maps](' + cfg.mapsUrl + ')');
        var h = cfg.hours;
        if (typeof h === 'string') h = [h];
        if (h && h.length) {
          L.push('## Horaires');
          for (var i = 0; i < h.length; i++) L.push('- ' + h[i]);
        }
        L.push('## Nous joindre');
        if (cfg.whatsapp) L.push('- **WhatsApp** : [' + nb(cfg.whatsapp) + '](https://wa.me/' + intlDigits(cfg.whatsapp) + ')');
        if (cfg.phone) L.push('- **Téléphone** : [' + nb(cfg.phone) + '](tel:+' + intlDigits(cfg.phone) + ')');
        if (cfg.email) L.push('- **E-mail** : [' + cfg.email + '](mailto:' + cfg.email + ')');
        return L;
      },
      rel: ['documents', 'tarifs', 'resultats']
    },
    {
      id: 'documents', t: 'Documents à apporter', c: 'Documents à apporter',
      k: ['!documents:3', 'document:3', 'papiers:3', 'apporter:2', 'ramener:2', 'emmener:1.5', 'ordonnance:2',
        'cin:3', 'carte identite:3', 'piece identite:3', 'carte cnss:3', 'cnss:2', 'cnops:2', 'amo:2',
        'mutuelle:2', 'assurance:2', 'feuille soins:3', 'carnet sante:2'],
      a: [
        '- Votre **ordonnance** (originale) ;',
        '- Votre **pièce d’identité** (CIN) ;',
        '- Votre **carte ou attestation** de couverture : CNSS, CNOPS, AMO, mutuelle ou assurance ;',
        '- La **liste de vos médicaments** et vos **résultats précédents** (pour comparaison) ;',
        '- Pour un enfant : son **carnet de santé**.'
      ],
      rel: ['tarifs', 'contact', 'precautions']
    },
    {
      id: 'tarifs', t: 'Tarifs et prise en charge', c: 'Tarifs',
      k: ['!tarif:4', '!tarifs:4', '!prix:4', 'combien coute:5', 'coute:2.5', 'cout:2.5', 'payer:2',
        'paiement:2', 'devis:3', 'rembourse:3', 'remboursement:3', 'prise charge:3', 'tiers payant:4',
        'شحال:4', 'الثمن:4', 'ch7al:4', 'chhal:4', 'taman:4', 'thaman:4'],
      a: [
        '- Le prix dépend des **analyses prescrites** et de votre **couverture** (CNSS, CNOPS, AMO, mutuelle ou assurance).',
        '- Pour connaître le montant avant de venir, contactez le laboratoire avec votre ordonnance : {contact}.',
        '- Apportez votre carte ou attestation de couverture pour la **prise en charge**.'
      ],
      rel: ['documents', 'contact']
    },
    {
      id: 'resultats', t: 'Délai et remise des résultats', c: 'Résultats',
      k: ['!resultats:3.5', '!resultat:3.5', 'delai:2.5', 'delai resultats:5', 'quand resultats:5',
        'combien temps resultats:5', 'recuperer resultats:5', 'recuperer:2', 'retirer:2', 'en ligne:2.5',
        'internet:2', 'envoyer resultats:4', 'envoi resultats:5', 'resultats mail:6', 'resultats email:6', 'mail:3', 'email:3.5',
        'e mail:3.5', 'courriel:3', 'par mail:4', 'resultats medecin:5', 'sur place:2', 'remise:2.5', 'pret:1.5',
        'النتيجة:4', 'النتائج:4', 'natija:4'],
      a: function (cfg) {
        return [
          '- Le **délai dépend de l’analyse** : la plupart des analyses courantes sont rapides, certaines analyses spécialisées demandent plusieurs jours.',
          '- Le délai et le mode de remise vous sont indiqués **à l’accueil**, lors du prélèvement.',
          cfg.resultsInfo ? '- ' + cfg.resultsInfo : '',
          '- Pour toute question : {contact}.'
        ];
      },
      rel: ['interpretation', 'contact']
    },
    {
      id: 'interpretation', t: 'Comprendre mes résultats', c: 'Comprendre mes résultats',
      k: ['interpreter:4', 'interpretation:4', 'expliquer resultats:5', 'comprendre resultats:5', 'anormal:3',
        'valeurs normales:4', 'positif:2', 'negatif:2', 'que signifie:3', 'veut dire:2'],
      a: [
        'Je ne peux pas interpréter vos résultats : leur signification dépend de votre situation (âge, traitements, symptômes…).',
        '- Votre **médecin** est la personne la mieux placée pour vous les expliquer.',
        '- Le **biologiste** du laboratoire peut aussi répondre à vos questions : {contact}.',
        '! Vous vous sentez mal ? Consultez un médecin. En cas d’urgence, appelez le **{urgence}**.'
      ],
      rel: ['resultats', 'contact']
    },
    {
      id: 'domicile', t: 'Prélèvement à domicile', c: 'Prélèvement à domicile',
      k: ['!domicile:4', 'maison:2', 'se deplacer:3', 'deplacer:2', 'personne agee:2', 'alite:2', 'handicape:2',
        'venir chez moi:5', 'chez moi:3', 'sur appel:3', 'domicile appel:5',
        'f dar:3', 'fdar:3', 'الدار:3', 'المنزل:3', 'البيت:3'],
      a: function (cfg) {
        return [
          cfg.homeSampling || 'Pour savoir si un prélèvement à domicile est possible et à quelles conditions, contactez le laboratoire.',
          '- Pour le rendez-vous : {contact}.',
          '- Préparez l’ordonnance, la carte ou l’attestation de couverture et, si besoin, le matériel de recueil (urines, selles) remis par le laboratoire.',
          '- Les consignes de préparation (jeûne, heure du prélèvement, médicaments) sont **les mêmes qu’au laboratoire**.'
        ];
      },
      rel: ['contact', 'documents']
    },
    {
      id: 'enfant', t: 'Prise de sang chez l’enfant et le bébé', c: 'Enfant, bébé',
      k: ['!enfant:3', 'enfants:3', 'bebe:2', 'nourrisson:1.5', 'fils:1.5', 'fille:1.5', 'prise sang enfant:4',
        'prise sang bebe:4', 'biberon:2', 'tetee:2', 'allaitement:1', 'emla:3', 'patch anesthesiant:4',
        'creme anesthesiante:4', 'anesthesiant:3', 'jeune enfant:3', 'jeun:1', 'طفل:3', 'الطفل:3', 'ولدي:3',
        'بنتي:3', 'weldi:3', 'benti:3', 'drari:2'],
      a: [
        '- **Jeûne** : uniquement si l’analyse l’exige. Chez le **nourrisson**, ne prolongez pas le jeûne sans avis médical : venez de préférence **à l’heure de la tétée ou du biberon** et donnez-le juste après la prise de sang. Chez l’enfant plus grand, le jeûne de la nuit suffit en général.',
        '- Apportez le **carnet de santé**, un biberon ou un goûter pour après, et son doudou.',
        '- **Crème ou patch anesthésiant** : demandez conseil à votre médecin ou à votre pharmacien ; il se pose environ **1 heure avant** (selon la notice).',
        '- Expliquez simplement ce qui va se passer et restez près de lui pendant le prélèvement.',
        'Recueil d’urines chez le bébé : voir « ECBU bébé ».'
      ],
      n: ['selle', 'urine', 'urinaire', 'poche', 'scotch', 'oxyure', 'ecbu'],
      rel: ['ecbu-bebe', 'peur', 'jeun']
    },
    {
      id: 'grossesse', t: 'Femme enceinte : analyses et précautions', c: 'Femme enceinte',
      k: ['!enceinte:3', 'grossesse:2.5', 'femme enceinte:1', 'suivi grossesse:4', 'bilan grossesse:4',
        'toxoplasmose:1.5', 'toxo:1.5', 'rubeole:1.5', 'jeun:1', 'حامل:4', 'hamla:4'],
      a: [
        '- La plupart des analyses de suivi (NFS, sérologies **toxoplasmose** et **rubéole**, groupe sanguin, RAI…) **ne demandent pas d’être à jeun**.',
        '- **Glycémie à jeun** et **HGPO** : à jeun (voir « HGPO grossesse »).',
        '- **Signalez votre grossesse** au préleveur et apportez vos **résultats précédents**, notamment la sérologie toxoplasmose.',
        '- ECBU pendant la grossesse : même méthode que pour l’adulte (milieu du jet).'
      ],
      rel: ['hgpo-grossesse', 'hcg', 'ecbu']
    },
    {
      id: 'apres', t: 'Après la prise de sang', c: 'Après la prise de sang',
      k: ['apres prise sang:5', 'apres prelevement:5', 'apres piqure:4', 'pansement:3', 'bleu:3', 'hematome:4',
        'bras:2', 'saigne:2.5', 'saignement:2.5', 'appuyer:2', 'compresser:2', 'coude:2', 'gonfle:2.5',
        'gonflement:2.5', 'douleur bras:4', 'porter charge:3'],
      a: [
        '- **Appuyez fermement 2 à 3 minutes** sur le point de piqûre, bras tendu (sans plier le coude) ; **5 minutes** si vous prenez un anticoagulant ou de l’aspirine.',
        '- Gardez le pansement **environ 1 heure** et évitez de porter des charges lourdes avec ce bras pendant quelques heures.',
        '- Un **bleu** peut apparaître : il disparaît en quelques jours.',
        '- Si vous étiez à jeun, **mangez** quelque chose après le prélèvement.',
        '! Gonflement important, douleur qui augmente ou saignement qui ne s’arrête pas : contactez le laboratoire ou un médecin.'
      ],
      rel: ['peur', 'inr', 'precautions']
    },
    {
      id: 'peur', t: 'Peur des piqûres, risque de malaise', c: 'Peur, malaise',
      k: ['!peur:3', 'angoisse:2.5', 'stresse:2', 'phobie:3', 'aiguille:3', 'aiguilles:3', 'piqure:2',
        'malaise:3', 'evanouir:3', 'evanoui:3', 'tourner tete:3', 'tete tourne:3', 'vertige:2.5', 'fait mal:3',
        'douleur piqure:4', 'mal piqure:3', 'خايف:3', 'خوف:3'],
      a: [
        '- **Prévenez le préleveur** : le prélèvement peut se faire **allongé**.',
        '- Buvez un verre d’**eau** avant de venir (permis même à jeun) : les veines sont plus faciles à piquer.',
        '- Respirez calmement et regardez ailleurs ; la piqûre ne dure que quelques secondes.',
        '- Vous avez déjà fait un **malaise** lors d’une prise de sang ? Dites-le **avant**.',
        '- Après, restez assis quelques minutes et mangez si vous étiez à jeun.'
      ],
      rel: ['apres', 'enfant', 'precautions']
    },
    {
      id: 'ramadan', t: 'Analyses pendant le Ramadan', c: 'Ramadan',
      k: ['!ramadan:5', 'رمضان:5', 'ramdan:5', 'shour:4', 'sohour:4', 'suhur:4', 'ftour:3', 'iftar:3',
        'rompre jeune:4', 'rompt jeune:4', 'casser jeune:4', 'casse jeune:4', 'jeune ramadan:5'],
      a: [
        '- Pour une analyse **à jeun**, le prélèvement convient s’il a lieu **au moins 8 heures après le s’hour** (12 heures pour un bilan lipidique).',
        '- Signalez au préleveur que vous jeûnez : l’absence de boisson peut modifier légèrement certains résultats.',
        '- **Patients diabétiques** ou sous traitement : demandez conseil à votre médecin avant le Ramadan, y compris pour l’organisation des analyses.',
        '- Renseignez-vous sur les horaires du laboratoire pendant le Ramadan : {contact}.',
        'Pour les questions religieuses (rupture du jeûne), référez-vous à une autorité religieuse.'
      ],
      rel: ['jeun', 'glycemie', 'contact']
    }
  ];

  /* Réponses de conversation (hors fiches) */
  var TXT = {
    greet: function (cfg) {
      return ['Bonjour, je suis l’assistant du **' + cfg.labName + '**. Je réponds à vos questions sur la **préparation de vos analyses** : jeûne, glycémie et HGPO, O’Sullivan, ECBU, selles et test FOB, cortisol, marqueurs tumoraux, mycologie…',
        'Choisissez un sujet ou écrivez votre question.'];
    },
    hello: ['Bonjour ! Écrivez votre question ou choisissez un sujet.'],
    thanks: ['Avec plaisir. Avez-vous une autre question ?'],
    bye: ['Au revoir, bonne journée !'],
    who: function (cfg) {
      return ['Je suis l’assistant automatique du **' + cfg.labName + '**. Je réponds aux questions fréquentes sur la préparation des analyses et des prélèvements.',
        'Je ne remplace pas l’avis de votre médecin ni celui du biologiste.'];
    },
    menu: ['Choisissez un sujet :'],
    cats: ['Toutes les rubriques :'],
    suggest: ['Votre question concerne-t-elle l’un de ces sujets ?'],
    fallback: ['Je n’ai pas trouvé de réponse précise à cette question.',
      'Essayez avec un mot-clé (par exemple « à jeun », « ECBU bébé », « selles », « cortisol ») ou choisissez un sujet ci-dessous.',
      'Vous pouvez aussi contacter le laboratoire : {contact}.'],
    emergency: ['!! **Urgence médicale : appelez immédiatement le {urgence} (SAMU)** ou le **15** (Protection civile).',
      'Cet assistant ne peut pas gérer une urgence.',
      'Pour une **analyse urgente**, contactez directement le laboratoire : {contact}.']
  };

  /* ======================================================================
   * 3. MOTEUR DE RÉPONSE (correspondance par mots-clés, tolérante aux fautes)
   * ====================================================================== */
  var CONF = 2;   // score minimal pour répondre directement
  var LOW = 1;    // score minimal pour proposer des sujets

  var EMERGENCY = ['douleur thoracique', 'douleur a la poitrine', 'douleur poitrine', 'mal a la poitrine',
    'difficulte a respirer', 'difficultes a respirer', 'du mal a respirer', 'mal a respirer', 'respire mal',
    'n arrive pas a respirer', 'ne respire plus', 'etouffe', 'etouffement', 'inconscient', 'inconsciente',
    'perte de connaissance', 'convulsion', 'convulsions', 'convulse', 'avc', 'paralysie', 'hemorragie',
    'crise cardiaque', 'infarctus', 'urgence', 'urgences', 'urgent', 'urgente', 'samu', 'ambulance',
    'اسعاف', 'الاسعاف', 'مستعجل', 'طوارئ', 'الطوارئ'];
  var INTERP = ['interpreter', 'interpretation', 'interpretez', 'interprete', 'expliquer mes resultats',
    'expliquer mon resultat', 'comprendre mes resultats', 'comprendre mon resultat', 'mes resultats sont',
    'mon resultat est', 'resultat est', 'resultats sont', 'positif', 'positive', 'negatif', 'negative',
    'anormal', 'anormale', 'anormaux', 'trop eleve', 'trop elevee', 'trop haut', 'trop bas', 'trop basse',
    'taux eleve', 'taux bas', 'hors norme', 'hors normes', 'que signifie', 'ca veut dire', 'veut dire quoi',
    'c est grave', 'est ce grave', 'est grave', 'valeurs normales', 'valeur normale'];
  var PREP = ['jeun', 'avant', 'comment', 'recueil', 'recueillir', 'preparer', 'preparation', 'heure', 'poche',
    'flacon', 'quand', 'delai', 'recuperer', 'retirer', 'en ligne', 'faut il', 'dois je', 'combien de temps'];
  var GREET = ['bonjour', 'bonsoir', 'salut', 'slt', 'salam', 'slm', 'salamou alaykoum', 'salam alikoum',
    'salamo alikom', 'assalamou alaikoum', 'hello', 'hi', 'hey', 'coucou', 'bjr', 'labas',
    'السلام عليكم', 'سلام', 'مرحبا', 'اهلا', 'ahlan', 'marhaba'];
  var THANKS = ['merci', 'mrc', 'thanks', 'thank you', 'shukran', 'chokran', 'choukran', 'chokrane', 'شكرا',
    'ok', 'okay', 'd accord', 'daccord', 'super', 'parfait', 'genial', 'top', 'cool', 'tres bien'];
  var BYE = ['au revoir', 'bye', 'bslama', 'beslama', 'bslema', 'a bientot', 'bonne journee', 'bonne soiree',
    'bonne nuit', 'مع السلامه', 'بسلامه'];
  var WHO = ['qui es tu', 'qui etes vous', 'tu es qui', 'vous etes qui', 't es qui', 'es tu un robot',
    'etes vous un robot', 'robot', 'chatbot', 'intelligence artificielle'];
  var MENU_WORDS = ['menu', 'aide', 'help', 'sujets', 'sujet', 'rubriques', 'rubrique', 'accueil', 'debut',
    'commencer', 'liste', 'options'];

  var STOP = {};
  var VOCAB = {};
  var BYID = {};
  var CAT_OF = {};

  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (s.normalize) s = s.normalize('NFD');
    return s.replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625]/g, '\u0627')
      .replace(/\u0649/g, '\u064a')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0153/g, 'oe').replace(/\u00e6/g, 'ae')
      .replace(/(\d+)\s*(?:h|heures?)(?![a-z])/g, '$1h')
      .replace(/[^a-z0-9\u0621-\u064a]+/g, ' ')
      .replace(/^\s+|\s+$/g, '');
  }

  function stem(t) {
    if (t.length >= 4 && t.charAt(0) === '\u0627' && t.charAt(1) === '\u0644') return t.slice(2); // article « ال »
    if (t.length > 3 && /[a-z][sx]$/.test(t)) return t.slice(0, -1);                               // pluriel
    return t;
  }

  // Synonymes ramenés à un même mot (jeûne en français, darija et arabe)
  var SYN = { jeune: 'jeun', jeuner: 'jeun', rri9: 'jeun', ri9: 'jeun', sayem: 'jeun', sayma: 'jeun' };
  SYN['\u0635\u0627\u064a\u0645'] = 'jeun'; // صايم / صائم
  SYN['\u0631\u064a\u0642'] = 'jeun';         // (ال)ريق

  function tokens(text) {
    var parts = norm(text).split(' '), out = [];
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i];
      if (!t || STOP[t]) continue;
      t = stem(t);
      out.push(SYN[t] || t);
    }
    return out;
  }

  (function initStop() {
    var words = ('le la les l un une des du de d a au aux en et ou je j me m mon ma mes ton ta tes son sa ses ' +
      'il elle on nous vous ils elles ce c cet cette ces qui que qu est es suis sont etre ai as avez avoir pour ' +
      'par sur avec dans y t s n ne se lui leur leurs moi toi svp stp ' +
      'على في من عن الى إلى و واش شنو هل ما').split(' ');
    for (var i = 0; i < words.length; i++) {
      var w = norm(words[i]);
      if (w) STOP[w] = 1;
    }
  })();

  function prepKw(raw) {
    var s = String(raw), strong = false, w = null, m;
    if (s.charAt(0) === '!') { strong = true; s = s.slice(1); }
    m = /:(\d+(?:\.\d+)?)$/.exec(s);
    if (m) { w = parseFloat(m[1]); s = s.slice(0, m.index); }
    var toks = tokens(s);
    if (!toks.length) return null;
    if (w === null) w = (strong ? 3 : 1) + (toks.length - 1);
    return { toks: toks, key: toks.join(' '), w: w };
  }

  function prepare() {
    var i, j;
    for (i = 0; i < CATS.length; i++) {
      for (j = 0; j < CATS[i].ids.length; j++) CAT_OF[CATS[i].ids[j]] = CATS[i];
    }
    for (i = 0; i < KB.length; i++) {
      var e = KB[i], seen = {}, kw = [], src = e.k || [];
      BYID[e.id] = e;
      e._cat = CAT_OF[e.id] || null;
      for (j = 0; j < src.length; j++) {
        var p = prepKw(src[j]);
        if (!p) continue;
        for (var v = 0; v < p.toks.length; v++) VOCAB[p.toks[v]] = 1;
        if (seen[p.key] !== undefined) {
          if (p.w > kw[seen[p.key]].w) kw[seen[p.key]].w = p.w;
          continue;
        }
        seen[p.key] = kw.length;
        kw.push(p);
      }
      e._kw = kw;
      e._neg = [];
      for (j = 0; e.n && j < e.n.length; j++) {
        var nk = tokens(e.n[j]).join(' ');
        if (nk) e._neg.push(nk);
      }
    }
  }

  // Distance d'édition (Damerau, version « alignement optimal ») avec arrêt anticipé
  function dist(a, b, max) {
    var la = a.length, lb = b.length, i, j;
    if (Math.abs(la - lb) > max) return max + 1;
    var p2 = null, p1 = [], cur;
    for (j = 0; j <= lb; j++) p1[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= lb; j++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        var v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + cost);
        if (p2 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) {
          v = Math.min(v, p2[j - 2] + 1);
        }
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      p2 = p1;
      p1 = cur;
    }
    return p1[lb];
  }

  function query(text) {
    var list = tokens(text), set = {};
    for (var i = 0; i < list.length; i++) set[list[i]] = 1;
    return { list: list, set: set, padded: ' ' + list.join(' ') + ' ', last: list.length ? list[list.length - 1] : '' };
  }

  function tokenMatch(q, kt, partial) {
    if (q.set[kt]) return 1;
    if (partial && q.last.length >= 3 && kt.length > q.last.length && kt.indexOf(q.last) === 0) return 0.6;
    if (kt.length < 5) return 0;
    var max = kt.length >= 8 ? 2 : 1;
    for (var i = 0; i < q.list.length; i++) {
      var t = q.list[i];
      if (t.length < 5 || VOCAB[t] || t.charAt(0) !== kt.charAt(0)) continue;
      if (dist(t, kt, max) <= max) return 0.7;
    }
    return 0;
  }

  function scoreEntry(e, q, partial) {
    var s = 0, n = 0, i;
    for (i = 0; i < e._kw.length; i++) {
      var k = e._kw[i];
      if (k.toks.length > 1) {
        if (q.padded.indexOf(' ' + k.key + ' ') >= 0) { s += k.w; n++; }
      } else {
        var m = tokenMatch(q, k.toks[0], partial);
        if (m) { s += k.w * m; n++; }
      }
    }
    for (i = 0; i < e._neg.length; i++) {
      if (q.padded.indexOf(' ' + e._neg[i] + ' ') >= 0) s -= 3;
    }
    return { s: s, n: n };
  }

  function rank(q, partial) {
    var out = [];
    if (!q.list.length) return out;
    for (var i = 0; i < KB.length; i++) {
      var r = scoreEntry(KB[i], q, partial);
      if (r.s > 0) out.push({ e: KB[i], s: Math.round(r.s * 100) / 100, n: r.n, i: i });
    }
    out.sort(function (a, b) { return (b.s - a.s) || (b.n - a.n) || (a.i - b.i); });
    return out;
  }

  function hasAny(padded, list) {
    for (var i = 0; i < list.length; i++) {
      if (padded.indexOf(' ' + list[i] + ' ') >= 0) return true;
    }
    return false;
  }

  function altsOf(r) {
    var out = [];
    for (var i = 1; i < r.length && out.length < 2; i++) {
      if (r[i].s >= CONF && r[i].s >= r[0].s * 0.6) out.push(r[i].e.id);
    }
    return out;
  }

  // Analyse une question et décide du type de réponse
  function respond(text, ctx) {
    ctx = ctx || {};
    var nt = norm(text), padded = ' ' + nt + ' ';
    if (!nt) return { kind: 'menu' };
    if (hasAny(padded, EMERGENCY)) return { kind: 'emergency' };

    var q = query(text);
    if (hasAny(padded, INTERP) && !hasAny(padded, PREP)) {
      var ri = rank(q), alts = [];
      for (var x = 0; x < ri.length && alts.length < 2; x++) {
        if (ri[x].s >= CONF && ri[x].e.id !== 'interpretation') alts.push(ri[x].e.id);
      }
      return { kind: 'entry', id: 'interpretation', alts: alts };
    }
    for (var m = 0; m < MENU_WORDS.length; m++) if (nt === MENU_WORDS[m]) return { kind: 'menu' };
    if (q.list.length <= 2) {
      if (hasAny(padded, THANKS)) return { kind: 'thanks' };
      if (hasAny(padded, BYE)) return { kind: 'bye' };
    }

    var r = rank(q), best = r[0];
    if (best && best.s >= CONF) return { kind: 'entry', id: best.e.id, score: best.s, alts: altsOf(r) };

    if (ctx.lastText) {
      var r2 = rank(query(ctx.lastText + ' ' + text));
      if (r2[0] && r2[0].s >= CONF && r2[0].e.id !== ctx.lastId) {
        return { kind: 'entry', id: r2[0].e.id, score: r2[0].s, alts: altsOf(r2), context: true };
      }
    }
    if (hasAny(padded, GREET)) return { kind: 'hello' };
    if (hasAny(padded, THANKS)) return { kind: 'thanks' };
    if (hasAny(padded, BYE)) return { kind: 'bye' };
    if (hasAny(padded, WHO)) return { kind: 'who' };
    if (best && best.s >= LOW) {
      var ids = [];
      for (var y = 0; y < r.length && ids.length < 4; y++) if (r[y].s >= LOW) ids.push(r[y].e.id);
      return { kind: 'suggest', ids: ids };
    }
    return { kind: 'fallback' };
  }

  /* ======================================================================
   * 4. RENDU DES RÉPONSES (mini-syntaxe → HTML)
   * ====================================================================== */
  function extend(a, b) {
    for (var k in b) {
      if (Object.prototype.hasOwnProperty.call(b, k) && b[k] !== undefined && b[k] !== null) a[k] = b[k];
    }
    return a;
  }

  var CONFIG = extend({}, DEFAULTS);
  if (root && root.BOUAYAD_CHATBOT_CONFIG) extend(CONFIG, root.BOUAYAD_CHATBOT_CONFIG);

  function intlDigits(num) {
    var d = String(num || '').replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.charAt(0) === '0' && d.length === 10) d = '212' + d.slice(1);
    return d;
  }

  function nb(s) { return String(s).replace(/ /g, '\u00a0'); }

  function contactLine(cfg) {
    var parts = [];
    if (cfg.whatsapp) parts.push('WhatsApp [' + nb(cfg.whatsapp) + '](https://wa.me/' + intlDigits(cfg.whatsapp) + ')');
    if (cfg.phone) parts.push('téléphone [' + nb(cfg.phone) + '](tel:+' + intlDigits(cfg.phone) + ')');
    return parts.length ? parts.join(' ou ') : 'voir la rubrique « Horaires et contact »';
  }

  function subst(line, cfg) {
    return String(line)
      .replace(/\{contact\}/g, contactLine(cfg))
      .replace(/\{lab\}/g, cfg.labName)
      .replace(/\{urgence\}/g, cfg.emergency);
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function inline(s, target) {
    s = esc(s)
      .replace(/ ([:;!?\u00bb])/g, '\u00a0$1')
      .replace(/\u00ab /g, '\u00ab\u00a0')
      .replace(/(\d) (?=(?:h|heures?|minutes?|jours?|semaines?|mois|ans|g|mL|\u00b0C)(?![a-zA-Z]))/g, '$1\u00a0')
      .replace(/\bCA (?=\d)/g, 'CA\u00a0')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|tel:|mailto:)[^\s)]+)\)/g, function (all, txt, url) {
      var ext = url.indexOf('http') === 0;
      return '<a href="' + url + '"' + (ext ? ' target="' + target + '" rel="noopener"' : '') + '>' + txt + '</a>';
    });
  }

  function entryLines(e) {
    var a = typeof e.a === 'function' ? e.a(CONFIG) : e.a;
    var out = [];
    for (var i = 0; i < a.length; i++) if (a[i]) out.push(a[i]);
    return out;
  }

  function md(lines, target) {
    var out = [], list = null, i, l, m;
    target = target || '_blank';
    function close() { if (list) { out.push('</' + list + '>'); list = null; } }
    for (i = 0; i < lines.length; i++) {
      l = subst(lines[i], CONFIG);
      if (/^- /.test(l)) {
        if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; }
        out.push('<li>' + inline(l.slice(2), target) + '</li>');
      } else if ((m = /^\d+\. (.*)$/.exec(l))) {
        if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; }
        out.push('<li>' + inline(m[1], target) + '</li>');
      } else {
        close();
        if (/^## /.test(l)) out.push('<h4>' + inline(l.slice(3), target) + '</h4>');
        else if (/^!! /.test(l)) out.push('<p class="bcb-alert">' + inline(l.slice(3), target) + '</p>');
        else if (/^! /.test(l)) out.push('<p class="bcb-warn">' + inline(l.slice(2), target) + '</p>');
        else if (/^> /.test(l)) out.push('<p class="bcb-tip">' + inline(l.slice(2), target) + '</p>');
        else out.push('<p>' + inline(l, target) + '</p>');
      }
    }
    close();
    return out.join('');
  }

  function toPlain(lines) {
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var l = subst(lines[i], CONFIG).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
      if (/^## /.test(l)) l = '\n' + l.slice(3);
      else if (/^- /.test(l)) l = '• ' + l.slice(2);
      else if (/^!! /.test(l)) l = 'Attention : ' + l.slice(3);
      else if (/^! /.test(l)) l = 'Attention : ' + l.slice(2);
      else if (/^> /.test(l)) l = 'Conseil : ' + l.slice(2);
      out.push(l);
    }
    return out.join('\n');
  }

  prepare();

  var ENGINE = {
    version: VERSION,
    contentVersion: CONTENT_VERSION,
    KB: KB,
    CATS: CATS,
    HOME: HOME,
    config: CONFIG,
    norm: norm,
    query: query,
    rank: rank,
    respond: respond,
    md: md,
    lines: entryLines,
    toPlain: toPlain,
    byId: function (id) { return BYID[id]; },
    catOf: function (id) { return CAT_OF[id]; }
  };

  if (typeof module === 'object' && module && module.exports) module.exports = ENGINE;
  if (!doc || !root) return; // hors navigateur : moteur seul (tests, génération de la fiche de validation)

  /* ======================================================================
   * 5. INTERFACE
   * ====================================================================== */
  var script = doc.currentScript;
  if (!script) {
    var all = doc.getElementsByTagName('script');
    for (var si = all.length - 1; si >= 0; si--) {
      if (/bouayad-chatbot/.test(all[si].src || '')) { script = all[si]; break; }
    }
  }
  if (script && script.getAttribute) {
    var dm = script.getAttribute('data-mode'), dp = script.getAttribute('data-position'),
      dc = script.getAttribute('data-color'), dk = script.getAttribute('data-container'),
      dopen = script.getAttribute('data-open');
    if (dm) CONFIG.mode = dm;
    if (dp) CONFIG.position = dp;
    if (dc) CONFIG.color = dc;
    if (dk) CONFIG.container = dk;
    if (dopen !== null && dopen !== undefined) CONFIG.openOnLoad = dopen !== 'false';
  }

  var ICON = (function () {
    var a = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
    return {
      chat: a + '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.4A8.4 8.4 0 1 1 20.5 11.6z"/><path d="M8.6 11.8h.01M12.1 11.8h.01M15.6 11.8h.01" stroke-width="2.6"/></svg>',
      flask: a.replace('stroke-width="2"', 'stroke-width="1.9"') + '<path d="M9 3h6"/><path d="M10 3v6.2L4.9 18.1A2 2 0 0 0 6.6 21h10.8a2 2 0 0 0 1.7-2.9L14 9.2V3"/><path d="M7.2 15.5h9.6"/></svg>',
      grid: a + '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
      close: a + '<path d="M6 6l12 12M18 6L6 18"/></svg>',
      reset: a + '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5V9h4.5"/></svg>',
      send: a + '<path d="M4.5 12h14"/><path d="M13 6l6 6-6 6"/></svg>'
    };
  })();

  /* Logo du laboratoire : le microscope, vectorisé à partir du logo officiel (bleu #015196, rouge #D80810) */
  var MIC = { vb: '-64.4 -19.8 297.2 297.2', cx: 55.7, cy: 68.9, r: 15.5, hx: 50.1, hy: 63.3, hr: 5.3,
    d: 'M21.1 239C21.4 237 23 234.3 24.9 232.4C27.9 229.3 31 228 35.3 228C36.7 228 38 227.9 38.2 227.7C38.7 227.5 38.5 227.3 34.6 223.9C31.6 221.3 27.2 216.7 24.8 213.8C23.6 212.3 22.5 211 22.3 210.8C20.8 209 16.1 202.2 14.9 199.9C14 198.3 13.4 197.3 13.2 197.1C12.6 196.4 8.8 188.2 7.6 185C7.2 184.1 6.8 183 6.6 182.5C6.1 181.3 4.3 175.2 3.9 173.5C1.3 162.8 0.6 155.7 0.9 144.6C0.9 141.2 1.1 137.6 1.2 136.6C1.9 131.9 2.3 129.4 2.6 128C2.8 127.1 3.1 125.9 3.2 125.2C3.4 124.6 3.7 123.2 4 122.1C4.3 121 4.7 119.6 4.9 118.9C5 118.2 5.6 116.4 6.1 115C7 112.7 7.4 111.4 9 107.6C9.5 106.2 13.1 99.1 14 97.6C14.4 96.9 14.9 96.2 15 95.9C15.1 95.6 15.7 94.6 16.3 93.7C20.7 86.8 24.9 81.6 30.6 75.9C34.6 72 37.2 69.7 37.6 69.8C37.7 69.9 38 70.5 38.1 71.3C38.5 74.3 40.4 78.3 42.7 80.8C44.2 82.4 46.9 84.5 48.4 85C48.7 85.1 49 85.4 49 85.5C49 85.7 47.5 87.4 45.6 89.2C43.7 91.1 41.3 93.6 40.2 94.9C38.3 97.2 35 101.4 35 101.6C35 101.7 33.7 103.7 32.5 105.6C32.2 105.9 32 106.3 32 106.4C32 106.5 31.8 106.8 31.7 107C31.3 107.4 28.7 112.5 27.8 114.5C27.5 115.1 27 116.3 26.7 117.1C26.3 117.9 26 118.7 26 118.8C26 118.9 25.8 119.4 25.6 119.8C24.9 121.4 23.8 125.1 22.7 129.6C22.5 130.4 22 132.9 21.6 135.1C20.9 139 20.9 139.4 20.9 148C20.9 154 21 157.4 21.2 158.5C21.4 159.4 21.7 161.1 21.9 162.4C22.1 163.6 22.6 166 23 167.6C23.4 169.3 23.9 171 24 171.4C24.4 173.1 26.4 178.5 27.8 181.4C29.3 184.7 30.8 187.8 31.4 188.6C31.7 189.1 32 189.6 32 189.7C32 189.8 35.7 195.3 36.9 196.9C39.4 200.5 44.6 206.1 48.5 209.5C50.9 211.7 55.1 214.9 56.6 215.9C57.3 216.3 58.1 216.8 58.4 217C60.7 218.6 63.7 220.2 67 221.8C71.3 223.9 71.5 224 76.8 225.7C78.7 226.4 81 227.2 81.8 227.4C83 227.8 85 227.9 115.5 228L147.9 228.1L148.9 228.8C152.5 231.2 153.1 235.2 150.2 238.2C149.8 238.6 149.3 239 149.1 239C148.9 239 148.6 239.2 148.4 239.5C148.1 240 147.9 240 84.5 240L20.9 240L21.1 239ZM115.1 102.8L111.2 102.6L110.9 101.8C110.8 101.4 110.8 100.6 110.9 100.2L111.2 99.4L115.8 99.3L120.5 99.2L120.8 99.9C121 100.5 121 102.4 120.7 102.6C120.5 102.8 118.7 102.9 115.1 102.8ZM127 100.5C126.8 100.4 126.3 99.9 125.9 99.4C125.3 98.6 125.3 98.4 125.6 98C125.9 97.6 127.6 96.3 129.5 95.1C130.8 94.3 131.4 93.9 131.9 93.5C132.9 92.6 133.5 92.7 134.3 93.8C134.7 94.4 135 95 135 95.2C135 95.5 134.3 96.1 133.4 96.7C132.6 97.3 130.9 98.4 129.7 99.2C128.5 100.1 127.5 100.7 127.4 100.7C127.4 100.7 127.2 100.6 127 100.5ZM111.1 97.7C111 97.5 110.9 96.2 110.9 94.9C110.9 92.5 110.9 92.3 111.5 91.8C111.9 91.4 112.5 91 112.8 90.8C113.7 90.4 113.7 89.9 112.9 90.1C112.6 90.2 112.3 90.4 112.1 90.6C112 90.8 111.6 91 111.2 91.2C110.3 91.6 109.8 92 108.5 93C107.6 93.7 107.4 93.8 106.9 93.5C106.6 93.4 106.1 93 106 92.6C105.8 92.3 104.8 90.9 103.9 89.5C102.9 88 102 86.7 101.9 86.5C101.1 85.3 99 82 98.5 81.5C98.2 81.1 98 80.6 98 80.5C98 80.1 99.1 79.3 105.4 75.2C106.6 74.4 107.9 73.5 108.2 73.3C109.1 72.7 119.9 65.4 120.5 65.1C120.8 64.9 122.1 64 123.4 63.2C125.4 61.8 126.7 61 127.2 61C127.6 61 130 64.3 131.9 67.5C132.5 68.4 134.2 71 135.1 72.2C136.3 73.9 136.3 74.5 135 75.3C134.4 75.7 133.9 76 133.8 76C133.7 76 133.4 76.3 133.1 76.6C132.8 76.9 132.4 77.3 132.1 77.4C131.6 77.7 131.6 77.7 132.2 77.7C132.5 77.7 132.8 77.6 133 77.3C133.2 77 133.5 77.1 135.7 78C137 78.6 138.3 79.2 138.5 79.4C138.8 79.7 138.8 79.8 137.6 82.4C137.4 82.8 137 83.9 136.6 84.9C135.8 87.1 135 88.2 134.4 88.2C134.2 88.2 133.1 87.9 132.1 87.4C130.8 86.8 130.2 86.3 129.9 85.8C129.7 85.3 129.4 85 129.3 85C129.2 85 129 84.8 128.9 84.6C128.8 84.3 128.4 83.7 128 83.1C127.1 81.9 127 81.2 127.9 80.8C128.2 80.6 128.5 80.4 128.5 80.3C128.5 80.1 128.7 80 128.9 80C129.1 80 129.5 79.8 129.7 79.5C130 79.3 130.4 79 130.7 78.9C131.4 78.7 131.4 78 130.7 78.2C130.4 78.3 130.1 78.5 130.1 78.7C130 78.8 129.8 79 129.6 79C129.4 79 129 79.3 128.6 79.6C128.2 80 127.8 80.2 127.6 80.2C127.4 80.2 127.2 80.4 127.2 80.6C127.1 80.8 126.8 81 126.5 81C126 81 125.4 81.6 125.6 82C125.7 82.1 126 82.2 126.4 82.2C126.8 82.2 127 82.5 127.2 83C127.4 83.4 127.6 83.8 127.7 83.8C127.9 83.8 128 83.9 128 84.1C128 84.2 128.5 85 129 85.8C129.6 86.6 130 87.3 130 87.4C130 87.5 130.4 88.1 130.9 88.8C131.4 89.4 131.9 90.3 132.2 90.7C132.6 91.5 132.6 91.6 132.1 91.9C131.8 92.1 131.5 92.3 131.4 92.4C131.1 92.6 128.7 94.3 127.5 95.1C127.2 95.3 126.5 95.7 126.1 95.9C125.7 96.1 125.3 96.5 125.1 96.6C124.6 97.1 124.2 96.9 123.5 95.7C123.1 95.2 122.5 94.2 122 93.5C121.5 92.9 121 92.1 120.9 91.8C120.8 91.5 120.6 91.2 120.4 91.2C120.2 91.2 120 91 120 90.8C120 90.5 119.9 90.1 119.7 90C119.1 89.4 118.2 87.8 118.3 87.5C118.3 87.3 118.9 86.7 119.6 86.3C120.4 85.8 121 85.3 121 85.2C121 85.1 121.2 85 121.4 85C121.6 85 121.9 84.8 122.2 84.6C122.4 84.3 123 84 123.4 83.8C123.9 83.6 124 83.4 123.8 83.2C123.6 83 123.2 83.2 122.3 83.8C121.6 84.2 121 84.7 121 84.8C121 84.9 120.8 85 120.6 85C120.4 85 120.1 85.2 119.8 85.4C119.6 85.7 119.1 86 118.7 86.2C116.6 87.3 116 88 117.2 88.2C117.6 88.3 117.9 88.6 118.1 89.1C118.3 89.5 118.8 90.2 119.2 90.7C119.6 91.2 120.1 91.8 120.1 92.1C120.2 92.4 120.5 92.8 120.7 92.9C121 93.3 121.2 96.8 120.8 97.6C120.7 97.9 120.1 98 116 98C112.5 98 111.3 97.9 111.1 97.7ZM137.9 89.9C137.5 89.7 136.9 89.3 136.6 89C136.2 88.5 136.2 88.5 136.6 88C136.8 87.8 137 87.4 137 87.3C137 87.1 137.2 86.5 137.5 85.9C137.7 85.3 138.2 84.3 138.5 83.5C139.3 81.5 139.8 80.5 140.1 80.2C140.5 79.9 143 81.1 143 81.6C143 81.7 142.8 82.3 142.5 82.9C142.2 83.4 142 84 142 84.1C142 84.2 141.8 84.7 141.6 85.1C141.4 85.5 140.9 86.8 140.4 87.9C139.5 90 139 90.4 137.9 89.9ZM114.8 89.3C114.9 89.1 115.2 89 115.4 89C115.9 89 116.3 88.3 116 88.1C115.8 88 115.5 88.1 115.3 88.4C115 88.7 114.6 89 114.3 89.1C114 89.2 113.8 89.4 113.8 89.6C113.8 90.1 114.5 89.8 114.8 89.3ZM125 82.6C125.3 82.3 125.3 82.2 124.8 82.3C124.4 82.3 124.1 82.5 124.1 82.7C123.9 83.1 124.6 83.1 125 82.6ZM94.3 75.1C93.6 74.1 92.7 72.8 92.2 72C90.4 69.1 89.4 67.7 89 67.4C88.7 67.2 88 67.2 86.8 67.5C84 68 79.5 69.2 77.2 70C76.1 70.5 74.7 70.8 74.2 70.8L73.4 70.9L73.2 68C73 64.3 72.2 61.8 70.3 59C69.5 57.8 66.8 55.1 65.7 54.4C64.5 53.6 64.8 53.2 67.1 52.4C71.5 50.9 74 50 75 49.9C75.5 49.8 76.2 49.5 76.4 49.2C76.8 48.8 76.8 48.7 76.3 48.1C75.2 46.5 74 44.7 74 44.6C74 44.5 73.6 43.9 73.1 43.2C72.5 42.4 72 41.6 71.8 41.4C70.6 39.5 70 38.5 69.5 37.9C69.2 37.5 68.2 35.9 67.2 34.5C64.3 30 64.2 30 62 28.7C60.8 28 59.4 27.3 58.9 27C57.9 26.5 57.3 26.2 56.6 25.7C55.9 25.3 56.8 24.5 62.2 21C65.2 19 67.9 17.1 68.3 16.9C68.7 16.6 69.2 16.3 69.5 16.1C69.7 16 70.4 15.5 71 15.1C71.6 14.7 72.3 14.2 72.7 14C73 13.8 73.8 13.2 74.6 12.7C75.3 12.2 76.3 11.5 76.9 11.2C77.4 10.8 78.7 10 79.7 9.3C80.7 8.6 81.6 8 81.6 8C81.7 8 84 6.5 86.7 4.6C89.5 2.8 92 1.3 92.2 1.3C92.8 1.2 93 1.7 93 3.1C93 4.9 93.7 10 94.1 10.7C94.3 11.1 96.2 14 99.1 18.2C99.3 18.6 100.4 20.2 101.4 21.8C103.8 25.3 104.9 27 106.7 29.6C107.4 30.7 108 31.6 108 31.6C108 31.7 108.3 32.2 108.7 32.8C109.6 34.1 112.9 39 113.8 40.4C114.2 40.9 114.8 41.9 115.2 42.4C115.7 43 116 43.6 116 43.6C116 43.7 116.6 44.6 117.4 45.8C118.2 46.9 119.8 49.3 120.9 51C122 52.7 123.4 54.6 123.9 55.3C124.3 55.9 124.8 56.7 124.8 57C124.8 57.3 123.7 58.2 120.7 60.2C118.5 61.7 116.5 62.9 116.4 63C116.3 63 115.7 63.4 115.1 63.8C113.1 65.2 104.6 70.9 104.3 71.1C104 71.2 103.4 71.6 102.9 72C102.3 72.4 101.3 73.1 100.6 73.5C99.9 73.9 98.9 74.6 98.4 75C97.8 75.4 97 76 96.5 76.2L95.5 76.7L94.3 75.1Z' };
  var SKY = [[74.4,5.5,2.6,4.5,-0.9,1],[17.7,92.7,2.3,3.2,-2.2,0],[4.7,70.2,2.5,4.4,-3.9,0],[5.5,63.8,1.6,4.4,-3.5,0],[41.3,10.6,1.6,3.4,-0.2,0],[4.0,11.5,2.0,3.5,-0.3,0],[83.8,7.6,3.1,3.9,-3.4,1],[10.2,16.0,1.4,2.5,-2.6,0],[50.1,11.6,1.4,4.3,-0.7,0],[19.8,33.0,2.0,3.8,-4.0,0],[7.9,26.8,1.7,4.2,-4.4,0],[12.1,43.8,2.0,3.0,-0.7,0],[82.0,8.1,3.1,2.7,-2.4,1],[3.3,48.9,1.8,4.0,-3.3,0],[19.5,16.8,1.5,3.1,-2.4,0],[19.2,75.2,1.6,2.8,-2.6,0],[23.3,81.9,2.0,4.1,-0.7,0],[33.5,36.0,2.4,3.3,-0.6,0],[50.1,92.2,2.7,3.4,-2.5,1],[22.4,41.5,1.9,3.9,-2.1,0],[84.0,5.5,1.7,3.0,-1.6,0],[27.0,40.9,1.6,3.2,-3.0,0]];  // x %, y %, taille px, durée s, décalage s, étincelle
  var markCount = 0;

  function markHTML(kind) {
    var u = ++markCount;
    return '<span class="bcb-mark ' + kind + '" aria-hidden="true" data-mark="' + u + '">' +
      '<span class="bcb-glow"></span><span class="bcb-star s2"></span><span class="bcb-star s1"></span>' +
      '<span class="bcb-medal"><svg viewBox="' + MIC.vb + '" focusable="false" aria-hidden="true">' +
      '<path fill="#015196" fill-rule="evenodd" d="' + MIC.d + '"/>' +
      '<circle class="bcb-ring" cx="' + MIC.cx + '" cy="' + MIC.cy + '" r="' + MIC.r + '" fill="none" stroke="#FF2E3A" stroke-width="7"/>' +
      '<circle cx="' + MIC.cx + '" cy="' + MIC.cy + '" r="' + MIC.r + '" fill="#E10A15"/>' +
      '<circle cx="' + MIC.hx + '" cy="' + MIC.hy + '" r="' + MIC.hr + '" fill="#fff" opacity=".45"/></svg>' +
      '<i class="bcb-shine"></i></span></span>';
  }

  function heroHTML(cfg) {
    var sky = '';
    for (var i = 0; i < SKY.length; i++) {
      var k = SKY[i];
      sky += '<i' + (k[5] ? ' class="k"' : '') + ' style="--x:' + k[0] + '%;--y:' + k[1] + '%;--s:' + k[2] + 'px;--d:' + k[3] + 's;--l:' + k[4] + 's"></i>';
    }
    var name = String(cfg.labName || '');
    var short = name.replace(/^laboratoire\s+/i, '');
    return '<div class="bcb-sky">' + sky + '<b></b><b class="b2"></b></div>' + markHTML('hero') +
      '<div class="bcb-word">' + (short !== name ? '<span class="w1">Laboratoire</span>' : '') +
      '<span class="w2">' + esc(short) + '</span>' + (cfg.tagline ? '<span class="w3">' + esc(cfg.tagline) + '</span>' : '') + '</div>';
  }

  function rgba(hex, alpha) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    var n = parseInt(h, 16);
    if (isNaN(n)) return 'rgba(29,78,158,' + alpha + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }

  function css(cfg) {
    var tile = "<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'>" +
      "<g fill='none' stroke='#fff' stroke-width='1.1' stroke-opacity='.17'>" +
      "<rect x='14' y='14' width='20' height='20'/><rect x='14' y='14' width='20' height='20' transform='rotate(45 24 24)'/>" +
      "<circle cx='24' cy='24' r='3.5'/><path d='M0 0l7 7M48 0l-7 7M0 48l7-7M48 48l-7-7'/></g></svg>";
    return [
      ':host{all:initial}',
      '.bcb{--c:' + cfg.color + ';--cd:' + cfg.colorDark + ';--cb:' + rgba(cfg.color, 0.32) + ';--ch:' + rgba(cfg.color, 0.08) + ';',
      '--bg:#F5F7FB;--ink:#17213A;--mut:#5A6680;--line:#DDE4F0;',
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans","Noto Sans Arabic",sans-serif;',
      'font-size:15px;line-height:1.5;color:var(--ink);text-align:left;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}',
      '.bcb *,.bcb *::before,.bcb *::after{box-sizing:border-box}',
      '.bcb button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '.bcb :focus{outline:none}',
      '.bcb :focus-visible{outline:3px solid #E9A21F;outline-offset:2px}',
      '.bcb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',

      /* bouton flottant */
      '.bcb-fab{position:fixed;z-index:2147483000;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));',
      'display:flex;align-items:center;gap:10px;min-height:54px;padding:0 20px 0 15px;border:0;border-radius:27px;',
      'background:var(--c);color:#fff;font-size:15px;font-weight:650;line-height:1.2;',
      'box-shadow:0 12px 28px -8px rgba(18,48,95,.55),0 2px 6px rgba(18,48,95,.18);transition:transform .18s ease,background .18s ease,opacity .18s ease}',
      '.bcb-fab svg{width:24px;height:24px;flex:none}',
      '.bcb.left .bcb-fab{right:auto;left:max(16px,env(safe-area-inset-left))}',
      '.bcb.open .bcb-fab{opacity:0;pointer-events:none;transform:scale(.92)}',

      /* panneau */
      '.bcb-panel{position:fixed;z-index:2147483001;right:20px;bottom:20px;width:400px;height:680px;max-height:calc(100vh - 40px);',
      'display:flex;flex-direction:column;background:var(--bg);border-radius:18px;overflow:hidden;',
      'box-shadow:0 30px 70px -20px rgba(18,48,95,.45),0 6px 18px rgba(18,48,95,.12);',
      'opacity:0;visibility:hidden;transform:translateY(14px);transform-origin:bottom right;',
      'transition:opacity .2s ease,transform .2s ease,visibility 0s linear .2s}',
      '.bcb.left .bcb-panel{right:auto;left:20px;transform-origin:bottom left}',
      '.bcb.open .bcb-panel{opacity:1;visibility:visible;transform:none;transition:opacity .2s ease,transform .2s ease}',
      '@media (max-width:560px){.bcb-panel{top:0;left:0;right:0;bottom:auto;width:auto;height:100%;max-height:none;border-radius:0;transform:translateY(24px)}.bcb.left .bcb-panel{left:0}}',
      '.bcb.full .bcb-panel{top:0;left:0;right:0;bottom:auto;width:auto;height:100%;max-height:none;border-radius:0;box-shadow:none;opacity:1;visibility:visible;transform:none;transition:none}',
      '.bcb.full.inbox .bcb-panel{position:absolute;bottom:0;height:auto}',

      /* en-tête : bleu de Fès et motif zellige */
      '.bcb-head{flex:none;display:flex;align-items:center;gap:12px;padding:14px 10px 14px 16px;padding-top:calc(14px + env(safe-area-inset-top));',
      'background:var(--c) url("data:image/svg+xml,' + encodeURIComponent(tile) + '") 0 0/48px 48px;color:#fff}',
      '.bcb-ava{flex:none;width:40px;height:40px;border-radius:11px;background:#fff;color:var(--c);display:grid;place-items:center;box-shadow:0 2px 0 rgba(0,0,0,.14)}',
      '.bcb-ava svg{width:24px;height:24px}',
      '.bcb-ttl{flex:1;min-width:0;line-height:1.25}',
      '.bcb-ttl b{display:block;font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bcb-ttl span{display:block;font-size:13px;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bcb-hbtn{flex:none;width:42px;height:42px;border:0;border-radius:10px;background:transparent;color:#fff;display:grid;place-items:center}',
      '.bcb-hbtn svg{width:21px;height:21px}',

      /* conversation */
      '.bcb-log{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;',
      'padding:18px 14px 12px;display:flex;flex-direction:column;gap:14px}',
      '.bcb-msg{display:flex;flex-direction:column;align-items:flex-start;flex:none;animation:bcbIn .2s ease-out both}',
      '.bcb-msg.user{align-items:flex-end}',
      '.bcb-bub{max-width:94%;padding:12px 15px;border-radius:16px;overflow-wrap:break-word;word-wrap:break-word}',
      '.bcb-msg.bot .bcb-bub{background:#fff;border:1px solid var(--line);border-top-left-radius:5px}',
      '.bcb-msg.user .bcb-bub{max-width:82%;background:var(--c);color:#fff;border-top-right-radius:5px}',
      '.bcb-bub h3{margin:0 0 8px;font-size:16px;line-height:1.3;font-weight:700;color:var(--cd)}',
      '.bcb-bub h4{margin:12px 0 4px;font-size:14px;line-height:1.3;font-weight:700;color:var(--c)}',
      '.bcb-bub p{margin:0 0 8px}',
      '.bcb-bub ul,.bcb-bub ol{margin:0 0 8px;padding-left:20px}',
      '.bcb-bub li{margin:0 0 5px;padding-left:2px}',
      '.bcb-bub ul li::marker{color:var(--c)}',
      '.bcb-bub ol li::marker{color:var(--c);font-weight:700}',
      '.bcb-bub>:last-child{margin-bottom:0}',
      '.bcb-bub strong{font-weight:700}',
      '.bcb-msg.bot .bcb-bub strong{color:#0E1A33}',
      '.bcb-bub a{color:var(--cd);font-weight:600;text-underline-offset:2px}',
      '.bcb-msg.user .bcb-bub a{color:#fff}',
      '.bcb-warn,.bcb-tip,.bcb-alert{margin:10px 0 8px;padding:9px 11px;border-radius:9px;border-left:4px solid}',
      '.bcb-alert{background:#FDECEA;border-color:#C0392B;color:#5C1610}',
      '.bcb-warn{background:#FFF4DD;border-color:#D9951E;color:#4A3203}',
      '.bcb-tip{background:#E7F4EE;border-color:#1F7A5A;color:#143D2D}',
      '.bcb-warn strong,.bcb-tip strong,.bcb-alert strong{color:inherit!important}',
      '.bcb-cap{display:inline-block;flex:none;width:10px;height:15px;margin-right:9px;border-radius:3px 3px 2px 2px;background:var(--k,#1D4E9E);box-shadow:inset 0 -4px 0 rgba(0,0,0,.2);vertical-align:-2px}',
      '.bcb-meta{display:flex;gap:16px;margin:7px 0 0 4px}',
      '.bcb-link{border:0;background:none;padding:2px 0;color:var(--mut);font-size:13px;text-decoration:underline;text-underline-offset:2px}',
      '.bcb-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;max-width:96%}',
      '.bcb-chip{display:inline-flex;align-items:center;min-height:36px;padding:7px 13px;border:1px solid var(--cb);border-radius:18px;',
      'background:#fff;color:var(--cd);font-size:14px;line-height:1.2;text-align:left;transition:background .15s ease,border-color .15s ease}',
      '.bcb-chip .bcb-cap{width:8px;height:12px;margin-right:8px}',
      '.bcb-chip.more{border-style:dashed}',
      '.bcb-typing{display:flex;gap:5px;padding:15px 16px}',
      '.bcb-typing i{width:7px;height:7px;border-radius:50%;background:#A6B3CC;animation:bcbDot 1.1s infinite ease-in-out}',
      '.bcb-typing i:nth-child(2){animation-delay:.15s}.bcb-typing i:nth-child(3){animation-delay:.3s}',
      '@keyframes bcbDot{0%,60%,100%{transform:none;opacity:.5}30%{transform:translateY(-4px);opacity:1}}',
      '@keyframes bcbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',

      /* zone de saisie */
      '.bcb-bottom{flex:none;background:#fff;border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}',
      '.bcb-sugg{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 0;scrollbar-width:none}',
      '.bcb-sugg::-webkit-scrollbar{display:none}',
      '.bcb-sugg:empty{display:none}',
      '.bcb-sugg .bcb-chip{flex:none;white-space:nowrap;background:var(--ch)}',
      '.bcb-form{display:flex;align-items:center;gap:8px;padding:10px 12px 6px;margin:0}',
      '.bcb-input{flex:1;min-width:0;height:48px;padding:0 16px;border:1px solid var(--line);border-radius:24px;background:#F5F7FB;',
      'color:var(--ink);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none}',
      '.bcb-input::placeholder{color:#7D879A}',
      '.bcb-input:focus{border-color:var(--c);background:#fff;box-shadow:0 0 0 3px var(--ch)}',
      '.bcb-input:focus-visible{outline:none}',
      '.bcb-send{flex:none;width:48px;height:48px;border:0;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;transition:background .15s ease,opacity .15s ease}',
      '.bcb-send:disabled{opacity:.35;cursor:default}',
      '.bcb-send svg{width:22px;height:22px}',
      '.bcb-foot{margin:0;padding:2px 16px 10px;font-size:12px;line-height:1.4;color:var(--mut);text-align:center}',
      '.bcb-foot a{color:inherit;font-weight:700}',
      '@media (hover:hover){.bcb-fab:hover{background:var(--cd);transform:translateY(-1px)}.bcb-hbtn:hover{background:rgba(255,255,255,.14)}' +
        '.bcb-chip:hover{background:var(--ch);border-color:var(--c)}.bcb-link:hover{color:var(--cd)}.bcb-send:not(:disabled):hover{background:var(--cd)}}',
      '/* logo animé : étoile de Fès, médaillon, point rouge du microscope */',
      '.bcb-mark{position:relative;flex:none;display:block;width:46px;height:46px}',
      '.bcb-head .bcb-mark{margin:-3px -2px -3px -5px}',
      '.bcb-glow{position:absolute;inset:-16%;border-radius:50%;background:radial-gradient(circle,rgba(255,213,79,.75) 0%,rgba(255,213,79,.28) 40%,rgba(255,213,79,0) 68%);animation:bcbGlow 4s ease-in-out infinite}',
      '.bcb-star{position:absolute;inset:0;-webkit-clip-path:polygon(50% 0%,64.65% 14.64%,85.36% 14.64%,85.36% 35.35%,100% 50%,85.36% 64.65%,85.36% 85.36%,64.65% 85.36%,50% 100%,35.35% 85.36%,14.64% 85.36%,14.64% 64.65%,0% 50%,14.64% 35.35%,14.64% 14.64%,35.35% 14.64%);clip-path:polygon(50% 0%,64.65% 14.64%,85.36% 14.64%,85.36% 35.35%,100% 50%,85.36% 64.65%,85.36% 85.36%,64.65% 85.36%,50% 100%,35.35% 85.36%,14.64% 85.36%,14.64% 64.65%,0% 50%,14.64% 35.35%,14.64% 14.64%,35.35% 14.64%)}',
      '.bcb-star.s1{background:linear-gradient(135deg,#FFE97A 0%,#FFC400 42%,#FF8A00 100%);animation:bcbSpin 22s linear infinite}',
      '.bcb-star.s2{inset:5%;background:linear-gradient(135deg,#FF7B7B 0%,#E8101C 55%,#A3050C 100%);transform:rotate(22.5deg);animation:bcbSpinR 30s linear infinite}',
      '.bcb-medal{position:absolute;inset:15%;border-radius:50%;background:#fff;-webkit-clip-path:circle(50%);clip-path:circle(50%)}',
      '.bcb-medal::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(1,81,150,.14)}',
      '.bcb .bcb-medal svg{position:absolute;inset:0;display:block;width:100%;height:100%}',
      '.bcb-ring{transform-box:fill-box;transform-origin:center;opacity:0;animation:bcbRing 2.8s ease-out .6s infinite}',
      '.bcb-shine{position:absolute;top:-25%;bottom:-25%;left:0;width:44%;background:linear-gradient(105deg,rgba(255,255,255,0),rgba(255,255,255,.9),rgba(255,255,255,0));transform:translateX(-180%) skewX(-12deg);animation:bcbShine 6.5s ease-in-out 1.5s infinite}',
      '.bcb-fab.mk{padding-left:8px;gap:9px}',
      '.bcb-fab .bcb-mark{width:40px;height:40px}',
      '.bcb-fab .bcb-mark .bcb-ring{display:none}',
      '/* bandeau d\'accueil : ciel étoilé */',
      '.bcb-hero{position:relative;flex:none;display:flex;align-items:center;gap:16px;min-height:146px;padding:18px 16px 18px 12px;border-radius:18px;overflow:hidden;color:#fff;isolation:isolate;',
      'background:radial-gradient(130% 150% at 16% 34%,#3A8DFF 0%,#1460D6 34%,#0B3E9C 66%,#07275F 100%);box-shadow:0 16px 32px -20px rgba(7,39,95,.9);animation:bcbIn .35s ease-out both}',
      '.bcb-sky{position:absolute;inset:0;z-index:-1;pointer-events:none}',
      '.bcb-sky i{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);border-radius:50%;background:#fff;box-shadow:0 0 6px rgba(255,255,255,.85);opacity:.3;animation:bcbTw var(--d) ease-in-out var(--l) infinite}',
      '.bcb-sky i.k{width:calc(var(--s) * 3.4);height:calc(var(--s) * 3.4);border-radius:0;box-shadow:none;background:#FFE27A;-webkit-clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)}',
      '.bcb-sky b{position:absolute;top:12%;left:-34%;width:120px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff);opacity:0;transform:rotate(14deg);animation:bcbShoot 9s linear 2.2s infinite}',
      '.bcb-sky b.b2{top:58%;width:90px;animation-duration:12s;animation-delay:7.5s}',
      '.bcb-hero .bcb-mark{width:106px;height:106px;animation:bcbFloat 6s ease-in-out infinite}',
      '.bcb-word{position:relative;display:flex;flex-direction:column;min-width:0;line-height:1.1;text-transform:uppercase}',
      '.bcb-word .w1{font-size:12px;font-weight:500;letter-spacing:.22em;color:#CFE5FF}',
      '.bcb-word .w2{margin:4px 0 9px;font-size:30px;font-weight:300;letter-spacing:.07em;color:#fff;overflow-wrap:anywhere}',
      '.bcb-word .w3{font-size:11px;font-weight:600;letter-spacing:.13em;color:#fff;opacity:.94}',
      '.bcb-word .w3::before{content:"";display:block;width:36px;height:3px;margin-bottom:9px;border-radius:2px;background:#FF3B46}',
      '@media (max-width:360px){.bcb-hero{gap:12px}.bcb-hero .bcb-mark{width:88px;height:88px}.bcb-word .w2{font-size:25px}}',
      '@keyframes bcbSpin{to{transform:rotate(360deg)}}',
      '@keyframes bcbSpinR{from{transform:rotate(22.5deg)}to{transform:rotate(-337.5deg)}}',
      '@keyframes bcbGlow{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.06)}}',
      '@keyframes bcbShine{0%,58%{transform:translateX(-180%) skewX(-12deg)}84%,100%{transform:translateX(330%) skewX(-12deg)}}',
      '@keyframes bcbRing{0%{opacity:.9;transform:scale(1)}70%,100%{opacity:0;transform:scale(2.5)}}',
      '@keyframes bcbTw{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}',
      '@keyframes bcbShoot{0%,82%{opacity:0;transform:translate(0,0) rotate(14deg)}85%{opacity:1}100%{opacity:0;transform:translate(560px,140px) rotate(14deg)}}',
      '@keyframes bcbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
      '/* pas d\'animation inutile : panneau fermé, bouton masqué, ou animation désactivée */',
      '.bcb:not(.open) .bcb-panel *,.bcb.open .bcb-fab *{animation-play-state:paused}',
      '.bcb.still .bcb-mark,.bcb.still .bcb-mark *,.bcb.still .bcb-hero *{animation:none!important}',
      '@media (prefers-reduced-motion:reduce){.bcb *{animation:none!important;transition:none!important}.bcb-sky i{opacity:.55}}'
    ].join('\n');
  }

  function boot() {
    var cfg = CONFIG;
    var full = cfg.mode === 'fullpage';
    var target = cfg.linkTarget || (full ? '_self' : '_blank');
    var containerEl = null;
    if (full && cfg.container) {
      containerEl = typeof cfg.container === 'string' ? doc.querySelector(cfg.container) : cfg.container;
    }

    var host = doc.createElement('div');
    host.id = 'bouayad-chatbot';
    host.setAttribute('data-version', VERSION);
    if (containerEl) host.style.cssText = 'position:relative;width:100%;height:100%';
    var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

    var headBtns = '<button class="bcb-hbtn" type="button" data-act="menu" aria-label="Afficher les sujets" title="Sujets">' + ICON.grid + '</button>' +
      (full
        ? '<button class="bcb-hbtn" type="button" data-act="reset" aria-label="Recommencer la conversation" title="Recommencer">' + ICON.reset + '</button>'
        : '<button class="bcb-hbtn" type="button" data-act="close" aria-label="Fermer l’assistant" title="Fermer">' + ICON.close + '</button>');

    shadow.innerHTML = '<style>' + css(cfg) + '</style>' +
      '<div class="bcb' + (full ? ' full open' : '') + (containerEl ? ' inbox' : '') + (cfg.position === 'left' ? ' left' : '') + (cfg.logoAnimation === false ? ' still' : '') + '">' +
      (full ? '' : '<button class="bcb-fab' + (cfg.logo ? ' mk' : '') + '" type="button" aria-haspopup="dialog" aria-expanded="false">' + (cfg.logo ? markHTML('fab') : ICON.chat) + '<span>' + esc(cfg.launcherLabel) + '</span></button>') +
      '<section class="bcb-panel" role="dialog" aria-label="Assistant du ' + esc(cfg.labName) + '">' +
      '<header class="bcb-head">' + (cfg.logo ? markHTML('head') : '<div class="bcb-ava" aria-hidden="true">' + ICON.flask + '</div>') +
      '<div class="bcb-ttl"><b>' + esc(cfg.labName) + '</b><span>' + esc(cfg.subtitle) + '</span></div>' + headBtns + '</header>' +
      '<div class="bcb-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
      '<div class="bcb-bottom"><div class="bcb-sugg" aria-label="Suggestions"></div>' +
      '<form class="bcb-form" autocomplete="off" novalidate>' +
      '<label class="bcb-sr" for="bcb-input">Votre question</label>' +
      '<input class="bcb-input" id="bcb-input" type="text" enterkeyhint="send" maxlength="300" placeholder="Écrivez votre question…">' +
      '<button class="bcb-send" type="submit" aria-label="Envoyer" disabled>' + ICON.send + '</button></form>' +
      '<p class="bcb-foot">Informations générales : suivez toujours les consignes de votre médecin. Urgence : <a href="tel:' + esc(cfg.emergency) + '">' + esc(cfg.emergency) + '</a></p>' +
      '</div></section></div>';

    var wrap = shadow.querySelector('.bcb');
    var fab = shadow.querySelector('.bcb-fab');
    var panel = shadow.querySelector('.bcb-panel');
    var log = shadow.querySelector('.bcb-log');
    var sugg = shadow.querySelector('.bcb-sugg');
    var form = shadow.querySelector('.bcb-form');
    var input = shadow.querySelector('.bcb-input');
    var send = shadow.querySelector('.bcb-send');

    var state = { open: full, started: false, lastText: '', lastId: null };
    var savedOverflow = null;
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canShare = !!root.navigator && typeof root.navigator.share === 'function';
    var canCopy = !!(root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText);

    function emit(type, data) {
      if (typeof cfg.onEvent === 'function') {
        try { cfg.onEvent(type, data || {}); } catch (err) { /* sans effet sur l’assistant */ }
      }
    }
    function isSmall() { return root.innerWidth <= 560; }
    function canHover() { return !!(root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)').matches); }
    function el(tag, cls) { var x = doc.createElement(tag); if (cls) x.className = cls; return x; }
    function capHTML(color) { return '<span class="bcb-cap" style="--k:' + color + '" aria-hidden="true"></span>'; }
    function labelOf(id) { var e = BYID[id]; return e ? (e.c || e.t) : id; }

    function lockScroll(on) {
      var de = doc.documentElement;
      if (on && savedOverflow === null) { savedOverflow = de.style.overflow; de.style.overflow = 'hidden'; }
      if (!on && savedOverflow !== null) { de.style.overflow = savedOverflow; savedOverflow = null; }
    }

    function scrollToMsg(m) {
      var go = function () {
        var top = m.offsetTop - 10;
        var fits = m.offsetHeight <= log.clientHeight - 24;
        var y = fits ? log.scrollHeight : top;
        if (log.scrollTo && !reduce) log.scrollTo({ top: y, behavior: 'smooth' });
        else log.scrollTop = y;
      };
      if (root.requestAnimationFrame) root.requestAnimationFrame(go); else go();
    }

    function chipBtn(ch) {
      var b = el('button', 'bcb-chip' + (ch.more ? ' more' : ''));
      b.type = 'button';
      b.setAttribute('data-t', ch.t);
      if (ch.id) b.setAttribute('data-id', ch.id);
      var color = ch.color || (ch.t === 'entry' && CAT_OF[ch.id] ? CAT_OF[ch.id].color : null);
      b.innerHTML = (color ? capHTML(color) : '') + esc(ch.label);
      b.setAttribute('data-label', ch.label);
      return b;
    }

    function chipsEl(list) {
      var box = el('div', 'bcb-chips');
      for (var i = 0; i < list.length; i++) box.appendChild(chipBtn(list[i]));
      return box;
    }

    function homeChips() {
      var list = [];
      for (var i = 0; i < HOME.length; i++) list.push({ t: 'entry', id: HOME[i], label: labelOf(HOME[i]) });
      list.push({ t: 'entry', id: 'contact', label: labelOf('contact') });
      list.push({ t: 'cats', label: 'Toutes les rubriques', more: true });
      return list;
    }

    function catChips() {
      var list = [];
      for (var i = 0; i < CATS.length; i++) list.push({ t: 'cat', id: CATS[i].id, label: CATS[i].label, color: CATS[i].color });
      return list;
    }

    function addUser(text) {
      var m = el('div', 'bcb-msg user');
      var b = el('div', 'bcb-bub');
      b.textContent = text;
      m.appendChild(b);
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
    }

    function addBot(opts) {
      var m = el('div', 'bcb-msg bot');
      var b = el('div', 'bcb-bub');
      var html = '';
      if (opts.title) html += '<h3>' + (opts.color ? capHTML(opts.color) : '') + esc(opts.title) + '</h3>';
      html += md(opts.lines || [], target);
      b.innerHTML = html;
      m.appendChild(b);
      if (opts.entry && (canShare || canCopy)) {
        var meta = el('div', 'bcb-meta');
        var sh = el('button', 'bcb-link');
        sh.type = 'button';
        sh.setAttribute('data-share', opts.entry.id);
        sh.textContent = canShare ? 'Partager ces consignes' : 'Copier ces consignes';
        meta.appendChild(sh);
        m.appendChild(meta);
      }
      if (opts.chips && opts.chips.length) m.appendChild(chipsEl(opts.chips));
      log.appendChild(m);
      if (opts.top) log.scrollTop = 0; else scrollToMsg(m);
      return m;
    }

    function showTyping() {
      var m = el('div', 'bcb-msg bot');
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = '<div class="bcb-bub bcb-typing"><i></i><i></i><i></i></div>';
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
      return m;
    }

    function entryChips(e, alts) {
      var list = [], seen = {}, ids = (alts || []).concat(e.rel || []);
      seen[e.id] = 1;
      for (var i = 0; i < ids.length && list.length < 4; i++) {
        var id = ids[i];
        if (!seen[id] && BYID[id]) { seen[id] = 1; list.push({ t: 'entry', id: id, label: labelOf(id) }); }
      }
      list.push({ t: 'menu', label: 'Autres sujets', more: true });
      return list;
    }

    function showEntry(id, alts) {
      var e = BYID[id];
      if (!e) return;
      addBot({ title: e.t, color: e._cat ? e._cat.color : null, lines: entryLines(e), chips: entryChips(e, alts), entry: e });
      state.lastId = id;
    }

    function render(res, text) {
      switch (res.kind) {
        case 'entry':
          showEntry(res.id, res.alts);
          state.lastText = text;
          emit('answer', { question: text, id: res.id, score: res.score || null });
          break;
        case 'emergency':
          addBot({ lines: TXT.emergency, chips: [{ t: 'entry', id: 'contact', label: labelOf('contact') }, { t: 'menu', label: 'Autres sujets', more: true }] });
          emit('emergency', { question: text });
          break;
        case 'menu':
          addBot({ lines: TXT.menu, chips: homeChips() });
          break;
        case 'hello':
          addBot({ lines: TXT.hello, chips: homeChips() });
          break;
        case 'thanks':
          addBot({ lines: TXT.thanks, chips: [{ t: 'menu', label: 'Autres sujets', more: true }] });
          break;
        case 'bye':
          addBot({ lines: TXT.bye });
          break;
        case 'who':
          addBot({ lines: TXT.who(cfg), chips: homeChips() });
          break;
        case 'cats':
          addBot({ lines: TXT.cats, chips: catChips() });
          break;
        case 'cat':
          var cat = null;
          for (var c = 0; c < CATS.length; c++) if (CATS[c].id === res.id) cat = CATS[c];
          if (!cat) { addBot({ lines: TXT.menu, chips: homeChips() }); break; }
          var items = [];
          for (var j = 0; j < cat.ids.length; j++) items.push({ t: 'entry', id: cat.ids[j], label: labelOf(cat.ids[j]) });
          items.push({ t: 'cats', label: 'Toutes les rubriques', more: true });
          addBot({ title: cat.label, color: cat.color, lines: ['Choisissez une question :'], chips: items });
          break;
        case 'suggest':
          var list = [];
          for (var i = 0; i < res.ids.length; i++) list.push({ t: 'entry', id: res.ids[i], label: labelOf(res.ids[i]) });
          list.push({ t: 'menu', label: 'Autres sujets', more: true });
          addBot({ lines: TXT.suggest, chips: list });
          emit('unclear', { question: text, ids: res.ids });
          break;
        default:
          addBot({ lines: TXT.fallback, chips: homeChips() });
          emit('unanswered', { question: text });
      }
    }

    function reply(res, text) {
      var t = showTyping();
      var delay = reduce ? 120 : 420;
      root.setTimeout(function () {
        if (t.parentNode) t.parentNode.removeChild(t);
        render(res, text);
      }, delay);
    }

    function greet() {
      state.started = true;
      if (cfg.logo && cfg.hero) {
        var hero = el('div', 'bcb-hero');
        hero.setAttribute('aria-hidden', 'true');
        hero.innerHTML = heroHTML(cfg);
        log.appendChild(hero);
      }
      addBot({ lines: TXT.greet(cfg), chips: homeChips(), top: true });
    }

    function ask(text) {
      text = String(text == null ? '' : text).replace(/^\s+|\s+$/g, '');
      if (!text) return;
      if (!state.started) greet();
      addUser(text);
      reply(respond(text, state), text);
    }

    function pick(btn) {
      var t = btn.getAttribute('data-t'), id = btn.getAttribute('data-id'), label = btn.getAttribute('data-label');
      if (!state.started) greet();
      addUser(label);
      emit('chip', { type: t, id: id });
      if (t === 'entry') reply({ kind: 'entry', id: id }, label);
      else if (t === 'cats') reply({ kind: 'cats' }, label);
      else if (t === 'cat') reply({ kind: 'cat', id: id }, label);
      else reply({ kind: 'menu' }, label);
    }

    function share(id, btn) {
      var e = BYID[id];
      if (!e) return;
      var txt = e.t + '\n\n' + toPlain(entryLines(e)) + '\n\n' + cfg.labName + ', ' + cfg.city;
      var done = function (msg) {
        var old = btn.textContent;
        btn.textContent = msg;
        root.setTimeout(function () { btn.textContent = old; }, 2200);
      };
      if (canShare) {
        try {
          var p = root.navigator.share({ title: e.t, text: txt });
          if (p && p['catch']) p['catch'](function () {});
        } catch (err) { /* partage annulé */ }
      } else if (canCopy) {
        root.navigator.clipboard.writeText(txt).then(function () { done('Consignes copiées'); }, function () {});
      }
      emit('share', { id: id });
    }

    function suggest() {
      var v = input.value.replace(/^\s+|\s+$/g, '');
      sugg.innerHTML = '';
      if (v.length < 3) return;
      var r = rank(query(v), true);
      for (var i = 0, n = 0; i < r.length && n < 4; i++) {
        if (r[i].s < LOW) break;
        sugg.appendChild(chipBtn({ t: 'entry', id: r[i].e.id, label: labelOf(r[i].e.id) }));
        n++;
      }
    }

    function fitViewport() {
      var vv = root.visualViewport;
      if (!vv || containerEl) return;
      if (state.open && (full || isSmall())) {
        panel.style.height = vv.height + 'px';
        panel.style.top = vv.offsetTop + 'px';
      } else {
        panel.style.height = '';
        panel.style.top = '';
      }
    }

    function open() {
      if (!state.started) greet();
      if (state.open) return;
      state.open = true;
      wrap.classList.add('open');
      if (fab) fab.setAttribute('aria-expanded', 'true');
      if (isSmall()) lockScroll(true);
      fitViewport();
      if (canHover()) root.setTimeout(function () { input.focus(); }, 80);
      emit('open');
    }

    function close() {
      if (!state.open || full) return;
      state.open = false;
      wrap.classList.remove('open');
      if (fab) { fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
      lockScroll(false);
      fitViewport();
      emit('close');
    }

    function reset() {
      log.innerHTML = '';
      sugg.innerHTML = '';
      input.value = '';
      send.disabled = true;
      state.started = false;
      state.lastText = '';
      state.lastId = null;
      greet();
    }

    /* Événements */
    if (fab) fab.addEventListener('click', open);
    wrap.addEventListener('click', function (ev) {
      var node = ev.target;
      while (node && node !== wrap) {
        if (node.getAttribute) {
          var act = node.getAttribute('data-act');
          if (act === 'close') { close(); return; }
          if (act === 'reset') { reset(); return; }
          if (act === 'menu') { addUser('Sujets'); reply({ kind: 'menu' }, 'Sujets'); return; }
          if (node.getAttribute('data-share')) { share(node.getAttribute('data-share'), node); return; }
          if (node.classList && node.classList.contains('bcb-chip')) {
            if (node.parentNode === sugg) { input.value = ''; send.disabled = true; sugg.innerHTML = ''; }
            pick(node);
            return;
          }
        }
        node = node.parentNode;
      }
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = input.value;
      input.value = '';
      send.disabled = true;
      sugg.innerHTML = '';
      ask(v);
    });
    var st = null;
    input.addEventListener('input', function () {
      send.disabled = !input.value.replace(/\s/g, '');
      if (st) root.clearTimeout(st);
      st = root.setTimeout(suggest, 120);
    });
    panel.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Escape' || ev.key === 'Esc') && !full) close();
    });
    if (root.visualViewport) {
      root.visualViewport.addEventListener('resize', fitViewport);
      root.visualViewport.addEventListener('scroll', fitViewport);
    }
    root.addEventListener('resize', function () {
      if (!full && state.open) lockScroll(isSmall());
    });

    (containerEl || doc.body).appendChild(host);

    /* API publique */
    root.BouayadChatbot = {
      version: VERSION,
      contentVersion: CONTENT_VERSION,
      config: cfg,
      open: open,
      close: close,
      toggle: function () { if (state.open) close(); else open(); },
      ask: function (text) { open(); ask(text); },
      reset: reset,
      respond: respond
    };

    /* Ouverture automatique ou question passée dans l’adresse (?chatbot=…) */
    var params = {};
    var search = (root.location && root.location.search) || '';
    search.replace(/^\?/, '').split('&').forEach(function (pair) {
      if (!pair) return;
      var kv = pair.split('=');
      try { params[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); } catch (err) { /* ignoré */ }
    });
    var first = params.chatbot || (full ? params.q : '');
    if (first) { open(); ask(first); }
    else if (full || cfg.openOnLoad) open();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this),
  typeof document !== 'undefined' ? document : null);
