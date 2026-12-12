// ===== 戰術戰棋 =====
const BW=14,BH=9;
const TT={P:{n:'平地',c:1,d:0},F:{n:'竹林',c:2,d:0.25},H:{n:'丘陵',c:2,d:0.2},M:{n:'山',c:3,d:0.4},R:{n:'河',c:3,d:-0.1},T:{n:'村庄',c:1,d:0.15},W:{n:'城牆',c:3,d:0.5},S:{n:'海',c:99,d:0},X:{n:'焚毀村庄',c:1,d:0.05}};
const HGT={M:2,H:1,W:1};
const UT={jp:{n:'步兵',mv:3,rg:2,at:1.25,df:1.1},jpA:{n:'砲兵',mv:2,rg:3,at:1.35,df:0.8},rep:{n:'勇營',mv:3,rg:2,at:0.85,df:0.9},repB:{n:'黑旗軍',mv:3,rg:2,at:1.15,df:1.05},
  mil:{n:'義勇',mv:4,rg:1,at:1.05,df:0.85},abo:{n:'獵戰隊',mv:4,rg:2,at:1.0,df:0.95},gen:{n:'團練',mv:3,rg:1,at:0.7,df:0.8}};
function seedRand(s){let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296;};}
function genBoard(rid){
  const ter=RG[rid].ter,R=seedRand(rid+G.turn),b=[];
  const pr={plain:{P:.68,F:.12,T:.1,H:.1},hill:{P:.32,H:.34,F:.24,T:.1},mtn:{P:.22,M:.2,F:.36,H:.22},city:{P:.55,T:.25,F:.12,H:.08},coast:{P:.62,F:.12,T:.14,H:.12}}[ter];
  for(let y=0;y<BH;y++){b.push([]);for(let x=0;x<BW;x++){let v=R(),k='P';for(const [t,p] of Object.entries(pr)){if(v<p){k=t;break;}v-=p;}b[y].push(k);}}
  if(ter==='plain'||ter==='hill'){const rx=5+Math.floor(R()*3),ford=1+Math.floor(R()*(BH-2));for(let y=0;y<BH;y++)if(Math.abs(y-ford)>0)b[y][rx]='R';}
  if(ter==='city'){for(let y=1;y<BH-1;y++)b[y][10]=y===4?'P':'W';for(let y=1;y<BH-1;y++)for(let x=11;x<BW;x++)b[y][x]=R()<0.5?'T':'P';}
  if(ter==='coast'){for(let y=0;y<BH;y++)b[y][0]='S';}
  return b;
}
function utype(f,ids){ if(f==='jp')return ids&&ids.length&&GD[ids[0]].sk==='砲術'?'jpA':'jp'; if(f==='rep')return ids&&ids.length&&GD[ids[0]].sk==='黑旗'?'repB':'rep'; return f; }
function mkUnits(side,f,troops,ids,col,board,grp,rows,maxU){
  const us=[];let list=ids.slice(0,maxU||4);
  if(!list.length){const n=Math.min(maxU||3,Math.max(1,Math.ceil(troops/1500)));for(let i=0;i<n;i++)us.push({g:null,tr:troops/n});}
  else{const tot=list.reduce((s,id)=>s+stat(id,'L'),0);list.forEach(id=>us.push({g:id,tr:troops*stat(id,'L')/tot}));}
  rows=rows||[4,2,6,1,7,3,5,0,8];
  return us.map((u,i)=>{let x=col,y=rows.shift();if(y==null)y=i%BH;while(board[y][x]==='S'||board[y][x]==='W')x+=side==='A'?1:-1;
    const k=utype(f,u.g?[u.g]:[]);return {id:side+(grp==null?'m':grp)+i,side,f,g:u.g,k,tr:Math.round(u.tr),max:Math.round(u.tr),x,y,mv:0,at:0,done:false,grp:grp==null?'m':grp,ai:f!==G.player};});
}
function cellMul(u,cell){ let a=1,d=1;
  if(u.f==='abo'&&'FHM'.includes(cell)){a=1.4;d=1.5;} if(u.f==='mil'&&'FH'.includes(cell))a=1.3;
  if(u.f==='jp'&&cell==='M')a=0.8; return {a,d}; }
function moveCost(u,cell){ if(cell==='S')return 99; let c=TT[cell].c; if(u.f==='abo'&&(cell==='F'||cell==='H'))c=1; if(u.f==='abo'&&cell==='M')c=2; if(u.f==='mil'&&cell==='F')c=1; return c; }
function ldMul(u){ if(!u.g)return 0.85; return 0.7+(stat(u.g,'L')*0.5+stat(u.g,'W')*0.5)/150; }
// 城防：守方在城牆格、防區（第11列以後）內的額外防禦
function fortMul(B,u){ if(u.side!=='D'||!B.fort) return 1; const c=B.b[u.y][u.x],k=u.f==='rep'?1.3:1;
  if(c==='W') return 1+B.fort/150*k; if(u.x>=11) return 1+B.fort/300*k; return 1; }
// 高地：由高處攻擊低處傷害提高，仰攻則降低
function hgtMul(A,T,B){ const d=(HGT[B.b[A.y][A.x]]||0)-(HGT[B.b[T.y][T.x]]||0); return d>0?1+0.15*d:d<0?0.88:1; }
function rgOf(u,B){ const r=UT[u.k].rg; return r>=2&&HGT[B.b[u.y][u.x]]?r+1:r; }
function calcDmg(A,T,B,ranged){
  const ca=cellMul(A,B.b[A.y][A.x]),ct=cellMul(T,B.b[T.y][T.x]),ua=UT[A.k],ut=UT[T.k];
  let d=A.tr*0.11*ua.at*ldMul(A)*ca.a*hgtMul(A,T,B)*(A.boost||1)*buffOf(B,A.side,'atk')*rnd(0.85,1.15)/(ut.df*ct.d*(1+TT[B.b[T.y][T.x]].d)*fortMul(B,T)*buffOf(B,T.side,'def'));
  if(ranged)d*=A.f==='jp'?0.9:0.75; return Math.max(1,Math.round(Math.min(d,T.tr)));
}
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function reach(B,u){ const best={},q=[[u.x,u.y,0]];best[u.x+','+u.y]=0;const mv=UT[u.k].mv;
  while(q.length){const [x,y,c]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=BW||ny>=BH)return;
    const nc=c+moveCost(u,B.b[ny][nx]);if(nc>mv)return;if(B.u.some(o=>o.tr>0&&o!==u&&o.x===nx&&o.y===ny&&o.side!==u.side))return;
    const k=nx+','+ny;if(best[k]==null||nc<best[k]){best[k]=nc;q.push([nx,ny,nc]);}});}
  return Object.keys(best).map(k=>k.split(',').map(Number)).filter(([x,y])=>!B.u.some(o=>o.tr>0&&o!==u&&o.x===x&&o.y===y));
}
function targets(B,u){ const r=rgOf(u,B); return B.u.filter(o=>o.tr>0&&o.side!==u.side&&dist(o,u)<=r); }
function doAttack(B,A,T){
  const ranged=dist(A,T)>1, dmg=calcDmg(A,T,B,ranged); T.tr-=dmg; let back=0;
  if(!ranged&&T.tr>0&&!buffOf(B,A.side,'nc',true)){back=Math.round(calcDmg(T,A,B,false)*0.45);A.tr=Math.max(0,A.tr-back);}
  A.at=1;A.done=true; let burn=null;
  if(B.b[T.y][T.x]==='T'){ const k=T.x+','+T.y; B.vd=B.vd||{}; B.vd[k]=(B.vd[k]||0)+dmg+back;
    if(B.vd[k]>=500){ B.b[T.y][T.x]='X'; B.burned=(B.burned||0)+1; burn=[T.x,T.y]; } }
  return {dmg,back,burn};
}
// ---- 戰術特技（每場戰鬥各方一次）----
const TSK={
 jp:{n:'砲兵齊射',tgt:'cell',d:'指定一格，以該格為中心3×3範圍內的敵軍各損失12%兵力。'},
 rep:{n:'黑旗衝鋒',tgt:'own',d:'指定一個我方單位，立即恢復行動，本回合攻擊+40%。'},
 mil:{n:'夜襲',tgt:null,d:'本回合我方所有攻擊+30%，且敵方無法反擊。'},
 abo:{n:'獵場伏擊',tgt:null,d:'所有位於竹林、丘陵、山的我方單位，立即對2格內最弱的敵軍發動一次無反擊的攻擊。'},
 gen:{n:'重金犒賞',tgt:null,d:'花費銀100：我方所有單位回復最大兵力15%，到下一回合結束前防禦+30%。'}
};
function buffOf(B,side,k,flag){ const b=B.buff&&B.buff[side]; if(!b||b[k]==null||B.round>b.until) return flag?false:1; return b[k]; }
function sideF(B,side){ return side==='A'?B.army.f:B.df; }
function tskCan(B,side){ const f=sideF(B,side); if(!B.used) B.used={}; if(B.used[side]) return '本場已使用'; if(f==='gen'&&G.f.gen.gold<100) return '銀兩不足'; return ''; }
function tskUse(B,side,arg){ // 回傳 {m, hits:[[unit,dmg]]}
  const f=sideF(B,side),foes=B.u.filter(u=>u.side!==side&&u.tr>0),mine=B.u.filter(u=>u.side===side&&u.tr>0),hits=[];
  B.used=B.used||{}; B.used[side]=1; B.buff=B.buff||{}; let m='';
  if(f==='jp'){ const [x,y]=arg; foes.filter(u=>Math.abs(u.x-x)<=1&&Math.abs(u.y-y)<=1).forEach(u=>{const k=Math.max(1,Math.round(u.tr*0.12));u.tr-=k;hits.push([u,k]);}); m=`砲兵齊射，命中${hits.length}支部隊`; }
  if(f==='rep'){ const u=arg; u.mv=0;u.at=0;u.done=false;u.boost=1.4; m=`${u.g?GD[u.g].n:'黑旗軍'}發起衝鋒`; }
  if(f==='mil'){ B.buff[side]={atk:1.3,nc:true,until:B.round}; m='趁夜突襲，本回合攻擊+30%、敵無法反擊'; }
  if(f==='abo'){ mine.filter(u=>'FHM'.includes(B.b[u.y][u.x])).forEach(u=>{ const t=foes.filter(o=>o.tr>0&&dist(o,u)<=2).sort((a,b)=>a.tr-b.tr)[0]; if(!t) return;
      const k=calcDmg(u,t,B,false); t.tr-=k; hits.push([t,k,u]); }); m=`獵場伏擊，${hits.length}處敵軍中伏`; }
  if(f==='gen'){ G.f.gen.gold-=100; mine.forEach(u=>{const h=Math.min(u.max-u.tr,Math.round(u.max*0.15));u.tr+=h;}); B.buff[side]={def:1.3,until:B.round+1}; m='重金犒賞，各隊士氣大振'; }
  return {m,hits};
}
function tskAI(B,side){ // AI 是否、如何使用
  if(tskCan(B,side)) return null; const f=sideF(B,side),foes=B.u.filter(u=>u.side!==side&&u.tr>0),mine=B.u.filter(u=>u.side===side&&u.tr>0);
  if(!foes.length) return null;
  if(f==='jp'){ let best=null,bv=0; foes.forEach(c=>{const v=foes.filter(u=>Math.abs(u.x-c.x)<=1&&Math.abs(u.y-c.y)<=1).reduce((s,u)=>s+u.tr,0); if(v>bv){bv=v;best=[c.x,c.y];}});
    return (B.round>=2||bv>2500)?best:null; }
  if(f==='rep'){ const u=mine.filter(u=>foes.some(o=>dist(o,u)<=2)).sort((a,b)=>b.tr-a.tr)[0]; return u||null; }
  if(f==='mil') return mine.some(u=>foes.some(o=>dist(o,u)<=UT[u.k].mv+1))?1:null;
  if(f==='abo') return mine.filter(u=>'FHM'.includes(B.b[u.y][u.x])&&foes.some(o=>dist(o,u)<=2)).length>=1?1:null;
  if(f==='gen') return sideTotal(B,side)<B[side==='A'?'startA':'startD']*0.7?1:null;
  return null;
}
// 村庄補給：每回合開始，站在完好村庄的部隊回復兵力
function supplyB(B){ const out=[]; B.u.forEach(u=>{ if(u.tr<=0||B.b[u.y][u.x]!=='T'||u.tr>=u.max) return;
  const h=Math.min(u.max-u.tr,Math.round(u.max*0.05)); if(h>0){u.tr+=h;out.push([u,h]);} }); return out; }
function sideTotal(B,s){return B.u.filter(u=>u.side===s).reduce((t,u)=>t+Math.max(0,u.tr),0);}
function aiStep(B,u){ // 回傳動作描述
  const foes=B.u.filter(o=>o.side!==u.side&&o.tr>0); if(!foes.length) return null;
  let t=targets(B,u); if(t.length){t.sort((a,b)=>a.tr-b.tr);return {atk:t[0]};}
  const near=Math.min(...foes.map(f=>dist(f,u)));
  if(u.side==='D'&&B.hold&&near>5) return {stay:1};
  const cells=reach(B,u);let best=null,bs=1e9;
  cells.forEach(([x,y])=>{const dmin=Math.min(...foes.map(f=>Math.abs(f.x-x)+Math.abs(f.y-y)));const inR=dmin<=UT[u.k].rg?-3:0;const s=dmin+inR-TT[B.b[y][x]].d*3+(u.side==='D'&&B.b[y][x]==='W'?-2:0);if(s<bs){bs=s;best=[x,y];}});
  return {move:best};
}
function battleResult(B,attWin){
  const fate=(side,lost)=>{const o={};B.u.filter(u=>u.side===side&&u.g).forEach(u=>{const x=Math.random();
    if(u.tr<=0) o[u.g]=x<0.25?'dead':x<0.6?'cap':'ok'; else o[u.g]=lost&&x<0.1?'cap':'ok';});return o;};
  const tot=(side,g)=>Math.round(B.u.filter(u=>u.side===side&&u.grp===g).reduce((t,u)=>t+Math.max(0,u.tr),0));
  return {burned:B.burned||0,win:attWin,atkLeft:tot('A','m'),defLeft:Math.round(tot('D','m')*(attWin?0.8:1)),
    auxLeft:(B.army.aux||[]).map((x,i)=>tot('A',i)),dauxLeft:(B.army.daux||[]).map((x,i)=>tot('D',i)),aF:fate('A',!attWin),dF:fate('D',attWin)};
}
