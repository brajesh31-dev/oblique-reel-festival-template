export const FILMS=Object.freeze([
 {id:'red-line',title:'Red Line at Midnight',genre:'Drama',minutes:91,still:'red-line.webp',alt:'Empty amber-lit train seat at night',synopsis:'A delayed train becomes the meeting place of two lives moving in opposite directions. An intimate imaginary portrait of what we leave unsaid.'},
 {id:'grey-coast',title:'The Grey Coast',genre:'Documentary',minutes:78,still:'grey-coast.webp',alt:'A solitary lighthouse in coastal fog',synopsis:'An imagined essay on a remote coast, where the work of tending a lighthouse becomes a meditation on weather and memory.'},
 {id:'thread',title:'A Thread of Red',genre:'Short',minutes:28,still:'thread.webp',alt:'Vermilion textile studio with a spool of thread',synopsis:'A young maker reconstructs a garment from fragments of family stories. A fictional short about craft, devotion and inherited color.'},
 {id:'stair',title:'Stairwell No. 6',genre:'Drama',minutes:84,still:'stair.webp',alt:'Monochrome concrete stairwell with diagonal light',synopsis:'A single building holds several parallel lives. An imaginary film about missed connections and shared architecture.'},
 {id:'orchard',title:'The Orchard Hour',genre:'Documentary',minutes:62,still:'orchard.webp',alt:'Bicycle leaning against a tree in a green orchard',synopsis:'A fictional observational portrait of an orchard and the people who return each season, filmed in the long light of afternoon.'},
 {id:'diner',title:'Last Booth',genre:'Short',minutes:35,still:'diner.webp',alt:'A quiet roadside diner at violet dusk',synopsis:'A diner at closing time plays host to a brief encounter that changes the course of an evening. An original fictional programme entry.'}
]);
export const SCREENINGS=Object.freeze([
 ['r1','red-line','2027-05-14T17:00:00Z','Auditorium'],
 ['g1','grey-coast','2027-05-14T18:00:00Z','Studio'],
 ['t1','thread','2027-05-14T19:00:00Z','Auditorium'],
 ['s1','stair','2027-05-15T14:00:00Z','Auditorium'],
 ['o1','orchard','2027-05-15T14:30:00Z','Studio'],
 ['d1','diner','2027-05-15T16:00:00Z','Auditorium'],
 ['g2','grey-coast','2027-05-16T12:00:00Z','Studio'],
 ['r2','red-line','2027-05-16T13:30:00Z','Auditorium'],
 ['t2','thread','2027-05-16T15:30:00Z','Studio']
].map(([id,film,start,venue])=>Object.freeze({id,film,start,venue})));
export function details(screening){
 const s=typeof screening==='string'?SCREENINGS.find(x=>x.id===screening):screening;
 if(!s)throw new Error('Screening not found.');
 const film=FILMS.find(x=>x.id===s.film);
 return {...s,...film,id:s.id,filmId:film.id,end:new Date(Date.parse(s.start)+film.minutes*60000).toISOString()};
}
export function filter({day='all',venue='all',genre='all',query=''}={}){
 const q=query.trim().toLowerCase();return SCREENINGS.map(details).filter(s=>(day==='all'||s.start.slice(0,10)===day)&&(venue==='all'||s.venue===venue)&&(genre==='all'||s.genre===genre)&&(!q||(s.title+' '+s.synopsis).toLowerCase().includes(q))).sort((a,b)=>a.start.localeCompare(b.start));
}
export function plan(ids){return [...new Set(ids)].filter(id=>SCREENINGS.some(s=>s.id===id)).map(details).sort((a,b)=>a.start.localeCompare(b.start));}
export function add(ids,id){
 const next=details(id);
 if(ids.includes(id))return [...ids];
 for(const existing of plan(ids))if(Date.parse(next.start)<Date.parse(existing.end)&&Date.parse(existing.start)<Date.parse(next.end))throw new Error('Time overlap with '+existing.title+'. Remove it before adding this screening.');
 return [...ids,id];
}
export function remove(ids,id){return ids.filter(x=>x!==id);}
export function restore(value){
 let current=[];if(!Array.isArray(value))return current;
 for(const id of value){if(typeof id!=='string'||!SCREENINGS.some(s=>s.id===id))continue;try{current=add(current,id);}catch{}}
 return current;
}
const esc=value=>String(value).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const stamp=value=>new Date(value).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
function fold(line){
 let out='',part='';const enc=new TextEncoder();for(const ch of line){if(enc.encode(part+ch).length>75){out+=part+'\r\n';part=' '+ch;}else part+=ch;}return out+part;
}
export function calendar(ids,created=new Date()){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Oblique Reel//Fictional Festival Template//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const s of plan(ids))lines.push('BEGIN:VEVENT','UID:'+s.id+'-2027@oblique-reel.invalid','DTSTAMP:'+stamp(created),'DTSTART:'+stamp(s.start),'DTEND:'+stamp(s.end),'SUMMARY:'+esc(s.title+' (fictional screening)'),'LOCATION:'+esc(s.venue+' (fictional venue)'),'DESCRIPTION:'+esc('Personal viewing plan only; not a reservation or ticket. Fictional sample event.'),'END:VEVENT');
 lines.push('END:VCALENDAR');return lines.map(fold).join('\r\n')+'\r\n';
}
