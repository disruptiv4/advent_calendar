const app = document.querySelector('#app');
const dialog = document.querySelector('dialog');
const article = dialog.querySelector('article');
const storageKey = 'nuestro-diciembre-2026';
let opened = 0;
try { opened = Math.max(0, Math.min(24, parseInt(localStorage.getItem(storageKey),10) || 0)); } catch {}
let room = 'sala';
function available() {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]));
  if (date.year > 2026) return 24;
  return date.year === 2026 && date.month === 12 ? Math.min(24,date.day) : 0;
}
function enabled(n) { return n <= opened || (n === opened+1 && n <= available()); }
function label(n) { return n <= opened ? 'Abierto' : enabled(n) ? 'Por abrir' : 'Sellado'; }
function dayButton(n,tree,style='') {
  return '<button class="'+(tree?'fruit':'env')+(n<=opened?' read':'')+'" style="'+style+'" data-day="'+n+'" aria-label="Día '+n+', '+label(n)+'" '+(enabled(n)?'':'disabled')+'>'+(tree?n:'<span class="seal">'+n+'</span><small>'+label(n)+'</small>')+'</button>';
}
function map() {
  let lines='',nodes='',n=0;
  for(let row=0;row<6;row++) {
    const y=86-row*14, spread=39-row*4;
    lines+='<path d="M50 '+(y+8)+' Q35 '+y+' '+(50-spread)+' '+(y-4)+' M50 '+(y+8)+' Q65 '+y+' '+(50+spread)+' '+(y-4)+'"/>';
    for(const side of [-1,-.36,.36,1]) {
      n++; nodes+=dayButton(n,true,'left:'+(50+side*spread)+'%;top:'+(Math.abs(side)===1?y-4:y+1)+'%');
    }
  }
  return '<h1>Árbol de recuerdos</h1><p>Abre los recuerdos en orden, desde las raíces hasta la copa.</p><div class="tree"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#af986e" stroke-width="1.8"><path d="M50 98 Q48 66 50 11"/>'+lines+'</g></svg>'+nodes+'</div>';
}
const rooms={sala:[['Sofá',21,57,'Un rincón para sentarnos juntos.'],['Libros',17,16,'Aquí podemos guardar nuestros libros favoritos.'],['Lámpara',83,36,'Una luz cálida para las noches de diciembre.']],habitacion:[['Almohada',17,50,'Un lugar para soñar con nuestro próximo viaje.'],['Ventana',50,27,'La nieve cae al otro lado del cristal.'],['Mesa',83,57,'Aquí hay sitio para dejar una carta.']]};
function home(){
  return '<h1>Nuestro hogar</h1><div class="roomtabs">'+['sala','habitacion'].map((r,i)=>'<button data-room="'+r+'" aria-pressed="'+(room===r)+'">'+['Sala','Habitación'][i]+'</button>').join('')+'</div><div class="room"><img alt="Interior ilustrado con los dos personajes" src="assets/'+room+'.svg">'+rooms[room].map(([name,x,y],i)=>'<button class="spot" data-object="'+i+'" style="left:'+x+'%;top:'+y+'%">'+name+'</button>').join('')+'</div>';
}
function render(){
  const page=['mapa','hogar'].includes(location.hash.slice(1))?location.hash.slice(1):'calendario';
  document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const next=Math.min(24,opened+1);
  app.innerHTML=page==='mapa'?map():page==='hogar'?home():'<section class="hero"><div><span class="kicker">Adviento · 2026</span><h1>Cartas para ti</h1>'+(enabled(next)?'<button data-day="'+next+'">'+(opened===24?'Releer':'Abrir')+' el sobre '+next+' →</button>':'<p>El primer sobre se abre el 1 de diciembre.</p>')+'</div></section><div class="sectionhead"><h2>Los sobres</h2><small>'+opened+' de 24 abiertos</small></div><div class="grid">'+memories.map((_,i)=>dayButton(i+1,false)).join('')+'</div>';
}
function element(tag,content){const el=document.createElement(tag);el.textContent=content;article.append(el);return el}
function picture(url,alt,cls){const img=element('img','');img.src=url;img.alt=alt;img.className=cls}
let lastDay;
app.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  if(b.dataset.room){room=b.dataset.room;render();app.querySelector('[data-room="'+room+'"]').focus();return}
  article.replaceChildren();lastDay=null;
  if(b.dataset.day){
    const n=Number(b.dataset.day);if(!enabled(n))return;
    opened=Math.max(opened,n);try{localStorage.setItem(storageKey,opened)}catch{}
    const m=memories[n-1];lastDay=n;
    element('small','Sobre '+n+' · Diciembre');element('h2',m.title);
    if(m.photo)picture(m.photo,m.alt||'Foto del día '+n,'photo');
    if(m.animation)picture('animations/'+m.animation,'','animation');
    if(m.message)element('p',m.message);
    render();
  }else if(b.dataset.object!==undefined){const [name,,,note]=rooms[room][Number(b.dataset.object)];element('h2',name);element('p',note)}
  dialog.showModal();
});
document.querySelector('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{if(lastDay)app.querySelector('[data-day="'+lastDay+'"]')?.focus()};
window.addEventListener('hashchange',render);
window.addEventListener('focus',()=>{if(!dialog.open)render()});
render();
