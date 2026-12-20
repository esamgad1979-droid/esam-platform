const teacher='إعداد الأستاذ عصام جاد';
const schools='متوسطة مشكاة الندى · مدارس المشكاة الأهلية';
const supervisor='إشراف أ. محمد رمضان';
const chapters=['الأعداد النسبية','الأعداد الحقيقية ونظرية فيثاغورس','التناسب والتشابه','النسبة المئوية','الهندسة والاستدلال المكاني'];
const bench=/^r8t1-(chapter([1-5])-(practice|scored)|trial([12])|final([12]))$/;
let loads={},style;
export function createGrade8Review({root,ar,el,E,B,A,P,hub,frame,load,classic}){
 const home=()=>hub({track:'grade8-review'});
 const grade=()=>hub({track:'grades',stage:'middle',term:1,grade:8});
 const quiz=(bank)=>hub({track:'quiz',bank});
 function boardReady(){
  if(!style)style=new Promise((resolve,reject)=>document.head.append(el('link',{rel:'stylesheet',href:'grade8-review.css?v=chapter-board-1',onload:resolve,onerror:reject})));
  return style;
 }
 function ready(){root.classList.add('r8');return boardReady();}
 function modeChip(text){return E('span','r8-tag',text);}
 function credit(full){return full?E('div','r8-credits',E('strong',null,teacher),P(schools),P(supervisor)):E('span','r8-lesson-credit',teacher);}
 function sketchboard(english=false){
  const words=(ar,en)=>english?en:ar;
  let ink=[],undoLog=[],live=null,tool='pen';
  const canvas=el('canvas',{'aria-label':words('مساحة كتابة بالقلم أو اللمس','Drawing area for pen or touch'),role:'img'}), ctx=canvas.getContext('2d');
  const status=el('p',{class:'r8-board-hint',role:'status'},words('اكتب بالقلم أو بإصبعك. الكتابة لا تدخل في التصحيح.','Draw with your pen or finger. Your notes are not graded.'));
  const title=el('h2',{id:'r8-board-title'},words('سبورة الحل','Working board'));
  const close=B(words('إغلاق','Close'),()=>dialog.close()), pen=B(words('قلم','Pen'),()=>setTool('pen'),{'aria-pressed':'true'}), eraser=B(words('ممحاة','Eraser'),()=>setTool('erase'),{'aria-pressed':'false'});
  const undo=B(words('تراجع','Undo'),()=>{if(undoLog.length){ink=undoLog.pop();draw();setButtons();status.textContent=words('تم التراجع.','Undone.'); }},{disabled:true});
  const clear=B(words('مسح الكل','Clear'),()=>{if(ink.length){remember();ink=[];draw();setButtons();status.textContent=words('مُسحت السبورة. يمكنك التراجع.','Board cleared. You can undo this.');}},{disabled:true});
  const dialog=el('dialog',{class:'r8-board','aria-labelledby':title.id},E('div','r8-board-head',title,close),status,E('div','r8-board-sheet',canvas),E('div','r8-board-actions',pen,eraser,undo,clear));
  const trigger=B(words('افتح سبورة الحل','Open working board'),()=>{dialog.showModal();resize();close.focus();},{class:'r8-board-open','aria-haspopup':'dialog'});
  function remember(){undoLog.push(ink.slice());if(undoLog.length>80)undoLog.shift();}
  function setButtons(){undo.disabled=!undoLog.length;clear.disabled=!ink.length;}
  function setTool(value){tool=value;pen.setAttribute('aria-pressed',String(value==='pen'));eraser.setAttribute('aria-pressed',String(value==='erase'));}
  function resize(){if(!dialog.open)return;const r=canvas.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);draw();}
  function draw(){const {width:w,height:h}=canvas;if(!w||!h)return;ctx.clearRect(0,0,w,h);const d=Math.min(3,devicePixelRatio||1);for(const stroke of [...ink,...(live?[live]:[])]){
    ctx.globalCompositeOperation=stroke.tool==='erase'?'destination-out':'source-over';ctx.strokeStyle='#183b2b';ctx.fillStyle='#183b2b';ctx.lineWidth=(stroke.tool==='erase'?23:3)*d;ctx.lineJoin=ctx.lineCap='round';const [x,y]=stroke.points[0];ctx.beginPath();ctx.moveTo(x*w,y*h);for(const [a,b] of stroke.points.slice(1))ctx.lineTo(a*w,b*h);if(stroke.points.length===1){ctx.arc(x*w,y*h,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();}else ctx.stroke();
  }ctx.globalCompositeOperation='source-over';}
  function pt(e){const r=canvas.getBoundingClientRect(),clamp=x=>Math.max(0,Math.min(1,x));return[clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];}
  canvas.addEventListener('pointerdown',e=>{if(live||e.button!==0)return;canvas.setPointerCapture(e.pointerId);live={tool,id:e.pointerId,points:[pt(e)]};draw();});
  canvas.addEventListener('pointermove',e=>{if(live?.id!==e.pointerId)return;live.points.push(pt(e));draw();});
  function end(e){if(live?.id!==e.pointerId)return;remember();ink.push(live);live=null;draw();setButtons();}
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  dialog.addEventListener('close',()=>{if(trigger.isConnected)trigger.focus({preventScroll:true});});
  // Observe only the current board, and detach the observer when the dialog closes.
  const observer=new ResizeObserver(resize);
  trigger.addEventListener('click',()=>observer.observe(canvas));
  dialog.addEventListener('close',()=>observer.disconnect());
  return el('div',{class:'r8-tool',dir:english?'ltr':null,lang:english?'en':null},trigger,dialog);
 }
 function top(){return E('div','r8-quiz-tools',credit(false),sketchboard());}
 function entry(href,title,meta,cta,icon){return el('article',{class:'r8-card'},el('span',{'aria-hidden':'true',class:'r8-icon'},icon),E('div','r8-card-copy',E('h3',null,title),P(meta)),A(cta,href,'r8-card-go'));}
 function header(id,title,blurb){return E('div','r8-section-head',el('h2',{id},title),P(blurb));}
 async function landing(){
  await ready();document.title='مراجعة الرياضيات بالحل · عصام جاد';
  frame('مراجعة الرياضيات بالحل','',[['الثاني المتوسط · الفصل الأول',grade()]]);
  const title=root.querySelector('h1');title.className='r8-title';title.textContent='مراجعة الرياضيات بالحل';
  const hero=E('section','r8-hero',modeChip('الثاني المتوسط · الفصل الدراسي الأول'),title,credit(true),P('تدرب على كل فصل، واكتب خطوات الحل على السبورة، ثم اختبر نفسك.','r8-intro'),E('div','r8-hero-links',A('ابدأ مراجعة الفصول','#r8-chapters','r8-primary'),A('اذهب إلى الاختبارات','#r8-tests','r8-secondary')));
  root.append(hero,E('div','r8-stats',...[[5,'فصول'],[300,'سؤال تدريبي'],[9,'اختبارات تفاعلية']].map(([n,t])=>E('div',null,E('strong',null,ar(n)),E('span',null,t)))));
  const marks=['±','√','∶','٪','△'];
  root.append(E('section','r8-section',header('r8-chapters','راجع فصلًا','في كل فصل مجموعتان تدريبيتان، مع شرح الإجابة بعد المحاولة. ويمكنك أداء اختبار مستقل للفصل.'),E('div','r8-chapter-grid',chapters.map((title,i)=>el('article',{class:'r8-card r8-chapter'},el('span',{'aria-hidden':'true',class:'r8-icon'},marks[i]),E('div','r8-card-copy',P('الفصل '+ar(i+1),'r8-eyebrow'),E('h3',null,title),P('٦٠ سؤالًا للتدريب · ٣٠ سؤالًا للاختبار')),E('div','r8-chapter-actions',A('تدرّب',quiz(`r8t1-chapter${i+1}-practice`),'r8-card-go'),A('اختبر نفسك',quiz(`r8t1-chapter${i+1}-scored`),'r8-card-go r8-outline')))))));
  root.append(E('section','r8-section',header('r8-tests','اختبر نفسك','نماذج تدريبية غير رسمية. تظهر الدرجة وشرح الحل بعد التسليم.'),E('div','r8-test-grid',...[1,2].map(n=>entry(quiz('r8t1-trial'+n),'اختبار تجريبي '+ar(n),'٣٠ سؤالًا من الفصول الخمسة','ابدأ الاختبار','◇')),...[1,2].map(n=>entry(quiz('r8t1-final'+n),'نموذج شامل '+ar(n),'٣٠ سؤالًا من الفصول الخمسة','ابدأ النموذج','▤')))));
 }
 function source(mode){return loads[mode]??=(load('sa-middle-2-t1-'+mode));}
 async function bank(k){const m=bench.exec(k);if(!m)throw Error('review bank');const practice=m[3]==='practice',d=await source(practice?'practice':'scored');
  let title,models;
  if(m[2]){
    const c=Number(m[2]), name=chapters[c-1];title=(practice?'تدريبات':'اختبار')+' الفصل '+ar(c)+' · '+name;
    const sets=practice?[[0,5],[5,10]]:[[0,5]];
    models=sets.map(([a,b],i)=>classic({id:k+'-'+(i+1),title:practice?name+' · المجموعة '+ar(i+1):'اختبار الفصل '+ar(c)+' · '+name,items:d.models.slice(a,b).flatMap(z=>z.items.filter(q=>q.chapter===c))}));
  }else{
    const trial=Boolean(m[4]),n=Number(m[4]||m[5]);title=(trial?'اختبار تجريبي':'نموذج شامل')+' '+ar(n);
    const selected=d.models[(trial?4:6)+n];models=[classic({...selected,id:k,title})];
  }
  if(models.some(x=>x.items.length!==30))throw Error('unexpected review coverage');
  return{title,practice,models};
 }
 return {landing,bank,ready,top,home,grade,boardReady,board:english=>E('div','r8-board-host',sketchboard(english)),isBank:k=>bench.test(k)};
}
