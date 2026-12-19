'use strict';
const $=id=>document.getElementById(id), many=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const catalog=[
['فراولة ورينبو','Strawberry Pop','تغطيسة فراولة ناعمة مع رشّة سكاكر ملوّنة.','Silky strawberry icing with a crunch of rainbow sprinkles.',125,'#ffcede','#ffabc9','#ffe1ed','#d60b62'],
['شوكولاتة دبل','Double Choco','شوكولاتة غنية مع خطوط كريمية ورقائق مقرمشة.','Glossy chocolate, milk chocolate ribbons and dark flakes.',150,'#f8d6bc','#eba47f','#ffe8d7','#a4372e'],
['فستق كرنش','Pistachio Crunch','كريمة فستق ناعمة وقطع فستق محمّص.','Creamy pistachio icing scattered with roasted pistachios.',175,'#d8edbd','#afdb89','#ecf6cc','#387040'],
['كوكيز وكريمة','Cookies & Cream','كريمة فانيلا وفتات بسكويت الشوكولاتة.','Vanilla icing and crunchy chocolate cookie pieces.',150,'#dedbfd','#b5b1ed','#f1eafa','#6b419e'],
['كراميل كرانش','Caramel Crunch','كراميل ذهبي وفتات بسكويت بنكهة القرفة.','Golden caramel with a crumbly cinnamon biscuit topping.',150,'#ffe0a1','#ffba66','#fff0ca','#ab451e'],
['توت وفانيلا','Berry Swirl','تغطيسة توت مع خطوط شوكولاتة بيضاء ولآلئ سكّر.','Berry glaze, white chocolate ribbons and sugar pearls.',175,'#ebd3ff','#cd9cf2','#ffe6f5','#932892']
];
const text={
sizeLabel:['حجم العلبة','Box size'],
menu:['النكهات','Flavours'],build:['صمّم علبتك','Build a box'],surprise:['فاجئني','Surprise me'],mix:['اختَر لي الباقي','Mix the rest'],boxTitle:['علبتك على ذوقك','Your box'],review:['عرض العلبة','View box'],empty:['تفريغ العلبة','Clear box'],demo:['تصوّر تجريبي مستقل • النكهات والأسعار للعرض فقط','Independent concept • Sample flavours and prices'],add:['أضف للعلبة','Add to box'],full:['العلبة جاهزة','View full box'],view:['عرض ثلاثي الأبعاد','Explore 3D'],drag:['اسحب للتدوير','Drag to rotate'],photo:['الصورة','Photo'],units:['قطع','pcs'],basket:['علبتي','My box'],prev:['النكهة السابقة','Previous flavour'],next:['النكهة التالية','Next flavour'],less:['تقليل الكمية','Decrease quantity'],more:['زيادة الكمية','Increase quantity'],close:['إغلاق','Close'],remove:['إزالة','Remove'],choose:['اختر نكهة','Choose flavour'],limit:['احذف بعض القطع أولاً لتصغير العلبة','Remove some donuts before downsizing'],done:['ملخّص العلبة','Box summary'],pack:['غلّف علبتي','Pack my box'],again:['ابدأ علبة جديدة','Start another box'],edit:['تعديل العلبة','Edit box'],continue:['اختَر نكهة ثانية','Keep choosing'],hint:['اضغط على أي قطعة لإزالتها','Tap any donut to remove it'],ready:['جهّزنا علبتك!','Packed and ready!'],start:['اختَر أول نكهة','Pick your first flavour'],fallback:['العرض الثلاثي غير متاح على هذا المتصفح','3D is unavailable in this browser'],added:['تمت الإضافة للعلبة','Added to your box'],undo:['تراجع','Undo'],clear:['تراجعت عن آخر تعديل','Last change undone'],reviewOrder:['مراجعة الطلب','Review order'],summary:['هذا عرض تجريبي، لم يُرسل طلب أو يُخصم أي مبلغ.','Demo only. No order or payment was sent.']
};
const paths={plus:'M5 12H19M12 5V19',minus:'M5 12H19',prev:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',close:'M6 6L18 18M18 6L6 18',bag:'M4 7H20L21 21H3ZM8 9V6A4 4 0 0 1 16 6V9',cube:'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',dice:'M6 2L21 6L17 21L2 17ZM8 7h.3M12 11.5h.3M15 16h.3M7 14h.3M16 9h.3'};
many('[data-icon]').forEach(e=>e.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[e.dataset.icon]+'"/></svg>');
const decorations=[[21,10,32,'#fff'],[70,3,-41,'#f93286'],[85,23,49,'#ffab04'],[3,33,38,'#fff'],[12,64,54,'#07b6cd'],[22,81,-32,'#fb3885'],[76,78,31,'#fff'],[88,61,-40,'#a277fa'],[34,1,-19,'#ffbe17'],[6,15,134,'#ee4a93'],[92,37,10,'#fff'],[67,88,13,'#f94f7e']];
$('candy').innerHTML=decorations.map(([x,y,d,c],i)=>'<i class="'+(c==='#fff'?'star':'')+'" style="left:'+x+'%;top:'+y+'%;--tilt:'+d+'deg;--paint:'+c+';animation-delay:-'+i*.76+'s"></i>').join('');
let en=0,selected=0,qty=1,size=6,items=[],viewer=null,spinning=false,packed=false,timer;
const panel=$('panel'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const v=JSON.parse(localStorage.getItem('planet-demo'));if(v&&[4,6,12].includes(v.size)&&Array.isArray(v.items)&&v.items.length<=v.size&&v.items.every(i=>Number.isInteger(i)&&catalog[i])){size=v.size;items=v.items;en=+!!v.en}}catch{}
const t=k=>text[k][en],pos=i=>i%3*50+'% '+Math.floor(i/3)*100+'%',money=n=>(n/100).toFixed(2)+(en?' JD':' د.أ'),sum=()=>items.reduce((a,i)=>a+catalog[i][4],0),photo=i=>'<i class="ring" style="--pos:'+pos(i)+'"></i>';
function save(){try{localStorage.setItem('planet-demo',JSON.stringify({en,size,items}))}catch{}}
function fx(el,frames,time=400,delay=0){if(reduced||!el?.animate)return;return el.animate(frames,{duration:time,delay,easing:'cubic-bezier(.2,.68,.3,1)',fill:'backwards'})}
function toast(s){$('notice').textContent=s;$('notice').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('notice').classList.remove('on'),2000)}
function renderLocale(){
 root.lang=en?'en':'ar';root.dir=en?'ltr':'rtl';$('lang').textContent=en?'عربي':'EN';
 many('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));many('button[data-icon]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.do)));
 $('flavors').innerHTML=catalog.map((p,i)=>'<button data-do="pick" data-id="'+i+'" aria-label="'+p[en]+'" title="'+p[en]+'">'+photo(i)+'</button>').join('');
 $('figure').setAttribute('aria-label',t('view'));$('figure').setAttribute('role','button');$('figure').tabIndex=0;
}
function choose(i,animate=true){
 selected=(i+6)%6;const p=catalog[selected];qty=1;
 ['--pink','--deep','--pale','--hot'].forEach((key,n)=>root.style.setProperty(key,p[n+5]));
 document.querySelector('[name=theme-color]').content=p[5];
 $('name').textContent=p[en];$('script').textContent=en?'Planet Donuts':p[1];$('desc').textContent=p[2+en];$('photo').style.setProperty('--pos',pos(selected));
 many('#flavors button').forEach((e,j)=>e.setAttribute('aria-pressed',String(j===selected)));
 if(spinning)viewer.change(selected);
 if(animate){fx($('figure'),[{transform:'scale(.65) rotate(-25deg)',opacity:.25},{transform:'scale(1.04) rotate(3deg)',offset:.68},{transform:'none'}],510);fx(document.querySelector('.copy'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}]);}
 updateQty();
}
function updateQty(){
 const free=size-items.length;qty=Math.min(Math.max(1,qty),Math.max(1,free));$('amount').textContent=qty;
 $('price').textContent=money(free?catalog[selected][4]*qty:sum());$('addText').textContent=t(free?'add':'full');$('add').querySelector('i').hidden=!free;
 document.querySelector('[data-do=less]').disabled=qty===1;document.querySelector('[data-do=more]').disabled=qty>=free;
 $('viewText').textContent=t(spinning?'photo':'view');$('viewText').parentElement.title=t(spinning?'drag':'view');
}
function draw(){
 const full=items.length===size;const count='\u2066'+items.length+' / '+size+'\u2069';
 $('bag').textContent=items.length;document.querySelector('.cart').setAttribute('aria-label',t('basket')+' '+count);
 $('count').textContent=$('orderCount').textContent=count+' '+t('units');$('total').textContent=$('sum').textContent=$('dockTotal').textContent=money(sum());
 $('dockText').textContent=t('basket')+'  '+count;
 $('mini').innerHTML=Array.from({length:Math.min(size,3)},(_,i)=>items[i]!=null?photo(items[i]):'<i class="blank"></i>').join('');
 many('.sizes').forEach(row=>row.innerHTML=[4,6,12].map(n=>'<button data-do="size" data-id="'+n+'" aria-pressed="'+(size===n)+'">'+n+' '+t('units')+'</button>').join(''));
 for(const tray of many('.tray')){
 tray.dataset.n=size;tray.innerHTML=Array.from({length:size},(_,j)=>items[j]!=null?'<button class="slot" data-do="remove" data-id="'+j+'" aria-label="'+t('remove')+' '+catalog[items[j]][en]+'">'+photo(items[j])+'<span class="x">×</span></button>':'<button class="slot free" data-do="home" aria-label="'+t('choose')+'">+</button>').join('');}
 $('heading').textContent=t(packed?'ready':'boxTitle');$('proceed').textContent=t(packed?'again':full?'pack':items.length?'continue':'start');
 $('hint').textContent=t(items.length?'hint':'start');$('back').textContent=t('edit');$('back').hidden=!packed;
 $('summary').hidden=!packed;panel.classList.toggle('sealed',packed);document.querySelector('[data-do=clear]').disabled=!items.length;
 if(packed){$('summary').innerHTML=[...new Set(items)].map(i=>{const n=items.filter(v=>v===i).length;return '<div class="line">'+photo(i)+'<span>'+n+' × '+catalog[i][en]+'</span><b>'+money(n*catalog[i][4])+'</b></div>'}).join('');document.querySelector('.disclaimer').textContent=t('summary')}
 else document.querySelector('.disclaimer').textContent=t('demo');
 many('[data-do=mix]').forEach(b=>b.disabled=full);updateQty();save()
}
function showBox(){packed=false;draw();if(!panel.open)panel.showModal();panel.scrollTop=0}
function flight(i,j){
 const to=matchMedia('(max-width:820px)').matches?$('mini'):$('tray').children[j],end=to.getBoundingClientRect(),target=end.top>=innerHeight-12?$('bag').getBoundingClientRect():end;
 const from=$('figure').getBoundingClientRect(),d=Math.min(180,from.width*.75),dx=target.left+target.width/2-(from.left+from.width/2),dy=target.top+target.height/2-(from.top+from.height/2);
 const el=document.createElement('div');el.className='fly';el.style.cssText='width:'+d+'px;top:'+(from.top+from.height/2-d/2)+'px;left:'+(from.left+from.width/2-d/2)+'px';el.innerHTML=photo(i);document.body.append(el);
 fx(el,[{transform:'scale(1)'},{transform:'translate('+dx*.65+'px,'+(dy*.3-55)+'px) scale(.72) rotate(80deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.2) rotate(170deg)',opacity:.6}],545,j%3*45);setTimeout(()=>el.remove(),720);
}
function add(){
 if(items.length>=size)return showBox();const start=items.length;for(let n=0;n<qty;n++)items.push(selected);
 qty=1;draw();if(!reduced)for(let i=start;i<Math.min(start+3,items.length);i++)flight(selected,i);
 fx(document.querySelector('.cart'),[{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],300,370);
 if(items.length===size){const ref=items.slice().join();setTimeout(()=>{if(!panel.open&&items.length===size&&items.join()===ref)showBox()},reduced?0:700)}else toast(t('added')+'  ·  '+items.length+'/'+size)
}
function mix(){
 const start=items.length;let batch=[];while(items.length<size){if(!batch.length)batch=[0,1,2,3,4,5];items.push(batch.splice(Math.floor(Math.random()*batch.length),1)[0]);}
 showBox();many('#preview .slot').slice(start).forEach((el,i)=>fx(el,[{transform:'translateY(-70%) scale(.5) rotate(60deg)',opacity:0},{transform:'none',opacity:1}],370,i*75));
}
function spin(){
 if(!spinning){try{viewer??=makeGlaze($('model'));$('model').hidden=false;viewer.change(selected);viewer.run(true);$('photo').hidden=true;spinning=true;toast(t('drag'))}catch(err){console.warn(err);$('model').hidden=true;toast(t('fallback'));return false}}
 else{viewer.run(false);$('model').hidden=true;$('photo').hidden=false;spinning=false}
 updateQty();return true
}
const handlers={language(){en=1-en;renderLocale();choose(selected,false);draw()},pick:i=>choose(i),next:()=>choose(selected+1),prev:()=>choose(selected-1),spin,more(){qty++;updateQty()},less(){qty--;updateQty()},add,box:showBox,mix,
 home(){panel.close();window.scrollTo({top:0,behavior:reduced?'instant':'smooth'})},close(){panel.close()},remove(i){items.splice(i,1);draw()},
 size(n){if(n<items.length){if(panel.open)$('hint').textContent=t('limit');else toast(t('limit'));return}size=n;draw()},clear(){items=[];draw()},back(){packed=false;draw()},
 continue(){if(packed){items=[];packed=false;draw();handlers.home()}else if(items.length===size){packed=true;draw();panel.scrollTop=0}else handlers.home()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)handlers[b.dataset.do]?.(+b.dataset.id)});
let start=null,ghost=null;
$('figure').onpointerdown=e=>{if(!spinning){start=[e.clientX,e.clientY];$('figure').setPointerCapture(e.pointerId)}};
function resetCarry(){ghost?.remove();ghost=null;start=null;$('tray').classList.remove('target');$('figure').classList.remove('carrying')}
$('figure').onpointercancel=resetCarry;
$('figure').onpointermove=e=>{
 if(!start||spinning||e.pointerType==='touch'||innerWidth<=820)return;
 if(!ghost&&e.clientY-start[1]>20){
  ghost=document.createElement('div');ghost.className='fly';ghost.innerHTML=photo(selected);ghost.style.width='105px';document.body.append(ghost);$('figure').classList.add('carrying');$('tray').classList.add('target')
 }
 if(ghost){ghost.style.left=(e.clientX-52)+'px';ghost.style.top=(e.clientY-52)+'px'}
};
$('figure').onpointerup=e=>{if(!start||spinning)return;if(ghost){const drop=document.elementFromPoint(e.clientX,e.clientY)?.closest('#tray,.cart,.review');resetCarry();if(drop)add();return}const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>32)choose(selected+(dx<0?1:-1));else if(Math.abs(dy)<10)spin()};
$('figure').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();spin()}else if(e.key==='ArrowRight')handlers.next();else if(e.key==='ArrowLeft')handlers.prev()};
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)panel.close()}};
renderLocale();choose(0,false);draw();
