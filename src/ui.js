// ===== 介面 =====
{
const $=s=>document.querySelector(s);
try{pzDefs();}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NS='http://www.w3.org/2000/svg';
const fcol=f=>FACT[f]?FACT[f].c:'#8a8172';
const seal=(f,cls='')=>`<span class="seal ${cls}" style="background:${fcol(f)}">${FACT[f].s}</span>`;
const kilo=n=>n>=1000?(n/1000).toFixed(n>=10000?0:1)+'千':String(Math.round(n));
const dateFull=d=>{const y=Math.floor(d+1e-9),fr=d-y,m=Math.floor(fr*12+1e-6)+1,dd=Math.round((fr-(m-1)/12)*372)+1;return `${y}年${m}月${dd}日`;};
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600);}
let modalRes=null;
function modal(html,{closable=true}={}){ $('#sheet').innerHTML=(closable?'<button class="x" aria-label="關閉" data-close>×</button>':'')+html; $('#modal').classList.add('on'); $('#sheet').scrollTop=0;
  return new Promise(r=>{modalRes=r;}); }
function closeModal(v){ $('#modal').classList.remove('on'); const r=modalRes;modalRes=null; if(r)r(v); }
$('#modal').addEventListener('click',e=>{ if(e.target.closest('[data-close]'))closeModal(null); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('#modal').classList.contains('on')&&$('#sheet .x'))closeModal(null); });

// ---- 地圖 ----
const LAB={taipei:'b',tamsui:'l',taoyuan:'l',daxi:'b',xinzhu:'l',beipu:'b',atayal:'r',miaoli:'l',dajia:'l',taizhong:'r',zhanghua:'b',lugang:'l',puli:'l',yunlin:'l',tieguoshan:'r',jiayi:'l',yanshui:'l',tainan:'l',jiaobanian:'r',dagou:'l',agou:'r',fangliao:'l',hengchun:'b',taitung:'r',yuli:'r',hualien:'r',truku:'r',sediq:'r',bunun:'r',tsou:'b',paiwan:'r',penghu:'b',yilan:'r'};
const poly=pts=>pts.map(([lo,la],i)=>(i?'L':'M')+PX(lo).toFixed(1)+' '+PY(la).toFixed(1)).join(' ')+'Z';
function inPoly(p,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>p[1])!==(yj>p[1])&&p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi)c=!c;}return c;}
const CELL=10,GW=108,GHh=144; let NEAR=null;
function calcNear(){ NEAR=new Array(GW*GHh).fill(null); const ids=Object.keys(RG);
  for(let j=0;j<GHh;j++)for(let i=0;i<GW;i++){const px=(i+.5)*CELL,py=(j+.5)*CELL,lo=px/400+119.4,la=25.4-py/400;
    const ph=inPoly([lo,la],PENGHU); if(!ph&&!inPoly([lo,la],OUTLINE)) continue;
    let best=null,bd=1e9; ids.forEach(id=>{ if((id==='penghu')!==ph) return; const g=RG[id]; let d=Math.hypot(g.x-px,g.y-py)*(g.fr?0.82:1); if(d<bd){bd=d;best=id;} });
    NEAR[j*GW+i]=best; } }
function territoryURL(){ if(!NEAR)calcNear(); const c=document.createElement('canvas');c.width=GW;c.height=GHh;const x=c.getContext('2d');
  for(let k=0;k<NEAR.length;k++){const r=NEAR[k];if(!r)continue;x.fillStyle=fcol(G?G.r[r].o:REG_RAW.find(a=>a[0]===r)[10]);x.globalAlpha=0.42;x.fillRect(k%GW,Math.floor(k/GW),1,1);}
  return c.toDataURL(); }
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function peaks(g,x,y,s){ el('path',{d:`M${x-s} ${y+s*.55} L${x-s*.2} ${y-s*.7} L${x+s*.25} ${y+s*.1} L${x+s*.55} ${y-s*.3} L${x+s} ${y+s*.55}`,fill:'rgba(120,95,60,.10)',stroke:'#5a4836','stroke-width':2.2,'stroke-linejoin':'round','stroke-linecap':'round',opacity:.7},g); }
function buildBase(svg,small){
  svg.innerHTML='';
  const defs=el('defs',{},svg);
  const cp=el('clipPath',{id:svg.id+'clip'},defs); el('path',{d:poly(OUTLINE)},cp); el('path',{d:poly(PENGHU)},cp);
  const f=el('filter',{id:svg.id+'rough'},defs); el('feTurbulence',{type:'fractalNoise',baseFrequency:'.035',numOctaves:2,seed:3},f); el('feDisplacementMap',{in:'SourceGraphic',scale:5},f);
  // 立體地形底圖（Blender 算繪，與投影對齊）；載入失敗時退回手繪填色
  const relief=el('image',{x:0,y:0,width:1080,height:1440,preserveAspectRatio:'none',class:'tw-relief'},svg);
  relief.addEventListener('load',()=>svg.classList.add('relief')); relief.addEventListener('error',()=>{relief.remove();svg.classList.remove('relief');});
  relief.setAttribute('href',(window.MAP_BASE||'map/')+'taiwan.webp');
  // 海岸暈染
  [poly(OUTLINE),poly(PENGHU)].forEach(d=>{el('path',{d,fill:'none',stroke:'rgba(60,90,80,.18)','stroke-width':26,'stroke-linejoin':'round',class:'tw-fb'},svg);el('path',{d,fill:'#efe3c2',stroke:'none',class:'tw-fb'},svg);});
  el('image',{id:svg.id+'terr',class:'tw-terr',x:0,y:0,width:1080,height:1440,preserveAspectRatio:'none','clip-path':`url(#${svg.id}clip)`,style:'image-rendering:auto'},svg);
  const ink=el('g',{filter:`url(#${svg.id}rough)`},svg);
  [poly(OUTLINE),poly(PENGHU)].forEach(d=>el('path',{d,fill:'none',stroke:'#2b2016','stroke-width':3.2,'stroke-linejoin':'round'},ink));
  // 山脈
  const mg=el('g',{class:'tw-fb'},svg);
  const chain=[[121.38,24.75],[121.33,24.56],[121.25,24.35],[121.16,24.03],[121.08,23.75],[120.99,23.45],[120.92,23.15],[120.85,22.85],[120.76,22.42],[120.8,22.2]];
  for(let i=0;i<chain.length-1;i++)for(let t=0;t<1;t+=0.34){const lo=chain[i][0]+(chain[i+1][0]-chain[i][0])*t,la=chain[i][1]+(chain[i+1][1]-chain[i][1])*t;
    peaks(mg,PX(lo)+((i*37+t*90)%30-15),PY(la)+((i*23)%20-10),17); peaks(mg,PX(lo)+38,PY(la)+22,12); peaks(mg,PX(lo)-34,PY(la)+18,11);}
  [[121.4,23.6],[121.35,23.95],[121.45,24.45],[121.2,23.3],[120.7,23.25],[121.0,22.95]].forEach(([lo,la])=>peaks(mg,PX(lo),PY(la),13));
  if(!small){
    // 圖題
    const ct=el('g',{transform:'translate(60,70)'},svg);
    el('rect',{x:0,y:0,width:96,height:330,fill:'#f4ead0',stroke:'#2b2016','stroke-width':3},ct); el('rect',{x:7,y:7,width:82,height:316,fill:'none',stroke:'#2b2016','stroke-width':1.2},ct);
    '臺灣全圖'.split('').forEach((c,i)=>{const t=el('text',{x:48,y:72+i*66,'text-anchor':'middle','font-size':54,'font-family':'LXGW WenKai TC,serif','font-weight':700,fill:'#271d14'},ct);t.textContent=c;});
    el('rect',{x:30,y:338,width:36,height:36,fill:'#a8322a'},ct); const st=el('text',{x:48,y:364,'text-anchor':'middle','font-size':22,fill:'#fbf3e0','font-family':'LXGW WenKai TC,serif'},ct);st.textContent='乙未';
    // 羅盤
    const cg=el('g',{transform:'translate(150,1290)',opacity:.75},svg);
    el('circle',{r:46,fill:'none',stroke:'#2b2016','stroke-width':1.5},cg); el('path',{d:'M0 -60 L9 0 L0 60 L-9 0Z',fill:'#2b2016'},cg); el('path',{d:'M-60 0 L0 -7 L60 0 L0 7Z',fill:'none',stroke:'#2b2016'},cg);
    const n=el('text',{y:-68,'text-anchor':'middle','font-size':24,'font-family':'LXGW WenKai TC,serif'},cg);n.textContent='北';
    const sea=el('text',{x:240,y:860,'font-size':40,'font-family':'LXGW WenKai TC,serif',fill:'rgba(40,60,55,.35)','letter-spacing':12},svg);sea.textContent='臺灣海峽';
    const pac=el('text',{x:990,y:700,'font-size':34,'font-family':'LXGW WenKai TC,serif',fill:'rgba(40,60,55,.35)','writing-mode':'tb'},svg);pac.textContent='太平洋';
  }
  // 道路
  const rg=el('g',{},svg),done={};
  Object.keys(ADJ).forEach(a=>ADJ[a].forEach(b=>{const k=pk(a,b);if(done[k])return;done[k]=1;const s=SEA[a+'|'+b];
    el('line',{x1:RG[a].x,y1:RG[a].y,x2:RG[b].x,y2:RG[b].y,stroke:s?'rgba(40,70,90,.5)':'rgba(90,60,30,.55)','stroke-width':s?2:2.4,'stroke-dasharray':s?'3 9':'10 6','stroke-linecap':'round'},rg);}));
  el('g',{id:svg.id+'hl'},svg); el('g',{id:svg.id+'nodes'},svg);
}
function renderNodes(svg,interactive){
  const img=svg.querySelector('#'+svg.id+'terr'); img.setAttribute('href',territoryURL());
  const g=svg.querySelector('#'+svg.id+'nodes'); g.innerHTML='';
  const hl=svg.querySelector('#'+svg.id+'hl'); hl.innerHTML='';
  Object.keys(RG).forEach(id=>{ const R=RG[id],o=G?G.r[id].o:REG_RAW.find(a=>a[0]===id)[10],t=G?G.r[id].t:REG_RAW.find(a=>a[0]===id)[11];
    const pop=G?G.r[id].pop:REG_RAW.find(a=>a[0]===id)[5], rr=Math.min(21,11+pop/14);
    const n=el('g',{transform:`translate(${R.x},${R.y})`,class:'node','data-r':id,tabindex:interactive?0:-1,role:interactive?'button':'img','aria-label':R.n},g);
    if(interactive){ n.style.cursor='pointer'; el('circle',{r:34,fill:'transparent'},n); }
    if(G&&UI.sel===id) el('circle',{r:rr+11,fill:'none',stroke:'#fff4c2','stroke-width':6},n);
    if(G&&UI.tg.includes(id)) el('circle',{r:rr+12,fill:'none',stroke:UI.mode==='attack'?'#a8322a':'#2e5d8e','stroke-width':4,'stroke-dasharray':'6 5'},n);
    if(R.ter==='city') el('rect',{x:-rr,y:-rr,width:rr*2,height:rr*2,fill:fcol(o),stroke:'#271d14','stroke-width':2.5,rx:2},n);
    else if(R.fr) el('path',{d:`M0 ${-rr-3} L${rr+2} ${rr-2} L${-rr-2} ${rr-2}Z`,fill:fcol(o),stroke:'#271d14','stroke-width':2.5,'stroke-linejoin':'round'},n);
    else el('circle',{r:rr,fill:fcol(o),stroke:'#271d14','stroke-width':2.5},n);
    if(G&&G.cap&&capOf(o)===id&&G.f[o].alive){ const s=el('text',{y:7,'text-anchor':'middle','font-size':19,fill:'#fbf3e0','font-weight':700,'font-family':'LXGW WenKai TC,serif'},n);s.textContent='府'; }
    const a=LAB[id]||'a'; let x=0,y=-rr-12,anc='middle',y2=0;
    if(a==='b'){y=rr+28;} if(a==='l'){x=-rr-8;y=2;anc='end';} if(a==='r'){x=rr+8;y=2;anc='start';}
    const tl=el('text',{x,y,'text-anchor':anc,'font-size':27,'font-family':'LXGW WenKai TC,serif','font-weight':700,fill:'#271d14',stroke:'#f2e8cc','stroke-width':6,'paint-order':'stroke','stroke-linejoin':'round'},n);tl.textContent=R.n;
    const tt=el('text',{x,y:y+22,'text-anchor':anc,'font-size':19,fill:fcol(o),stroke:'#f2e8cc','stroke-width':5,'paint-order':'stroke','font-weight':600},n);tt.textContent=kilo(t);
  });
}

// ---- 狀態 ----
const UI={sel:null,mode:null,from:null,tg:[],busy:false};
window.UI=UI;
function renderBar(){
  const p=G.player,F=G.f[p],d=dateStr(G.turn);
  $('#who').innerHTML=seal(p)+`<span>${FACT[p].n}</span>`;
  $('#date').innerHTML=`<b class="brush">${d.main}</b><span>${d.era}・第${G.turn+1}／${LAST_TURN+1}回合</span>`;
  $('#chips').innerHTML=`<span class="chip">銀 <b>${F.gold}</b> <small style="color:var(--ink3)">+${income(p).g}</small></span><span class="chip">糧 <b>${F.food}</b></span><span class="chip">兵 <b>${kilo(totalTroops(p))}</b></span><span class="chip">地 <b>${regsOf(p).length}</b></span>${p==='abo'?`<span class="chip" title="以交易換得的火藥、鐵器，每點提高戰力0.2%，每回合消耗2">彈藥 <b>${G.f.abo.arms||0}</b></span>`:''}${G.flags.jpReturnAt&&!G.flags.jpReturned?`<span class="chip" style="background:var(--seal);color:#fbf3e0;border-color:#7d221c" title="日本本國大軍將自沿海兩路登陸">日本反攻 <b>${Math.max(0,G.flags.jpReturnAt-G.turn)?'剩'+(G.flags.jpReturnAt-G.turn)+'回合':'本回合'}</b></span>`:''}<span class="chip">將 <b>${Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===p).length}</b></span>`;
}
function renderLog(){ $('#log').innerHTML=G.log.slice(-80).reverse().map(l=>`<div class="lg ${l.c}"><i>${dateStr(l.t).main.replace(/^\d+年 ?/,m=>m)}</i>${esc(l.s)}</div>`).join(''); }
const isMob=()=>window.matchMedia('(max-width:860px)').matches;
let lastSel=undefined;
function renderSheet(){ const side=$('#side'); if(!side) return;
  const p=G.player, t=UI.mode?(UI.mode==='attack'?'出陣：請點選目標':'移動：請點選目的地'):UI.sel?`${seal(G.r[UI.sel].o)} ${RG[UI.sel].n}<small style="font-size:12px;color:var(--ink3);margin-left:4px">兵${kilo(G.r[UI.sel].t)}</small>`:`${seal(p)} ${FACT[p].n}・勢力概況`;
  $('#sheetT').innerHTML=t;
  if(UI.sel!==lastSel||UI.modeChanged){ UI.sheetOpen=!!(UI.sel||UI.mode); lastSel=UI.sel; UI.modeChanged=false; $('#panel').scrollTop=0; }
  side.classList.toggle('min',!UI.sheetOpen); $('#sheetTog').textContent=UI.sheetOpen?'▾':'▴';
  $('#sheetX').style.display=(UI.sel||UI.mode)?'':'none'; }
function render(){ renderBar(); renderNodes($('#map'),true); renderPanel(); renderLog(); renderSheet(); }
$('#sheetHead').addEventListener('click',e=>{ if(e.target.closest('#sheetX')) return; UI.sheetOpen=!UI.sheetOpen; renderSheet(); });
$('#sheetX').addEventListener('click',()=>{ if(UI.mode){UI.mode=null;UI.tg=[];} UI.sel=null; UI.sheetOpen=false; render(); });
$('#bLog').onclick=()=>modal(`<h2 class="brush">戰報與紀事</h2><div style="font-size:14px">${G.log.slice(-120).reverse().map(l=>`<div class="lg ${l.c}"><i>${dateStr(l.t).main}</i>${esc(l.s)}</div>`).join('')}</div>`);
function meter(v,c){return `<div class="meter"><i style="width:${clamp(v,0,100)}%;background:${c||'var(--ink2)'}"></i></div>`;}
const loyTxt=id=>{const v=gLoy(id);return `<span style="color:${v<40?'var(--seal)':v<60?'#8a6a1a':'var(--mil)'};font-weight:600">忠${v}</span>`;};
const stTxt=(id,k)=>{const v=stat(id,k),b=GD[id][k];return v>b?`<b style="color:#7a4a00">${v}</b>`:String(v);};
function genRow(id,extra=''){const g=GD[id],it=G.g[id].it||[];return `<button class="gl" data-gen="${id}">${portrait(id,34)}${seal(G.g[id].f)}<b>${esc(g.n)}</b>${g.sk?`<small>【${esc(g.sk)}】</small>`:''}${it.length?`<small title="${esc(it.map(k=>ITEMS[k].n).join('、'))}" style="color:#7a4a00">◆${it.length}</small>`:''}<span class="st">統${stTxt(id,'L')} 武${stTxt(id,'W')} 智${stTxt(id,'I')} 望${stTxt(id,'F')}${G.g[id].st==='act'?' '+loyTxt(id):''}${extra}</span></button>`;}
function renderPanel(){
  const p=G.player,P=$('#panel');
  if(UI.mode){ const from=RG[UI.from];
    P.innerHTML=`<div class="note">${UI.mode==='attack'?'出陣':'移動'}：從<b>${from.n}</b>出發，請在地圖上點選${UI.mode==='attack'?'紅色虛線框起的目標':'藍色虛線框起的己方地區'}。</div><button class="btn" id="cancelMode">取消</button>`;
    $('#cancelMode').onclick=()=>{UI.mode=null;UI.tg=[];render();}; return; }
  if(!UI.sel){
    const hide=!G.f[p].alive;
    P.innerHTML=`<div class="rh">${seal(p)}<h2 class="brush">${FACT[p].n}</h2></div>
     ${hide?'<div class="note">目前沒有據點，各地同志潛伏待機。直接結束回合，等待下一次起事的時機。</div>':''}
     <p style="font-size:14.5px;color:var(--ink2);margin:6px 0">${FACT[p].d}</p>
     ${G.flags.jpReturnAt&&!G.flags.jpReturned?`<div class="note" style="border-color:var(--seal)"><b style="color:var(--seal)">日本反攻倒數：${G.flags.jpReturnAt-G.turn>0?'剩 '+(G.flags.jpReturnAt-G.turn)+' 回合':'即將登陸'}</b><br>日本本國大軍（約${(Math.round(22000+Math.max(0,tStart(G.flags.jpReturnAt)-1895)*1500)*1.5/10000).toFixed(1)}萬人）將自兵力最薄弱的兩處港口登陸。請加強基隆、滬尾、台南、打狗、鹽水港、澳底、新竹、大甲等沿海地區的守備。</div>`:''}
     <div class="note"><b>目標：</b>${FACT[p].goal}<br><b>特技：</b>${SKILLS[p].a.n}${skillReady(p)?'（可使用）':'（冷卻中）'}、${SKILLS[p].p.n}　<button class="btn" id="skQuick" style="min-height:32px;padding:2px 10px">查看</button></div>
     ${(()=>{const t=Object.keys(G.g).filter(x=>G.g[x].st==='travel'&&G.g[x].f===p);return t.length?`<p class="hint">在途人物：${t.map(x=>`${esc(GD[x].n)}→${RG[G.g[x].dest].n}（第${G.g[x].eta+1}回合）`).join('、')}</p>`:'';})()}
     <h4 class="sub brush">各方勢力</h4><div class="fleg">${FKEYS.map(f=>`<div>${seal(f)}<span>${FACT[f].n}<br><small style="color:var(--ink3)">${regsOf(f).length}地・${kilo(totalTroops(f))}兵</small></span></div>`).join('')}</div>
     <p class="hint">點選地圖上的城池或部落查看地方冊並下達指令。方形為城市、三角為番界部落；「府」為各方首府。</p>`;
    const q=document.getElementById('skQuick'); if(q) q.onclick=showSkill;
    return; }
  const id=UI.sel,R=G.r[id],RR=RG[id],o=R.o,mine=o===p,ids=gensAt(id,o);
  let h=`<div class="rh">${seal(o)}<div><h2 class="brush">${RR.n}</h2><div class="ter">${FACT[o].n}・${TER_N[RR.ter]}${RR.fr?'・番界':''}${RR.coast?'・可通海路':''}</div></div></div>
   <div class="stats"><span>兵力</span><span style="font-size:18px;font-weight:600">${R.t.toLocaleString()}</span><span></span>
   <span>人口</span>${meter(R.pop/1.5)}<span class="num">${R.pop}千</span>
   <span>開發</span>${meter(R.dev,'#8a7a3a')}<span class="num">${R.dev}</span>
   <span>民心</span>${meter(R.loy,R.loy<25?'#a8322a':'#3d6b3a')}<span class="num">${R.loy}</span>
   <span>城防</span>${meter(R.def,'#5a4836')}<span class="num">${R.def}</span></div>`;
  h+=`<h4 class="sub brush">駐守人物</h4><div class="glist">${ids.length?ids.map(i=>genRow(i)).join(''):'<span class="hint">無人駐守（由地方官代行，效果較低）</span>'}</div>`;
  const inc=Object.keys(G.g).filter(x=>G.g[x].st==='travel'&&G.g[x].dest===id);
  if(inc.length) h+=`<p class="hint">在途前來：${inc.map(x=>`${esc(GD[x].n)}（第${G.g[x].eta+1}回合抵達）`).join('、')}</p>`;
  const fr=freeAt(id);
  if(fr.length) h+=`<h4 class="sub brush">在野人物<small style="font-size:12px;color:var(--ink3)">（登用不佔內政，每地每回合一次）</small></h4><div class="glist">${fr.map(i=>genRow(i,G.g[i].cap?'・被俘':'・在野')+(mine?`<button class="btn" data-recruit="${i}" ${R.ra?'disabled':''} style="min-height:34px;margin:2px 0 6px">${R.ra?'本回合已嘗試登用':'登用 '+esc(GD[i].n)}</button>`:'')).join('')}</div>`;
  if(mine){
    const ks=['dev','rec','pac','fort'];if(p==='gen')ks.push('trade');if(p==='jp')ks.push('reinf');if(p==='abo')ks.unshift('hunt','barter');
    h+=`<div id="cmdBlock"><h4 class="sub brush">內政（每地每回合一項）</h4><div class="cmds">${ks.map(k=>{const w=cmdAvail(id,k);const pv=k==='hunt'?(h=>`糧約${h.fd}`)(huntPreview(id)):k==='barter'?(b=>`銀約${b.g}`)(barterPreview(id)):null;
      return `<button class="btn" data-cmd="${k}" ${w?`disabled title="${esc(w)}"`:''}>${CMDS[k].n}<small>${w&&w!=='本回合已下達內政'?esc(w):pv||(cmdCost(p,k)?'銀'+cmdCost(p,k):'免費')}</small></button>`;}).join('')}</div>
    ${p==='abo'?(()=>{const b=barterPreview(id);return b.parts.length?`<p class="hint">交易對象：${b.parts.map(x=>`${RG[x.n].n}（${FACT[x.o].n}${atWar('abo',x.o)?'・交戰中僅能私下交易':''}${x.o==='jp'&&G.flags.aiyong&&rel('abo','jp')<30?'・隘勇線封鎖':''}）`).join('、')}。交易比狩獵獲利多，並可換得火藥、鐵器提升戰力。</p>`:'<p class="hint">四周都是部落，沒有可交易的平地，只能狩獵。</p>';})():''}
    <h4 class="sub brush">軍事</h4><div class="cmds"><button class="btn mil" id="cAtk" ${R.ma||R.t<100?'disabled':''}>出陣<small>攻擊相鄰</small></button><button class="btn" id="cMove" ${R.ma||!ADJ[id].some(n=>G.r[n].o===p)?'disabled':''}>移動<small>調兵遣將</small></button></div>
    ${R.ia&&R.ma?'<p class="hint">本地本回合已行動（新占領或剛有部隊進駐的地區，需等下回合整頓後才能下令）。</p>':R.ia?'<p class="hint">本地本回合已下達內政。</p>':R.ma?'<p class="hint">本地本回合已行軍或剛有部隊移入。</p>':''}</div>`;
  } else {
    h+=`<p class="hint">與${FACT[o].n}的關係：${rel(p,o)}（${atWar(p,o)?'交戰中':G.truce[pk(p,o)]>G.turn?'停戰中':'未交戰'}）</p>`;
    if(p==='gen'&&!RR.fr) h+=`<button class="btn" id="cEntrust">請託治理（銀${R.pop*6}）</button><p class="hint">士紳專屬：與我方相鄰、對方關係達50時，可出資接手地方治理。</p>`;
  }
  P.innerHTML=h;
  if(isMob()){ const cb=P.querySelector('#cmdBlock'),st=P.querySelector('.stats'); if(cb&&st){ P.insertBefore(cb,st); cb.querySelector('h4').style.marginTop='2px'; } }
  P.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{const m=doCmd(id,b.dataset.cmd);toast(`${RR.n}：${CMDS[b.dataset.cmd].n}，${m}`);render();});
  P.querySelectorAll('[data-recruit]').forEach(b=>b.onclick=()=>{const r=recruitGen(id,b.dataset.recruit);toast(r.m);render();});
  P.querySelectorAll('[data-gen]').forEach(b=>b.onclick=()=>showGen(b.dataset.gen,null));
  if($('#cAtk'))$('#cAtk').onclick=()=>{UI.mode='attack';UI.from=id;UI.modeChanged=true;if(isMob())setTimeout(()=>{UI.sheetOpen=false;renderSheet();},0);UI.tg=neighbors(id,p).filter(n=>G.r[n].o!==p&&(!isSea(id,n)||p==='jp'||SEA[id+'|'+n]));render();};
  if($('#cMove'))$('#cMove').onclick=()=>{UI.mode='move';UI.from=id;UI.modeChanged=true;if(isMob())setTimeout(()=>{UI.sheetOpen=false;renderSheet();},0);UI.tg=ADJ[id].filter(n=>G.r[n].o===p);render();};
  if($('#cEntrust'))$('#cEntrust').onclick=()=>{const r=entrust(id,'gen');toast(r.m);render();};
}
let genBack=null;
function showGen(id,back){ const g=GD[id],s=G.g[id]; if(back!==undefined) genBack=back;
  const pr=modal(`${genBack?'<button class="btn" id="genBack" style="min-height:36px;margin-bottom:8px">← 返回列表</button>':''}<div class="pzbig">${portrait(id,120)}</div><div class="rh">${seal(s.f)}<h2 class="brush">${esc(g.n)}</h2></div><div class="meta">${FACT[s.f].n}${g.sk?'・特技【'+esc(g.sk)+'】':''}・${{act:'在職',free:'在野',dead:'已故',gone:'離台／退場',wait:'未登場',march:'行軍中',travel:'在途'}[s.st]}${s.loc?'・'+RG[s.loc].n:''}</div></div>
   <div class="stats" style="grid-template-columns:3em 1fr 2.5em">${['L','W','I','F'].map(k=>`<span>${{L:'統率',W:'武勇',I:'智略',F:'聲望'}[k]}</span>${meter(stat(id,k))}<span class="num">${stTxt(id,k)}</span>`).join('')}${s.st==='act'?`<span>忠誠</span>${meter(gLoy(id),gLoy(id)<40?'#a8322a':'#3d6b3a')}<span class="num">${gLoy(id)}</span>`:''}</div>
   ${(s.it||[]).length?`<h4 class="sub brush">寶物</h4>${s.it.map(k=>`<div class="gl"><b>${esc(ITEMS[k].n)}</b><small>${itemTxt(k)}</small>${s.f===G.player&&s.st==='act'?`<span class="st"><button class="btn" data-unq="${k}" style="min-height:32px;padding:2px 10px">收回</button></span>`:''}</div>`).join('')}`:''}
   ${s.st==='travel'?`<p class="note">正前往${RG[s.dest].n}，預計第${s.eta+1}回合抵達。</p>`:''}
   ${s.st==='act'&&s.f===G.player?(()=>{const all=regsOf(G.player).filter(r=>r!==s.loc).map(r=>[r,travelPlan(id,r)]),opts=all.filter(x=>x[1]).sort((a,b)=>a[1].km-b[1].km),no=all.filter(x=>!x[1]);
     return all.length?`<h4 class="sub brush">調任</h4><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select id="tvSel" style="min-height:40px;font:inherit;font-size:15px;padding:4px;background:var(--paper);border:1.5px solid var(--ink2);max-width:100%">${opts.map(([r,p])=>`<option value="${r}">${RG[r].n}（約${p.km}公里・${p.days}日・${p.turns?p.turns+'回合後抵達':'本回合抵達'}）</option>`).join('')}${no.map(([r])=>`<option value="${r}" disabled>${RG[r].n}（路線被敵軍阻斷）</option>`).join('')}</select><button class="btn" id="tvGo">啟程</button></div><p class="hint">人物可經陸路（我方、盟友或未交戰勢力的地區）或我方港口之間的海路調任，路程依距離計算；只有被交戰中的敵軍完全阻斷時才無法抵達${G.player==='jp'?'；日軍可經海路，縱貫鐵路通車後更快':''}。途中無法指揮或參戰。</p>`:'';})():''}
   ${s.st==='act'&&s.f===G.player?`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px"><button class="btn" id="rwd" ${s.rw===G.turn||G.f[s.f].gold<60?'disabled':''}>賞賜（銀60）</button><span class="hint">${GD[id].f==='jp'?(gLoy(id)<25?'忠誠極低，隨時可能辭職返回日本！':gLoy(id)<40?'忠誠過低，可能被調回首府閒置；低於25更可能辭職返日。':'忠誠低於40可能被調回首府閒置，低於25可能辭職返日。'):(gLoy(id)<40?'忠誠過低，隨時可能出奔或改投他方！':'忠誠低於40時，每回合都有機會離去。')}</span></div>`:''}
   <p>${esc(g.bio)}</p>${s.why?`<p class="hint">${esc(s.why)}</p>`:''}${(g.lr||g.hist||g.bt)?`<div class="note" style="font-size:14.5px"><b>正史</b>：${g.lr?`${fmtDate(g.lv)}，${esc(g.lr)}。`:''}${g.hist?esc(g.hist):''}${(g.bt||[]).length?`<div style="margin-top:6px"><b>重大戰役與死傷</b><ul style="margin:4px 0 0;padding-left:1.2em">${g.bt.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${g.f==='jp'&&!g.die&&g.lv?'<br><span style="color:var(--ink3)">本遊戲中，此人物留在台灣持續任職。</span>':''}</div>`:''}`);
  const gb=document.getElementById('genBack'); if(gb) gb.onclick=()=>{const f=genBack;genBack=null;f();};
  const b=document.getElementById('rwd'); if(b) b.onclick=()=>{const r=reward(id);toast(r.m);renderBar();renderPanel();showGen(id);};
  const tg=document.getElementById('tvGo'); if(tg) tg.onclick=()=>{const v=$('#tvSel').value; if(!v){toast('請選擇目的地');return;} const r=sendGen(id,v);toast(r.m);render();showGen(id);};
  $('#sheet').querySelectorAll('[data-unq]').forEach(x=>x.onclick=()=>{const r=unequipItem(id,x.dataset.unq);toast(r.m);render();showGen(id);});
  return pr; }

// 地圖點擊
$('#map').addEventListener('click',e=>{ const n=e.target.closest('.node'); if(!n||UI.busy) return; mapPick(n.dataset.r); });
$('#map').addEventListener('keydown',e=>{ if(e.key==='Enter'){const n=e.target.closest('.node');if(n)mapPick(n.dataset.r);} });
function mapPick(id){
  if(UI.mode){ if(!UI.tg.includes(id)){UI.mode=null;UI.tg=[];UI.sel=id;render();return;}
    if(UI.mode==='attack') attackDialog(UI.from,id); else moveDialog(UI.from,id); return; }
  UI.sel=UI.sel===id?null:id; render();
}
function genChecks(ids,max){return ids.map(i=>`<label class="chk"><input type="checkbox" value="${i}" ${''}>${portrait(i,26)}${seal(G.g[i].f)} ${esc(GD[i].n)} <small style="color:var(--ink3)">統${stat(i,'L')} 武${stat(i,'W')}${GD[i].sk?' 【'+esc(GD[i].sk)+'】':''}</small></label>`).join('')||'<p class="hint">此地沒有人物可隨行，部隊由無名將校率領。</p>';}
function picked(){return [...$('#sheet').querySelectorAll('#gck input:checked, .gck input:checked')].map(c=>c.value);}
function oddsText(v){return v>=1.6?['壓倒優勢','#3d6b3a']:v>=1.15?['優勢','#5b7a2a']:v>=0.85?['勢均力敵','#8a6a1a']:v>=0.6?['劣勢','#a8572a']:['極為不利','#a8322a'];}
async function attackDialog(from,to){
  const p=G.player,R=G.r[from],T=G.r[to],ids=gensAt(from,p),d=defForce(to),naval=isSea(from,to);
  const warn=!atWar(p,T.o)?`<div class="note">${FACT[T.o].n}目前未與我方交戰，出兵即宣戰，雙方關係大幅惡化。</div>`:'';
  const def=Math.round(R.t*0.75), offers=auxOffers(p,T.o,to,true), eaux=auxOffers(T.o,p,to,true);
  const html=`<h2 class="brush">出陣：${RG[from].n} → ${RG[to].n}</h2><div class="meta">${naval?'海路進攻（戰力八五折）・':''}守軍：${FACT[T.o].n} ${T.t.toLocaleString()}兵・城防${T.def}・${TER_N[RG[to].ter]}${d.gens.length?'・守將 '+d.gens.map(i=>GD[i].n).join('、'):''}</div>${warn}
   <h4 class="sub brush">隨行人物（最多3人）</h4><div id="gck">${genChecks(ids)}</div>
   <h4 class="sub brush">出兵數 <b id="tv">${def}</b> ／ ${R.t}</h4><input class="range" type="range" id="tr" min="${Math.min(100,R.t)}" max="${R.t}" step="50" value="${def}">
   <h4 class="sub brush">聯軍</h4>${offers.length?offers.map((x,i)=>`<label class="chk"><input type="checkbox" class="axk" value="${i}" checked>${seal(x.f)} 請${FACT[x.f].n}從${RG[x.from].n}出兵 ${x.troops.toLocaleString()}${x.gens.length?'，由'+esc(GD[x.gens[0]].n)+'率領':''}</label>`).join(''):`<p class="hint">${G.f&&FKEYS.some(a=>a!==p&&allied(p,a))?'盟友在此地附近沒有可出動的部隊，或不願與守方作戰。':'目前沒有盟友。可在「外交」中結盟，盟友與目標相鄰時就能共同進攻。'}</p>`}
   ${eaux.length?`<p class="hint" style="color:var(--seal)">敵方盟友可能來援：${eaux.map(x=>FACT[x.f].n+'（'+RG[x.from].n+' 約'+x.troops.toLocaleString()+'兵）').join('、')}</p>`:''}
   <div id="odds" class="note"></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn pri" id="goT">親自指揮（戰棋）</button><button class="btn" id="goA">自動結算</button><button class="btn" data-close>取消</button></div>`;
  const pr=modal(html);
  const axSel=()=>[...$('#sheet').querySelectorAll('.axk:checked')].map(c=>offers[+c.value]);
  const upd=()=>{let g=picked();if(g.length>3){g=g.slice(0,3);} const v=estRatio(p,+$('#tr').value,g,to,naval,axSel(),eaux);const [t,c]=oddsText(v);$('#tv').textContent=$('#tr').value;$('#odds').innerHTML=`預估勝算：<b style="color:${c}">${t}</b>`;};
  $('#sheet').addEventListener('input',upd);
  $('#sheet').querySelectorAll('#gck input').forEach(c=>c.addEventListener('change',()=>{if(picked().length>3){c.checked=false;toast('最多3人隨行');}upd();}));upd();
  let tv=0,gv=[],av=[]; const grab=m=>{tv=+$('#tr').value;gv=picked().slice(0,3);av=axSel();closeModal(m);};
  $('#goT').onclick=()=>grab('T'); $('#goA').onclick=()=>grab('A');
  const mode=await pr; if(!mode) return;
  UI.mode=null;UI.tg=[];
  const army=makeArmy(p,from,to,tv,gv); army.aux=av.map(commitAux);
  if(av.length) toast('盟軍'+av.map(x=>FACT[x.f].n).join('、')+'出兵助陣！');
  await fight(army,mode==='T');
  UI.sel=G.r[to].o===p?to:from; render();
}
async function moveDialog(from,to){
  const R=G.r[from],ids=gensAt(from,G.player);
  const pr=modal(`<h2 class="brush">移動：${RG[from].n} → ${RG[to].n}</h2><h4 class="sub brush">同行人物</h4><div class="gck">${genChecks(ids)}</div>
   <h4 class="sub brush">移動兵數 <b id="tv">${Math.round(R.t/2)}</b> ／ ${R.t}</h4><input class="range" type="range" id="tr" min="0" max="${R.t}" step="50" value="${Math.round(R.t/2)}">
   <div style="display:flex;gap:8px;margin-top:12px"><button class="btn pri" id="go">移動</button><button class="btn" data-close>取消</button></div>`);
  let tv=Math.round(R.t/2),gv=[];
  $('#sheet').addEventListener('input',()=>{tv=+$('#tr').value;$('#tv').textContent=tv;});
  $('#go').onclick=()=>{gv=picked();closeModal('go');};
  const r=await pr; if(!r) return; moveTroops(from,to,tv,gv); UI.mode=null;UI.tg=[];UI.sel=to; toast(`已移動 ${tv} 兵`); render();
}
async function fight(army,tactic){
  const df=G.r[army.to].o; let res;
  if(!army.daux) army.daux=auxOffers(df,army.f,army.to,true).map(commitAux);
  if(G.r[army.to].t<=0&&!gensAt(army.to,df).length){res={win:true,atkLeft:army.troops,defLeft:0,aF:{},dF:{}};}
  else if(tactic) res=await runTactical(army);
  else res=autoBattle(army);
  const msgs=applyBattle(army,res);
  const pWin=(army.f===G.player)===res.win;
  await modal(`<h2 class="brush" style="color:${pWin?'var(--mil)':'var(--seal)'}">${RG[army.to].n}之役・${pWin?'我方獲勝':'我方失利'}</h2>
   <div class="meta">${FACT[army.f].n}${(army.aux||[]).map(x=>'＋'+FACT[x.f].n).join('')}（攻）對 ${FACT[df].n}${(army.daux||[]).map(x=>'＋'+FACT[x.f].n).join('')}（守）</div>
   <p>攻方剩餘 ${res.atkLeft.toLocaleString()} 兵；守方剩餘 ${res.defLeft.toLocaleString()} 兵。${res.win?`${RG[army.to].n}由${FACT[army.f].n}占領。`:`${RG[army.to].n}守住了。`}</p>
   ${msgs.length?`<p class="note">${msgs.map(esc).join('、')}</p>`:''}<button class="btn pri" data-close>確定</button>`);
  render();
}

// ---- 事件卡 ----
async function showEvent(it){
  if(it.rand!=null){ const e=RANDOM_EVENTS[it.rand],o=G.r[it.r].o; resolveEvent(it);
    if(o===G.player) await modal(`<div class="meta">亂數事件・${RG[it.r].n}</div><h2 class="brush">${esc(e.t)}</h2><p>${esc(e.x)}</p><button class="btn pri" data-close>繼續</button>`);
    return; }
  const e=EVD[it.id],p=G.player,canChoose=e.o&&G.f[e.who].alive&&e.who===p;
  let chosen=null; if(e.o&&!canChoose) chosen=resolveEvent(it,null);
  const vh=f=>e.v&&e.v[f]?esc(e.v[f]):'（這一事件與此方關係不大。）';
  const html=`<div class="meta">${dateFull(e.dt)}・${esc(e.p)}</div><h2 class="brush">${esc(e.t)}</h2>
   <div class="evgrid"><div><p style="margin:.4em 0">${esc(e.x)}</p>
   <div class="views">${FKEYS.map(f=>`<button data-v="${f}" class="${f===p?'on':''}">${seal(f)}${FACT[f].n}</button>`).join('')}</div>
   <div class="view" id="vtext">${vh(p)}</div>
   ${canChoose?`<div class="opts">${e.o.map((o,i)=>`<button class="opt" data-o="${i}"><span class="tag ${o.h?'h':''}">${o.h?'史實':'架空'}</span><b>${esc(o.t)}</b><small>${esc(o.d)}</small></button>`).join('')}</div>`
    :`${chosen?`<div class="ai-chose">${FACT[e.who].n}的決定：<b>${esc(chosen.t)}</b>（${esc(chosen.d)}）</div>`:''}<div style="margin-top:14px"><button class="btn pri" data-o="-1">繼續</button></div>`}
   </div><aside class="world"><h4 class="brush">同期世界</h4><p style="margin:0">${esc(e.w||'—')}</p></aside></div>`;
  const pr=modal(html,{closable:false});
  $('#sheet').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{$('#sheet').querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('on',x===b));$('#vtext').innerHTML=vh(b.dataset.v);});
  $('#sheet').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>closeModal(+b.dataset.o));
  const o=await pr;
  if(canChoose) resolveEvent(it,o); else if(!e.o) resolveEvent(it,null);
  render();
}
function showEventRead(id){ const e=EVD[id],hh=G.hist.find(h=>h.id===id);
  modal(`<div class="meta">${dateFull(e.dt)}・${esc(e.p)}</div><h2 class="brush">${esc(e.t)}</h2><p>${esc(e.x)}</p>${FKEYS.filter(f=>e.v&&e.v[f]).map(f=>`<p style="font-size:14.5px">${seal(f)} ${esc(e.v[f])}</p>`).join('')}
   ${hh&&hh.c?`<p class="note">本局的決定：${esc(hh.c)}</p>`:''}<p class="hint">同期世界：${esc(e.w||'—')}</p><button class="btn" id="backH">返回年表</button>`).then(()=>{});
  $('#backH').onclick=showHist; }

// ---- 回合流程 ----
async function startTurn(){
  UI.busy=true; const q=beginTurn(); render();
  const df=(G.defects||[]).filter(o=>o.from===G.player||o.to===G.player);
  if(df.length){ render(); await modal(`<h2 class="brush" style="color:var(--seal)">人心離散</h2><div class="meta">${dateStr(G.turn).main}</div>${df.map(o=>`<p>${seal(o.to||o.from)} ${esc(o.m)}${o.to===G.player?'（加入我方）':''}</p>`).join('')}<p class="hint">人物忠誠低於40時可能離去。打勝仗、賞賜、維持充足的銀兩可以提升忠誠；戰敗、失地、欠餉會使忠誠下降。</p><button class="btn pri" data-close>確定</button>`); }
  for(const it of q){ try{ if(eventReady(it)) await showEvent(it); }catch(err){ console.error(err); } }
  UI.busy=false; render();
  if(G.turn===22&&G.player==='rep'&&G.flags.repSurvive) toast('民主國撐過了1895年！');
  if(G.flags.jpReturnAt&&!G.flags.jpReturned&&G.flags.jpReturnAt-G.turn>0) toast(`日本反攻倒數：剩${G.flags.jpReturnAt-G.turn}回合`);
}
// 來襲對話框的按鈕（委派）
$('#sheet').addEventListener('click',e=>{ if(e.target.id==='dT')closeModal('T'); if(e.target.id==='dA')closeModal('A');
  if(e.target.id==='jpWin'){ G.over=finalResult('expel'); closeModal('win'); setTimeout(()=>showEnding(G.over),50); }
  if(e.target.id==='jpGo'){ G.flags.jpReturnAt=G.turn+(G.turn<22?3:2); closeModal('go'); toast('日本反攻將在數回合後到來，請加緊整備！'); } });
async function endTurnFlow(){
  UI.busy=true; UI.mode=null;UI.tg=[]; $('#bEnd').disabled=true;
  const pend=aiPhase();
  for(const a of pend){ const o=G.r[a.to].o;
    if(o===a.f){G.r[a.to].t+=a.troops;a.gens.forEach(id=>{if(G.g[id].st==='march'){G.g[id].st='act';G.g[id].loc=a.to;}});continue;}
    if(o!==G.player){applyBattle(a,autoBattle(a));continue;}
    render(); a.daux=auxOffers(G.player,a.f,a.to,true).map(commitAux);
    const m=await modal(`<h2 class="brush" style="color:var(--seal)">${FACT[a.f].n}${(a.aux||[]).map(x=>'、'+FACT[x.f].n).join('')}來襲！</h2><div class="meta">${a.from?RG[a.from].n:'海上'} → ${RG[a.to].n}</div>
     <p>敵軍 ${a.troops.toLocaleString()} 兵${a.gens.length?'，由'+a.gens.map(i=>esc(GD[i].n)).join('、')+'率領':''}。我方守軍 ${G.r[a.to].t.toLocaleString()} 兵，城防 ${G.r[a.to].def}。</p>
     ${(a.aux||[]).length?`<p class="hint" style="color:var(--seal)">敵方盟軍：${a.aux.map(x=>FACT[x.f].n+' '+x.troops.toLocaleString()+'兵').join('、')}</p>`:''}
     ${a.daux.length?`<p class="note">盟軍來援：${a.daux.map(x=>FACT[x.f].n+'從'+RG[x.from].n+'派兵 '+x.troops.toLocaleString()).join('、')}</p>`:''}
     <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" id="dT">親自指揮防守</button><button class="btn" id="dA">自動結算</button></div>`,{closable:false});
    await fight(a,m==='T'); }
  render(); $('#bEnd').disabled=false;
  let over=endTurn(); UI.busy=false;
  if(over&&over.choice==='jpOut'){
    const c=await modal(`<div class="meta">${dateStr(G.turn).main}</div><h2 class="brush" style="color:var(--mil)">日軍被逐出台灣！</h2>
      <p>全島已無日軍據點。這是史實中未曾發生的局面。</p><p>你可以就此以「驅逐日軍」的架空結局獲得勝利；也可以繼續遊戲。但日本不會善罷甘休：數回合後，本國將派遣大軍從沿海兩路登陸反攻。若能再次將其擊退，將獲得「徹底驅逐」的勝利。</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" id="jpWin">接受勝利，結束遊戲</button><button class="btn" id="jpGo">繼續，迎戰日本反攻</button></div>`,{closable:false});
    void c; over=null; if(G.over) return;
  }
  if(over){ showEnding(over); return; }
  await startTurn();
  if(G.lastCounter){ const c=G.lastCounter; G.lastCounter=null; render(); await modal(`<div class="meta">${dateStr(G.turn).main}</div><h2 class="brush" style="color:var(--seal)">日本捲土重來</h2><p>日本本國派遣約${(c.big*1.5/10000).toFixed(1)}萬大軍，分兩路自${c.ports.map(r=>RG[r].n).join('、')}登陸反攻。日軍也重新與台灣各方宣戰（士紳除外）。</p><p class="hint">若能再次把日軍逐出全島，即獲得「徹底驅逐」的勝利。</p><button class="btn pri" data-close>迎戰</button>`); }
}
$('#bEnd').onclick=async()=>{
  if(UI.busy) return;
  try{ await endTurnFlow(); }
  catch(err){ console.error(err); toast('回合處理發生錯誤，已略過：'+(err&&err.message||err)); }
  finally{ UI.busy=false; $('#bEnd').disabled=false; try{render();}catch(e){} }
};

// ---- 戰棋介面 ----
let B=null;
Object.defineProperty(window,'__B',{get:()=>B,configurable:true});
function runTactical(army){
  return new Promise(resolve=>{
    const d=defForce(army.to),board=genBoard(army.to);
    const rA=[4,2,6,1,7,3,5,0,8],rD=[4,2,6,1,7,3,5,0,8],ca=RG[army.to].ter==='coast'?1:0,cd=RG[army.to].ter==='city'?12:13;
    const A=mkUnits('A',army.f,army.troops,army.gens,ca,board,null,rA,(army.aux||[]).length?6:8);
    (army.aux||[]).forEach((x,i)=>A.push(...mkUnits('A',x.f,x.troops,x.gens,ca+1,board,i,rA,3)));
    const Dd=mkUnits('D',d.f,d.troops,d.gens,cd,board,null,rD,(army.daux||[]).length?6:8);
    (army.daux||[]).forEach((x,i)=>Dd.push(...mkUnits('D',x.f,x.troops,x.gens,cd-1,board,i,rD,3)));
    B={fort:G.r[army.to].def,burned:0,vd:{},b:board,u:[...A,...Dd],round:1,ps:army.f===G.player?'A':'D',hold:RG[army.to].ter==='city',sel:null,army,resolve,startA:army.troops,startD:d.troops,df:d.f,busy:false,
      rid:army.to,wx:pickWeather(army.to),key:keyTile(board),keyHeld:0,lay:(typeof BF!=='undefined'&&BF[army.to])||null};
    { let wc=99; board.forEach(r=>r.forEach((c,x)=>{if(c==='W'||c==='G')wc=Math.min(wc,x);})); B.zc=wc<99?wc+1:11; }
    unstack(B);
    B.u.forEach(u=>{if(u.side==='D'&&G.r[army.to].def>0){u.max=u.tr;}});
    $('#btitle').textContent=B.lay?`${B.lay.name}之役`:`${RG[army.to].n}之役`; setBoardImg(army.to);
    battleIntro(B);
    $('#battle').classList.add('on'); B.used={};B.buff={}; updTsk();
    if(B.ps==='D'){ aiPhaseB('A').then(()=>{ if(!checkEndB()) {resetSide('D');drawB();} }); } else {resetSide('A');}
    B.startA=sideTotal(B,'A');B.startD=sideTotal(B,'D');
    drawB();
  });
}
function showHeal(list){ if(!list.length) return; drawB(); list.forEach(([u,h])=>{const e=document.getElementById('u_'+u.id); if(e) e.insertAdjacentHTML('beforeend',`<span class="dmg heal">+${h}</span>`);}); }
function resetSide(s){B.u.forEach(u=>{if(u.side===s){u.mv=0;u.at=0;u.done=u.tr<=0;u.boost=1;}}); updTsk();}
function uLabel(u){return u.g?GD[u.g].n[0]:UT[u.k].n[0];}
function drawB(hiMv=[],hiTg=[]){
  const bd=$('#board');let h='';
  for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const c=B.b[y][x];const mv=hiMv.some(([a,b])=>a===x&&b===y),tg=hiTg.some(t=>t.x===x&&t.y===y);
    const u=B.u.find(o=>o.tr>0&&o.x===x&&o.y===y),isKey=B.key&&B.key[0]===x&&B.key[1]===y;
    const tip=`${TT[c].n}${TT[c].d?'・防禦'+(TT[c].d>0?'+':'')+Math.round(TT[c].d*100)+'%':''}${TT[c].c<99?'・移動消耗'+TT[c].c:''}${TFX[c]?'・'+TFX[c]:''}${isKey?'・【要地】攻方連續佔領兩回合，守軍潰散':''}`;
    const bf=u&&B.buff&&B.buff[u.side]&&B.round<=B.buff[u.side].until?B.buff[u.side]:null;
    const sc=B.scorch&&B.scorch[x+','+y]>=B.round;
    h+=`<div class="cell ${c}${sc?' scorch':''}${mv?' mv':''}${tg?' tg':''}${isKey?' key':''}" data-x="${x}" data-y="${y}" title="${tip}"><span class="tl">${u?'':({P:'',F:'林',H:'丘',M:'山',R:'河',T:'村',W:'城',S:'海',X:'墟',D:'田',B:'橋',G:'門',C:'砲',A:'沙',Z:'崖',O:'塘'}[c])}</span>${isKey?'<i class="kflag" aria-hidden="true"></i>':''}${u?`<div class="unit${u.done&&u.side===B.ps&&!u.ai?' done':''}${u.ai&&u.side===B.ps?' ally':''}${B.sel===u?' sel':''}${u.boost>1?' charge':''}${bf&&bf.atk?' b-atk':''}${bf&&bf.def?' b-def':''}${u.g?' hasface':''}" id="u_${u.id}" style="--uc:${fcol(u.f)}" title="${esc(u.g?GD[u.g].n:UT[u.k].n)}">${u.g?`<span class="uface">${portrait(u.g,30)}</span><span class="ulab">${esc(uLabel(u))}</span>`:esc(uLabel(u))}<div class="hp"><i style="width:${Math.max(4,u.tr/u.max*100)}%"></i></div></div>`:''}</div>`;}
  bd.innerHTML=h;
  $('#bround').textContent=`第 ${B.round} ／ 12 回合・${B.wx}${B.keyHeld?'・要地失守'+B.keyHeld+'/2':''}`;
  const side=s=>B.u.filter(u=>u.side===s).map(u=>`<div class="ul">${u.g?portrait(u.g,22):'<span class="pzph"></span>'}${seal(u.f)}${esc(u.g?GD[u.g].n:'無名將校')}<small style="color:var(--ink3)">${UT[u.k].n}${u.ai&&u.side===B.ps?'・盟軍':''}</small><span>${u.tr>0?u.tr.toLocaleString():'潰散'}</span></div>`).join('');
  const s=B.sel;
  $('#bside').innerHTML=`<div class="card"><b class="brush">攻方・${FACT[B.army.f].n}</b>${side('A')}</div><div class="card"><b class="brush">守方・${FACT[B.df].n}</b>${side('D')}</div>
   ${s?(()=>{const c=B.b[s.y][s.x],fm=fortMul(B,s);return `<div class="card"><b>${esc(s.g?GD[s.g].n:'無名將校')}</b>・${UT[s.k].n}<br>移動${UT[s.k].mv}・射程${rgOf(s,B)}${rgOf(s,B)>UT[s.k].rg?'（高地+1）':''}・攻${UT[s.k].at}・防${UT[s.k].df}<br>所在：${TT[c].n}（地形防禦${TT[c].d>=0?'+':''}${Math.round(TT[c].d*100)}%${fm>1?`、城防+${Math.round((fm-1)*100)}%`:''}${HGT[c]?`、高度${HGT[c]}`:''}）${c==='T'?'<br>村庄補給：每回合回復兵力5%':''}</div>`;})():''}
   <div class="card"><b>戰術特技</b><br>${['A','D'].map(sd=>{const f=sideF(B,sd);return `${seal(f)} ${TSK[f].n}${B.used&&B.used[sd]?'（已用）':''}：${TSK[f].d}`;}).join('<br>')}</div>
   <div class="card"><b>戰場</b>　${B.lay?esc(B.lay.name):RG[B.army.to].n}・城防 ${B.fort}・天候 <b>${B.wx}</b>（${WX[B.wx].d}）${B.lay?`<br><small style="color:var(--ink3)">${esc(B.lay.note)}</small>`:''}
   <br>守方在城牆、城門、砲台格防禦+${Math.round(B.fort/1.5)}%，在防區（第${B.zc+1}列起）防禦+${Math.round(B.fort/3)}%。高處攻低處每級+15%，仰攻-12%；射擊部隊在高地射程+1。
   <br><b>要地</b>（旗幟格）：攻方連續兩回合佔領，守軍潰散；佔領期間攻方攻擊+10%。
   <br>${[...new Set(B.b.flat())].filter(c=>TFX[c]).map(c=>`${TT[c].n}：${TFX[c]}`).join('<br>')}${B.burned?`<br>已焚毀村庄${B.burned}處，戰後地方開發與民心下降。`:''}</div>
   <div class="card hint" style="margin:0">點選我方單位→藍格移動→紅格攻擊。盟軍（虛線框）由電腦指揮，在你結束行動後行動。相鄰為近戰（敵方反擊），隔格為射擊（無反擊）。林、丘、城牆提供防禦。己方兵力低於兩成即潰敗；12回合內未分勝負，守方獲勝。</div>`;
}
$('#board').addEventListener('click',e=>{
  if(!B||B.busy) return; const c=e.target.closest('.cell'); if(!c) return; const x=+c.dataset.x,y=+c.dataset.y;
  const u=B.u.find(o=>o.tr>0&&o.x===x&&o.y===y);
  if(B.skMode){ const f=sideF(B,B.ps),k=TSK[f].tgt;
    if(k==='cell'||(k==='own'&&u&&u.side===B.ps&&!u.ai)){ B.skMode=null; const ag=k==='cell'?[x,y]:u; const r=tskUse(B,B.ps,ag); toast(`「${TSK[f].n}」：${r.m}`); B.busy=true; fxSkill(f,B.ps,r,ag).then(()=>{ B.busy=false; showHits(r.hits); if(!checkEndB()){ if(k==='own'){B.sel=u;setTimeout(showSel,450);} updTsk(); } }); }
    else toast(k==='own'?'請點選我方單位':'請點選一格');
    return; }
  if(u&&u.side===B.ps&&!u.ai&&!u.done){ B.sel=u; showSel(); return; }
  const s=B.sel; if(!s) return;
  if(u&&u.side!==B.ps&&!s.at&&targets(B,s).includes(u)){ attackB(s,u).then(()=>{B.sel=null;if(!checkEndB())drawB();}); return; }
  if(!u&&!s.mv&&reach(B,s).some(([a,b])=>a===x&&b===y)){ s.x=x;s.y=y;s.mv=1; if(!targets(B,s).length){s.done=true;B.sel=null;drawB();} else showSel(); return; }
});
function showHits(h){ drawB(); h.forEach(([u,k])=>{const e=document.getElementById('u_'+u.id); if(e){e.classList.add('hit');e.insertAdjacentHTML('beforeend',`<span class="dmg">-${k}</span>`);}}); }
function updTsk(){ if(!B) return; const f=sideF(B,B.ps),w=tskCan(B,B.ps),b=$('#bbSk'); b.textContent=`戰術：${TSK[f].n}${w?'（'+w+'）':''}`; b.disabled=!!w; b.title=TSK[f].d; }
$('#bbSk').onclick=()=>{ if(!B||B.busy) return; const f=sideF(B,B.ps),t=TSK[f]; if(tskCan(B,B.ps)) return;
  if(!t.tgt){ const r=tskUse(B,B.ps); toast(`「${t.n}」：${r.m}`); B.busy=true; fxSkill(f,B.ps,r).then(()=>{ B.busy=false; showHits(r.hits); if(!checkEndB()){updTsk();drawB();} }); return; }
  B.skMode=t.tgt; toast(t.tgt==='cell'?'請點選砲擊中心格（3×3範圍）':'請點選要衝鋒的我方單位'); };
function showSel(){const s=B&&B.sel; if(!s) return;drawB(s.mv?[]:reach(B,s),s.at?[]:targets(B,s));}

// ---- 戰棋動畫 ----
const RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVGNS='http://www.w3.org/2000/svg';
function fxSvg(){ const sv=$('#fx'),bx=$('#bbox').getBoundingClientRect(); sv.setAttribute('viewBox',`0 0 ${bx.width} ${bx.height}`); return sv; }
function cc(x,y){ const c=$(`#board .cell[data-x="${x}"][data-y="${y}"]`),bx=$('#bbox').getBoundingClientRect(); if(!c) return [0,0,40]; const r=c.getBoundingClientRect(); return [r.left-bx.left+r.width/2,r.top-bx.top+r.height/2,r.width]; }
function mk(tag,at,par){ const e=document.createElementNS(SVGNS,tag); for(const k in at)e.setAttribute(k,at[k]); (par||$('#fx')).appendChild(e); return e; }
function tween(ms,fn){ return new Promise(res=>{ if(RM){fn(1);res();return;} const t0=performance.now(); const step=now=>{ const p=Math.min(1,(now-t0)/ms); fn(p); if(p<1)requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); }
const wait=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
const lerp=(a,b,p)=>a+(b-a)*p;
function flash(x,y,r,col,ms=260){ const c=mk('circle',{cx:x,cy:y,r:2,fill:col}); return tween(ms,p=>{c.setAttribute('r',2+r*p);c.setAttribute('opacity',1-p);}).then(()=>c.remove()); }
function puff(x,y,cs){ for(let i=0;i<3;i++){ const c=mk('circle',{cx:x+(Math.random()-.5)*cs*.3,cy:y+(Math.random()-.5)*cs*.3,r:2,fill:'#bfae8a'}); tween(420,p=>{c.setAttribute('r',2+cs*.22*p);c.setAttribute('opacity',.8*(1-p));}).then(()=>c.remove()); } return wait(200); }
async function fxShot(A,T){ const [x1,y1,cs]=cc(A.x,A.y),[x2,y2]=cc(T.x,T.y); flash(x1,y1,cs*.6,'#ffe08a',240); flash(x1,y1,cs*.3,'#ffffff',160);
  const shots=[0,1,2].map(i=>wait(i*70).then(()=>{ const gl=mk('line',{stroke:'#5a2a00','stroke-width':6,'stroke-linecap':'round',opacity:.35}),ln=mk('line',{stroke:'#fffbe0','stroke-width':3,'stroke-linecap':'round'}); const ox=(Math.random()-.5)*cs*.25,oy=(Math.random()-.5)*cs*.25;
    return tween(240,p=>{const a=Math.max(0,p-.25);[gl,ln].forEach(l=>{l.setAttribute('x1',lerp(x1,x2+ox,a));l.setAttribute('y1',lerp(y1,y2+oy,a));l.setAttribute('x2',lerp(x1,x2+ox,p));l.setAttribute('y2',lerp(y1,y2+oy,p));});}).then(()=>{ln.remove();gl.remove();}); }));
  await Promise.all(shots); await puff(x2,y2,cs); }
async function fxArrow(A,T){ const [x1,y1,cs]=cc(A.x,A.y),[x2,y2]=cc(T.x,T.y),h=Math.hypot(x2-x1,y2-y1)*.35;
  const g=mk('g',{}); mk('line',{x1:-cs*.32,y1:0,x2:cs*.16,y2:0,stroke:'#2b1d10','stroke-width':3},g); mk('path',{d:`M${cs*.26} 0 L${cs*.08} -${cs*.09} L${cs*.08} ${cs*.09}Z`,fill:'#2b1d10'},g); mk('path',{d:`M${-cs*.32} 0 l${-cs*.08} -${cs*.07} M${-cs*.32} 0 l${-cs*.08} ${cs*.07}`,stroke:'#a8322a','stroke-width':2.5},g);
  await tween(380,p=>{const x=lerp(x1,x2,p),y=lerp(y1,y2,p)-h*4*p*(1-p),dx=x2-x1,dy=(y2-y1)-h*4*(1-2*p);g.setAttribute('transform',`translate(${x},${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`);});
  g.remove(); await flash(x2,y2,cs*.25,'#8a5a2c',200); }
async function fxShell(A,T,from){ const [x1,y1,cs]=from||cc(A.x,A.y),[x2,y2]=cc(T.x!=null?T.x:T[0],T.y!=null?T.y:T[1]),h=Math.max(cs*1.5,Math.hypot(x2-x1,y2-y1)*.5);
  if(!from) flash(x1,y1,cs*.45,'#ffcf6a',260);
  const b=mk("circle",{r:cs*.14,fill:"#2b2016",stroke:"#f2e8cc","stroke-width":1.5}); let last=0;
  await tween(520,p=>{const x=lerp(x1,x2,p),y=lerp(y1,y2,p)-h*4*p*(1-p);b.setAttribute('cx',x);b.setAttribute('cy',y);
    if(p-last>.08){last=p;const sm=mk('circle',{cx:x,cy:y,r:cs*.06,fill:'#9a8f80',opacity:.6});tween(500,q=>{sm.setAttribute('r',cs*(.06+.12*q));sm.setAttribute('opacity',.6*(1-q));}).then(()=>sm.remove());}});
  b.remove(); await boom(x2,y2,cs); }
async function boom(x,y,cs){ flash(x,y,cs*1.1,'#ff8a2a',420); flash(x,y,cs*.7,'#fff2b0',260); for(let i=0;i<4;i++){const sm=mk('circle',{cx:x+(Math.random()-.5)*cs*.6,cy:y+(Math.random()-.5)*cs*.4,r:cs*.2,fill:'#6b5e50',opacity:.55});tween(800,q=>{sm.setAttribute('r',cs*(.2+.35*q));sm.setAttribute('cy',+sm.getAttribute('cy')-0.6);sm.setAttribute('opacity',.55*(1-q));}).then(()=>sm.remove());}
  const ring=mk('circle',{cx:x,cy:y,r:4,fill:'none',stroke:'#7a2a14','stroke-width':4}); tween(460,p=>{ring.setAttribute('r',4+cs*1.1*p);ring.setAttribute('opacity',1-p);}).then(()=>ring.remove());
  for(let i=0;i<7;i++){const a=Math.random()*Math.PI*2,l=mk('line',{stroke:'#3a2a1c','stroke-width':2,'stroke-linecap':'round'});tween(380,p=>{const r1=cs*.15+cs*.6*p,r2=r1+cs*.12;l.setAttribute('x1',x+Math.cos(a)*r1);l.setAttribute('y1',y+Math.sin(a)*r1);l.setAttribute('x2',x+Math.cos(a)*r2);l.setAttribute('y2',y+Math.sin(a)*r2);l.setAttribute('opacity',1-p);}).then(()=>l.remove());}
  await wait(380); }
async function fxMelee(A,T){ const [x1,y1,cs]=cc(A.x,A.y),[x2,y2]=cc(T.x,T.y),el=document.getElementById('u_'+A.id);
  if(el&&!RM) el.animate([{transform:'translate(0,0)'},{transform:`translate(${(x2-x1)*.45}px,${(y2-y1)*.45}px)`},{transform:'translate(0,0)'}],{duration:360,easing:'ease-in-out'});
  await wait(170);
  const r=cs*.5,sl0=mk('path',{d:`M${x2-r} ${y2-r*.6} Q${x2} ${y2-r*1.1} ${x2+r} ${y2+r*.2}`,fill:'none',stroke:'#3a1a08','stroke-width':8,'stroke-linecap':'round',opacity:.35}),sl=mk('path',{d:`M${x2-r} ${y2-r*.6} Q${x2} ${y2-r*1.1} ${x2+r} ${y2+r*.2}`,fill:'none',stroke:'#fffbe8','stroke-width':5,'stroke-linecap':'round'}); const L=r*3; sl.setAttribute('stroke-dasharray',L);
  for(let i=0;i<5;i++){const a=Math.random()*Math.PI*2,sp=mk('line',{stroke:'#ffd34d','stroke-width':2});tween(260,p=>{const d=cs*(.1+.35*p);sp.setAttribute('x1',x2+Math.cos(a)*d*.6);sp.setAttribute('y1',y2+Math.sin(a)*d*.6);sp.setAttribute('x2',x2+Math.cos(a)*d);sp.setAttribute('y2',y2+Math.sin(a)*d);sp.setAttribute('opacity',1-p);}).then(()=>sp.remove());}
  sl0.setAttribute('stroke-dasharray',L); await tween(240,p=>{[sl,sl0].forEach(e=>e.setAttribute('stroke-dashoffset',L*(1-p)));sl.setAttribute('opacity',p<.7?1:(1-p)/.3);}); sl.remove(); sl0.remove(); }
async function fxAttack(A,T){ if(!$('#battle').classList.contains('on')) return; fxSvg(); const d=dist(A,T);
  try{ if(d<=1) await fxMelee(A,T); else if(A.k==='jpA') await fxShell(A,T); else if(A.f==='abo') await fxArrow(A,T); else await fxShot(A,T); }catch(e){} }
async function fxBurn(x,y){ const [cx,cy,cs]=cc(x,y); for(let i=0;i<6;i++){ const f=mk('ellipse',{cx:cx+(Math.random()-.5)*cs*.6,cy:cy+cs*.2,rx:cs*.1,ry:cs*.18,fill:i%2?'#ff7a1a':'#ffcc33'}); tween(600,p=>{f.setAttribute('cy',cy+cs*.2-cs*.5*p);f.setAttribute('opacity',1-p);}).then(()=>f.remove()); await wait(60);} await wait(300); }
// ---- 戰術特技演出 ----
function shake(px,ms){ const el=$('#bbox'); if(RM||!el.animate) return; const k=[];for(let i=0;i<8;i++)k.push({transform:`translate(${(Math.random()-.5)*px*2}px,${(Math.random()-.5)*px*2}px)`});k.push({transform:'none'}); el.animate(k,{duration:ms||420}); }
async function fxBanner(title,f,sub){ const bx=$('#bbox'); if(!bx) return; const d=document.createElement('div'); d.className='cutin'; d.style.setProperty('--fc',fcol(f));
  d.innerHTML=`<div class="ci-band"></div><div class="ci-seal">${esc(FACT[f].n[0])}</div><div class="ci-t brush">${esc(title)}</div>${sub?`<div class="ci-s">${esc(sub)}</div>`:''}`; bx.appendChild(d);
  await wait(RM?300:1050); d.classList.add('out'); await wait(RM?0:260); d.remove(); }
function scorch(x,y){ const c=$(`#board .cell[data-x="${x}"][data-y="${y}"]`); B.scorch=B.scorch||{}; B.scorch[x+','+y]=B.round+1; if(c) c.classList.add('scorch'); }
function glowCell(x,y,col,ms){ const [cx,cy,cs]=cc(x,y),r=mk('rect',{x:cx-cs/2,y:cy-cs/2,width:cs,height:cs,fill:col,opacity:0}); return tween(ms||500,p=>r.setAttribute('opacity',Math.sin(p*Math.PI)*.55)).then(()=>r.remove()); }
async function fxSkill(f,side,r,arg){ if(!$('#battle').classList.contains('on')) return; fxSvg(); const mine=B.u.filter(u=>u.side===side&&u.tr>0);
  try{
  await fxBanner(TSK[f].n,f,{jp:'三乘三範圍砲擊',rep:'黑旗所指，一往無前',mil:'月黑風高，趁夜突襲',abo:'山林即是獵場',gen:'散財犒軍，眾志成城'}[f]); fxSvg();
  if(f==='jp'){ const [x,y]=arg,bx=$('#bbox').getBoundingClientRect(),cs=cc(0,0)[2]; const src=side==='A'?[-cs,cc(0,y)[1]-cs*2,cs]:[bx.width+cs,cc(BW-1,y)[1]-cs*2,cs];
    const [cx,cy]=cc(x,y),ret=mk('g',{}); mk('rect',{x:cx-cs*1.5,y:cy-cs*1.5,width:cs*3,height:cs*3,fill:'rgba(160,30,20,.18)',stroke:'#b3261e','stroke-width':3,'stroke-dasharray':'8 5'},ret);
    mk('line',{x1:cx-cs*1.8,y1:cy,x2:cx+cs*1.8,y2:cy,stroke:'#b3261e','stroke-width':2},ret); mk('line',{x1:cx,y1:cy-cs*1.8,x2:cx,y2:cy+cs*1.8,stroke:'#b3261e','stroke-width':2},ret);
    await tween(500,p=>ret.setAttribute('opacity',p<.5?p*2:1)); 
    const cells=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<BW&&b<BH)cells.push([a,b]);} cells.sort(()=>Math.random()-.5);
    await Promise.all(cells.map((c,i)=>wait(i*120).then(()=>fxShell(null,c,src)).then(()=>{shake(7,300);scorch(c[0],c[1]);})));
    ret.remove(); }
  if(f==='rep'){ const u=arg,[x,y,cs]=cc(u.x,u.y); const fl=mk('g',{}); mk('line',{x1:x+cs*.35,y1:y+cs*.4,x2:x+cs*.35,y2:y-cs*1.2,stroke:'#3b2a1a','stroke-width':3},fl);
    const flag=mk('path',{fill:'#14110e',stroke:'#c0392b','stroke-width':1.5},fl);
    await tween(900,p=>{const w=Math.sin(p*18)*cs*.08;flag.setAttribute('d',`M${x+cs*.35} ${y-cs*1.2} q${cs*.4} ${w} ${cs*.85} 0 l0 ${cs*.55} q${-cs*.45} ${-w} ${-cs*.85} 0Z`);fl.setAttribute('transform',`translate(0 ${(1-Math.min(1,p*3))*cs*.6})`);});
    for(let i=0;i<3;i++){ const ring=mk('circle',{cx:x,cy:y,r:cs*.3,fill:'none',stroke:'#c0392b','stroke-width':4}); tween(450,p=>{ring.setAttribute('r',cs*(.3+.6*p));ring.setAttribute('opacity',1-p);}).then(()=>ring.remove()); await wait(120);}
    const dir=side==='A'?1:-1; for(let i=0;i<7;i++){ const yy=y+(Math.random()-.5)*cs, l=mk('line',{stroke:'#7d1b12','stroke-width':2,opacity:.8}); tween(380,p=>{l.setAttribute('x1',x-dir*cs*(1.4-p));l.setAttribute('x2',x-dir*cs*(1.0-p*1.2));l.setAttribute('y1',yy);l.setAttribute('y2',yy);l.setAttribute('opacity',.8*(1-p));}).then(()=>l.remove()); }
    const t=mk('text',{x,y:y-cs*.55,'text-anchor':'middle','font-size':cs*.55,'font-weight':900,fill:'#7d1b12',stroke:'#fbf3e0','stroke-width':1,'font-family':'LXGW WenKai TC,serif'}); t.textContent='衝！'; await tween(600,p=>{t.setAttribute('y',y-cs*.55-cs*.3*p);t.setAttribute('opacity',p<.6?1:(1-p)/.4);}); t.remove(); fl.remove(); }
  if(f==='mil'){ const bx=$('#bbox').getBoundingClientRect(),ov=mk('rect',{x:0,y:0,width:bx.width,height:bx.height,fill:'#0d1a33'}); const mo=mk('circle',{cx:bx.width-50,cy:46,r:22,fill:'#f5e9a8'}),mc=mk('circle',{cx:bx.width-40,cy:40,r:20,fill:'#0d1a33'});
    const torches=mine.map(u=>{const [x,y,cs]=cc(u.x,u.y);return mk('circle',{cx:x,cy:y,r:cs*.55,fill:'url(#torch)'});});
    if(!$('#fx defs')){ $('#fx').insertAdjacentHTML('afterbegin','<defs><radialGradient id="torch"><stop offset="0" stop-color="#ffd36b" stop-opacity=".9"/><stop offset=".5" stop-color="#ff8a2a" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient></defs>'); }
    await tween(1300,p=>{const o=p<.3?p/.3*.62:p>.8?(1-p)/.2*.62:.62;ov.setAttribute('opacity',o);mo.setAttribute('opacity',o*1.6);mc.setAttribute('opacity',o*1.6);torches.forEach((t,i)=>t.setAttribute('opacity',(o*1.5)*(0.8+0.2*Math.sin(p*40+i))));});
    ov.remove(); mo.remove(); mc.remove(); torches.forEach(t=>t.remove()); }
  if(f==='abo'){ const srcs=[...new Set(r.hits.map(h=>h[2]))]; await Promise.all(srcs.map(u=>glowCell(u.x,u.y,'#2f6b2a',600)));
    srcs.forEach(u=>{const [x,y,cs]=cc(u.x,u.y);for(let i=0;i<6;i++){const lf=mk('ellipse',{cx:x,cy:y,rx:cs*.08,ry:cs*.04,fill:i%2?'#4e7a2e':'#86a34a'});const a=Math.random()*Math.PI*2,rr=cs*(.4+Math.random()*.5);tween(700,p=>{lf.setAttribute('cx',x+Math.cos(a+p*3)*rr*p);lf.setAttribute('cy',y+Math.sin(a+p*3)*rr*p);lf.setAttribute('opacity',1-p);}).then(()=>lf.remove());}});
    await Promise.all(r.hits.map(([t,k,u],i)=>wait(i*90).then(()=>Promise.all([fxArrow(u,t),wait(60).then(()=>fxArrow(u,t)),wait(120).then(()=>fxArrow(u,t))])))); }
  if(f==='gen'){ await Promise.all(mine.map(u=>{const [x,y,cs]=cc(u.x,u.y);const sh=mk('circle',{cx:x,cy:y,r:cs*.2,fill:'none',stroke:'#e8c44a','stroke-width':3});
      tween(700,p=>{sh.setAttribute('r',cs*(.2+.35*p));sh.setAttribute('opacity',1-p*.6);}).then(()=>sh.remove());
      return Promise.all([0,1,2,3,4,5].map(i=>{const c=mk('circle',{cx:x+(Math.random()-.5)*cs*.6,cy:y,r:cs*.07,fill:'#e8c44a',stroke:'#8a6a12','stroke-width':1});const vx=(Math.random()-.5)*cs*.8;return wait(i*70).then(()=>tween(700,p=>{c.setAttribute('cx',+c.getAttribute('cx')+vx*.02);c.setAttribute('cy',y-cs*.9*Math.sin(p*Math.PI)+cs*.3*p);c.setAttribute('opacity',1-p*p);})).then(()=>c.remove());}));})); }
  }catch(e){} }

async function attackB(a,t){ await fxAttack(a,t); return new Promise(r=>{ const res=doAttack(B,a,t); drawB();
  if(res.back){ const el=document.getElementById('u_'+t.id); if(el&&!RM) el.animate([{transform:'translate(0,0)'},{transform:`translate(${(a.x-t.x)*14}px,${(a.y-t.y)*14}px)`},{transform:'translate(0,0)'}],{duration:260}); }
  const el1=document.getElementById('u_'+t.id); if(el1){el1.classList.add('hit');el1.insertAdjacentHTML('beforeend',`<span class="dmg">-${res.dmg}</span>`);}
  if(res.back){const el2=document.getElementById('u_'+a.id);if(el2)el2.insertAdjacentHTML('beforeend',`<span class="dmg">-${res.back}</span>`);}
  if(res.burn){ toast('村庄在戰火中焚毀！'); fxSvg(); fxBurn(res.burn[0],res.burn[1]); setTimeout(()=>drawB(),530); }
  setTimeout(r,520); }); }
let tileOn=true; try{tileOn=localStorage.getItem('yiwei_tiles')!=='0';}catch(e){}
function setBoardImg(rid){ const bd=$('#board'); bd.style.backgroundImage=''; bd.classList.remove('photo');
  if(typeof BF==='undefined'||!BF[rid]) return; const src=(window.BF_BASE||'bf/')+rid+'.webp',im=new Image();
  im.onload=()=>{ if(B&&B.rid===rid){ bd.style.backgroundImage=`url(${src})`; applyTile(); } }; im.src=src; }
function applyTile(){ const bd=$('#board'),has=!!bd.style.backgroundImage; bd.classList.toggle('photo',tileOn&&has); bd.classList.toggle('tiled',tileOn&&!has); $('#bbTile').textContent=(tileOn?'戰場圖':'地形格')+'（切換）'; }
applyTile();
$('#bbTile').onclick=()=>{ tileOn=!tileOn; try{localStorage.setItem('yiwei_tiles',tileOn?'1':'0');}catch(e){} applyTile(); };
function unstack(B){ const occ=new Set(); B.u.forEach(u=>{ let k=u.x+','+u.y; if(!occ.has(k)&&TT[B.b[u.y][u.x]].c<99){occ.add(k);return;}
  let best=null,bd=99; for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){ if(occ.has(x+','+y)||TT[B.b[y][x]].c>=99) continue; const d=Math.abs(x-u.x)*1.5+Math.abs(y-u.y); if(d<bd){bd=d;best=[x,y];} }
  if(best){u.x=best[0];u.y=best[1];} occ.add(u.x+','+u.y); }); }
async function roundKey(){ const r=keyCheck(B); if(!r) return false; const [x,y]=B.key;
  if(r==='held'){ toast('攻方佔領要地！若下回合仍未奪回，守軍將潰散'); await fxBanner('要地告急',B.df,'若下回合結束仍被佔領，守軍潰散'); return false; }
  toast('要地失守，守軍全線潰散！'); await fxBanner('要地陷落',B.army.f,'守軍全線潰散'); B.u.forEach(u=>{if(u.side==='D')u.tr=Math.round(u.tr*0.75);}); finishB(true); return true; }
function battleIntro(B){ const ov=$('#bIntro'); if(!ov) return; ov.innerHTML=`<div class="bi-in"><div class="bi-t brush">${esc(B.lay?B.lay.name:RG[B.rid].n)}之役</div><div class="bi-s">${dateStr(G.turn).main}・天候 ${B.wx}</div>${B.lay?`<p>${esc(B.lay.note)}</p>`:''}<p class="bi-w">${WX[B.wx].d}</p><button class="btn pri" id="bIntroGo">開戰</button></div>`;
  ov.classList.add('on'); $('#bIntroGo').onclick=()=>ov.classList.remove('on'); }
$('#bbWait').onclick=()=>{if(B&&B.sel){B.sel.done=true;B.sel=null;drawB();}};
$('#bbEnd').onclick=async()=>{ if(!B||B.busy) return; B.busy=true; B.sel=null;
  const other=B.ps==='A'?'D':'A';
  if(B.ps==='A'){ await aiPhaseB('A',true); if(checkEndB())return; await aiPhaseB('D'); if(checkEndB())return; if(await roundKey())return; B.round++; if(B.round>12){finishB(false);return;} showHeal(supplyB(B)); resetSide('A'); }
  else { await aiPhaseB('D',true); if(checkEndB())return; if(await roundKey())return; B.round++; if(B.round>12){finishB(false);return;} showHeal(supplyB(B)); await aiPhaseB('A'); if(checkEndB())return; resetSide('D'); }
  B.busy=false; drawB(); void other; };
async function aiPhaseB(side,allyOnly){ B.busy=true; B.u.forEach(u=>{if(u.side===side&&(!allyOnly||u.ai)){u.mv=0;u.at=0;u.done=u.tr<=0;u.boost=1;}});
  if(!allyOnly){ const arg=tskAI(B,side); if(arg){ const f=sideF(B,side),r=tskUse(B,side,arg); toast(`${FACT[f].n}發動「${TSK[f].n}」：${r.m}`); await fxSkill(f,side,r,arg); showHits(r.hits); await new Promise(z=>setTimeout(z,450)); if(endState()!==null){B.busy=false;return;} } }
  for(const u of B.u.filter(x=>x.side===side&&x.tr>0&&(!allyOnly||x.ai))){ if(u.tr<=0) continue;
    let act=aiStep(B,u); if(!act) break;
    if(act.move){u.x=act.move[0];u.y=act.move[1];drawB();await new Promise(r=>setTimeout(r,180));const t=targets(B,u);if(t.length){t.sort((a,b)=>a.tr-b.tr);act={atk:t[0]};}}
    if(act.atk){await attackB(u,act.atk); if(endState()!==null) break;} }
  B.busy=false; }
function endState(){ const a=sideTotal(B,'A'),d=sideTotal(B,'D'); if(d<=0||d<B.startD*0.2) return true; if(a<=0||a<B.startA*0.2) return false; return null; }
function checkEndB(){ const s=endState(); if(s===null) return false; finishB(s); return true; }
function finishB(attWin){ const res=battleResult(B,attWin); $('#battle').classList.remove('on'); const r=B.resolve; B=null; r(res); }
$('#bbAuto').onclick=()=>{ if(!B||B.busy) return; const pw=s=>B.u.filter(u=>u.side===s&&u.tr>0).reduce((t,u)=>t+u.tr*UT[u.k].at*ldMul(u)*cellMul(u,B.b[u.y][u.x]).a*(s==='D'?1+G.r[B.army.to].def/125:1),0);
  const a=pw('A')*rnd(.85,1.15),d=pw('D')*rnd(.85,1.15),r=a/(a+d),win=r>0.5;
  B.u.forEach(u=>{u.tr=Math.round(u.tr*(1-(u.side==='A'?(1-r):r)*0.55*(u.side==='A'?(win?1:1.3):(win?1.3:1))));});
  finishB(win); };
$('#bbRetreat').onclick=()=>{ if(!B||B.busy) return; B.u.forEach(u=>{if(u.side===B.ps)u.tr=Math.round(u.tr*0.85);}); finishB(B.ps==='D'); };

// ---- 各式面板 ----
$('#bSkill').onclick=showSkill;
$('#bItem').onclick=showItems;
function showItems(){ const p=G.player,T=G.f[p].items||[],sh=shopList(),gens=Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f===p);
  const eq=gens.filter(id=>(G.g[id].it||[]).length);
  const pr=modal(`<h2 class="brush">寶物</h2><p class="hint">寶物可提升人物的統率、武勇、智略或聲望，每人最多持有兩件。賜予寶物時忠誠+8，收回則忠誠-10。人物戰死或被俘時，所持寶物會被對方繳獲。</p>
   <h4 class="sub brush">庫藏</h4>${T.length?T.map((k,i)=>`<div class="gl" style="flex-wrap:wrap"><b>${esc(ITEMS[k].n)}</b><small>${itemTxt(k)}</small><span class="st"><select data-eqs="${i}" style="min-height:34px;font:inherit;font-size:14px;max-width:150px">${gens.filter(id=>(G.g[id].it||[]).length<2).map(id=>`<option value="${id}">${esc(GD[id].n)}（${G.g[id].loc?RG[G.g[id].loc].n:''}）</option>`).join('')}</select> <button class="btn" data-eq="${i}" style="min-height:34px;padding:2px 10px">賜予</button></span><small style="width:100%;color:var(--ink3)">${esc(ITEMS[k].d)}</small></div>`).join(''):'<p class="hint">庫藏是空的。</p>'}
   <h4 class="sub brush">已配戴</h4>${eq.length?eq.map(id=>`<div class="gl">${seal(p)}<b>${esc(GD[id].n)}</b><small>${G.g[id].it.map(k=>esc(ITEMS[k].n)+'（'+itemTxt(k)+'）').join('、')}</small></div>`).join(''):'<p class="hint">尚無。</p>'}
   <h4 class="sub brush">洋行（每4回合換貨）</h4>${sh.length?sh.map(k=>{const it=ITEMS[k],no=it.only&&!it.only.includes(p),pr=p==='gen'?Math.round(it.price*0.8):it.price;return `<div class="gl" style="flex-wrap:wrap"><b>${esc(it.n)}</b><small>${itemTxt(k)}</small><span class="st"><button class="btn" data-buy="${k}" ${no||G.f[p].gold<pr?'disabled':''} style="min-height:34px;padding:2px 10px">${no?'不賣給本勢力':'購買 銀'+pr}</button></span><small style="width:100%;color:var(--ink3)">${esc(it.d)}</small></div>`;}).join(''):'<p class="hint">洋行目前沒有貨。</p>'}
   ${p==='gen'?'<p class="hint">士紳與洋行熟識，購買打八折。</p>':''}<p class="hint">傳說中的寶物無法購買，只能在各地偶然發現，或從敵方繳獲。</p>`);
  $('#sheet').querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const i=+b.dataset.eq,sel=$('#sheet').querySelector(`[data-eqs="${i}"]`);if(!sel||!sel.value){toast('沒有可賜予的人物');return;}const r=equipItem(p,sel.value,T[i]);toast(r.m);render();showItems();});
  $('#sheet').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const r=buyItem(p,b.dataset.buy);toast(r.m);renderBar();showItems();});
  return pr; }
function showSkill(){ const p=G.player,S=SKILLS[p],F=G.f[p],ready=skillReady(p),T=skillTargets(p);
  const lab=t=>t.r?`${RG[t.r].n}（${FACT[G.r[t.r].o].n}・兵${G.r[t.r].t.toLocaleString()}${p==='mil'?'・可得兵約'+(G.r[t.r].pop*25).toLocaleString()+'・勝算'+oddsText(estRatio('mil',G.r[t.r].pop*25,[],t.r,false)*1.5)[0]:''}）`:t.f?FACT[t.f].n:'立即發動';
  const pr=modal(`<h2 class="brush">${seal(p)} 陣營特技</h2>
   <h4 class="sub brush">主動・${S.a.n}</h4><p>${S.a.d}</p>
   <p class="hint">花費：${p==='abo'?'彈藥10（目前'+(F.arms||0)+'）或銀100':S.a.cost?'銀'+S.a.cost:'無'}・冷卻${S.a.cd}回合・${ready?'<b style="color:var(--mil)">可使用</b>':'<b style="color:var(--seal)">冷卻中，第'+((F.cd||0)+1)+'回合可再使用</b>'}</p>
   ${ready?(T.length?`<div class="glist">${T.map((t,i)=>`<button class="gl" data-sk="${i}"><b>${esc(lab(t))}</b><span class="st">發動 ▸</span></button>`).join('')}</div>`:'<p class="hint">目前沒有可用的目標。</p>'):''}
   <h4 class="sub brush">被動・${S.p.n}</h4><p>${S.p.d}</p>
   <h4 class="sub brush">各方特技</h4>${FKEYS.filter(f=>f!==p).map(f=>`<p style="font-size:14px">${seal(f)} <b>${SKILLS[f].a.n}</b>／${SKILLS[f].p.n}：${SKILLS[f].a.d}</p>`).join('')}`);
  $('#sheet').querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const t=T[+b.dataset.sk];const r=useSkill(p,t.r||t.f||undefined);toast(r.m);closeModal();render();});
  return pr; }
$('#bGens').onclick=()=>showGens(G.player);
function showGens(f){ const ids=GENS.filter(g=>G.g[g.id].f===f&&G.g[g.id].st!=='wait').map(g=>g.id);
  modal(`<h2 class="brush">人物列傳</h2><div class="tabs">${FKEYS.map(k=>`<button data-tf="${k}" class="${k===f?'on':''}">${FACT[k].n}</button>`).join('')}</div>
   <div class="scroll"><table class="tbl"><thead><tr><th>姓名</th><th>統</th><th>武</th><th>智</th><th>望</th><th>忠</th><th>狀態</th></tr></thead><tbody>
   ${ids.map(id=>{const s=G.g[id],g=GD[id];return `<tr data-g="${id}" style="cursor:pointer"><td class="gname">${portrait(id,30)}<b>${esc(g.n)}</b>${g.sk?' <small>【'+esc(g.sk)+'】</small>':''}</td><td class="n">${stTxt(id,'L')}</td><td class="n">${stTxt(id,'W')}</td><td class="n">${stTxt(id,'I')}</td><td class="n">${stTxt(id,'F')}</td><td class="n">${s.st==='act'?loyTxt(id):''}</td><td>${{act:'在職・'+(s.loc?RG[s.loc].n:''),free:'在野・'+(s.loc?RG[s.loc].n:''),dead:'已故',gone:'離台',march:'行軍',travel:'在途→'+(s.dest?RG[s.dest].n:'')}[s.st]||''}${(s.it||[]).length?' ◆':''}</td></tr>`;}).join('')||'<tr><td colspan="6" class="hint">尚無人物</td></tr>'}
   </tbody></table></div><p class="hint">點選姓名查看生平。尚未登場的人物不顯示。</p>`);
  $('#sheet').querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>showGens(b.dataset.tf));
  $('#sheet').querySelectorAll('[data-g]').forEach(r=>r.onclick=()=>showGen(r.dataset.g,()=>showGens(f))); }
$('#bDip').onclick=showDip;
function showDip(){ const p=G.player;
  const st=(a,b)=>!G.f[b].alive||!G.f[a].alive?'—':atWar(a,b)?'<b style="color:var(--seal)">戰</b>':G.truce[pk(a,b)]>G.turn?'停':allied(a,b)?'<b style="color:var(--mil)">盟</b>':'和';
  const pr=modal(`<h2 class="brush">外交</h2><p class="hint">關係值 -100～100。結盟需關係50以上且有共同敵人（無共同敵人需70）。盟友的地區與你的目標相鄰時，出陣可請盟軍一同進攻；你的地區遭攻擊時，相鄰的盟友也會派兵協防。</p>
   ${FKEYS.filter(f=>f!==p).map(f=>{const r=rel(p,f),s=!G.f[f].alive?'已無據點':atWar(p,f)?'交戰中':G.truce[pk(p,f)]>G.turn?`停戰中（至第${G.truce[pk(p,f)]+1}回合）`:allied(p,f)?'同盟':'和平';
    const al=allied(p,f), tg=FKEYS.filter(x=>x!==p&&x!==f&&G.f[x].alive&&!atWar(f,x)&&!allied(f,x));
    return `<div class="dip">${seal(f)}<div><b>${FACT[f].n}</b>　<small>${s}・關係 ${r}</small><div class="relbar"><i style="left:${(r+100)/2}%"></i></div></div>
    ${G.f[f].alive?`<div class="acts"><button class="btn" data-d="gift" data-f="${f}">贈禮 銀100</button>${atWar(p,f)?`<button class="btn" data-d="truce" data-f="${f}">請求停戰</button><button class="btn" data-d="peace" data-f="${f}">議和</button>`:al?`<button class="btn" data-d="break" data-f="${f}">解除同盟</button>${tg.map(x=>`<button class="btn" data-d="joint" data-f="${f}" data-x="${x}">請其對${FACT[x].n}宣戰</button>`).join('')}`:`<button class="btn" data-d="ally" data-f="${f}">請求結盟</button>`}</div>`:''}</div>`;}).join('')}
   <h4 class="sub brush">計略（每回合2次，剩${schemeLeft(p)}次）</h4>
   <p class="hint">由智略最高的${schemeAgent(p)?esc(GD[schemeAgent(p)].n)+'（智'+stat(schemeAgent(p),'I')+'）':'人物'}主持。成功率取決於雙方智略；失敗會被識破，與對方關係-12。</p>
   ${(()=>{const others=FKEYS.filter(f=>f!==p&&G.f[f].alive);
     const tg=Object.keys(G.g).filter(id=>G.g[id].st==='act'&&G.g[id].f!==p&&canServe(id,p)).sort((a,b)=>gLoy(a)-gLoy(b));
     const rs=Object.keys(RG).filter(r=>G.r[r].o!==p).sort((a,b)=>G.r[a].o.localeCompare(G.r[b].o));
     const sel='style="min-height:38px;font:inherit;font-size:14px;max-width:100%;background:var(--paper);border:1.5px solid var(--ink2)"';
     return `<div class="dip" style="grid-template-columns:1fr"><div><b>離間</b>　<small>銀${SCH.div.cost}・${SCH.div.d}</small></div><div class="acts"><select id="dvA" ${sel}>${others.map(f=>`<option value="${f}">${FACT[f].n}</option>`).join('')}</select><span>與</span><select id="dvB" ${sel}>${others.map((f,i)=>`<option value="${f}" ${i===1?'selected':''}>${FACT[f].n}</option>`).join('')}</select><button class="btn" id="dvGo">施行</button></div></div>
     <div class="dip" style="grid-template-columns:1fr"><div><b>策反</b>　<small>銀${SCH.turn.cost}・${SCH.turn.d}</small></div><div class="acts"><select id="tnT" ${sel}>${tg.map(id=>`<option value="${id}">${FACT[G.g[id].f].n}・${esc(GD[id].n)}（忠${gLoy(id)}・智${stat(id,'I')}・${G.g[id].loc?RG[G.g[id].loc].n:''}）</option>`).join('')}</select><button class="btn" id="tnGo" ${tg.length?'':'disabled'}>施行</button></div></div>
     <div class="dip" style="grid-template-columns:1fr"><div><b>流言</b>　<small>銀${SCH.rumor.cost}・${SCH.rumor.d}</small></div><div class="acts"><select id="rmR" ${sel}>${rs.map(r=>`<option value="${r}">${FACT[G.r[r].o].n}・${RG[r].n}（民心${G.r[r].loy}）</option>`).join('')}</select><button class="btn" id="rmGo">施行</button></div></div>`;})()}
   <h4 class="sub brush">各方關係一覽</h4><div class="scroll"><table class="tbl"><thead><tr><th></th>${FKEYS.map(f=>`<th>${seal(f)}</th>`).join('')}</tr></thead><tbody>
   ${FKEYS.map(a=>`<tr><td>${FACT[a].n}</td>${FKEYS.map(b=>`<td class="n" style="text-align:center">${a===b?'':st(a,b)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
   <p class="hint">戰＝交戰、盟＝同盟、停＝停戰、和＝和平。攻擊盟友會使同盟破裂。</p>`);
  $('#sheet').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const f=b.dataset.f,k=b.dataset.d;let m;
    if(k==='gift')m=gift(p,f,100); if(k==='truce')m=askTruce(p,f).m; if(k==='peace')m=makePeace(p,f).m; if(k==='ally')m=askAllyX(p,f).m;
    if(k==='break')m=breakAlly(p,f).m; if(k==='joint')m=askJointWar(p,f,b.dataset.x).m;
    toast(m);renderBar();renderLog();showDip();});
  const go=(fn)=>{const r=fn();toast(r.m);render();showDip();};
  $('#dvGo').onclick=()=>go(()=>schemeDiv(p,$('#dvA').value,$('#dvB').value));
  if($('#tnGo'))$('#tnGo').onclick=()=>go(()=>schemeTurn(p,$('#tnT').value));
  $('#rmGo').onclick=()=>go(()=>schemeRumor(p,$('#rmR').value));
  return pr; }
$('#bHist').onclick=showHist;
function showHist(){ modal(`<h2 class="brush">年表</h2><p class="hint">本局已發生的史實事件，點選可重讀。</p>
  <div class="glist">${G.hist.map(h=>`<button class="gl" data-e="${h.id}"><b>${esc(EVD[h.id].t)}</b><span class="st">${dateFull(EVD[h.id].dt)}</span></button>`).join('')||'<p class="hint">尚無</p>'}</div>`);
  $('#sheet').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>showEventRead(b.dataset.e)); }
$('#bSave').onclick=showSave;
function slotTxt(i){const s=saveInfo(i);return s?`${FACT[s.f].n}・${dateStr(s.t).main}`:'（空）';}
function showSave(){ modal(`<h2 class="brush">存檔</h2><div class="glist">${[1,2,3].map(i=>`<div class="gl"><b>紀錄 ${i}</b><span>${slotTxt(i)}</span><span class="st"><button class="btn" data-s="${i}">存入</button> <button class="btn" data-l="${i}" ${saveInfo(i)?'':'disabled'}>讀取</button></span></div>`).join('')}</div>
  <p class="hint">紀錄存在這個瀏覽器中，換裝置或清除瀏覽資料後將無法讀取。</p><button class="btn" id="toTitle">回到標題畫面</button>`);
  $('#sheet').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{toast(saveGame(b.dataset.s)?'已存檔':'此環境無法存檔');showSave();});
  $('#sheet').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(loadGame(b.dataset.l)){closeModal();enterGame();toast('已讀取');}});
  $('#toTitle').onclick=()=>{closeModal();$('#game').style.display='none';$('#title').style.display='';buildTitle();}; }
$('#bHelp').onclick=()=>modal(`<h2 class="brush">說明</h2>
 <p><b>回合：</b>1895年以「旬」為一回合，1896年起以「季」為一回合，到1915年冬季結束，共102回合。</p>
 <p><b>內政：</b>每個地區每回合可下一項內政（開墾、募兵、安撫、築城；士紳另有經商，日軍另有本國增援），駐守人物的智略、統率、聲望會提高效果。</p>
 <p><b>軍事：</b>每個地區每回合可出陣或移動一次。出陣時可選擇隨行人物與兵數，並決定親自指揮格子戰棋或自動結算。日軍可從沿海地區經海路進攻其他沿海地區。</p>
 <p><b>地形與勢力特性：</b>日軍兵器精良但在山地作戰困難（隨理蕃政策逐步改善）；原住民在山林中攻守皆強；義軍在丘陵林地善戰；黑旗軍強於一般勇營；士紳兵弱，但可經商與「請託治理」。</p>
 <p><b>民心與糧草：</b>民心影響收入與募兵，過低時可能民變。糧草不足時士兵逃散。</p>
 <p><b>事件：</b>史實事件依年份觸發，可切換各方視角閱讀；輪到你的勢力時可選擇「史實」或「架空」的走向。條件改變時，部分事件不會發生。</p>
 <p><b>忠誠：</b>每位人物都有忠誠度。打勝仗、賞賜（每人每回合一次，銀60）與充足的銀兩會提高忠誠；戰敗、失去地區、銀兩不足或勢力衰微會降低忠誠。忠誠低於40時，每回合都有機會出奔在野或改投鄰近勢力，若是該地主將，甚至可能帶著城池一同投向對方。日本人物只會辭職返日；原住民人物只會留在本族或投向日本。</p>
 <p><b>計略：</b>在「外交」中，每回合可施行兩次計略，由智略最高的人物主持：「離間」使兩個勢力關係惡化，同盟可能破裂甚至開戰；「策反」大幅降低他方人物的忠誠，忠誠已低者可能當場來投，若是該地主將還可能獻城；「流言」使他方地區民心大降。成功率取決於雙方智略，失敗會被識破，關係下降。電腦勢力也會對敵人施行計略。</p>
 <p><b>日方人物：</b>日本人物在正史中多數任期屆滿後離台，本遊戲中改為留在台灣持續任職，以便玩家調度；人物誌會註明其正史上的離台時間與日後經歷。只有在台灣病逝者（北白川宮能久親王、山根信成、祝辰巳）依史實退場。日方人物不會倒戈投敵：忠誠低於40時可能被調回首府閒置，低於25時則可能辭職返回日本。</p>
 <p><b>調任：</b>點選人物可「調任」到我方任何地區，不必逐格移動；路程依實際距離計算（步行每日約28公里、原住民約35公里），1895年一回合約10日、之後一回合約一季。日軍可走海路，縱貫鐵路通車後更快。途中的人物不能指揮或參戰，目的地失守會改赴首府。</p>
 <p><b>寶物：</b>上方「寶物」可查看庫藏、賜予人物、向洋行購買。每人最多兩件，提升統率、武勇、智略或聲望；賜予時忠誠+8。部分人物開局即持有（如劉永福的黑旗令旗），傳說寶物只能偶然發現或從戰場繳獲。</p>
 <p><b>驅逐日軍：</b>台灣方勢力若讓日軍失去全部據點，可選擇立即以「驅逐日軍」的架空結局獲勝，或繼續遊戲迎戰日本本國的大軍反攻（數回合後自沿海兩路登陸）；再次擊退即獲得「徹底驅逐」的勝利。</p>
 <p><b>陣營特技：</b>每個陣營有一個主動特技（按上方「特技」發動，有冷卻時間）與一個被動特性。日本軍：艦砲射擊／近代軍制；台灣民主國：發行官銀票／黑旗守城；義軍：舉旗起事（失去據點時也能用）／化整為零；原住民：山林伏擊／祖靈之地；士紳：斡旋停戰／保境安民。電腦勢力也會使用特技。</p>
 <p><b>戰術特技：</b>每場戰棋中，攻守雙方各可發動一次本陣營的戰術特技（上方「戰術」按鈕）：日本軍「砲兵齊射」（3×3範圍各損12%）、民主國「黑旗衝鋒」（一隊再行動、攻擊+40%）、義軍「夜襲」（本回合攻擊+30%且敵無法反擊）、原住民「獵場伏擊」（林丘山上的部隊各免費攻擊一次）、士紳「重金犒賞」（銀100，全軍回復15%、防禦+30%）。電腦也會在適當時機使用。</p>
 <p><b>戰棋地形：</b>平地、村庄移動1；丘陵、竹林移動2；山、城牆、河移動3。防禦加成：村庄+15%、丘陵+20%、竹林+25%、山+40%、城牆+50%，河-10%。地區的「城防」會讓守方在城牆格與右側防區得到額外防禦，所以築城對親自指揮的戰鬥同樣有效。丘陵與城牆高1、山高2：由高處攻擊低處每高一級傷害+15%，仰攻-12%，射擊部隊站在高地射程+1。部隊停在完好的村庄，每回合回復5%兵力；村庄累積受到500以上傷害會焚毀，失去掩護與補給，戰後該地區開發與民心下降。</p>
 <p><b>原住民的狩獵與交易：</b>原住民各地可「狩獵」取得糧食與少量銀兩（山地收穫最多，偶有大豐獵），或「交易」以獸皮、鹿茸、藤、苧麻向相鄰的平地地區換取鹽、鐵器與火藥。交易獲利比狩獵多，對象越多、開發越高、關係越好收益越高，並能累積「彈藥」提升戰力（每回合消耗2）。與交戰中的對象只能私下交易，收益大減；1906年隘勇線推進後，與日本的交易受到封鎖，除非雙方關係達30以上。</p>
 <p><b>外交與聯軍：</b>可贈禮、停戰、議和、結盟。盟友的地區與你的出陣目標相鄰時，可在出陣畫面勾選請盟軍出兵（最多抽調該地四成、3000兵），戰棋中盟軍由電腦指揮；你遭到攻擊時，相鄰的盟友也會派兵協防。也可請盟友對第三方宣戰。攻擊盟友會使同盟破裂。電腦勢力之間同樣會結盟、聯合進攻。</p>
 <p><b>在野人物：</b>被俘或失去據點的人物會在野，可在己方地區登用（不佔內政，每個地區每回合可嘗試一次）；日本與其他勢力之間的人物不會互相投效。</p>
 <p class="hint">本遊戲依史實改編，數值與部分情節為遊戲化設計；原住民部分頭目為代表性虛擬人物。</p>`);

function showEnding(o){
  const p=G.player;
  modal(`<div class="meta">${dateStr(Math.min(G.turn,LAST_TURN)).main}・${FACT[p].n}</div><h2 class="brush" style="font-size:52px;color:${o.grade.includes('勝')?'var(--mil)':'var(--seal)'}">${o.grade}</h2><p>${esc(o.note)}</p>
   ${o.alt?'<p class="note">這是架空結局。史實中，日軍在1895年底控制全島平地，此後統治台灣直到1945年。</p>':''}
   <h4 class="sub brush">史實的後續</h4><p style="font-size:15px">1915年西來庵事件之後，台灣的武裝抗日大致結束，抵抗轉向文化協會、議會設置請願等社會運動。山地方面，1930年霧社事件再度爆發；1945年日本戰敗，台灣的統治又一次易手。</p>
   <h4 class="sub brush">終局勢力</h4><div class="fleg">${FKEYS.map(f=>`<div>${seal(f)}<span>${FACT[f].n}：${regsOf(f).length}地</span></div>`).join('')}</div>
   <div style="margin-top:14px;display:flex;gap:8px"><button class="btn pri" id="again">再玩一次</button><button class="btn" data-close>檢視地圖</button></div>`,{closable:true});
  $('#again').onclick=()=>{closeModal();$('#game').style.display='none';$('#title').style.display='';buildTitle();};
}

// ---- 標題與開局 ----
function buildTitle(){
  const sv=$('#titleMap'); const keep=G; G=null; buildBase(sv,true); renderNodes(sv,false); G=keep;
  $('#fcards').innerHTML=FKEYS.map(f=>`<button class="fcard" data-f="${f}" style="--fc:${FACT[f].c}"><h3 class="brush">${seal(f)}${FACT[f].n}</h3><span class="diff">難度：${FACT[f].diff}</span><p>${FACT[f].d}</p><span class="goal"><b>目標：</b>${FACT[f].goal}</span><span class="goal"><b>特技：</b>${SKILLS[f].a.n}、${SKILLS[f].p.n}</span></button>`).join('');
  $('#fcards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>begin(b.dataset.f));
  $('#loadSlots').innerHTML=[1,2,3].map(i=>`<button class="btn" data-l="${i}" ${saveInfo(i)?'':'disabled'}>紀錄${i}：${slotTxt(i)}</button>`).join('');
  $('#loadSlots').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(loadGame(b.dataset.l))enterGame();});
}
let built=false;
function enterGame(){ $('#title').style.display='none'; $('#game').style.display='grid'; if(!built){buildBase($('#map'),false);built=true;} UI.sel=null;UI.mode=null;UI.tg=[]; render(); }
async function begin(f){
  newGame(f); enterGame();
  await modal(`<div class="meta">1895年5月・${FACT[f].n}</div><h2 class="brush">烽火將起</h2>
   <p>1895年4月，清廷在甲午戰爭中戰敗，簽訂馬關條約，將台灣與澎湖割讓給日本。消息傳來，台北官紳奔走呼號；日軍已在3月占領澎湖，近衛師團正從海上逼近。</p>
   <div class="note">${seal(f)} <b>${FACT[f].n}</b>：${FACT[f].d}<br><b>目標：</b>${FACT[f].goal}</div>
   <button class="btn pri" data-close>開始</button>`);
  startTurn();
}

buildTitle();
// 砲兵齊射瞄準預覽
$('#board').addEventListener('mouseover',e=>{ if(!B||B.skMode!=='cell') return; const c=e.target.closest('.cell'); if(!c) return; const x=+c.dataset.x,y=+c.dataset.y;
  $('#board').querySelectorAll('.cell.aim').forEach(el=>el.classList.remove('aim'));
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const el=$(`#board .cell[data-x="${x+dx}"][data-y="${y+dy}"]`);if(el)el.classList.add('aim');} });
}
