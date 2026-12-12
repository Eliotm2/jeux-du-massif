/* ===== Moteur des Jeux : aucune dépendance au navigateur, testable sous Node ===== */
const STATS=[['force','💪','Force'],['agilite','🤸','Agilité'],['endurance','❤️','Endurance'],['discretion','🥷','Discrétion'],['charisme','✨','Charisme']];
const STAT_MAX=9,MAX_JOUEURS=10,ALLIANCE_MAX=3,FERMETURE_DEBUT=5,FINALE=11,COLIS_ELIMINE=2,BUDGET_MJ=5;
const ACTIONS=['fouiller','cacher','attaquer','repos'];
const ROLES=['arme','defense','anti_cata','anti_global','soin'];
const COLIS=['soin','arme','defense','protection'];
const COULEURS=['#ff7a45','#4cc9f0','#f9c74f','#90be6d','#f28482','#b79cff','#43d9ad','#ffd6a5','#e56bff','#9bb1ff'];
const COULEURS_ALLIANCE=['#ffd166','#06d6a0','#ef476f','#118ab2','#c77dff'];
const TONS={
  humble:{nom:'Humble',effet:'+1 Charisme',citations:['« Je veux juste rentrer chez moi. »','« Je ne suis pas là pour gagner, juste pour survivre. »','« Les autres sont plus forts que moi, je le sais. »']},
  arrogant:{nom:'Arrogant',effet:'Gros gain de popularité si tu es fort, sinon le public se moque',citations:['« Vous pouvez déjà graver mon nom sur le trophée. »','« Les autres ? Je ne les ai même pas remarqués. »','« Ce sera rapide. »']},
  touchant:{nom:'Touchant',effet:'Une chance sur deux d’émouvoir tout le monde (+3 popularité)',citations:['« J’ai promis à ma petite sœur de revenir. »','« Je pense à ceux qui me regardent ce soir. »','« Si je ne reviens pas, dites-leur que j’ai essayé. »']},
  drole:{nom:'Drôle',effet:'Popularité selon ton charisme',citations:['« Mon plan ? Courir. Vite. Dans la bonne direction, si possible. »','« J’ai demandé où étaient les toilettes, on m’a montré l’arène. »','« Je compte me cacher derrière quelqu’un de plus grand. »']},
  mysterieux:{nom:'Mystérieux',effet:'+1 Discrétion',citations:['« … »','« Vous verrez bien. »','« Je ne dirai rien. »']}
};
const THEMES={
  massif:{
    id:'massif',titre:'Les Jeux du Massif',accroche:'Une station fermée. Un seul retour en vallée.',
    district:'Station',districts:['Saint-Gervais','Chamonix','Les Contamines','Megève','Les Houches','Combloux','Morzine','Flaine','La Clusaz','Val Thorens'],
    presentateur:'Jean-Claude Poudreuse',
    zones:[
      {id:'centre',nom:'Gare sommitale',x:50,y:50,butin:.6,tags:[]},
      {id:'glacier',nom:'Glacier',x:50,y:11,butin:.55,tags:['cata']},
      {id:'crete',nom:'Crête',x:86,y:30,butin:.5,tags:['cata']},
      {id:'telesiege',nom:'Télésiège',x:86,y:72,butin:.45,tags:[]},
      {id:'front',nom:'Front de neige',x:50,y:90,butin:.4,tags:[]},
      {id:'foret',nom:'Forêt de mélèzes',x:14,y:72,butin:.35,tags:['cache']},
      {id:'refuge',nom:'Refuge',x:14,y:30,butin:.3,tags:['abri']}
    ],
    fermeture:['glacier','crete','refuge','telesiege','foret','front'],
    objets:{arme:'un piolet',defense:'des crampons',anti_cata:'un DVA',anti_global:'un thermos',soin:'une trousse de secours'},
    ev:{cata:{nom:'Avalanche',ico:'🌨️',cause:'emporté par l’avalanche'},global:{nom:'Tempête',ico:'🌬️',cause:'mort de froid dans la tempête'},betes:{nom:'Meute de loups',ico:'🐺',cause:'dévoré par les loups'},largage:{nom:'Largage hélico',ico:'🚁'},finale:{nom:'Nuit glaciale',ico:'🌑',cause:'mort d’hypothermie'}},
    bain:'Le gong retentit. Tout le matériel est entassé devant la Gare sommitale.',
    costumes:['une combinaison de ski lamée or','un costume de chamois intégral','une doudoune lumineuse qui clignote','une tenue de pisteur couverte de paillettes','un manteau en fausse fourrure de yéti','un casque à LED et des skis aux pieds','une cape en peau de phoque argentée','un bonnet à pompon géant'],
    victoire:'redescend seul en vallée. Vainqueur des Jeux du Massif.',aucun:'La montagne a gagné. Aucun survivant.',fermee:'accès fermé par les pisteurs'
  },
  classique:{
    id:'classique',titre:'Les Hunger Games',accroche:'Une arène. Des tributs. Un seul vainqueur.',
    district:'District',districts:['District 1','District 2','District 3','District 4','District 5','District 6','District 7','District 8','District 11','District 12'],
    presentateur:'Caesar Flickerman',
    zones:[
      {id:'centre',nom:'Corne d’abondance',x:50,y:50,butin:.6,tags:[]},
      {id:'champ',nom:'Champ de blé',x:50,y:11,butin:.45,tags:['cata']},
      {id:'foret',nom:'Forêt',x:86,y:30,butin:.45,tags:['cata','cache']},
      {id:'lac',nom:'Lac',x:86,y:72,butin:.5,tags:[]},
      {id:'rochers',nom:'Rochers',x:50,y:90,butin:.35,tags:[]},
      {id:'marais',nom:'Marais',x:14,y:72,butin:.4,tags:[]},
      {id:'grotte',nom:'Grotte',x:14,y:30,butin:.3,tags:['abri']}
    ],
    fermeture:['champ','marais','rochers','grotte','lac','foret'],
    objets:{arme:'un arc',defense:'un bouclier de fortune',anti_cata:'une gourde pleine',anti_global:'un masque',soin:'un baume cicatrisant'},
    ev:{cata:{nom:'Incendie',ico:'🔥',cause:'pris dans les flammes'},global:{nom:'Brouillard toxique',ico:'☠️',cause:'étouffé par le brouillard'},betes:{nom:'Guêpes tueuses',ico:'🐝',cause:'piqué à mort par les guêpes'},largage:{nom:'Parachutes argentés',ico:'🪂'},finale:{nom:'Les mutations lâchées',ico:'🐺',cause:'achevé par les mutations'}},
    bain:'Le gong retentit. Armes et sacs attendent devant la Corne d’abondance.',
    costumes:['un costume en flammes artificielles','une robe de charbon scintillant','une armure dorée de parade','une tenue couverte de plumes de geai','un costume d’arbre vivant','une combinaison miroir','une cape de perles','un uniforme de pêcheur doré'],
    victoire:'est le vainqueur des Hunger Games.',aucun:'Les Juges n’ont épargné personne.',fermee:'inondée par les Juges'
  }
};

const th=S=>THEMES[S.theme]||THEMES.massif;
const zoneDe=(S,id)=>th(S).zones.find(z=>z.id===id);
const zoneNom=(S,id)=>(zoneDe(S,id)||{nom:id}).nom;
const anneau=S=>th(S).zones.filter(z=>z.id!=='centre').map(z=>z.id);
function voisins(S,id){const a=anneau(S);if(id==='centre')return a.slice();const i=a.indexOf(id);if(i<0)return['centre'];return['centre',a[(i+a.length-1)%a.length],a[(i+1)%a.length]];}
function accessibles(S,j){const o=z=>!S.fermees.includes(z);return(o(j.zone)?[j.zone]:[]).concat(voisins(S,j.zone).filter(o));}
const nomStat=k=>(STATS.find(s=>s[0]===k)||[k,'',k])[2];
const icoStat=k=>(STATS.find(s=>s[0]===k)||[k,''])[1];
const objetNom=(S,role)=>th(S).objets[role]||role;
const liste=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' et '+n[n.length-1];
const pvMaxDe=j=>3+Math.floor(j.stats.endurance/3);
const etoiles=j=>Math.max(0,Math.min(5,Math.ceil((j.pop||0)/3)));
const allies=(a,b)=>!!a.alliance&&a.alliance===b.alliance&&a.id!==b.id;

function alea(graine){let a=graine>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const pioche=(r,t)=>t[Math.floor(r()*t.length)];
function melange(r,t){t=t.slice();for(let i=t.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[t[i],t[k]]=[t[k],t[i]];}return t;}

/* Probabilités affichées aux joueurs */
function pDuel(att,def){let n=0;for(let a=1;a<=6;a++)for(let d=1;d<=6;d++)if(att+a>def+d)n++;return n/36;}
const chanceCache=(S,j,zone)=>Math.min(.9,.3+.1*j.stats.discretion+((zoneDe(S,zone||j.zone)||{tags:[]}).tags.includes('cache')?.2:0));
const chanceFouille=(S,j,zone)=>{zone=zone||j.zone;const b=S.bulletin;if(b&&b.type==='largage'&&b.zone===zone)return 1;return Math.min(.95,(zoneDe(S,zone)||{butin:.3}).butin+.03*j.stats.endurance+(S.manche===1&&zone==='centre'?.2:0));};
const chanceTouche=(a,b)=>pDuel(a.stats.force+(a.objets.includes('arme')?1:0),b.stats.agilite+(b.objets.includes('defense')?2:0));

function etatInitial(salle){return{salle,theme:'massif',phase:'lobby',manche:0,joueurs:[],fermees:[],fermeture:null,bulletin:null,scenes:[],fil:[],props:[],alliances:{},colisFile:[],budgetMj:BUDGET_MJ,ordreMorts:[],fin:0,defileIdx:0,carte:null,fini:false,vainqueur:null,mj:false,seq:0,v:0};}
function annoncer(S,txt){S.fil.unshift({txt,m:S.manche});S.fil.length=Math.min(S.fil.length,14);}

function ajouterJoueur(S,id,nom){
  nom=String(nom||'').trim().slice(0,16);
  if(!id||!nom)return false;
  const deja=S.joueurs.find(j=>j.id===id);
  if(deja){if(S.phase==='lobby')deja.nom=nom;return true;}
  if(S.phase!=='lobby'||S.joueurs.length>=MAX_JOUEURS)return false;
  S.joueurs.push({id,nom,couleur:COULEURS[S.joueurs.length],vivant:true,zone:'centre',objets:[],journal:[],kills:0,ennemis:[],alliance:null,pop:0,stats:{force:1,agilite:1,endurance:1,discretion:1,charisme:1},pv:3,pvMax:3,district:'',costume:'',note:null,choix:null,entr:null,ton:null,colis:0,mortManche:0});
  return true;
}

function changerStat(S,j,k,d,raison){
  const v=Math.max(1,Math.min(STAT_MAX,j.stats[k]+d));
  if(v===j.stats[k])return;
  j.stats[k]=v;j.journal.push({m:S.manche,txt:(d>0?'+':'')+d+' '+nomStat(k)+' ('+raison+')'});
  if(k==='endurance'){const m=pvMaxDe(j);if(m>j.pvMax&&j.vivant)j.pv++;j.pvMax=m;j.pv=Math.min(j.pv,m);}
}

/* ---------- Avant l'arène ---------- */
function moisson(S,r){
  const T=th(S),dist=melange(r,T.districts),cos=melange(r,T.costumes);
  S.joueurs.forEach((j,i)=>{
    const s={force:1,agilite:1,endurance:1,discretion:1,charisme:1},k=Object.keys(s);let n=8;
    while(n>0){const c=k[Math.floor(r()*k.length)];if(s[c]<5){s[c]++;n--;}}
    Object.assign(j,{stats:s,district:dist[i%dist.length],costume:cos[i%cos.length],pop:s.charisme,objets:[],journal:[],kills:0,ennemis:[],alliance:null,vivant:true,zone:'centre',note:null,entr:null,ton:null,choix:null,colis:0,mortManche:0});
    j.pvMax=pvMaxDe(j);j.pv=j.pvMax;
  });
  S.phase='moisson';
  return[{ico:'🎟️',titre:'La Moisson',texte:S.joueurs.length+' noms tirés au sort. '+S.joueurs.length+' tributs pour '+T.titre+'.',duree:4500}]
    .concat(S.joueurs.map(j=>({ico:'🎟️',titre:j.nom,texte:T.district+' : '+j.district+'.  '+STATS.map(s=>s[1]+' '+j.stats[s[0]]).join('   '),duree:4200})));
}
function applaudir(S,de,cible){
  if(S.phase!=='defile')return false;
  const c=S.joueurs[S.defileIdx];
  if(!c||c.id!==cible||de===cible)return false;
  S.applaudi=S.applaudi||{};const l=S.applaudi[cible]=S.applaudi[cible]||[];
  if(l.includes(de))return false;
  l.push(de);c.pop+=1;return true;
}
function entrainer(S,id,stat,style){const j=S.joueurs.find(j=>j.id===id);if(S.phase!=='entrainement'||!j||!j.stats[stat]||!['impressionner','cacher'].includes(style))return false;j.entr={stat,style};return true;}
function appliquerEntrainement(S,r){
  const cartes=[{ico:'⚖️',titre:'Les notes des Juges',texte:'Chaque tribut a eu quelques minutes pour impressionner les Juges.',duree:4000}];
  S.joueurs.forEach(j=>{
    const e=j.entr||{stat:pioche(r,Object.keys(j.stats)),style:'impressionner'};
    changerStat(S,j,e.stat,1,'entraînement');
    const vals=Object.values(j.stats),max=Math.max(...vals),somme=vals.reduce((a,b)=>a+b,0);
    if(e.style==='cacher'){j.note=1+Math.floor(r()*4);changerStat(S,j,'discretion',1,'cache son jeu aux Juges');}
    else{j.note=Math.max(1,Math.min(12,Math.round(max*1.3+(somme-max)/5+r()*3-1)));j.pop+=Math.floor(j.note/3);}
    cartes.push({ico:'⚖️',titre:j.nom,texte:'Note des Juges : '+j.note+' / 12'+(j.note>=10?'. Impressionnant.':j.note<=3?'. Le public s’interroge…':'.'),duree:3800});
  });
  return cartes;
}
function choisirTon(S,id,ton){const j=S.joueurs.find(j=>j.id===id);if(S.phase!=='interview'||!j||!TONS[ton])return false;j.ton=ton;return true;}
function appliquerInterviews(S,r){
  const T=th(S),cartes=[{ico:'🎤',titre:'Les interviews',texte:T.presentateur+' reçoit les tributs sur le plateau.',duree:4000}];
  S.joueurs.forEach(j=>{
    const ton=j.ton||pioche(r,Object.keys(TONS));let effet;
    if(ton==='humble'){changerStat(S,j,'charisme',1,'interview humble');j.pop+=1;effet='Le public apprécie la sincérité.';}
    else if(ton==='arrogant'){if(j.stats.force>=4){j.pop+=3;effet='Le public adore. Les autres tributs, moins.';}else{j.pop=Math.max(0,j.pop-1);effet='Rires gênés dans la salle.';}}
    else if(ton==='touchant'){if(r()<.5){j.pop+=3;effet='Des larmes dans le public.';}else{j.pop+=1;effet='Quelques applaudissements polis.';}}
    else if(ton==='drole'){j.pop+=Math.ceil(j.stats.charisme/2);effet='La salle éclate de rire.';}
    else{changerStat(S,j,'discretion',1,'interview mystérieuse');effet='Personne ne sait quoi penser.';}
    cartes.push({ico:'🎤',titre:j.nom,texte:pioche(r,TONS[ton].citations)+'  '+effet,duree:4800});
  });
  return cartes;
}

/* ---------- Alliances, dons, colis ---------- */
function membres(S,aid){return S.joueurs.filter(j=>j.vivant&&j.alliance===aid);}
function tailleUnion(S,a,b){const ma=a.alliance?membres(S,a.alliance).length:1,mb=b.alliance?membres(S,b.alliance).length:1;return ma+mb;}
function raisonRefusProposition(S,a,b){
  if(!a||!b||!a.vivant||!b.vivant||a.id===b.id)return'impossible';
  if(!['entrainement','interview','choix'].includes(S.phase))return'pas maintenant';
  if(allies(a,b))return'déjà alliés';
  if(a.alliance&&b.alliance)return'chacun a déjà son alliance';
  if(tailleUnion(S,a,b)>ALLIANCE_MAX)return'alliance complète ('+ALLIANCE_MAX+' max)';
  if(S.props.some(p=>(p.de===a.id&&p.a===b.id)||(p.de===b.id&&p.a===a.id)))return'proposition déjà en attente';
  return null;
}
function proposer(S,de,a){
  const A=S.joueurs.find(j=>j.id===de),B=S.joueurs.find(j=>j.id===a),r=raisonRefusProposition(S,A,B);
  if(r)return r;
  S.props.push({id:'p'+(++S.seq),de,a});annoncer(S,'🤝 '+A.nom+' propose une alliance à '+B.nom+'.');return null;
}
function repondre(S,pid,qui,ok){
  const i=S.props.findIndex(p=>p.id===pid&&p.a===qui);if(i<0)return false;
  const p=S.props.splice(i,1)[0],A=S.joueurs.find(j=>j.id===p.de),B=S.joueurs.find(j=>j.id===p.a);
  if(!ok){annoncer(S,'✋ '+B.nom+' refuse l’alliance de '+A.nom+'.');return true;}
  const r=raisonRefusProposition(S,A,B);if(r==='déjà alliés')return true;if(r&&r!=='proposition déjà en attente'){annoncer(S,'✋ Alliance '+A.nom+' – '+B.nom+' impossible : '+r+'.');return true;}
  let aid=A.alliance||B.alliance;
  if(!aid){aid='a'+(++S.seq);S.alliances[aid]={couleur:COULEURS_ALLIANCE[Object.keys(S.alliances).length%COULEURS_ALLIANCE.length]};}
  A.alliance=aid;B.alliance=aid;A.pop+=1;B.pop+=1;
  A.journal.push({m:S.manche,txt:'Alliance avec '+B.nom});B.journal.push({m:S.manche,txt:'Alliance avec '+A.nom});
  // Les propositions devenues sans objet disparaissent
  S.props=S.props.filter(q=>{const x=S.joueurs.find(j=>j.id===q.de),y=S.joueurs.find(j=>j.id===q.a);return x&&y&&!allies(x,y)&&!(x.alliance&&y.alliance)&&tailleUnion(S,x,y)<=ALLIANCE_MAX;});
  annoncer(S,'🤝 '+B.nom+' accepte : alliance avec '+liste(membres(S,aid).filter(x=>x.id!==B.id).map(x=>x.nom))+'.');
  return true;
}
function quitterAlliance(S,j,raison){
  const aid=j.alliance;if(!aid)return;j.alliance=null;
  const reste=membres(S,aid);if(reste.length===1)reste[0].alliance=null;
  if(raison)annoncer(S,raison);
}
function rompre(S,id){const j=S.joueurs.find(j=>j.id===id);if(!j||!j.vivant||!j.alliance)return false;quitterAlliance(S,j,'💔 '+j.nom+' quitte son alliance.');return true;}
function donner(S,id,cible,role){
  const a=S.joueurs.find(j=>j.id===id),b=S.joueurs.find(j=>j.id===cible);
  if(!a||!b||!a.vivant||!b.vivant||!allies(a,b)||S.phase!=='choix')return false;
  const k=a.objets.indexOf(role);if(k<0)return false;
  a.objets.splice(k,1);b.objets.push(role);annoncer(S,'🎁 '+a.nom+' donne '+objetNom(S,role)+' à '+b.nom+'.');return true;
}
function envoyerColis(S,de,cible,type){
  const b=S.joueurs.find(j=>j.id===cible);
  if(!b||!b.vivant||!COLIS.includes(type)||!['choix','entrainement','interview'].includes(S.phase))return false;
  let qui;
  if(de==='mj'){if(S.budgetMj<=0)return false;S.budgetMj--;qui='Le Maître du jeu';}
  else{const s=S.joueurs.find(j=>j.id===de);if(!s||s.vivant||s.colis<=0)return false;s.colis--;qui=s.nom;}
  S.colisFile.push({cible,type,qui});annoncer(S,'🪂 Un sponsor prépare un colis pour '+b.nom+'.');return true;
}
function livrer(S,r,j,type){
  if(type==='soin'){const avant=j.pv;j.pv=Math.min(j.pvMax,j.pv+2);return j.pv>avant?'+'+(j.pv-avant)+' PV':'des soins (déjà en forme)';}
  const role=type==='protection'?pioche(r,['anti_cata','anti_global']):type;
  j.objets.push(role);return objetNom(S,role);
}

/* ---------- Manches ---------- */
function tirerBulletin(S,r){
  if(S.manche===1)return{type:'bain',p:1};
  if(S.manche>=FINALE)return{type:'finale',p:1};
  const T=th(S),ouv=T.zones.filter(z=>!S.fermees.includes(z.id)),cata=ouv.filter(z=>z.tags.includes('cata')).map(z=>z.id);
  const t=[['calme',1],['global',1.5],['betes',1.5],['largage',1.5]];if(cata.length)t.push(['cata',2]);
  let x=r()*t.reduce((a,b)=>a+b[1],0),type='calme';for(const [k,w] of t){if((x-=w)<0){type=k;break;}}
  if(type==='cata')return{type,zones:cata,p:.7};
  if(type==='betes')return{type,zone:pioche(r,ouv.filter(z=>z.id!=='centre').map(z=>z.id).concat(['centre'])),p:.7};
  if(type==='largage')return{type,zone:pioche(r,ouv).id,p:1};
  if(type==='global')return{type,p:.7};
  return{type:'calme',p:1};
}
function texteBulletin(S,b){
  if(!b)return'';const T=th(S),sur=b.mj?' (certain)':'',o=r=>objetNom(S,r);
  switch(b.type){
    case'bain':return T.bain+' Foncer au centre ou fuir ?';
    case'calme':return'Rien à signaler. Calme trompeur.';
    case'cata':return T.ev.cata.nom+' probable'+sur+' : '+liste(b.zones.map(z=>zoneNom(S,z)))+'. Protection : '+o('anti_cata')+'.';
    case'global':return T.ev.global.nom+' annoncée'+sur+' partout sauf '+zoneNom(S,T.zones.find(z=>z.tags.includes('abri')).id)+'. Protection : '+o('anti_global')+'.';
    case'betes':return T.ev.betes.nom+' signalée'+sur+' : '+zoneNom(S,b.zone)+'. Seuls les agiles s’en sortent.';
    case'largage':return T.ev.largage.nom+' sur : '+zoneNom(S,b.zone)+'. Y fouiller = objet garanti.';
    case'finale':return T.ev.finale.nom+' : tout le monde perd des PV à chaque manche, de plus en plus. Impossible de se reposer.';
  }
  return'';
}
function debutManche(S,r,dureeMs,maintenant){
  S.manche++;
  S.joueurs.forEach(j=>{j.choix=null;});
  S.props=[];
  const i=S.manche-FERMETURE_DEBUT,F=th(S).fermeture;
  S.fermeture=(i>=0&&i<F.length)?F[i]:null;
  S.bulletin=tirerBulletin(S,r);
  // Plus qu'une seule alliance en vie : elle éclate
  const v=S.joueurs.filter(j=>j.vivant);
  if(v.length>1&&v[0].alliance&&v.every(j=>j.alliance===v[0].alliance)){v.forEach(j=>j.alliance=null);annoncer(S,'💔 Il ne peut y avoir qu’un vainqueur : l’alliance vole en éclats.');}
  S.phase='choix';S.fin=maintenant+dureeMs;
}
function choisir(S,id,c){
  const j=S.joueurs.find(j=>j.id===id);if(S.phase!=='choix'||!j||!j.vivant||!c)return false;
  j.choix={zone:String(c.zone||''),action:String(c.action||''),cible:c.cible?String(c.cible):null};return true;
}

function resoudre(S,r){
  const T=th(S),sc=[],J=S.joueurs,par=id=>J.find(j=>j.id===id),viv=()=>J.filter(j=>j.vivant&&j.pv>0);
  const d6=()=>1+Math.floor(r()*6),Z=id=>zoneDe(S,id)||{tags:[],butin:.3};
  const tombes=[];
  S.props=[];
  const blesse=(j,n,cause,tueur)=>{if(!j.vivant||n<=0)return;if(j.avant==null)j.avant=j.pv;j.pv-=n;j.cause=cause;j.tueur=tueur||null;};
  const verifierMorts=()=>{
    const v=J.filter(j=>j.vivant);
    if(v.length>1&&v.every(j=>j.pv<=0)){
      const garde=(t,f)=>{const m=Math.max(...t.map(f));return t.filter(j=>f(j)===m);};
      const tetes=garde(garde(v,j=>j.avant==null?0:j.avant),j=>j.objets.length),auSort=tetes.length>1,elu=auSort?pioche(r,tetes):tetes[0];
      elu.pv=1;sc.push({ico:'🫁',titre:'Dernier souffle',txt:auSort?'Tous s’effondrent en même temps. Le sort en épargne un seul : '+elu.nom+'.':elu.nom+' vacille… mais reste debout une seconde de plus que les autres.'});
    }
    J.forEach(j=>{j.avant=null;});
    J.forEach(j=>{
      if(!j.vivant||j.pv>0)return;
      j.vivant=false;j.pv=0;j.mortManche=S.manche;j.colis=COLIS_ELIMINE;S.ordreMorts.push(j.id);tombes.push(j);
      quitterAlliance(S,j);
      const t=j.tueur&&par(j.tueur);let txt=j.nom+' ('+j.district+') : '+j.cause+'.';
      if(t&&t.vivant&&t.pv>0){t.kills++;t.pop+=1;changerStat(S,t,'force',1,'élimine '+j.nom);if(j.objets.length){t.objets.push(...j.objets);txt+=' '+t.nom+' récupère son sac.';}}
      j.objets=[];
      sc.push({type:'mort',ico:'💥',titre:'Coup de canon',txt});
    });
  };

  // 0. Colis des sponsors
  const livres=S.colisFile.splice(0).map(c=>{const j=par(c.cible);return j&&j.vivant?j.nom+' reçoit '+livrer(S,r,j,c.type)+' (de la part de '+c.qui+')':null;}).filter(Boolean);
  if(livres.length)sc.push({ico:'🪂',titre:'Parachutes argentés',txt:livres.join('. ')+'.'});

  // 1. Déplacements (choix absent ou invalide = on se cache sur place)
  viv().forEach(j=>{
    const acc=accessibles(S,j);let c=j.choix;
    if(!c||!ACTIONS.includes(c.action))c={zone:j.zone,action:'cacher',cible:null};
    c={zone:acc.includes(c.zone)?c.zone:(acc.includes(j.zone)?j.zone:'centre'),action:c.action,cible:c.cible||null};
    if(c.action==='attaquer'){const b=par(c.cible);if(!b||!b.vivant||b.id===j.id){c.action='fouiller';c.cible=null;}}
    j.choix=c;j.zone=c.zone;j.cache=false;j.touche=false;j.tueur=null;
  });
  // 2. Cachettes
  viv().filter(j=>j.choix.action==='cacher').forEach(j=>{j.cache=r()<chanceCache(S,j);});

  // 3. Attaques, dans l'ordre d'agilité
  const ordre=viv().filter(a=>a.choix.action==='attaquer').map(a=>[a.stats.agilite+r(),a]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
  const decouverts=new Set();
  ordre.forEach(a=>{
    if(a.pv<=0)return;
    const b=par(a.choix.cible);
    if(!b.vivant||b.pv<=0)return;
    if(b.zone!==a.zone){sc.push({ico:'👣',titre:'Traque',txt:a.nom+' cherche '+b.nom+' ('+zoneNom(S,a.zone)+')… personne.'});return;}
    if(b.cache){sc.push({ico:'🥷',titre:'Bien caché',txt:b.nom+' retient son souffle. '+a.nom+' passe à côté sans le voir.'});if(!decouverts.has(b.id)){decouverts.add(b.id);changerStat(S,b,'discretion',1,'échappe à '+a.nom);}return;}
    if(!b.ennemis.includes(a.id))b.ennemis.push(a.id);
    const trahison=allies(a,b),arme=a.objets.includes('arme');
    if(trahison){quitterAlliance(S,a);changerStat(S,a,'charisme',-1,'trahit '+b.nom);a.pop+=2;b.pop+=1;}
    const protecteur=!trahison&&J.find(x=>x.vivant&&x.pv>0&&allies(x,b)&&x.zone===b.zone&&!(x.choix&&x.choix.action==='attaquer'&&x.choix.cible===b.id));
    const att=a.stats.force+(arme?1:0)+d6()+(trahison?2:0);
    const def=trahison?d6():b.stats.agilite+(b.objets.includes('defense')?2:0)+d6()+(protecteur?2:0);
    const titre=trahison?'Trahison':'Attaque',ico=trahison?'🗡️':'⚔️';
    if(att>def){
      const dmg=1+(att-def>=4?1:0)+(arme?1:0);b.touche=true;
      blesse(b,dmg,'tombé sous les coups de '+a.nom,a.id);
      sc.push({ico,titre,txt:(trahison?a.nom+' frappe son allié '+b.nom+' dans le dos':a.nom+' attaque '+b.nom)+(arme?' avec '+objetNom(S,'arme'):'')+' ('+zoneNom(S,a.zone)+') : −'+dmg+' PV.'+(protecteur?' '+protecteur.nom+' n’a pas pu le couvrir.':'')});
    }else if(def-att>=3&&!trahison){
      blesse(a,1,'contré par '+b.nom,b.id);changerStat(S,b,'agilite',1,'contre '+a.nom);
      sc.push({ico:'🛡️',titre:'Contre-attaque',txt:a.nom+' attaque '+b.nom+', qui esquive et contre-attaque : '+a.nom+' perd 1 PV.'});
    }else{
      sc.push({ico:'💨',titre:'Esquive',txt:a.nom+' attaque '+b.nom+(protecteur?', mais '+protecteur.nom+' s’interpose.':' qui esquive de justesse.')});
    }
  });
  verifierMorts();
  const reste1=()=>J.filter(j=>j.vivant).length<=1;
  const b0=S.bulletin||{type:'calme'};

  // 4. Repos (et suite de la manche seulement s'il reste au moins deux tributs)
  if(!reste1()){
  const reposes=[],derange=[];
  viv().filter(j=>j.choix.action==='repos').forEach(j=>{if(j.touche||S.manche>=FINALE){derange.push(j.nom);return;}if(j.pv<j.pvMax){j.pv++;reposes.push(j.nom);}});
  if(reposes.length||derange.length)sc.push({ico:'🏕️',titre:'Repos',txt:[reposes.length?liste(reposes)+' récupère'+(reposes.length>1?'nt':'')+' 1 PV':'',derange.length?liste(derange)+' n’a pas pu se reposer':''].filter(Boolean).join('. ')+'.'});

  // 5. Fouilles
  const trouve=[],rien=[];
  viv().filter(j=>j.choix.action==='fouiller').forEach(j=>{
    const bonus=J.some(x=>x.vivant&&allies(x,j)&&x.zone===j.zone&&x.choix&&x.choix.action==='fouiller')?.15:0;
    if(r()<chanceFouille(S,j)+bonus){
      let roles=ROLES.filter(o=>o!=='soin'&&!j.objets.includes(o));if(j.pv<j.pvMax)roles.push('soin','soin');if(!roles.length)roles=['soin'];
      const o=pioche(r,roles);
      if(o==='soin'){j.pv=Math.min(j.pvMax,j.pv+1);trouve.push(j.nom+' trouve '+objetNom(S,'soin')+' (+1 PV)');}
      else{j.objets.push(o);trouve.push(j.nom+' trouve '+objetNom(S,o));}
    }else rien.push(j.nom);
  });
  if(trouve.length||rien.length)sc.push({ico:'🎒',titre:'Fouilles',txt:[trouve.join(' · '),rien.length?liste(rien)+(rien.length>1?' rentrent bredouilles':' rentre bredouille'):''].filter(Boolean).join('. ')+'.'});

  }
  // 6. Événement du bulletin
  if(!reste1()){
  const E=T.ev,frappe=r()<(b0.p==null?1:b0.p);
  const subir=(victimes,objet,degats,cause)=>{
    const saufs=[],resiste=[],pris=[];
    victimes.forEach(j=>{
      const k=objet?j.objets.indexOf(objet):-1;
      if(k>=0){j.objets.splice(k,1);saufs.push(j.nom);}
      else if(r()<j.stats.endurance*.06){if(degats>1)blesse(j,degats-1,cause);resiste.push(j.nom);changerStat(S,j,'endurance',1,'résiste : '+cause);}
      else{blesse(j,degats,cause);pris.push(j.nom);}
    });
    return[pris.length?liste(pris)+' : −'+degats+' PV':'',resiste.length?liste(resiste)+' tien'+(resiste.length>1?'nent':'t')+' bon'+(degats>1?' (−'+(degats-1)+' PV)':''):'',saufs.length?liste(saufs)+(saufs.length>1?' s’en sortent':' s’en sort')+' grâce à '+objetNom(S,objet):''].filter(Boolean).join('. ');
  };
  if(b0.type==='cata'){
    if(!frappe)sc.push({ico:'⛰️',titre:'Fausse alerte',txt:E.cata.nom+' évitée de justesse.'});
    else{const v=viv().filter(j=>b0.zones.includes(j.zone));sc.push({ico:E.cata.ico,titre:E.cata.nom,txt:v.length?subir(v,'anti_cata',2,E.cata.cause)+'.':'La catastrophe frappe des zones désertes.'});}
  }else if(b0.type==='global'){
    const abri=T.zones.find(z=>z.tags.includes('abri')).id;
    if(!frappe)sc.push({ico:'🌤️',titre:'Accalmie',txt:E.global.nom+' : fausse alerte.'});
    else{const v=viv().filter(j=>j.zone!==abri);sc.push({ico:E.global.ico,titre:E.global.nom,txt:v.length?subir(v,'anti_global',1,E.global.cause)+'.':'Tout le monde est à l’abri.'});}
  }else if(b0.type==='betes'){
    if(!frappe)sc.push({ico:'👀',titre:'Fausse alerte',txt:E.betes.nom+' : personne ne les a vues.'});
    else{
      const v=viv().filter(j=>j.zone===b0.zone&&!j.cache),fui=[],mord=[];
      v.forEach(j=>{if(j.stats.agilite+d6()>=8){fui.push(j.nom);}else{blesse(j,1,E.betes.cause);mord.push(j.nom);}});
      sc.push({ico:E.betes.ico,titre:E.betes.nom,txt:v.length?[mord.length?liste(mord)+' : −1 PV':'',fui.length?liste(fui)+' s’enfui'+(fui.length>1?'ent':'t')+' à temps':''].filter(Boolean).join('. ')+'.':zoneNom(S,b0.zone)+' : personne à se mettre sous la dent.'});
    }
  }else if(b0.type==='finale'){
    const v=viv(),n=1+Math.floor((S.manche-FINALE)/2);v.forEach(j=>blesse(j,n,E.finale.cause));sc.push({ico:E.finale.ico,titre:E.finale.nom,txt:liste(v.map(j=>j.nom))+' : −'+n+' PV.'});
  }
  verifierMorts();
  }

  // 7. Fermeture de zone
  if(S.fermeture&&!reste1()){
    const z=S.fermeture,v=viv().filter(j=>j.zone===z);
    v.forEach(j=>{blesse(j,1,'piégé : '+zoneNom(S,z)+' '+T.fermee);j.zone='centre';});
    S.fermees.push(z);S.fermeture=null;
    sc.push({ico:'⛔',titre:'Zone fermée',txt:zoneNom(S,z)+' : '+T.fermee+'.'+(v.length?' '+liste(v.map(j=>j.nom))+' fui'+(v.length>1?'ent':'t')+' vers '+zoneNom(S,'centre')+' (−1 PV).':'')});
    verifierMorts();
  }

  // 8. Sponsors automatiques (popularité)
  if(viv().length>1){
    const auto=viv().filter(j=>r()<Math.min(.3,.025*j.pop)).map(j=>{const type=j.pv<j.pvMax&&S.manche<FINALE?'soin':pioche(r,['arme','defense','protection']);return j.nom+' reçoit '+livrer(S,r,j,type);});
    if(auto.length)sc.push({ico:'🪂',titre:'Le public a parlé',txt:'Les sponsors récompensent leurs favoris : '+auto.join(', ')+'.'});
  }

  // 9. Hommage
  if(tombes.length)sc.push({type:'hommage',ico:'🌌',titre:'Hommage',txt:'Le ciel s’illumine. '+liste(tombes.map(j=>j.nom+' ('+j.district+')'))+'.'});
  if(!sc.length)sc.push({ico:'❄️',titre:'Silence',txt:'Rien ne bouge. L’arène retient son souffle.'});
  const reste=J.filter(j=>j.vivant);
  if(reste.length<=1){S.fini=true;S.vainqueur=reste[0]?reste[0].id:null;}
  S.scenes=sc;
  return sc;
}
function classement(S){
  const g=S.joueurs.find(j=>j.id===S.vainqueur),morts=S.ordreMorts.slice().reverse().map(id=>S.joueurs.find(j=>j.id===id)).filter(Boolean);
  return(g?[g]:[]).concat(morts.filter(j=>j!==g));
}

if(typeof module!=='undefined')module.exports={STATS,THEMES,TONS,ACTIONS,ROLES,COLIS,MAX_JOUEURS,ALLIANCE_MAX,FINALE,alea,pioche,melange,etatInitial,ajouterJoueur,moisson,applaudir,entrainer,appliquerEntrainement,choisirTon,appliquerInterviews,proposer,repondre,rompre,donner,envoyerColis,debutManche,choisir,resoudre,classement,accessibles,voisins,anneau,zoneNom,zoneDe,texteBulletin,chanceCache,chanceFouille,chanceTouche,raisonRefusProposition,allies,membres,etoiles,objetNom,th};
