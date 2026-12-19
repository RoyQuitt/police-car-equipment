const GROUPS = [
  {t:'כלי נהג', items:['ערכת עזרה ראשונה (סגורה)','מטף כיבוי לרכב מלא','מגבה לרכב + ידית + מפתח גלגלים','משולש אזהרה']},
  {t:'ציוד ממותקן בניידת', items:['טאבלט + עמדת עגינה + עריסה למצלמת גוף','מכשיר קשר נייח + מיקרופון תקין','כריזה: צופר + מיקרופון','גשר תאורה מהבהבים תקינים','כנה / כבל נעילת נשק ארוך + כיסוי']},
  {t:'ציוד כללי ניידת סיור', items:['אופק 1 – ארגז בד קטן','אופק 2 – ארגז פלסטיק גדול','נצנצים X6','טרפזים X8','דוקרנים + שרוך X2','קולן (מגפון)','תמרור משולש תלת צידי (למחסום) X2','ערכת מיגון חומס ל-2 שוטרים','נשק ארוך ומחסניות','תיק שטח','יריעה לכיסוי גופות X3']},
  {t:'ציוד ניידת מתכלה', items:['סרט סימון זירת עבירה X2','מגנור','נירות כימיים (סטיקלייט) X10','ערכת חיטוי לטייזר X2','נשמיות X2']},
  {t:'ציוד חורף', items:['ערדליים + חלפ"ס אישי']},
  {t:'ציוד פיזור', items:['תיק ציוד שכולל – קסדה, אלה, אפוד מגן']}
];
const KEY='carform.draft', HKEY='carform.history';
const $=s=>document.querySelector(s);
const blank=()=>({car:'',unit:'',crew:'',callcode:'',comments:'',items:{},notes:{},marks:{left:[],right:[]},created:new Date().toISOString()});
let form=JSON.parse(localStorage.getItem(KEY)||'null')||blank();

const fmt=iso=>new Date(iso).toLocaleString('he-IL',{dateStyle:'short',timeStyle:'short'});
const persist=()=>localStorage.setItem(KEY,JSON.stringify(form));
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2000)};

function render(){
  $('#datetime').value=fmt(form.created);
  for(const k of ['car','unit','crew','callcode','comments'])$('#'+k).value=form[k];
  const root=$('#groups');root.innerHTML='';
  GROUPS.forEach((g,gi)=>{
    const d=document.createElement('div');d.className='group';
    d.innerHTML=`<h2>${g.t}<small class="cnt"></small></h2>`;
    g.items.forEach((name,ii)=>{
      const id=gi+'-'+ii,st=form.items[id]||'';
      const el=document.createElement('div');el.className='item'+(st==='bad'?' missing':'');
      el.innerHTML=`<div class="row"><span class="name"></span><span class="toggle">
        <button class="ok${st==='ok'?' on':''}" aria-label="תקין">✓</button>
        <button class="bad${st==='bad'?' on':''}" aria-label="חסר">✗</button></span></div>`;
      el.querySelector('.name').textContent=name;
      const note=document.createElement('input');note.className='note';note.placeholder='הערה';note.value=form.notes[id]||'';
      if(st==='bad'||note.value)el.append(note);
      note.oninput=()=>{form.notes[id]=note.value;persist()};
      const set=v=>{form.items[id]=form.items[id]===v?'':v;persist();render()};
      el.querySelector('.ok').onclick=()=>set('ok');
      el.querySelector('.bad').onclick=()=>set('bad');
      d.append(el);
    });
    const total=g.items.length,done=g.items.filter((_,i)=>form.items[gi+'-'+i]).length;
    d.querySelector('.cnt').textContent=`${done}/${total}`;
    root.append(d);
  });
  drawCars();
}

// simple car outlines (side view); left faces left, right faces right
function carSvg(side){
  const flip=side==='right'?'':' transform="translate(300,0) scale(-1,1)"';
  return `<g${flip} fill="none" stroke="#222" stroke-width="3" stroke-linejoin="round">
    <path d="M20 100 V80 Q20 70 35 68 L70 62 L100 32 Q104 28 112 28 H190 Q198 28 204 34 L232 62 L270 68 Q282 70 282 82 V100 Z"/>
    <path d="M108 36 H150 V62 H88 Z M158 36 H192 L216 62 H158 Z"/>
    <path d="M150 36 V100"/>
    <circle cx="80" cy="104" r="18" fill="#fff"/><circle cx="224" cy="104" r="18" fill="#fff"/>
  </g>`;
}
function drawCars(){
  for(const side of ['left','right']){
    const svg=$('#car'+(side==='left'?'Left':'Right'));
    svg.innerHTML=carSvg(side)+form.marks[side].map(m=>`<circle cx="${m.x}" cy="${m.y}" r="9" fill="#b91c1ccc" stroke="#fff" stroke-width="2"/>`).join('');
    svg.onclick=e=>{
      const r=svg.getBoundingClientRect(),x=Math.round((e.clientX-r.left)/r.width*300),y=Math.round((e.clientY-r.top)/r.height*140);
      const arr=form.marks[side],i=arr.findIndex(m=>Math.hypot(m.x-x,m.y-y)<12);
      i>=0?arr.splice(i,1):arr.push({x,y});persist();drawCars();
    };
  }
}

for(const k of ['car','unit','crew','callcode','comments'])$('#'+k).oninput=e=>{form[k]=e.target.value;persist()};

function summary(f){
  const L=[`סיור גלילות – בדיקת ציוד ניידת`,`תאריך: ${fmt(f.created)}`,`ניידת: ${f.car}  יח"ס: ${f.unit}`,`ראש צוות + שותף: ${f.crew}`,`קוד קריאה: ${f.callcode}`,''];
  const missing=[];
  GROUPS.forEach((g,gi)=>{L.push(`■ ${g.t}`);g.items.forEach((n,ii)=>{
    const id=gi+'-'+ii,s=f.items[id],mark=s==='ok'?'✓':s==='bad'?'✗ חסר':'—',note=f.notes[id]?` (${f.notes[id]})`:'';
    L.push(`${mark} ${n}${note}`);if(s==='bad')missing.push(n)})});
  L.push('',missing.length?`חוסרים: ${missing.join(', ')}`:'אין חוסרים מסומנים');
  const m=f.marks.left.length+f.marks.right.length;if(m)L.push(`סימוני נזק ברכב: ${m}`);
  if(f.comments)L.push('','הערות: '+f.comments);
  return L.join('\n');
}

$('#save').onclick=()=>{
  const unchecked=GROUPS.reduce((n,g,gi)=>n+g.items.filter((_,i)=>!form.items[gi+'-'+i]).length,0);
  if(unchecked&&!confirm(`${unchecked} פריטים לא סומנו. לשמור בכל זאת?`))return;
  const h=JSON.parse(localStorage.getItem(HKEY)||'[]');h.unshift(form);
  localStorage.setItem(HKEY,JSON.stringify(h.slice(0,100)));
  toast('הטופס נשמר');renderHistory();
};
$('#share').onclick=async()=>{
  const text=summary(form);
  try{ if(navigator.share) await navigator.share({text}); else {await navigator.clipboard.writeText(text);toast('הועתק ללוח')} }catch(e){}
};
$('#print').onclick=()=>window.print();
$('#reset').onclick=()=>{if(confirm('להתחיל טופס חדש? הטופס הנוכחי שלא נשמר יימחק.')){form=blank();persist();render()}};

function renderHistory(){
  const h=JSON.parse(localStorage.getItem(HKEY)||'[]'),ul=$('#history');ul.innerHTML='';
  if(!h.length){ul.innerHTML='<li>אין טפסים שמורים</li>';return}
  h.forEach((f,i)=>{
    const li=document.createElement('li');
    const bad=Object.values(f.items).filter(v=>v==='bad').length;
    li.innerHTML=`<span>${fmt(f.created)} · ניידת ${f.car||'?'}${bad?` · <b style="color:#b91c1c">${bad} חוסרים</b>`:''}</span><span></span>`;
    const v=document.createElement('button');v.textContent='שתף';v.onclick=()=>{const t=summary(f);navigator.share?navigator.share({text:t}).catch(()=>{}):navigator.clipboard.writeText(t).then(()=>toast('הועתק'))};
    const d=document.createElement('button');d.textContent='מחק';d.onclick=()=>{if(confirm('למחוק?')){h.splice(i,1);localStorage.setItem(HKEY,JSON.stringify(h));renderHistory()}};
    const im=document.createElement('button');im.textContent='תמונה';im.onclick=()=>shareImage(f);
    li.lastChild.append(im,v,d);ul.append(li);
  });
}

async function imageBlob(f){return new Promise(r=>renderFormImage(f,GROUPS,carSvg,fmt).then(c=>c.toBlob(r,'image/png')))}
const imgName=f=>`ציוד-ניידת-${f.car||'x'}-${f.created.slice(0,10)}.png`;
async function shareImage(f){
  const blob=await imageBlob(f),file=new File([blob],imgName(f),{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'בדיקת ציוד ניידת'});return}catch(e){if(e.name==='AbortError')return}}
  downloadBlob(blob,imgName(f));toast('התמונה ירדה למכשיר');
}
function downloadBlob(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('#shareImg').onclick=()=>shareImage(form);
$('#dlImg').onclick=async()=>{downloadBlob(await imageBlob(form),imgName(form));toast('התמונה ירדה למכשיר')};

render();renderHistory();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
