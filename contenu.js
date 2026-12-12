/* ===== Contenu des Jeux : univers, cartes, scènes. Aucune logique de jeu ici. ===== */

/* Disposition commune des 14 lieux (carte 160 x 100). Chaque univers donne nom, tags et ambiance à chaque emplacement. */
const DISPOSITION={
  centre:{x:80,y:50,secteur:'centre'},
  n1:{x:44,y:18,secteur:'nord'},n2:{x:76,y:12,secteur:'nord'},n3:{x:108,y:14,secteur:'nord'},n4:{x:138,y:26,secteur:'nord'},
  e1:{x:124,y:50,secteur:'est'},e2:{x:148,y:72,secteur:'est'},e3:{x:116,y:86,secteur:'est'},
  s1:{x:84,y:90,secteur:'sud'},s2:{x:52,y:86,secteur:'sud'},s3:{x:60,y:66,secteur:'sud'},
  o1:{x:18,y:32,secteur:'ouest'},o2:{x:28,y:58,secteur:'ouest'},o3:{x:16,y:84,secteur:'ouest'}
};
const CHEMINS=[['centre','n1'],['centre','n2'],['centre','e1'],['centre','s3'],['centre','o2'],
  ['n1','n2'],['n2','n3'],['n3','n4'],['n4','e1'],['e1','e2'],['e2','e3'],['e3','s1'],['s1','s2'],['s2','o3'],['o3','o2'],['o2','o1'],['o1','n1'],['s2','s3'],['s3','s1'],['o2','s3']];
const FERMETURE_ORDRE=['n3','e2','o1','s1','n4','o3'];

const CARACS=[['sante','❤️','Santé'],['soutiens','📣','Soutiens'],['force','💪','Force'],['agilite','🤸','Agilité'],['survie','🏕️','Survie'],['discretion','🥷','Discrétion'],['charisme','✨','Charisme']];
const STATS=[['force','💪','Force'],['agilite','🤸','Agilité'],['survie','🏕️','Survie'],['discretion','🥷','Discrétion'],['charisme','✨','Charisme']];
const SAVOIRS={grimper:'grimper',survie:'survivre (eau, plantes)',camouflage:'te camoufler',pieges:'poser des pièges',soins:'soigner les blessures'};
const ARCHETYPES=[
  {id:'brute',nom:'La Brute',stats:{force:7,agilite:2,survie:4,discretion:1,charisme:1},desc:'Frappe très fort. Impossible à rater dans un buisson.'},
  {id:'ombre',nom:'L\u2019Ombre',stats:{force:1,agilite:4,survie:3,discretion:7,charisme:1},desc:'Invisible quand il le veut. Fragile si on le trouve.'},
  {id:'charmeur',nom:'Le Charmeur',stats:{force:1,agilite:2,survie:3,discretion:2,charisme:7},desc:'Les sponsors l\u2019adorent. Les combats, beaucoup moins.'},
  {id:'acrobate',nom:'L\u2019Acrobate',stats:{force:2,agilite:7,survie:2,discretion:3,charisme:1},desc:'Esquive tout, grimpe partout, fuit vite.'},
  {id:'survivant',nom:'Le Survivant',stats:{force:2,agilite:3,survie:6,discretion:3,charisme:1},desc:'Encaisse, résiste au froid, trouve à boire et à manger.'},
  {id:'chasseur',nom:'Le Chasseur',stats:{force:4,agilite:4,survie:2,discretion:4,charisme:1},desc:'Ni le plus fort ni le plus discret, mais redoutable partout.'}
];
const TRAITS=[
  {id:'vertige',nom:'Vertige',desc:'−2 à tous les tests dans les lieux en hauteur 🔭.'},
  {id:'insomniaque',nom:'Insomniaque',desc:'La nuit, chaque repos te soigne davantage.'},
  {id:'gourmand',nom:'Gourmand',desc:'Ta Survie fond plus vite : il te faut manger souvent.'},
  {id:'rancunier',nom:'Rancunier',desc:'+2 en attaque contre ceux qui t\u2019ont déjà frappé.'},
  {id:'chanceux',nom:'Chanceux',desc:'Une fois dans la partie, ton premier échec devient une réussite.'},
  {id:'peureux',nom:'Peureux',desc:'+3 pour fuir, mais −1 en attaque.'},
  {id:'frileux',nom:'Frileux',desc:'−2 aux tests face au froid, aux tempêtes et aux avalanches.'}
];
const TONS={humble:'Humble',arrogant:'Arrogant',touchant:'Touchant',drole:'Drôle',mysterieux:'Mystérieux'};

const THEMES={
  massif:{
    id:'massif',titre:'Les Jeux du Massif',accroche:'Une station fermée. Un seul retour en vallée.',
    district:'Station',districts:['Saint-Gervais','Chamonix','Les Contamines','Megève','Les Houches','Combloux','Morzine','Flaine','La Clusaz','Val Thorens'],
    presentateur:'Jean-Claude Poudreuse',juges:'les Pisteurs-Juges',appel:'la place de la mairie, sous les guirlandes de la station',char:'une dameuse décorée',
    secteurs:{centre:'Sommet',nord:'Haute montagne',est:'Domaine skiable',sud:'Vallée',ouest:'Forêt'},
    couleurs:{centre:'#3a5f8a',nord:'#dfe9f3',est:'#a9c4de',sud:'#6f93b5',ouest:'#2f5a46'},
    decor:{nord:['⛰️','🏔️','❄️'],est:['🎿','🚡','⛷️'],sud:['🏚️','🧊','⛪'],ouest:['🌲','🌲','🪵'],centre:['🚠']},
    lieux:{
      centre:{nom:'Gare sommitale',tags:[],butin:.6,amb:'Le vent siffle entre les cabines immobiles de la gare.'},
      n1:{nom:'Refuge',tags:['abri'],butin:.3,amb:'Le refuge sent le bois froid et la vieille soupe.'},
      n2:{nom:'Glacier',tags:['cata','haut'],butin:.55,amb:'La glace bleue craque sous chaque pas.'},
      n3:{nom:'Crevasses',tags:['cata','haut'],butin:.6,amb:'Des fissures sans fond zèbrent la neige.'},
      n4:{nom:'Crête',tags:['cata','haut'],butin:.5,amb:'Sur la crête, on voit toute l’arène… et toute l’arène te voit.'},
      e1:{nom:'Télésiège',tags:['haut'],butin:.45,amb:'Les sièges vides grincent au-dessus du vide.'},
      e2:{nom:'Piste noire',tags:[],butin:.4,amb:'Une pente verglacée, raide comme un mur.'},
      e3:{nom:'Front de neige',tags:[],butin:.4,amb:'Des transats renversés et des skis plantés dans la neige.'},
      s1:{nom:'Village abandonné',tags:[],butin:.5,amb:'Les volets claquent dans les rues vides du village.'},
      s2:{nom:'Lac gelé',tags:['eau'],butin:.35,amb:'La surface du lac gémit sous la glace.'},
      s3:{nom:'Chapelle',tags:['abri'],butin:.35,amb:'La petite chapelle est sombre et silencieuse.'},
      o1:{nom:'Cabane de bûcheron',tags:[],butin:.45,amb:'Une hache est encore plantée dans le billot.'},
      o2:{nom:'Forêt de mélèzes',tags:['cache'],butin:.35,amb:'Les mélèzes étouffent tous les sons.'},
      o3:{nom:'Torrent',tags:['eau'],butin:.35,amb:'Le torrent gronde sous une croûte de glace.'}
    },
    extra:[
      {nom:'Couloir d\u2019avalanche',tags:['cata'],butin:.5,amb:'Un couloir lisse, encore marqué par la dernière coulée.'},
      {nom:'Cascade de glace',tags:['eau','haut'],butin:.45,amb:'Une cascade figée, bleue et immense.'},
      {nom:'Bergerie',tags:['cache'],butin:.4,amb:'Une bergerie de pierres sèches, à moitié sous la neige.'},
      {nom:'Tunnel du train',tags:['cache'],butin:.4,amb:'Le tunnel du vieux train à crémaillère sent la rouille et le froid.'},
      {nom:'Snowpark',tags:[],butin:.45,amb:'Des modules de saut tordus, une rampe arrachée.'},
      {nom:'Gare intermédiaire',tags:['abri'],butin:.45,amb:'Une petite gare de bois, guichet fermé, banc gelé.'},
      {nom:'Barrage',tags:['eau','haut'],butin:.4,amb:'Le mur du barrage domine un lac sombre.'},
      {nom:'Belvédère',tags:['haut'],butin:.35,amb:'Une table d\u2019orientation, et tout le massif à tes pieds.'},
      {nom:'Moraine',tags:['cata'],butin:.4,amb:'Un chaos de cailloux instables, au pied du glacier.'}
    ],
    secrets:[
      {nom:'Bunker des pisteurs',amb:'Une porte blindée cachée dans la roche. Dedans : des rayonnages pleins.',indice:'un plan griffonné au dos d\u2019un forfait'},
      {nom:'Grotte de cristal',amb:'Des cristaux géants luisent dans le noir. Quelqu\u2019un a caché du matériel ici.',indice:'des marques à la craie sur un rocher'},
      {nom:'Salle des machines',amb:'Les moteurs du téléphérique dorment. Une caisse d\u2019outils et de vivres attend.',indice:'une clé étiquetée « machinerie »'}
    ],
    specialites:{'Saint-Gervais':{savoir:'soins',txt:'les thermes : tu sais soigner'},'Chamonix':{savoir:'grimper',txt:'la capitale de l\u2019alpinisme : tu sais grimper'},'Les Contamines':{savoir:'survie',txt:'la vallée sauvage : tu sais survivre'},'Megève':{stat:'charisme',txt:'la station chic : +10 Charisme'},'Les Houches':{savoir:'pieges',txt:'les chasseurs : tu sais poser des pièges'},'Combloux':{savoir:'camouflage',txt:'les forêts : tu sais te camoufler'},'Morzine':{stat:'force',txt:'les bûcherons : +10 Force'},'Flaine':{stat:'agilite',txt:'les freestylers : +10 Agilité'},'La Clusaz':{stat:'survie',txt:'les fondeurs : +10 Survie'},'Val Thorens':{stat:'discretion',txt:'la station la plus haute : +10 Discrétion'}},
    abri:'n1',
    objets:{arme:'un piolet',defense:'des crampons',anti_cata:'un DVA',anti_global:'un thermos',soin:'une trousse de secours',vivres:'des barres de céréales et une gourde'},
    ev:{cata:{nom:'Avalanche',ico:'🌨️',desc:'Un grondement sourd, puis la pente entière se met à glisser vers toi.',cause:'emporté par l’avalanche'},
        global:{nom:'Tempête',ico:'🌬️',desc:'Le blizzard tombe d’un coup. On ne voit plus ses propres mains.',cause:'mort de froid dans la tempête'},
        betes:{nom:'Meute de loups',ico:'🐺',desc:'Des yeux jaunes s’allument entre les arbres. Puis d’autres.',cause:'dévoré par les loups'},
        largage:{nom:'Largage hélico',ico:'🚁'},finale:{nom:'Nuit glaciale',ico:'🌑',cause:'mort d’hypothermie'}},
    mots:{debris:'la neige tassée',source:'un filet d’eau de fonte',baies:'des baies d’argousier',support:'un pylône',cachette:'un trou sous un rocher, à l’abri du vent',bruit:'Un bloc de neige tombe derrière toi. Puis un pas.',feu:'un feu de bois mort'},
    gong:'Le gong résonne contre la montagne. Devant la Gare sommitale, piolets, sacs et thermos sont entassés.',
    costumes:['une combinaison de ski lamée or','un costume de chamois intégral','une doudoune lumineuse qui clignote','une tenue de pisteur couverte de paillettes','un manteau en fausse fourrure de yéti','un casque à LED et des skis aux pieds','une cape en peau de phoque argentée','un bonnet à pompon géant'],
    victoire:'redescend seul en vallée. Vainqueur des Jeux du Massif.',aucun:'La montagne a gagné. Aucun survivant.',fermee:'fermé par les pisteurs',pousse:'Les pisteurs-juges ferment tout. Seule la Gare sommitale reste ouverte.'
  },
  classique:{
    id:'classique',titre:'Les Hunger Games',accroche:'Une arène. Des tributs. Un seul vainqueur.',
    district:'District',districts:['District 1','District 2','District 3','District 4','District 5','District 6','District 7','District 8','District 11','District 12'],
    presentateur:'Caesar Flickerman',juges:'les Juges',appel:'la grand-place du district, encadrée par les Pacificateurs',char:'un char tiré par des chevaux noirs',
    secteurs:{centre:'Corne',nord:'Les Champs',est:'La Forêt',sud:'Les Eaux',ouest:'Les Rochers'},
    couleurs:{centre:'#8a6a2a',nord:'#c9a74a',est:'#2f5a2f',sud:'#2f6f8f',ouest:'#6b6259'},
    decor:{nord:['🌾','🌾','🌻'],est:['🌳','🌲','🌳'],sud:['💧','🌊','🐸'],ouest:['🪨','⛰️','🪨'],centre:['📯']},
    lieux:{
      centre:{nom:'Corne d’abondance',tags:[],butin:.6,amb:'La Corne dorée brille au soleil, entourée de sang séché.'},
      n1:{nom:'Ruines',tags:[],butin:.45,amb:'Des murs effondrés, mangés par le lierre.'},
      n2:{nom:'Champ de blé',tags:['cata','cache'],butin:.4,amb:'Le blé, plus haut que toi, ondule sans vent.'},
      n3:{nom:'Prairie',tags:['cata'],butin:.35,amb:'Une prairie à découvert. Trop calme.'},
      n4:{nom:'Moulin',tags:['haut'],butin:.45,amb:'Les ailes du moulin tournent toutes seules.'},
      e1:{nom:'Lisière',tags:['cache'],butin:.4,amb:'L’ombre des arbres commence ici.'},
      e2:{nom:'Arbre géant',tags:['cata','haut','cache'],butin:.5,amb:'Un arbre immense dont on ne voit pas la cime.'},
      e3:{nom:'Clairière',tags:[],butin:.4,amb:'Une clairière parfaite. Trop parfaite.'},
      s1:{nom:'Rivière',tags:['eau'],butin:.4,amb:'L’eau court vite sur les galets.'},
      s2:{nom:'Marais',tags:['eau'],butin:.35,amb:'La boue aspire tes chevilles à chaque pas.'},
      s3:{nom:'Lac',tags:['eau'],butin:.4,amb:'Un lac immobile, d’un vert presque artificiel.'},
      o1:{nom:'Falaise',tags:['haut'],butin:.45,amb:'La falaise tombe à pic sur des rochers coupants.'},
      o2:{nom:'Grotte',tags:['abri','cache'],butin:.3,amb:'La grotte est humide, sombre, et sent l’animal.'},
      o3:{nom:'Éboulis',tags:[],butin:.4,amb:'Des pierres instables roulent sous les pieds.'}
    },
    extra:[
      {nom:'Ravin',tags:['cata','haut'],butin:.5,amb:'Un ravin aux parois friables, des ossements tout au fond.'},
      {nom:'Cascade',tags:['eau','haut'],butin:.45,amb:'Une cascade gronde ; l\u2019eau est claire, le rocher glissant.'},
      {nom:'Bambouseraie',tags:['cache'],butin:.4,amb:'Des bambous serrés qui claquent au moindre souffle.'},
      {nom:'Verger',tags:[],butin:.5,amb:'Des arbres fruitiers alignés, trop parfaits pour être naturels.'},
      {nom:'Tour en ruine',tags:['haut','abri'],butin:.45,amb:'Une tour effondrée, mais son escalier tient encore.'},
      {nom:'Plage',tags:['eau'],butin:.4,amb:'Une bande de sable noir au bord d\u2019une eau trop calme.'},
      {nom:'Souterrain',tags:['cache','abri'],butin:.35,amb:'Un tunnel humide, éclairé par des champignons phosphorescents.'},
      {nom:'Marécage brûlant',tags:['cata','eau'],butin:.4,amb:'Une eau tiède qui bouillonne par endroits.'},
      {nom:'Clairière aux pièges',tags:[],butin:.45,amb:'Des fils et des collets abandonnés partout.'}
    ],
    secrets:[
      {nom:'Bunker des Juges',amb:'Une trappe sous les feuilles. En dessous : un abri des Juges, oublié.',indice:'un badge des Juges tombé dans la boue'},
      {nom:'Réserve des carrières',amb:'La planque des tributs de carrière : armes et provisions entassées.',indice:'une carte dessinée sur un morceau de tissu'},
      {nom:'Serre abandonnée',amb:'Une serre en verre brisé, pleine de plantes médicinales.',indice:'des graines étiquetées et une flèche gravée'}
    ],
    specialites:{'District 1':{stat:'charisme',txt:'le luxe : +10 Charisme'},'District 2':{stat:'force',txt:'les carrières : +10 Force'},'District 3':{savoir:'pieges',txt:'la technologie : tu sais poser des pièges'},'District 4':{savoir:'survie',txt:'la pêche : tu sais survivre'},'District 5':{stat:'survie',txt:'l\u2019énergie : +10 Survie'},'District 6':{stat:'agilite',txt:'les transports : +10 Agilité'},'District 7':{savoir:'grimper',txt:'le bois : tu sais grimper'},'District 8':{savoir:'camouflage',txt:'le textile : tu sais te camoufler'},'District 11':{savoir:'soins',txt:'l\u2019agriculture : tu sais soigner'},'District 12':{stat:'discretion',txt:'le charbon : +10 Discrétion'}},
    abri:'o2',
    objets:{arme:'un arc',defense:'un bouclier de fortune',anti_cata:'une gourde pleine',anti_global:'un masque',soin:'un baume cicatrisant',vivres:'des galettes et une outre d\u2019eau'},
    ev:{cata:{nom:'Incendie',ico:'🔥',desc:'Une odeur de fumée, puis un mur de flammes qui avance plus vite que toi.',cause:'pris dans les flammes'},
        global:{nom:'Brouillard toxique',ico:'☠️',desc:'Un brouillard vert descend. Chaque inspiration brûle.',cause:'étouffé par le brouillard'},
        betes:{nom:'Guêpes tueuses',ico:'🐝',desc:'Un nid de guêpes génétiquement modifiées tombe à quelques mètres.',cause:'piqué à mort par les guêpes'},
        largage:{nom:'Parachute argenté',ico:'🪂'},finale:{nom:'Les mutations lâchées',ico:'🐺',cause:'achevé par les mutations'}},
    mots:{debris:'des branchages',source:'une flaque d’eau croupie',baies:'des baies sombres',support:'un tronc',cachette:'un creux entre deux racines',bruit:'Une branche craque derrière toi. Puis le silence.',feu:'un petit feu'},
    gong:'Le gong retentit. Devant la Corne d’abondance attendent armes, sacs et provisions.',
    costumes:['un costume en flammes artificielles','une robe de charbon scintillant','une armure dorée de parade','une tenue couverte de plumes de geai','un costume d’arbre vivant','une combinaison miroir','une cape de perles','un uniforme de pêcheur doré'],
    victoire:'est le vainqueur des Hunger Games.',aucun:'Les Juges n’ont épargné personne.',fermee:'inondé par les Juges',pousse:'Les Juges inondent l’arène. Seule la Corne d’abondance émerge encore.'
  }
};

/* ---------- Scènes d'avant-arène (communes aux deux univers, les {mots} viennent du thème) ---------- */
const POSTES=[
  {id:'armes',txt:'Le stand des armes',tag:'Frapper, lancer, encaisser',eff:{stat:{force:1}}},
  {id:'escalade',txt:'Le mur d’escalade',tag:'Tu sauras grimper',eff:{stat:{agilite:1},savoir:'grimper'}},
  {id:'survie',txt:'L’atelier survie',tag:'Tu sauras trouver eau et plantes',eff:{stat:{survie:1},savoir:'survie'}},
  {id:'camouflage',txt:'Le camouflage',tag:'Tu sauras te camoufler',eff:{stat:{discretion:1},savoir:'camouflage'}},
  {id:'pieges',txt:'Les pièges',tag:'Tu sauras poser des pièges',eff:{savoir:'pieges'}},
  {id:'soins',txt:'Les premiers secours',tag:'Tu sauras soigner',eff:{savoir:'soins'}},
  {id:'social',txt:'Observer les autres tributs',tag:'Bon moment pour proposer une alliance',eff:{stat:{charisme:1}}}
];
const SCENES_PRE={
  appel:{titre:'L’Appel',lieu:'AVANT L’ARÈNE · L’APPEL',texte:'Sur {appel}, tout le monde retient son souffle. Le premier nom tiré n’est pas le tien : c’est celui d’un gamin de douze ans, qui ne bouge plus.',
    options:[
      {id:'volontaire',txt:'Te porter volontaire à sa place',tag:'Le public s’en souviendra',ok:{pop:3,stat:{charisme:1},journal:'Volontaire à l’Appel',txt:'Un silence, puis la foule lève trois doigts vers toi.'}},
      {id:'digne',txt:'Monter sur l’estrade sans trembler',tag:'Sang-froid',ok:{pop:1,stat:{survie:1},txt:'Tu ne baisses pas les yeux. Les caméras adorent.'}},
      {id:'observer',txt:'Observer les autres tributs tirés au sort',tag:'Discrétion · repérer les rivaux',ok:{stat:{discretion:1},txt:'Tu retiens les visages. Et qui tremble.'}}
    ]},
  defile:{titre:'Le Défilé',lieu:'AVANT L’ARÈNE · LE DÉFILÉ',texte:'Debout sur {char}, tu remontes l’avenue sous les projecteurs. Des milliers de visages. Des sponsors quelque part.',
    options:[
      {id:'saluer',txt:'Saluer la foule, grand sourire',test:{stat:'charisme',diff:6},ok:{pop:3,txt:'La foule scande ton nom.'},ko:{pop:1,txt:'Quelques applaudissements polis.'}},
      {id:'menacer',txt:'Rester de marbre, regard menaçant',test:{stat:'force',diff:6},ok:{pop:2,txt:'Les sponsors aiment les durs.'},ko:{pop:-1,txt:'Personne n’a peur. Quelques rires.'}},
      {id:'geste',txt:'Lancer quelque chose dans la foule',tag:'Un geste qui fait le tour des écrans',ok:{pop:2,txt:'Une petite fille l’attrape. Les écrans repassent l’image en boucle.'}}
    ]},
  entr1:{titre:'Entraînement, jour 1',lieu:'AVANT L’ARÈNE · CENTRE D’ENTRAÎNEMENT',texte:'Trop de postes, trop peu de temps. Ce que tu ignores sera peut-être ce qui te tuera.',postes:true},
  entr2:{titre:'Entraînement, jour 2',lieu:'AVANT L’ARÈNE · CENTRE D’ENTRAÎNEMENT',texte:'Un tribut brise un mannequin à mains nues. Un autre ne s’entraîne pas : il regarde. Choisis bien.',postes:true},
  evaluation:{titre:'Séance devant {juges}',lieu:'AVANT L’ARÈNE · ÉVALUATION',texte:'Tu as dix minutes. {juges} mangent du raisin sans te regarder. La note, de 1 à 12, sera annoncée à tout le monde.',
    options:[
      {id:'fort',txt:'Montrer ta meilleure caractéristique',tag:'Note selon ton meilleur atout',ok:{note:'fort'}},
      {id:'savoir',txt:'Démontrer un savoir appris à l’entraînement',tag:'Note selon tes savoirs',ok:{note:'savoir'}},
      {id:'cacher',txt:'Cacher ton jeu',tag:'Note faible : on te sous-estimera',ok:{note:'cacher'}},
      {id:'provoquer',txt:'Provoquer les juges',tag:'Quitte ou double',ok:{note:'provoquer'}}
    ]},
  interview1:{titre:'En direct avec {presentateur}',lieu:'AVANT L’ARÈNE · INTERVIEW',texte:'« Alors, dis-nous : qu’est-ce qui te fait croire que tu peux gagner ? » Choisis une façon de te montrer… et garde-la.',
    options:[
      {id:'humble',txt:'« Je ne crois rien. Je vais juste essayer. »',tag:'Humble',ok:{ton:'humble'}},
      {id:'arrogant',txt:'« Regardez-moi. La question se répond toute seule. »',tag:'Arrogant',ok:{ton:'arrogant'}},
      {id:'drole',txt:'« J’ai lu le règlement. Enfin, la première page. »',tag:'Drôle',ok:{ton:'drole'}},
      {id:'mysterieux',txt:'« Vous verrez bien. »',tag:'Mystérieux',ok:{ton:'mysterieux'}}
    ]},
  interview2:{titre:'« Qui t’attend à la maison ? »',lieu:'AVANT L’ARÈNE · INTERVIEW',texte:'{presentateur} se penche vers toi, la voix douce. Les caméras zooment. Les sponsors aiment la cohérence.',
    options:[
      {id:'touchant',txt:'« Ma famille. Je leur ai promis de revenir. »',tag:'Touchant',ok:{ton:'touchant'}},
      {id:'humble',txt:'« Des gens qui méritent mieux que moi. »',tag:'Humble',ok:{ton:'humble'}},
      {id:'arrogant',txt:'« Personne. Je n’ai besoin de personne. »',tag:'Arrogant',ok:{ton:'arrogant'}},
      {id:'drole',txt:'« Mon chat. Il ne sait pas encore que je suis parti. »',tag:'Drôle',ok:{ton:'drole'}},
      {id:'mysterieux',txt:'« Ça, c’est mon affaire. »',tag:'Mystérieux',ok:{ton:'mysterieux'}}
    ]},
  gong:{titre:'Le gong',lieu:'ARÈNE · BAIN DE SANG',texte:'{gong} Soixante secondes sur ta plateforme. Puis le gong. Les autres tributs se ramassent déjà pour bondir.',
    options:[
      {id:'corne',txt:'Foncer au cœur du matériel',test:{stat:'agilite',diff:7},tag2:'Le meilleur matériel, la pire bagarre',ok:{gong:'corne',objets:2,txt:'Tu arrives parmi les premiers et tu rafles deux objets.'},ko:{gong:'corne',objets:1,pv:-1,txt:'Une épaule te percute de plein fouet. Tu repars quand même avec quelque chose.'}},
      {id:'sac',txt:'Attraper le sac le plus proche et filer',test:{stat:'agilite',diff:5},ok:{gong:'fuir',objets:1,txt:'Un sac, une course, et déjà les arbres.'},ko:{gong:'fuir',pv:-1,txt:'Quelqu’un t’arrache le sac. Tu fuis les mains vides et l’arcade en sang.'}},
      {id:'fuir',txt:'Fuir immédiatement',tag:'Sûr, mais les mains vides',ok:{gong:'fuir',txt:'Tu tournes le dos au carnage et tu cours.'}}
    ]}
};

/* ---------- Scènes d'arène en solo ---------- */
const SCENES_SOLO=[
  {cle:'sac',poids:3,titre:'Un sac à moitié enterré',texte:'Un sac dépasse sous {debris}. Quelqu’un l’a perdu… ou c’est un appât.',
    options:[
      {id:'tirer',txt:'Tirer d’un coup sec',test:{stat:'force',diff:6},ok:{objet:'hasard',txt:'Le sac cède. Il y a quelque chose dedans.'},ko:{pv:-1,txt:'Le sac était attaché à un piège. Une lame te taillade la main.'}},
      {id:'verifier',txt:'Vérifier s’il est piégé avant de toucher',test:{stat:'discretion',diff:6,savoir:'pieges'},ok:{objet:'hasard',txt:'Un fil tendu. Tu le coupes, et le sac est à toi.'},ko:{txt:'Tu n’oses pas. Le doute gagne.'}},
      {id:'laisser',txt:'Le laisser et rester discret',tag:'Sûr',ok:{cache:true,txt:'Tu t’éloignes sans un bruit.'}}
    ]},
  {cle:'soif',poids:3,quand:(S,j)=>j.stats.survie<=55,titre:'Soif',texte:'Ta gorge brûle. Tu n’as rien bu depuis des heures. Il y a bien {source}…',
    options:[
      {id:'boire',txt:'Boire sans attendre',test:{stat:'survie',diff:6},ok:{pv:1,boire:3,txt:'L\u2019eau est glacée. Tu revis.'},ko:{pv:-1,boire:2,txt:'L\u2019eau était mauvaise. Ton ventre se tord pendant des heures.'}},
      {id:'chercher',txt:'Chercher une eau plus sûre',test:{stat:'survie',diff:8,savoir:'survie'},ok:{pv:1,boire:4,txt:'Tu trouves une source claire, cachée sous les pierres.'},ko:{txt:'Rien de mieux. Tu perds du temps.'}},
      {id:'tenir',txt:'Te rationner et rester caché',tag:'Sûr',ok:{cache:true,txt:'Tu serres les dents et tu ne bouges plus.'}}
    ]},
  {cle:'eau',poids:4,quand:(S,j,L)=>L.tags.includes('eau'),titre:'Au bord de l’eau',texte:'L’eau, enfin. Mais c’est aussi là que tout le monde finit par venir.',
    options:[
      {id:'boire',txt:'Boire et remplir ce que tu peux',tag:'Repos',ok:{pv:1,boire:5,trace:true,txt:'Tu bois longtemps. Tes traces de pas restent dans la boue.'}},
      {id:'guetter',txt:'Guetter qui vient boire',test:{stat:'discretion',diff:6},ok:{cache:true,revele:true,txt:'Tu observes depuis ta cachette. Tu sais maintenant qui rôde autour.'},ko:{txt:'Personne ne vient. Ou tu ne l’as pas vu.'}},
      {id:'pecher',txt:'Pêcher ou ramasser de quoi manger',test:{stat:'agilite',diff:6,savoir:'survie'},ok:{pv:1,manger:4,boire:2,stat:{survie:1},txt:'Tu manges à ta faim pour la première fois depuis le gong.'},ko:{txt:'Tes doigts gèlent. Rien.'}}
    ]},
  {cle:'blessure',poids:5,quand:(S,j)=>j.pv<j.pvMax,titre:'La blessure',texte:'Ta blessure s’est rouverte. Le sang traverse le tissu.',
    options:[
      {id:'soigner',txt:'Nettoyer et recoudre',test:{stat:'survie',diff:6,savoir:'soins'},ok:{pv:2,txt:'Ça brûle, mais ça tient.'},ko:{pv:-1,txt:'Tes mains tremblent. Tu aggraves la plaie.'}},
      {id:'repos',txt:'T’allonger et attendre',tag:'Repos, si personne ne vient',ok:{pv:1,cache:true,txt:'Tu dors d’un sommeil lourd. Personne ne vient.'}},
      {id:'serrer',txt:'Serrer les dents et continuer',tag:'Sûr',ok:{txt:'Tu ignores la douleur. Pour l’instant.'}}
    ]},
  {cle:'surplomb',poids:3,quand:(S,j,L)=>L.tags.includes('haut'),titre:'Un point haut',texte:'Un surplomb domine les environs. De là-haut, on doit tout voir.',
    options:[
      {id:'grimper',txt:'Grimper tout en haut',test:{stat:'agilite',diff:7,savoir:'grimper'},ok:{revele:true,stat:{agilite:1},txt:'Le vent te coupe le souffle. Tu repères des silhouettes tout autour.'},ko:{pv:-2,txt:'Une prise lâche. Tu tombes de plusieurs mètres.'}},
      {id:'mi',txt:'Grimper à mi-hauteur seulement',test:{stat:'agilite',diff:5},ok:{revele:true,txt:'Tu vois une partie des environs.'},ko:{pv:-1,txt:'Tu glisses et t’écorches.'}},
      {id:'contourner',txt:'Contourner, trop exposé',tag:'Sûr',ok:{txt:'Mieux vaut ne pas se faire voir.'}}
    ]},
  {cle:'nuit',poids:3,nuit:true,titre:'La nuit tombe',texte:'Le froid mord d’un coup. Il faut passer la nuit.',
    options:[
      {id:'feu',txt:'Allumer {feu}',test:{stat:'survie',diff:5,savoir:'survie'},ok:{pv:1,trace:true,txt:'La chaleur te sauve. Mais la fumée se voit de loin.'},ko:{trace:true,txt:'Le feu fume sans chauffer. Et se voit de loin.'}},
      {id:'blottir',txt:'Te blottir sans feu',test:{stat:'survie',diff:6},ok:{cache:true,txt:'Une nuit glaciale, mais invisible.'},ko:{pv:-1,cache:true,txt:'Tu ne sens plus tes pieds au matin.'}},
      {id:'creuser',txt:'Creuser un abri',test:{stat:'force',diff:6},ok:{cache:true,pv:1,txt:'Un abri sommaire, mais il tient.'},ko:{txt:'Tu t’épuises pour rien.'}}
    ]},
  {cle:'piege',poids:2,titre:'Un passage étroit',texte:'Le seul chemin passe ici, entre deux obstacles. Endroit idéal pour un piège.',
    options:[
      {id:'poser',txt:'Poser un piège',test:{stat:'agilite',diff:7,savoir:'pieges'},ok:{piege:true,txt:'Le piège est invisible. Le prochain qui passe le regrettera.'},ko:{pv:-1,txt:'Le mécanisme se referme sur tes doigts.'}},
      {id:'guetter',txt:'Te poster et guetter',test:{stat:'discretion',diff:6,savoir:'camouflage'},ok:{cache:true,revele:true,txt:'Tu vois passer des ombres au loin.'},ko:{txt:'Rien ne bouge.'}},
      {id:'passer',txt:'Passer vite',tag:'Sûr',ok:{txt:'Tu passes sans t’arrêter.'}}
    ]},
  {cle:'bruit',poids:3,titre:'Un bruit',texte:'{bruit}',
    options:[
      {id:'cacher',txt:'Te cacher immédiatement',test:{stat:'discretion',diff:6,savoir:'camouflage'},ok:{cache:true,stat:{discretion:1},txt:'Tu disparais. Rien ne passe.'},ko:{txt:'Tu te caches mal, mais rien ne vient.'}},
      {id:'face',txt:'Faire face, arme au poing',test:{stat:'force',diff:6},ok:{pop:1,txt:'Ce n’était qu’un animal, qui détale. Le public aime ton cran.'},ko:{pv:-1,txt:'Une bête t’a mordu avant de fuir.'}},
      {id:'fuir',txt:'Partir en courant',test:{stat:'agilite',diff:5},ok:{txt:'Tu mets de la distance. Prudent.'},ko:{pv:-1,txt:'Tu trébuches lourdement dans ta fuite.'}}
    ]},
  {cle:'baies',poids:2,titre:'Des baies',texte:'Ton estomac crie. Il y a {baies} sur un buisson. Comestibles ? Peut-être.',
    options:[
      {id:'manger',txt:'En manger une poignée',test:{stat:'survie',diff:7,savoir:'survie'},ok:{pv:1,manger:3,txt:'Sucrées et acides. Tu reprends des forces.'},ko:{pv:-2,txt:'Ta vue se trouble. Tu vomis pendant des heures.'}},
      {id:'goutter',txt:'En goûter une seule et attendre',test:{stat:'survie',diff:5},ok:{manger:1,txt:'Rien de grave. Mais pas grand-chose dans le ventre.'},ko:{pv:-1,txt:'Même une seule, c’était trop.'}},
      {id:'garder',txt:'Les garder pour un piège ou un ennemi',tag:'Sûr',ok:{txt:'Tu les ranges soigneusement.'}}
    ]},
  {cle:'camera',poids:2,jour:true,titre:'Une caméra',texte:'Une caméra te fixe depuis {support}. Le public te regarde, là, maintenant.',
    options:[
      {id:'signe',txt:'Faire un signe à ton {district}',test:{stat:'charisme',diff:5},ok:{pop:2,txt:'Chez toi, on pleure devant l’écran.'},ko:{pop:-1,txt:'Le geste tombe à plat.'}},
      {id:'discours',txt:'Lancer une phrase choc',test:{stat:'charisme',diff:7},ok:{pop:3,txt:'La phrase fait le tour du pays en une heure.'},ko:{pop:-1,txt:'Ta voix déraille. Gênant.'}},
      {id:'ignorer',txt:'L’ignorer et continuer',tag:'Sûr',ok:{txt:'Tu as autre chose à faire que le spectacle.'}}
    ]},
  {cle:'cachette',poids:2,titre:'La cachette',texte:'Tu trouves {cachette}. Personne ne te verrait là-dedans.',
    options:[
      {id:'dormir',txt:'Y dormir enfin',tag:'Repos, à l’abri',ok:{pv:1,cache:true,txt:'Le premier vrai sommeil depuis le gong.'}},
      {id:'amenager',txt:'L’aménager et observer',test:{stat:'discretion',diff:5,savoir:'camouflage'},ok:{cache:true,revele:true,txt:'Bien caché, tu vois sans être vu.'},ko:{cache:true,txt:'Caché, mais aveugle.'}},
      {id:'repartir',txt:'Ne pas s’y attarder',tag:'Sûr',ok:{txt:'Une cachette trop belle, c’est louche.'}}
    ]},
  {cle:'arme',poids:2,titre:'Un éclat de métal',texte:'Quelque chose brille à quelques mètres : on dirait {arme}, abandonné.',
    options:[
      {id:'prendre',txt:'Le ramasser vite',test:{stat:'agilite',diff:5},ok:{objet:'arme',txt:'Il est à toi. Il te rassure.'},ko:{pv:-1,txt:'C’était un appât : une branche te fouette le visage. Tu le prends quand même.',objet:'arme'}},
      {id:'observer',txt:'Observer d’abord les alentours',test:{stat:'discretion',diff:6},ok:{objet:'arme',revele:true,txt:'Personne ne surveille. Tu le prends, et tu vois qui rôde.'},ko:{txt:'Quelqu’un d’autre le ramasse avant toi.'}},
      {id:'laisser',txt:'Le laisser : trop facile',tag:'Sûr',ok:{txt:'Tu passes ton chemin.'}}
    ]},
  {cle:'repit',poids:2,jour:true,titre:'Un répit',texte:'Un moment de calme. Rare. Pas un bruit à des centaines de mètres.',
    options:[
      {id:'dormir',txt:'Dormir',tag:'Repos',ok:{pv:1,txt:'Tu dors comme une pierre.'}},
      {id:'entrainer',txt:'T’entraîner avec ce que tu as',test:{stat:'survie',diff:5},ok:{stat:{force:1},txt:'Tes gestes deviennent plus sûrs.'},ko:{txt:'Trop fatigué pour progresser.'}},
      {id:'fouiller',txt:'Fouiller les environs',butin:true,tag:'Chance selon le lieu',ok:{objet:'hasard',txt:'Tu trouves quelque chose d’utile.'},ko:{txt:'Rien du tout.'}}
    ]},
  {cle:'abri',poids:4,quand:(S,j,L)=>L.tags.includes('abri'),titre:'Un toit',texte:'Un vrai abri. Des murs, ou presque. Les autres doivent le savoir aussi.',
    options:[
      {id:'barricader',txt:'Te barricader',test:{stat:'force',diff:6},ok:{cache:true,pv:1,txt:'Personne n’entrera sans bruit.'},ko:{pv:1,txt:'La porte ne ferme pas, mais tu te reposes.'}},
      {id:'fouiller',txt:'Fouiller les placards',butin:true,tag:'Chance selon le lieu',ok:{objet:'hasard',txt:'Quelqu’un a laissé quelque chose ici.'},ko:{txt:'Déjà pillé.'}},
      {id:'partir',txt:'Ne pas rester : trop évident',tag:'Sûr',ok:{txt:'Tu repars avant que d’autres arrivent.'}}
    ]}
];

/* Scènes ajoutées : indices des lieux secrets, trésor, faim, nuit */
SCENES_SOLO.push(
  {cle:'indice',poids:3,quand:(S,j)=>!!S.monde&&Object.keys(S.monde.lieux).some(z=>S.monde.lieux[z].secret&&!j.secrets.includes(z)),titre:'Un indice',texte:'Par terre, presque invisible : {indice}. Ça indique un endroit qui n\u2019est sur aucune carte.',
    options:[
      {id:'dechiffrer',txt:'Prendre le temps de le déchiffrer',test:{stat:'discretion',diff:5,savoir:'survie'},ok:{secret:true,txt:'Tu comprends : un lieu caché existe, et tu sais comment y aller.'},ko:{txt:'Tu n\u2019y comprends rien. L\u2019indice reste un mystère.'}},
      {id:'empocher',txt:'L\u2019empocher et repartir vite',tag:'Une chance sur deux de comprendre plus tard',ok:{secretChance:.5,txt:'Tu l\u2019étudieras plus tard.'}},
      {id:'ignorer',txt:'L\u2019ignorer : sûrement un piège des organisateurs',tag:'Sûr',ok:{txt:'Tu passes ton chemin.'}}
    ]},
  {cle:'tresor',poids:50,quand:(S,j,L)=>!!L.secret,titre:'Le lieu caché',texte:'Tu y es. Personne d\u2019autre ne semble connaître cet endroit… pour l\u2019instant.',
    options:[
      {id:'piller',txt:'Tout fouiller',tag:'Le meilleur butin de l\u2019arène',ok:{objets:2,manger:3,boire:3,pv:1,txt:'Des rayonnages entiers : tu remplis ton sac, tu manges, tu bois.'}},
      {id:'reposer',txt:'Dormir en sécurité',tag:'Long repos, à l’abri',ok:{pv:2,cache:true,manger:1,txt:'Le meilleur sommeil depuis le début des Jeux.'}},
      {id:'pieger',txt:'Piéger l\u2019entrée pour les suivants',test:{stat:'agilite',diff:5,savoir:'pieges'},ok:{piege:true,objet:'hasard',txt:'Le prochain visiteur aura une mauvaise surprise.'},ko:{objet:'hasard',txt:'Le piège ne tient pas, mais tu repars avec quelque chose.'}}
    ]},
  {cle:'faim',poids:6,quand:(S,j)=>j.stats.survie<=35,titre:'La faim',texte:'Ton ventre te tord. Tu n\u2019as rien mangé de consistant depuis trop longtemps.',
    options:[
      {id:'chasser',txt:'Chasser un petit animal',test:{stat:'agilite',diff:6,savoir:'pieges'},ok:{manger:4,txt:'Ce n\u2019est pas grand-chose, mais c\u2019est chaud.'},ko:{txt:'L\u2019animal file entre tes doigts.'}},
      {id:'racines',txt:'Déterrer des racines',test:{stat:'survie',diff:5,savoir:'survie'},ok:{manger:3,txt:'Amer, filandreux, mais nourrissant.'},ko:{pv:-1,manger:1,txt:'Mauvaise racine. Tu le paies cher.'}},
      {id:'serrer',txt:'Serrer la ceinture',tag:'Sûr, mais la faim reste',ok:{cache:true,txt:'Tu attends, immobile, en économisant tes forces.'}}
    ]},
  {cle:'feu_lointain',poids:3,nuit:true,titre:'Une lueur au loin',texte:'Dans la nuit, une petite lueur danse au loin. Un feu de camp. Quelqu\u2019un a froid… ou tend un piège.',
    options:[
      {id:'observer',txt:'Observer d\u2019où ça vient',test:{stat:'discretion',diff:5},ok:{revele:true,txt:'Tu repères qui campe autour de toi.'},ko:{txt:'La lueur s\u2019éteint avant que tu comprennes.'}},
      {id:'dormir',txt:'Dormir en te cachant',tag:'Repos, à l’abri',ok:{pv:1,cache:true,txt:'Tu dors d\u2019un œil.'}},
      {id:'guetter',txt:'Monter la garde toute la nuit',tag:'Sûr',ok:{txt:'Rien ne vient. Tu es épuisé, mais vivant.'}}
    ]}
);

/* ---------- Scènes d'événement (remplacent la scène du lieu) ---------- */
const SCENES_EVENT={
  cata:{titre:'{cata}',texte:'{cata_desc}',options:[
    {id:'objet',txt:'Utiliser {anti_cata}',requiert:'anti_cata',tag:'Protège à coup sûr',ok:{consomme:'anti_cata',txt:'Tu t’en sors grâce à {anti_cata}.'}},
    {id:'courir',txt:'Courir sur le côté',test:{stat:'agilite',diff:8},ok:{txt:'Ça passe à quelques mètres derrière toi.'},ko:{pv:-2,cause:'cata',txt:'Tu es pris, roulé, écrasé.'}},
    {id:'abriter',txt:'T’abriter derrière un rocher',test:{stat:'survie',diff:7},ok:{txt:'Le rocher tient. Toi aussi.'},ko:{pv:-2,cause:'cata',txt:'Le rocher ne suffit pas.'}}]},
  global:{titre:'{global}',texte:'{global_desc}',options:[
    {id:'objet',txt:'Utiliser {anti_global}',requiert:'anti_global',tag:'Protège à coup sûr',ok:{consomme:'anti_global',txt:'{anti_global} te sauve la mise.'}},
    {id:'attendre',txt:'Te recroqueviller et attendre',test:{stat:'survie',diff:7},ok:{txt:'Tu tiens bon jusqu’au bout.'},ko:{pv:-1,cause:'global',txt:'Tu en ressors très affaibli.'}},
    {id:'bouger',txt:'Marcher pour ne pas t’arrêter',test:{stat:'agilite',diff:6},ok:{txt:'Tu trouves un recoin à temps.'},ko:{pv:-1,cause:'global',txt:'Tu te perds dans la tourmente.'}}]},
  betes:{titre:'{betes}',texte:'{betes_desc}',options:[
    {id:'fuir',txt:'Fuir à toutes jambes',test:{stat:'agilite',diff:7},ok:{txt:'Tu les sèmes.'},ko:{pv:-1,cause:'betes',txt:'Elles te rattrapent un instant.'}},
    {id:'grimper',txt:'Grimper hors de portée',test:{stat:'agilite',diff:8,savoir:'grimper'},ok:{txt:'Tu attends en hauteur qu’elles partent.'},ko:{pv:-2,cause:'betes',txt:'Tu glisses en plein milieu.'}},
    {id:'combattre',txt:'Te battre',test:{stat:'force',diff:8},ok:{pop:2,stat:{force:1},txt:'Tu les repousses. Le public est debout.'},ko:{pv:-2,cause:'betes',txt:'Elles sont trop nombreuses.'}}]},
  largage:{titre:'{largage}',texte:'Un parachute argenté descend, juste au-dessus de toi.',options:[
    {id:'attraper',txt:'Sauter pour l\u2019attraper en l\u2019air',test:{stat:'agilite',diff:6},ok:{objets:2,manger:2,boire:2,txt:'Tu l’arraches au vol : deux objets !'},ko:{objet:'hasard',pv:-1,txt:'Tu retombes mal, mais tu as le colis.'}},
    {id:'attendre',txt:'Attendre qu’il touche le sol',tag:'Sûr, mais on te verra',ok:{objet:'hasard',trace:true,txt:'Tu le récupères. Le reflet argenté s’est vu de loin.'}}]}
};

/* ---------- Rencontres ---------- */
const RENCONTRE={
  inconnu:{titre:'Rencontre',options:[
    {id:'main',txt:'Tendre la main',tag:'Proposer une alliance. Si l’autre attaque, tu es à découvert.'},
    {id:'attaquer',txt:'Attaquer',tag:'Force contre agilité'},
    {id:'fuir',txt:'Fuir',tag:'Agilité contre agilité s’il te poursuit'},
    {id:'cacher',txt:'Te cacher et observer',tag:'Discrétion'}]},
  allie:{titre:'Retrouvailles',options:[
    {id:'equipe',txt:'Faire équipe : chasser ensemble',tag:'Fouille facilitée'},
    {id:'veiller',txt:'Monter la garde pendant qu’il dort',tag:'Repos pour vous deux, si personne ne trahit'},
    {id:'trahir',txt:'Le trahir',tag:'Coup bonus. Tu quittes l’alliance'}]}
};

if(typeof module!=='undefined')module.exports={ARCHETYPES,TRAITS,DISPOSITION,CHEMINS,FERMETURE_ORDRE,STATS,CARACS,SAVOIRS,TONS,THEMES,POSTES,SCENES_PRE,SCENES_SOLO,SCENES_EVENT,RENCONTRE};
