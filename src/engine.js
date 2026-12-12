// ===== 戰略引擎 =====
const RG={},ADJ={},SEA={};
REG_RAW.forEach(a=>{RG[a[0]]={id:a[0],n:a[1],x:PX(a[2]),y:PY(a[3]),ter:a[4],coast:!!a[8],fr:!!a[9]};ADJ[a[0]]=[];});
ADJ_RAW.split(/\s+/).forEach(e=>{const [a,b]=e.split('-');ADJ[a].push(b);ADJ[b].push(a);});
SEA_RAW.split(/\s+/).forEach(e=>{const [a,b]=e.split('-');ADJ[a].push(b);ADJ[b].push(a);SEA[a+'|'+b]=SEA[b+'|'+a]=1;});
const GD={};GENS.forEach(g=>GD[g.id]=g);
const EVD={};EVENTS.forEach(e=>EVD[e.id]=e);
const TER_N={city:'城市',plain:'平原',hill:'丘陵',mtn:'山地',coast:'沿海'};
const LAST_TURN=101;
let G=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pk=(a,b)=>a<b?a+'|'+b:b+'|'+a;

function tStart(t){ if(t<22){const i=t+2;return D(1895,5+Math.floor(i/3),1+(i%3)*10);} const q=t-22;return D(1896+Math.floor(q/4),1+3*(q%4),1); }
function dateParts(t){ if(t<22){const i=t+2;return {y:1895,m:5+Math.floor(i/3),x:i%3,xun:true};} const q=t-22;return {y:1896+Math.floor(q/4),s:q%4,xun:false}; }
function eraStr(y,m){ const mj=(y<1912||(y===1912&&m<7))?'明治'+(y-1867):'大正'+(y-1911); let cn; if(y<=1908)cn='光緒'+(y-1874);else if(y<=1911)cn='宣統'+(y-1908);else cn='民國'+(y-1911); return mj+'／'+cn; }
function dateStr(t){ const p=dateParts(t); if(p.xun) return {main:`${p.y}年${p.m}月${['上旬','中旬','下旬'][p.x]}`,era:eraStr(p.y,p.m)}; return {main:`${p.y}年 ${['春','夏','秋','冬'][p.s]}季`,era:eraStr(p.y,1+p.s*3)}; }
const fmtDate=d=>{const y=Math.floor(d+1e-9);const m=Math.floor((d-y)*12+1e-6)+1;return `${y}年${m}月`;};

function newGame(player){
  G={v:1,turn:0,player,f:{},r:{},g:{},fired:{},rel:{},war:{},truce:{},flags:{},log:[],cap:{},over:null,pend:[],hist:[]};
  const res={jp:[900,500],rep:[1000,600],mil:[300,300],abo:[200,300],gen:[1200,300]};
  FKEYS.forEach(f=>G.f[f]={gold:res[f][0],food:res[f][1],alive:true});
  const loy={jp:30,rep:55,mil:70,abo:85,gen:70};
  REG_RAW.forEach(a=>G.r[a[0]]={o:a[10],t:a[11],pop:a[5],dev:a[6],def:a[7],loy:loy[a[10]],ia:0,ma:0});
  GENS.forEach(g=>G.g[g.id]={st:(g.loc&&!g.ev)?'act':'wait',loc:g.loc||null,f:g.f});
  const R0={'jp|rep':-100,'jp|mil':-100,'mil|rep':60,'abo|jp':-10,'gen|jp':0,'gen|rep':30,'gen|mil':20,'abo|rep':0,'abo|mil':0,'abo|gen':10};
  Object.assign(G.rel,R0);
  G.war['jp|rep']=1;G.war['jp|mil']=1; G.ally={'mil|rep':1};
  G.cap={jp:'penghu',rep:'taipei',mil:'miaoli',abo:'atayal',gen:'lugang'};
  initItems();
  return G;
}

// ---- 寶物 ----
function initItems(){ FKEYS.forEach(f=>{if(!G.f[f].items)G.f[f].items=[];}); if(G.itemsInit) return; G.itemsInit=1;
  Object.entries(ITEMS).forEach(([k,it])=>{ if(it.own&&G.g[it.own]){(G.g[it.own].it=G.g[it.own].it||[]).push(k);} if(it.tre) G.f[it.tre].items.push(k); });
  G.shop={t:-99,list:[]}; }
function itemOwned(k){ return FKEYS.some(f=>(G.f[f].items||[]).includes(k))||Object.values(G.g).some(s=>(s.it||[]).includes(k)); }
function itemTxt(k){ const it=ITEMS[k]; return ['L','W','I','F'].filter(x=>it[x]).map(x=>({L:'統',W:'武',I:'智',F:'望'}[x])+'+'+it[x]).join(' '); }
function equipItem(f,id,k){ const s=G.g[id],T=G.f[f].items; if(s.f!==f||s.st!=='act') return {ok:false,m:'只能賜予在職的我方人物'};
  if(!T.includes(k)) return {ok:false,m:'庫藏中沒有此寶物'}; s.it=s.it||[]; if(s.it.length>=2) return {ok:false,m:`${GD[id].n}已持有兩件寶物`};
  T.splice(T.indexOf(k),1); s.it.push(k); addLoy(id,8); rec(id,`獲賜「${ITEMS[k].n}」`); return {ok:true,m:`賜予${GD[id].n}「${ITEMS[k].n}」，忠誠+8`}; }
function unequipItem(id,k){ const s=G.g[id]; if(!(s.it||[]).includes(k)) return {ok:false,m:'無此寶物'}; s.it.splice(s.it.indexOf(k),1); G.f[s.f].items.push(k); addLoy(id,-10); return {ok:true,m:`收回「${ITEMS[k].n}」，${GD[id].n}忠誠-10`}; }
function dropItems(id,toF,why){ const s=G.g[id]; if(!s.it||!s.it.length) return []; const got=s.it.splice(0); if(toF&&G.f[toF]){G.f[toF].items.push(...got);} return got; }
function shopList(){ if(!G.shop) G.shop={t:-99,list:[]}; if(G.turn-G.shop.t>=4){ G.shop.t=G.turn;
    const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].price&&!itemOwned(k)); G.shop.list=pool.sort(()=>Math.random()-0.5).slice(0,3); }
  G.shop.list=G.shop.list.filter(k=>!itemOwned(k)); return G.shop.list; }
function buyItem(f,k){ const it=ITEMS[k]; if(!shopList().includes(k)) return {ok:false,m:'洋行已無此貨'}; if(it.only&&!it.only.includes(f)) return {ok:false,m:'此物不賣給本勢力'};
  const price=f==='gen'?Math.round(it.price*0.8):it.price; if(G.f[f].gold<price) return {ok:false,m:'銀兩不足'};
  G.f[f].gold-=price; G.f[f].items.push(k); G.shop.list=G.shop.list.filter(x=>x!==k); log(`${FACT[f].n}向洋行購得「${it.n}」`,'gen'); return {ok:true,m:`購得「${it.n}」（銀${price}）`}; }
function aiItems(f){ const T=G.f[f].items; if(!T||!T.length) return;
  T.slice().forEach(k=>{ const c=Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===f&&(G.g[id].it||[]).length<2).sort((a,b)=>stat(b,'L')-stat(a,'L'))[0]; if(c) equipItem(f,c,k); }); }
// ---- 調任（依距離花費時間）----
const KM_PX=0.2775;
function travelPlan(id,dest){ const s=G.g[id],f=s.f,from=s.loc; if(!from||G.r[dest].o!==f||from===dest) return null;
  const dist={},prev={}; dist[from]=0; const Q=[from];
  const pass=n=>{const o=G.r[n].o;return o===f||allied(f,o)||!atWar(f,o);};
  const edges=r=>{ const e=ADJ[r].filter(pass).map(n=>{const o=G.r[n].o;return [n,Math.hypot(RG[n].x-RG[r].x,RG[n].y-RG[r].y)*KM_PX*(SEA[r+'|'+n]?0.6:1)*(o===f||allied(f,o)?1:1.3)];});
    if(RG[r].coast&&(G.r[r].o===f||allied(f,G.r[r].o))) Object.keys(RG).filter(n=>RG[n].coast&&n!==r&&(G.r[n].o===f||allied(f,G.r[n].o))).forEach(n=>e.push([n,Math.hypot(RG[n].x-RG[r].x,RG[n].y-RG[r].y)*KM_PX*(f==='jp'?0.5:0.8)]));
    return e; };
  while(Q.length){ Q.sort((a,b)=>dist[a]-dist[b]); const r=Q.shift(); edges(r).forEach(([n,w])=>{ if(dist[n]==null||dist[r]+w<dist[n]){dist[n]=dist[r]+w;prev[n]=r;Q.push(n);} }); }
  if(dist[dest]==null) return null;
  const speed=(f==='jp'&&G.flags.rail)?150:(f==='abo'?35:28), days=Math.max(1,Math.round(dist[dest]/speed)), td=G.turn<22?10:91;
  return {km:Math.round(dist[dest]),days,turns:days<=3?0:Math.ceil(days/td)}; }
function sendGen(id,dest){ const p=travelPlan(id,dest); if(!p) return {ok:false,m:'路線被交戰中的敵軍阻斷，無法抵達'}; const s=G.g[id];
  if(p.turns===0){ s.loc=dest; s.mvT=G.turn; return {ok:true,m:`${GD[id].n}已抵達${RG[dest].n}（約${p.days}日）`}; }
  s.st='travel'; s.loc=null; s.dest=dest; s.eta=G.turn+p.turns; return {ok:true,m:`${GD[id].n}啟程前往${RG[dest].n}，約${p.days}日，${p.turns}回合後抵達`}; }
function arrivals(){ Object.keys(G.g).forEach(id=>{ const s=G.g[id]; if(s.st!=='travel'||G.turn<s.eta) return;
  if(!G.f[s.f].alive){s.st='free';s.loc=s.dest;return;}
  const want=s.dest, d=G.r[want].o===s.f?want:capOf(s.f); s.st='act'; s.loc=d; delete s.dest; log(`${GD[id].n}抵達${RG[d].n}`+(d!==want?`（原目的地${RG[want].n}已失守，改赴首府）`:''),'gen'); }); }
// ---- 查詢 ----
const regsOf=f=>Object.keys(G.r).filter(r=>G.r[r].o===f);
const gensAt=(r,f)=>Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].loc===r&&(!f||G.g[id].f===f));
const freeAt=r=>Object.keys(G.g).filter(id=>G.g[id].st==='free'&&G.g[id].loc===r);
const rel=(a,b)=>a===b?100:(G.rel[pk(a,b)]??0);
const atWar=(a,b)=>a!==b&&!!G.war[pk(a,b)]&&!(G.truce[pk(a,b)]>G.turn);
const allied=(a,b)=>a===b||(!!(G.ally&&G.ally[pk(a,b)])&&!atWar(a,b));
function capOf(f){ let c=G.cap[f]; if(f==='jp'&&c==='penghu'&&G.r.taipei.o==='jp'){G.cap.jp='taipei';return 'taipei';} if(c&&G.r[c].o===f) return c; const rs=regsOf(f); if(!rs.length) return null; rs.sort((a,b)=>G.r[b].t-G.r[a].t); G.cap[f]=rs[0]; return rs[0]; }
function totalTroops(f){ return regsOf(f).reduce((s,r)=>s+G.r[r].t,0); }
function stat(id,k){ let v=GD[id][k]; ((G&&G.g[id]&&G.g[id].it)||[]).forEach(i=>v+=(ITEMS[i][k]||0)); return Math.min(120,v); }
function bestStat(ids,k){ return ids.reduce((m,id)=>Math.max(m,stat(id,k)),0); }
function log(s,cls){ G.log.push({t:G.turn,s,c:cls||''}); if(G.log.length>400) G.log.shift(); }
function neighbors(r,f){ // 可出兵目標（日軍沿海可海運）
  const s=new Set(ADJ[r]);
  if(f==='jp'&&RG[r].coast) Object.keys(RG).forEach(x=>{if(RG[x].coast&&x!==r&&Math.hypot(RG[x].x-RG[r].x,RG[x].y-RG[r].y)<=260)s.add(x)});
  return [...s];
}
const isSea=(a,b)=>!ADJ[a].includes(b)||!!SEA[a+'|'+b];

// ---- 本局事蹟 ----
function rec(id,txt){ /* 本局事蹟不記入人物誌 */ }
// ---- 忠誠 ----
function gLoy(id){ const s=G.g[id]; if(s.loy==null) s.loy=GD[id].ly; return s.loy; }
function addLoy(id,d){ const s=G.g[id]; s.loy=clamp(gLoy(id)+d,0,100); }
function loyF(f,d){ Object.keys(G.g).forEach(id=>{if(G.g[id].st==='act'&&G.g[id].f===f)addLoy(id,d);}); }
const canServe=(id,f)=>{ const o=GD[id].f; if(o==='jp') return f==='jp'; if(f==='jp') return GD[id].ly<75;
  if(o==='abo') return f==='abo'; if(f==='abo') return false; return true; };
function reward(id){ const s=G.g[id],f=s.f,cost=60; if(s.st!=='act') return {ok:false,m:'不在職'};
  if(s.rw===G.turn) return {ok:false,m:'本回合已賞賜過'}; if(G.f[f].gold<cost) return {ok:false,m:'銀兩不足'};
  G.f[f].gold-=cost; s.rw=G.turn; const v=Math.round(8+GD[id].ly/12); addLoy(id,v); return {ok:true,m:`賞賜${GD[id].n}，忠誠+${v}（${s.loy}）`}; }
function defectCheck(){ // 回合開始：忠誠過低者出奔或改投
  const out=[];
  Object.keys(G.g).forEach(id=>{ const s=G.g[id],g=GD[id]; if(s.st!=='act'||!s.loc) return; const L=gLoy(id); if(L>=40) return;
    if(Math.random()>=(45-L)/80) return;
    const from=s.f,loc=s.loc;
    if(GD[id].f==='jp'){
      if(L<25){ rec(id,'忠誠低落，辭職返回日本'); dropItems(id,'jp'); s.st='gone'; s.why='忠誠低落，辭職返回日本'; out.push({id,from,to:null,r:null,m:`${g.n}心灰意冷，辭職返回日本`}); return; }
      const c=capOf('jp'); if(c){s.loc=c;} s.loy=Math.max(L,45); out.push({id,from,to:null,r:null,m:`${g.n}與上級不和，被調回${c?RG[c].n:'總督府'}閒置`}); return; }
    const near=[...new Set(ADJ[loc].map(n=>G.r[n].o))].filter(f=>f!==from&&G.f[f].alive&&canServe(id,f));
    near.sort((a,b)=>(rel(from,b)<0?1:0)-(rel(from,a)<0?1:0)||regsOf(b).length-regsOf(a).length);
    const to=near[0];
    if(!to){ s.st='free';s.cap=null;s.quit=from; out.push({id,from,to:null,r:null,m:`${g.n}對${FACT[from].n}心灰意冷，出奔在野`}); return; }
    const best=gensAt(loc,from).sort((a,b)=>stat(b,'L')-stat(a,'L'))[0];
    let took=null;
    if(best===id&&capOf(from)!==loc&&L<25&&Math.random()<0.4){ took=loc; }
    rec(id,`對${FACT[from].n}失去信心，改投${FACT[to].n}`+(took?`，${RG[took].n}隨之易手`:'')); s.f=to; s.loy=45+Math.round(Math.random()*15);
    if(took){ H.give(loc,to,G.r[loc].t); s.st='act'; s.loc=loc; }
    else { const c=ADJ[loc].find(n=>G.r[n].o===to)||capOf(to); s.loc=c; }
    out.push({id,from,to,r:took,m:`${g.n}離開${FACT[from].n}，改投${FACT[to].n}`+(took?`，${RG[took].n}隨之易手`:'')});
  });
  out.forEach(o=>log('【倒戈】'+o.m,'big'));
  return out;
}
// ---- 戰力 ----
function fmod(f,ter,isDef,ids){
  let m={jp:1.6,rep:0.9,mil:1.0,abo:1.0,gen:0.7}[f];
  if(f==='jp'&&ter==='mtn') m*=G.flags.riban?0.85:G.flags.aiyong?0.65:0.5;
  if(f==='jp'&&ter==='hill') m*=0.9;
  if(f==='jp'&&ter==='mtn'&&ids&&ids.some(id=>GD[id].sk==='理蕃')) m*=1.2;
  if(f==='rep'&&ids&&ids.some(id=>GD[id].sk==='黑旗')) m+=0.25;
  if(f==='mil'&&(ter==='hill'||ter==='mtn')) m*=1.25;
  if(f==='abo'){ if(ter==='mtn') m*=isDef?1.8:1.3; else if(ter==='hill') m*=1.3; else m*=0.85; m*=1+(G.f.abo.arms||0)/500; }
  if(ids&&ids.some(id=>GD[id].sk==='義首')) m*=1.1;
  return m;
}
function leadF(ids){ if(!ids.length) return 0.8; const L=bestStat(ids,'L'),W=ids.reduce((s,id)=>s+stat(id,'W'),0)/ids.length; return 0.6+(L*0.6+W*0.4)/100*0.8; }
function power(f,troops,ids,ter,isDef,defv){ return troops*fmod(f,ter,isDef,ids)*leadF(ids)*(isDef?(1+defv/100*0.8*(f==='rep'?1.3:1)):1); }
function defForce(r){ const R=G.r[r]; return {f:R.o,troops:R.t,gens:gensAt(r,R.o)}; }
function estRatio(f,troops,ids,to,naval,aux,daux){ const d=defForce(to),ter=RG[to].ter; let a=power(f,troops,ids,ter,false,0)*(naval?0.85:1);
  (aux||[]).forEach(x=>a+=power(x.f,x.troops,x.gens,ter,false,0));
  let dp=power(d.f,d.troops,d.gens,ter,true,G.r[to].def); (daux||[]).forEach(x=>dp+=power(x.f,x.troops,x.gens,ter,true,G.r[to].def*0.5));
  return dp<=0?99:a/dp; }
// 盟軍助陣：mainF 的盟友中，與 to 相鄰且願意對 enemyF 作戰者
function auxOffers(mainF,enemyF,to,noPlayer){ const out=[];
  FKEYS.forEach(a=>{ if(a===mainF||a===enemyF||!G.f[a].alive||!allied(mainF,a)) return; if(noPlayer&&a===G.player) return;
    if(allied(a,enemyF)||!(atWar(a,enemyF)||rel(a,enemyF)<-20)) return; if(G.truce[pk(a,enemyF)]>G.turn) return;
    const rs=ADJ[to].filter(n=>G.r[n].o===a&&!G.r[n].ma&&G.r[n].t>=800).sort((x,y)=>G.r[y].t-G.r[x].t); if(!rs.length) return;
    const r=rs[0],gs=gensAt(r,a).sort((x,y)=>stat(y,'L')-stat(x,'L'));
    out.push({f:a,from:r,troops:Math.round(Math.min(G.r[r].t*0.4,3000)),gens:gs.length>1?[gs[0]]:gs.slice(0,1)}); });
  return out; }
function commitAux(x){ G.r[x.from].t-=x.troops; G.r[x.from].ma=1; x.gens.forEach(id=>{G.g[id].st='march';G.g[id].loc=null;}); return x; }

// ---- 軍事 ----
function makeArmy(f,from,to,troops,ids){
  const R=G.r[from]; troops=Math.min(troops,R.t); R.t-=troops; R.ma=1;
  ids.forEach(id=>{G.g[id].loc=null;G.g[id].st='march';});
  return {f,from,to,troops:Math.round(troops),gens:ids.slice(),naval:from?isSea(from,to):true};
}
function genFate(ids,lost,winnerF,r){
  const o={};ids.forEach(id=>{const x=Math.random()*(G.g[id].f==='mil'?2:1); o[id]= lost?(x<0.12?'dead':x<0.3?'cap':'ok'):(x<0.03?'dead':'ok');});return o;
}
function autoBattle(army,bonus){
  const d=defForce(army.to);
  if(d.troops<=0&&!d.gens.length) return {win:true,atkLeft:army.troops,defLeft:0,aF:genFate(army.gens,false),dF:{},auto:1};
  const ter=RG[army.to].ter;
  const aux=army.aux||[],daux=army.daux||[];
  let a=power(army.f,army.troops,army.gens,ter,false,0)*(army.naval?0.85:1)*(bonus||1);
  aux.forEach(x=>a+=power(x.f,x.troops,x.gens,ter,false,0)); a*=rnd(0.85,1.15);
  let dp=power(d.f,d.troops,d.gens,ter,true,G.r[army.to].def); daux.forEach(x=>dp+=power(x.f,x.troops,x.gens,ter,true,G.r[army.to].def*0.5)); dp*=rnd(0.85,1.15);
  const r=a/(a+dp), win=r>0.5;
  const lA=t=>Math.max(0,Math.round((t-t*(1-r)*0.55)*(win?1:0.8))), lD=t=>Math.max(0,Math.round((t-t*r*0.55)*(win?0.7:1)));
  const aF=genFate(army.gens,!win),dF=genFate(d.gens,win);
  aux.forEach(x=>Object.assign(aF,genFate(x.gens,!win))); daux.forEach(x=>Object.assign(dF,genFate(x.gens,win)));
  return {win,atkLeft:lA(army.troops),defLeft:lD(d.troops),auxLeft:aux.map(x=>lA(x.troops)),dauxLeft:daux.map(x=>lD(x.troops)),aF,dF,auto:1,ratio:r};
}
const FATE_T={dead:'陣亡',cap:'被俘'};
function applyFates(F,victor,r){
  const out=[];
  Object.entries(F).forEach(([id,fa])=>{
    if(fa==='dead'||fa==='cap'){ const got=dropItems(id,victor); if(got.length) out.push(`${FACT[victor].n}繳獲${got.map(k=>'「'+ITEMS[k].n+'」').join('')}`); }
    if(fa==='dead'){G.g[id].st='dead';G.g[id].why=`${fmtDate(tStart(G.turn))}在${RG[r].n}陣亡`;out.push(GD[id].n+'陣亡');rec(id,`在${RG[r].n}之役中陣亡`);}
    else if(fa==='cap'){G.g[id].st='free';G.g[id].loc=r;G.g[id].cap=victor;G.g[id].capT=G.turn;out.push(GD[id].n+'被俘');rec(id,`在${RG[r].n}之役中被${FACT[victor].n}俘虜`);}
  });return out;
}
function retreatTo(f,r){ const c=ADJ[r].filter(n=>G.r[n].o===f); if(!c.length) return null; c.sort((a,b)=>G.r[b].t-G.r[a].t); return c[0]; }
function applyBattle(army,res){
  const to=army.to,T=G.r[to],df=T.o,dg=gensAt(to,df),msgs=[];
  msgs.push(...applyFates(res.aF||{},df,to));
  msgs.push(...applyFates(res.dF||{},army.f,to));
  const aliveA=army.gens.filter(id=>G.g[id].st==='march');
  const sendHome=(list,left)=>(list||[]).forEach((x,i)=>{ const h=G.r[x.from].o===x.f?x.from:capOf(x.f); const n=(left&&left[i])||0;
    if(h){G.r[h].t+=n;} x.gens.forEach(id=>{ if(G.g[id].st==='march'){ if(h){G.g[id].st='act';G.g[id].loc=h;} else {G.g[id].st='free';G.g[id].loc=x.from;G.g[id].cap=null;} } });
    H.rel(x.f,list===army.aux?army.f:df,6);
    const foe=list===army.aux?df:army.f; if(!G.war[pk(x.f,foe)]){G.war[pk(x.f,foe)]=1;log(`${FACT[x.f].n}加入戰局，與${FACT[foe].n}開戰。`,'war');} });
  if(G.ally[pk(army.f,df)]){ delete G.ally[pk(army.f,df)]; H.rel(army.f,df,-40); log(`${FACT[army.f].n}背盟攻擊${FACT[df].n}，同盟破裂！`,'big'); }
  sendHome(army.aux,res.auxLeft); sendHome(army.daux,res.dauxLeft);
  if((army.aux||[]).length) msgs.push('盟軍'+army.aux.map(x=>FACT[x.f].n).join('、')+'助攻');
  if((army.daux||[]).length) msgs.push('援軍'+army.daux.map(x=>FACT[x.f].n).join('、')+'協防');
  const sz=n=>n>=10000?'大':n>=3000?'':'小';
  aliveA.forEach(id=>rec(id,`率軍進攻${RG[to].n}（${FACT[df].n}守軍約${G.r[to].t.toLocaleString()}）${res.win?'，攻克該地':'，失利撤退'}`));
  dg.filter(id=>G.g[id].st==='act'&&G.g[id].loc===to).forEach(id=>rec(id,`守衛${RG[to].n}，迎擊${FACT[army.f].n}${army.troops.toLocaleString()}兵${res.win?'，城池失守':'，成功擊退'}`));
  (army.aux||[]).forEach(x=>x.gens.forEach(id=>{if(G.g[id].st==='march')rec(id,`率盟軍助攻${RG[to].n}${res.win?'，告捷':'，未果'}`);}));
  aliveA.forEach(id=>addLoy(id,res.win?4:-6)); dg.filter(id=>G.g[id].st==='act').forEach(id=>addLoy(id,res.win?-6:3));
  if(res.win&&df!==army.f) loyF(df,-2);
  if(df!==army.f){ G.rel[pk(army.f,df)]=Math.max(-100,rel(army.f,df)-15); if(!G.war[pk(army.f,df)]){G.war[pk(army.f,df)]=1;log(`${FACT[army.f].n}與${FACT[df].n}開戰。`,'war');} }
  if(res.burned){ T.dev=clamp(T.dev-2*res.burned,1,100); T.loy=clamp(T.loy-3*res.burned,0,100); msgs.push(`${res.burned}處村庄焚毀`); }
  if(res.win){
    const back=retreatTo(df,to), surv=dg.filter(id=>G.g[id].st==='act'&&G.g[id].loc===to);
    if(back){ G.r[back].t+=Math.round(res.defLeft*0.8); surv.forEach(id=>G.g[id].loc=back); }
    else surv.forEach(id=>{G.g[id].st='free';G.g[id].cap=null;});
    T.o=army.f;T.t=res.atkLeft;T.ia=1;T.ma=1;T.loy=(army.f==='mil'||army.f==='abo')?55:25;T.def=Math.max(0,T.def-10);
    aliveA.forEach(id=>{G.g[id].st='act';G.g[id].loc=to;});
    log(`${FACT[army.f].n}攻下${RG[to].n}`+(msgs.length?'（'+msgs.join('、')+'）':''),'war');
    checkElim(df);
  } else {
    T.t=res.defLeft;
    let home=army.from&&G.r[army.from].o===army.f?army.from:(retreatTo(army.f,to)||capOf(army.f));
    if(home){ G.r[home].t+=res.atkLeft; aliveA.forEach(id=>{G.g[id].st='act';G.g[id].loc=home;}); }
    else aliveA.forEach(id=>{G.g[id].st='free';G.g[id].loc=to;G.g[id].cap=null;});
    log(`${FACT[army.f].n}進攻${RG[to].n}失利`+(msgs.length?'（'+msgs.join('、')+'）':''),'war');
  }
  return msgs;
}
function checkElim(f){
  if(regsOf(f).length) return;
  if(!G.f[f].alive) return;
  G.f[f].alive=false;
  Object.keys(G.g).forEach(id=>{if(G.g[id].f===f&&(G.g[id].st==='act'||G.g[id].st==='travel')){if(G.g[id].st==='travel')G.g[id].loc=G.g[id].dest;G.g[id].st='free';G.g[id].cap=null;}});
  log(`${FACT[f].n}失去所有據點。`,'big');
}
function uprise(home,troops,ids,quiet){
  ids=ids||[];
  let cand=[home,...ADJ[home]].filter(r=>G.r[r].o!=='abo'||r===home);
  const mine=cand.find(r=>G.r[r].o==='mil');
  ids.forEach(id=>{G.g[id].st='march';G.g[id].loc=null;});
  if(mine){ G.r[mine].t+=troops; ids.forEach(id=>{G.g[id].st='act';G.g[id].loc=mine;}); G.f.mil.alive=true; return mine; }
  cand.sort((a,b)=>G.r[a].t-G.r[b].t);
  const tgt=cand[0], army={f:'mil',from:null,to:tgt,troops,gens:ids,naval:false};
  const res=autoBattle(army,1.5);
  if(!res.win){ // 起事失敗，首領潛伏
    Object.keys(res.aF).forEach(id=>{if(res.aF[id]==='ok')res.aF[id]='hide';});
    const out=applyFates(res.aF,G.r[tgt].o,tgt);
    ids.forEach(id=>{if(G.g[id].st==='march'){G.g[id].st='free';G.g[id].loc=tgt;G.g[id].cap=null;}});
    G.r[tgt].t=res.defLeft; G.r[tgt].loy=Math.max(0,G.r[tgt].loy-10);
    if(!quiet) log(`${RG[tgt].n}起事遭到鎮壓`+(out.length?'（'+out.join('、')+'）':''),'war');
    return null;
  }
  G.f.mil.alive=true; applyBattle(army,res); G.r[tgt].loy=65;
  if(!quiet) log(`義軍在${RG[tgt].n}起事成功！`,'big');
  return tgt;
}

// ---- 事件 API ----
const H={
  own:r=>G.r[r].o, R:r=>Object.assign({},RG[r],G.r[r]),
  alive:id=>['act','free'].includes(G.g[id].st), genF:id=>G.g[id].st==='act'?G.g[id].f:null,
  locOf:id=>G.g[id].st==='act'?G.g[id].loc:null, F:f=>G.f[f].alive, count:f=>regsOf(f).length,
  adjOwn:(f,r)=>ADJ[r].some(n=>G.r[n].o===f), troopsAt:r=>G.r[r].t,
  add:(r,n)=>{G.r[r].t=Math.max(0,Math.round(G.r[r].t+n))}, mul:(r,m)=>{G.r[r].t=Math.round(G.r[r].t*m)},
  shift:(a,b,n)=>{if(G.r[a].o===G.r[b].o){n=Math.min(n,G.r[a].t);G.r[a].t-=n;G.r[b].t+=n;}},
  def:(r,d)=>{G.r[r].def=clamp(G.r[r].def+d,0,100)}, dev:(r,d)=>{G.r[r].dev=clamp(G.r[r].dev+d,1,100)},
  loyal:(r,d)=>{G.r[r].loy=clamp(G.r[r].loy+d,0,100)},
  gold:(f,n)=>{G.f[f].gold=Math.max(0,Math.round(G.f[f].gold+n))}, food:(f,n)=>{G.f[f].food=Math.max(0,Math.round(G.f[f].food+n))},
  eachF:(f,fn)=>regsOf(f).forEach(fn),
  gone:(id,why)=>{if(['act','free','wait','travel'].includes(G.g[id].st)){dropItems(id,G.g[id].f);G.g[id].st='gone';G.g[id].why=why;log(`${GD[id].n}：${why}`,'gen');}},
  setCap:(f,r)=>{if(G.r[r].o===f)G.cap[f]=r}, addCap:(f,n)=>{const c=capOf(f);if(c)G.r[c].t+=n},
  setLoc:(id,r)=>{if(G.r[r].o===G.g[id].f&&G.g[id].st==='act')G.g[id].loc=r},
  landing:(f,r,troops,ids)=>{
    if(f==='jp'&&!G.f.jp.alive&&!G.flags.jpRevive) return;
    ids.forEach(id=>{G.g[id].st='act';G.g[id].loc=null;});
    if(G.r[r].o===f){G.r[r].t+=troops;ids.forEach(id=>G.g[id].loc=r);return;}
    const army={f,from:null,to:r,troops,gens:ids,naval:false};ids.forEach(id=>G.g[id].st='march');
    const res=autoBattle(army,1.3);
    if(!res.win){const c=capOf(f);res.aF={};ids.forEach(id=>res.aF[id]='ok');G.r[r].t=res.defLeft;if(c){G.r[c].t+=res.atkLeft;ids.forEach(id=>{G.g[id].st='act';G.g[id].loc=c;});}log(`${FACT[f].n}在${RG[r].n}登陸受阻，退回${c?RG[c].n:'海上'}`,'war');return;}
    applyBattle(army,res);
  },
  give:(r,f,troops,fromR)=>{
    const old=G.r[r].o; if(old===f) return;
    gensAt(r,old).forEach(id=>{const b=retreatTo(old,r);if(b)G.g[id].loc=b;else{G.g[id].st='free';G.g[id].cap=null;}});
    if(fromR&&G.r[fromR].o===f){troops=Math.min(troops,Math.max(0,G.r[fromR].t-300));G.r[fromR].t-=troops;}
    G.r[r].o=f;G.r[r].t=Math.round(troops);G.r[r].loy=40;G.r[r].ia=1;G.r[r].ma=1; checkElim(old);
  },
  rel:(a,b,d)=>{G.rel[pk(a,b)]=clamp(rel(a,b)+d,-100,100)},
  war:(a,b,on)=>{if(on)G.war[pk(a,b)]=1;else delete G.war[pk(a,b)]},
  truce:(a,b,n)=>{G.truce[pk(a,b)]=G.turn+n},
  flag:(k,v)=>{G.flags[k]=v}, loyF:(f,d)=>loyF(f,d), log:s=>log(s,'ev'), rnd:Math.random
};

function income(f){ let g=0;regsOf(f).forEach(r=>{const R=G.r[r],k=0.5+R.loy/200;g+=(8+R.pop*R.dev/100*1.4*k)*(f==='gen'?1.3:1)*(G.turn>=22?1.5:1);}); if(f==='jp')g+=G.turn<22?150:100; return {g:Math.round(g)}; }
// ---- 回合開始 ----
function beginTurn(){
  migrate();
  if(!G.ally) G.ally={'mil|rep':1};
  const t0=tStart(G.turn),t1=tStart(G.turn+1);
  Object.values(G.r).forEach(R=>{R.ia=0;R.ma=0;R.ra=0;});
  arrivals(); FKEYS.forEach(f=>{if(f!==G.player&&G.f[f].alive)aiItems(f);});
  if(G.flags.jpReturnAt&&!G.flags.jpReturned&&G.turn>=G.flags.jpReturnAt){ G.lastCounter=jpCounter(); }
  // 人物登場（起事者優先）
  const ap=GENS.filter(g=>G.g[g.id].st==='wait'&&!g.ev&&g.ap&&g.ap<t1).sort((a,b)=>(b.up||0)-(a.up||0));
  ap.forEach(g=>{
    if(g.lv&&g.lv<t0&&!(g.f==='jp'&&!g.die)){G.g[g.id].st='gone';return;}
    const f=g.f;
    if(f==='mil'&&g.up>0){ const r=uprise(g.home,g.up,[g.id],true); rec(g.id,`在${RG[g.home].n}一帶起事`+(r?`，占領${RG[r].n}`:'，遭到鎮壓')); log(`【登場】${g.n}在${RG[g.home].n}一帶起事`+(r?'，占領'+RG[r].n:'，遭到鎮壓'),'gen'); return; }
    let loc=G.r[g.home].o===f?g.home:capOf(f);
    if(loc&&G.f[f].alive){rec(g.id,`加入${FACT[f].n}，赴任${RG[loc].n}`);G.g[g.id].st='act';G.g[g.id].loc=loc;log(`【登場】${g.n}加入${FACT[f].n}（${RG[loc].n}）`,'gen');}
    else if(f==='mil'){ const r=uprise(g.home,300,[g.id],true); log(`【登場】${g.n}在${RG[g.home].n}一帶活動`+(r?'，占領'+RG[r].n:''),'gen'); }
    else {G.g[g.id].st='free';G.g[g.id].loc=g.home;G.g[g.id].cap=null;}
  });
  // 人物退場
  GENS.forEach(g=>{ const s=G.g[g.id]; if(!g.lv||g.lv>=t1) return; if(g.f==='jp'&&!g.die) return; // 日方人物留任台灣
    if(s.st==='wait'&&(g.ev||g.ap)){s.st='gone';s.why=g.lr;return;}
    if(!['act','free','travel'].includes(s.st)) return;
    if(g.lc==='weak'&&regsOf(g.f).length>2) return;
    dropItems(g.id,s.f); s.st='gone';s.why=g.lr;log(`【退場】${g.n}：${g.lr}`,'gen'); });
  // 在野人物
  Object.keys(G.g).forEach(id=>{ const s=G.g[id]; if(s.st!=='free') return;
    const back=(s.cap&&G.turn-s.capT>=3)||(!s.cap&&s.quit!==s.f&&Math.random()<0.2);
    if(back&&G.f[s.f].alive){const c=capOf(s.f);if(c){s.st='act';s.loc=c;s.cap=null;s.loy=Math.max(gLoy(id),55);log(`${GD[id].n}回到${FACT[s.f].n}（${RG[c].n}）`,'gen');}}
  });
  // 收入與糧耗
  FKEYS.forEach(f=>{ if(!G.f[f].alive) return; let g=0,fd=0,tr=0;
    regsOf(f).forEach(r=>{const R=G.r[r],ter=RG[r].ter,k=0.5+R.loy/200;
      g+=(8+R.pop*R.dev/100*1.4*k)*(f==='gen'?1.3:1)*(G.turn>=22?1.5:1); fd+=R.pop*0.12*({plain:1.3,city:0.8,hill:1,mtn:0.7,coast:0.9}[ter])*k; tr+=R.t;});
    if(f==='jp'){g+=G.turn<22?150:100;fd+=70;}
    const up=tr/1000*(f==='abo'?0.8:1.6);
    G.f[f].gold+=Math.round(g); G.f[f].food+=Math.round(fd-up);
    if(G.f[f].food<0){G.f[f].food=0;regsOf(f).forEach(r=>G.r[r].t=Math.round(G.r[r].t*0.9));log(`${FACT[f].n}糧草不足，各地士兵逃散。`,'bad');}
  });
  if(G.f.abo) G.f.abo.arms=Math.max(0,(G.f.abo.arms||0)-2);
  // 忠誠變動
  FKEYS.forEach(f=>{ if(!G.f[f].alive) return; const poor=G.f[f].gold<30, few=regsOf(f).length<=1&&f!=='gen';
    Object.keys(G.g).forEach(id=>{ const s=G.g[id]; if(s.st!=='act'||s.f!==f) return; const b=GD[id].ly;
      if(poor) addLoy(id,-3); else if(gLoy(id)<b&&Math.random()<0.5) addLoy(id,1);
      if(few&&b<85) addLoy(id,-2); });
    if(f!==G.player&&G.f[f].gold>200) Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===f&&gLoy(id)<45).slice(0,2).forEach(id=>reward(id));
  });
  G.defects=defectCheck();
  // 民心變動、民變
  Object.keys(G.r).forEach(r=>{ const R=G.r[r],tgt=R.o==='jp'?(G.flags.hoko?60:45):70;
    R.loy=clamp(R.loy+Math.sign(tgt-R.loy),0,100);
    if(R.o==='jp'&&!RG[r].fr&&R.loy<20&&t0>D(1895,11,1)&&Math.random()<0.06){ const x=uprise(r,400+R.pop*6,[],true); log(x?`${RG[r].n}民變，義軍占領${RG[x].n}`:`${RG[r].n}發生民變，遭到鎮壓`,'war'); }
  });
  // 陣營被動
  regsOf('abo').forEach(r=>{const R=G.r[r];if(RG[r].fr&&R.t<R.pop*160)R.t=Math.min(R.pop*160,R.t+Math.round(R.pop*15));});
  regsOf('gen').forEach(r=>{G.r[r].loy=clamp(G.r[r].loy+2,0,100);});
  // 存續判定
  if(G.turn===22&&G.r.tainan.o==='rep') G.flags.repSurvive=1;
  // 事件佇列
  const q=[];
  EVENTS.forEach(e=>{ if(G.fired[e.id]) return; if(e.dt<t1&&(e.dt>=t0||(e.late&&e.late>=t0)||G.turn===0)) q.push({id:e.id}); else if(e.dt<t0&&!e.late) G.fired[e.id]='skip'; });
  if(G.turn>0&&Math.random()<0.3){ const re=pickRandom(); if(re) q.push(re); }
  return q;
}
function pickRandom(){
  let tot=RANDOM_EVENTS.reduce((s,e)=>s+e.w,0),x=Math.random()*tot,e=RANDOM_EVENTS[0];
  for(const ev of RANDOM_EVENTS){x-=ev.w;if(x<=0){e=ev;break;}}
  const pool=Object.keys(G.r).filter(r=>{const R=G.r[r],g=RG[r];
    switch(e.pick){case 'troops':return R.t>500;case 'city':return g.ter==='city';case 'frontier':return g.fr&&R.o==='abo';
    case 'frontierAdj':return !g.fr&&ADJ[r].some(n=>RG[n].fr);case 'han':return !g.fr;case 'coast':return g.coast;default:return true;}});
  if(!pool.length) return null;
  // 偏向玩家相關地區
  const mine=pool.filter(r=>G.r[r].o===G.player);
  const arr=(mine.length&&Math.random()<0.6)?mine:pool, r=arr[Math.floor(Math.random()*arr.length)];
  return {rand:RANDOM_EVENTS.indexOf(e),r};
}
function eventReady(it){
  if(it.rand!=null) return true;
  const e=EVD[it.id]; if(G.fired[it.id]) return false;
  if(e.cond&&!e.cond(H)){ const lim=e.late||e.dt; if(lim<tStart(G.turn+1)) G.fired[it.id]='skip'; return false; }
  return true;
}
function resolveEvent(it,opt){
  if(it.rand!=null){ RANDOM_EVENTS[it.rand].fx(H,it.r); log(`${RANDOM_EVENTS[it.rand].t}：${RG[it.r].n}`,'ev'); return; }
  const e=EVD[it.id]; G.fired[it.id]=1;
  if(e.fx) e.fx(H);
  let chosen=null;
  if(e.o&&G.f[e.who].alive){ let i=opt; if(e.who!==G.player||i==null) i=e.o.findIndex(o=>o.h); chosen=e.o[i]; chosen.fx(H); }
  G.hist.push({id:e.id,t:G.turn,c:chosen?chosen.t:null});
  log(`【事件】${e.t}`+(chosen?`：${FACT[e.who].n}選擇「${chosen.t}」`:''),'ev');
  return chosen;
}

// ---- 原住民：狩獵與交易 ----
function barterPartners(r){ return ADJ[r].filter(n=>G.r[n].o!=='abo'&&!SEA[r+'|'+n]); }
function barterMult(o){ // 對象條件
  let m; if(atWar('abo',o)) m=0.4; else m=1+rel('abo',o)/200;
  if(o==='jp'&&G.flags.aiyong) m*=rel('abo','jp')>=30?1:0.5; // 隘勇線封鎖；關係好則可經交換所交易
  return Math.max(0.2,m); }
function barterPreview(r){ const ids=gensAt(r,'abo'),sk=ids.some(id=>GD[id].sk==='斡旋')?1.3:1, I=bestStat(ids,'I')||40;
  let g=0,fd=0,arms=0; const parts=barterPartners(r).map(n=>{const o=G.r[n].o,v=(24+G.r[n].dev*0.7+G.r[n].pop*0.3)*barterMult(o)*sk*(0.8+I/200);
    g+=v;fd+=v*0.5;arms+=(atWar('abo',o)?2:4)*(o==='mil'||o==='gen'?1.5:1);return {n,o,v:Math.round(v)};});
  return {g:Math.round(g),fd:Math.round(fd),arms:Math.round(arms),parts}; }
function huntPreview(r){ const R=G.r[r],tm={mtn:1.3,hill:1}[RG[r].ter]||0.8; return {fd:Math.round(R.pop*4*tm),g:Math.round(R.pop*1.2)}; }
// ---- 內政指令 ----
const CMDS={
  dev:{n:'開墾',cost:60,d:'提升開發（收入）'},
  rec:{n:'募兵',cost:50,d:'依人口與民心徵募士兵'},
  pac:{n:'安撫',cost:40,d:'提升民心'},
  fort:{n:'築城',cost:70,d:'提升城防'},
  trade:{n:'經商',cost:0,d:'士紳專屬：以商路獲利'},
  reinf:{n:'本國增援',cost:150,d:'日軍專屬：從本國調來2000兵（限沿海或首府）'},
  hunt:{n:'狩獵',cost:0,d:'原住民專屬：入山狩獵，取得糧食與獸皮'},
  barter:{n:'交易',cost:0,d:'原住民專屬：以獸皮、鹿茸、藤、苧麻與周邊交換鹽、鐵器、火藥'}
};
function cmdCost(f,k){ let c=CMDS[k].cost; if(f==='gen'&&k!=='rec')c=Math.round(c*0.7); if(f==='abo'&&k==='rec')c=0; return c; }
function cmdAvail(r,k){ const R=G.r[r],f=R.o;
  if(R.ia) return '本回合已下達內政';
  if(k==='trade'&&f!=='gen') return '僅士紳可用';
  if((k==='hunt'||k==='barter')&&f!=='abo') return '僅原住民可用';
  if(k==='barter'&&!barterPartners(r).length) return '周邊沒有交易對象';
  if(k==='reinf'&&(f!=='jp'||!(RG[r].coast||r===capOf('jp')))) return '僅日軍沿海地區';
  if(k==='dev'&&f==='abo'&&R.dev>=40) return '部落開發已達上限';
  if(G.f[f].gold<cmdCost(f,k)) return '銀兩不足';
  return '';
}
function doCmd(r,k){
  const R=G.r[r],f=R.o,ids=gensAt(r,f),why=cmdAvail(r,k); if(why) return why;
  G.f[f].gold-=cmdCost(f,k); R.ia=1; let m='';
  const I=bestStat(ids,'I')||30,Fm=bestStat(ids,'F')||30,L=bestStat(ids,'L')||30;
  const bonus=ids.some(id=>GD[id].sk==='內政')?1.5:1;
  if(k==='dev'){const v=Math.round((3+I/25)*bonus);R.dev=clamp(R.dev+v,1,f==='abo'?40:100);m=`開發+${v}`;}
  if(k==='rec'){let v=Math.round(R.pop*10*(0.5+R.loy/100)*({jp:0.5,rep:1,mil:1.2,abo:1.6,gen:0.6}[f])*(0.8+L/250));
    const cost=f==='abo'?0:Math.round(v/1000*50);G.f[f].gold+=cmdCost(f,k)-cost;if(G.f[f].gold<0){v=Math.round(v*(1+G.f[f].gold/Math.max(1,cost)));G.f[f].gold=0;}
    if(f==='abo'&&G.f.abo.gold>=200){G.f.abo.gold-=150;v*=2;}
    R.t+=v;if(f!=='abo')R.loy=clamp(R.loy-4,0,100);m=`士兵+${v}`+(f==='abo'&&v>0?'':'');}
  if(k==='pac'){const v=Math.round((6+Fm/12)*(f==='gen'?1.5:1)*(ids.some(id=>GD[id].sk==='招撫'||GD[id].sk==='斡旋')?1.3:1));R.loy=clamp(R.loy+v,0,100);m=`民心+${v}`;}
  if(k==='fort'){const v=Math.round(6+L/25);R.def=clamp(R.def+v,0,100);m=`城防+${v}`;}
  if(k==='trade'){const v=Math.round((20+R.dev*R.pop/150)*(ids.some(id=>GD[id].sk==='經商')?1.4:1));G.f[f].gold+=v;m=`銀+${v}`;}
  if(k==='reinf'){R.t+=2000;m='士兵+2000';}
  if(k==='hunt'){const h=huntPreview(r),big=Math.random()<0.15?2:1,x=0.8+Math.random()*0.4;const fd=Math.round(h.fd*x*big),g=Math.round(h.g*x*big);
    G.f[f].food+=fd;G.f[f].gold+=g;R.loy=clamp(R.loy+2,0,100);m=(big>1?'大豐獵！':'')+`糧+${fd}、銀+${g}（獸皮、鹿茸）`;}
  if(k==='barter'){const b=barterPreview(r);G.f[f].gold+=b.g;G.f[f].food+=b.fd;G.f.abo.arms=clamp((G.f.abo.arms||0)+b.arms,0,100);
    b.parts.forEach(p=>{if(!atWar('abo',p.o))H.rel('abo',p.o,2);});
    m=`銀+${b.g}、糧+${b.fd}、彈藥+${b.arms}（與${[...new Set(b.parts.map(p=>FACT[p.o].n))].join('、')}交易）`;}
  return m;
}
function moveTroops(from,to,troops,ids){
  const A=G.r[from],B=G.r[to]; if(A.o!==B.o) return '只能移往己方地區'; if(A.ma) return '本回合已行軍';
  troops=Math.min(Math.round(troops),A.t); A.t-=troops;B.t+=troops;A.ma=1;B.ma=1;
  ids.forEach(id=>G.g[id].loc=to); return '';
}
function recruitGen(r,id){
  const f=G.r[r].o,g=GD[id],s=G.g[id];
  if(s.st!=='free'||s.loc!==r) return {ok:false,m:'無法登用'};
  if(!canServe(id,f)) return {ok:false,m:`${g.n}不可能為${FACT[f].n}效力`};
  if(G.r[r].ra) return {ok:false,m:'本地本回合已嘗試登用'};
  G.r[r].ra=1;
  const I=bestStat(gensAt(r,f),'I')||40, p=s.quit===f?0.15:g.f===f?0.9:clamp(0.25+I/300-g.ly/250+(rel(f,g.f)+100)/800,0.03,0.8);
  if(Math.random()<p){rec(id,`在${RG[r].n}受登用，加入${FACT[f].n}`);s.st='act';s.loc=r;s.f=f;s.cap=null;s.quit=null;s.loy=g.f===f?Math.max(gLoy(id),60):45+Math.round(Math.random()*20);log(`${g.n}加入${FACT[f].n}`,'gen');return {ok:true,m:`${g.n}願意效力！`};}
  return {ok:false,m:`${g.n}婉拒了邀請。`};
}
// ---- 外交 ----
function gift(from,to,amt){ if(G.f[from].gold<amt) return '銀兩不足'; G.f[from].gold-=amt; G.f[to].gold+=amt; H.rel(from,to,Math.round(amt/8)); return `與${FACT[to].n}關係+${Math.round(amt/8)}`; }
function askTruce(a,b){ const r=rel(a,b); const need=b==='jp'?-20:-40; if(r<need) return {ok:false,m:`${FACT[b].n}拒絕（關係不足 ${need}）`};
  if(b==='jp'&&a!=='gen'&&G.turn<22) return {ok:false,m:'日軍此時只接受無條件歸順'};
  H.truce(a,b,6); H.rel(a,b,10); return {ok:true,m:`與${FACT[b].n}停戰6回合`}; }
function askAlly(a,b){ if(atWar(a,b)) return {ok:false,m:'交戰中無法結盟'}; if(rel(a,b)<50) return {ok:false,m:'關係需達50'}; G.rel[pk(a,b)]=Math.max(rel(a,b),60); return {ok:true,m:`與${FACT[b].n}結為同盟`}; }
function makePeace(a,b){ if(rel(a,b)<20) return {ok:false,m:'關係需達20才能議和'}; H.war(a,b,false); H.rel(a,b,10); return {ok:true,m:`與${FACT[b].n}議和`}; }
function entrust(r,f){ // 士紳：請託治理
  const R=G.r[r],o=R.o,cost=R.pop*6; if(f!=='gen') return {ok:false,m:'士紳專屬'};
  if(o===f) return {ok:false,m:'已是己方'}; if(!ADJ[r].some(n=>G.r[n].o===f)) return {ok:false,m:'須與己方地區相鄰'};
  if(RG[r].fr) return {ok:false,m:'番界不可'}; if(rel(f,o)<50) return {ok:false,m:`與${FACT[o].n}關係需達50`};
  if(G.f[f].gold<cost) return {ok:false,m:`需銀${cost}`}; if(o===G.player) return {ok:false,m:'無法'};
  if(capOf(o)===r) return {ok:false,m:'對方首府不可'};
  G.f[f].gold-=cost; G.f[o].gold+=Math.round(cost/2); H.give(r,f,Math.round(R.t*0.3)); H.rel(f,o,-10); log(`${FACT[o].n}將${RG[r].n}委由士紳治理`,'big'); return {ok:true,m:`取得${RG[r].n}`};
}

// ---- 計略：離間、策反、流言 ----
const SCH={div:{n:'離間',cost:200,d:'挑撥兩個勢力：雙方關係下降；若原為同盟可能破裂，關係惡化時甚至可能開戰。'},
  turn:{n:'策反',cost:150,d:'暗中遊說一位他方人物：大幅降低其忠誠；忠誠已低者可能當場率眾來投。'},
  rumor:{n:'流言',cost:100,d:'在他方地區散布流言：當地民心大降，駐守人物忠誠下降。'}};
function schemeAgent(f){ return Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===f).sort((a,b)=>stat(b,'I')-stat(a,'I'))[0]||null; }
function schemeLeft(f){ const F=G.f[f]; if(F.scT!==G.turn){F.scT=G.turn;F.scN=0;} return 2-F.scN; }
function schemeP(f,targetI,base){ const ag=schemeAgent(f),I=ag?stat(ag,'I'):40; return clamp(base+(I-targetI)/120,0.08,0.9); }
function schemePre(f,k){ if(schemeLeft(f)<=0) return '本回合計略次數已用完（每回合2次）'; if(!schemeAgent(f)) return '沒有人物可以施行計略'; if(G.f[f].gold<SCH[k].cost) return '銀兩不足'; return ''; }
function schemeCommit(f,k){ G.f[f].gold-=SCH[k].cost; G.f[f].scN++; }
function bestIOf(f){ return Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===f).reduce((m,id)=>Math.max(m,stat(id,'I')),40); }
function schemeExpose(f,victim){ H.rel(f,victim,-12); log(`${FACT[f].n}的計謀被${FACT[victim].n}識破`,'bad'); }
function schemeDiv(f,a,b){ const w=schemePre(f,'div'); if(w) return {ok:false,m:w}; if(a===b||a===f||b===f||!G.f[a].alive||!G.f[b].alive) return {ok:false,m:'請選兩個其他勢力'};
  schemeCommit(f,'div'); const p=schemeP(f,(bestIOf(a)+bestIOf(b))/2,0.5);
  if(Math.random()>=p){ schemeExpose(f,Math.random()<0.5?a:b); return {ok:false,m:`離間失敗，計謀敗露（成功率${Math.round(p*100)}%）`}; }
  const d=Math.round(20+Math.random()*15); H.rel(a,b,-d); let extra='';
  if(G.ally[pk(a,b)]&&rel(a,b)<40){ delete G.ally[pk(a,b)]; extra+='，雙方同盟破裂'; }
  if(!atWar(a,b)&&rel(a,b)<-40&&Math.random()<0.5&&!(G.truce[pk(a,b)]>G.turn)){ G.war[pk(a,b)]=1; extra+='，雙方兵戎相見'; }
  log(`【計略】${FACT[a].n}與${FACT[b].n}之間謠言四起，關係-${d}${extra}`,'big'); return {ok:true,m:`離間成功：${FACT[a].n}與${FACT[b].n}關係-${d}${extra}`}; }
function defectTo(id,to){ const s=G.g[id],from=s.f,loc=s.loc,g=GD[id];
  const best=gensAt(loc,from).sort((a,b)=>stat(b,'L')-stat(a,'L'))[0]; let took=null;
  if(best===id&&capOf(from)!==loc&&gLoy(id)<20&&Math.random()<0.5) took=loc;
  s.f=to; s.loy=50+Math.round(Math.random()*15);
  if(took){ H.give(loc,to,G.r[loc].t); s.st='act'; s.loc=loc; }
  else { s.loc=ADJ[loc].find(n=>G.r[n].o===to)||capOf(to); s.st='act'; }
  rec(id,`受${FACT[to].n}策反，離開${FACT[from].n}`+(took?`，獻上${RG[took].n}`:'')); log(`【倒戈】${g.n}受策反，離開${FACT[from].n}投效${FACT[to].n}`+(took?`，${RG[took].n}隨之易手`:''),'big'); return took; }
function schemeTurn(f,id){ const w=schemePre(f,'turn'); if(w) return {ok:false,m:w}; const s=G.g[id];
  if(!s||s.st!=='act'||s.f===f) return {ok:false,m:'目標無效'}; if(!canServe(id,f)) return {ok:false,m:`${GD[id].n}不可能投效${FACT[f].n}`};
  schemeCommit(f,'turn'); const p=schemeP(f,stat(id,'I'),0.55-GD[id].ly/400);
  if(Math.random()>=p){ schemeExpose(f,s.f); addLoy(id,3); return {ok:false,m:`${GD[id].n}不為所動，計謀敗露（成功率${Math.round(p*100)}%）`}; }
  const d=Math.round(15+Math.random()*12); addLoy(id,-d);
  if(gLoy(id)<30&&Math.random()<0.6){ const took=defectTo(id,f); return {ok:true,m:`${GD[id].n}決定投效我方！`+(took?`並獻上${RG[took].n}`:'')}; }
  return {ok:true,m:`${GD[id].n}心生動搖，忠誠-${d}（目前${gLoy(id)}）`}; }
function schemeRumor(f,r){ const w=schemePre(f,'rumor'); if(w) return {ok:false,m:w}; const o=G.r[r].o; if(o===f) return {ok:false,m:'不能對己方地區'};
  schemeCommit(f,'rumor'); const p=schemeP(f,bestStat(gensAt(r,o),'I')||40,0.6);
  if(Math.random()>=p){ schemeExpose(f,o); return {ok:false,m:`流言未能傳開，計謀敗露（成功率${Math.round(p*100)}%）`}; }
  const d=Math.round(12+Math.random()*10); G.r[r].loy=clamp(G.r[r].loy-d,0,100); gensAt(r,o).forEach(id=>addLoy(id,-6));
  log(`【計略】${RG[r].n}流言四起，民心-${d}`,'big'); return {ok:true,m:`${RG[r].n}民心-${d}，駐守人物忠誠-6`}; }
function aiScheme(f){ if(G.f[f].gold<600||Math.random()>0.15) return;
  const foes=FKEYS.filter(x=>x!==f&&G.f[x].alive&&atWar(f,x)); if(!foes.length) return; const e=foes[Math.floor(Math.random()*foes.length)];
  const x=Math.random();
  if(x<0.4){ const t=Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===e&&canServe(id,f)).sort((a,b)=>gLoy(a)-gLoy(b))[0]; if(t) schemeTurn(f,t); }
  else if(x<0.7){ const r=regsOf(e).filter(r=>ADJ[r].some(n=>G.r[n].o===f)).sort((a,b)=>G.r[b].loy-G.r[a].loy)[0]; if(r) schemeRumor(f,r); }
  else { const al=FKEYS.find(y=>y!==e&&y!==f&&allied(e,y)); if(al) schemeDiv(f,e,al); } }
function commonEnemy(a,b){ return FKEYS.some(e=>e!==a&&e!==b&&G.f[e].alive&&atWar(a,e)&&atWar(b,e)); }
function askAllyX(a,b){ if(allied(a,b)) return {ok:false,m:'已是同盟'}; if(atWar(a,b)) return {ok:false,m:'交戰中無法結盟，請先議和'};
  const r=rel(a,b); if(r<50) return {ok:false,m:`${FACT[b].n}婉拒（關係需達50，目前${r}）`};
  if(!commonEnemy(a,b)&&r<70) return {ok:false,m:`${FACT[b].n}認為雙方沒有共同的敵人（無共同敵人時關係需達70）`};
  G.ally[pk(a,b)]=1; H.rel(a,b,10); log(`${FACT[a].n}與${FACT[b].n}結為同盟`,'big'); return {ok:true,m:`與${FACT[b].n}結為同盟`}; }
function breakAlly(a,b){ if(!G.ally[pk(a,b)]) return {ok:false,m:'並非同盟'}; delete G.ally[pk(a,b)]; H.rel(a,b,-30); log(`${FACT[a].n}解除與${FACT[b].n}的同盟`,'big'); return {ok:true,m:'已解除同盟'}; }
function askJointWar(a,b,x){ if(!allied(a,b)) return {ok:false,m:'須先結盟'}; if(x===a||x===b) return {ok:false,m:'無效'};
  if(atWar(b,x)) return {ok:false,m:`${FACT[b].n}已在與${FACT[x].n}交戰`}; if(allied(b,x)) return {ok:false,m:`${FACT[x].n}也是${FACT[b].n}的盟友`};
  if(G.truce[pk(b,x)]>G.turn) return {ok:false,m:`${FACT[b].n}與${FACT[x].n}停戰中`};
  if(rel(a,b)<60||rel(b,x)>=30) return {ok:false,m:`${FACT[b].n}不願對${FACT[x].n}開戰（需與我方關係60以上、與對方關係低於30）`};
  G.war[pk(b,x)]=1; H.rel(b,x,-20); H.rel(a,b,5); log(`${FACT[b].n}應${FACT[a].n}之請，對${FACT[x].n}宣戰`,'big'); return {ok:true,m:`${FACT[b].n}同意共同對${FACT[x].n}作戰`}; }
function aiDiplomacy(){
  FKEYS.forEach(a=>FKEYS.forEach(b=>{ if(a>=b||!G.f[a].alive||!G.f[b].alive) return;
    if(allied(a,b)&&commonEnemy(a,b)) H.rel(a,b,1);
    if(a===G.player||b===G.player||allied(a,b)||atWar(a,b)) return;
    if(G.turn%6===0&&rel(a,b)>=55&&commonEnemy(a,b)){G.ally[pk(a,b)]=1;log(`${FACT[a].n}與${FACT[b].n}結為同盟`,'big');} }));
}
// ---- 陣營特技 ----
const SKILLS={
 jp:{a:{n:'艦砲射擊',cost:200,cd:4,d:'聯合艦隊砲擊一處沿海敵區：守軍-15%、城防-20。目標須在日軍沿海地區的海路範圍內。'},
     p:{n:'近代軍制',d:'戰棋中日軍的射擊攻擊只打九折（其他勢力為七五折）。'}},
 rep:{a:{n:'發行官銀票',cost:0,cd:5,d:'仿劉永福在台南發行官銀票：立即獲得「地區數×60」銀兩，但所有地區民心-5。'},
     p:{n:'黑旗守城',d:'民主國守城時，城防的效果提高30%（戰棋與自動結算皆適用）。'}},
 mil:{a:{n:'舉旗起事',cost:150,cd:5,d:'在一處與我方相鄰、或民心低於35的敵方平地地區號召鄉勇起事，以「人口×25」兵力奇襲占領。即使失去所有據點也能使用。'},
     p:{n:'化整為零',d:'義軍人物在敗戰中被俘或陣亡的機率減半。'}},
 abo:{a:{n:'山林伏擊',cost:0,cd:4,d:'消耗彈藥10（不足時改付銀100），伏擊一處與我方部落相鄰、正在交戰的敵區：敵軍-20%，我方無損失。'},
     p:{n:'祖靈之地',d:'番界部落每回合自動補充族人（人口×15兵，上限為人口×160）。'}},
 gen:{a:{n:'斡旋停戰',cost:300,cd:6,d:'動用人脈與財力居中斡旋，迫使一個正與士紳交戰的勢力停戰6回合，雙方關係+10。'},
     p:{n:'保境安民',d:'士紳治理的地區每回合民心+2。'}}
};
function skillReady(f){ const F=G.f[f]; return (F.cd||0)<=G.turn; }
function skillTargets(f){
  if(f==='jp'){ const coasts=regsOf('jp').filter(r=>RG[r].coast);
    return Object.keys(RG).filter(r=>{const o=G.r[r].o;return o!=='jp'&&RG[r].coast&&atWar('jp',o)&&coasts.some(c=>Math.hypot(RG[c].x-RG[r].x,RG[c].y-RG[r].y)<=260||ADJ[c].includes(r));}).map(r=>({r})); }
  if(f==='rep') return [{none:1}];
  if(f==='mil') return Object.keys(RG).filter(r=>{const o=G.r[r].o;return r!=='penghu'&&o!=='mil'&&!RG[r].fr&&o!=='abo'&&(atWar('mil',o)||o==='jp')&&!allied('mil',o)&&(ADJ[r].some(n=>G.r[n].o==='mil')||G.r[r].loy<35);}).map(r=>({r}));
  if(f==='abo') return Object.keys(RG).filter(r=>{const o=G.r[r].o;return o!=='abo'&&atWar('abo',o)&&ADJ[r].some(n=>G.r[n].o==='abo');}).map(r=>({r}));
  if(f==='gen') return FKEYS.filter(x=>x!=='gen'&&G.f[x].alive&&atWar('gen',x)).map(x=>({f:x}));
  return [];
}
function useSkill(f,tg){
  const S=SKILLS[f].a,F=G.f[f];
  if(!skillReady(f)) return {ok:false,m:`冷卻中，第${F.cd+1}回合可再使用`};
  if(f!=='abo'&&F.gold<S.cost) return {ok:false,m:'銀兩不足'};
  const ok=skillTargets(f).some(t=>(t.none&&!tg)||(t.r&&t.r===tg)||(t.f&&t.f===tg)); if(!ok) return {ok:false,m:'目標無效'};
  let m='';
  if(f==='jp'){ const R=G.r[tg]; const k=Math.round(R.t*0.15); R.t-=k; R.def=Math.max(0,R.def-20); m=`艦隊砲擊${RG[tg].n}，守軍損失${k}、城防-20`; }
  if(f==='rep'){ const n=regsOf('rep').length*60; F.gold+=n; regsOf('rep').forEach(r=>G.r[r].loy=clamp(G.r[r].loy-5,0,100)); m=`發行官銀票，籌得銀${n}，各地民心-5`; }
  if(f==='mil'){ const R=G.r[tg],tr=Math.round(R.pop*25),army={f:'mil',from:null,to:tg,troops:tr,gens:[],naval:false};
    const res=autoBattle(army,1.5); if(res.win){G.f.mil.alive=true;applyBattle(army,res);G.r[tg].loy=65;m=`${RG[tg].n}鄉勇起事成功，占領該地（兵${res.atkLeft}）`;}
    else{R.t=res.defLeft;R.loy=Math.max(0,R.loy-10);m=`${RG[tg].n}起事遭到鎮壓，但守軍也損失慘重`;} }
  if(f==='abo'){ if((F.arms||0)>=10)F.arms-=10; else { if(F.gold<100) return {ok:false,m:'彈藥與銀兩皆不足'}; F.gold-=100; }
    const R=G.r[tg],k=Math.round(R.t*0.2); R.t-=k; H.rel('abo',R.o,-10); m=`山林伏擊${RG[tg].n}，敵軍損失${k}`; }
  if(f==='gen'){ H.truce('gen',tg,6); H.rel('gen',tg,10); m=`斡旋成功，${FACT[tg].n}同意停戰6回合`; }
  if(f!=='abo') F.gold-=S.cost; F.cd=G.turn+S.cd;
  log(`【特技】${FACT[f].n}「${S.n}」：${m}`,'big');
  return {ok:true,m};
}
function aiSkill(f){
  if(!skillReady(f)||!G.f[f].alive&&f!=='mil') return; const F=G.f[f],T=skillTargets(f); if(!T.length) return;
  if(f==='jp'&&F.gold>400){ T.sort((a,b)=>G.r[b.r].t-G.r[a.r].t); useSkill(f,T[0].r); }
  if(f==='rep'&&F.gold<150) useSkill(f);
  if(f==='mil'&&F.gold>=150){ const c=T.filter(t=>G.r[t.r].t<G.r[t.r].pop*25*0.9).sort((a,b)=>G.r[a.r].t-G.r[b.r].t); if(c.length) useSkill(f,c[0].r); }
  if(f==='abo'){ T.sort((a,b)=>G.r[b.r].t-G.r[a.r].t); useSkill(f,T[0].r); }
  if(f==='gen'&&F.gold>=500) useSkill(f,T[0].f);
}
// ---- AI ----
function aiTurn(f){
  if(f==='mil'&&!G.f[f].alive&&Math.random()<0.15) aiSkill(f);
  if(!G.f[f].alive) return;
  aiSkill(f);
  const F=G.f[f], th={jp:1.15,rep:1.45,mil:1.3,abo:1.6,gen:2.2}[f];
  const rs=regsOf(f).sort((a,b)=>G.r[b].t-G.r[a].t);
  if(f==='jp'&&F.gold>=150&&tStart(G.turn)<D(1903,1,1)&&(G.turn<22||Math.random()<0.4)){const c=capOf('jp');if(c){G.r[c].t+=2000;F.gold-=150;}}
  if(f==='jp'&&G.flags.aiyong&&F.gold>=1000){ const fr=regsOf('jp').filter(r=>ADJ[r].some(n=>RG[n].fr&&G.r[n].o==='abo')); if(fr.length&&Math.random()<0.5){const r=fr[Math.floor(Math.random()*fr.length)];G.r[r].t+=G.flags.riban?2000:1000;F.gold-=300;} }
  rs.forEach(r=>{ const R=G.r[r]; if(R.o!==f||R.ma) return;
    const ids=gensAt(r,f), use=Math.round(R.t-Math.max(R.t*0.25,500)); if(use<600) return;
    let best=null,bv=0;
    neighbors(r,f).forEach(n=>{ const o=G.r[n].o; if(o===f||!atWar(f,o)) return;
      if(f==='abo'&&!RG[n].fr&&Math.random()<0.7) return;
      if(f==='jp'&&f!==G.player&&RG[n].fr&&(!G.flags.aiyong||(!G.flags.riban&&Math.random()<0.6))) return;
      const naval=isSea(r,n); if(naval&&f!=='jp') return;
      if(naval&&!SEA[r+'|'+n]&&(G.turn<13||Math.random()<0.7)) return;
      const ax=auxOffers(f,o,n,true); let v=estRatio(f,use,ids.slice(0,3),n,naval,ax); if(n==='taipei'||n==='tainan') v*=1.1; if(naval&&!SEA[r+'|'+n]) v*=0.92;
      if(f==='jp'&&RG[n].fr) v/=1.4;
      if(v>bv){bv=v;best=n;} });
    if(best&&bv>=th){ const take=ids.length>1?ids.sort((a,b)=>stat(b,'L')-stat(a,'L')).slice(0,Math.min(3,ids.length-1)):ids;
      const army=makeArmy(f,r,best,use,take); army.aux=auxOffers(f,G.r[best].o,best,true).map(commitAux);
      if(G.r[best].o!==G.player) army.daux=auxOffers(G.r[best].o,f,best,true).map(commitAux);
      if(G.r[best].o===G.player) G.pend.push(army); else applyBattle(army,autoBattle(army)); }
  });
  // 內政
  const threat=r=>ADJ[r].reduce((t,n)=>t+(atWar(f,G.r[n].o)?G.r[n].t:0),0)+(f==='jp'?0:0);
  const act={};const tally=k=>act[k]=(act[k]||0)+1;
  regsOf(f).sort((a,b)=>threat(b)-threat(a)).forEach(r=>{ const R=G.r[r]; if(R.ia) return;
    const th=threat(r), front=th>0||ADJ[r].some(n=>atWar(f,G.r[n].o));
    let k=null;
    const weak=front&&(R.t<th*0.9||R.t<1500+R.pop*12);
    if(weak) k=f==='jp'?((RG[r].coast||r===capOf('jp'))?'reinf':'rec'):(f==='abo'&&R.t>=R.pop*120?'fort':'rec');
    else if(f==='gen'&&!front) k=Math.random()<0.6?'trade':(R.loy<60?'pac':'dev');
    else if(f==='abo') k=(F.food<200||!barterPartners(r).length)?'hunt':(R.def<50&&F.gold>400&&Math.random()<0.4?'fort':(Math.random()<0.6?'barter':'hunt'));
    else if(R.loy<45) k='pac'; else if(front&&R.def<50) k='fort'; else if(front&&F.gold>800) k='rec'; else if(R.dev<85) k='dev'; else if(R.loy<80) k='pac';
    const reserve=f==='jp'?0:30;
    if(k&&cmdAvail(r,k)&&k!=='dev'&&!cmdAvail(r,'dev')&&R.dev<100) k='dev';
    if(k&&!cmdAvail(r,k)&&F.gold>=cmdCost(f,k)+reserve){ doCmd(r,k); tally(CMDS[k].n); }
  });
  // 調兵：後方往前線、前線互援、日軍海運
  const dist={};const q=[];regsOf(f).forEach(r=>{if(ADJ[r].some(n=>atWar(f,G.r[n].o))){dist[r]=0;q.push(r);}});
  while(q.length){const r=q.shift();ADJ[r].forEach(n=>{if(G.r[n].o===f&&dist[n]==null){dist[n]=dist[r]+1;q.push(n);}});}
  regsOf(f).forEach(r=>{ const R=G.r[r]; if(R.ma||!dist[r]||R.t<800) return;
    const nx=ADJ[r].filter(n=>G.r[n].o===f&&dist[n]!=null&&dist[n]<dist[r]).sort((a,b)=>threat(b)-threat(a)); if(!nx.length) return;
    const ids=gensAt(r,f); moveTroops(r,nx[0],R.t*0.7,ids.length>1?ids.slice(1):[]); tally('調兵'); });
  regsOf(f).filter(r=>dist[r]===0).forEach(r=>{ const R=G.r[r],th=threat(r); if(R.t>=th*1.1) return;
    const src=ADJ[r].filter(n=>G.r[n].o===f&&!G.r[n].ma&&G.r[n].t>threat(n)*1.4+1000).sort((a,b)=>G.r[b].t-G.r[a].t)[0]; if(!src) return;
    moveTroops(src,r,(G.r[src].t-threat(src)*1.2)*0.5,[]); tally('增援前線'); });
  if(f==='jp'){ const fronts=regsOf('jp').filter(r=>RG[r].coast&&dist[r]===0).sort((a,b)=>threat(b)-threat(a));
    regsOf('jp').filter(r=>RG[r].coast&&dist[r]!==0&&!G.r[r].ma&&G.r[r].t>2500&&!ADJ[r].some(n=>G.r[n].o==='jp'&&dist[n]!=null&&(dist[r]==null||dist[n]<dist[r]))).forEach(r=>{ if(!fronts.length) return;
      moveTroops(r,fronts[0],G.r[r].t*0.7,gensAt(r,'jp').slice(1)); tally('海運'); }); }
  // 人物調往缺將的前線
  regsOf(f).filter(r=>dist[r]===0&&!gensAt(r,f).length).forEach(r=>{ const donor=regsOf(f).filter(x=>gensAt(x,f).length>=2).sort((a,b)=>gensAt(b,f).length-gensAt(a,f).length)[0]; if(!donor) return;
    const id=gensAt(donor,f).sort((a,b)=>stat(a,'L')-stat(b,'L'))[0]; const res=sendGen(id,r); if(res.ok) tally('調將'); });
  if(Object.keys(act).length&&G.f[f].alive) log(`${FACT[f].n}：${Object.entries(act).map(([k,v])=>k+v+'處').join('、')}`,'ai');
  // 外交
  if(f==='gen'&&G.turn%4===0){ const strong=FKEYS.filter(x=>x!=='gen'&&G.f[x].alive).sort((a,b)=>regsOf(b).length-regsOf(a).length)[0]; if(strong&&strong!==G.player&&F.gold>400&&rel('gen',strong)<55) gift('gen',strong,120); }
  if(f!=='jp'&&atWar(f,'jp')&&rel(f,'jp')>-20&&f!=='rep'&&Math.random()<0.2) H.truce(f,'jp',4);
}
function aiPhase(){ migrate(); FKEYS.forEach(f=>{if(f!==G.player&&G.f[f].alive)aiScheme(f);}); FKEYS.forEach(f=>{ if(f===G.player||!G.f[f].alive||G.f[f].gold<1000||Math.random()>0.2) return; const k=shopList().find(k=>!ITEMS[k].only||ITEMS[k].only.includes(f)); if(k) buyItem(f,k); }); G.pend=[]; aiDiplomacy(); FKEYS.forEach(f=>{if(f!==G.player)aiTurn(f);}); return G.pend; }
function endTurn(){
  G.turn++;
  if(G.turn>LAST_TURN){ G.over=finalResult(); return G.over; }
  if(!G.f[G.player].alive){
    const hope=G.player==='mil'&&(GENS.some(g=>g.f==='mil'&&g.up>0&&G.g[g.id].st==='wait'&&g.ap>tStart(G.turn))||skillTargets('mil').length>0);
    if(!hope){G.over=finalResult();return G.over;}
  }
  if(G.player==='jp'&&FKEYS.every(f=>f==='jp'||!regsOf(f).length)){G.over=finalResult(true);return G.over;}
  if(G.player!=='jp'&&!regsOf('jp').length&&G.f[G.player].alive){
    if(G.flags.jpReturned){ G.over=finalResult('expel2'); return G.over; }
    if(!G.flags.jpOutAsked){ G.flags.jpOutAsked=G.turn; return {choice:'jpOut'}; }
  }
  return null;
}
const EXPEL_NOTE={rep:'台灣民主國將日軍逐出全島，「永清」年號不再只是期盼。',mil:'各庄義軍與鄉勇並肩，收復了全島的城鄉。',abo:'山林與海岸之間，再也沒有外來的軍隊。',gen:'士紳在各方之間周旋斡旋，迎來了沒有日軍的台灣。'};
function jpCounter(){ // 日本捲土重來
  G.flags.jpReturned=G.turn; G.f.jp.alive=true; G.f.jp.gold+=3000; G.f.jp.food+=1500;
  const yr=Math.max(0,tStart(G.turn)-1895), big=Math.round(22000+yr*1500);
  const ports=['keelung','tamsui','tainan','dagou','yanshui','aodi','xinzhu','dajia'].filter(r=>G.r[r].o!=='jp'&&G.r[r].o!=='gen'&&!allied('jp',G.r[r].o)).sort((a,b)=>G.r[a].t-G.r[b].t);
  const gens=Object.keys(G.g).filter(id=>GD[id].f==='jp'&&['free','act','travel'].includes(G.g[id].st)).sort((a,b)=>stat(b,'L')-stat(a,'L'));
  gens.forEach(id=>{G.g[id].f='jp';G.g[id].st='wait2';G.g[id].loc=null;G.g[id].cap=null;});
  const w1=gens.slice(0,3),w2=gens.slice(3,6);
  FKEYS.forEach(f=>{if(f!=='jp'&&f!=='gen')G.war[pk('jp',f)]=1;});
  G.flags.jpRevive=1;
  if(ports[0]) H.landing('jp',ports[0],big,w1);
  if(ports[1]) H.landing('jp',ports[1],Math.round(big*0.5),w2);
  G.flags.jpRevive=0;
  gens.forEach(id=>{if(G.g[id].st==='wait2'){const c=capOf('jp');if(c){G.g[id].st='act';G.g[id].loc=c;}else{G.g[id].st='free';G.g[id].loc=ports[0]||'penghu';}}});
  Object.keys(G.g).forEach(id=>{if(GD[id].f==='jp'&&G.g[id].st==='march'){G.g[id].st='free';G.g[id].loc=ports[0]||'penghu';G.g[id].cap=null;}});
  G.f.jp.alive=regsOf('jp').length>0;
  log(`【日本反攻】日本本國派遣大軍約${(big*1.5/10000).toFixed(1)}萬人，自${ports.slice(0,2).map(r=>RG[r].n).join('、')}登陸反攻！`,'big');
  return {ports:ports.slice(0,2),big};
}
function finalResult(early){
  const p=G.player,n=regsOf(p).length,fr=Object.keys(RG).filter(r=>RG[r].fr);
  let grade='敗北',note='';
  if(early==='expel'||early==='expel2'){ return {grade:'大勝',note:(early==='expel2'?'擊退日本的捲土重來，':'')+(EXPEL_NOTE[p]||'日軍被逐出台灣。'),n,alt:1}; }
  if(p==='jp'){ const plain=Object.keys(RG).filter(r=>!RG[r].fr).every(r=>G.r[r].o==='jp'); const all=Object.keys(RG).every(r=>G.r[r].o==='jp');
    grade=all?'大勝':plain?'勝利':'未竟'; note=all?'全島包括番界皆納入統治。':plain?'平地已全部掌握，番界仍未完全收服。':'各地仍有勢力割據。'; }
  if(p==='rep'){ grade=n>0?'大勝':G.flags.repSurvive?'勝利':'敗北'; note=n>0?'民主國存續到1915年，歷史已然改寫。':G.flags.repSurvive?'民主國撐過了1895年，雖終告瓦解，但比史實堅持得更久。':'民主國如史實般瓦解。'; }
  if(p==='mil'){ grade=(G.r.taipei.o==='mil'&&G.r.tainan.o==='mil')?'大勝':n>0?'勝利':'敗北'; note=n>0?'義軍的旗幟在1915年仍未倒下。':'武裝抗日的時代結束，抵抗轉向其他形式。'; }
  if(p==='abo'){ const k=fr.filter(r=>G.r[r].o==='abo').length; grade=k===fr.length?'大勝':k>=4?'勝利':'敗北'; note=`守住${k}處番界。`; }
  if(p==='gen'){ const fam=['gu','linxt','lichs','chenzh'].some(id=>G.g[id].st==='act'&&G.g[id].f==='gen'); grade=fam&&G.f.gen.gold>=15000?(n>=3?'大勝':'勝利'):'敗北'; note=`家族${fam?'存續':'離散'}，銀${G.f.gen.gold}，領地${n}處。`; }
  if(early&&!G.f[p].alive) grade='敗北';
  return {grade,note,n};
}
function saveGame(slot){ try{localStorage.setItem('yiwei_save_'+slot,JSON.stringify({G,ts:Date.now()}));return true;}catch(e){return false;} }
function migrate(){ GENS.forEach(g=>{ if(!G.g[g.id]) G.g[g.id]={st:(g.loc&&!g.ev&&!g.ap)?'act':'wait',loc:g.loc||null,f:g.f};
    const s=G.g[g.id]; if(g.f==='jp'&&!g.die&&s.st==='gone'&&s.why===g.lr&&G.f.jp.alive){ const c=capOf('jp'); if(c){s.st='act';s.loc=c;s.f='jp';delete s.why;} } }); if(!G.ally) G.ally={'mil|rep':1}; if(!G.truce) G.truce={}; if(!G.war) G.war={}; if(!G.hist) G.hist=[]; if(!G.pend) G.pend=[];
  if(G.f.abo&&G.f.abo.arms==null) G.f.abo.arms=0; FKEYS.forEach(f=>{if(G.f[f].cd==null)G.f[f].cd=0;}); initItems(); Object.values(G.r).forEach(R=>{R.ia=R.ia||0;R.ma=R.ma||0;}); }
function loadGame(slot){ try{const s=JSON.parse(localStorage.getItem('yiwei_save_'+slot));if(!s)return false;G=s.G;migrate();return true;}catch(e){return false;} }
function saveInfo(slot){ try{const s=JSON.parse(localStorage.getItem('yiwei_save_'+slot));if(!s)return null;return {f:s.G.player,t:s.G.turn,ts:s.ts};}catch(e){return null;} }
if(typeof module!=='undefined') module.exports={};
