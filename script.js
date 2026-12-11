'use strict';
// Local 5 × 7 matrix: no font requests, and every numeral has the same width.
const PIXELS={
 '0':['01110','10001','10011','10101','11001','10001','01110'],
 '1':['00100','01100','00100','00100','00100','00100','01110'],
 '2':['01110','10001','00001','00010','00100','01000','11111'],
 '3':['11110','00001','00001','01110','00001','00001','11110'],
 '4':['00010','00110','01010','10010','11111','00010','00010'],
 '5':['11111','10000','10000','11110','00001','00001','11110'],
 '6':['01110','10000','10000','11110','10001','10001','01110'],
 '7':['11111','00001','00010','00100','01000','01000','01000'],
 '8':['01110','10001','10001','01110','10001','10001','01110'],
 '9':['01110','10001','10001','01111','00001','00001','01110'],
 ':':['000','010','010','000','010','010','000'],
 ' ':['000','000','000','000','000','000','000'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 A:['01110','10001','10001','11111','10001','10001','10001'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 U:['10001','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 N:['10001','11001','11001','10101','10011','10011','10001'],
 G:['01110','10001','10000','10111','10001','10001','01110'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 B:['11110','10001','10001','11110','10001','10001','11110'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 H:['10001','10001','10001','11111','10001','10001','10001'],
 J:['00111','00010','00010','00010','00010','10010','01100'],
 K:['10001','10010','10100','11000','10100','10010','10001'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 P:['11110','10001','10001','11110','10000','10000','10000'],
 Q:['01110','10001','10001','10001','10101','10010','01101'],
 V:['10001','10001','10001','10001','10001','01010','00100'],
 W:['10001','10001','10001','10101','10101','11011','10001'],
 X:['10001','10001','01010','00100','01010','10001','10001'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],
 Z:['11111','00001','00010','00100','01000','10000','11111'],
 '.':['00','00','00','00','00','11','11'],
 '/':['00001','00001','00010','00100','01000','10000','10000'],
 '-':['000','000','000','111','000','000','000'],
 '+':['00000','00100','00100','11111','00100','00100','00000'],
 '%':['11001','11010','00010','00100','01000','01011','10011'],
 '°':['111','101','111','000','000','000','000'],
 '×':['00000','10001','01010','00100','01010','10001','00000']
};
function pixelMatrix(value){
 let x=0,body='';
 for(const character of value.toUpperCase()){
  const rows=PIXELS[character]||PIXELS[' '];let path='';
  rows.forEach((row,y)=>[...row].forEach((on,i)=>{if(on==='1')path+=`M${x+i} ${y}h.78v.78h-.78Z`;}));
  body+=`<path class="pixel-glyph" d="${path}"/>`;x+=rows[0].length+1;
 }
 return `<svg viewBox="0 0 ${x-1} 7" aria-hidden="true" fill="currentColor">${body}</svg>`;
}

// Unlit cells remain visible, like the activity-grid reference.
function pixelGrid(value){
 const rows=Array.from({length:9},()=>[]);let x=2;
 for(const char of value.toUpperCase()){
  const glyph=PIXELS[char]||PIXELS[' '];
  glyph.forEach((row,y)=>[...row].forEach((on,i)=>{if(on==='1')rows[y+1][x+i]=true;}));
  x+=glyph[0].length+1;
 }
 const width=x+1;let cells='';
 for(let y=0;y<9;y++)for(let col=0;col<width;col++)cells+=`<rect x="${col}" y="${y}" width=".76" height=".76" rx=".12" fill="${rows[y][col]?'#e9dab5':'#292c26'}"/>`;
 return `<svg viewBox="0 0 ${width} 9" aria-hidden="true">${cells}</svg>`;
}

'use strict';
const $=s=>document.querySelector(s), ACCENT='#c6b785',DETAIL='#c6b785',INK='#deddd4',PAPER='#10110f';
const names={tape:['01','Tape measure','LINEAR'],protractor:['02','Protractor','RADIAL'],scale:['03','Scale','WEIGHT'],hourglass:['04','Hourglass','FLOW'],dial:['05','Ring dial',''],pendulum:['06','Pendulum',''],column:['07','Liquid column','']};
const state={elapsed:0,anchor:0,running:false,started:false,selected:'tape',focused:null,tools:new Map(),z:1};
const seconds=()=> (state.elapsed+(state.running?performance.now()-state.anchor:0))/1000;
const format=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const text=(x,y,s,size=12,fill=INK,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill===ACCENT?DETAIL:fill}" text-anchor="middle" class="svg-number" ${extra}>${s}</text>`;
const line=(x,y,a,b,stroke=INK,width=1,extra='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const svg=(body,box='0 0 440 280')=>`<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
let pixelSecond=-1;
function toggle(){if(state.running){state.elapsed+=performance.now()-state.anchor;state.running=false;}else{state.anchor=performance.now();state.running=true;state.started=true;}pixelSecond=-1;render();}
function reset(){state.elapsed=0;state.anchor=performance.now();state.running=false;state.started=false;for(const t of state.tools.values()){t.offset=0;t.follow=true;t.round=0;}pixelSecond=-1;window.Experience?.reset();render();}
$('#toggle').onclick=toggle;$('#focus-toggle').onclick=toggle;$('#reset').onclick=reset;$('#focus-reset').onclick=reset;
const toolResizeObserver=new ResizeObserver(()=>resizeDesk());
const icons={tape:svg(`<path d="M7 22h25v10H7z" fill="none" stroke="currentColor"/><path d="M3 5h17a8 8 0 0 1 8 8v14H3z" fill="none" stroke="currentColor"/><circle cx="15" cy="16" r="5" fill="none" stroke="currentColor"/>${line(33,22,43,22,'currentColor')}${line(35,22,35,28,'currentColor')}${line(40,22,40,27,'currentColor')}`,'0 0 46 36'),protractor:svg(`<path d="M3 30a20 20 0 0 1 40 0z" fill="none" stroke="currentColor"/><path d="M10 30a13 13 0 0 1 26 0" fill="none" stroke="currentColor"/>${line(23,30,32,14,'currentColor')}${line(23,10,23,14,'currentColor')}${line(3,30,43,30,'currentColor')}`,'0 0 46 36'),scale:svg(`<path d="M7 4h32l-5 7H12zM23 11v5M9 33l3-17h22l3 17z" fill="none" stroke="currentColor"/><circle cx="23" cy="24" r="7" fill="none" stroke="currentColor"/>${line(23,24,27,20,'currentColor')}`,'0 0 46 36'),hourglass:svg(`<path d="M12 3h22M12 33h22M14 3c0 10 4 11 9 15-5 4-9 5-9 15M32 3c0 10-4 11-9 15 5 4 9 5 9 15M10 3v30M36 3v30" fill="none" stroke="currentColor"/>`,'0 0 46 36')};
Object.assign(icons,{
 dial:svg('<circle cx="23" cy="18" r="14" fill="none" stroke="currentColor"/><circle cx="23" cy="18" r="8" fill="none" stroke="currentColor"/><path d="M23 4v5M37 18h-5M23 32v-5M9 18h5" stroke="currentColor"/>','0 0 46 36'),
 pendulum:svg('<path d="M10 4h26M23 4l10 24" fill="none" stroke="currentColor"/><circle cx="33" cy="28" r="5" fill="none" stroke="currentColor"/>','0 0 46 36'),
 column:svg('<rect x="14" y="3" width="12" height="30" rx="5" fill="none" stroke="currentColor"/><path d="M14 22h12M30 7h5M30 14h3M30 21h5M30 28h3" stroke="currentColor"/>','0 0 46 36')
});
// A metal clock face and a square-pixel display share the instrument clock.
let orbitTicks='';for(let i=0;i<12;i++){const a=i/12*2*Math.PI;orbitTicks+=`<circle cx="${44+Math.sin(a)*31}" cy="${44-Math.cos(a)*31}" r="${i%3?.8:1.5}" fill="#47483f"/>`;}
$('#timer-orbit').innerHTML=svg(`<rect x="3" y="3" width="78" height="78" fill="#96988e"/><path d="M81 3l5 4v78l-5-4" fill="#565a50"/><path d="M3 81h78l5 4H8Z" fill="#676b60"/>${orbitTicks}<path id="clock-hour" d="M40 48V24h8v24Z" fill="#141612"/><path id="clock-minute" d="M42.5 51V13h3v38Z" fill="#141612"/><path id="orbit-hand" d="M44 56V7" stroke="#ae3028" stroke-width="1.4"/><circle cx="44" cy="44" r="3.4" fill="#ae3028"/>`,'0 0 88 88');
$('#pixel-title').innerHTML=pixelMatrix('MEASURING TIME');
const titleGlyphs=[...document.querySelectorAll('#pixel-title .pixel-glyph')];
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function renderClock(s){
 const second=Math.floor(s);
 if(second!==pixelSecond){
  pixelSecond=second;
  $('#pixel-time').innerHTML=pixelMatrix(format(s));
  titleGlyphs.forEach((glyph,i)=>glyph.classList.toggle('lit',!reducedMotion.matches&&state.started&&i===second%titleGlyphs.length));
 }
 $('#orbit-hand').setAttribute('transform',`rotate(${second%60*6} 44 44)`);
 $('#clock-minute').setAttribute('transform',`rotate(${s/60%60*6} 44 44)`);
 $('#clock-hour').setAttribute('transform',`rotate(${s/3600%12*30} 44 44)`);
}
for(const key of Object.keys(names)){const b=document.createElement('button');b.dataset.tool=key;b.innerHTML=`<span class="add-mark">+</span>${icons[key]}<span>${names[key][1]}</span>`;b.onclick=()=>addTool(key);$('#toolbar').append(b);}
function addTool(key){if(state.tools.has(key)){select(key);state.tools.get(key).el.scrollIntoView({block:'nearest',behavior:'smooth'});return;}const el=document.createElement('article');el.className='instrument';el.tabIndex=0;el.dataset.type=key;el.setAttribute('aria-label',names[key][1]);el.innerHTML=`<div class="tool-head"><button class="drag-handle" aria-label="Move ${names[key][1]}; arrow keys also work" title="Drag to move · Arrow keys to nudge">⠿⠿</button><span class="tool-number">${names[key][0]}</span><button class="fieldwork-name" aria-label="1-min experiment with ${names[key][1]}" title="1-min experiment">${names[key][1]}</button><span class="spacer"></span><button class="expand" aria-label="Enlarge ${names[key][1]}" title="Enlarge">↗</button><button class="close" aria-label="Close ${names[key][1]}" title="Close">×</button></div><div class="drawing ${key==='tape'?'tape-viewport':''}"></div><div class="tool-foot"></div>`;
const t={key,el,x:0,y:60,follow:true,offset:0,zoom:24,period:60,round:0};state.tools.set(key,t);$('#desktop').append(el);el.addEventListener('pointerdown',()=>select(key));el.addEventListener('focus',()=>select(key));el.querySelector('.fieldwork-name').onclick=()=>window.Fieldwork.open(key);el.querySelector('.close').onclick=()=>removeTool(key);el.querySelector('.expand').onclick=()=>focusTool(key);bindDrag(t);
const foot=el.querySelector('.tool-foot');
if(key==='tape'){foot.innerHTML=`<div class="scale-mode"><button class="active" data-zoom="24">Seconds</button><button data-zoom="3">Minutes</button></div>`;foot.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{t.zoom=+b.dataset.zoom;t.follow=true;foot.querySelectorAll('[data-zoom]').forEach(x=>x.classList.toggle('active',x===b));render();});bindTape(t);}
else if(key==='hourglass'){foot.innerHTML=`<select aria-label="Hourglass cycle length"><option value="60">1 min / cycle</option><option value="180">3 min / cycle</option><option value="300">5 min / cycle</option></select><span class="stats"></span>`;foot.querySelector('select').onchange=e=>{t.period=+e.target.value;t.round=Math.floor(seconds()/t.period);render();};}
else foot.innerHTML=`<span class="stats"></span>`;
select(key);updateToolbar();render();placeNew(t);toolResizeObserver.observe(el);resizeDesk();}
function removeTool(key){if(state.focused===key)unfocus();toolResizeObserver.unobserve(state.tools.get(key).el);state.tools.get(key).el.remove();state.tools.delete(key);if(state.selected===key)state.selected=null;updateToolbar();resizeDesk();}
function updateToolbar(){document.querySelectorAll('#toolbar button').forEach(b=>{const present=state.tools.has(b.dataset.tool);b.classList.toggle('present',present);b.setAttribute('aria-label',`${present?'Select ':'Add '}${names[b.dataset.tool][1]}`);b.querySelector('.add-mark').textContent=present?'✓':'+';});$('#empty').style.display=state.tools.size?'none':'block';}
function select(key){state.selected=key;state.tools.forEach((t,k)=>{t.el.classList.toggle('selected',key===k);t.el.setAttribute('aria-selected',String(key===k));});}
function mobile(){return matchMedia('(max-width:700px)').matches;}
function placeNew(t,index){
  const desk=$('#desktop'),width=desk.clientWidth,w=t.el.offsetWidth,cols=width>=960?2:1;
  const rowHeight=Math.max(300,...[...state.tools.values()].map(other=>other.el.offsetHeight+32));
  let n=typeof index==='number'?index:0;
  const spot=n=>({x:Math.max(0,(n%cols)*width/cols+(width/cols-w)/2),y:56+Math.floor(n/cols)*rowHeight});
  let p=spot(n);
  if(typeof index!=='number'&&!mobile()){
    while([...state.tools.values()].some(other=>other!==t&&p.x<other.x+other.el.offsetWidth+12&&p.x+w+12>other.x&&p.y<other.y+other.el.offsetHeight+12&&p.y+t.el.offsetHeight+12>other.y))p=spot(++n);
  }
  t.x=p.x;t.y=p.y;position(t);resizeDesk();
}
function position(t){t.x=Math.max(0,Math.min(t.x,$('#desktop').clientWidth-t.el.offsetWidth));t.y=Math.max(48,t.y);t.el.style.left=t.x+'px';t.el.style.top=t.y+'px';}
function resizeDesk(){
  if(state.focused)return;
  const desk=$('#desktop');
  if(mobile()){desk.style.removeProperty('height');return;}
  const chrome=$('#top-chrome').offsetHeight,footer=document.querySelector('footer').offsetHeight;
  let height=Math.max(260,window.innerHeight-chrome-footer);
  state.tools.forEach(t=>height=Math.max(height,t.y+t.el.offsetHeight+40));
  const value=Math.ceil(height)+'px';
  if(desk.style.height!==value)desk.style.height=value;
}
function arrange(){[...state.tools.values()].forEach((t,i)=>placeNew(t,i));resizeDesk();}
$('#arrange').onclick=arrange;window.addEventListener('resize',()=>{if(!state.focused){if(!mobile())arrange();resizeDesk();}});
function bindDrag(t){const h=t.el.querySelector('.drag-handle');h.addEventListener('pointerdown',e=>{if(e.button!==0||mobile()||state.focused)return;e.preventDefault();h.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY,x=t.x,y=t.y,maxY=Math.max(48,$('#desktop').clientHeight-t.el.offsetHeight);t.el.classList.add('dragging');t.el.style.zIndex=++state.z;const move=ev=>{t.x=x+ev.clientX-sx;t.y=Math.min(maxY,y+ev.clientY-sy);position(t);};const done=()=>{h.removeEventListener('pointermove',move);t.el.classList.remove('dragging');};h.addEventListener('pointermove',move);h.addEventListener('pointerup',done,{once:true});h.addEventListener('pointercancel',done,{once:true});});h.addEventListener('keydown',e=>{const v={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(v&&!mobile()){e.preventDefault();t.x+=v[0];t.y=Math.min($('#desktop').clientHeight-t.el.offsetHeight,t.y+v[1]);position(t);}});}
function bindTape(t){const area=t.el.querySelector('.drawing');area.addEventListener('pointerdown',e=>{if(e.button!==0)return;area.setPointerCapture(e.pointerId);const start=e.clientX,offset=t.offset,factor=440/area.clientWidth;t.follow=false;const move=ev=>{t.offset=Math.max(0,Math.min(Math.max(0,seconds()*t.zoom-110),offset-(ev.clientX-start)*factor));render();};const done=()=>{area.removeEventListener('pointermove',move);};area.addEventListener('pointermove',move);area.addEventListener('pointerup',done,{once:true});area.addEventListener('pointercancel',done,{once:true});});area.addEventListener('wheel',e=>{if(e.ctrlKey||(!e.shiftKey&&Math.abs(e.deltaY)>=Math.abs(e.deltaX)))return;const delta=e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(!delta)return;e.preventDefault();t.follow=false;t.offset=Math.max(0,Math.min(Math.max(0,seconds()*t.zoom-110),t.offset+delta));render();},{passive:false});}
let previousFocus=null,focusSibling=null,focusDesktopWidth=0;
function focusTool(key){previousFocus=document.activeElement;focusDesktopWidth=$('#desktop').clientWidth;focusSibling=state.tools.get(key).el.nextSibling;state.focused=key;$('#focus-name').textContent=names[key][1];$('#focus-overlay').hidden=false;$('#focus-stage').append(state.tools.get(key).el);document.body.style.overflow='hidden';document.querySelectorAll('#top-chrome,body > main,body > footer').forEach(e=>e.inert=true);$('#back').focus();render();}
function unfocus(){if(!state.focused)return;const t=state.tools.get(state.focused);$('#desktop').insertBefore(t.el,focusSibling?.parentNode===$('#desktop')?focusSibling:null);state.focused=null;$('#focus-overlay').hidden=true;document.body.style.overflow='';document.querySelectorAll('#top-chrome,body > main,body > footer').forEach(e=>e.inert=false);position(t);if(!mobile()&&focusDesktopWidth!==$('#desktop').clientWidth)arrange();else resizeDesk();previousFocus?.focus();}
$('#back').onclick=unfocus;document.addEventListener('keydown',e=>{if(e.key==='Escape')unfocus();if(state.focused&&e.key==='Tab'){const els=[...$('#focus-overlay').querySelectorAll('button,select,[tabindex="0"]')].filter(x=>x.getClientRects().length);const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
function tape(t,s){const px=t.zoom;if(t.follow)t.offset=Math.max(0,s*px-250);const offset=t.offset,start=133,end=420,tip=start+s*px-offset;let ticks='';const step=1,first=Math.max(0,Math.floor(offset/px/step)*step),last=Math.ceil((offset+end-start)/px/step)*step;for(let i=first;i<=last;i+=step){const x=start+i*px-offset,big=i%(px===24?5:30)===0;ticks+=line(x,115,x,115+(big?27:i%5===0?14:8),INK,big?1.3:.7);if(big)ticks+=text(x,160,px===24?i:(i%60===0?`${i/60}m`:`${i}s`),14);}
const actualEnd=Math.min(end,Math.max(start+5,tip));return svg(`<defs><clipPath id="tape-window"><rect x="133" y="112" width="287" height="64"/></clipPath></defs><g clip-path="url(#tape-window)"><rect x="133" y="113" width="287" height="61" fill="#1b1d18" opacity=".5"/><rect x="${start}" y="113" width="${actualEnd-start}" height="61" fill="#303128" stroke="${INK}"/>${ticks}${line(tip,110,tip,179,ACCENT,2)}</g>${tip>=start&&tip<=end?`<path d="M${tip-3} 111h7v65h-7" fill="#878b7e" stroke="${INK}"/>`:''}<path d="M29 82h75q31 0 31 31v80H25V111q0-29 4-29Z" fill="${ACCENT}" stroke="${INK}" stroke-width="1.2"/><path d="M25 181h110v12H25z" fill="#776f4e"/><circle cx="80" cy="133" r="33" fill="${PAPER}" stroke="${INK}"/><circle cx="80" cy="133" r="27" fill="none" stroke="#626459"/>${text(80,133,'MT',20)}${text(80,146,'SECONDS',6)}<rect x="53" y="74" width="31" height="8" rx="3" fill="${INK}"/>${line(145,204,420,204,'#41443b')}${line(145,200,145,208,'#41443b')}${line(420,200,420,208,'#41443b')}${text(283,226,'1 tick = 1 second',10,'#85867e')}`);}
function protractor(t,s){const cx=220,cy=217,r=175,phase=s%60,angle=Math.PI-phase/60*Math.PI;let ticks='';for(let i=0;!t.fieldwork&&i<=60;i++){const a=Math.PI-i/60*Math.PI,major=i%15===0,len=major?20:i%5===0?13:7;ticks+=line(cx+Math.cos(a)*(r-len),cy-Math.sin(a)*(r-len),cx+Math.cos(a)*r,cy-Math.sin(a)*r,INK,i%5? .7:1.2);if(major){ticks+=text(cx+Math.cos(a)*(r-36),cy-Math.sin(a)*(r-36)+5,i,19);ticks+=text(cx+Math.cos(a)*(r-61),cy-Math.sin(a)*(r-61)+4,`${i*3}°`,8,'#85867e');}}let arcs='';const rounds=t.fieldwork?0:Math.floor(s/60);for(let i=0;i<Math.min(rounds,5);i++){const rr=183+i*5;arcs+=`<path d="M${cx-rr} ${cy}a${rr} ${rr} 0 0 1 ${rr*2} 0" fill="none" stroke="${ACCENT}" stroke-width="1" opacity="${1-i*.12}"/>`;}
return svg(`<path d="M45 217a175 175 0 0 1 350 0v19H45Z" fill="#191b17" stroke="${INK}" stroke-width="1.2"/><path d="M98 217a122 122 0 0 1 244 0" fill="none" stroke="#42453c"/>${ticks}${arcs}${line(cx,cy,cx+Math.cos(angle)*156,cy-Math.sin(angle)*156,ACCENT,2.5)}<circle cx="220" cy="217" r="5" fill="${ACCENT}"/>${text(220,177,format(s),30,ACCENT)}${text(220,191,'MIN / SEC',7,'#85867e')}`);}
function scale(t,s){let ticks='';const cx=220,cy=191,r=62;for(let i=0;!t.fieldwork&&i<60;i++){const a=(i/60*2*Math.PI)-Math.PI/2,major=i%5===0;ticks+=line(cx+Math.cos(a)*(r-(major?10:5)),cy+Math.sin(a)*(r-(major?10:5)),cx+Math.cos(a)*r,cy+Math.sin(a)*r,INK,major?1:.6);if(i%15===0)ticks+=text(cx+Math.cos(a)*43,cy+Math.sin(a)*43+4,i===0?'0 / 60':i,9);}
let weights='';const mins=Math.floor(s/60),small=Math.floor((s%60)/5);if(mins){weights+=`<path d="M112 57h36l8 37h-52Z" fill="${ACCENT}" stroke="${INK}"/><rect x="122" y="48" width="16" height="9" rx="2" fill="${ACCENT}" stroke="${INK}"/>${text(130,81,'1 min',10,INK)}${text(130,43,`× ${mins}`,11,ACCENT)}`;}
for(let i=0;i<small;i++){const x=174+(i%6)*24,y=77-Math.floor(i/6)*24;weights+=`<path d="M${x} ${y}h14l3 17h-20Z" fill="#777462" stroke="${INK}" stroke-width=".8"/><rect x="${x+4}" y="${y-4}" width="6" height="4" fill="#777462" stroke="${INK}" stroke-width=".8"/>`;}
const a=s%60/60*2*Math.PI-Math.PI/2;return svg(`<path d="M93 97h254l-17 19H110Z" fill="#31342b" stroke="${INK}" stroke-width="1.3"/>${weights}<path d="M206 116v13h28v-13" fill="#696d5d" stroke="${INK}"/><path d="M159 131q61-17 122 0l29 133H130Z" fill="#22251e" stroke="${INK}" stroke-width="1.3"/><path d="M136 251h168v13H136z" fill="${INK}"/><circle cx="220" cy="191" r="72" fill="${PAPER}" stroke="${INK}"/><circle cx="220" cy="191" r="66" fill="none" stroke="#54584b"/>${ticks}${text(220,215,'SECONDS',7,'#85867e')}${line(cx-Math.cos(a)*12,cy-Math.sin(a)*12,cx+Math.cos(a)*54,cy+Math.sin(a)*54,ACCENT,2.5)}<circle cx="220" cy="191" r="4" fill="${ACCENT}"/>`);}
function hourglass(t,s){const round=Math.floor(s/t.period),p=(s%t.period)/t.period,topY=70+75*(1-Math.sqrt(1-p)),bottomY=224-75*Math.sqrt(p);const flipProgress=round>0?Math.min(1,(s%t.period)/.65):1;const flip=` transform="rotate(${-180*(1-(1-Math.pow(1-flipProgress,3)))} 220 147)"`;t.round=round;
return svg(`<defs><clipPath id="sand-top"><path d="M165 64H275C275 105 242 128 220 148C198 128 165 105 165 64Z"/></clipPath><clipPath id="sand-bottom"><path d="M220 148C242 168 275 191 275 230H165C165 191 198 168 220 148Z"/></clipPath></defs><g${flip}><path d="M143 49h154M143 245h154" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M150 53v188M290 53v188" stroke="${INK}" stroke-width="3"/><path d="M165 60H275C277 108 242 128 224 148C242 168 277 190 275 234H165C163 190 198 168 216 148C198 128 163 108 165 60Z" fill="#34382d" fill-opacity=".35" stroke="${INK}" stroke-width="1.2"/><g clip-path="url(#sand-top)"><rect x="160" y="${topY}" width="120" height="${150-topY}" fill="${ACCENT}"/>${line(165,topY,275,topY,'#ded7b3',2)}</g><g clip-path="url(#sand-bottom)"><path d="M160 234V${bottomY+9}Q220 ${bottomY-9} 280 ${bottomY+9}V234Z" fill="${ACCENT}"/></g>${p>0?`<path d="M220 145v${Math.max(0,bottomY-145)}" stroke="${ACCENT}" stroke-width="1.5" stroke-dasharray="2 3" stroke-dashoffset="${-s*15%5}"/>`:''}<path d="M173 69q0 28 17 45M267 224q0-25-17-45" fill="none" stroke="white" stroke-width="3" opacity=".8"/></g>${text(332,109,String(round).padStart(2,'0'),28,ACCENT)}${text(332,125,'CYCLES DONE',9,'#85867e')}${text(332,185,`${Math.floor(p*100)}%`,19,ACCENT)}${text(332,201,'THIS CYCLE',9,'#85867e')}${line(102,61,102,234,'#4a4e42')}${line(98,61,106,61,'#4a4e42')}${line(98,234,106,234,'#4a4e42')}${text(89,151,`${t.period/60}m`,10,'#85867e')}`);}
function dial(t,s){
 const cx=220,cy=138,phase=s%60;let marks='';
 for(let i=0;i<120;i++){const a=i*Math.PI/60,r=i%10===0?76:i%2===0?87:96,c=i/2<=phase?INK:'#464940';marks+=line(cx+Math.sin(a)*r,cy-Math.cos(a)*r,cx+Math.sin(a)*116,cy-Math.cos(a)*116,c,i%2?.45:1);if(i%10===0)marks+=text(cx+Math.sin(a)*131,cy-Math.cos(a)*131+5,i/2,15,INK);}
 const a=phase/60*Math.PI*2;
 return svg(marks+`<circle cx="220" cy="138" r="71" fill="none" stroke="#43463d"/><circle cx="${cx+Math.sin(a)*119}" cy="${cy-Math.cos(a)*119}" r="3" fill="${ACCENT}"/>${text(220,145,Math.floor(s/60),42,INK)}${text(220,165,'min',10,'#85867e')}`);
}
function pendulum(t,s){
 const a=Math.sin(s*Math.PI)*.48,x=220+Math.sin(a)*169,y=51+Math.cos(a)*169;let marks='';
 for(let i=-3;!t.fieldwork&&i<=3;i++){const a=i*.16;marks+=line(220+Math.sin(a)*179,51+Math.cos(a)*179,220+Math.sin(a)*186,51+Math.cos(a)*186,'#62675a');}
 return svg(`<path d="M119 248H321M163 248L196 31H244L277 248" fill="none" stroke="#454a3d"/><path d="M189 30h62" stroke="${INK}" stroke-width="5"/>${marks}${line(220,51,x,y,INK,1.5)}<circle cx="220" cy="51" r="4" fill="${ACCENT}"/><circle cx="${x}" cy="${y}" r="18" fill="#20231c" stroke="${INK}"/><circle cx="${x}" cy="${y}" r="12" fill="${ACCENT}"/>${text(220,275,'1 beat / second',10,'#85867e')}`);
}
function column(t,s){
 const p=s%60/60,y=235-p*192;let ticks='';for(let i=0;!t.fieldwork&&i<=60;i+=5){const yy=235-i/60*192;ticks+=line(250,yy,i%15?257:265,yy,INK,.8);if(i%15===0)ticks+=text(284,yy+4,i,12,INK);}
 return svg(`<defs><clipPath id="column-window"><rect x="193" y="40" width="43" height="198" rx="20"/></clipPath></defs><rect x="185" y="30" width="59" height="218" rx="28" fill="#191c16" stroke="${INK}"/><g clip-path="url(#column-window)"><path d="M193 242V${y}Q214 ${y-3+Math.sin(s*2)*2} 236 ${y}V242Z" fill="${ACCENT}"/></g><path d="M201 55v170" stroke="${INK}" opacity=".25"/>${ticks}<path d="M174 254h81" stroke="${INK}" stroke-width="3"/>${text(285,24,'sec',9,'#85867e')}`);
}
const painters={tape,protractor,scale,hourglass,dial,pendulum,column};let lastFrame=-Infinity;
function render(){const s=seconds(),label=state.running?'Pause':state.started?'Resume':'Start';$('#master-time').textContent=format(s);renderClock(s);$('#fraction').textContent='.'+Math.floor(s*10)%10;$('#focus-time').textContent=format(s);$('#status').textContent=state.running?'Running':state.started?'Paused':'Ready';$('#status').classList.toggle('running',state.running);if($('#toggle').dataset.label!==label){$('#toggle').innerHTML=`${state.running?'Ⅱ':'▶'} <span>${label}</span>`;$('#toggle').dataset.label=label;$('#focus-toggle').textContent=label;}
state.tools.forEach(t=>{t.el.dataset.seconds=s.toFixed(3);const draw=t.el.querySelector('.drawing');draw.innerHTML=painters[t.key](t,s);if(t.key==='protractor')t.el.querySelector('.stats').textContent=`${Math.floor(s/60)} min completed`;if(t.key==='scale')t.el.querySelector('.stats').innerHTML=`<span>5 sec / weight · ${Math.floor(s/60)} min</span>`;if(t.key==='hourglass')t.el.querySelector('.stats').textContent=`${Math.floor(s/t.period)} cycles`;if(t.key==='dial'||t.key==='column')t.el.querySelector('.stats').textContent='60 sec / cycle';if(t.key==='pendulum')t.el.querySelector('.stats').textContent=`${Math.floor(s)} beats`;});}
function frame(now){window.Fieldwork?.frame(now);if(!window.Fieldwork?.active){window.Experience?.frame(now);if(state.running&&now-lastFrame>16){render();lastFrame=now;}}requestAnimationFrame(frame);}addTool('tape');requestAnimationFrame(frame);document.addEventListener('visibilitychange',()=>render());

// Fixed chrome is measured, so the first and last instruments stay reachable.
const syncChrome=()=>{
  const root=document.documentElement;
  root.style.setProperty('--chrome-height',$('#top-chrome').offsetHeight+'px');
  root.style.setProperty('--header-height',document.querySelector('header').offsetHeight+'px');
  root.style.setProperty('--footer-height',document.querySelector('footer').offsetHeight+'px');
  root.style.setProperty('--focus-width',Math.max(220,Math.min(820,window.innerWidth-40,(window.innerHeight-170)*1.3))+'px');
  resizeDesk();
};
const syncScrolled=()=>$('#top-chrome').classList.toggle('is-scrolled',window.scrollY>4);
const chromeObserver=new ResizeObserver(syncChrome);
chromeObserver.observe($('#top-chrome'));
chromeObserver.observe(document.querySelector('footer'));
window.addEventListener('resize',syncChrome);
window.addEventListener('scroll',syncScrolled,{passive:true});
syncChrome();syncScrolled();

'use strict';

function wallClockParts(date){
 return {label:[date.getHours(),date.getMinutes(),date.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':'),
  second:date.getSeconds()*6,minute:(date.getMinutes()+date.getSeconds()/60)*6,
  hour:(date.getHours()%12+date.getMinutes()/60)*30};
}
function minuteProgress(elapsed){
 const total=Math.floor(elapsed/60),phase=elapsed-total*60;
 return {total,cells:Math.min(total,12),celebrating:total>0&&phase<4,phase};
}
function analogClock(parts){
 let ticks='';
 for(let i=0;i<60;i++){const a=i*Math.PI/30,r=i%5?41:39,size=i%5?.65:2;ticks+=`<rect x="${50+Math.sin(a)*r-size/2}" y="${50-Math.cos(a)*r-size/2}" width="${size}" height="${size}" fill="${i%5?'#60665a':'#d4d3c5'}"/>`;}
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98" fill="#252922" stroke="#515649"/>${ticks}<path d="M47 55V27h6v28Z" fill="#dddccc" transform="rotate(${parts.hour} 50 50)"/><path d="M49 57V13h2v44Z" fill="#dddccc" transform="rotate(${parts.minute} 50 50)"/><path d="M50 63V6" stroke="#c66c53" stroke-width="1" transform="rotate(${parts.second} 50 50)"/><rect x="47" y="47" width="6" height="6" fill="#c66c53"/></svg>`;
}

window.Experience=(()=>{
 let view='digital',wallLabel='',phase='clock',began=0,lastMinute=-1,lastStep=-1,visited=false,hideEntryTimer=0,workspaceScroll=0;
 const entry=$('#entry'),main=$('#entry-main'),alternate=$('#entry-alternate');
 const transition=$('#entry-transition'),bank=$('#minute-bank'),reward=$('#minute-reward');
 $('#transition-title').innerHTML=pixelMatrix('MEASURING TIME');
 $('#transition-pixels').innerHTML=Array.from({length:30},()=>'<i></i>').join('');
 const progressPixels=[...$('#transition-pixels').children];
 const transitionGlyphs=[...document.querySelectorAll('#transition-title .pixel-glyph')];
 const star=['000010000','000111000','111111111','011111110','001111100','011101110','011000110'];
 $('#reward-art').innerHTML=`<svg viewBox="0 0 9 7">${star.map((row,y)=>[...row].map((v,x)=>v==='1'?`<rect x="${x}" y="${y}" width=".8" height=".8"/>`:'').join('')).join('')}</svg>`;
 function clock(){
  const parts=wallClockParts(new Date());
  const timerStatus=$('#entry-timer-status');timerStatus.hidden=!visited;
  if(visited)timerStatus.textContent=`${state.running?'Running':state.started?'Paused':'Ready'} · ${format(seconds())}`;
  if(parts.label===wallLabel)return;wallLabel=parts.label;
  const digital=pixelGrid(parts.label),analog=analogClock(parts);
  main.innerHTML=view==='digital'?digital:analog;
  alternate.innerHTML=view==='digital'?analog:digital;
  main.setAttribute('aria-label',`Current local time ${parts.label}`);
 }
 $('#clock-switch').onclick=()=>{view=view==='digital'?'analog':'digital';entry.dataset.view=view;wallLabel='';clock();$('#clock-switch').setAttribute('aria-label',`Switch to ${view==='digital'?'analog':'digital'} clock`);};
 function measure(){
  if(phase!=='clock')return;
  if(visited){enter();return;}
  phase='transition';began=performance.now();entry.classList.add('measuring');
  $('#entry-start').disabled=true;$('#clock-switch').disabled=true;$('#entry-mode-timer').disabled=true;
  transition.hidden=false;if(!state.running)toggle();
 }
 $('#entry-start').onclick=measure;
 $('#entry-mode-timer').onclick=measure;
 function enter(){
  const first=!visited;visited=true;phase='workspace';entry.classList.add('leaving');entry.inert=true;
  document.body.classList.remove('at-clock');
  document.querySelectorAll('#top-chrome,#desktop,body > footer').forEach(el=>el.inert=false);
  syncChrome();if(first)arrange();
  window.scrollTo(0,workspaceScroll);$('#mode-current').focus({preventScroll:true});
  clearTimeout(hideEntryTimer);hideEntryTimer=setTimeout(()=>{entry.hidden=true;},450);
 }
 function showClock(){
  if(phase!=='workspace')return;
  workspaceScroll=window.scrollY;clearTimeout(hideEntryTimer);phase='clock';
  entry.hidden=false;entry.inert=false;entry.classList.remove('leaving','measuring');transition.hidden=true;
  $('#entry-start').disabled=false;$('#clock-switch').disabled=false;$('#entry-mode-timer').disabled=false;
  $('#entry-start').textContent='Back to timer →';$('#entry-mode-timer').title='Return to measuring time';
  document.body.classList.add('at-clock');
  document.querySelectorAll('#top-chrome,#desktop,body > footer').forEach(el=>el.inert=true);
  reward.hidden=true;wallLabel='';clock();$('#entry-start').focus({preventScroll:true});
 }
 $('#mode-current').onclick=showClock;
 $('#clock-home').onclick=showClock;
 function rewards(s){
  const minute=minuteProgress(s);
  if(minute.total!==lastMinute){
   lastMinute=minute.total;bank.hidden=!minute.total;
   bank.innerHTML=Array.from({length:minute.cells},()=>'<i aria-hidden="true"></i>').join('')+`<span>${minute.total} MIN</span>`;
   bank.setAttribute('aria-label',`${minute.total} ${minute.total===1?'minute':'minutes'} completed`);
   $('#reward-title').textContent=String(minute.total).padStart(2,'0');
  }
  reward.hidden=!minute.celebrating;
  if(minute.celebrating){
   // Derived from shared elapsed time, so the reward also freezes on pause.
   const entrance=Math.min(1,minute.phase/.25),exit=Math.min(1,(4-minute.phase)/.4);
   reward.style.opacity=reducedMotion.matches?'1':String(Math.min(entrance,exit));
   reward.style.transform=reducedMotion.matches?'none':`translateY(${(1-entrance)*12}px)`;
   $('#reward-art').style.transform=reducedMotion.matches?'none':`scale(${1+Math.sin(minute.phase*5)*.06})`;
  }
 }
 clock();
 return {
  showClock,
  measure,
  frame(now){
   if(phase==='clock')clock();
   else if(phase==='transition'){
    const p=Math.min(1,(now-began)/3000),step=Math.floor(p*30);
    if(step!==lastStep){lastStep=step;progressPixels.forEach((el,i)=>el.classList.toggle('on',i<step));transitionGlyphs.forEach((el,i)=>el.classList.toggle('lit',!reducedMotion.matches&&i===step%transitionGlyphs.length));}
    if(p===1)enter();
   }else rewards(seconds());
  },
  reset(){lastMinute=-1;reward.hidden=true;bank.hidden=true;rewards(0);}
 };
})();
document.fonts.ready.then(()=>{syncChrome();arrange();});

'use strict';
// Pure trial state and persistence. No animation frame is used to accumulate time.
(function(root){
 const KEY='measuring-time.fieldwork.v1';
 const TOOL_KEYS=['tape','protractor','scale','hourglass','dial','pendulum','column'];
 const valid=r=>r&&r.isSimulated!==true&&typeof r.id==='string'&&typeof r.participant==='string'&&TOOL_KEYS.includes(r.tool)&&Number.isFinite(r.durationSeconds)&&r.durationSeconds>=0&&typeof r.recordedAt==='string'&&typeof r.judgment==='string'&&['','Fast','Slow','Hard to tell'].includes(r.feeling);
 class FieldworkStore{
  constructor(storage){this.storage=storage;this.records=[];this.error='';this.read();}
  read(){try{const raw=this.storage.getItem(KEY);const data=raw?JSON.parse(raw):[];if(!Array.isArray(data)||!data.every(valid))throw Error('Invalid history');this.records=data;this.error='';}catch(e){this.error='History could not be read. This session is kept in memory; export CSV before closing.';}return this.records;}
  upsert(record){
   if(!valid(record))throw new Error("Only valid real trials can be saved to Fieldwork history.");
   // Merge with other tabs; never silently replace a corrupt or inaccessible archive.
   let latest=[];
   try{const raw=this.storage.getItem(KEY);latest=raw?JSON.parse(raw):[];if(!Array.isArray(latest)||!latest.every(valid))throw Error('Invalid history');
    const map=new Map([...this.records,...latest].map(r=>[r.id,r]));map.set(record.id,{...record});this.records=[...map.values()];
    this.storage.setItem(KEY,JSON.stringify(this.records));this.error='';
   }catch(e){const i=this.records.findIndex(r=>r.id===record.id);if(i<0)this.records.push({...record});else this.records[i]={...record};this.error='Could not save to this browser. Keep this page open and export CSV to retain your records.';}
   return record;
  }
 }
 class MinuteTrial{
  constructor(store,{now=()=>performance.now(),date=()=>new Date().toISOString(),id=()=>crypto.randomUUID()}={}){this.store=store;this.now=now;this.date=date;this.id=id;this.phase='idle';this.record=null;}
  prepare(participant,tool){if(!participant.trim()||!TOOL_KEYS.includes(tool))return false;this.cancel();this.participant=participant.trim();this.tool=tool;this.phase='ready';return true;}
  start(){if(this.phase!=='ready')return false;this.anchor=this.now();this.trialId=this.id();this.startedAt=this.date();this.phase='running';return true;}
  elapsed(){return this.phase==='running'?Math.max(0,(this.now()-this.anchor)/1000):this.record?.durationSeconds||0;}
  stop(){if(this.phase!=='running')return null;const durationSeconds=this.elapsed();this.phase='result';this.record={id:this.trialId,participant:this.participant,tool:this.tool,participantId:this.participant,toolId:this.tool,isSimulated:false,actualSeconds:durationSeconds,trialOrder:this.store.records.filter(r=>r.participant===this.participant).length+1,interview:'',researcherObservation:'',interpretation:'',tags:[],photo:null,durationSeconds,judgment:'',feeling:'',startedAt:this.startedAt,recordedAt:this.date(),protocol:'fieldwork-v1'};this.store.upsert(this.record);return this.record;}
  save(judgment='',feeling=''){if(this.phase!=='result')return false;this.record={...(this.store.records.find(r=>r.id===this.record.id)||this.record),judgment:String(judgment),feeling:['Fast','Slow','Hard to tell'].includes(feeling)?feeling:''};this.store.upsert(this.record);this.phase='saved';return true;}
  cancel(){this.phase='idle';this.record=null;}
 }
 function csv(records,labels={}){
  // Quote every cell and neutralize spreadsheet formulas in participant-authored text.
  const cell=value=>{let s=String(value??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const rows=[['ID','Participant','Tool','Actual duration (seconds)','Judgment','Feeling','Recorded at (ISO 8601)','Protocol','Trial order','Participant additional answer','Researcher observation','Interpretation','Tags','Consented photo filename'],...records.filter(r=>r.isSimulated!==true).map(r=>[r.id,r.participant,labels[r.tool]||r.tool,r.durationSeconds.toFixed(1),r.judgment,r.feeling,r.recordedAt,r.protocol||'fieldwork-v1',r.trialOrder||'',typeof r.interview==='string'?r.interview:'',r.researcherObservation||'',r.interpretation||'',(r.tags||[]).join(' / '),r.photo?.consent?r.photo.name:''])];
  return '\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n');
 }
 const api={FieldworkStore,MinuteTrial,csv,KEY,TOOL_KEYS};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FieldworkCore=api;
})(typeof window==='undefined'?{}:window);

'use strict';
window.Fieldwork=(()=>{
 const {FieldworkStore,MinuteTrial,csv}=FieldworkCore;
 let storage;try{storage=window.localStorage;}catch(e){storage={getItem(){throw e;},setItem(){throw e;}};}
 const store=new FieldworkStore(storage),trial=new MinuteTrial(store);
 const overlay=$('#fieldwork-overlay'),content=$('#fieldwork-content'),history=$('#fieldwork-history');
 let participant='',key='tape',opened=false,lastFocus=null,background=[],lastPaint=-Infinity;
 let allowHistory=false;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const button=(label,id,cls='')=>`<button id="${id}" class="${cls}">${label}</button>`;
 function warning(){return store.error?`<p class="fw-warning" role="alert">${escape(store.error)}</p>`:'';}
 function setContent(html,stage){content.innerHTML=html;overlay.dataset.stage=stage;overlay.scrollTop=0;content.querySelector('input,button,textarea')?.focus({preventScroll:true});}
 function open(tool){
  if(state.focused)unfocus();
  if(opened)trial.cancel();else{
   lastFocus=document.activeElement;
   background=[...document.body.children].filter(el=>el!==overlay&&el.tagName!=='SCRIPT').map(el=>[el,el.inert]);background.forEach(([el])=>el.inert=true);
   opened=true;overlay.hidden=false;document.body.classList.add('fieldwork-open');
  }
  allowHistory=false;
  if(tool){key=tool;participant?ready():identify();}else picker();
 }
 function close(){
  if(!opened)return;trial.cancel();opened=false;overlay.hidden=true;document.body.classList.remove('fieldwork-open');
  background.forEach(([el,inert])=>el.inert=inert);background=[];render();renderHistory();lastFocus?.focus({preventScroll:true});
 }
 function identify(){
  trial.cancel();allowHistory=false;
  setContent(`<div class="fw-intro"><h2>Participant code</h2><form id="fw-participant-form"><label class="sr-only" for="fw-participant">Participant code</label><input id="fw-participant" maxlength="40" autocomplete="off" placeholder="e.g. A" value="${escape(participant)}" required><p class="fw-note">No personal details needed.</p>${button('CONTINUE →','fw-continue','primary')}</form></div>`,'participant');
  $('#fw-participant-form').onsubmit=e=>{e.preventDefault();const value=$('#fw-participant').value.trim();if(!value){$('#fw-participant').focus();return;}participant=value;ready();};
 }
 function picker(){
  trial.cancel();allowHistory=false;
  setContent(`<div class="fw-intro"><h2>Choose a tool</h2><div class="fw-tools">${Object.keys(names).map(k=>`<button data-fw-tool="${k}">${icons[k]}<span>${names[k][1]}</span></button>`).join('')}</div>${participant?`<div class="fw-meta"><span>Participant ${escape(participant)}</span>${button('CHANGE PARTICIPANT','fw-change')}</div>`:''}<nav class="fw-archive" aria-label="Experiment records">${button('Session notes ↗','fw-session-notes')}${button('History ↗','fw-picker-history')}</nav></div>`,'picker');
  content.querySelectorAll('[data-fw-tool]').forEach(b=>b.onclick=()=>{key=b.dataset.fwTool;participant?ready():identify();});
  $('#fw-session-notes').onclick=()=>window.FieldNotes.open();
  $('#fw-picker-history').onclick=()=>showHistory(true);
  if($('#fw-change'))$('#fw-change').onclick=identify;
 }
 function ready(){
  trial.prepare(participant,key);allowHistory=false;
  setContent(`<div class="fw-ready"><h2>${names[key][1]}</h2><p class="fw-instruction">Watch the tool. Press STOP when you feel one minute has passed.</p><div id="fw-drawing" class="fw-drawing" role="img" aria-label="${names[key][1]}"></div>${button('START','fw-start','primary')}<div class="fw-meta"><span>Participant ${escape(participant)}</span>${button('CHANGE PARTICIPANT','fw-change')}${button('CHOOSE TOOL','fw-choose')}</div></div>`,'ready');
  paint(0);$('#fw-start').onclick=start;$('#fw-change').onclick=identify;$('#fw-choose').onclick=picker;
 }
 function start(){
  if(!trial.start())return;
  setContent(`<div class="fw-running"><div id="fw-drawing" class="fw-drawing" role="img" aria-label="${names[key][1]} in motion"></div>${button('STOP','fw-stop','primary')}</div>`,'running');
  paint(0);$('#fw-stop').onclick=stop;
 }
 function stop(){
  if(!trial.stop())return;
  allowHistory=true;
  setContent(`<div class="fw-result"><p class="eyebrow">${names[key][1]} · ${escape(participant)}</p><h2>Your minute lasted <strong>${trial.record.durationSeconds.toFixed(1)}</strong> seconds.</h2><div id="fw-drawing" class="fw-drawing frozen" role="img" aria-label="${names[key][1]} stopped"></div>${warning()}<form id="fw-response"><label for="fw-judgment">What helped you judge the time?</label><textarea id="fw-judgment" rows="3" maxlength="4000"></textarea><fieldset><legend>How did the passage of time feel?</legend>${['Fast','Slow','Hard to tell'].map(f=>`<label class="fw-radio"><input type="radio" name="feeling" value="${f}"> ${f}</label>`).join('')}</fieldset>${button('SAVE RESPONSE','fw-save','primary')}</form>${button('VIEW HISTORY','fw-view-history')}</div>`,'result');
  paint(trial.record.durationSeconds);renderHistory();
  $('#fw-response').onsubmit=e=>{e.preventDefault();if(trial.save($('#fw-judgment').value,content.querySelector('[name="feeling"]:checked')?.value||'')){renderHistory();saved();}};
  $('#fw-view-history').onclick=()=>showHistory(true);
 }
 function saved(){
  setContent(`<div class="fw-intro"><p class="eyebrow">${store.error?'RESPONSE CAPTURED':'RESPONSE SAVED'}</p><h2>${trial.record.durationSeconds.toFixed(1)} seconds</h2><p class="fw-note">${escape(participant)} · ${names[key][1]}</p>${warning()}<div class="fw-actions">${button('TRY ANOTHER TOOL','fw-another','primary')}${button('TRY AGAIN','fw-again')}${button('CHANGE PARTICIPANT','fw-change')}${button('VIEW HISTORY','fw-view-history')}${button('ADD SESSION NOTES','fw-add-notes')}</div></div>`,'saved');
  $('#fw-add-notes').onclick=()=>window.FieldNotes.edit(trial.record.id);
  $('#fw-another').onclick=picker;$('#fw-again').onclick=ready;$('#fw-change').onclick=identify;$('#fw-view-history').onclick=()=>showHistory(true);
 }
 let responseDraft=null;
 function showHistory(inDialog=false){
  if(inDialog&&!allowHistory&&overlay.dataset.stage!=='picker')return;
  if(inDialog){
   if(trial.phase==='result')responseDraft={judgment:$('#fw-judgment')?.value||'',feeling:content.querySelector('[name="feeling"]:checked')?.value||''};
   const fromTrial=allowHistory;
   setContent(`<div class="fw-history-view">${button(fromTrial?'← BACK TO RESPONSE':'← CHOOSE A TOOL','fw-history-back')}<div id="fw-history-copy"></div></div>`,'history');
   $('#fw-history-copy').append(historyPanel());
   $('#fw-history-back').onclick=()=>{
    
    if(!fromTrial){picker();return;}
    if(trial.phase==='saved'){saved();return;}
    // Rebuild a stopped response without calling stop or writing another record.
    const record=trial.record;showStoppedRecord(record);
   };
  }else{history.scrollIntoView({behavior:'smooth',block:'start'});}
 }
 function showStoppedRecord(record){
  setContent(`<div class="fw-result"><h2>Your minute lasted <strong>${record.durationSeconds.toFixed(1)}</strong> seconds.</h2>${warning()}<form id="fw-response"><label for="fw-judgment">What helped you judge the time?</label><textarea id="fw-judgment" rows="3" maxlength="4000"></textarea><fieldset><legend>How did the passage of time feel?</legend>${['Fast','Slow','Hard to tell'].map(f=>`<label class="fw-radio"><input type="radio" name="feeling" value="${f}"> ${f}</label>`).join('')}</fieldset>${button('SAVE RESPONSE','fw-save','primary')}</form></div>`,'result');
  $('#fw-judgment').value=responseDraft?.judgment||'';content.querySelectorAll('[name="feeling"]').forEach(el=>el.checked=el.value===responseDraft?.feeling);
  $('#fw-response').onsubmit=e=>{e.preventDefault();if(trial.save($('#fw-judgment').value,content.querySelector('[name="feeling"]:checked')?.value||'')){renderHistory();saved();}};
 }
 function historyPanel(){
  const panel=document.createElement('div');panel.className='history-panel';
  panel.innerHTML=`<div class="history-heading"><h2>History</h2><div><button class="fw-notes-link">SESSION NOTES ↗</button><button class="fw-export primary">EXPORT CSV</button></div></div><p class="fw-note">Saved in this browser only. Export CSV to keep a copy.</p>${warning()}<div class="history-filters"><label>Participant <select class="history-participant" aria-label="Filter by participant"><option value="">All participants</option></select></label><label>Tool <select class="history-tool" aria-label="Filter by tool"><option value="">All tools</option>${Object.entries(names).map(([k,n])=>`<option value="${k}">${n[1]}</option>`).join('')}</select></label></div><p class="history-count" role="status"></p><div class="history-scroll" tabindex="0" aria-label="Experiment records"><table><thead><tr>${['Participant','Tool','Actual duration','Judgment','Feeling','Recorded at'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
  panel.querySelector('.fw-notes-link').onclick=()=>window.FieldNotes.open();
  const participants=panel.querySelector('.history-participant'),tools=panel.querySelector('.history-tool');
  [...new Set(store.records.map(r=>r.participant))].sort().forEach(p=>{const opt=document.createElement('option');opt.value=p;opt.textContent=p;participants.append(opt);});
  function filter(){
   const records=store.records.filter(r=>(!participants.value||r.participant===participants.value)&&(!tools.value||r.tool===tools.value)).slice().reverse();
   const body=panel.querySelector('tbody');body.replaceChildren();
   panel.querySelector('.history-count').textContent=records.length?`${records.length} ${records.length===1?'record':'records'}`:store.records.length?'No matching records.':'No experiments recorded yet.';
   records.forEach(r=>{const tr=document.createElement('tr');[r.participant,names[r.tool][1],r.durationSeconds.toFixed(1)+' seconds',r.judgment,r.feeling,new Date(r.recordedAt).toLocaleString()].forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td);});body.append(tr);});
  }
  participants.onchange=tools.onchange=filter;filter();
  const exportButton=panel.querySelector('.fw-export');exportButton.hidden=!store.records.length;
  exportButton.onclick=()=>{const blob=new Blob([csv(store.records,Object.fromEntries(Object.entries(names).map(([k,n])=>[k,n[1]])))],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`measuring-time-fieldwork-${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);};
  return panel;
 }
 function renderHistory(){history.replaceChildren(historyPanel());}
 // Protocol v1: same deterministic motion for every participant, independent of the free timer.
 // 83-second flow loops and 94-second radial sweeps deliberately have no event at 60 seconds.
 function paint(s){
  const draw=$('#fw-drawing');if(!draw)return;
  const t={zoom:24,offset:0,follow:true,period:83,round:0,fieldwork:true};
  let markup;
  if(key==='tape'){
   // The feed continues after the end leaves the viewport; unnumbered material flows out of the case.
   const end=Math.min(420,133+s*5),offset=(s*5)%67;
   let fibers='';for(let i=0;i<7;i++){const x=140+i*67-offset;fibers+=`<path d="M${x} 121l13 6m8 24l19 5" stroke="#54564a" stroke-width=".6"/>`;}
   markup=tape(t,0).replace(/<g clip-path="url\(#tape-window\)">[\s\S]*?<\/g>/,`<g clip-path="url(#tape-window)"><path d="M133 113H${end}V174H133Z" fill="#303128" stroke="${INK}"/><clipPath id="fw-feed"><rect x="133" y="113" width="${end-133}" height="61"/></clipPath><g clip-path="url(#fw-feed)">${fibers}</g></g>`).replace(/<path d="M130 111h7v65h-7"[^>]*\/>/,'');
  }else if(key==='protractor')markup=protractor(t,30-29.999*Math.cos(s/47*Math.PI));
  else if(key==='scale')markup=scale(t,s*60/83);
  else if(key==='hourglass')markup=hourglass(t,s);
  else if(key==='dial'){
   let rays='';for(let i=0;i<120;i++){const a=i*Math.PI/60;rays+=line(220+Math.sin(a)*80,138-Math.cos(a)*80,220+Math.sin(a)*116,138-Math.cos(a)*116,i%7?'#676c5b':INK,.7);}
   markup=svg(`<g transform="rotate(${s*360/83} 220 138)">${rays}<path d="M220 22a116 116 0 0 1 116 116" fill="none" stroke="${ACCENT}" stroke-width="3"/></g><circle cx="220" cy="138" r="71" fill="none" stroke="#43463d"/>`);
  }else if(key==='pendulum')markup=pendulum(t,s);
  else markup=column(t,(.5-.5*Math.cos(s*Math.PI/41.5))*59.999);
  // Keep outlines, sand, weights and hands; never render text or semantic time labels in trials.
  draw.innerHTML=markup.replace(/<text\b[\s\S]*?<\/text>/g,'').replace(/<line x1="(?:145|420|102|98)"[^>]*\/>/g,'');
 }
 function frame(now){if(opened&&trial.phase==='running'&&now-lastPaint>24){paint(trial.elapsed());lastPaint=now;}}
 $('#fw-exit').onclick=close;$('#fieldwork-launch').onclick=()=>open();$('#entry-fieldwork').onclick=()=>open();
 $('#fw-mode-current').onclick=()=>{close();window.Experience.showClock();};
 $('#fw-mode-timer').onclick=()=>{close();window.Experience.measure();};
 document.addEventListener('keydown',e=>{
  if(!opened)return;
  if(e.key==='Escape'){e.preventDefault();close();return;}
  if(e.key==='Tab'){const els=[...overlay.querySelectorAll('button:not(:disabled),input,textarea,select,[tabindex="0"]')].filter(el=>el.getClientRects().length);const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 });
 window.addEventListener('pagehide',()=>{if(opened)close();});
 window.addEventListener('storage',e=>{if(e.key===FieldworkCore.KEY){store.read();renderHistory();}});
 renderHistory();
 return {open,frame,get active(){return opened;},records:()=>store.records.filter(r=>r.isSimulated!==true),storageError:()=>store.error,
  updateDetails(id,details){const r=store.records.find(r=>r.id===id);if(!r)return false;
   store.upsert({...r,participantId:r.participant,toolId:r.tool,isSimulated:false,actualSeconds:r.durationSeconds,...details});renderHistory();return !store.error;
  }
 };
})();

'use strict';
window.FieldNotes=(()=>{
 const overlay=$('#field-notes-overlay'),content=$('#notes-content');
 const disclaimer='Sample material for prototype development. Replace with firsthand observations after testing.';
 const patterns='These simulated sessions illustrate questions for future testing: Do people count, look for an endpoint, become absorbed in movement, or follow an internal rhythm? These are starting points for observation, not research findings.';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tools=Object.fromEntries(Object.entries(names).map(([k,n])=>[k,n[1]]));
 let active=false,tab='simulated',previous=null,background=[],filterParticipant='',filterTool='',editToken=0,overlayWasInert=false;
 const real=()=>Fieldwork.records();
 const badge=()=>'<span class="simulated-badge">SIMULATED SESSION</span>';
 const tags=values=>`<div class="notes-tags">${values.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
 function shell(html){content.innerHTML=html;overlay.scrollTop=0;content.querySelector('button,input,textarea')?.focus({preventScroll:true});}
 function activate(){if(active)return;active=true;previous=document.activeElement;overlayWasInert=overlay.inert;overlay.inert=false;background=[...document.body.children].filter(el=>el!==overlay&&el.tagName!=='SCRIPT').map(el=>[el,el.inert]);background.forEach(([el])=>el.inert=true);overlay.hidden=false;document.body.classList.add('notes-open');}
 function close(){if(!active)return;editToken++;active=false;overlay.hidden=true;overlay.inert=overlayWasInert;document.body.classList.remove('notes-open');background.forEach(([el,inert])=>el.inert=inert);background=[];previous?.focus({preventScroll:true});}
 function open(){activate();overview();}
 function overview(){
  editToken++;
  shell(`<header class="notes-header"><h2>Session notes</h2><div class="notes-tabs" role="tablist" aria-label="Session notes source"><button id="notes-simulated" role="tab" aria-selected="${tab==='simulated'}">Simulated sessions</button><button id="notes-real" role="tab" aria-selected="${tab==='real'}">Real sessions</button></div></header><div id="notes-panel" role="tabpanel" aria-label="${tab==='simulated'?'Simulated sessions':'Real sessions'}"></div>`);
  $('#notes-simulated').onclick=()=>{tab='simulated';overview();};$('#notes-real').onclick=()=>{tab='real';overview();};
  if(tab==='simulated')samples();else realSessions();
 }
 function samples(){
  $('#notes-panel').innerHTML=`<aside class="simulation-notice">${badge()}<p>${disclaimer}</p></aside><div class="notes-cards">${FIELD_NOTES_SEED.map(session=>`<article class="notes-card">${badge()}<h3>Participant ${session.participantId}</h3><blockquote>“${esc(session.summary)}”</blockquote><dl class="notes-times">${session.records.map(r=>`<div><dt>${tools[r.toolId]}</dt><dd>${r.actualSeconds.toFixed(1)}<small> seconds</small></dd></div>`).join('')}</dl>${tags(session.records[0].tags)}<button class="primary" data-sim-session="${session.participantId}">VIEW SESSION</button></article>`).join('')}</div><section class="notes-comparison"><h3>Possible patterns to investigate</h3><p class="notes-body-text">${patterns}</p><p class="chart-key">Same scale: 0–100 seconds. Vertical line: 60 seconds.</p><div class="comparison-wrap"><table class="comparison-table"><thead><tr><th>Participant</th><th>Tape measure</th><th>Hourglass</th><th>Described strategy</th></tr></thead><tbody>${FIELD_NOTES_SEED.map((s,i)=>`<tr><th scope="row">${s.participantId}</th>${['tape','hourglass'].map(k=>{const v=s.records.find(r=>r.toolId===k).actualSeconds;return `<td data-label="${tools[k]}">${bar(v)}</td>`;}).join('')}<td class="comparison-strategy">${['Counting visual intervals','Looking for sufficient visual change','Following movement and detail','Using a bodily rhythm'][i]}</td></tr>`).join('')}</tbody></table></div></section>`;
  content.querySelectorAll('[data-sim-session]').forEach(b=>b.onclick=()=>sampleSession(b.dataset.simSession));
 }
 function bar(value){return `<div class="comparison-value">${value.toFixed(1)}s <small>${value<60?'before':'after'} 60s</small></div><div class="comparison-bar" role="img" aria-label="${value.toFixed(1)} seconds, ${Math.abs(value-60).toFixed(1)} seconds ${value<60?'before':'after'} one minute"><span style="width:${value}%"></span><i aria-hidden="true"></i></div>`;}
 function sampleSession(id){
  const s=FIELD_NOTES_SEED.find(s=>s.participantId===id),notes=s.records[0];
  shell(`<button id="notes-back">← SESSION NOTES</button><div class="notes-session-head">${badge()}<h2>Participant ${id}</h2><p class="notes-disclaimer">${disclaimer}</p><blockquote>“${esc(s.summary)}”</blockquote>${tags(notes.tags)}</div><section><h3>Two trials</h3><div class="notes-trials">${s.records.map(r=>trialMarkup(r,true)).join('')}</div></section><section class="notes-interview"><p class="eyebrow">PARTICIPANT VOICE / SIMULATED</p><h3>Interview</h3>${notes.interview.map(i=>`<div class="interview-item"><h4>${esc(i.question)}</h4><blockquote>“${esc(i.answer)}”</blockquote></div>`).join('')}</section><aside class="interpretive-note"><p class="eyebrow">DESIGNER’S INTERPRETATION / SIMULATED</p><h3>Interpretive note</h3><p>${esc(notes.interpretation)}</p></aside>`);
  $('#notes-back').onclick=overview;
 }
 function trialMarkup(r,simulated=false){
  const duration=simulated?r.actualSeconds:r.durationSeconds,tool=simulated?r.toolId:r.tool;
  return `<article class="notes-trial"><p class="eyebrow">TRIAL ${esc(r.trialOrder||'')}</p><h4>${tools[tool]}</h4><p class="trial-duration">${duration.toFixed(1)} <small>seconds</small></p><dl><dt>Feeling</dt><dd>${esc(r.feeling)||'<span class="unrecorded">Not recorded</span>'}</dd><dt>Participant’s judgment</dt><dd>${r.judgment?`<blockquote>“${esc(r.judgment)}”</blockquote>`:'<span class="unrecorded">Not recorded</span>'}</dd></dl>${!simulated?`<button class="primary" data-edit-trial="${esc(r.id)}">ADD / EDIT NOTES</button>`:''}</article>`;
 }
 function realSessions(){
  const records=real(),ids=[...new Set(records.map(r=>r.participant))].sort();
  $('#notes-panel').innerHTML=`<p class="fw-note">${ids.length} real ${ids.length===1?'participant':'participants'} · ${records.length} completed ${records.length===1?'trial':'trials'}. Stored in this browser only. Simulated sessions are excluded.</p><div class="history-filters"><label>Participant <select id="notes-participant-filter" aria-label="Session notes participant"><option value="">All participants</option>${ids.map(p=>`<option value="${esc(p)}">${esc(p)}</option>`).join('')}</select></label><label>Tool <select id="notes-tool-filter" aria-label="Session notes tool"><option value="">All tools</option>${Object.entries(tools).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label></div><div id="real-session-cards" class="notes-cards"></div>`;
  $('#notes-participant-filter').value=filterParticipant;$('#notes-tool-filter').value=filterTool;
  function update(){
   filterParticipant=$('#notes-participant-filter').value;filterTool=$('#notes-tool-filter').value;
   const shown=records.filter(r=>(!filterParticipant||r.participant===filterParticipant)&&(!filterTool||r.tool===filterTool));
   const people=[...new Set(shown.map(r=>r.participant))];
   $('#real-session-cards').innerHTML=people.length?people.map(p=>{const trials=shown.filter(r=>r.participant===p);const quote=trials.find(r=>r.judgment)?.judgment;return `<article class="notes-card"><p class="eyebrow">REAL SESSION</p><h3>Participant ${esc(p)}</h3>${quote?`<blockquote>“${esc(quote)}”</blockquote>`:'<p class="unrecorded">No participant description recorded yet.</p>'}<dl class="notes-times">${trials.map(r=>`<div><dt>${tools[r.tool]}</dt><dd>${r.durationSeconds.toFixed(1)}<small> seconds</small></dd></div>`).join('')}</dl>${tags([...new Set(trials.flatMap(r=>r.tags||[]))])}<button class="primary" data-real-session="${esc(p)}">VIEW SESSION</button></article>`;}).join(''):`<p class="fw-note">${records.length?'No matching sessions.':'No real sessions yet. Complete an 1-min experiment to start.'}</p>`;
   content.querySelectorAll('[data-real-session]').forEach(b=>b.onclick=()=>realSession(b.dataset.realSession));
  }
  $('#notes-participant-filter').onchange=$('#notes-tool-filter').onchange=update;update();
 }
 function realSession(participant){
  const records=real().filter(r=>r.participant===participant).sort((a,b)=>(a.trialOrder||0)-(b.trialOrder||0)||a.recordedAt.localeCompare(b.recordedAt));
  shell(`<button id="notes-back">← SESSION NOTES</button><div class="notes-session-head"><p class="eyebrow">REAL SESSION</p><h2>Participant ${esc(participant)}</h2><p class="fw-note">All trials for this participant code, in experience order.</p></div>${records.map(r=>`<section class="real-trial-section">${trialMarkup(r)}<p class="fw-note">Recorded ${esc(new Date(r.recordedAt).toLocaleString())}</p><div class="notes-record-details"><div class="participant-detail"><p class="eyebrow">PARTICIPANT VOICE</p><h4>Additional answer</h4>${r.interview?`<blockquote>“${esc(r.interview)}”</blockquote>`:'<p class="unrecorded">Not recorded</p>'}</div><div class="observed-detail"><p class="eyebrow">OBSERVED BEHAVIOR</p><h4>Researcher’s observation</h4><p>${esc(r.researcherObservation)||'<span class="unrecorded">Not recorded</span>'}</p></div><aside class="interpretive-note"><p class="eyebrow">RESEARCHER’S INTERPRETATION</p><h4>Interpretation</h4><p>${esc(r.interpretation)||'<span class="unrecorded">Not recorded</span>'}</p></aside></div>${tags(r.tags||[])}${r.photo?.consent?`<figure class="notes-photo"><img src="${esc(r.photo.dataUrl)}" alt="${esc(r.photo.alt||'Consented fieldwork photo')}"><figcaption>Used with permission${r.photo.alt?' · '+esc(r.photo.alt):''}</figcaption></figure>`:''}</section>`).join('')}`);
  $('#notes-back').onclick=()=>{tab='real';overview();};content.querySelectorAll('[data-edit-trial]').forEach(b=>b.onclick=()=>edit(b.dataset.editTrial));
 }
 function edit(id){
  const record=real().find(r=>r.id===id);if(!record)return;
  activate();const token=++editToken;let photo=record.photo||null,loading=false;
  shell(`<button id="notes-edit-back">← SESSION</button><div class="notes-session-head"><p class="eyebrow">REAL RECORD / ${tools[record.tool]}</p><h2>Participant ${esc(record.participant)}</h2><p class="trial-duration">${record.durationSeconds.toFixed(1)} <small>seconds</small></p></div><form id="notes-edit-form"><p class="fw-note">Leave anything not recorded blank. Describe observed actions separately from your interpretation.</p><label for="notes-order">Tool experience order</label><input type="number" id="notes-order" min="1" max="999999" step="1" value="${record.trialOrder||''}"><label for="notes-answer">Participant’s additional answer</label><textarea id="notes-answer" rows="4" maxlength="6000"></textarea><label for="notes-observation">Researcher’s observation</label><p class="fw-note">Actions or behavior you actually observed.</p><textarea id="notes-observation" rows="4" maxlength="6000"></textarea><label for="notes-interpretation">Interpretation</label><p class="fw-note">Your explanation or questions about the record.</p><textarea id="notes-interpretation" rows="4" maxlength="6000"></textarea><label for="notes-tags">Keywords (optional, comma-separated)</label><input id="notes-tags" maxlength="500"><fieldset class="notes-photo-upload"><legend>Session photo (optional)</legend><label class="consent-label"><input type="checkbox" id="notes-consent"> I have permission to use this photo.</label><label for="notes-photo-file">Choose photo (JPEG, PNG or WebP, up to 1 MB)</label><input type="file" id="notes-photo-file" accept="image/jpeg,image/png,image/webp" disabled><div id="notes-photo-preview"></div><label for="notes-photo-alt">Photo description (optional)</label><input id="notes-photo-alt" maxlength="300"><button type="button" id="notes-remove-photo">REMOVE PHOTO</button><p class="fw-note">Photos stay in this browser. CSV includes the filename, not the image.</p></fieldset><p id="notes-feedback" role="status"></p><button class="primary" type="submit">SAVE SESSION NOTES</button></form>`);
  $('#notes-answer').value=typeof record.interview==='string'?record.interview:'';$('#notes-observation').value=record.researcherObservation||'';$('#notes-interpretation').value=record.interpretation||'';$('#notes-tags').value=(record.tags||[]).join(', ');$('#notes-photo-alt').value=photo?.alt||'';
  function preview(){const box=$('#notes-photo-preview');box.replaceChildren();if(photo){const img=document.createElement('img');img.src=photo.dataUrl;img.alt='Selected photo preview';box.append(img);}$('#notes-remove-photo').hidden=!photo;}
  $('#notes-consent').checked=!!photo?.consent;$('#notes-photo-file').disabled=!photo?.consent;preview();
  $('#notes-consent').onchange=e=>{$('#notes-photo-file').disabled=!e.target.checked;};
  $('#notes-remove-photo').onclick=()=>{photo=null;$('#notes-photo-file').value='';preview();};
  $('#notes-photo-file').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1024*1024){$('#notes-feedback').textContent='Choose a JPEG, PNG or WebP smaller than 1 MB.';e.target.value='';return;}
   loading=true;$('#notes-feedback').textContent='Reading photo…';
   try{const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('read'));reader.readAsDataURL(file);});
    if(token!==editToken)return;
    photo={dataUrl,name:file.name,consent:true,alt:''};preview();$('#notes-feedback').textContent='Photo ready. Save session notes to keep it.';
   }catch(e){if(token===editToken)$('#notes-feedback').textContent='Could not read this photo. Please choose another.';}
   finally{loading=false;}
  };
  $('#notes-edit-back').onclick=()=>{editToken++;realSession(record.participant);};
  $('#notes-edit-form').onsubmit=e=>{
   e.preventDefault();if(loading){$('#notes-feedback').textContent='Please wait for the photo to finish loading.';return;}
   if(photo&&!$('#notes-consent').checked){$('#notes-feedback').textContent='Confirm permission or remove the photo before saving.';return;}
   const order=$('#notes-order').value;
   const details={trialOrder:order?Number(order):null,interview:$('#notes-answer').value,researcherObservation:$('#notes-observation').value,interpretation:$('#notes-interpretation').value,tags:$('#notes-tags').value.split(',').map(s=>s.trim()).filter(Boolean),photo:photo?{...photo,consent:true,alt:$('#notes-photo-alt').value}:null};
   if(!Fieldwork.updateDetails(id,details)){$('#notes-feedback').textContent=Fieldwork.storageError()||'Record could not be saved.';return;}
   editToken++;realSession(record.participant);
  };
 }
 window.addEventListener('pagehide',close);
 $('#notes-close').onclick=close;
 document.addEventListener('keydown',e=>{
  if(!active)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
  if(e.key==='Tab'){const els=[...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea,select,[tabindex="0"]')].filter(el=>el.getClientRects().length);const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 },true);
 return {open,edit};
})();
