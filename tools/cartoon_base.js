// Flat 2D cartoon engine. SVG drawn as a pure function of t (s). Scenes file defines CUES, SCENES, DURATION.
const OUT='#26232f',SW=6,W=1080,H=1920,FONT=`'Baloo Da 2','Noto Sans Bengali',sans-serif`;
const C={skin:'#f4c9a0',skinSh:'#e2ad82',cheek:'#f08f8f',navy:'#2f3a5c',navySh:'#242d49',red:'#a8453a',mustard:'#e9a520',gold:'#f2b628',cream:'#efe3c8',paper:'#e9dfc8',brick:'#5d6577',brickSh:'#4c5364',grass:'#7a9a4a',rock:'#a07856',rockSh:'#7d5a40',water:'#4f9fd1',waterL:'#8fd0ef',white:'#fbf7ee',hair:'#3b2a22'};
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x), lerp=(a,b,x)=>a+(b-a)*x;
const st_=`stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${st_} ${x}/>`;
const E=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${st_} ${x}/>`;
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${st_} ${e}/>`;
const G=(tr,i)=>`<g transform="${tr}">${i}</g>`;
const line=(d,w=5)=>`<path d="${d}" stroke="${OUT}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
// Puppet. o:{x,y(feet),s,coat,coatSh,pants,vest,tie(false=none),hair,mustache,hat:'bowler'|'cap'|'police'|svg-string,capColor,look:-1..1,talk,point,armUp,wave:0..1,mood:'happy'|'shock'|'sad',flip,seed}
function character(t,o){
  const s=o.s||1,sd=o.seed||0,bob=Math.sin((t+sd)*2.2)*4,lk=o.look||0,ex=lk*12;
  const coat=o.coat||C.navy,arm=(r)=>G(`rotate(${r})`,P('M-16,0 L16,0 L14,175 L-14,175 Z',coat)+E(0,186,20,20,C.skin));
  const wv=o.wave?Math.sin(t*7)*25*o.wave:0,sw=Math.sin((t+sd)*1.6)*4;
  const aR=o.point?-80:o.armUp?-150+wv:8+sw, aL=o.armsUp?150-wv:-8-sw;
  let g=`<ellipse rx="95" ry="16" fill="#000" opacity=".28"/>`+P('M-44,-150 L-46,-12 L-8,-12 L-6,-150 Z',o.pants||'#2b2b38')+P('M6,-150 L8,-12 L46,-12 L44,-150 Z',o.pants||'#2b2b38')+E(-30,-8,34,14,'#1f1d26')+E(30,-8,34,14,'#1f1d26');
  const by=-145+bob*.4;
  g+=G(`translate(0,${by})`,G('translate(-62,-215)',arm(aL))+P('M-80,-230 Q-92,-110 -76,0 L76,0 Q92,-110 80,-230 Q0,-262 -80,-230 Z',coat)
    +`<path d="M-64,0 L64,0 L66,-60 L-66,-60 Z" fill="${o.coatSh||C.navySh}" opacity=".55"/>`+(o.vest?P('M-34,-238 L34,-238 L30,-40 L-30,-40 Z',o.vest):'')
    +P('M-22,-246 L0,-200 L22,-246 Z',C.white)+(o.tie!==false?P('M-8,-214 L8,-214 L13,-120 L0,-100 L-13,-120 Z',o.tie||C.mustard):'')+G('translate(62,-215)',arm(aR)));
  let h=P('M-14,40 L14,40 L12,78 L-12,78 Z',C.skinSh)+E(-62,0,14,20,C.skin)+E(62,0,14,20,C.skin)+E(0,-10,64,78,C.skin);
  if(o.hair)h+=P('M-60,-40 Q-50,-95 0,-92 Q50,-95 60,-40 Q30,-70 0,-62 Q-30,-70 -60,-40 Z',o.hair);
  if(((t+sd*1.37)%3.3)<.12)h+=line(`M${ex-26},-14 h20 M${ex+8},-14 h20`);
  else{const r=o.mood==='shock'?15:12;h+=E(ex-16,-14,r,r+2,'#fff','stroke-width="4"')+E(ex+18,-14,r,r+2,'#fff','stroke-width="4"')+`<circle cx="${ex*1.4-14}" cy="-12" r="5" fill="${OUT}"/><circle cx="${ex*1.4+20}" cy="-12" r="5" fill="${OUT}"/>`;}
  const bw=o.mood==='sad'?6:-8;h+=line(`M${ex-34},-38 q12,${bw} 24,0 M${ex+8},-38 q12,${bw} 24,0`)+line(`M${ex-3},-4 q8,14 -2,18`,4);
  h+=`<ellipse cx="${ex-38}" cy="14" rx="13" ry="8" fill="${C.cheek}" opacity=".7"/><ellipse cx="${ex+40}" cy="14" rx="13" ry="8" fill="${C.cheek}" opacity=".7"/>`;
  if(o.mustache)h+=P(`M${ex-36},30 Q${ex-20},12 ${ex},24 Q${ex+20},12 ${ex+36},30 Q${ex+18},40 ${ex},32 Q${ex-18},40 ${ex-36},30 Z`,C.hair,'stroke-width="4"');
  const my=o.mustache?44:34,open=o.talk&&Math.sin(t*17+sd)>.1;
  h+=(open||o.mood==='shock')?E(ex+2,my,12,o.mood==='shock'?16:10,'#7a2a2a','stroke-width="4"'):line(`M${ex-14},${my-4} Q${ex+2},${my+(o.mood==='sad'?-6:10)} ${ex+18},${my-4}`);
  const hat={bowler:P('M-80,-62 Q0,-82 80,-62 Q70,-50 0,-56 Q-70,-50 -80,-62 Z','#2a2630')+P('M-52,-62 Q-56,-140 0,-142 Q56,-140 52,-62 Z','#2a2630')+`<path d="M-52,-76 Q0,-86 52,-76" stroke="${C.mustard}" stroke-width="12" fill="none"/>`,
    cap:P('M-62,-50 Q-60,-120 0,-122 Q60,-120 62,-50 Z',o.capColor||C.red)+P('M10,-56 Q80,-60 96,-44 Q60,-40 10,-46 Z',o.capColor||C.red),
    police:P('M-66,-58 L66,-58 L74,-110 Q0,-130 -74,-110 Z',C.navy)+R(-62,-66,124,16,'#1c1c25',4)+`<circle cy="-92" r="9" fill="${C.gold}"/>`};
  h+=hat[o.hat]||(o.hat&&o.hat[0]==='<'?o.hat:'');
  g+=G(`translate(0,${by-345+bob*.2}) rotate(${Math.sin((t+sd)*.9)*3+lk*4}) scale(1.28)`,h);
  return G(`translate(${o.x},${o.y}) scale(${(o.flip?-1:1)*s},${s})`,g);
}
function sparkles(t,pts,col='#fff6c8'){return pts.map(([x,y,z=26,p=0])=>{const k=.5+.5*Math.sin(t*6+p),r=z*(.4+.6*k),q=r*.18;
  return `<path transform="translate(${x},${y}) rotate(${t*40+p*30})" d="M0,${-r} Q${q},${-q} ${r},0 Q${q},${q} 0,${r} Q${-q},${q} ${-r},0 Q${-q},${-q} 0,${-r} Z" fill="${col}" opacity="${.55+.45*k}"/>`}).join('')}
function bricks(x,y,w,h,col=C.brick){let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
  for(let r=0,yy=y;yy<y+h;r++,yy+=46)for(let xx=x-(r%2)*60;xx<x+w;xx+=120)s+=`<rect x="${xx+4}" y="${yy+4}" width="112" height="38" rx="4" fill="${C.brickSh}" opacity=".55"/>`;return s}
const txt=(x,y,size,fill,sw,s,ex='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="${size}" fill="${fill}" stroke="#121016" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round" ${ex}>${s}</text>`;
const titleText=(lines,y,size=104,col=C.gold)=>lines.map((l,i)=>txt(W/2,y+i*size*1.15,size,col,size*.16,l)).join('');
const badge=(s,y=470,bg='#2c7a6a',k=1)=>G(`translate(540,${y}) scale(${k})`,`<rect x="-240" y="-48" width="480" height="74" rx="37" fill="${bg}" ${st_}/>`+`<text y="6" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="44" fill="#fff">${s}</text>`);
const label=s=>`<text x="1050" y="1890" text-anchor="end" font-family="${FONT}" font-weight="800" font-size="26" fill="#fff" opacity=".55">${s}</text>`;
function subtitle(cue,pop){if(!cue)return'';const sp=cue.split(/(\*[^*]+\*)/).filter(Boolean).map(s=>s[0]==='*'?`<tspan fill="${C.gold}">${s.slice(1,-1)}</tspan>`:`<tspan>${s}</tspan>`).join('');
  return G(`translate(${W/2},1545) scale(${.88+.12*ease(pop*6)})`,txt(0,0,82,'#fff',14,sp,'filter="url(#tsh)"'))}
function camera(inner,st,dur,o={}){const z=1+(o.zoom??.06)*ease(st/dur),sh=o.shake||0,cx=o.cx??W/2,cy=o.cy??H*.42;
  return G(`translate(${cx+Math.sin(st*50)*sh},${cy+Math.cos(st*43)*sh}) scale(${z}) translate(${-cx},${-cy})`,inner)}
const DEFS=`<defs><filter id="tsh" x="-20%" y="-50%" width="140%" height="200%"><feDropShadow dy="5" stdDeviation="3" flood-opacity=".6"/></filter><radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-opacity="0"/><stop offset="100%" stop-opacity=".62"/></radialGradient><linearGradient id="btm" x2="0" y2="1"><stop offset="0" stop-opacity="0"/><stop offset="1" stop-opacity=".75"/></linearGradient></defs>`;
function render(t){let b='';for(const[a,z,fn]of SCENES)if(t>=a&&t<z){b+=fn(t-a,z-a,t);const f=Math.min(1,(t-a)/.18,(z-t)/.18);if(f<1)b+=`<rect width="${W}" height="${H}" opacity="${(1-f)*.8}"/>`}
  b+=`<rect width="${W}" height="${H}" fill="url(#vig)"/><rect y="${H*.66}" width="${W}" height="${H*.34}" fill="url(#btm)"/>`;const c=CUES.find(c=>t>=c[0]&&t<c[1]);b+=subtitle(c&&c[2],c?t-c[0]:0);
  document.getElementById('stage').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}${b}</svg>`}
