/* ===== Moteur des Jeux : règles pures, testables sous Node (le contenu vient de contenu.js) ===== */
if(typeof module!=='undefined'&&typeof require!=='undefined'&&typeof THEMES==='undefined'){Object.assign(globalThis,require('./contenu.js'));}

const STAT_MAX=100,MAX_JOUEURS=10,ALLIANCE_MAX=3,FERMETURE_DEBUT=5,FINALE=11,COLIS_ELIMINE=2,BUDGET_MJ=5;
const ROLES=['arme','defense','anti_cata','anti_global','soin','vivres'];
const COLIS=['soin','vivres','arme','defense','protection'];
const ETAPES=['appel','defile','entr1','entr2','evaluation','interview1','interview2'];
const COULEURS=['#ff7a45','#4cc9f0','#f9c74f','#90be6d','#f28482','#b79cff','#43d9ad','#ffd6a5','#e56bff','#9bb1ff'];
const COULEURS_ALLIANCE=['#ffd166','#06d6a0','#ef476f','#118ab2','#c77dff'];

const th=S=>THEMES[S.theme]||THEMES.massif;
const lieuDe=(S,id)=>{const L=S.monde&&S.monde.lieux[id];return L?Object.assign({id},L):null;};
const lieuNom=(S,id)=>((S.monde&&S.monde.lieux[id])||{nom:id}).nom;
// Les chemins vers un lieu secret ([hote, secret, secret]) n'existent que pour qui le connaît (ou s'y trouve déjà)
const voisins=(S,id,j)=>(S.monde?S.monde.chemins:[]).filter(c=>(c[0]===id||c[1]===id)&&(!c[2]||(j&&(j.secrets.includes(c[2])||j.zone===c[2])))).map(c=>c[0]===id?c[1]:c[0]);
const ouvert=(S,id)=>!S.fermees.includes(id);
const accessibles=(S,j)=>[j.zone].concat(voisins(S,j.zone,j)).filter(z=>ouvert(S,z));
const lieuxPublics=S=>Object.keys(S.monde.lieux).filter(z=>!S.monde.lieux[z].secret);
const aTag=(S,id,t)=>{const L=S.monde&&S.monde.lieux[id];return!!L&&L.tags.includes(t);};
const nomStat=k=>(STATS.find(s=>s[0]===k)||[k,'',k])[2];
const objetNom=(S,role)=>th(S).objets[role]||role;
const liste=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' et '+n[n.length-1];
const etoiles=j=>Math.max(0,Math.min(5,Math.ceil((j.soutiens||0)/20)));
/* ---------- Caractéristiques sur 100 ---------- */
const borne=v=>Math.max(0,Math.min(100,Math.round(v)));
function bouger(j,k,d){if(!d)return;if(k==='sante')j.sante=borne(j.sante+d);else if(k==='soutiens')j.soutiens=borne(j.soutiens+d);else j.stats[k]=borne(j.stats[k]+d);}
const soutenir=(j,n)=>bouger(j,'soutiens',4*n);
const instantane=j=>Object.assign({sante:j.sante,soutiens:j.soutiens},j.stats);
/* Effets cachés : réussir un test fait progresser la stat testée et une stat voisine ; le public aime ou n'aime pas */
const AFFINITE={force:'survie',agilite:'discretion',survie:'force',discretion:'agilite',charisme:'agilite'};
function apprendre(j,k,ok,r){bouger(j,k,ok?3+Math.floor(r()*3):1+Math.floor(r()*2));if(ok)bouger(j,AFFINITE[k],1+Math.floor(r()*3));bouger(j,'soutiens',ok?2:-2);}
const TRACE_CHOIX={attaquer:{force:3,charisme:-2,soutiens:3},trahir:{force:2,charisme:-6,soutiens:4},main:{charisme:3,soutiens:2},fuir:{agilite:3,soutiens:-3},cacher:{discretion:3,soutiens:-2},equipe:{survie:3,charisme:1},veiller:{charisme:2,survie:1}};
const allies=(a,b)=>!!a.alliance&&a.alliance===b.alliance&&a.id!==b.id;
const membres=(S,aid)=>S.joueurs.filter(j=>j.vivant&&j.alliance===aid);

function alea(graine){let a=graine>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const pioche=(r,t)=>t[Math.floor(r()*t.length)];
function melange(r,t){t=t.slice();for(let i=t.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[t[i],t[k]]=[t[k],t[i]];}return t;}
function piochePoids(r,t){let x=r()*t.reduce((a,b)=>a+b.poids,0);for(const e of t){if((x-=e.poids)<0)return e;}return t[t.length-1];}

/* ---------- Carte procédurale ---------- */
function segX(p1,p2,p3,p4){const o=(a,b,c)=>Math.sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));return o(p1,p2,p3)!==o(p1,p2,p4)&&o(p3,p4,p1)!==o(p3,p4,p2);}
function genererMonde(theme,r){
  const T=THEMES[theme]||THEMES.massif;
  const pool=Object.keys(T.lieux).filter(k=>k!=='centre').map(k=>T.lieux[k]).concat(T.extra||[]);
  const pris=[],prend=f=>{const c=melange(r,pool.filter(l=>!pris.includes(l)&&f(l)));if(c.length)pris.push(c[0]);};
  [['abri'],['cata'],['cata'],['eau'],['eau'],['cache'],['haut']].forEach(([t])=>prend(l=>l.tags.includes(t)));
  melange(r,pool.filter(l=>!pris.includes(l))).slice(0,13-pris.length).forEach(l=>pris.push(l));
  const cx=72+r()*16,cy=44+r()*12,pts=[{x:cx,y:cy}],pos=[],choisis=melange(r,pris);
  for(const l of choisis){
    let ok=null;
    for(let t=0;t<500&&!ok;t++){const x=12+r()*136,y=10+r()*80,dm=t>300?18:24;if(pts.every(p=>Math.hypot(p.x-x,p.y-y)>=dm))ok={x,y};}
    if(!ok)ok={x:12+r()*136,y:10+r()*80};pts.push(ok);pos.push(ok);
  }
  const arr=v=>Math.round(v*10)/10;
  const lieux={centre:Object.assign({},T.lieux.centre,{tags:T.lieux.centre.tags.slice(),x:arr(cx),y:arr(cy),secteur:'centre'})};
  choisis.forEach((l,i)=>{const p=pos[i],a=Math.atan2(p.y-cy,p.x-cx)*180/Math.PI;
    const sect=a>=-135&&a<-45?'nord':a>=-45&&a<45?'est':a>=45&&a<135?'sud':'ouest';
    lieux['l'+(i+1)]=Object.assign({},l,{tags:l.tags.slice(),x:arr(p.x),y:arr(p.y),secteur:sect});});
  const ids=Object.keys(lieux),P=id=>lieux[id],d=(a,b)=>Math.hypot(P(a).x-P(b).x,P(a).y-P(b).y);
  const toutes=[];for(let i=0;i<ids.length;i++)for(let k=i+1;k<ids.length;k++)toutes.push([ids[i],ids[k],d(ids[i],ids[k])]);
  toutes.sort((a,b)=>a[2]-b[2]);
  const parent={};ids.forEach(i=>parent[i]=i);const racine=x=>parent[x]===x?x:(parent[x]=racine(parent[x]));
  const chemins=[],existe=(a,b)=>chemins.some(c=>(c[0]===a&&c[1]===b)||(c[0]===b&&c[1]===a));
  const croise=(a,b)=>chemins.some(([c,e])=>![a,b].includes(c)&&![a,b].includes(e)&&segX(P(a),P(b),P(c),P(e)));
  const deg=id=>chemins.filter(c=>c[0]===id||c[1]===id).length,max=x=>x==='centre'?5:3;
  toutes.forEach(([a,b])=>{if(racine(a)!==racine(b)){parent[racine(a)]=racine(b);chemins.push([a,b]);}});
  toutes.forEach(([a,b,l])=>{if(existe(a,b)||l>50||deg(a)>=max(a)||deg(b)>=max(b)||croise(a,b))return;if(deg(a)<2||deg(b)<2||a==='centre'||b==='centre'||r()<.3)chemins.push([a,b]);});
  toutes.filter(t=>t[0]==='centre'||t[1]==='centre').forEach(([a,b])=>{if(deg('centre')<3&&!existe(a,b)&&!croise(a,b))chemins.push([a,b]);});
  const fermeture=ids.filter(i=>i!=='centre').sort((a,b)=>d(b,'centre')-d(a,'centre')).slice(0,6);
  melange(r,T.secrets||[]).slice(0,2).forEach((sec,i)=>{
    const hote=pioche(r,ids.filter(x=>x!=='centre')),h=P(hote),ang=Math.atan2(h.y-cy,h.x-cx)+(r()-.5);
    const id='s'+(i+1);
    lieux[id]={nom:sec.nom,amb:sec.amb,indice:sec.indice,tags:['cache'],butin:.9,x:arr(Math.max(6,Math.min(154,h.x+Math.cos(ang)*11))),y:arr(Math.max(6,Math.min(94,h.y+Math.sin(ang)*11))),secteur:h.secteur,secret:true,hote};
    chemins.push([hote,id,id]);
  });
  return{theme:T.id,lieux,chemins,fermeture};
}

/* ---------- Textes ---------- */
function remplir(S,txt){
  if(!txt)return txt;const T=th(S);
  const v={centre:lieuNom(S,'centre'),district:T.district.toLowerCase(),presentateur:T.presentateur,juges:T.juges,appel:T.appel,char:T.char,gong:T.gong,
    cata:T.ev.cata.nom,cata_desc:T.ev.cata.desc,global:T.ev.global.nom,global_desc:T.ev.global.desc,betes:T.ev.betes.nom,betes_desc:T.ev.betes.desc,largage:T.ev.largage.nom};
  Object.assign(v,T.mots,T.objets);v.indice=v.indice||'une marque étrange';
  const s=txt.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
  return s.charAt(0).toUpperCase()+s.slice(1);
}
function annoncer(S,txt){S.fil.unshift({txt,m:S.manche});S.fil.length=Math.min(S.fil.length,14);}

/* ---------- Chances ---------- */
const chanceTest=(j,t,S,inst)=>{
  let v=j.stats[t.stat]/10+(t.savoir&&j.savoirs.includes(t.savoir)?3:0);
  if(S&&j.trait==='vertige'&&aTag(S,j.zone,'haut'))v-=2;
  if(j.trait==='frileux'&&inst&&['cata','global','nuit'].includes(inst.cle))v-=2;
  return Math.max(0,Math.min(6,7-(t.diff-v)))/6;};
const chanceButin=(S,j)=>Math.min(.95,(lieuDe(S,j.zone)||{butin:.3}).butin+.003*j.stats.survie);
const motRisque=p=>p>=.8?'sûr':p>=.5?'risqué':'très risqué';
const motButin=p=>p>=.6?'bonne chance':p>=.4?'chance moyenne':'peu de chance';
function pDuel(att,def){let n=0;for(let a=1;a<=6;a++)for(let d=1;d<=6;d++)if(att+a>def+d)n++;return n/36;}
const chanceTouche=(a,b)=>pDuel(a.stats.force/10+(a.objets.includes('arme')?1:0),b.stats.agilite/10+(b.objets.includes('defense')?2:0));
const chanceCache=(S,j)=>Math.min(.92,.3+.01*j.stats.discretion+(aTag(S,j.zone,'cache')?.2:0)+(j.savoirs.includes('camouflage')?.1:0)+(S.nuit?.15:0));

/* ---------- Joueurs ---------- */
function etatInitial(salle){return{salle,theme:'massif',phase:'lobby',etape:null,manche:0,joueurs:[],fermees:[],fermeture:null,bulletin:null,fil:[],props:[],alliances:{},colisFile:[],budgetMj:BUDGET_MJ,ordreMorts:[],fin:0,defileIdx:0,applaudi:{},carte:null,fini:false,vainqueur:null,mj:false,seq:0,v:0,pieges:{},indices:[],scenes:{},paires:[],recits:[],recitsPre:[],frappe:false,monde:null,nuit:false,paris:{},canons:{},scoresParis:{}};}
function nouveauJoueur(id,nom,i){return{id,nom,couleur:COULEURS[i%COULEURS.length],vivant:true,zone:'centre',objets:[],journal:[],kills:0,ennemis:[],alliance:null,soutiens:0,stats:{force:10,agilite:10,survie:10,discretion:10,charisme:10},sante:100,avantRes:null,district:'',costume:'',note:null,tons:[],reponses:[],savoirs:[],colis:0,mortManche:0,dest:null,rep:null,cache:false,resultat:null,vus:null,recentes:[],defileTxt:'',gong:null,piegeTxt:'',archetype:null,trait:null,binome:null,specialite:'',secrets:[],chanceUsee:false};}
function ajouterJoueur(S,id,nom){
  nom=String(nom||'').trim().slice(0,16);
  if(!id||!nom)return false;
  const deja=S.joueurs.find(j=>j.id===id);
  if(deja){if(S.phase==='lobby')deja.nom=nom;return true;}
  if(S.phase!=='lobby'||S.joueurs.length>=MAX_JOUEURS)return false;
  S.joueurs.push(nouveauJoueur(id,nom,S.joueurs.length));
  return true;
}
function changerStat(S,j,k,d,raison){
  bouger(j,k,d*8);
}
function moisson(S,r){
  const T=th(S),dist=melange(r,T.districts),cos=melange(r,T.costumes);
  /* Deux tributs par district : on mélange tout le monde (joueurs et bots) puis on forme les paires */
  S.joueurs=melange(r,S.joueurs);
  S.joueurs.forEach((j,i)=>{
    const arch=pioche(r,ARCHETYPES),s={},k=Object.keys(arch.stats);
    k.forEach(x=>{s[x]=Math.max(5,Math.min(90,arch.stats[x]*10+Math.round((r()-.5)*8)));});
    for(let n=0;n<2;n++){const c=pioche(r,k);s[c]=Math.max(5,Math.min(90,s[c]+(r()<.5?-1:1)*(5+Math.floor(r()*8))));}
    const trait=pioche(r,TRAITS),district=dist[Math.floor(i/2)%dist.length],spe=(T.specialites||{})[district];
    Object.assign(j,nouveauJoueur(j.id,j.nom,i),{stats:s,district,costume:cos[i%cos.length],archetype:arch.id,trait:trait.id,specialite:spe?spe.txt:''});
    if(spe&&spe.stat)j.stats[spe.stat]=Math.min(STAT_MAX,j.stats[spe.stat]+10);
    if(spe&&spe.savoir)j.savoirs.push(spe.savoir);
    j.soutiens=Math.round(j.stats.charisme*.4);j.sante=100;j.avantRes=instantane(j);
  });
  S.joueurs.forEach((j,i)=>{const b=S.joueurs[i^1];j.binome=b?b.id:null;});
  if(!S.monde||S.monde.theme!==T.id)S.monde=genererMonde(T.id,r);
  S.phase='moisson';
  return[{ico:'🎟️',titre:'La Moisson',texte:S.joueurs.length+' noms tirés au sort pour '+T.titre+'.',duree:4500}]
    .concat(S.joueurs.map(j=>{const a=ARCHETYPES.find(x=>x.id===j.archetype),t=TRAITS.find(x=>x.id===j.trait);
      return{ico:'🎟️',titre:j.nom+' — '+a.nom,texte:T.district+' : '+j.district+(j.binome?' (avec '+S.joueurs.find(x=>x.id===j.binome).nom+')':'')+'.   '+STATS.map(s=>s[1]+' '+j.stats[s[0]]).join('   ')+'   ·   Trait : '+t.nom,duree:4600};}));
}

/* ---------- Scènes : instanciation ---------- */
function etiquette(S,j,o){
  const p=[];let dispo=true;
  if(o.test){const c=chanceTest(j,o.test,S,o.__inst);p.push(nomStat(o.test.stat)+' · '+motRisque(c));if(o.test.savoir)p.push(j.savoirs.includes(o.test.savoir)?'✓ tu sais '+SAVOIRS[o.test.savoir]:'plus facile si tu sais '+SAVOIRS[o.test.savoir]);}
  if(o.butin)p.push(motButin(chanceButin(S,j)));
  if(o.requiert&&!j.objets.includes(o.requiert)){dispo=false;p.push('il te faut '+objetNom(S,o.requiert));}
  if(o.tag)p.push(remplir(S,o.tag));
  if(o.tag2)p.push(o.tag2);
  return{tag:p.join(' · '),dispo};
}
function instancier(S,j,tpl,meta){
  meta=meta||{};const opts=(meta.options||tpl.options).map(o=>Object.assign({},o,{__inst:{cle:tpl.cle}}));
  const inst=Object.assign({cle:tpl.cle,type:'solo',titre:remplir(S,tpl.titre),lieu:'',texte:remplir(S,tpl.texte)},meta);
  inst.options=opts.map(o=>{const e=etiquette(S,j,o);return{id:o.id,txt:remplir(S,o.txt),tag:e.tag,dispo:e.dispo};});
  return inst;
}
function gabarit(inst){
  if(inst.type==='pre')return SCENES_PRE[inst.cle];
  if(inst.type==='gong')return SCENES_PRE.gong;
  if(inst.type==='event')return SCENES_EVENT[inst.cle];
  if(inst.type==='solo')return SCENES_SOLO.find(s=>s.cle===inst.cle);
  return null;
}
function optionsDe(inst){
  if(inst.postes)return inst.postes.map(id=>{const p=POSTES.find(x=>x.id===id);return{id:p.id,txt:p.txt,tag:p.tag,ok:Object.assign({txt:'Tu en sors épuisé, mais meilleur.'},p.eff)};});
  const g=gabarit(inst);return g?g.options:[];
}
function lancerEtape(S,etape,r){
  S.phase='pre';S.etape=etape;S.scenes={};S.joueurs.forEach(j=>{j.avantRes=instantane(j);});
  S.joueurs.forEach(j=>{
    j.rep=null;const tpl=Object.assign({cle:etape},SCENES_PRE[etape]);
    if(tpl.postes){
      const choix=melange(r,POSTES.filter(p=>!(p.eff.savoir&&j.savoirs.includes(p.eff.savoir)))).slice(0,4);
      S.scenes[j.id]=instancier(S,j,tpl,{type:'pre',lieu:tpl.lieu,postes:choix.map(p=>p.id),options:choix.map(p=>({id:p.id,txt:p.txt,tag:p.tag}))});
    }else S.scenes[j.id]=instancier(S,j,tpl,{type:'pre',lieu:tpl.lieu});
  });
}
function repondreScene(S,id,opt){
  const j=S.joueurs.find(j=>j.id===id),inst=j&&S.scenes[id];
  if(!inst||!j.vivant||!['pre','scene'].includes(S.phase))return false;
  const o=inst.options.find(o=>o.id===opt);if(!o||!o.dispo)return false;
  j.rep=opt;return true;
}

/* ---------- Effets ---------- */
function tirerObjet(S,j,r){let roles=ROLES.filter(o=>o!=='soin'&&o!=='vivres'&&!j.objets.includes(o));if(j.sante<80)roles.push('soin','soin');if(j.stats.survie<=40)roles.push('vivres','vivres');if(!roles.length)roles=['soin'];return pioche(r,roles);}
/* Un « coup » (ancien PV) coûte de 20 à 33 de Santé : plus ta Survie est haute, mieux tu encaisses */
const unite=j=>100/(3+j.stats.survie/40);
function blesse(j,n,cause,tueur){if(!j.vivant||n<=0)return 0;if(j.avant==null)j.avant=j.sante;const d=Math.max(1,Math.round(n*unite(j)));j.sante=Math.max(0,j.sante-d);j.cause=cause;j.tueur=tueur||null;return d;}
function soigne(j,n){const g=Math.max(0,Math.min(100-j.sante,Math.round(n*22)));j.sante+=g;return g;}
function nourrir(j,manger,boire){const g=Math.max(0,Math.min(100-j.stats.survie,Math.round(7*((manger||0)+(boire||0)))));j.stats.survie+=g;return g;}
function donnerObjet(S,j,role,r,pub){
  if(role==='hasard')role=tirerObjet(S,j,r);
  if(role==='soin'){const g=soigne(j,1);pub.push('trouve '+objetNom(S,'soin')+(g?' (+'+g+' Santé)':''));return;}
  if(role==='vivres'){nourrir(j,2,2);pub.push('trouve '+objetNom(S,'vivres'));return;}
  j.objets.push(role);pub.push('trouve '+objetNom(S,role));
}
function appliquer(S,j,e,r,ctx){
  const pub=[],T=th(S);ctx=ctx||{};
  if(e.pv>0){const g=soigne(j,e.pv+(S.nuit&&j.trait==='insomniaque'?1:0));if(g)pub.push('+'+g+' Santé');}
  if(e.boire||e.manger){nourrir(j,e.manger,e.boire);if(e.boire)pub.push('boit');if(e.manger)pub.push('mange');}
  if(e.pv<0){const d=blesse(j,-e.pv,e.cause?T.ev[e.cause].cause:(ctx.cause||'blessé'));if(d)pub.push('−'+d+' Santé');}
  if(e.stat)Object.entries(e.stat).forEach(([k,d])=>changerStat(S,j,k,d,ctx.raison||''));
  if(e.pop){soutenir(j,e.pop);if(Math.abs(e.pop)>=2)pub.push((e.pop>0?'+':'−')+Math.abs(4*e.pop)+' Soutiens');}
  if(e.objet)donnerObjet(S,j,e.objet,r,pub);
  for(let i=0;i<(e.objets||0);i++)donnerObjet(S,j,'hasard',r,pub);
  if(e.savoir&&!j.savoirs.includes(e.savoir)){j.savoirs.push(e.savoir);j.journal.push({m:S.manche,txt:'Tu sais '+SAVOIRS[e.savoir]});}
  if(e.cache)j.cache=true;
  if(e.consomme){const k=j.objets.indexOf(e.consomme);if(k>=0)j.objets.splice(k,1);}
  if(e.piege)S.pieges[j.zone]=j.id;
  if(e.trace)S.indices.push({lieu:j.zone,m:S.manche});
  if(e.revele){const l=[j.zone].concat(voisins(S,j.zone)).map(z=>({lieu:z,n:S.joueurs.filter(x=>x.vivant&&x.id!==j.id&&x.zone===z).length})).filter(x=>x.n);j.vus={m:S.manche,lieux:l};}
  if(e.secret||(e.secretChance&&r()<e.secretChance)){const c=Object.keys(S.monde.lieux).filter(z=>S.monde.lieux[z].secret&&!j.secrets.includes(z)&&ouvert(S,z));const z=ctx.secretCible&&c.includes(ctx.secretCible)?ctx.secretCible:pioche(r,c);if(z){j.secrets.push(z);j.journal.push({m:S.manche,txt:'Tu connais un lieu secret : '+lieuNom(S,z)});pub.push('découvre un lieu secret');ctx.decouverte=z;}}
  if(e.ton)j.tons.push(e.ton);
  if(e.gong)j.gong=e.gong;
  if(e.journal)j.journal.push({m:S.manche,txt:e.journal});
  return pub;
}
function optionParDefaut(opts,inst){const dispo=opts.filter(o=>{const io=inst.options.find(x=>x.id===o.id);return io&&io.dispo;});return dispo.filter(o=>!o.test&&!o.butin&&!o.requiert).pop()||dispo[dispo.length-1]||opts[0];}
function jouerOption(S,j,inst,r,ctx){
  const opts=optionsDe(inst);let o=opts.find(o=>o.id===j.rep);
  const io=o&&inst.options.find(x=>x.id===o.id);
  if(!o||!io||!io.dispo)o=optionParDefaut(opts,inst);
  let succes=o.test?r()<chanceTest(j,o.test,S,inst):o.butin?r()<chanceButin(S,j):true,chance='';
  if(!succes&&j.trait==='chanceux'&&!j.chanceUsee&&(o.test||o.butin)){succes=true;j.chanceUsee=true;chance='Coup de chance ! ';}
  if(o.test)apprendre(j,o.test.stat,succes,r);else if(o.butin&&succes)bouger(j,'survie',2);
  const e=succes?o.ok:(o.ko||{});
  ctx=Object.assign({},ctx||{},{secretCible:inst.secretCible});
  const pub=appliquer(S,j,e,r,ctx);
  const txt=chance+remplir(S,e.txt||'');
  j.resultat={titre:inst.titre,choix:remplir(S,o.txt),txt,effets:pub,manche:S.manche,auto:!j.rep};
  if(ctx.decouverte){const L=S.monde.lieux[ctx.decouverte];j.resultat.txt+=' '+L.nom+' : accessible depuis '+lieuNom(S,L.hote)+'.';}
  if(j.vus&&j.vus.m===S.manche)j.resultat.vus=j.vus.lieux.map(x=>lieuNom(S,x.lieu)+(x.n>1?' ('+x.n+')':''));
  return{o,succes,e,pub,txt};
}

/* ---------- Avant l'arène ---------- */
function resoudreEtape(S,r){
  const et=S.etape,cartes=[],T=th(S),res={};
  S.joueurs.forEach(j=>{res[j.id]=jouerOption(S,j,S.scenes[j.id],r,{raison:et.startsWith('entr')?'entraînement':et==='defile'?'défilé':et==='appel'?'l’Appel':'interview'});});
  if(et==='appel'){
    const vol=S.joueurs.filter(j=>res[j.id].o.id==='volontaire');
    cartes.push({ico:'🎟️',titre:'L’Appel',texte:vol.length?'Volontaires : '+liste(vol.map(j=>j.nom))+'. La foule lève trois doigts en silence.':'Aucun volontaire. Les noms tirés montent sur l’estrade.',duree:5000});
  }
  if(et==='defile')S.joueurs.forEach(j=>{j.defileTxt=res[j.id].txt;});
  if(et==='entr1'||et==='entr2')annoncer(S,'🏋️ '+(et==='entr1'?'Premier':'Deuxième')+' jour d’entraînement terminé.');
  if(et==='evaluation'){
    cartes.push({ico:'⚖️',titre:'Les notes',texte:'Chaque tribut a eu dix minutes pour impressionner '+T.juges+'.',duree:4000});
    S.joueurs.forEach(j=>{
      const mode=res[j.id].e.note||'fort',vals=Object.values(j.stats).map(x=>x/10),max=Math.max(...vals),somme=vals.reduce((a,b)=>a+b,0);let n,c='';
      if(mode==='cacher'){n=1+Math.floor(r()*4);changerStat(S,j,'discretion',1,'cache son jeu');c='On te sous-estimera.';}
      else if(mode==='provoquer'){if(r()<.45){n=11+Math.floor(r()*2);soutenir(j,3);c='Insolent, et brillant.';}else{n=1;soutenir(j,1);c='Les juges sont furieux. Le public, lui, adore.';}}
      else if(mode==='savoir')n=Math.round(3+2.5*j.savoirs.length+r()*3-1);
      else n=Math.round(max*1.3+(somme-max)/5+r()*3-1);
      j.note=Math.max(1,Math.min(12,n));
      if(mode==='fort'||mode==='savoir')soutenir(j,Math.floor(j.note/3));
      j.resultat={titre:'Évaluation',choix:res[j.id].o.txt,txt:'Note : '+j.note+' / 12. '+c,effets:[],manche:0};
      cartes.push({ico:'⚖️',titre:j.nom,texte:'Note : '+j.note+' / 12'+(c?'. '+c:j.note>=10?'. Impressionnant.':'.'),duree:3800});
    });
  }
  if(et==='interview1'||et==='interview2')S.joueurs.forEach(j=>j.reponses.push(res[j.id].o.txt));
  if(et==='interview2'){
    cartes.push({ico:'🎤',titre:'Les interviews',texte:T.presentateur+' reçoit les tributs sur le plateau.',duree:4000});
    S.joueurs.forEach(j=>{
      const [a,b]=j.tons;let v;
      if(a&&a===b){soutenir(j,3);v='Interview cohérente : les sponsors te suivent.';}
      else if((a==='humble'&&b==='arrogant')||(a==='arrogant'&&b==='humble')){soutenir(j,-1);v='Interview incohérente : les sponsors se méfient.';}
      else{soutenir(j,1);v='Le public a aimé.';}
      if(b==='arrogant'&&j.stats.force>=40)soutenir(j,1);
      if(b==='mysterieux')changerStat(S,j,'discretion',1,'interview mystérieuse');
      if(b==='humble')changerStat(S,j,'charisme',1,'interview humble');
      j.journal.push({m:0,txt:v});
      j.resultat={titre:'Interview',choix:j.reponses.join(' … '),txt:v,effets:[],manche:0};
      cartes.push({ico:'🎤',titre:j.nom,texte:j.reponses.join('  …  ')+'   '+v,duree:5200});
    });
  }
  return cartes;
}
function applaudir(S,de,cible){
  if(S.phase!=='defile')return false;
  const c=S.joueurs[S.defileIdx];if(!c||c.id!==cible||de===cible)return false;
  const l=S.applaudi[cible]=S.applaudi[cible]||[];if(l.includes(de))return false;
  l.push(de);bouger(c,'soutiens',2);return true;
}

/* ---------- Alliances à distance (avant l'arène) et colis ---------- */
function tailleUnion(S,a,b){return(a.alliance?membres(S,a.alliance).length:1)+(b.alliance?membres(S,b.alliance).length:1);}
function raisonRefusProposition(S,a,b){
  if(!a||!b||!a.vivant||!b.vivant||a.id===b.id)return'impossible';
  if(S.phase!=='pre')return'seulement avant l’arène';
  if(allies(a,b))return'déjà alliés';
  if(a.alliance&&b.alliance)return'chacun a déjà son alliance';
  if(tailleUnion(S,a,b)>ALLIANCE_MAX)return'alliance complète ('+ALLIANCE_MAX+' max)';
  if(S.props.some(p=>(p.de===a.id&&p.a===b.id)||(p.de===b.id&&p.a===a.id)))return'proposition déjà en attente';
  return null;
}
function proposer(S,de,a){
  const A=S.joueurs.find(j=>j.id===de),B=S.joueurs.find(j=>j.id===a),e=raisonRefusProposition(S,A,B);
  if(e)return e;S.props.push({id:'p'+(++S.seq),de,a});annoncer(S,'🤝 '+A.nom+' propose une alliance à '+B.nom+'.');return null;
}
function former(S,A,B){
  let aid=A.alliance||B.alliance;
  if(!aid){aid='a'+(++S.seq);S.alliances[aid]={couleur:COULEURS_ALLIANCE[Object.keys(S.alliances).length%COULEURS_ALLIANCE.length]};}
  A.alliance=aid;B.alliance=aid;soutenir(A,1);soutenir(B,1);
  A.journal.push({m:S.manche,txt:'Alliance avec '+B.nom});B.journal.push({m:S.manche,txt:'Alliance avec '+A.nom});
  S.props=S.props.filter(q=>{const x=S.joueurs.find(j=>j.id===q.de),y=S.joueurs.find(j=>j.id===q.a);return x&&y&&!allies(x,y)&&!(x.alliance&&y.alliance)&&tailleUnion(S,x,y)<=ALLIANCE_MAX;});
}
function repondre(S,pid,qui,ok){
  const i=S.props.findIndex(p=>p.id===pid&&p.a===qui);if(i<0)return false;
  const p=S.props.splice(i,1)[0],A=S.joueurs.find(j=>j.id===p.de),B=S.joueurs.find(j=>j.id===p.a);
  if(!ok){annoncer(S,'✋ '+B.nom+' refuse l’alliance de '+A.nom+'.');return true;}
  const e=raisonRefusProposition(S,A,B);if(e==='déjà alliés')return true;
  if(e&&e!=='proposition déjà en attente'){annoncer(S,'✋ Alliance '+A.nom+' – '+B.nom+' impossible : '+e+'.');return true;}
  former(S,A,B);annoncer(S,'🤝 '+B.nom+' accepte l’alliance de '+A.nom+'.');return true;
}
function quitterAlliance(S,j,raison){const aid=j.alliance;if(!aid)return;j.alliance=null;const reste=membres(S,aid);if(reste.length===1)reste[0].alliance=null;if(raison)annoncer(S,raison);}
function rompre(S,id){const j=S.joueurs.find(j=>j.id===id);if(!j||!j.vivant||!j.alliance)return false;quitterAlliance(S,j,'💔 '+j.nom+' quitte son alliance.');return true;}
function envoyerColis(S,de,cible,type){
  const b=S.joueurs.find(j=>j.id===cible);
  if(!b||!b.vivant||!COLIS.includes(type)||!['deplacement','scene'].includes(S.phase))return false;
  let qui;
  if(de==='mj'){if(S.budgetMj<=0)return false;S.budgetMj--;qui='le Maître du jeu';}
  else{const s=S.joueurs.find(j=>j.id===de);if(!s||s.vivant||s.colis<=0)return false;s.colis--;qui=s.nom;}
  S.colisFile.push({cible,type,qui});annoncer(S,'🪂 Un sponsor prépare un colis pour '+b.nom+'.');return true;
}
function livrer(S,r,j,type){
  if(type==='soin'){const g=soigne(j,2);return g?'+'+g+' Santé':'des soins (déjà en forme)';}
  if(type==='vivres'){nourrir(j,3,3);return objetNom(S,'vivres');}
  const role=type==='protection'?pioche(r,['anti_cata','anti_global']):type;j.objets.push(role);return objetNom(S,role);
}

/* ---------- Arène ---------- */
function tirerBulletin(S,r){
  if(S.manche===1)return{type:'bain',p:1};
  if(S.manche>=FINALE)return{type:'finale',p:1};
  const ouv=lieuxPublics(S).filter(z=>ouvert(S,z)),cata=ouv.filter(z=>aTag(S,z,'cata'));
  const t=[['calme',1],['global',1.2],['betes',S.nuit?3.2:1.6],['largage',1.6]];if(cata.length)t.push(['cata',2]);
  let x=r()*t.reduce((a,b)=>a+b[1],0),type='calme';for(const [k,w] of t){if((x-=w)<0){type=k;break;}}
  if(type==='cata')return{type,zones:cata,p:.75};
  if(type==='betes')return{type,zone:pioche(r,ouv.filter(z=>z!=='centre')),p:.8};
  if(type==='largage')return{type,zone:pioche(r,ouv),p:1};
  if(type==='global')return{type,p:.7};
  return{type:'calme',p:1};
}
function texteBulletin(S,b){
  if(!b)return'';const T=th(S),sur=b.mj?' (certain)':'',o=x=>objetNom(S,x);
  switch(b.type){
    case'bain':return T.gong+' Foncer ou fuir ?';
    case'calme':return'Rien d’annoncé. Calme trompeur.';
    case'cata':return T.ev.cata.nom+' probable'+sur+' : '+liste(b.zones.map(z=>lieuNom(S,z)))+'. Protection : '+o('anti_cata')+'.';
    case'global':return T.ev.global.nom+' annoncée'+sur+' partout sauf '+liste(lieuxPublics(S).filter(z=>aTag(S,z,'abri')).map(z=>lieuNom(S,z)))+'. Protection : '+o('anti_global')+'.';
    case'betes':return T.ev.betes.nom+' signalée'+sur+' : '+lieuNom(S,b.zone)+'.';
    case'largage':return T.ev.largage.nom+' prévu sur : '+lieuNom(S,b.zone)+'.';
    case'finale':return T.ev.finale.nom+'. '+T.pousse+' Tout le monde perd de la Santé à chaque manche.';
  }
  return'';
}
function debutManche(S,r){
  S.manche++;S.props=[];S.scenes={};S.paires=[];S.recits=[];S.recitsPre=[];
  S.joueurs.forEach(j=>{j.dest=null;j.rep=null;j.cache=false;j.avantRes=instantane(j);});
  S.indices=S.indices.filter(i=>i.m>=S.manche-1);
  S.nuit=S.manche%2===0;
  if(S.manche>=3)S.joueurs.filter(j=>j.vivant).forEach(j=>{j.stats.survie=Math.max(0,j.stats.survie-(j.trait==='gourmand'?8:6));});
  const F=S.monde.fermeture,k=S.manche-FERMETURE_DEBUT;S.fermeture=(k>=0&&k<F.length&&ouvert(S,F[k]))?F[k]:null;
  S.bulletin=tirerBulletin(S,r);
  const v=S.joueurs.filter(j=>j.vivant);
  if(v.length>1&&v[0].alliance&&v.every(j=>j.alliance===v[0].alliance)){v.forEach(j=>j.alliance=null);annoncer(S,'💔 Il ne peut y avoir qu’un vainqueur : l’alliance vole en éclats.');}
  if(S.manche===1){
    S.phase='scene';S.frappe=false;
    v.forEach(j=>{j.zone='centre';S.scenes[j.id]=instancier(S,j,Object.assign({cle:'gong'},SCENES_PRE.gong),{type:'gong',lieu:SCENES_PRE.gong.lieu});});
  }else if(S.manche>=FINALE){
    Object.keys(S.monde.lieux).filter(z=>z!=='centre'&&ouvert(S,z)).forEach(z=>S.fermees.push(z));
    S.fermeture=null;S.pieges={};
    v.forEach(j=>{j.zone='centre';});
    distribuerScenes(S,r);
  }else S.phase='deplacement';
}
function choisirDestination(S,id,z){const j=S.joueurs.find(j=>j.id===id);if(S.phase!=='deplacement'||!j||!j.vivant||!accessibles(S,j).includes(z))return false;j.dest=z;return true;}
function finDeplacement(S,r){
  S.joueurs.filter(j=>j.vivant).forEach(j=>{
    const acc=accessibles(S,j);
    j.zone=acc.includes(j.dest)?j.dest:(acc.includes(j.zone)?j.zone:'centre');
    const p=S.pieges[j.zone];j.piegeTxt='';
    if(p&&p!==j.id){
      const o=S.joueurs.find(x=>x.id===p);delete S.pieges[j.zone];
      const d=blesse(j,1,'pris dans le piège de '+(o?o.nom:'quelqu’un'),o&&o.vivant?o.id:null);
      if(o){soutenir(o,1);o.journal.push({m:S.manche,txt:'Ton piège a eu '+j.nom});}
      j.piegeTxt='En arrivant, tu marches dans un piège : −'+d+' Santé.';
      S.recitsPre.push({ico:'🪤',titre:'Piège',txt:'Le piège de '+(o?o.nom:'quelqu’un')+' se referme sur '+j.nom+' (−'+d+' Santé).'});
    }
  });
  distribuerScenes(S,r);
}
function texteRencontre(S,a,b){
  if(S.nuit&&!allies(a,b))return'Dans le noir, une silhouette surgit à quelques mètres. Impossible de voir qui c\u2019est.'+(a.ennemis.includes(b.id)?' Cette façon de bouger te dit quelque chose…':'');
  if(allies(a,b))return'Tu retrouves '+b.nom+', ton allié. '+(b.sante<=40?b.nom+' est mal en point.':b.nom+' a l’air en forme.');
  const etat=b.sante<=40?b.nom+' boite et saigne.':b.objets.includes('arme')?b.nom+' tient '+objetNom(S,'arme')+'.':b.nom+' te fixe sans bouger.';
  const passe=a.ennemis.includes(b.id)?' Tu te souviens : '+b.nom+' t’a déjà attaqué.':'';
  return b.nom+' ('+b.district+') surgit à quelques mètres. '+etat+passe;
}
function distribuerScenes(S,r){
  const b=S.bulletin||{},v=S.joueurs.filter(j=>j.vivant);
  S.frappe=r()<(b.p==null?1:b.p);
  S.scenes={};S.paires=[];
  const pris=new Set();
  const enTete=j=>'ARÈNE · '+(S.nuit?'NUIT':'JOUR')+' '+Math.ceil(S.manche/2)+' · '+lieuNom(S,j.zone).toUpperCase();
  const scene=(j,tpl,type)=>{S.scenes[j.id]=instancier(S,j,tpl,{type,lieu:enTete(j)});pris.add(j.id);};
  // 1. Événements localisés
  if(S.frappe&&b.type==='cata')v.filter(j=>b.zones.includes(j.zone)).forEach(j=>scene(j,Object.assign({cle:'cata'},SCENES_EVENT.cata),'event'));
  if(S.frappe&&b.type==='betes')v.filter(j=>j.zone===b.zone).forEach(j=>scene(j,Object.assign({cle:'betes'},SCENES_EVENT.betes),'event'));
  // 2. Rencontres (par lieu, deux par deux)
  const parLieu={};v.filter(j=>!pris.has(j.id)).forEach(j=>(parLieu[j.zone]=parLieu[j.zone]||[]).push(j));
  Object.values(parLieu).forEach(g=>{
    g=melange(r,g);
    for(let i=0;i+1<g.length;i+=2){
      const a=g[i],c=g[i+1],al=allies(a,c),R=al?RENCONTRE.allie:RENCONTRE.inconnu;
      [[a,c],[c,a]].forEach(([x,y])=>{const cache=S.nuit&&!al;S.scenes[x.id]={cle:'rencontre',type:'rencontre',avec:cache?null:y.id,avecSecret:y.id,allie:al,titre:R.titre+' : '+(cache?'une silhouette':y.nom),lieu:enTete(x),texte:texteRencontre(S,x,y),options:R.options.map(o=>({id:o.id,txt:o.txt,tag:(o.id==='attaquer'||o.id==='trahir')?o.tag+(cache?' · dans le noir, impossible d\u2019évaluer':' · ~'+Math.round(chanceTouche(x,y)*100)+' % de toucher'):o.tag,dispo:true}))};pris.add(x.id);});
      S.paires.push([a.id,c.id]);
    }
  });
  // 3. Événement global, largage, puis scène du lieu
  v.filter(j=>!pris.has(j.id)).forEach(j=>{
    const L=lieuDe(S,j.zone);
    if(S.frappe&&b.type==='global'&&!L.tags.includes('abri'))return scene(j,Object.assign({cle:'global'},SCENES_EVENT.global),'event');
    if(b.type==='largage'&&b.zone===j.zone)return scene(j,Object.assign({cle:'largage'},SCENES_EVENT.largage),'event');
    const moment=s=>(!s.nuit||S.nuit)&&(!s.jour||!S.nuit);
    let c=SCENES_SOLO.filter(s=>moment(s)&&(!s.quand||s.quand(S,j,L))&&!j.recentes.includes(s.cle));
    if(!c.length)c=SCENES_SOLO.filter(s=>moment(s)&&(!s.quand||s.quand(S,j,L)));
    const tpl=piochePoids(r,c);j.recentes=[tpl.cle].concat(j.recentes).slice(0,4);
    const inst=instancier(S,j,tpl,{type:'solo',lieu:enTete(j)});inst.texte=L.amb+' '+inst.texte;
    if(tpl.cle==='indice'){const c2=Object.keys(S.monde.lieux).filter(z=>S.monde.lieux[z].secret&&!j.secrets.includes(z));inst.secretCible=pioche(r,c2);inst.texte=inst.texte.replace(remplir(S,'{indice}').replace(/^./,m=>m.toLowerCase()),S.monde.lieux[inst.secretCible].indice).replace(remplir(S,'{indice}'),S.monde.lieux[inst.secretCible].indice);}
    S.scenes[j.id]=inst;pris.add(j.id);
  });
  S.joueurs.forEach(j=>{j.rep=null;});
  S.phase='scene';
}

/* ---------- Combats ---------- */
function duel(S,r,a,b,o){
  o=o||{};const arme=a.objets.includes('arme');
  const att=a.stats.force/10+(arme?1:0)+1+Math.floor(r()*6)+(o.surprise?2:0)+(a.trait==='rancunier'&&a.ennemis.includes(b.id)?2:0)-(a.trait==='peureux'?1:0);
  const def=o.surprise?1+Math.floor(r()*6):b.stats.agilite/10+(b.objets.includes('defense')?2:0)+1+Math.floor(r()*6);
  if(!b.ennemis.includes(a.id))b.ennemis.push(a.id);
  if(att>def){const dmg=1+(att-def>=4?1:0)+(arme?1:0),d=blesse(b,dmg,'tombé sous les coups de '+a.nom,a.id);return{touche:true,dmg,txt:a.nom+' frappe '+b.nom+(arme?' avec '+objetNom(S,'arme'):'')+' : −'+d+' Santé.'};}
  if(def-att>=3&&!o.surprise){const d=blesse(a,1,'contré par '+b.nom,b.id);bouger(b,'agilite',3);return{touche:false,txt:b.nom+' esquive et contre-attaque : '+a.nom+' perd '+d+' de Santé.'};}
  return{touche:false,txt:b.nom+' esquive le coup de '+a.nom+'.'};
}
function resoudrePaire(S,r,a,b){
  const al=S.scenes[a.id].allie,defaut=al?'equipe':'cacher',ca=a.rep||defaut,cb=b.rep||defaut;
  [[a,ca],[b,cb]].forEach(([j,c])=>Object.entries(TRACE_CHOIX[c]||{}).forEach(([k,d])=>bouger(j,k,d)));
  const res={ico:'🤝',titre:'Rencontre',txt:'',prive:{}};
  const prive=(j,t)=>{res.prive[j.id]=(res.prive[j.id]?res.prive[j.id]+' ':'')+t;};
  if(al){
    const tA=ca==='trahir',tB=cb==='trahir';
    if(tA&&tB){
      res.ico='🗡️';res.titre='Double trahison';quitterAlliance(S,a);quitterAlliance(S,b);
      const x=duel(S,r,a,b),y=a.sante>0&&b.sante>0?duel(S,r,b,a):{txt:''};
      res.txt=a.nom+' et '+b.nom+' dégainent en même temps. '+x.txt+' '+y.txt;prive(a,res.txt);prive(b,res.txt);
    }else if(tA||tB){
      const [t,v]=tA?[a,b]:[b,a];res.ico='🗡️';res.titre='Trahison';
      quitterAlliance(S,t);soutenir(t,2);soutenir(v,1);
      const x=duel(S,r,t,v,{surprise:true});res.txt=t.nom+' frappe son allié '+v.nom+' dans le dos. '+x.txt;
      prive(t,'Tu trahis '+v.nom+'. '+x.txt);prive(v,t.nom+' te frappe dans le dos ! '+x.txt);
    }else{
      const fin=S.manche>=FINALE;
      const partage=[...new Set(a.secrets.concat(b.secrets))].filter(z=>!a.secrets.includes(z)||!b.secrets.includes(z));
      if(partage.length){a.secrets=[...new Set(a.secrets.concat(partage))];b.secrets=[...new Set(b.secrets.concat(partage))];prive(a,'Vous partagez vos secrets : '+liste(partage.map(z=>lieuNom(S,z)))+'.');prive(b,'Vous partagez vos secrets : '+liste(partage.map(z=>lieuNom(S,z)))+'.');}
      if(ca==='veiller'||cb==='veiller'){
        if(!fin)[a,b].forEach(j=>soigne(j,1));
        const t=fin?'Vous veillez l’un sur l’autre.':'Vous vous relayez pour dormir.';
        res.txt=a.nom+' et '+b.nom+' se relaient pour dormir.';prive(a,t);prive(b,t);
      }
      [a,b].forEach((j,i)=>{if((i?cb:ca)==='equipe'&&r()<chanceButin(S,j)+.25){const p=[];donnerObjet(S,j,'hasard',r,p);prive(j,'En chassant ensemble, tu '+p[0]+'.');}});
      if(!res.txt)res.txt=a.nom+' et '+b.nom+' chassent ensemble.';
      [a,b].forEach(j=>{if(!res.prive[j.id])prive(j,'Vous chassez ensemble, sans rien trouver.');});
    }
    return res;
  }
  const paire=(x,y)=>(ca===x&&cb===y)?[a,b]:(ca===y&&cb===x)?[b,a]:null;
  let p;
  if(ca==='main'&&cb==='main'){
    if((a.alliance&&b.alliance)||tailleUnion(S,a,b)>ALLIANCE_MAX)res.txt=a.nom+' et '+b.nom+' se serrent la main : une trêve, pas plus.';
    else{former(S,a,b);res.txt=a.nom+' et '+b.nom+' se serrent la main. Nouvelle alliance.';}
    prive(a,res.txt);prive(b,res.txt);
  }else if((p=paire('main','attaquer'))){
    const [m,t]=p;res.ico='🗡️';res.titre='La main tendue';const x=duel(S,r,t,m,{surprise:true});
    res.txt=m.nom+' tend la main. '+t.nom+' frappe. '+x.txt;prive(m,'Tu tends la main… '+t.nom+' frappe. '+x.txt);prive(t,m.nom+' te tendait la main. Tu frappes. '+x.txt);
  }else if(ca==='attaquer'&&cb==='attaquer'){
    res.ico='⚔️';res.titre='Combat';const [x,y]=a.stats.agilite/10+r()>=b.stats.agilite/10+r()?[a,b]:[b,a];
    const d1=duel(S,r,x,y),d2=y.sante>0&&x.sante>0?duel(S,r,y,x):{txt:''};
    res.txt=a.nom+' et '+b.nom+' se jettent l’un sur l’autre. '+d1.txt+' '+d2.txt;prive(a,res.txt);prive(b,res.txt);
  }else if((p=paire('attaquer','fuir'))){
    const [t,f]=p;res.ico='💨';res.titre='Poursuite';
    if(f.stats.agilite/10+(f.trait==='peureux'?3:0)+1+Math.floor(r()*6)>=t.stats.agilite/10+1+Math.floor(r()*6)){
      const ou=voisins(S,f.zone).filter(z=>ouvert(S,z));if(ou.length)f.zone=pioche(r,ou);
      res.txt=t.nom+' se lance sur '+f.nom+', qui s’échappe.';prive(f,'Tu t’échappes et tu cours jusqu’à '+lieuNom(S,f.zone)+'.');prive(t,f.nom+' t’échappe.');
    }else{const x=duel(S,r,t,f);res.txt=t.nom+' rattrape '+f.nom+'. '+x.txt;prive(f,t.nom+' te rattrape. '+x.txt);prive(t,'Tu rattrapes '+f.nom+'. '+x.txt);}
  }else if((p=paire('attaquer','cacher'))){
    const [t,c]=p;res.ico='🥷';res.titre='Cache-cache';
    if(r()<chanceCache(S,c)){bouger(c,'discretion',3);res.txt=t.nom+' cherche '+c.nom+'… qui reste invisible.';prive(c,'Tu retiens ton souffle. '+t.nom+' passe à côté.');prive(t,c.nom+' a disparu.');}
    else{res.ico='⚔️';const x=duel(S,r,t,c);res.txt=t.nom+' débusque '+c.nom+'. '+x.txt;prive(c,t.nom+' te débusque. '+x.txt);prive(t,'Tu débusques '+c.nom+'. '+x.txt);}
  }else{
    res.ico='👀';res.titre='Face à face';
    const txt=(p=paire('main','fuir'))?p[0].nom+' tend la main, '+p[1].nom+' s’enfuit.':(p=paire('main','cacher'))?p[0].nom+' tend la main dans le vide : '+p[1].nom+' s’est caché.':'Deux ombres s’observent, puis chacune repart de son côté.';
    res.txt=txt;prive(a,txt);prive(b,txt);
  }
  return res;
}

/* ---------- Résolution d'une manche ---------- */
function resoudreManche(S,r){
  const T=th(S),E=T.ev,J=S.joueurs,par=id=>J.find(j=>j.id===id),sc=S.recitsPre.slice(),tombes=[],b0=S.bulletin||{type:'calme'};
  const viv=()=>J.filter(j=>j.vivant&&j.sante>0),reste1=()=>J.filter(j=>j.vivant).length<=1;
  S.props=[];
  J.forEach(j=>{j.resultat=null;});
  const verifierMorts=()=>{
    const v=J.filter(j=>j.vivant);
    if(v.length>1&&v.every(j=>j.sante<=0)){
      const garde=(t,f)=>{const m=Math.max(...t.map(f));return t.filter(j=>f(j)===m);};
      const tetes=garde(garde(v,j=>j.avant==null?0:j.avant),j=>j.objets.length),auSort=tetes.length>1,elu=auSort?pioche(r,tetes):tetes[0];
      elu.sante=5;sc.push({ico:'🫁',titre:'Dernier souffle',txt:auSort?'Tous s’effondrent en même temps. Le sort en épargne un seul : '+elu.nom+'.':elu.nom+' vacille… mais reste debout une seconde de plus que les autres.'});
    }
    J.forEach(j=>{j.avant=null;});
    J.forEach(j=>{
      if(!j.vivant||j.sante>0)return;
      j.vivant=false;j.sante=0;j.mortManche=S.manche;j.colis=COLIS_ELIMINE;S.ordreMorts.push(j.id);tombes.push(j);quitterAlliance(S,j);
      const t=j.tueur&&par(j.tueur);let txt=j.nom+' ('+j.district+') : '+j.cause+'.';
      if(t&&t.vivant&&t.sante>0){t.kills++;soutenir(t,2);bouger(t,'force',4);if(j.objets.length){t.objets.push(...j.objets);txt+=' '+t.nom+' récupère son sac.';}}
      j.objets=[];sc.push({type:'mort',ico:'💥',titre:'Coup de canon',txt});
    });
  };
  // 0. Colis
  const livres=S.colisFile.splice(0).map(c=>{const j=par(c.cible);return j&&j.vivant?j.nom+' reçoit '+livrer(S,r,j,c.type)+' (de la part de '+c.qui+')':null;}).filter(Boolean);
  if(livres.length)sc.push({ico:'🪂',titre:'Parachutes argentés',txt:livres.join('. ')+'.'});

  if(S.manche===1){
    // Le gong
    J.filter(j=>j.vivant).forEach(j=>jouerOption(S,j,S.scenes[j.id],r,{cause:'blessé au bain de sang'}));
    const coureurs=J.filter(j=>j.vivant&&j.gong==='corne'),fuyards=J.filter(j=>j.vivant&&j.gong!=='corne');
    fuyards.forEach(j=>{j.zone=pioche(r,voisins(S,'centre'));j.resultat.txt+=' Tu te retrouves à '+lieuNom(S,j.zone)+'.';});
    const lignes=[];
    melange(r,coureurs).forEach(a=>{
      if(a.sante<=0||r()>.55)return;const cibles=coureurs.filter(x=>x!==a&&x.sante>0&&!allies(a,x));if(!cibles.length)return;
      const c=pioche(r,cibles),x=duel(S,r,a,c);lignes.push(x.txt);
      if(c.resultat)c.resultat.txt+=' Dans la mêlée : '+x.txt;if(a.resultat)a.resultat.txt+=' Dans la mêlée : '+x.txt;
    });
    sc.push({ico:'🔔',titre:'Le bain de sang',txt:(coureurs.length?liste(coureurs.map(j=>j.nom))+' fonce'+(coureurs.length>1?'nt':'')+' vers le matériel. ':'Personne n’ose approcher du matériel. ')+(fuyards.length?liste(fuyards.map(j=>j.nom))+(fuyards.length>1?' prennent':' prend')+' la fuite.':'')});
    if(lignes.length)sc.push({ico:'⚔️',titre:'Mêlée',txt:lignes.join(' ')});
    verifierMorts();
  }else{
    // 1. Rencontres
    const calmes=[];
    S.paires.forEach(([ia,ib])=>{
      const a=par(ia),c=par(ib);
      if(!a.vivant||!c.vivant||a.sante<=0||c.sante<=0){[[a,c],[c,a]].forEach(([x,y])=>{if(x.vivant&&x.sante>0)x.resultat={titre:S.scenes[x.id].titre,choix:'',txt:y.nom+' s\u2019effondre avant que vous ne vous croisiez.',effets:[],manche:S.manche};});return;}
      const res=resoudrePaire(S,r,a,c);
      [a,c].forEach(j=>{const o=S.scenes[j.id].options.find(x=>x.id===j.rep);j.resultat={titre:S.scenes[j.id].titre,choix:o?o.txt:'(pas de choix : tu restes sur tes gardes)',txt:res.prive[j.id]||res.txt,effets:[],manche:S.manche,auto:!j.rep};});
      if(res.titre==='Rencontre'&&S.scenes[ia].allie)calmes.push(res.txt);else sc.push({ico:res.ico,titre:res.titre,txt:res.txt});
    });
    verifierMorts();
    // 2. Scènes solo et événements
    const ailleurs=[],touches=[];
    if(!reste1())J.filter(j=>j.vivant&&j.sante>0&&S.scenes[j.id]&&S.scenes[j.id].type!=='rencontre').forEach(j=>{
      const inst=S.scenes[j.id],x=jouerOption(S,j,inst,r,{cause:'blessé : '+inst.titre.toLowerCase()});
      if(inst.type==='event'&&inst.cle!=='largage')touches.push(j.nom+(x.pub.length?' ('+x.pub.join(', ')+')':' s’en sort'));
      else if(x.pub.length)ailleurs.push(j.nom+' — '+inst.titre+' : '+x.pub.join(', '));
    });
    const lignes=calmes.concat(melange(r,ailleurs).slice(0,4));
    if(lignes.length)sc.push({ico:'📺',titre:'Ailleurs dans l’arène',txt:lignes.join(' · ')});
    if(b0.type==='cata')sc.push(S.frappe?{ico:E.cata.ico,titre:E.cata.nom,txt:touches.length?touches.join(' · ')+'.':'La catastrophe frappe des zones désertes.'}:{ico:'⛰️',titre:'Fausse alerte',txt:E.cata.nom+' évitée de justesse.'});
    if(b0.type==='betes')sc.push(S.frappe?{ico:E.betes.ico,titre:E.betes.nom,txt:touches.length?touches.join(' · ')+'.':lieuNom(S,b0.zone)+' : personne à se mettre sous la dent.'}:{ico:'👀',titre:'Fausse alerte',txt:E.betes.nom+' : personne ne les a vues.'});
    if(b0.type==='global'){
      if(S.frappe){
        S.paires.flat().map(par).filter(j=>j.vivant&&j.sante>0&&!lieuDe(S,j.zone).tags.includes('abri')).forEach(j=>{
          const k=j.objets.indexOf('anti_global');
          if(k>=0){j.objets.splice(k,1);touches.push(j.nom+' (sauvé par '+objetNom(S,'anti_global')+')');}
          else if(1+Math.floor(r()*6)+j.stats.survie/10<7){const d=blesse(j,1,E.global.cause);touches.push(j.nom+' (−'+d+' Santé)');if(j.resultat)j.resultat.txt+=' '+E.global.nom+' : −'+d+' Santé.';}
        });
        sc.push({ico:E.global.ico,titre:E.global.nom,txt:touches.length?touches.join(' · ')+'.':'Tout le monde a trouvé un abri.'});
      }else sc.push({ico:'🌤️',titre:'Accalmie',txt:E.global.nom+' : fausse alerte.'});
    }
    verifierMorts();
    // 3. Finale
    if(S.manche>=FINALE&&!reste1()){
      const v=viv(),n=1+Math.floor((S.manche-FINALE)/2);v.forEach(j=>blesse(j,n,E.finale.cause));
      sc.push({ico:E.finale.ico,titre:E.finale.nom,txt:liste(v.map(j=>j.nom))+' perdent de la Santé.'});verifierMorts();
    }
  }
  // 3 bis. Faim et soif
  if(S.manche>=3&&!reste1()){
    const af=[];viv().forEach(j=>{if(aTag(S,j.zone,'eau')&&j.stats.survie<100){nourrir(j,0,1.5);if(j.resultat)j.resultat.txt+=' 💧 Tu bois à ta soif.';}});
    viv().forEach(j=>{if(j.stats.survie<=0){const d=blesse(j,1,'mort de faim et de soif');af.push(j.nom);if(j.resultat)j.resultat.txt+=' 🥀 Affamé et assoiffé : −'+d+' Santé.';}});
    if(af.length)sc.push({ico:'🥀',titre:'Privations',txt:liste(af)+' : la faim et la soif les rongent.'});
    verifierMorts();
  }
  // 4. Fermeture
  if(S.fermeture&&!reste1()){
    const z=S.fermeture,v=viv().filter(j=>j.zone===z);
    v.forEach(j=>{const d=blesse(j,1,'piégé : '+lieuNom(S,z)+' '+T.fermee);j.zone='centre';if(j.resultat)j.resultat.txt+=' '+lieuNom(S,z)+' ferme : tu fuis vers '+lieuNom(S,'centre')+' (−'+d+' Santé).';});
    S.fermees.push(z);delete S.pieges[z];S.fermeture=null;
    sc.push({ico:'⛔',titre:'Zone fermée',txt:lieuNom(S,z)+' : '+T.fermee+'.'+(v.length?' '+liste(v.map(j=>j.nom))+' fui'+(v.length>1?'ent':'t')+' vers '+lieuNom(S,'centre')+', blessé'+(v.length>1?'s':'')+'.':'')});
    verifierMorts();
  }
  // 5. Sponsors automatiques
  if(viv().length>1){
    const auto=viv().filter(j=>r()<Math.min(.3,.00625*j.soutiens)).map(j=>{const type=j.sante<80&&S.manche<FINALE?'soin':pioche(r,['arme','defense','protection']);return j.nom+' reçoit '+livrer(S,r,j,type);});
    if(auto.length)sc.push({ico:'🪂',titre:'Le public a parlé',txt:'Les sponsors récompensent leurs favoris : '+auto.join(', ')+'.'});
  }
  J.forEach(j=>{if(j.piegeTxt&&j.resultat)j.resultat.txt=j.piegeTxt+' '+j.resultat.txt;j.piegeTxt='';if(!j.vivant&&j.mortManche===S.manche&&j.resultat)j.resultat.mort=j.cause;});
  if(tombes.length)sc.push({type:'hommage',ico:'🌌',titre:'Hommage',txt:'Le ciel s’illumine. '+liste(tombes.map(j=>j.nom+' ('+j.district+')'))+'.'});
  if(!sc.length)sc.push({ico:'❄️',titre:'Silence',txt:'Rien ne bouge. L’arène retient son souffle.'});
  const reste=J.filter(j=>j.vivant);
  if(reste.length<=1){S.fini=true;S.vainqueur=reste[0]?reste[0].id:null;}
  // Paris : prochain canon (cette manche), puis vainqueur en fin de partie
  const paris=S.canons[S.manche]||{},gagnants=[];
  Object.entries(paris).forEach(([qui,cible])=>{if(tombes.some(t=>t.id===cible)){S.scoresParis[qui]=(S.scoresParis[qui]||0)+3;const p=par(qui);if(p)gagnants.push(p.nom);}});
  if(gagnants.length)sc.push({ico:'🎲',titre:'Les parieurs',txt:liste(gagnants)+' avai'+(gagnants.length>1?'ent':'t')+' vu juste sur le prochain canon (+3 points).'});
  if(S.fini&&S.vainqueur)Object.entries(S.paris).forEach(([qui,p])=>{if(p.cible===S.vainqueur)S.scoresParis[qui]=(S.scoresParis[qui]||0)+2*p.vivants;});
  reste.forEach(j=>{if(!j.resultat)j.resultat={titre:(S.scenes[j.id]||{}).titre||'Manche '+S.manche,choix:'',txt:S.fini?'Le silence. Tu es le dernier debout.':'La manche s\u2019achève avant que tu n\u2019aies pu agir.',effets:[],manche:S.manche};});
  S.calme=(S.paires.length||tombes.length)?0:(S.calme||0)+1;
  S.recits=sc;S.phase='resolution';
  return sc;
}

/* ---------- Maître du jeu automatique (sans IA) ---------- */
function mjAuto(S,r){
  const T=th(S),v=S.joueurs.filter(j=>j.vivant),ann=[];
  if(S.phase==='deplacement'&&S.manche>=2&&S.manche<FINALE){
    if((S.calme||0)>=2){
      const compte={};v.forEach(j=>[j.zone].concat(voisins(S,j.zone)).forEach(z=>{if(ouvert(S,z))compte[z]=(compte[z]||0)+1;}));
      const z=Object.entries(compte).filter(([z])=>!S.monde.lieux[z].secret).sort((a,b)=>b[1]-a[1])[0];
      if(z){S.bulletin={type:'largage',zone:z[0],p:1,mj:true};ann.push('🎙️ Le maître du jeu s’impatiente : '+T.ev.largage.nom+' sur '+lieuNom(S,z[0])+'.');}
    }else if(r()<.2){
      const occ=[...new Set(v.map(j=>j.zone))].filter(z=>z!=='centre'&&ouvert(S,z)&&!S.monde.lieux[z].secret);
      if(occ.length){const z=pioche(r,occ);S.bulletin={type:'betes',zone:z,p:1,mj:true};ann.push('🎙️ Le maître du jeu lâche '+T.ev.betes.nom.toLowerCase()+' sur '+lieuNom(S,z)+'.');}
    }
  }
  if(S.budgetMj>0&&['deplacement','scene'].includes(S.phase)){
    const c=v.filter(j=>j.sante<=30&&j.soutiens>=24&&!S.colisFile.some(x=>x.cible===j.id)).sort((a,b)=>b.soutiens-a.soutiens)[0];
    if(c&&r()<.5)envoyerColis(S,'mj',c.id,'soin');
  }
  ann.forEach(a=>annoncer(S,a));
  return ann;
}
function parier(S,id,type,cible){
  const j=S.joueurs.find(x=>x.id===id),c=S.joueurs.find(x=>x.id===cible);
  if(!j||j.vivant||!c||!c.vivant||!['deplacement','scene'].includes(S.phase))return false;
  const v=S.joueurs.filter(x=>x.vivant).length;
  if(type==='vainqueur'){S.paris[id]={cible,vivants:v,manche:S.manche};annoncer(S,'🎲 '+j.nom+' parie sur la victoire de '+c.nom+'.');return true;}
  if(type==='canon'){(S.canons[S.manche]=S.canons[S.manche]||{})[id]=cible;return true;}
  return false;
}
function classementParis(S){return Object.entries(S.scoresParis).map(([id,pts])=>({j:S.joueurs.find(x=>x.id===id),pts})).filter(x=>x.j).sort((a,b)=>b.pts-a.pts);}
function classement(S){
  const g=S.joueurs.find(j=>j.id===S.vainqueur),morts=S.ordreMorts.slice().reverse().map(id=>S.joueurs.find(j=>j.id===id)).filter(Boolean);
  return(g?[g]:[]).concat(morts.filter(j=>j!==g));
}

if(typeof module!=='undefined')module.exports={STAT_MAX,MAX_JOUEURS,ALLIANCE_MAX,FINALE,FERMETURE_DEBUT,ROLES,COLIS,ETAPES,th,lieuDe,lieuNom,voisins,ouvert,accessibles,objetNom,liste,etoiles,allies,membres,alea,pioche,melange,remplir,chanceTest,chanceTouche,chanceCache,chanceButin,etatInitial,ajouterJoueur,moisson,lancerEtape,repondreScene,resoudreEtape,applaudir,raisonRefusProposition,proposer,repondre,rompre,envoyerColis,debutManche,choisirDestination,finDeplacement,resoudreManche,texteBulletin,classement,mjAuto,genererMonde,parier,classementParis,lieuxPublics,aTag,ARCHETYPES,TRAITS,THEMES,STATS,CARACS,bouger,instantane,SAVOIRS,DISPOSITION,CHEMINS,TONS};
