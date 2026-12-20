const grades={10:['الأول الثانوي','السنة الأولى المشتركة','1-1'],11:['الثاني الثانوي','المسار العام','2-1'],12:['الثالث الثانوي','المسار العام','3-1']};
const bankPattern=/^sareview(10|11|12)-c([1-4])-(practice|scored)$/;
const kindName={mcq:'اختر الإجابة',tf:'صواب أم خطأ',fill:'أكمل',written:'مسألة مقالية'};
const bookByGrade={10:'رياضيات 1-1',11:'رياضيات 2-1',12:'رياضيات 3-1'};
const western=/[٠-٩۰-۹]/u;
export function createSecondaryReview({root,el,E,B,A,P,hub,frame,load,board}){
 const loaded=new Map();
 const grade=(g)=>hub({track:'grades',stage:'secondary',term:1,grade:g});
 const home=(g)=>hub({track:'secondary-review',grade:g});
 const quiz=(g,c,kind)=>hub({track:'quiz',bank:`sareview${g}-c${c}-${kind}`});
 let style;
 function ready(){
  root.classList.add('secondary-review');
  if(!style)style=new Promise((resolve,reject)=>document.head.append(el('link',{rel:'stylesheet',href:'secondary-review.css?v=1',onload:resolve,onerror:reject})));
  return Promise.all([board.ready(),style]);
 }
 function validate(data){
  const txt=v=>typeof v==='string'&&v.trim()&&!western.test(v);
  if(!Array.isArray(data)||data.length!==4)throw Error('review chapter coverage');
  for(const c of data){
   const ids=new Set();
   if(!txt(c.title)||!Array.isArray(c.models)||c.models.length!==4)throw Error('review forms');
   c.models.forEach((m,i)=>{
    if(!txt(m.id)||ids.has(m.id)||!txt(m.title)||m.practice!==(i<2)||!Array.isArray(m.items)||m.items.length!==30)throw Error('review form data');
    ids.add(m.id); const mix=new Set();
    for(const item of m.items){
     const {kind,stem,options,key,answer,explanation,page,anchor,skill}=item;
     if(!Object.hasOwn(kindName,kind)||!txt(stem)||!txt(answer)||!txt(explanation)||!Number.isInteger(page)||page<1||!txt(anchor)||!txt(skill))throw Error('review item data');
     mix.add(kind);
     if(kind==='mcq'||kind==='tf'){
      if(!Array.isArray(options)||(kind==='tf'?options.length!==2:![2,3,4].includes(options.length))||!options.every(txt)||new Set(options).size!==options.length||!Number.isInteger(key)||options[key]!==answer)throw Error('review option');
     }else if(options!=null||!txt(key))throw Error('review answer');
    }
    if(mix.size!==4)throw Error('review item mix');
   });
  }
  return data;
 }
 const dataFor=g=>{
  if(!Object.hasOwn(grades,g))throw Error('review grade');
  if(!loaded.has(g))loaded.set(g,load('sa-secondary-review-'+g).then(validate));
  return loaded.get(g);
 };
 const radicals=/[\uE000-\uE03F]/gu;
 const fracUnit=String.raw`[−-]?(?:\((?:[^()]|\([^()]*\))*\)|[\uE000-\uE03F]|(?:sin|cos|tan|cot|sec|csc)(?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?\s*θ|[0-9]+(?:\.[0-9]+)?|[A-Za-zθ])(?:[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)?`;
 const fractions=()=>new RegExp(`(${fracUnit})\\s*/\\s*(${fracUnit})(?![0-9A-Za-zθ⁰¹²³⁴⁵⁶⁷⁸⁹])`,'gu');
 const simpleSigned=/^[−-]\d+(?:\.\d+)?(?:\/\d+)?$/u;
 const isolates=/(?:\u2066([^\u2069]*)\u2069|\([−-]?\d+(?:\.\d+)?\s*[،,]\s*[−-]?\d+(?:\.\d+)?\))/gu;
 function equationBody(src){
  // Temporarily treat each entire radical as one atom; this keeps any inner division inside its bar.
  const nodes=[];let text='';
  for(let i=0;i<src.length;){
   if(src[i]!=='√'||nodes.length>=64){text+=src[i++];continue;}
   let stop=i+1,inside='';
   if(src[stop]==='('){
    let depth=1;stop++;
    while(stop<src.length&&depth){if(src[stop]==='(')depth++;if(src[stop]===')')depth--;stop++;}
    if(!depth)inside=src.slice(i+2,stop-1);
   }else{
    const atom=src.slice(stop).match(/^(?:\d+(?:\.\d+)?|[A-Za-zθ])/u)?.[0];if(atom){inside=atom;stop+=atom.length;}
   }
   if(!inside){text+=src[i++];continue;}
   text+=String.fromCharCode(0xE000+nodes.length);
   nodes.push(['rsqrt',[['sqrtn',equationBody(inside)]]]);i=stop;
  }
  function inline(s){const out=[];let end=0;for(const m of s.matchAll(radicals)){
   if(m.index>end)out.push(s.slice(end,m.index));out.push(nodes[m[0].charCodeAt(0)-0xE000]);end=m.index+1;
  }if(end<s.length)out.push(s.slice(end));return out;}
  const out=[];let end=0;
  for(const m of text.matchAll(fractions())){
   const start=m.index;
   let left=m[1];
   if(start>end)out.push(...inline(text.slice(end,start)));
   // Preserve binary subtraction as an operator, rather than folding its sign into a numerator.
   if(/^[−-]/u.test(left)&&/[\p{L}\d)\]°⁰¹²³⁴⁵⁶⁷⁸⁹]\s*$/u.test(text.slice(0,start))){out.push(left[0]);left=left.slice(1);}
   const clean=x=>x.startsWith('(')&&x.endsWith(')')?x.slice(1,-1):x;
   out.push(['frac',[['top',inline(clean(left))],['bot',inline(clean(m[2]))]]]);end=start+m[0].length;
  }
  if(end<text.length)out.push(...inline(text.slice(end)));
  return out;
 }
 function equation(src){
  if(simpleSigned.test(src))return ['ltr',[src]]; // shared Arabic sign placement
  return ['srformula',equationBody(src),src];
 }
 function markup(text){
  if(typeof text!=='string')return text;
  let end=0;const tokens=[];
  for(const m of text.matchAll(isolates)){
   const content=(m[1]??m[0]).replace(/([0-9])،\s*(?=[−-]?\d)/gu,'$1, ');
   tokens.push(text.slice(end,m.index),equation(content));end=m.index+m[0].length;
  }
  if(!tokens.length)return text;
  tokens.push(text.slice(end));return tokens;
 }
 async function landing(g){
  const info=grades[g];
  if(!info){
   frame('مراجعة الرياضيات للثانوي','اختر الصف أولًا.');
   root.append(E('div','schips',Object.entries(grades).map(([n,a])=>A(a[0],home(n),'sbtn primary'))));return;
  }
  await ready(); const data=await dataFor(g),[label,track,code]=info;
  const teacher='إعداد الأستاذ عصام جاد';
  document.title='مراجعة الرياضيات بالحل · '+label+' · منصة الشهد';
  frame('مراجعة الرياضيات بالحل','',[[label+' · الفصل الأول',grade(g)]]);
  const title=root.querySelector('h1');title.className='r8-title';
  root.append(E('section','r8-hero',E('span','r8-tag',label+' · الفصل الدراسي الأول'),title,
   E('div','r8-credits',E('strong',null,teacher),P('معلم رياضيات ومدرب قدرات وموهبة'),P('الرياضيات '+code+' · '+track)),
   P('تدرّب على أمثلة كل فصل، واكتب خطوات الحل على السبورة، ثم اختبر نفسك.','r8-intro'),
   E('div','r8-hero-links',A('ابدأ مراجعة الفصول','#sr-chapters','r8-primary'))));
  root.append(E('div','r8-stats',...[[4,'فصول'],[240,'سؤالًا تدريبيًا'],[8,'اختبارات تفاعلية']].map(([n,t])=>E('div',null,E('strong',null,String(n)),E('span',null,t)))));
  root.append(E('section','r8-section',E('div','r8-section-head',el('h2',{id:'sr-chapters'},'راجع فصلًا'),P('لكل فصل تدريبان واختباران، بواقع 30 سؤالًا لكل نموذج. في التدريب تحصل على شرح بعد التحقق، وفي الاختبار يظهر الشرح والدرجة بعد التسليم.')),
   E('div','r8-chapter-grid',data.map((c,i)=>el('article',{class:'r8-card r8-chapter'},
    el('span',{'aria-hidden':'true',class:'r8-icon'},['◇','∥','△','∠'][i]),E('div','r8-card-copy',P('الفصل '+(i+1),'r8-eyebrow'),E('h3',null,c.title),P('تدريبان · اختباران')),
    E('div','r8-chapter-actions',A('تدرّب',quiz(g,i+1,'practice'),'r8-card-go'),A('اختبر نفسك',quiz(g,i+1,'scored'),'r8-card-go r8-outline')))))));
  root.append(P('الأسئلة تدريبية غير رسمية، مبنية على كتاب وزارة التعليم، طبعة 1448 هـ.','snote'));
 }
 async function bank(k){
  const m=bankPattern.exec(k);if(!m)throw Error('secondary review bank');
  const [,g,c,kind]=m,chapter=(await dataFor(g))[Number(c)-1],practice=kind==='practice';
  const models=chapter.models.slice(practice?0:2,practice?2:4).map(model=>({id:k+'-'+model.id,title:model.title.includes('الفصل')?model.title:`${model.title} · الفصل ${c}`,
   note:'30 سؤالًا · اختيار من متعدد، وصواب أو خطأ، وأكمل، ومسائل مقالية بسيطة.',
   items:model.items.map(x=>({stem:markup(kindName[x.kind]+': '+x.stem),options:x.options?.map(markup)||null,key:x.key,display:markup(x.answer),points:1,
    label:x.kind==='written'?'اكتب خطواتك على السبورة، وأدخل الناتج النهائي هنا':x.kind==='fill'?'أكمل الإجابة هنا':undefined,
    exp:markup(`${x.explanation} المرجع: ${bookByGrade[g]}، ص ${x.page} · ${x.anchor}.`)}))}));
  return {title:`${practice?'تدريبات':'اختبارات'} الفصل ${c} · ${chapter.title}`,models,practice,numerals:'western'};
 }
 return {landing,bank,ready,top:()=>board.top(),home,grade,isBank:k=>bankPattern.test(k)};
}
