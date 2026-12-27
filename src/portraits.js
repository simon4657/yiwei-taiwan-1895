// ===== 人物頭像：以程式繪製的水墨風半身像（依人物外觀特徵設定，非照片肖像） =====
// cl 服裝 / hw 髮型頭飾 / fh 鬍鬚 / ag 年齡(0青年1壯年2中年3老年) / fc 臉型 / ac 配件 / ex 神情
const PZ={
// 日本
kabayama:{cl:'navy',hw:'navycap',fh:'full',ag:2,fc:'long',ex:'stern'},
hishijima:{cl:'jpmil',hw:'kepi',fh:'kaiser',ag:1,fc:'oval'},
kitashirakawa:{cl:'prince',hw:'kepi',fh:'kaiser',ag:2,fc:'oval',ex:'calm'},
kawamura:{cl:'jpmil',hw:'kepi',fh:'full',ag:2,fc:'square',ex:'stern'},
yamane:{cl:'jpmil',hw:'kepi',fh:'mous',ag:2,fc:'long'},
takashima:{cl:'jpmil',hw:'kepi',fh:'goatee',ag:2,fc:'square',ex:'stern'},
fushimi:{cl:'prince',hw:'kepi',fh:'mous',ag:1,fc:'oval',ex:'calm'},
nogi:{cl:'jpmil',hw:'kepi',fh:'full',ag:3,fc:'long',ex:'stern',hc:'grey'},
katsura:{cl:'jpmil',hw:'short',fh:'mous',ag:2,fc:'round',ex:'calm'},
kodama:{cl:'jpmil',hw:'short',fh:'kaiser',ag:2,fc:'small',ex:'sharp'},
goto:{cl:'suit',hw:'part',fh:'goatee',ag:1,fc:'long',ac:['pince'],ex:'sharp'},
iwai:{cl:'suit',hw:'part',fh:'mous',ag:2,fc:'round'},
oshima:{cl:'suit',hw:'short',fh:'mous',ag:2,fc:'square'},
uchida:{cl:'suit',hw:'part',fh:'mous',ag:1,fc:'oval',ac:['glasses']},
sakuma:{cl:'jpmil',hw:'kepi',fh:'full',ag:3,fc:'square',ex:'stern',hc:'white'},
sakai:{cl:'jpmil',hw:'kepi',fh:'mous',ag:1,fc:'square',ex:'fierce'},
mizuno:{cl:'suit',hw:'bald',fh:'mous',ag:2,fc:'round',ex:'calm'},
arichi:{cl:'navy',hw:'navycap',fh:'full',ag:2,fc:'round'},
nakamura:{cl:'suit',hw:'part',fh:'thin',ag:0,fc:'oval'},
hasegawa:{cl:'suit',hw:'short',fh:'walrus',ag:2,fc:'square',ac:['bowtie']},
nitobe:{cl:'suit',hw:'part',fh:'mous',ag:1,fc:'long',ac:['glasses'],ex:'calm'},
otsu:{cl:'police',hw:'kepi',fh:'kaiser',ag:2,fc:'square'},
kameyama:{cl:'police',hw:'kepi',fh:'mous',ag:1,fc:'oval',ex:'stern'},
hiraoka:{cl:'jpmil',hw:'kepi',fh:'walrus',ag:2,fc:'square',ex:'fierce'},
ino:{cl:'suit',hw:'part',fh:'thin',ag:0,fc:'long',ac:['glasses'],ex:'calm'},
torii:{cl:'field',hw:'brim',fh:'mous',ag:0,fc:'oval',ex:'calm'},
yagyu:{cl:'suit',hw:'part',fh:'mous',ag:2,fc:'round',ac:['glasses']},
kada:{cl:'suit',hw:'bald',fh:'walrus',ag:2,fc:'round',ex:'calm'},
mochiji:{cl:'suit',hw:'part',fh:'goatee',ag:1,fc:'long'},
mori:{cl:'field',hw:'brim',fh:'stubble',ag:0,fc:'square'},
ando:{cl:'jpmil',hw:'kepi',fh:'kaiser',ag:3,fc:'long',hc:'grey'},
// 台灣民主國
tang:{cl:'qing',hw:'qinghat',fh:'thinlong',ag:3,fc:'long',ac:['beads'],ex:'calm',hc:'grey'},
yu:{cl:'qing',hw:'qinghat',fh:'thin',ag:1,fc:'oval',ac:['beads']},
chenjt:{cl:'qing',hw:'qinghat',fh:'mous',ag:2,fc:'round',ac:['glasses','beads'],ex:'calm'},
qiu:{cl:'scholar',hw:'skullcap',fh:'thin',ag:0,fc:'long',ex:'sharp'},
lindd:{cl:'qingmil',hw:'qinghat',fh:'full',ag:2,fc:'square',ex:'stern'},
li:{cl:'qing',hw:'qinghat',fh:'goatee',ag:2,fc:'oval',ac:['beads']},
liu:{cl:'blackflag',hw:'turban',fh:'longbeard',ag:3,fc:'square',ex:'fierce',hc:'grey'},
liucl:{cl:'blackflag',hw:'turban',fh:'thin',ag:0,fc:'oval',ex:'fierce'},
wupn:{cl:'scholar',hw:'skullcap',fh:'goatee',ag:1,fc:'long',ex:'sharp'},
wangdb:{cl:'qingmil',hw:'redturban',fh:'full',ag:2,fc:'square',ex:'fierce'},
linkg:{cl:'scholar',hw:'skullcap',fh:'thinlong',ag:3,fc:'long',ex:'stern',hc:'white'},
hu:{cl:'qing',hw:'qinghat',fh:'thin',ag:2,fc:'long',ac:['glasses','beads']},
liudp:{cl:'qingmil',hw:'qinghat',fh:'mous',ag:2,fc:'round',ex:'stern'},
// 客家及地方義軍
wuth:{cl:'militia',hw:'skullcap',fh:'thin',ag:1,fc:'long',ex:'sharp',ac:['queue']},
jiang:{cl:'militia',hw:'queue',fh:'none',ag:0,fc:'oval',ex:'fierce'},
xuxiang:{cl:'militia',hw:'turban',fh:'mous',ag:1,fc:'square',ex:'fierce'},
hujy:{cl:'merchant',hw:'skullcap',fh:'goatee',ag:3,fc:'round',ex:'stern',hc:'grey'},
jiangguohui:{cl:'militia',hw:'turban',fh:'mous',ag:2,fc:'square'},
jdas:{cl:'militia',hw:'bandana',fh:'full',ag:1,fc:'square',ex:'fierce'},
chenqj:{cl:'militia',hw:'queue',fh:'mous',ag:2,fc:'round',ex:'stern'},
linlc:{cl:'militia',hw:'bandana',fh:'stubble',ag:1,fc:'long',ex:'fierce'},
zhanzhen:{cl:'militia',hw:'queue',fh:'thin',ag:1,fc:'oval',ex:'fierce'},
ketiehu:{cl:'militia',hw:'redturban',fh:'full',ag:1,fc:'square',ex:'fierce',ac:['scar']},
jianyi:{cl:'militia',hw:'skullcap',fh:'goatee',ag:3,fc:'long',ex:'stern',hc:'grey'},
huanggz:{cl:'yellowrobe',hw:'skullcap',fh:'mous',ag:2,fc:'round',ex:'stern'},
linsm:{cl:'militia',hw:'turban',fh:'mous',ag:1,fc:'square',ex:'sharp'},
caiql:{cl:'militia',hw:'queue',fh:'thin',ag:1,fc:'oval',ex:'sharp'},
liuqian:{cl:'scholar',hw:'skullcap',fh:'thinlong',ag:2,fc:'long',ex:'sharp'},
luofx:{cl:'suit',hw:'part',fh:'none',ag:0,fc:'oval',ex:'calm'},
yuqf:{cl:'gown',hw:'short',fh:'mous',ag:1,fc:'round',ex:'sharp'},
jiangding:{cl:'militia',hw:'bandana',fh:'longbeard',ag:3,fc:'long',ex:'stern',hc:'grey'},
luojun:{cl:'gown',hw:'skullcap',fh:'mous',ag:2,fc:'long'},
// 原住民各族
watan:{cl:'atayal',hw:'woven',fh:'none',ag:2,fc:'square',ex:'fierce',ac:['tattoo'],sk:'abo'},
harnawi:{cl:'truku',hw:'woven',fh:'none',ag:3,fc:'long',ex:'stern',ac:['tattoo'],sk:'abo',hc:'grey'},
rudao:{cl:'sediq',hw:'woven',fh:'none',ag:3,fc:'square',ex:'stern',ac:['tattoo'],sk:'abo',hc:'grey'},
mona:{cl:'sediq',hw:'woven',fh:'none',ag:0,fc:'long',ex:'fierce',ac:['tattoo'],sk:'abo'},
dahu:{cl:'bunun',hw:'leathercap',fh:'none',ag:2,fc:'square',ex:'stern',sk:'abo'},
panwj:{cl:'merchant',hw:'flowerband',fh:'thin',ag:2,fc:'oval',ex:'calm',sk:'abo'},
mudan:{cl:'paiwan',hw:'paiwanhw',fh:'none',ag:2,fc:'square',ex:'fierce',ac:['beads2'],sk:'abo'},
tsouh:{cl:'tsou',hw:'tsoucap',fh:'none',ag:2,fc:'long',ex:'stern',sk:'abo'},
bunun1:{cl:'bunun',hw:'leathercap',fh:'none',ag:3,fc:'round',ex:'calm',sk:'abo',hc:'grey'},
amis1:{cl:'amis',hw:'feather',fh:'none',ag:3,fc:'long',ex:'calm',ac:['earplug'],sk:'abo'},
amis2:{cl:'amis',hw:'feather',fh:'none',ag:1,fc:'square',ex:'stern',ac:['earplug'],sk:'abo'},
// 地方士紳
gu:{cl:'merchant',hw:'skullcap',fh:'mous',ag:0,fc:'round',ex:'sharp'},
linwy:{cl:'qing',hw:'qinghat',fh:'goatee',ag:3,fc:'round',ac:['beads'],ex:'calm',hc:'grey'},
lichs:{cl:'gown',hw:'skullcap',fh:'full',ag:3,fc:'long',ex:'calm',hc:'white'},
hongqs:{cl:'scholar',hw:'queue',fh:'thinlong',ag:1,fc:'long',ex:'stern'},
chenzh:{cl:'merchant',hw:'skullcap',fh:'mous',ag:1,fc:'square',ex:'calm'},
huangyj:{cl:'gown',hw:'short',fh:'mous',ag:3,fc:'round',ac:['glasses'],ex:'calm',hc:'grey'},
linxt:{cl:'gown',hw:'part',fh:'mous',ag:0,fc:'long',ac:['glasses'],ex:'calm'},
};
const PZ_SKIN={jp:'#ebc9a4',rep:'#e6c199',mil:'#dfb68b',abo:'#c99666',gen:'#e8c59e'};
const PZ_INK='#2a2018';
function pzHash(s){let h=2166136261;for(const c of s)h=(h^c.charCodeAt(0))*16777619>>>0;return h;}
function pzDefs(){ if(document.getElementById('pzDefs')) return;
  const d=document.createElement('div'); d.innerHTML=`<svg id="pzDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="pzInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.4"/></filter>
  <radialGradient id="pzPaper" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#f7efd9"/><stop offset="1" stop-color="#e3d2aa"/></radialGradient>
  <radialGradient id="pzShade" cx=".38" cy=".35" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2410" stop-opacity=".28"/></radialGradient>
  </defs></svg>`; document.body.appendChild(d.firstChild); }

// 已有繪製頭像（pz/<id>.webp）的人物；其餘以程式繪製
const PZ_IMG=new Set('__IDS__'.split(','));
function portrait(id,size,opt){
  if(PZ_IMG.has(id)&&GD[id]){ const sz=size||48; return `<img class="pz pzimg ${(opt&&opt.cls)||''}" src="${(window.PZ_BASE||'pz/')+id}.webp" width="${sz}" height="${Math.round(sz*1.2)}" alt="${GD[id].n}畫像" loading="lazy" decoding="async">`; }
  const g=GD[id]; if(!g) return ''; if(typeof document!=='undefined'&&document.body&&!document.getElementById('pzDefs')) pzDefs();
  const p=PZ[id]||{cl:{jp:'jpmil',rep:'qing',mil:'militia',abo:'atayal',gen:'merchant'}[g.f],hw:{jp:'kepi',rep:'qinghat',mil:'turban',abo:'woven',gen:'skullcap'}[g.f],fh:'mous',ag:1,fc:'oval'};
  const h=pzHash(id),rv=k=>((h>>>(k*3))%17)/16-.5;              // per-person small variation
  const fcol=(typeof FACT!=='undefined'&&FACT[g.f])?FACT[g.f].c:'#8a6a3a';
  const skin=p.sk==='abo'?PZ_SKIN.abo:(PZ_SKIN[g.f]||PZ_SKIN.gen);
  const ag=p.ag||0, hc=p.hc==='white'?'#e8e4da':p.hc==='grey'?'#8d877c':'#1e1712';
  const W={oval:[17,21],round:[18.5,19.5],long:[15.5,22.5],square:[18,20.5],small:[15.5,19.5]}[p.fc||'oval'];
  const fx=50,fy=52+rv(1)*1.5,rx=W[0]+rv(2)*1.2,ry=W[1]+rv(3)*1.2;
  const ex=p.ex||'calm', eyeY=fy-1+rv(4), eyeD=7+rv(5)*1.4;
  const ac=p.ac||[];
  let s='';
  // --- 背景
  s+=`<rect x="0" y="0" width="100" height="120" fill="url(#pzPaper)"/><circle cx="50" cy="56" r="44" fill="${fcol}" opacity=".16"/>`;
  s+='<g transform="translate(50 66) scale(1.16) translate(-50 -66)">';
  // --- 辮子（垂在肩後）
  const queue=p.hw==='queue'||ac.includes('queue')||p.hw==='skullcap'&&['rep','mil','gen'].includes(g.f)&&p.cl!=='suit'||p.hw==='qinghat';
  if(queue) s+=`<path d="M${fx+rx-4} ${fy+6} q8 14 3 30 q-2 10 2 22" stroke="${hc}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`;
  // --- 服裝
  s+=pzBody(p,g,skin,fx,fy+ry,h);
  // --- 脖子
  s+=`<path d="M${fx-7} ${fy+ry-6} L${fx-7.5} ${fy+ry+6} Q${fx} ${fy+ry+10} ${fx+7.5} ${fy+ry+6} L${fx+7} ${fy+ry-6}Z" fill="${skin}"/><path d="M${fx-7} ${fy+ry+1} Q${fx} ${fy+ry+6} ${fx+7} ${fy+ry+1}" stroke="#000" stroke-opacity=".12" stroke-width="3" fill="none"/>`;
  s+=pzCollar(p,fx,fy+ry);
  // --- 後腦頭髮（未戴帽者）
  if(['short','part','bald','queue','turban','redturban','bandana','woven','flowerband','feather','paiwanhw'].includes(p.hw)){
    if(p.hw==='queue') s+=`<path d="M${fx-rx+1} ${fy-6} Q${fx-rx} ${fy-ry-2} ${fx} ${fy-ry-3} Q${fx+rx} ${fy-ry-2} ${fx+rx-1} ${fy-6}" fill="none"/>`;
  }
  // --- 耳朵
  s+=`<ellipse cx="${fx-rx+.5}" cy="${eyeY+3}" rx="3" ry="5" fill="${skin}" stroke="${PZ_INK}" stroke-width=".7"/><ellipse cx="${fx+rx-.5}" cy="${eyeY+3}" rx="3" ry="5" fill="${skin}" stroke="${PZ_INK}" stroke-width=".7"/>`;
  if(ac.includes('earplug')) s+=`<circle cx="${fx-rx}" cy="${eyeY+5}" r="2.4" fill="#e9e3d3" stroke="${PZ_INK}" stroke-width=".6"/><circle cx="${fx+rx}" cy="${eyeY+5}" r="2.4" fill="#e9e3d3" stroke="${PZ_INK}" stroke-width=".6"/>`;
  // --- 臉
  const jaw=p.fc==='square'?`M${fx-rx} ${fy-4} Q${fx-rx} ${fy+ry-5} ${fx-rx+6} ${fy+ry-1} Q${fx} ${fy+ry+2} ${fx+rx-6} ${fy+ry-1} Q${fx+rx} ${fy+ry-5} ${fx+rx} ${fy-4} Q${fx+rx} ${fy-ry} ${fx} ${fy-ry} Q${fx-rx} ${fy-ry} ${fx-rx} ${fy-4}Z`
    :`M${fx-rx} ${fy-3} Q${fx-rx+1} ${fy+ry*.75} ${fx} ${fy+ry} Q${fx+rx-1} ${fy+ry*.75} ${fx+rx} ${fy-3} Q${fx+rx} ${fy-ry} ${fx} ${fy-ry} Q${fx-rx} ${fy-ry} ${fx-rx} ${fy-3}Z`;
  s+=`<path d="${jaw}" fill="${skin}" stroke="${PZ_INK}" stroke-width=".9"/><path d="${jaw}" fill="url(#pzShade)"/>`;
  // 剃髮的前額（清代髮式）
  if(queue&&p.hw!=='qinghat'&&p.hw!=='skullcap') s+=`<path d="M${fx-rx+2} ${fy-ry*.55} Q${fx} ${fy-ry-1.5} ${fx+rx-2} ${fy-ry*.55}" stroke="#7a6a5a" stroke-opacity=".35" stroke-width="5" fill="none"/>`;
  // --- 紋面（泰雅、太魯閣、賽德克）
  if(ac.includes('tattoo')){ s+=`<rect x="${fx-1.6}" y="${fy-ry+4}" width="3.2" height="11" fill="#2d3a4a" opacity=".75"/>`;
    s+=`<path d="M${fx-7} ${fy+ry-9} Q${fx} ${fy+ry-6} ${fx+7} ${fy+ry-9} L${fx+6} ${fy+ry-4} Q${fx} ${fy+ry-1} ${fx-6} ${fy+ry-4}Z" fill="#2d3a4a" opacity=".55"/>`; }
  // --- 年齡紋
  if(ag>=2) s+=`<path d="M${fx-7} ${fy-ry+9} q7 -2 14 0" stroke="${PZ_INK}" stroke-opacity=".35" stroke-width=".7" fill="none"/>`;
  if(ag>=3) s+=`<path d="M${fx-8} ${fy-ry+12} q8 -2 16 0 M${fx-rx+4} ${eyeY+9} q2 4 5 5 M${fx+rx-4} ${eyeY+9} q-2 4 -5 5" stroke="${PZ_INK}" stroke-opacity=".35" stroke-width=".7" fill="none"/>`;
  // --- 眉
  const bt={stern:2.2,fierce:3.4,sharp:1.4,calm:-.3}[ex]||0, bw=p.cl==='blackflag'||ex==='fierce'?2.2:1.6;
  const browC=p.hc==='white'?'#a8a296':p.hc==='grey'?'#5d574e':PZ_INK;
  s+=`<path d="M${fx-eyeD-4.5} ${eyeY-4.5-bt*.2} Q${fx-eyeD} ${eyeY-6.5} ${fx-eyeD+4} ${eyeY-4.5+bt}" stroke="${browC}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>
      <path d="M${fx+eyeD+4.5} ${eyeY-4.5-bt*.2} Q${fx+eyeD} ${eyeY-6.5} ${fx+eyeD-4} ${eyeY-4.5+bt}" stroke="${browC}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  // --- 眼
  const eh=ex==='fierce'?1.5:ex==='calm'?1.0:1.25;
  [-1,1].forEach(k=>{const cx=fx+k*eyeD; s+=`<path d="M${cx-3.4} ${eyeY} Q${cx} ${eyeY-2.4*eh} ${cx+3.4} ${eyeY}" stroke="${PZ_INK}" stroke-width="1" fill="none"/><circle cx="${cx+k*.2}" cy="${eyeY-.4}" r="1.25" fill="${PZ_INK}"/>`;
    if(ag>=2) s+=`<path d="M${cx-3} ${eyeY+2} q3 1.4 6 0" stroke="${PZ_INK}" stroke-opacity=".3" stroke-width=".6" fill="none"/>`; });
  // --- 鼻
  const nl=6+rv(6)*2+(p.fc==='long'?1.5:0);
  s+=`<path d="M${fx+.5} ${eyeY+1} Q${fx+2.4} ${eyeY+nl} ${fx+1.2} ${eyeY+nl+1.2} Q${fx} ${eyeY+nl+2} ${fx-2} ${eyeY+nl+.8}" stroke="${PZ_INK}" stroke-width=".8" fill="none" stroke-opacity=".8"/>`;
  // --- 嘴
  const my=eyeY+nl+6.2, mw=ex==='calm'?4.2:4.8, mc=ex==='calm'?.8:ex==='fierce'?-1:-.3;
  s+=`<path d="M${fx-mw} ${my} Q${fx} ${my+mc} ${fx+mw} ${my}" stroke="#6b2e22" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  // --- 疤
  if(ac.includes('scar')) s+=`<path d="M${fx+5} ${eyeY+3} l6 7" stroke="#8a3d2c" stroke-width="1" opacity=".75"/>`;
  // --- 鬍鬚
  s+=pzBeard(p.fh,fx,my,hc,ag,rx,ry,fy);
  // --- 眼鏡
  if(ac.includes('glasses')) s+=`<g stroke="#3a3026" stroke-width=".9" fill="#fff" fill-opacity=".12"><circle cx="${fx-eyeD}" cy="${eyeY}" r="4.3"/><circle cx="${fx+eyeD}" cy="${eyeY}" r="4.3"/><path d="M${fx-eyeD+4.3} ${eyeY} h${2*eyeD-8.6} M${fx-eyeD-4.3} ${eyeY} l-${rx-eyeD-4} -1 M${fx+eyeD+4.3} ${eyeY} l${rx-eyeD-4} -1" fill="none"/></g>`;
  if(ac.includes('pince')) s+=`<g stroke="#3a3026" stroke-width=".8" fill="#fff" fill-opacity=".12"><ellipse cx="${fx-eyeD}" cy="${eyeY}" rx="4" ry="3.3"/><ellipse cx="${fx+eyeD}" cy="${eyeY}" rx="4" ry="3.3"/><path d="M${fx-eyeD+4} ${eyeY-.5} q${eyeD-4} -2 ${2*eyeD-8} 0 M${fx+eyeD+4} ${eyeY} q4 6 1 16" fill="none"/></g>`;
  // --- 髮型與頭飾
  s+=pzHead(p,g,fx,fy,rx,ry,hc,fcol);
  s+='</g>';
  // --- 外框
  s+=`<rect x="1.2" y="1.2" width="97.6" height="117.6" fill="none" stroke="${fcol}" stroke-width="2.4"/><rect x="4" y="4" width="92" height="112" fill="none" stroke="${PZ_INK}" stroke-opacity=".35" stroke-width=".6"/>`;
  const sz=size||48, cls=(opt&&opt.cls)||'';
  return `<svg class="pz ${cls}" viewBox="0 0 100 120" width="${sz}" height="${Math.round(sz*1.2)}" role="img" aria-label="${g.n}畫像"><g filter="${sz>=40?'url(#pzInk)':''}">${s}</g></svg>`;
}

function pzBody(p,g,skin,fx,y0,h){
  const pick=a=>a[(h>>>7)%a.length];
  const top=y0+2, sh=(fill,extra='')=>`<path d="M4 120 L6 ${top+16} Q10 ${top+3} ${fx-14} ${top} L${fx+14} ${top} Q90 ${top+3} 94 ${top+16} L96 120Z" fill="${fill}" stroke="${PZ_INK}" stroke-width=".9"/>${extra}`;
  switch(p.cl){
    case 'jpmil': return sh('#1f2a3c',`<g fill="#c9a54a"><circle cx="${fx}" cy="${top+14}" r="1.4"/><circle cx="${fx}" cy="${top+22}" r="1.4"/><circle cx="${fx}" cy="${top+30}" r="1.4"/></g><path d="M8 ${top+12} q12 -6 24 -6 M92 ${top+12} q-12 -6 -24 -6" stroke="#c9a54a" stroke-width="3.2" fill="none"/><path d="M14 ${top+24} q8 -2 14 0 M72 ${top+24} q8 -2 14 0" stroke="#c9a54a" stroke-width=".9" fill="none"/>`);
    case 'prince': return sh('#1f2a3c',`<path d="M24 ${top+4} L78 120" stroke="#b3261e" stroke-width="7" opacity=".9"/><path d="M8 ${top+12} q12 -6 24 -6 M92 ${top+12} q-12 -6 -24 -6" stroke="#d8b45a" stroke-width="3.6" fill="none"/><circle cx="34" cy="${top+28}" r="3.2" fill="#d8b45a" stroke="${PZ_INK}" stroke-width=".5"/>`);
    case 'navy': return sh('#141a26',`<g fill="#d8b45a"><circle cx="${fx-7}" cy="${top+16}" r="1.3"/><circle cx="${fx+7}" cy="${top+16}" r="1.3"/><circle cx="${fx-7}" cy="${top+25}" r="1.3"/><circle cx="${fx+7}" cy="${top+25}" r="1.3"/></g><path d="M10 ${top+12} q10 -4 20 -5 M90 ${top+12} q-10 -4 -20 -5" stroke="#d8b45a" stroke-width="2.6" fill="none"/>`);
    case 'police': return sh('#2b3140',`<g fill="#bcbcbc"><circle cx="${fx}" cy="${top+14}" r="1.3"/><circle cx="${fx}" cy="${top+22}" r="1.3"/></g><path d="M8 ${top+12} q12 -6 24 -6 M92 ${top+12} q-12 -6 -24 -6" stroke="#9aa1ad" stroke-width="2.4" fill="none"/>`);
    case 'suit': return sh('#2e2b2a',`<path d="M${fx-14} ${top} L${fx-3} ${top+26} L${fx} ${top+12} L${fx+3} ${top+26} L${fx+14} ${top}" fill="#f3efe6" stroke="${PZ_INK}" stroke-width=".6"/><path d="M${fx-14} ${top} L${fx-4} ${top+30} L${fx-12} ${top+40} M${fx+14} ${top} L${fx+4} ${top+30} L${fx+12} ${top+40}" stroke="${PZ_INK}" stroke-width=".8" fill="none"/>${(p.ac||[]).includes('bowtie')?`<path d="M${fx-5} ${top+3} l5 2.5 l5 -2.5 v5 l-5 -2.5 l-5 2.5z" fill="#1a1a1a"/>`:`<path d="M${fx-1.8} ${top+4} h3.6 l1.4 14 l-3.2 4 l-3.2 -4z" fill="#5a2a22"/>`}`);
    case 'field': return sh('#7a6a48',`<path d="M${fx-12} ${top} L${fx} ${top+14} L${fx+12} ${top}" fill="#e9e0c8" stroke="${PZ_INK}" stroke-width=".6"/><rect x="18" y="${top+20}" width="12" height="9" fill="#6a5a3c" stroke="${PZ_INK}" stroke-width=".5"/><path d="M30 ${top+4} L70 120" stroke="#5a3a1e" stroke-width="2.4"/>`);
    case 'qing': return sh('#24305a',`<rect x="${fx-15}" y="${top+16}" width="30" height="28" fill="#3a4a7a" stroke="#c9a54a" stroke-width="1.2"/><path d="M${fx-9} ${top+36} q9 -14 18 0" stroke="#e2c06a" stroke-width="1.3" fill="none"/><circle cx="${fx}" cy="${top+26}" r="3.4" fill="none" stroke="#e2c06a" stroke-width="1"/>${(p.ac||[]).includes('beads')?`<path d="M${fx-12} ${top+2} Q${fx} ${top+40} ${fx+12} ${top+2}" stroke="#7a3a22" stroke-width="2.6" fill="none" stroke-dasharray="2.4 1.2"/>`:''}`);
    case 'qingmil': return sh('#5a2a22',`<path d="M10 ${top+8} q40 -6 80 0" stroke="#2a1a12" stroke-width="5" fill="none"/><circle cx="${fx}" cy="${top+28}" r="9" fill="#efe2c0" stroke="${PZ_INK}" stroke-width=".8"/><text x="${fx}" y="${top+32}" font-size="11" text-anchor="middle" fill="#7a1d14" font-family="serif" font-weight="700">勇</text>`);
    case 'blackflag': return sh('#141210',`<path d="M${fx-14} ${top} L${fx} ${top+18} L${fx+14} ${top}" fill="none" stroke="#b3261e" stroke-width="2"/><path d="M8 ${top+20} q40 8 84 0" stroke="#b3261e" stroke-width="1.6" fill="none"/>`);
    case 'militia': return sh(pick(['#3f5a72','#4a4038','#55584a','#2f3a48','#6a5038','#4f6468']),`<path d="M${fx} ${top} v40" stroke="${PZ_INK}" stroke-width=".8"/><g stroke="#e8dcc0" stroke-width="1.4">${[10,18,26].map(d=>`<path d="M${fx-4} ${top+d} h8"/>`).join('')}</g><path d="M6 ${top+30} Q50 ${top+22} 94 ${top+30}" stroke="#7a5a3a" stroke-width="3" fill="none"/>`);
    case 'merchant': return sh(pick(['#4a3626','#3a3f4a','#5a4030','#2e3a34']),`<path d="M${fx-14} ${top} Q${fx} ${top+10} ${fx+14} ${top}" fill="#2b2320"/><path d="M${fx} ${top+4} v40" stroke="#c9a54a" stroke-width=".8"/><g fill="#c9a54a">${[12,20,28].map(d=>`<circle cx="${fx}" cy="${top+d}" r="1.2"/>`).join('')}</g><path d="M14 ${top+38} Q50 ${top+30} 86 ${top+38}" stroke="#2b2320" stroke-width="12" fill="none" opacity=".6"/>`);
    case 'gown': case 'scholar': return sh(p.cl==='gown'?pick(['#5d6a6e','#4e5a48','#6a5a4a','#3e4652']):pick(['#6f7f8a','#7a7466','#5f7468','#8a7a64']),`<path d="M${fx-12} ${top+1} Q${fx-2} ${top+8} ${fx+12} ${top+16}" stroke="${PZ_INK}" stroke-width=".9" fill="none"/><g fill="#e8dcc0">${[8,14].map(d=>`<circle cx="${fx+d-2}" cy="${top+d*.9+2}" r="1"/>`).join('')}</g>`);
    case 'yellowrobe': return sh('#b08a2a',`<path d="M${fx-12} ${top+1} Q${fx-2} ${top+8} ${fx+12} ${top+16}" stroke="${PZ_INK}" stroke-width=".9" fill="none"/><path d="M${fx-10} ${top+26} q10 -10 20 0 q-10 8 -20 0z" fill="none" stroke="#7a1d14" stroke-width="1"/>`);
    case 'atayal': case 'sediq': case 'truku': { const c={atayal:['#efe7d6','#a8291d'],sediq:['#efe7d6','#7a1d14'],truku:['#e9e0cc','#b3412a']}[p.cl];
      return sh(c[0],`${[0,1,2,3].map(i=>`<path d="M6 ${top+12+i*8} Q50 ${top+6+i*8} 94 ${top+12+i*8}" stroke="${c[1]}" stroke-width="${i%2?1.4:3}" fill="none"/>`).join('')}<path d="M${fx-12} ${top} L${fx} ${top+16} L${fx+12} ${top}" fill="${skin}" stroke="${PZ_INK}" stroke-width=".6"/>`); }
    case 'paiwan': return sh('#1a1614',`<path d="M${fx-14} ${top} L${fx} ${top+14} L${fx+14} ${top}" fill="${skin}"/><path d="M10 ${top+22} Q50 ${top+14} 90 ${top+22}" stroke="#c9a54a" stroke-width="3" fill="none"/><path d="M10 ${top+28} Q50 ${top+20} 90 ${top+28}" stroke="#b3261e" stroke-width="2" fill="none" stroke-dasharray="3 2"/>${(p.ac||[]).includes('beads2')?`<path d="M${fx-13} ${top+1} Q${fx} ${top+26} ${fx+13} ${top+1}" stroke="#d4822a" stroke-width="3" fill="none" stroke-dasharray="2.6 1.4"/>`:''}`);
    case 'bunun': return sh('#6a4a2c',`<path d="M${fx-16} ${top} L${fx-8} 120 M${fx+16} ${top} L${fx+8} 120" stroke="${PZ_INK}" stroke-width=".9"/><path d="M${fx-8} ${top+2} L${fx} ${top+18} L${fx+8} ${top+2}" fill="#efe7d6"/><path d="M14 ${top+30} l6 -4 l6 4 l6 -4 M68 ${top+30} l6 -4 l6 4 l6 -4" stroke="#e8dcc0" stroke-width="1.2" fill="none"/>`);
    case 'tsou': return sh('#a8291d',`<path d="M${fx-14} ${top} L${fx} ${top+16} L${fx+14} ${top}" fill="#1f3a5a"/><path d="M8 ${top+24} Q50 ${top+16} 92 ${top+24}" stroke="#1f3a5a" stroke-width="4" fill="none"/>`);
    case 'amis': return sh('#efe7d6',`<path d="M${fx-14} ${top} L${fx} ${top+14} L${fx+14} ${top}" fill="${skin}"/><path d="M6 ${top+16} Q50 ${top+8} 94 ${top+16}" stroke="#b3261e" stroke-width="5" fill="none"/><path d="M6 ${top+24} Q50 ${top+16} 94 ${top+24}" stroke="#1a1a1a" stroke-width="2" fill="none"/>`);
  }
  return sh('#5a4a3a');
}
function pzCollar(p,fx,y){
  if(['jpmil','prince','police'].includes(p.cl)) return `<path d="M${fx-9} ${y-1} h18 v6 h-18z" fill="${p.cl==='police'?'#2b3140':'#1f2a3c'}" stroke="${PZ_INK}" stroke-width=".6"/><path d="M${fx-9} ${y+1} h5 M${fx+4} ${y+1} h5" stroke="#b3261e" stroke-width="2"/>`;
  if(p.cl==='navy') return `<path d="M${fx-9} ${y-1} h18 v6 h-18z" fill="#141a26" stroke="#d8b45a" stroke-width=".8"/>`;
  if(['qing','gown','scholar','merchant','yellowrobe'].includes(p.cl)) return `<path d="M${fx-8.5} ${y} q8.5 4 17 0 v4 q-8.5 4 -17 0z" fill="${p.cl==='qing'?'#1c2546':'#3a3330'}"/>`;
  return '';
}
function pzBeard(t,fx,my,hc,ag,rx,ry,fy){
  const c=hc, k=PZ_INK;
  switch(t){
    case 'mous': return `<path d="M${fx-7} ${my-.6} Q${fx-3} ${my-4} ${fx} ${my-2.4} Q${fx+3} ${my-4} ${fx+7} ${my-.6} Q${fx+3} ${my-2} ${fx} ${my-1.2} Q${fx-3} ${my-2} ${fx-7} ${my-.6}Z" fill="${c}"/>`;
    case 'kaiser': return `<path d="M${fx-10} ${my-5} Q${fx-6} ${my-1} ${fx} ${my-2.6} Q${fx+6} ${my-1} ${fx+10} ${my-5} Q${fx+7} ${my-2.2} ${fx} ${my-1.2} Q${fx-7} ${my-2.2} ${fx-10} ${my-5}Z" fill="${c}"/>`;
    case 'walrus': return `<path d="M${fx-8} ${my+2} Q${fx-6} ${my-5} ${fx} ${my-3} Q${fx+6} ${my-5} ${fx+8} ${my+2} Q${fx+3} ${my} ${fx} ${my} Q${fx-3} ${my} ${fx-8} ${my+2}Z" fill="${c}"/>`;
    case 'thin': return `<path d="M${fx-2} ${my-2} Q${fx-6} ${my-1} ${fx-7} ${my+3} M${fx+2} ${my-2} Q${fx+6} ${my-1} ${fx+7} ${my+3}" stroke="${c}" stroke-width="1" fill="none"/>`;
    case 'goatee': return `<path d="M${fx-6} ${my-.8} Q${fx} ${my-4} ${fx+6} ${my-.8} Q${fx} ${my-2} ${fx-6} ${my-.8}Z" fill="${c}"/><path d="M${fx-3} ${my+3} Q${fx} ${my+12} ${fx+3} ${my+3}Z" fill="${c}"/>`;
    case 'thinlong': return `<path d="M${fx-2} ${my-2} Q${fx-6} ${my} ${fx-6} ${my+5} M${fx+2} ${my-2} Q${fx+6} ${my} ${fx+6} ${my+5}" stroke="${c}" stroke-width="1" fill="none"/><path d="M${fx-2.5} ${my+3} Q${fx} ${my+20} ${fx+2.5} ${my+3}Z" fill="${c}"/>`;
    case 'full': return `<path d="M${fx-rx+2} ${my-8} Q${fx-rx+3} ${my+10} ${fx} ${my+13} Q${fx+rx-3} ${my+10} ${fx+rx-2} ${my-8} Q${fx+rx-6} ${my+1} ${fx+4} ${my+1.5} Q${fx} ${my+3} ${fx-4} ${my+1.5} Q${fx-rx+6} ${my+1} ${fx-rx+2} ${my-8}Z" fill="${c}" opacity=".95"/><path d="M${fx-7} ${my-.6} Q${fx} ${my-4.5} ${fx+7} ${my-.6} Q${fx} ${my-2} ${fx-7} ${my-.6}Z" fill="${c}"/><path d="M${fx-3.6} ${my} q3.6 1.2 7.2 0" stroke="#6b2e22" stroke-width="1"/>`;
    case 'longbeard': return `<path d="M${fx-rx+3} ${my-7} Q${fx-rx+4} ${my+14} ${fx-3} ${my+30} L${fx} ${my+36} L${fx+3} ${my+30} Q${fx+rx-4} ${my+14} ${fx+rx-3} ${my-7} Q${fx+rx-6} ${my+1} ${fx+4} ${my+1.5} Q${fx} ${my+3} ${fx-4} ${my+1.5} Q${fx-rx+6} ${my+1} ${fx-rx+3} ${my-7}Z" fill="${c}"/><path d="M${fx-9} ${my} Q${fx} ${my-5} ${fx+9} ${my} Q${fx} ${my-2} ${fx-9} ${my}Z" fill="${c}"/><path d="M${fx-2} ${my+8} q1 12 2 22 M${fx+3} ${my+8} q0 10 -1 20" stroke="${k}" stroke-opacity=".25" stroke-width=".6" fill="none"/>`;
    case 'stubble': return `<path d="M${fx-rx+4} ${my-6} Q${fx} ${my+14} ${fx+rx-4} ${my-6}" stroke="${k}" stroke-opacity=".22" stroke-width="5" fill="none" stroke-dasharray="1 1.2"/>`;
  }
  return '';
}
function pzHead(p,g,fx,fy,rx,ry,hc,fcol){
  const top=fy-ry, k=PZ_INK;
  const hair=(extra='')=>`<path d="M${fx-rx-.5} ${fy-2} Q${fx-rx-2} ${top-3} ${fx} ${top-4} Q${fx+rx+2} ${top-3} ${fx+rx+.5} ${fy-2} Q${fx+rx-3} ${top+5} ${fx} ${top+4} Q${fx-rx+3} ${top+5} ${fx-rx-.5} ${fy-2}Z" fill="${hc}"/>${extra}`;
  switch(p.hw){
    case 'kepi': { const band=p.cl==='police'?'#2b3140':'#b3261e';
      return `<path d="M${fx-rx-1} ${fy-ry+7} L${fx-rx+1} ${top-12} Q${fx} ${top-15} ${fx+rx-1} ${top-12} L${fx+rx+1} ${fy-ry+7}Z" fill="#1f2a3c" stroke="${k}" stroke-width=".8"/><rect x="${fx-rx-1}" y="${fy-ry+1}" width="${2*rx+2}" height="5.5" fill="${band}"/><path d="M${fx-rx} ${fy-ry+7} Q${fx} ${fy-ry+14} ${fx+rx} ${fy-ry+7}" fill="#111" stroke="${k}" stroke-width=".6"/><circle cx="${fx}" cy="${top-4}" r="2.2" fill="#d8b45a"/>`; }
    case 'navycap': return `<path d="M${fx-rx-4} ${fy-ry+4} Q${fx} ${top-16} ${fx+rx+4} ${fy-ry+4}Z" fill="#141a26" stroke="${k}" stroke-width=".8"/><rect x="${fx-rx}" y="${fy-ry+1}" width="${2*rx}" height="5" fill="#141a26" stroke="#d8b45a" stroke-width=".8"/><path d="M${fx-rx+1} ${fy-ry+6} Q${fx} ${fy-ry+13} ${fx+rx-1} ${fy-ry+6}" fill="#0a0a0a"/><path d="M${fx-4} ${top-3} l4 -3 l4 3 l-4 3z" fill="#d8b45a"/>`;
    case 'short': return hair();
    case 'part': return hair(`<path d="M${fx-5} ${top-3} Q${fx-3} ${top+2} ${fx-6} ${top+6}" stroke="#f0e6d0" stroke-opacity=".35" stroke-width="1" fill="none"/>`);
    case 'bald': return `<path d="M${fx-rx-.5} ${fy-2} Q${fx-rx} ${fy-12} ${fx-rx+4} ${fy-14} M${fx+rx+.5} ${fy-2} Q${fx+rx} ${fy-12} ${fx+rx-4} ${fy-14}" stroke="${hc}" stroke-width="3.4" fill="none"/>`;
    case 'queue': return `<path d="M${fx-rx-.4} ${fy-4} Q${fx-rx-1} ${fy-ry+3} ${fx-rx+5} ${top+3} M${fx+rx+.4} ${fy-4} Q${fx+rx+1} ${fy-ry+3} ${fx+rx-5} ${top+3}" stroke="${hc}" stroke-width="2.6" fill="none"/>`;
    case 'skullcap': return `<path d="M${fx-rx-.8} ${fy-ry+7} Q${fx-rx} ${top-9} ${fx} ${top-10} Q${fx+rx} ${top-9} ${fx+rx+.8} ${fy-ry+7}Z" fill="#1c1714" stroke="${k}" stroke-width=".7"/><path d="M${fx} ${top-10} V${fy-ry+7} M${fx-rx+3} ${top-3} Q${fx} ${top-6} ${fx+rx-3} ${top-3}" stroke="#4a3e36" stroke-width=".7" fill="none"/><circle cx="${fx}" cy="${top-11}" r="2" fill="#a8291d"/><rect x="${fx-3}" y="${fy-ry+2}" width="6" height="4" fill="#2f6a4a"/>`;
    case 'qinghat': return `<path d="M${fx-rx-9} ${fy-ry+7} Q${fx} ${top-20} ${fx+rx+9} ${fy-ry+7} Q${fx} ${fy-ry+2} ${fx-rx-9} ${fy-ry+7}Z" fill="#2a1f1a" stroke="${k}" stroke-width=".8"/><path d="M${fx-rx-6} ${fy-ry+5} Q${fx} ${top-16} ${fx+rx+6} ${fy-ry+5} Q${fx} ${top-6} ${fx-rx-6} ${fy-ry+5}Z" fill="#a8291d"/><circle cx="${fx}" cy="${top-15}" r="3" fill="${g.f==='rep'&&p.cl==='qingmil'?'#3a6aa8':'#c9a54a'}" stroke="${k}" stroke-width=".6"/><path d="M${fx+2} ${top-14} q14 2 18 16" stroke="#6a8a5a" stroke-width="1.6" fill="none" opacity="${p.cl==='qing'?'.9':'0'}"/>`;
    case 'turban': case 'redturban': case 'bandana': { const c=p.hw==='redturban'?'#9a2218':p.hw==='bandana'?'#3a4a5a':'#16120f';
      return `<path d="M${fx-rx-2} ${fy-ry+8} Q${fx-rx-3} ${top-10} ${fx} ${top-11} Q${fx+rx+3} ${top-10} ${fx+rx+2} ${fy-ry+8} Q${fx} ${fy-ry+3} ${fx-rx-2} ${fy-ry+8}Z" fill="${c}" stroke="${k}" stroke-width=".7"/><path d="M${fx-rx} ${top-2} Q${fx} ${top+4} ${fx+rx} ${top-4} M${fx-rx+2} ${top-7} Q${fx} ${top-1} ${fx+rx-2} ${top-8}" stroke="#000" stroke-opacity=".35" stroke-width="1" fill="none"/>${p.hw==='bandana'?`<path d="M${fx+rx} ${fy-ry+4} l7 4 l-3 6" stroke="${c}" stroke-width="3" fill="none"/>`:''}`; }
    case 'woven': { const c=p.cl==='truku'?'#b3412a':p.cl==='sediq'?'#7a1d14':'#a8291d';
      return hair(`<path d="M${fx-rx-1} ${top+5} Q${fx} ${top+1} ${fx+rx+1} ${top+5} L${fx+rx+1} ${top+10} Q${fx} ${top+6} ${fx-rx-1} ${top+10}Z" fill="${c}" stroke="${k}" stroke-width=".6"/><path d="M${fx-rx} ${top+7.5} Q${fx} ${top+3.5} ${fx+rx} ${top+7.5}" stroke="#efe7d6" stroke-width=".9" stroke-dasharray="2 1.5" fill="none"/>`); }
    case 'flowerband': return hair(`<path d="M${fx-rx-1} ${top+4} Q${fx} ${top} ${fx+rx+1} ${top+4}" stroke="#2f6a4a" stroke-width="3.4" fill="none"/>${[-10,-4,3,9].map((d,i)=>`<circle cx="${fx+d}" cy="${top+1.5+Math.abs(d)*.12}" r="2.4" fill="${['#e8c44a','#d4622a','#f0e6d0','#c03a5a'][i]}"/>`).join('')}`);
    case 'paiwanhw': return hair(`<path d="M${fx-rx-1} ${top+4} Q${fx} ${top-1} ${fx+rx+1} ${top+4} L${fx+rx+1} ${top+9} Q${fx} ${top+4} ${fx-rx-1} ${top+9}Z" fill="#1a1614" stroke="#c9a54a" stroke-width="1"/><path d="M${fx-5} ${top+2} q-3 -6 0 -10 M${fx+5} ${top+2} q3 -6 0 -10" stroke="#f0e6d0" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M${fx} ${top+1} L${fx+2} ${top-22} L${fx+5} ${top-20} Z" fill="#2a2420" stroke="#f0e6d0" stroke-width=".6"/>`);
    case 'leathercap': return `<path d="M${fx-rx-1.5} ${fy-ry+8} Q${fx-rx-2} ${top-8} ${fx} ${top-9} Q${fx+rx+2} ${top-8} ${fx+rx+1.5} ${fy-ry+8} Q${fx} ${fy-ry+4} ${fx-rx-1.5} ${fy-ry+8}Z" fill="#7a5634" stroke="${k}" stroke-width=".8"/><path d="M${fx-rx+2} ${top-1} Q${fx} ${top+2} ${fx+rx-2} ${top-1} M${fx} ${top-9} V${fy-ry+5}" stroke="#4a3220" stroke-width=".8" fill="none"/>`;
    case 'tsoucap': return `<path d="M${fx-rx-1.5} ${fy-ry+8} Q${fx-rx-2} ${top-8} ${fx} ${top-9} Q${fx+rx+2} ${top-8} ${fx+rx+1.5} ${fy-ry+8} Q${fx} ${fy-ry+4} ${fx-rx-1.5} ${fy-ry+8}Z" fill="#6a4a2c" stroke="${k}" stroke-width=".8"/><path d="M${fx-rx} ${fy-ry+4} Q${fx} ${fy-ry} ${fx+rx} ${fy-ry+4}" stroke="#a8291d" stroke-width="2.4" fill="none"/>${[[-4,-28,-14],[2,-32,-6],[8,-27,4]].map(([x,y,r])=>`<path d="M${fx+x} ${top-6} Q${fx+x+r*.3} ${top+y*.6} ${fx+x+r*.5} ${top+y}" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${fx+x} ${top-6} Q${fx+x+r*.3} ${top+y*.6} ${fx+x+r*.5} ${top+y}" stroke="#f0e6d0" stroke-width=".6" fill="none"/>`).join('')}`;
    case 'feather': return hair(`<path d="M${fx-rx-1} ${top+5} Q${fx} ${top+1} ${fx+rx+1} ${top+5}" stroke="#b3261e" stroke-width="4" fill="none"/>${[-14,-9,-4,1,6,11,16].map((d,i)=>`<path d="M${fx+d*.9} ${top+3} Q${fx+d*1.2} ${top-10} ${fx+d*1.5} ${top-18+Math.abs(d)*.5}" stroke="#f3eee2" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M${fx+d*.9} ${top+3} Q${fx+d*1.2} ${top-10} ${fx+d*1.5} ${top-18+Math.abs(d)*.5}" stroke="${k}" stroke-width=".4" fill="none" opacity=".5"/>`).join('')}`);
    case 'brim': return `<ellipse cx="${fx}" cy="${fy-ry+5}" rx="${rx+11}" ry="5" fill="#8a7a58" stroke="${k}" stroke-width=".8"/><path d="M${fx-rx+1} ${fy-ry+5} Q${fx-rx+1} ${top-11} ${fx} ${top-12} Q${fx+rx-1} ${top-11} ${fx+rx-1} ${fy-ry+5}Z" fill="#9a8a66" stroke="${k}" stroke-width=".8"/><path d="M${fx-rx+1} ${fy-ry+2} Q${fx} ${fy-ry} ${fx+rx-1} ${fy-ry+2}" stroke="#5a4a32" stroke-width="2.2" fill="none"/>`;
  }
  return hair();
}
