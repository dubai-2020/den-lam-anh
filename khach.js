'use strict';
const pop=$('#popup'), area=$('#items'), statusBox=$('#status');
// The menu refers to the exact categories in the catalogue. Product data stays untouched.
const sections=[
 ['Đèn NLMT','sun',['Đèn pha NLMT','Liền thể NLMT','Bàn chải NLMT','UFO NLMT'],/\b(nlmt|nang luong mat troi)\b/],
 ['Quạt trần','fan',['Quạt cánh thẳng','Quạt cụp xòe','Quạt ốp','Quạt áp trần không cánh'],/\bquat\b/],
 ['Chùm & thả','chandelier',['Chùm hiện đại','Chùm cổ điển','Đèn thả','Đèn thả văn phòng'],/\b(chum|tha)\b/],
 ['Ốp trần & đèn mâm','ceiling',['Đèn ốp trần','Mâm LED','Mâm pha lê'],/\b(op tran|mam)\b/],
 ['Tường & soi tranh','wall',['Đèn tường','Tường cổ điển','Đèn hắt tường','Đèn soi tranh'],/\b(den tuong|hat tuong|op tuong|gan tuong|tuong co dien|soi tranh)\b/],
 ['Đèn bàn & đèn thờ','lamp',['Đèn bàn','Đèn nến','Đèn gỗ phòng thờ'],/\b(den ban|den nen|tho)\b/],
 ['Đèn rọi & ray','pendant',['Đèn rọi','Đèn rọi ray','Phụ kiện rọi ray','Ray nam châm'],/\b(roi|ray)\b/],
 ['Đèn âm & đèn lon','ceiling',['Đèn âm trần','Đèn lon','Đèn âm cầu thang'],/\b(den am|am tran|cau thang|den lon)\b/],
 ['Đèn ngoài trời','gate',['Trụ cổng','Đèn chùa','Đèn cắm cỏ'],/\b(tru cong|den chua|cam co|ngoai troi|san vuon)\b/]
];
let families=[],family=-1,catOrder=new Map(),counts=new Map(),matched=0;
function organize(rows){
 const names=[...new Set(rows.map(p=>p.category))];
 const choices=sections.map(([name,icon,order])=>({name,icon,order:order.map(fold),cats:[]}));
 choices.push({name:'Danh mục khác',icon:'grid',order:[],cats:[]});
 for(const c of names){
  const key=fold(c);
  let index=choices.findIndex(g=>g.order.includes(key));
  if(index===-1)index=sections.findIndex(s=>s[3].test(key));
  if(index===-1)index=sections.length;
  choices[index].cats.push(c)
 }
 for(const g of choices){
  const rank=c=>{const i=g.order.indexOf(fold(c));return i<0?Infinity:i};
  g.cats.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,'vi'))
 }
 families=choices.filter(g=>g.cats.length);
 catOrder=new Map(families.flatMap(g=>g.cats).map((c,i)=>[c,i]))
}
function searchTerms(category){
 const c=fold(category);
 if(c.includes('nlmt')||c.includes('nang luong mat troi'))return 'đèn NLMT năng lượng mặt trời';
 if(c.startsWith('quat'))return 'quạt trần';
 if(c.startsWith('chum')||c.startsWith('mam')||c.startsWith('tuong'))return 'đèn '+category;
 if(['tru cong','den chua','den cam co'].includes(c))return 'đèn ngoài trời sân vườn';
 return ''
}
function selectRows(){
 const picks=[];
 counts=new Map();matched=0;
 const group=families[family];
 for(const g of groups){
  const p=g.find(x=>(!favorite||liked.has(x.id))&&matchText(x.lookup,query));
  if(!p)continue;
  const c=p.category;
  counts.set(c,(counts.get(c)||0)+1);matched++;
  if(filter?c===filter:!group||group.cats.includes(c))picks.push(p)
 }
 return picks
}
// The header always offers the full catalogue, even after a search with no results.
let catalogueCounts;
function categoryList(allItems=false){
 const totals=allItems?catalogueCounts:counts;
 const all='<button class="cat allCat" data-cat="" aria-pressed="'+(family===-1)+'">'+ico('grid')+'<span>Tất cả</span><small>'+fmt(allItems?groups.length:matched)+'</small></button>';
 return all+families.map(({name,icon,cats},i)=>{
  const active=i===family,visible=allItems?cats:cats.filter(c=>counts.has(c)||c===filter);
  if(!visible.length&&!active)return '';
  const n=cats.reduce((s,c)=>s+(totals.get(c)||0),0);
  const children=visible.map(c=>'<button class="cat subcat" data-cat="'+esc(c)+'" aria-pressed="'+(filter===c)+'"><span>'+esc(c)+'</span><small>'+fmt(totals.get(c)||0)+'</small></button>').join('');
  return '<section class="family'+(active?' activeGroup':'')+'"><button class="cat parent" data-section="'+i+'" aria-pressed="'+(active&&!filter)+'" title="Xem cả nhóm · '+fmt(n)+' mẫu">'+ico(icon)+'<span>'+esc(name)+'</span><small>'+fmt(n)+'</small></button><div class="children">'+children+'</div></section>'
 }).join('')
}
function drawMenu(){
 const nav=$('#cats'),oldY=nav.scrollTop;
 nav.innerHTML=categoryList();nav.scrollTop=oldY;
 const related=$('#related'),group=families[family];
 if(!related)return;
 related.hidden=!group;
 related.innerHTML=group?'<button data-section="'+family+'" aria-pressed="'+!filter+'">Cả nhóm</button>'+group.cats.filter(c=>counts.has(c)||filter===c).map(c=>'<button data-cat="'+esc(c)+'" aria-pressed="'+(c===filter)+'">'+esc(c)+'</button>').join(''):'';
 const selected=related.querySelector('[aria-pressed=true]');
 if(selected)related.scrollLeft=selected.offsetLeft-10
}
function revealGroup(){
 const nav=$('#cats'),group=nav.querySelector('.activeGroup');
 if(!group||!nav.clientHeight){nav.scrollTop=0;return}
 const rect=group.getBoundingClientRect(),box=nav.getBoundingClientRect();
 if(rect.top<box.top||rect.bottom>box.bottom)nav.scrollTop+=rect.top-box.top-4
}

const get=k=>{try{return JSON.parse(localStorage.getItem('lamanh-store-'+k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem('lamanh-store-'+k,JSON.stringify(v))}catch{}};
const fmt=n=>displayNum(n);
let items=[],groups=[],byId=new Map(),byRow=new Map(),visible=[],offset=0,filter='',favorite=false,query='',loaded=false;
let chosen={},liked=new Set(),current=null,photo=0,view=get('view')==='list'?'list':'grid';
const closeBtn='<button class="icon x" aria-label="Đóng" data-do="close">'+ico('close')+'</button>';
function sourceLink(p){return location.origin+location.pathname+'#mau/'+p.id}
function grouping(rows){
 const map=new Map();
 for(const p of rows){
  const key=signature(p);
  if(!map.has(key))map.set(key,[]);
  const g=map.get(key);g.push(p);byRow.set(p.id,g);byId.set(p.id,p);
  p.lookup=fold([p.code,p.name,p.category,p.spec,searchTerms(p.category)].join(' '));
 }
 return [...map.values()]
}
// Mẫu thay thế cho các liên kết cũ và danh sách khách đã lưu.
const replacements=new Map(Object.entries({"422b3266f57e":"a47207028b2e","c6f76d90d5d9":"b697c2f4582f","2358c5ee5919":"728b07422b39"}));
function currentId(id){
 if(byId.has(id))return id;
 return replacements.get(id)||id
}
function restoreSelections(){
 chosen={};
 for(const [old,n] of Object.entries(get('chosen')||{})){
  const id=currentId(old);
  if(byId.has(id)&&Number.isInteger(n)&&n>0&&n<=999)chosen[id]=Math.min(999,(chosen[id]||0)+n)
 }
 liked=new Set((get('liked')||[]).map(currentId).filter(id=>byId.has(id)))
}
async function start(){
 const data=await json('san-pham.json?v=nlmt4');
 items=data.items;groups=grouping(items);
 organize(items);
 catalogueCounts=new Map();
 for(const [p] of groups)catalogueCounts.set(p.category,(catalogueCounts.get(p.category)||0)+1);
 $('#filters').disabled=false;
 restoreSelections();
 loaded=true;refresh();syncHash()
}
function buttons(){
 $('#count').textContent=Object.keys(chosen).length;
 $('#saved').textContent=liked.size;$('#saved').hidden=!liked.size;
 $('#like').setAttribute('aria-pressed',String(favorite))
}
function card(p){
 const multiple=byRow.get(p.id).length;
 return '<article data-id="'+p.id+'"><button class="show" data-do="open" aria-label="'+esc(p.name)+'"><span class="frame">'+picture(p.photos[0],p.name)+(multiple>1?'<small class="variants">'+multiple+' <span>phiên </span>bản</small>':'')+'</span><span class="caption"><small>'+esc(p.category)+'</small><strong>'+esc(p.name)+'</strong>'+valueLabel(p.price)+'</span></button>'+heart(p)+'<button class="add" data-do="add" aria-label="'+(chosen[p.id]?'Bỏ chọn':'Chọn mẫu')+'" aria-pressed="'+!!chosen[p.id]+'">'+ico(chosen[p.id]?'check':'plus')+'</button></article>'
}
function heart(p){return '<button class="heart" data-do="heart" aria-pressed="'+liked.has(p.id)+'" aria-label="'+(liked.has(p.id)?'Bỏ yêu thích':'Yêu thích')+'">'+ico('heart')+'</button>'}
function addMore(){
 if(offset>=visible.length)return;
 const batch=visible.slice(offset,offset+60);offset+=batch.length;
 area.insertAdjacentHTML('beforeend',batch.map(card).join(''));hydrate(area);
 if(offset<visible.length)more.observe($('#next'));else more.unobserve($('#next'))
}
const more=new IntersectionObserver(list=>{if(list[0].isIntersecting)addMore()},{rootMargin:'750px 0px'});
function refresh(top=false){
 if(!loaded)return;
 buttons();
 visible=selectRows();
 const order=$('#order').selectedIndex;
 if(order===4||order===0&&family>=0&&!filter)visible.sort((a,b)=>catOrder.get(a.category)-catOrder.get(b.category));
 if(order===1||order===2)visible.sort((a,b)=>(order===1?1:-1)*a.name.localeCompare(b.name,'vi',{numeric:true}));
 if(order===3)visible.sort((a,b)=>(b.updated||0)-(a.updated||0));
 $('#orderLabel').textContent=$('#order').value;
 drawMenu();$('#title').textContent=filter||families[family]?.name||(favorite?'Yêu thích':query?'Kết quả tìm kiếm':'Tất cả sản phẩm');
 $('#total').textContent=fmt(visible.length)+' mẫu';
 $('#banner').hidden=!!(query||family>=0||favorite);
 area.className=view;
 for(const x of ['grid','list'])$('#'+x).setAttribute('aria-pressed',String(view===x));
 more.unobserve($('#next'));dropImages(area);area.textContent='';offset=0;
 statusBox.hidden=!!visible.length;
 if(!visible.length)statusBox.innerHTML='<h3>'+(favorite&&!liked.size?'Chưa có mẫu yêu thích':'Không tìm thấy mẫu phù hợp')+'</h3><p>'+(favorite&&!liked.size?'Nhấn vào trái tim trên ảnh để lưu mẫu anh chị thích.':'Thử đổi từ khóa hoặc chọn danh mục khác.')+'</p><button class="dark" data-do="reset">Xem tất cả</button>';
 addMore();
 if(top)scrollTo({top:0,behavior:'instant'})
}
function setFilter(c,i=c?families.findIndex(g=>g.cats.includes(c)):-1){
 if(pop.open&&pop.classList.contains('categoryDrawer')){
  favorite=false;query='';$('#search').value=''
 }
 filter=c;family=i;
 closePopup();refresh(true);revealGroup();
 if(i<0&&!query&&!favorite)browse()
}
function clear(){filter='';family=-1;favorite=false;query='';$('#search').value='';refresh(true)}
function browse(){$('#store').scrollIntoView({block:'start',behavior:'smooth'})}
function showDialog(cls,label,html){
 if(pop.contains(message)){message.hidden=true;document.body.appendChild(message)}
 dropImages(pop);pop.className=cls;pop.setAttribute('aria-label',label);pop.innerHTML=html;
 if(!pop.open)pop.showModal();pop.scrollTop=0;hydrate(pop)
}
function closePopup(){
 if(pop.open)pop.close();
 if(location.hash.startsWith('#mau/'))history.replaceState(null,'',location.pathname+location.search);
 current=null
}
function syncHash(){
 const oldId=location.hash.replace(/^#mau\//,'');
 const p=byId.get(currentId(oldId));
 if(p&&oldId!==p.id)history.replaceState(null,'','#mau/'+p.id);
 if(p)detail(p,false);
 else if(pop.open&&current)closePopup()
}
function detail(p,route=true){
 current=p;photo=0;
 if(route){const hash='#mau/'+p.id;if(location.hash.startsWith('#mau/'))history.replaceState(null,'',hash);else history.pushState(null,'',hash)}
 const g=byRow.get(p.id);
 const variants=g.length>1?'<div class="versions"><h3>Chọn phiên bản</h3>'+g.map((x,i)=>'<button class="outline" data-variant="'+x.id+'" aria-pressed="'+(x===p)+'">'+(i+1)+'. '+esc(x.name)+(x.price?' · '+fmt(x.price)+' ₫':'')+'</button>').join('')+'</div>':'';
 const gallery='<div class="gallery"><div id="large">'+picture(p.photos[0],p.name,'full')+'</div>'+(p.photos.length>1?'<div class="minis">'+p.photos.map((r,i)=>'<button aria-label="Ảnh '+(i+1)+'" data-pic="'+i+'" aria-pressed="'+(!i)+'">'+picture(r)+'</button>').join('')+'</div>':'')+'</div>';
 showDialog('detail',p.name,closeBtn+'<div class="detailbody">'+gallery+'<section class="info"><span class="tag">'+esc(p.category)+'</span><h2>'+esc(p.name)+'</h2>'+(p.code&&!p.name.includes(p.code)?'<p>Mã sản phẩm <b>'+esc(p.code)+'</b></p>':'')+valueLabel(p.price)+variants+(p.spec?'<h3>Thông số sản phẩm</h3><p class="spec">'+esc(p.spec)+'</p>':'')+(p.reference?'<p>Ảnh tham khảo. Vui lòng xác nhận lại mã khi chọn mẫu.</p>':'')+
 '<div class="productTools" data-id="'+p.id+'"><button class="dark" data-do="add">'+ico(chosen[p.id]?'check':'bag')+(chosen[p.id]?'Đã chọn · Bỏ chọn':'Chọn mẫu')+'</button>'+heart(p)+'<button class="outline" aria-label="Sao chép liên kết" data-do="link">'+ico('share')+'</button></div></section></div><div class="step"><button data-step="-1">'+ico('left')+'Mẫu trước</button><button data-step="1">Mẫu tiếp'+ico('right')+'</button></div>');
}
function showPhoto(i){photo=i;const large=$('#large');dropImages(large);large.innerHTML=picture(current.photos[i],current.name,'full');hydrate(large);pop.querySelectorAll('[data-pic]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pic===i)))}
function step(n){if(!current)return;const list=visible.some(p=>byRow.get(p.id)===byRow.get(current.id))?visible:groups.map(g=>g[0]);const i=list.findIndex(p=>byRow.get(p.id)===byRow.get(current.id));if(list.length)detail(list[(i+n+list.length)%list.length])}
function changeCard(id,kind){
 const p=byId.get(id);
 if(kind==='add'){
  if(chosen[id])delete chosen[id];else chosen[id]=1;
  put('chosen',chosen);notify(chosen[id]?'Đã thêm vào danh sách':'Đã bỏ chọn mẫu')
 }else{
  if(liked.has(id))liked.delete(id);else liked.add(id);put('liked',[...liked])
 }
 buttons();
 if(favorite&&kind==='heart')refresh();
 else{const target=area.querySelector('[data-id="'+id+'"]');if(target){dropImages(target);target.outerHTML=card(p);hydrate(area)}}
 if(current&&current.id===id){
  const a=pop.querySelector('[data-do=add]');a.innerHTML=ico(chosen[id]?'check':'bag')+(chosen[id]?'Đã chọn · Bỏ chọn':'Chọn mẫu');
  pop.querySelector('.heart').outerHTML=heart(p)
 }
}
function notify(msg){(pop.open?pop:document.body).appendChild(message);toast(msg)}
function bag(){
 const list=Object.keys(chosen).map(k=>byId.get(k));
 const qty=list.reduce((v,p)=>v+chosen[p.id],0);
 const rows=list.map(p=>'<div class="row" data-id="'+p.id+'"><button class="tile" data-do="open">'+picture(p.photos[0],p.name)+'</button><section><strong>'+esc(p.name)+'</strong>'+valueLabel(p.price)+'<div class="quantity"><button data-qty="-1" aria-label="Giảm số lượng" '+(chosen[p.id]<=1?'disabled':'')+'>'+ico('minus')+'</button><span>'+chosen[p.id]+'</span><button data-qty="1" aria-label="Tăng số lượng">'+ico('plus')+'</button></div></section><button aria-label="Bỏ mẫu" data-qty="0">'+ico('trash')+'</button></div>').join('');
 showDialog('drawer','Danh sách đã chọn',closeBtn+'<div class="drawerTitle"><h2>Mẫu đã chọn</h2><p>'+list.length+' mẫu · '+qty+' sản phẩm</p></div>'+(list.length?'<div class="rows">'+rows+'</div><div class="bottom">'+(list.every(p=>p.price>0)?'<p>Tạm tính <b>'+fmt(list.reduce((sum,p)=>sum+chosen[p.id]*p.price,0))+' ₫</b></p>':'')+'<label><input type="checkbox" id="links" checked> Kèm liên kết từng mẫu</label><button class="dark" data-do="copy">'+ico('copy')+'Sao chép danh sách</button><small>Dán danh sách vào tin nhắn để hỏi báo giá.</small></div>':'<div class="empty">'+ico('bag')+'<p>Nhấn dấu + trên sản phẩm để thêm vào danh sách.</p><button data-do="close" class="dark">Tiếp tục xem</button></div>'));
}
function textList(links){
 return 'Tôi muốn hỏi báo giá các mẫu sau của Lam Anh\n\n'+Object.entries(chosen).map(([id,n],i)=>{
  const p=byId.get(id),g=byRow.get(id);return (i+1)+'. '+p.name+(p.code&&!p.name.includes(p.code)?' ['+p.code+']':'')+(g.length>1?' (Phiên bản '+(g.indexOf(p)+1)+')':'')+' × '+n+(links?'\n'+sourceLink(p):'')
 }).join('\n\n')
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);notify('Đã sao chép')}
 catch{if(!$('#manual')){const t=document.createElement('textarea');t.id='manual';t.rows=5;pop.append(t)}$('#manual').value=value;$('#manual').select();notify('Chọn Sao chép trong ô văn bản')}
}
const message=$('#toast');
pop.addEventListener('close',()=>{document.body.appendChild(message);message.hidden=true});

pop.oncancel=e=>{e.preventDefault();closePopup()};
pop.onclick=e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePopup()}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,id=b.closest('[data-id]')?.dataset.id;
 if(d.section!=null)return setFilter('',Number(d.section));
 if(d.cat!=null)return setFilter(d.cat);
 if(d.variant)return detail(byId.get(d.variant));
 if(d.pic!=null)return showPhoto(+d.pic);
 if(d.step)return step(+d.step);
 if(d.qty!=null){
  const y=pop.querySelector('.rows').scrollTop;
  if(+d.qty===0)delete chosen[id];else chosen[id]=Math.max(1,Math.min(999,chosen[id]+Number(d.qty)));
  put('chosen',chosen);buttons();bag();if(pop.querySelector('.rows'))pop.querySelector('.rows').scrollTop=y;
  const btn=area.querySelector('[data-id="'+id+'"] .add');if(btn&&!chosen[id]){btn.innerHTML=ico('plus');btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','Chọn mẫu')}return
 }
 switch(d.do){
 case 'open':return detail(byId.get(id));
 case 'close':return closePopup();
 case 'reset':return clear();
 case 'link':return copy(sourceLink(current));
 case 'heart':case 'add':return changeCard(id,d.do);
 case 'copy':return copy(textList($('#links').checked))
 }
});
let x=0,y=0;
pop.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
pop.addEventListener('touchend',e=>{if(!current||!e.target.closest('#large'))return;const d=x-e.changedTouches[0].clientX;if(Math.abs(d)>55&&Math.abs(d)>Math.abs(y-e.changedTouches[0].clientY)*1.5)step(Math.sign(d))},{passive:true});
document.addEventListener('keydown',e=>{if(pop.open&&current&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)});
window.addEventListener('popstate',syncHash);
$('#like').onclick=()=>{const next=!favorite;filter='';family=-1;favorite=next;query='';$('#search').value='';refresh(true)};
$('#filters').onclick=()=>{
 const hint=(query||favorite)?'<p>Chọn danh mục để xem tất cả mẫu trong mục đó.</p>':'';
 showDialog('drawer categoryDrawer','Danh mục',closeBtn+'<div class="drawerTitle"><h2>Danh mục</h2>'+hint+'</div><nav class="rows" aria-label="Danh mục sản phẩm">'+categoryList(true)+'</nav>');
 const active=pop.querySelector('.activeGroup');
 if(active)active.scrollIntoView({block:'nearest'})
};
$('#bag').onclick=bag;$('#explore').onclick=browse;$('#toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
$('#order').onchange=()=>{refresh();browse()};
for(const id of ['list','grid'])$('#'+id).onclick=()=>{view=id;put('view',view);area.className=view;for(const k of ['grid','list'])$('#'+k).setAttribute('aria-pressed',String(view===k))};
$('#search').oninput=e=>{
 query=fold(e.target.value);
 refresh(true);revealGroup()
};
start().catch(e=>{statusBox.hidden=false;statusBox.innerHTML='<p>Chưa tải được danh mục. Vui lòng kiểm tra kết nối.</p><a href="./">Tải lại</a>'});

