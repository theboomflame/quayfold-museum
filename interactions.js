'use strict';

const minutes = time => {
 const parts = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(time);
 if(!parts) throw new RangeError('Enter a valid time.');
 return Number(parts[1])*60 + Number(parts[2]);
};

function makePlan(data, options) {
 const event = data.find(item => item.id === options.id);
 const {adults,young,slot} = options;
 if(!event) throw new RangeError('Choose an event from the sample programme.');
 if(!Number.isSafeInteger(adults)||!Number.isSafeInteger(young)||adults<1||young<0||adults+young>8)
  throw new RangeError('Use whole numbers and a party of at most eight, including at least one adult.');
 const times = [{start:event.start,end:event.end,description:event.title,where:event.where}];
 if(slot!=='none') {
  const gallery = {'10:30':'11:15','13:30':'14:15','15:30':'16:15'};
  if(!Object.hasOwn(gallery,slot))throw new RangeError('Choose a collection time from the list.');
  const end=gallery[slot];
  if(minutes(slot)<minutes(event.end)&&minutes(event.start)<minutes(end))throw new RangeError(
   `The collection slot ${slot}–${end} overlaps ${event.title} (${event.start}–${event.end}). Choose another slot or leave it out.`);
  times.push({start:slot,end,description:'Collection viewing',where:'Permanent gallery'});
 }
 times.sort((a,b)=>minutes(a.start)-minutes(b.start));
 return {event,adults,young,times};
}

function planText(plan) {
 return [
  'QUAYFOLD / SAMPLE VISIT PLAN',
  'Fictional museum programme. This worksheet is not a ticket or reservation.',
  '',
  `${plan.event.day} ${plan.event.date.slice(0,4)} · ${plan.adults} adult(s), ${plan.young} under 16`,
  ...plan.times.map(item=>`${item.start}–${item.end}  ${item.description} · ${item.where}`),
  '', 'All information was kept in this browser. Nothing was booked, submitted or paid for.',''
 ].join('\n');
}

function matching(items,type,date) {
 return items.filter(item=>(type==='all'||item.type===type)&&(date==='all'||item.date===date));
}

if(typeof module!=='undefined'&&module.exports)module.exports={minutes,makePlan,planText,matching};

if(typeof document!=='undefined') {
 document.documentElement.classList.add('js');
 const menu=document.querySelector('[data-menu]'), nav=document.querySelector('#site-nav');
 if(menu&&nav) {
  const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';nav.classList.toggle('open',open);};
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}
  });
 }
 const source=document.querySelector('#programme-data');
 const programmes=source?JSON.parse(source.textContent):[];
 const controls=[...document.querySelectorAll('[data-type-filter]')];
 const date=document.querySelector('[data-date-filter]');
 if(controls.length&&date){
  const cards=[...document.querySelectorAll('[data-event-card]')], status=document.querySelector('[data-count]'), empty=document.querySelector('[data-empty]');
  let type='all';
  const render=()=>{
   const ids=new Set(matching(programmes,type,date.value).map(item=>item.id));
   cards.forEach(card=>{card.hidden=!ids.has(card.dataset.eventCard);});
   status.textContent=`${ids.size} ${ids.size===1?'event':'events'} shown`;
   empty.hidden=ids.size!==0;
  };
  controls.forEach(button=>button.addEventListener('click',()=>{
   type=button.dataset.typeFilter;
   controls.forEach(control=>control.setAttribute('aria-pressed',String(button===control)));
   render();
  }));
  date.addEventListener('change',render);
  render();
 }
 const form=document.querySelector('[data-plan-form]');
 if(form) {
  const output=document.querySelector('[data-plan-output]'), issue=form.querySelector('[data-plan-error]'), title=output.querySelector('h2'), file=output.querySelector('[data-download]'), notes=output.querySelector('[data-plan-notes]'), timeline=output.querySelector('ol');
  const deep=new URLSearchParams(location.search).get('event');
  if(programmes.some(item=>item.id===deep))form.elements.event.value=deep;
  let plan=null;
  const reset=()=>{plan=null;issue.textContent='';timeline.replaceChildren();notes.textContent='Choose an event and an optional collection slot. This page checks whether the times overlap.';file.hidden=true;};
  form.addEventListener('input',reset);
  form.addEventListener('submit',event=>{
   event.preventDefault();
   reset();
   const data=new FormData(form);
   try {
    plan=makePlan(programmes,{id:data.get('event'),slot:data.get('gallery'),adults:Number(data.get('adults')),young:Number(data.get('young'))});
   } catch(e) {
    issue.textContent=e.message;
    return;
   }
   notes.textContent=`${plan.event.day} · ${plan.adults} ${plan.adults===1?'adult':'adults'}, ${plan.young} under 16`;
   timeline.replaceChildren(...plan.times.map(item=>{
    const row=document.createElement('li'),label=document.createElement('span');
    label.className='timeline-key';label.textContent=`${item.start}–${item.end} `;
    row.append(label,document.createTextNode(`${item.description} · ${item.where}`));
    return row;
   }));
   file.hidden=false;
   title.focus();
  });
  file.addEventListener('click',()=>{
   if(!plan)return;
   const url=URL.createObjectURL(new Blob([planText(plan)],{type:'text/plain;charset=utf-8'}));
   const a=document.createElement('a');
   a.href=url;a.download='quayfold-sample-visit.txt';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
 }
}
