const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function fit(){
 let el=$('h1 span'),w=$('h1').clientWidth
 let k=Math.min(1,w/el.offsetWidth)
 if(innerWidth<=640)el.style.setProperty('--fit',k)
 else el.style.transform='scaleX('+k+')'
 if(innerWidth<=640)el.style.transform=''
}
fit();document.fonts.ready.then(fit);addEventListener('resize',fit)
function toggle(group,fn){
 const buttons=all(group+' button')
 buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
 fn(i,b)
 })
}
const model=$('#model'),repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad=(id,colors,radial=false)=>{let tag=radial?'radialGradient':'linearGradient'
 return '<'+tag+' id="'+id+'" '+(radial?'':'x2="18%" y2="100%"')+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>'}
const circle=(r,fill,attr='')=>'<circle r="'+r+'" fill="'+(fill[0]==='#'?fill:'url(#'+fill+')')+'" '+attr+'/>'
const chrome='ebf3ff 535d6b 222935 080a10 333d4b 0b0d13 080b11 414957 98a4b9 1b2029'
const defs=grad('alloy',chrome)+grad('rim','222b34 f4fcff 616b7e 070809 546176 121720 0a0c11 232a34 8899ab 181a21')+grad('glass','050713 0a101e 101c34 091424 0d1b32 264267 0d1523 304361 06080e',true)+grad('coat','eafaff 84a8cf 20344c 07101d')+grad('core','ffffff d3eeff 5497e7 142748 050708',true)
const lensArt=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-150 -150 300 300"><defs>${defs}<clipPath id="cut"><circle r="150"/></clipPath></defs><g clip-path="url(#cut)">
${circle(150,'glass')}
${repeat(15,i=>'<circle r="'+(130+i*1.35)+'" fill="none" stroke="#92bfff" stroke-opacity="'+(.02+i%4*.045)+'" stroke-width=".55"/>')}
<ellipse rx="119" ry="88" cy="27" fill="#02040c" opacity=".58"/>
<ellipse rx="99" ry="67" cy="27" fill="url(#core)" opacity=".34"/>
<path d="M-145 21 Q-24 0 145 20 Q0 25 -145 21" fill="#90beff" opacity=".48"/>
<path d="M-144 -27 C-129 -151 27 -197 124 -79 Q-42 -141 -144 -27" fill="url(#coat)" opacity=".88"/>
<path d="M-125 -40 Q-63 -145 65 -103 Q-49 -120 -125 -40" fill="#e1f4ff" opacity=".72"/>
<path d="M-113 -50 Q-39 -110 69 -83 L32 -54 Q-62 -68 -113 -50" fill="url(#coat)" opacity=".42"/>
<g transform="rotate(-32)"><rect x="-58" y="-97" width="77" height="10" rx="5" fill="#fff" opacity=".92"/><rect x="-43" y="-82" width="36" height="3" rx="2" fill="#bbfaff"/></g>
<path d="M-138 25 Q-72 155 116 75 Q-48 209 -138 25" fill="url(#coat)" opacity=".62"/>
<path d="M-83 111 Q39 175 130 40 Q62 185 -83 111" fill="#bce6ff"/>
<path d="M86 -107 Q162 -53 124 48 Q140 -48 86 -107" fill="#72afff"/>
<ellipse cx="92" cy="80" rx="24" ry="4" transform="rotate(-33 92 80)" fill="#effaff"/>
</g></svg>`
window.lensArt=lensArt
model.innerHTML=`<svg viewBox="0 0 650 512"><defs>${defs}<filter id="halo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="11"/></filter></defs>
<g transform="translate(259 278) rotate(-17) skewY(4) scale(.83 1)">
${repeat(21,i=>'<g transform="translate('+(296-i*10)+' 0)">'+circle(149+i*.55,'alloy')+circle(148+i*.55,'#06080b','cx="-3"')+'</g>')}
${repeat(11,i=>'<g transform="translate('+(100-i*9)+' 0)">'+circle(194+i*1.45,'rim')+circle(193+i*1.45,'alloy','cx="-4"')+'</g>')}
${circle(210,'rim')}${circle(206,'#080a0f')}${circle(200,'alloy')}
${repeat(160,i=>'<path transform="rotate('+2.25*i+')" d="M0 -199v12" stroke="#03060b" stroke-width="4"/>')}
${circle(185,'#10131c')}${circle(168,'rim')}${circle(159,'#020305')}
<g fill="none" stroke="rgb(var(--light))"><circle r="176" stroke-width="25" filter="url(#halo)"/><circle r="176" stroke-width="13"/><circle r="176" stroke="#fff3cd" stroke-width="6"/></g>
${circle(142,'alloy')}${circle(132,'#030509')}${lensArt.replace(defs,'').replace('width="1024" height="1024"','width="256" height="256" x="-128" y="-128"')}
<circle class="hot" r="127" fill="url(#core)" style="mix-blend-mode:screen" opacity="0"/></g></svg>`
window.mode=0
toggle('.remote',i=>{
 window.mode=i;$('#home').classList.toggle('cool',i>0)
 $('.hot').setAttribute('opacity',[0,.72,1][i])
 window.dispatchEvent(new Event('modechange'))
})
const money=v=>v.toLocaleString('ru-RU')+' ₽'
let estimate
function calculate(){
 let items=all('label input:checked'),car=$('.classes [aria-pressed=true]').textContent
 let sum=items.reduce((s,x)=>s+Number(x.value),0)
 $('#car').textContent=car
 $('#total').textContent=(sum?'от ':'')+money(sum)
 $('#send').disabled=!sum
 $('#send').textContent=sum?'Отправить расчёт в бокс VM ↗':'Выберите услуги'
 estimate=['Здравствуйте! Хочу записаться в VM.',car,...items.map(x=>'• '+x.nextElementSibling.textContent+' — от '+money(+x.value)),'Итого от '+money(sum),'Подскажите ближайшее время.'].join('\n')
}
toggle('.classes',calculate);all('input').forEach(x=>x.onchange=calculate);calculate()
const dialog=$('dialog'),msg=$('textarea')
function openBox(calc){
 $('#modalTitle').textContent=calc?'Расчёт работ':'Запись в бокс'
 msg.value=calc?estimate:'Здравствуйте! Хочу записаться в VM.\nАвтомобиль и год выпуска: \nРаботы: \nУдобное время: '
 $('#copy').textContent='Скопировать'
 dialog.showModal();window.smooth?.stop()
}
$('.book').onclick=()=>openBox(false);$('#send').onclick=()=>openBox(true)
$('#close').onclick=()=>dialog.close();dialog.onclose=()=>window.smooth?.start()
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(msg.value);$('#copy').textContent='Скопировано'}catch{msg.select();$('#copy').textContent=document.execCommand('copy')?'Скопировано':'Выделено'}}
msg.oninput=()=>$('#copy').textContent='Скопировать'
const road=$('#road'),c=road.getContext('2d')
let state=1,goal=1,frame
function paint(){
 const W=road.clientWidth,H=road.clientHeight,d=Math.min(devicePixelRatio,2)
 road.width=W*d;road.height=H*d;c.scale(d,d)
 let sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#03060f');sky.addColorStop(.35,'#253853');sky.addColorStop(.37,'#080e15');sky.addColorStop(1,'#101721');c.fillStyle=sky;c.fillRect(0,0,W,H)
 let seed=43,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function poly(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
 for(let i=0;i<220;i++){c.fillStyle='#fffb';c.fillRect(rnd()*W,rnd()*H*.31,rnd()*1.5,1)}
 let mid=W*.46,y=H*.36
 for(let x=0;x<W;x+=3){let h=(.01+Math.abs(x-mid)/W*rnd()*.55)*H;poly('#070e17',x-11,y+2,x,y-h,x+11,y+2)}
 c.translate(mid,y);c.scale(W/1000,H/500)
 poly('#212730',-6,0,6,0,710,320,-710,320)
 for(let s of [-1,1]){poly('#787a79',s*6,0,s*7,0,s*670,320,s*655,320)
 for(let i=1;i<9;i++){let z=i*i*4.7,x=s*(z*2.35+13);c.fillStyle='#aaa';c.fillRect(x,z*.8,z*.045,z*.2);c.fillStyle=s>0?'#ff6439':'#fff';c.fillRect(x,z*.82,z*.05,z*.04)}}
 for(let i=0;i<8;i++){let a=i*i*6,b=(i+.52)**2*6;poly('#afb2ac',-a*.027,a,a*.027,a,b*.027,b,-b*.027,b)}
 for(let i=0;i<12500;i++){c.fillStyle=rnd()>.5?'#ffffff10':'#0002';c.fillRect(rnd()*1000-500,rnd()*320,rnd()*3,1)}
 c.fillStyle='#010410b5';c.fillRect(-500,0,1000,320)
 c.save();c.beginPath();let cut=75-51*state
 c.moveTo(-650,cut+54);c.lineTo(-100,cut+8);c.lineTo(15,cut+8);c.lineTo(55,cut-6);c.lineTo(170,cut-6);c.lineTo(650,cut+20);c.lineTo(650,350);c.lineTo(-650,350);c.clip()
 c.globalCompositeOperation='screen';c.translate(67,117);c.scale(1.13+state*.86,1)
 let g=c.createRadialGradient(0,0,0,0,0,155+state*58)
 let col=state>.5?'184,213,255':'255,185,95'
 g.addColorStop(0,'rgba('+col+','+(.32+.45*state)+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(-600,-140,1200,400);c.restore()
 if(Math.abs(state-goal)>.005){state+=(goal-state)*.14;frame=requestAnimationFrame(paint)}
}
toggle('.switch',i=>{goal=i;if(reduce)state=i;$('#lumens').textContent=i?'4800 LM':'1200 LM';$('#edge').textContent=i?'Правая обочина освещена':'Узкий пучок, тёмная обочина';cancelAnimationFrame(frame);paint()})
new ResizeObserver(()=>{cancelAnimationFrame(frame);paint()}).observe(road)
window.addEventListener('load',()=>{
 if(reduce||!window.gsap||!window.ScrollTrigger)return
 gsap.registerPlugin(ScrollTrigger)
 if(window.Lenis){window.smooth=new Lenis({duration:1.04});smooth.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>smooth.raf(t*1000));gsap.ticker.lagSmoothing(0)
 all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();smooth.scrollTo(a.getAttribute('href'))})}
 gsap.to('#progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:true}})
 all('.block').forEach(s=>gsap.from(s,{y:38,opacity:0,duration:.72,scrollTrigger:{trigger:s,start:'top 96%',once:true}}))
 all('.photo').forEach(p=>{
 gsap.fromTo(p.querySelector('img'),{yPercent:-7},{yPercent:7,ease:'none',scrollTrigger:{trigger:p,scrub:true,start:'top bottom',end:'bottom top'}})
 p.onpointermove=e=>{if(e.pointerType!=='mouse')return;let r=p.getBoundingClientRect();p.style.setProperty('--x',(0.5-(e.clientY-r.top)/r.height)*5+'deg');p.style.setProperty('--y',((e.clientX-r.left)/r.width-.5)*5+'deg')}
 p.onpointerleave=()=>{p.style.removeProperty('--x');p.style.removeProperty('--y')}
 })
 all('.btn').forEach(b=>{b.onpointermove=e=>{if(e.pointerType==='mouse'){let r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.07,y:(e.clientY-r.top-r.height/2)*.12,duration:.3})}};b.onpointerleave=()=>gsap.to(b,{x:0,y:0})})
})

