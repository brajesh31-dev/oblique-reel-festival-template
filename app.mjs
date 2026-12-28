import {filter,details,plan,add,remove,restore,calendar} from './model.mjs';
const $=id=>document.getElementById(id);let day='all',ids=[],openId=null,returnFocus=null;try{ids=restore(JSON.parse(localStorage.getItem('oblique-reel-plan-v1')||'[]'));}catch{}
const time=v=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'}).format(new Date(v));
const date=v=>new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(v));
function persist(){try{localStorage.setItem('oblique-reel-plan-v1',JSON.stringify(ids));}catch{}}
function button(text,cls,action){let b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.addEventListener('click',action);return b;}
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function toggle(id,where='programme-status'){
 const focus=document.activeElement?.getAttribute('data-control');try{
  if(ids.includes(id)){ids=remove(ids,id);$(where).textContent='Removed '+details(id).title+' from your plan.';}
  else{ids=add(ids,id);$(where).textContent='Added '+details(id).title+' to your plan.';}
  persist();render();if(openId)renderModal(openId);if(focus){const next=[...document.querySelectorAll('[data-control]')].find(el=>el.dataset.control===focus);if(next)next.focus();else $('plan-count').focus();}
 }catch(e){$(where).textContent=e.message;}
}
function render(){
 const screenings=filter({day,venue:$('venue').value,genre:$('genre').value,query:$('query').value});$('result-count').textContent=screenings.length+' of 9 screenings';$('screenings').replaceChildren();
 for(const s of screenings){
  const card=document.createElement('article');card.className='screening';
  const pic=new Image();pic.src='assets/'+s.still;pic.alt=s.alt;pic.loading='lazy';
  const timing=node('div',date(s.start)+' / '+time(s.start)+' UTC','timing');
  const body=document.createElement('div');body.className='film-copy';body.append(node('span',s.genre+' · '+s.minutes+' MIN · '+s.venue,'film-meta'),node('h3',s.title));
  const more=button('Film details ↗','quiet',()=>{openId=s.id;returnFocus=more.dataset.control;renderModal(s.id);$('film-dialog').showModal();$('close-dialog').focus();});more.dataset.control='detail-'+s.id;body.append(more);
  const t=button(ids.includes(s.id)?'In plan ✓':'Add to plan +','ticket',()=>toggle(s.id));t.dataset.control='toggle-'+s.id;t.setAttribute('aria-pressed',String(ids.includes(s.id)));card.append(pic,timing,body,t);$('screenings').append(card);
 }
 if(!screenings.length)$('screenings').append(node('p','No screenings match. Reset your filters to see the full programme.','empty'));
 const list=plan(ids);$('plan-count').textContent=list.length+' saved';$('plan-count').tabIndex=-1;$('nav-count').textContent=list.length;$('plan-list').replaceChildren();
 if(!list.length)$('plan-list').append(node('p','No screenings saved yet. Add a film from the programme.','empty'));
 for(const s of list){const row=document.createElement('div');row.className='plan-row';row.append(node('p',date(s.start)+' · '+time(s.start)+'–'+time(s.end)+' UTC','timing'),node('strong',s.title));const b=button('Remove','quiet',()=>toggle(s.id,'status'));b.dataset.control='remove-'+s.id;row.append(b);$('plan-list').append(row);}
 $('export').disabled=!list.length;$('clear-plan').disabled=!list.length;
 for(const b of document.querySelectorAll('[data-day]'))b.setAttribute('aria-pressed',String(b.dataset.day===day));
}
function renderModal(id){const s=details(id);$('dialog-image').src='assets/'+s.still;$('dialog-image').alt=s.alt;$('dialog-title').textContent=s.title;$('dialog-meta').textContent=s.genre+' · '+s.minutes+' MIN';$('dialog-synopsis').textContent=s.synopsis;$('dialog-time').textContent=date(s.start)+' · '+time(s.start)+' UTC · '+s.venue;$('dialog-add').textContent=ids.includes(id)?'Remove from plan −':'Add to plan +';}
$('dialog-add').addEventListener('click',()=>toggle(openId,'dialog-status'));$('close-dialog').addEventListener('click',()=>$('film-dialog').close());$('film-dialog').addEventListener('close',()=>{openId=null;$('dialog-status').textContent='';const b=[...document.querySelectorAll('[data-control]')].find(el=>el.dataset.control===returnFocus);if(b)b.focus();});
for(const b of document.querySelectorAll('[data-day]'))b.addEventListener('click',()=>{day=b.dataset.day;render();});for(const name of ['query','venue','genre'])$(name).addEventListener(name==='query'?'input':'change',render);
$('clear-filter').addEventListener('click',()=>{day='all';$('query').value='';$('venue').value='all';$('genre').value='all';render();});$('clear-plan').addEventListener('click',()=>{ids=[];persist();render();$('status').textContent='Your plan is empty.';$('programme-status').textContent='';$('plan-count').focus();});
$('export').addEventListener('click',()=>{if(!ids.length)return;const url=URL.createObjectURL(new Blob([calendar(ids)],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='oblique-reel-personal-plan.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();
