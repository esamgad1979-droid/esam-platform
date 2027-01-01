
/* phone in desktop mode: force the mobile layout so text is readable */
(function(){try{
  var coarse=(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)||('ontouchstart' in window);
  var sw=Math.min(screen.width||0,screen.height||0);
  if(coarse&&sw>0&&sw<720&&window.innerWidth>720){document.documentElement.classList.add('force-mobile');}
}catch(e){}})();
'use strict';
const root=document.querySelector('#study'),Q=new URLSearchParams(location.search),ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
const el=(tag,attrs,...cs)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs||{})){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v);}for(const c of cs.flat(Infinity)){if(c!=null&&c!==false)n.append(c);}return n;};
// A small nonbreaking gap between Arabic prose prefixes and displayed numerals.
// Apply after rich text is rendered. Leave stored questions, grading and math nodes alone.
const proseNumberMark=/((?<![\p{L}\p{M}\p{N}])(?:و|بـ|لـ|الـ|للـ|على))(?=[0-9٠-٩۰-۹])/gu;
const proseNumberEnd=/(?<![\p{L}\p{M}\p{N}])(?:و|بـ|لـ|الـ|للـ|على)$/u;
const proseNumberStart=/^[0-9٠-٩۰-۹]/u;
const proseMathTree='math,svg,sup,sub,[role="math"],[aria-hidden="true"],.srtlm,.sratom,.sltr,.sq-eg-expression,.stahmath,.stahwide,.sfrac,.school-power,.sqnum,.sq-qud-power,code';
function proseNumberGap(node){
 const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
 for(let t=w.nextNode();t;t=w.nextNode()){
  if(t.parentElement?.closest(proseMathTree))continue;
  t.data=t.data.replace(proseNumberMark,'$1\u202f');
  if(!proseNumberEnd.test(t.data))continue;
  const next=t.nextSibling;
  if(next&&(next.nodeType===Node.TEXT_NODE||next.nodeType===Node.ELEMENT_NODE&&next.matches('bdi.sqnum,bdi.sq-eg-expression,bdi.stahmath,bdi.stahwide,.sq-qud-power'))&&proseNumberStart.test(next.textContent))t.appendData('\u202f');
 }
 return node;
}
// Keep adjacent Arabic prose and punctuation with the math it qualifies in Prep 2 only.
function egPrep2ProseWrap(node){
 node.normalize();
 for(const math of Array.from(node.children).filter(n=>n.matches('.sltr'))){
  if(math.textContent.trim().length>13)continue; // Long equations may need to wrap on a narrow phone.
  const prev=math.previousSibling,next=math.nextSibling;
  const after=next?.nodeType===Node.TEXT_NODE?next.data.match(/^[.،؛؟:](?=\s|$)/u)?.[0]||'':'';
  const prior=prev?.nodeType===Node.TEXT_NODE?prev.data:'';
  const and=prior.match(/(?:^|\s)(و)\s*$/u);
  const last=after==='؟'&&prior.match(/([\p{Script=Arabic}\p{M}]+)\s+$/u);
  const before=and||last;
  if(!before&&!after)continue;
  const group=el('span',{class:'eg-prep2-prose-math',dir:'rtl'});
  math.before(group);
  if(before){
   const token=before[1],offset=before.index+before[0].indexOf(token);
   const prefix=prior.slice(offset);
   prev.deleteData(offset,prior.length-offset);
   group.append(and?token+'\u202f':prefix);
  }
  group.append(math);
  if(after){group.append(after);next.deleteData(0,after.length);}
 }
}
const E=(tag,c,...cs)=>el(tag,c?{class:c}:{},...cs),B=(label,fn,attrs)=>el('button',{type:'button',onclick:fn,...attrs},label),A=(txt,href,klass='sbtn')=>el('a',{href,class:klass},txt),P=(txt,klass)=>proseNumberGap(E('p',klass,txt)),hub=(o)=>'study.html?'+new URLSearchParams(o),main=()=>hub({track:'subjects'});
const gradeLabels=['','الأول الابتدائي','الثاني الابتدائي','الثالث الابتدائي','الرابع الابتدائي','الخامس الابتدائي','السادس الابتدائي','الأول المتوسط','الثاني المتوسط','الثالث المتوسط','الأول الثانوي','الثاني الثانوي','الثالث الثانوي'];
const stages={primary:['المرحلة الابتدائية',[1,2,3,4,5,6]],middle:['المرحلة المتوسطة',[7,8,9]],secondary:['المرحلة الثانوية',[10,11,12]]};
const mu='study-materials/',term='الفصل الدراسي الأول';
const copyUpdatedBanks=new Set(["sa-grade-1","sa-grade-2","sa-grade-8","sa-primary-4-t1-wizari","sa-primary-5-t1-wizari","sa-primary-6-t1-wizari","sa-middle-2-t1-wizari","sa-middle-3-t1-wizari","akher-tasreebat-2026-practice","akher-tasreebat-2026-scored","eg-primary-6-t1-review-book-practice","eg-primary-6-t1-review-book-scored","maw-existing-1","mawhiba-practice-bank","qud-new-sections","qud-quant-original","qud-verbal","sa-grade-10","sa-grade-3","sa-grade-4","sa-grade-5","sa-grade-6","sa-grade-7","sa-grade-9","sa9t1-c01-practice","sa9t1-c01-scored","sa9t1-c02-practice","sa9t1-c02-scored","sa9t1-c03-practice","sa9t1-c03-scored","sa9t1-c04-practice","sa9t1-c04-scored","sa9t1-c05-practice","sa9t1-c05-scored","tahseeli-drills-biology","tahseeli-drills-chemistry","tahseeli-drills-math","tahseeli-drills-physics","tahseeli-instant-biology","tahseeli-instant-chemistry","tahseeli-instant-math","tahseeli-instant-physics","tahseeli-math","tahseeli-mixed"]);
const load=async(n,version='')=>{if(copyUpdatedBanks.has(n))version=(version?version+'-':'')+'platform-copy-dec29';const r=await fetch(mu+n+'.json'+(version?'?v='+encodeURIComponent(version):/^sa7t1-l02-0[456]-(practice|scored)$/.test(n)?'?v=signed-options-1':''));if(!r.ok)throw Error(r.status===404?'material-missing':'material');return r.json();};
function frame(title,desc,parts=[]){try{window.scrollTo({top:0,left:0,behavior:'auto'});}catch(e){try{window.scrollTo(0,0);}catch(_){}}const trail=[['الرئيسية','./'],...parts];const back=parts.length?E('div','sbackwrap',A('‹ رجوع',parts[parts.length-1][1]||'./','sback')):null;root.replaceChildren(...(back?[back]:[]),E('nav','sbread',trail.map(([t,u],i)=>[i?'‹ ':null,A(t,u,'sprint')])),proseNumberGap(E('h1',null,title)),desc&&P(desc,'snote'));}
function row(title,txt,items){root.append(proseNumberGap(E('h2',null,title)),...(txt?[P(txt,'snote')]:[]),E('div','sgrid',items));}
function card(title,desc,action){return E('article','scell',proseNumberGap(E('h3',null,title)),desc&&P(desc),action);}
function exam2027Card(grade){
 const node=el('article',{class:'scell sfeature'});
 node.style.cssText='position:relative;overflow:hidden;padding:1.45rem 1.2rem 1.3rem;border:2px solid #0E6B5E;border-radius:18px;background:linear-gradient(155deg,#EAF7F2 0%,#FFF8E4 62%,#FDF1D6 100%);box-shadow:0 14px 28px rgba(14,107,94,.18)';
 const bar=el('span',{'aria-hidden':'true'});
 bar.style.cssText='position:absolute;top:0;left:0;right:0;height:7px;background:linear-gradient(90deg,#0E6B5E,#C8A03C,#0E6B5E)';
 const title=el('h3',{class:'sfeature-title'});
 title.style.cssText='font-size:1.95rem;line-height:1.32;font-weight:800;color:#0B4F45;margin:.2rem 0 .6rem';
 const year=el('span',{class:'sfeature-year'},'2027');
 year.style.cssText='color:#B3261E;font-weight:800;letter-spacing:.02em;font-size:1.08em';
 title.append(document.createTextNode('اختبارات '),year);
 const desc=P('اختبارات الفصل الدراسي الأول 2027 لهذا الصف: اختبارات تفاعلية وملفات للطباعة.');
 desc.style.cssText='font-size:1.16rem;line-height:2;color:#3B2F20;margin-bottom:.9rem';
 const go=el('a',{href:hub({track:'exams-2027-t1',grade}),class:'sbtn','aria-label':'افتح اختبارات 2027'},'افتح');
 go.style.cssText='display:inline-block;font-size:1.12rem;font-weight:800;padding:.8rem 1.9rem;border:0;border-radius:13px;background:linear-gradient(135deg,#0E6B5E,#12897A);color:#fff;box-shadow:0 7px 16px rgba(14,107,94,.3)';
 node.append(bar,title,desc,go);
 return node;
}

function pair(title,desc,url){return card(title,desc,el('a',{href:url,class:'sbtn','aria-label':'افتح '+title},Q.get('track')==='qudurat'?'افتح '+title:'افتح'));}
function chip(label,url){return A(label,url,'sbtn primary');}
function external(label,url){const u=new URL(url);if(!['https:','http:'].includes(u.protocol))throw Error('link');return el('a',{href:u.href,class:'sbtn',target:'_blank',rel:'noopener noreferrer'},label);}
const chapterUrl='https://www.youtube.com/playlist?list=PLbRw65pY3pQ8';
const banks={'shahd-original':'الشهد في القدرات · اختبارات كمية أصلية',verbal:'اختبارات القدرات اللفظية',maw1:'اختبارات موهبة · المستوى الأول'};
const files={'shahd-original':'qud-shahd-original',verbal:'qud-verbal',maw1:'maw-existing-1'};
const tests=(bank)=>hub({track:'quiz',bank});
const qSections={practice:'اختبارات تدريبية',interactive:'اختبارات تفاعلية',videos:'فيديوهات الشرح',booklets:'مذكرات القدرات'};
const qRoute=(section)=>hub(section?{track:'qudurat',section}:{track:'qudurat'});
const qQuantFolder='quantitative',qVerbalFolder='verbal-practice';
const qFolderTitles={[qQuantFolder]:'قدرات كمي',[qVerbalFolder]:'قدرات لفظي'};
const qMixed='mixed';
const qCompactScored='qud-compact-scored',qCompactPractice='qud-compact-practice';
const qCompactMode=k=>k===qCompactScored||k===qCompactPractice;
const qRetiredCompactKeys=new Set(['red','shahd','latest']);
const qCompactNotice='دمجنا النماذج السابقة في أربعة اختبارات مركزة وتدريب إضافي، وحذفنا الأسئلة المتشابهة.';
const qCompactScoreCard=()=>pair('نماذج كمي مركزة','٤ اختبارات. يظهر عدد الأسئلة في كل نموذج، وتظهر الدرجة والشرح بعد التسليم.',tests(qCompactScored));
const qCompactPracticeCard=()=>pair('تدريب كمي إضافي','١٥ سؤالًا. يظهر الشرح بعد المحاولة.',tests(qCompactPractice));
const qPracticeLink=(k,label=banks[k])=>pair(label,'تحقّق من إجابتك واقرأ الشرح بعد كل محاولة.',hub({track:'quiz',bank:k,practice:1}));
const qVerbalSkills=()=>pair('تدريبات لفظية حسب المهارة','٥ تدريبات · ٦٠ سؤالًا أصليًا مع شرح لكل إجابة.',tests('verbal-skills'));
const qWeekExpBank=k=>k==='qud-week-exp-practice'||k==='qud-week-exp-scored';
const qTajmee3CBank=k=>k==='qud-tajmee3-c-scored'||k==='qud-tajmee3-c-practice';
const qTajmee3BBank=k=>k==='qud-tajmee3-b-scored'||k==='qud-tajmee3-b-practice';
const qTajmee3Bank=k=>k==='qud-tajmee3-scored'||k==='qud-tajmee3-practice';
const qNewSectionsTitle='الأقسام الجديدة',qNewSectionsBank=k=>k==='qud-new-sections-practice'||k==='qud-new-sections-scored';
const sim1Title='المحاكي الأول – الكمي', sim1Route=()=>qRoute('quant-sim1'), sim1Bank=k=>/^qudurat-sim1-(practice|scored)$/.test(k);
const qQuantOriginalBank=k=>k==='qud-quant-original-scored'||k==='qud-quant-original-practice';
const qVerbalBlendScored='qud-verbal-blend-scored',qVerbalBlendPractice='qud-verbal-blend-practice';
const qVerbalBlendBank=k=>k===qVerbalBlendScored||k===qVerbalBlendPractice;
const qQuantBlendScored='qud-quant-blend-scored',qQuantBlendPractice='qud-quant-blend-practice';
const qQuantBlendBank=k=>k===qQuantBlendScored||k===qQuantBlendPractice;
const qDec26Title='تسريبات ديسمبر ٢٠٢٦',qDec26Note='أسئلة مختارة من أحدث إضافات كتابَي اللفظي والكمي',qDec26Section='december-2026-editions';
const qDec26Bank=k=>/^qud-dec26-(verbal|quant)-(scored|practice)$/.exec(k);
const qDec26Route=()=>qRoute(qDec26Section);
const qDec26Quiz=(kind,practice=false,model)=>hub({track:'quiz',bank:`qud-dec26-${kind}-${practice?'practice':'scored'}`,...(model?{model}:{})});
const qVerbalBank=k=>qVerbalBlendBank(k)||k==='verbal'||k==='verbal-skills';
const qVerbalBlendTitle='نموذج تدريبي رقم ١';
const qVerbalOldIds=new Set(['qudurat-verbal-recent-01','qudurat-verbal-03','qudurat-verbal-04','qudurat-verbal-06','qudurat-verbal-08','qudurat-verbal-09']);
const qVerbalOlder=(practice=false)=>hub({track:'quiz',bank:'verbal',collection:'older',...(practice?{practice:1}:{})});
// One practice destination per native exam model. Keep existing same-item twins;
// where the separate training bank has different items, reuse the scored model itself.
const qTwinBanks=new Map([
 [qQuantBlendScored,qQuantBlendPractice],[qVerbalBlendScored,qVerbalBlendPractice],
 ['qud-quant-original-scored','qud-quant-original-practice'],['qud-mixed-original-scored','qud-mixed-original-practice'],
 ['qud-dec26-quant-scored','qud-dec26-quant-practice'],['qud-dec26-verbal-scored','qud-dec26-verbal-practice'],
 ['qud-new-sections-scored','qud-new-sections-practice'],['qud-tajmee3-scored','qud-tajmee3-practice'],['qud-tajmee3-b-scored','qud-tajmee3-b-practice'],['qud-tajmee3-c-scored','qud-tajmee3-c-practice'],['qud-week-exp-scored','qud-week-exp-practice'],['qudurat-sim1-scored','qudurat-sim1-practice'],
 ['december-quant-scored','december-quant-practice'],['akher-tasreebat-2026-scored','akher-tasreebat-2026-practice']
]);
const qSameBankPractice=new Set([qCompactScored,'shahd-original','verbal','qudurat-dec20-scored']);
const qInstantBanks=new Set([...qTwinBanks.values()]);
const qModelPracticeHref=(k,id)=>{
 const base={track:'quiz',bank:k,model:id};
 if(k==='qudurat-timed-models')return hub({...base,bank:qCompactScored,model:id.replace(/-timed$/,''),practice:1});
 const twin=qTwinBanks.get(k);
 if(twin){
  if(k==='december-quant-scored')base.model=id.replace(/^dec-s-/,'dec-p-');
  if(k==='qudurat-sim1-scored')base.model=twin;
  return hub({...base,bank:twin});
 }
 if(qSameBankPractice.has(k))return hub({...base,...(k==='verbal'&&Q.get('collection')==='older'?{collection:'older'}:{}),practice:1});
 return null;
};
const qInstantMode=k=>qInstantBanks.has(k)||(qSameBankPractice.has(k)&&Q.get('practice')==='1');
const qReviewedPresentation=k=>qDec26Bank(k)||qQuantBlendBank(k)||qVerbalBlendBank(k)||qQuantOriginalBank(k)||qPathBank(k)||sim1Bank(k)||qCompactMode(k)||qNewSectionsBank(k)||qTajmee3Bank(k)||qTajmee3BBank(k)||qTajmee3CBank(k)||qWeekExpBank(k)||decemberBank(k)||december20Bank(k)||original2026Bank(k)||['qud-mixed-original-scored','qud-mixed-original-practice','verbal','verbal-skills'].includes(k)||qVideoActivity.test(k);
const qNewPractice=()=>pair(qNewSectionsTitle+' · تدريب','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة.',tests('qud-new-sections-practice'));
const qNewScored=()=>pair(qNewSectionsTitle+' · اختبار تفاعلي','نموذجان. يظهر عدد الأسئلة في كل نموذج، وتظهر الدرجة والشرح بعد التسليم.',tests('qud-new-sections-scored'));
const qQuantOriginalCard=()=>pair('نماذج تدريبية · كمي','أسئلة أصلية · ٤٠ سؤالًا في قسمين. تظهر الدرجة وخيار التدريب على النموذج بعد التسليم.',tests('qud-quant-original-scored'));
const qQuantTests=()=>['shahd-original'].map(k=>pair(banks[k],k==='shahd-original'?'من ٣٨ إلى ٤٠ سؤالًا حسب النموذج. تظهر الدرجة بعد التسليم.':null,tests(k)));
const qQuantTestsWithCompact=()=>[qQuantOriginalCard(),...qQuantTests(),qCompactScoreCard()];
const qMixedTests=()=>[pair('نماذج تدريبية','نماذج أصلية تجمع الكمي واللفظي. يظهر بعد التسليم خيار التدريب على النموذج نفسه.',tests('qud-mixed-original-scored')),pair(original2026Title,original2026Notice,original2026Route())];
const qLegacyTests=()=>pair('اختبارات المنصة السابقة',null,'exam.html');
const decemberRoute=()=>qRoute('december-quant');
const original2026Route=()=>qRoute('original-2026');
const original2026Title='نماذج تدريبية بأسلوب اختبار القدرات';
const original2026Notice='نماذج تدريبية أصلية من منصة الشهد · ٢٠٢٦.';
const original2026Bank=k=>/^akher-tasreebat-2026-(practice|scored)$/.test(k);
const decemberTitle='اختبارات ديسمبر';
const december20Title='تدريب القدرات الكمي · ٢٠ ديسمبر';
const december20Route=()=>qRoute('december-quant-20-12');
const december20Bank=k=>/^qudurat-dec20-(practice|scored)$/.test(k);
const december20Notice='التدريب أسئلة أصلية على المهارات، والاختبار أسئلة مختارة من المراجع. لا يمثل أيٌّ منهما اختبارًا رسميًا.';
const decemberBank=k=>/^december-quant-(practice|scored)$/.test(k);
const decemberCard=()=>pair(decemberTitle,'٤٣ نموذجًا كميًا أصليًا · تدريب واختبار.',decemberRoute());
const foundation={quant:['كورس التأسيس الكمي','الدرس ١: الأعداد ذات الإشارة وترتيب العمليات','qudurat-quant-01','٣:١٧'],verbal:['كورس التأسيس اللفظي','الدرس ١: معنى الكلمة من السياق','qudurat-verbal-01','٢:٣٢']};
const foundationNext={quant:['الدرس ٢: قابلية القسمة والعوامل والمضاعفات','qudurat-quant-02','٢:٥٢'],verbal:['الدرس ٢: التناظر اللفظي: العلاقة والاتجاه','qudurat-verbal-02','٢:٣٨']};
const foundationThird={quant:['الدرس ٣: الكسور والأعداد العشرية','qudurat-quant-03','٢:٥٩'],verbal:['الدرس ٣: التناظر اللفظي: السبب والجزء والفئة','qudurat-verbal-03','٢:٥٥']};
const foundationFourth={quant:['الدرس ٤: النسبة والمعدل والتناسب الطردي','qudurat-quant-04','٢:٣٩'],verbal:['الدرس ٤: إكمال الجمل','qudurat-verbal-04','٢:٤٩']};
const foundationFifth={quant:['الدرس ٥: التناسب العكسي','qudurat-quant-05','٢:٥٢'],verbal:['الدرس ٥: الخطأ السياقي','qudurat-verbal-05','٢:٣١']};
const foundationSixth={quant:['الدرس ٦: النسبة المئوية','qudurat-quant-06','٢:٣١'],verbal:['الدرس ٦: استيعاب المقروء: الفكرة والتفاصيل','qudurat-verbal-06','٢:٢٢']};
const foundationSeventh={quant:['الدرس ٧: الأسس والجذور والأنماط','qudurat-quant-07','٢:٢٤'],verbal:['الدرس ٧: استيعاب المقروء: الاستنتاج والإحالات','qudurat-verbal-07','٢:١٨']};
const foundationEighth={quant:['الدرس ٨: الجبر والمقارنة','qudurat-quant-08','٢:١٩'],verbal:['الدرس ٨: الارتباط والاختلاف','qudurat-verbal-08','٢:١٤']};
const foundationNinth={quant:['الدرس ٩: الحركة والعمل والوحدات','qudurat-quant-09','٢:١٦'],verbal:['الدرس ٩: مراجعة لفظية','qudurat-verbal-09','٢:٤٨']};
const foundationTenth=['الدرس ١٠: الهندسة والقياس','qudurat-quant-10','٢:٢٢'];
const foundationEleventh=['الدرس ١١: البيانات والإحصاء والاحتمال','qudurat-quant-11','٢:٣٢'];
const foundationTwelfth=['الدرس ١٢: مراجعة ومهارات الاختبار','qudurat-quant-12','٢:٤٨'];
const schoolVideo=['الدرس ٤–٥: الجبر: حل التناسبات','sa-middle1-term1-04-05','٧:١٦'];
const schoolVideoNext=['الدرس ٤–٦: استراتيجية حل المسألة: الرسم','sa-middle1-term1-04-06','٤:١٧'];
const schoolVideoSeventh=['الدرس ٤–٧: مقياس الرسم','sa-middle1-term1-04-07','٤:١٣'];
const schoolVideoEighth=['الدرس ٤–٨: الكسور والنسب المئوية','sa-middle1-term1-04-08','٤:٤٣'];
const qVideoSlug=/^qudurat-(quant|verbal)-(\d{2})$/;
const qVideoActivity=/^(qudurat-(quant|verbal)-(\d{2}))-(practice|scored)$/;
function qVideoAvailable(slug,section,n){return n>=1&&n<=(section==='quant'?12:9)||foundationSkillVideos[section].some(([,id])=>id===slug);}
async function qVideoActivities(section){return section==='verbal'?load('qud-video-activities-verbal','verbal-19-20-1'):section==='quant'?load('qud-video-activities-quant','quant-01-24-1'):null;}
function qVideoButtons(title,slug,bank){
 if(!bank)return null;
 const link=(label,mode,klass)=>el('a',{class:klass,href:tests(slug+'-'+mode),'aria-label':label+' · '+title},label);
 return E('div','sactions',link('تدريب','practice','sbtn'),link('اختبار تفاعلي','scored','sbtn primary'));
}
function videoLesson(title,slug,duration,activity){const path=mu+'video/'+slug,match=slug.startsWith('sa-middle1-')&&title.match(/^(الدرس )([٠-٩]+–[٠-٩]+)(:.*)$/);const heading=match?[match[1],el('bdi',{dir:'ltr',style:'display:inline-flex'},...match[2].split('–').flatMap((n,i)=>i?[el('span',{},'–'),el('span',{},n)]:[el('span',{},n)])),match[3]]:title;return card(heading,'المدة: '+duration,[el('video',{class:'slessonvideo',controls:true,playsinline:true,preload:'none',poster:path+'.jpg','aria-label':title},el('source',{src:path+'.mp4',type:'video/mp4'}),A('افتح الفيديو',path+'.mp4')),qVideoButtons(title,slug,activity)]);}
const foundationSkillVideos={"quant":[["الدرس ١٣: المتوسط لمجموعتين: انتبه إلى العدد","qudurat-quant-13","٢:١٥"],["الدرس ١٤: الدائرة: المحيط أم المساحة؟","qudurat-quant-14","٢:١٥"],["الدرس ١٥: الإحداثيات: المسافة بين نقطتين","qudurat-quant-15","٢:٣٠"],["الدرس ١٦: المتباينات: متى نعكس اتجاه الإشارة؟","qudurat-quant-16","٢:٢٩"],["الدرس ١٧: المستقيمان المتوازيان: الزوايا مع القاطع","qudurat-quant-17","٢:٣١"],["الدرس ١٨: مخطط فن: التقاطع والاتحاد","qudurat-quant-18","٢:١٠"],["الدرس ١٩: قراءة البيانات: الجدول والخط والقطاعات","qudurat-quant-19","٢:٢٠"],["الدرس ٢٠: الجبر: التبسيط ومربع مجموع حدّين","qudurat-quant-20","٢:١١"],["الدرس ٢١: زوايا الأشكال الرباعية والمضلعات","qudurat-quant-21","٢:١٩"],["الدرس ٢٢: مقياس الرسم: من الخريطة إلى الواقع","qudurat-quant-22","١:٥٩"],["الدرس ٢٣: القيمة المكانية والتقدير وتحويل العملات","qudurat-quant-23","٢:٠٨"],["الدرس ٢٤: حجم المنشور والأسطوانة: القاعدة والارتفاع","qudurat-quant-24","٢:٠٢"]],"verbal":[["الدرس ١٠: استيعاب المقروء: غرض الكاتب","qudurat-verbal-10","٢:١٨"],["الدرس ١١: إكمال الجمل: فراغان ومعنى واحد","qudurat-verbal-11","٢:٢٠"],["الدرس ١٢: استيعاب المقروء: العلاقة بين فقرتين","qudurat-verbal-12","٢:١١"],["الدرس ١٣: استيعاب المقروء: حدود ما يقوله النص","qudurat-verbal-13","٢:١٦"],["الدرس ١٤: التناظر اللفظي: الترادف والتضاد","qudurat-verbal-14","٢:١٨"],["الدرس ١٥: الخطأ السياقي: هل الجملة تقابل أم تتابع؟","qudurat-verbal-15","٢:١٠"],["الدرس ١٦: إكمال الجمل: ترتيب الزمن والمكان","qudurat-verbal-16","٢:١٢"],["الدرس ١٧: إكمال الجمل: النفي والإثبات","qudurat-verbal-17","٢:٠٥"],["الدرس ١٨: إكمال الجمل: المعنى الصريح والمعنى الضمني","qudurat-verbal-18","٢:٠٦"],["الدرس ١٩: استيعاب المقروء: إلى ماذا يعود اسم الإشارة؟","qudurat-verbal-19","٢:٠٨"],["الدرس ٢٠: الخطأ السياقي: التوكيد والتكامل","qudurat-verbal-20","٢:١٦"]]};
const qPathBank=k=>['qudurat-start-check','qudurat-timed-models'].includes(k);
const qPathBlocks=['المهارات الكمية','المهارات اللفظية'];
const qPathCheck=[
 ['كتاب ثمنه ٨٠ ريالًا. خُفّض سعره بنسبة ٢٥٪. ما السعر بعد التخفيض؟',['٢٠','٥٥','٦٠','٧٥'],2,'ربع ٨٠ يساوي ٢٠؛ نطرح قيمة التخفيض من ٨٠، فيصبح السعر ٦٠ ريالًا.'],
 ['مساحة مستطيل ٥٤ سم مربعًا، وطوله ٩ سم. ما محيطه بالسنتيمتر؟',['١٥','٣٠','٤٥','٥٤'],1,'العرض ٥٤ ÷ ٩ = ٦. المحيط ضعف مجموع الطول والعرض، أي ٢ × ١٥ = ٣٠.'],
 ['تملأ مضخة واحدة خزانًا في ١٢ دقيقة. كم دقيقة تستغرق مضختان متماثلتان في ملء الخزان نفسه معًا؟',['٣','١٠','٢٤','٦'],3,'مضاعفة عدد المضخات المتماثلة تضاعف معدل الملء، لذلك ينخفض الزمن إلى النصف: ٦ دقائق.'],
 ['متوسط الأعداد ٦ و٨ و١٠ وعدد رابع هو ٩. ما العدد الرابع؟',['١٢','٩','١٥','٣٦'],0,'مجموع الأعداد الأربعة ٤ × ٩ = ٣٦. مجموع الثلاثة المعروفة ٢٤؛ فالعدد الرابع ١٢.'],
 ['معجم : كلمة. اختر الزوج الذي يبيّن علاقة مماثلة.',['مطر : مظلة','مفتاح : باب','أطلس : خريطة','بريد : عنوان'],2,'المعجم مرجع يجمع الكلمات كما أن الأطلس مرجع يجمع الخرائط.'],
 ['اختر ما يكمل المعنى: راجع الفريق القياسات مرة أخرى ليتأكد من ___ النتائج قبل نشرها.',['طول','دقّة','شهرة','لون'],1,'السياق يتحدث عن إعادة القياس للتحقق؛ لذا المقصود دقّة النتائج لا شهرتها أو شكلها.'],
 ['اختر الكلمة غير الملائمة: غطّى سالم الشتلة مساءً كي يحميها من دفء الصقيع.',['مساءً','الشتلة','يحميها','دفء'],3,'الصقيع يدلّ على شدة البرد، فلا يصح وصفه بالدفء في هذا السياق.'],
 ['لماذا مدّدت المكتبة ساعات عملها يوم الخميس؟',['لتخفيف الازدحام بعد المدرسة','لشراء كتب إضافية','لتغيير نظام الإعارة','لإغلاق المكتبة صباحًا'],0,'يذكر النص أن التمديد تجربة لتوزيع الزيارات على وقت أطول وتخفيف ازدحام ما بعد المدرسة.']
];
const qPathPassage={title:'تجربة في المكتبة',paragraphs:['كانت مكتبة الحي تزدحم فور انتهاء الدوام المدرسي، فيضطر بعض الطلاب إلى الانتظار عند مكتب الإعارة حتى تتاح لهم فرصة استعارة الكتب.','مدّدت المكتبة ساعات عملها يوم الخميس تجريبيًا، حتى يستطيع الطلاب توزيع زياراتهم على وقت أطول. وستقارن المكتبة عدد المنتظرين قبل التجربة وبعدها لتقرر إن كانت ستكررها.']};
function qPathCards(){
 const link=(label,url)=>el('a',{class:'sbtn',href:url},label);
 return [
  card('١. اختبار تشخيصي قصير','٨ أسئلة: ٤ كمية و٤ لفظية. ابدأ من دون مساعدة، ثم راجع نتيجتك في كل جانب.',chip('ابدأ الاختبار التشخيصي',tests('qudurat-start-check'))),
  card('٢. كورسات التأسيس','ابدأ من الدرس الأول في الكمي أو اللفظي، ثم حلّ تدريب الدرس.',E('div','schips',link('التأسيس الكمي',qRoute('quant')),link('التأسيس اللفظي',qRoute('verbal')))),
  card('٣. تدريب على الموضوعات','درّب المهارات التي تحتاج إلى مراجعة، من دون ضغط الوقت.',E('div','schips',link('الدروس والتدريبات الكمية حسب المهارة',qRoute('quant')),link('تدريبات المهارات اللفظية',tests('verbal-skills')))),
  card('٤. نماذج بوقت','٤ نماذج كمية من ٢٨ إلى ٣٢ سؤالًا. مؤقت تدريبي: ٣٠ دقيقة للنموذج، وليس موعدًا رسميًا.',link('افتح النماذج بوقت',tests('qudurat-timed-models'))),
  card('٥. حلّ محاكاة كاملة','بعد التدريب بالوقت، انتقل إلى محاكاة كمي كاملة أو نموذج يجمع الكمي واللفظي.',E('div','schips',link('المحاكي الأول الكمي',sim1Route()),link('النماذج الكمية واللفظية',tests('qud-mixed-original-scored'))))
 ];
}
function foundationRoster(section){
 const [,lesson,slug,duration]=foundation[section];
 const core=[[lesson,slug,duration],...[foundationNext,foundationThird,foundationFourth,foundationFifth,foundationSixth,foundationSeventh,foundationEighth,foundationNinth].map(v=>v[section]),...(section==='quant'?[foundationTenth,foundationEleventh,foundationTwelfth]:[])];
 return [...core.map(v=>[...v,false]),...foundationSkillVideos[section].map(v=>[...v,true])].sort((a,b)=>Number(a[1].slice(-2))-Number(b[1].slice(-2)));
}
function foundationLinks(){return Object.entries(foundation).map(([id,[title]])=>pair(title,ar(foundationRoster(id).length)+' درسًا منشورًا.',qRoute(id)));}

const qTileSets={
 [qQuantFolder]:{label:'كمي',kind:'quant',explain:'شرح الكمي',desc:'الحساب والجبر والهندسة',latest:qQuantBlendScored},
 [qVerbalFolder]:{label:'لفظي',kind:'verbal',explain:'شرح اللفظي',desc:'المفردات والعلاقات وفهم المقروء',latest:qVerbalBlendScored}
};
const qTileGroups=['explanation','latest','december','older'];
const qSubRoute=(area,group)=>qRoute(`${area}-${group}`);
function qSectionTile(kind,title,desc,url){
 return el('a',{href:url,class:`q-section-tile q-section-tile-${kind}`},E('strong',null,title),E('span',null,desc),el('span',{class:'q-tile-arrow','aria-hidden':'true'}));
}
function qAreaTiles(area){
 const info=qTileSets[area];
 return E('div','q-section-tiles',[
  [info.explain,'فيديوهات التأسيس وتدريباتها'],['الأحدث','أحدث النماذج التدريبية'],['تسريبات ديسمبر','نماذج ديسمبر ٢٠٢٦'],['الأقدم','النماذج والتدريبات السابقة']
 ].map(([title,desc],i)=>qSectionTile(qTileGroups[i],title,desc,qSubRoute(area,qTileGroups[i]))));
}
function qAreaPanel(area){
 const info=qTileSets[area], id=`q-area-${info.kind}`;
 return el('section',{class:`q-area-panel q-area-${info.kind}`,'aria-labelledby':id},
  E('div','q-area-head',el('h2',{id},A(info.label,qRoute(area),'q-area-link')),P(info.desc,'snote')),
  qAreaTiles(area));
}
function qOldCards(area){
 if(area===qQuantFolder)return [pair(sim1Title,'نموذج تدريبي · ٥٥ سؤالًا · تدريب واختبار تفاعلي.',sim1Route()),qCompactPracticeCard(),qNewPractice(),...qQuantTestsWithCompact(),qNewScored()];
 return [pair('نماذج لفظية مختارة','٦ نماذج · تظهر الدرجة والشرح بعد التسليم.',qVerbalOlder()),pair('تدرّب على النماذج المختارة','٦ نماذج · يظهر التصحيح والشرح بعد اختيار الإجابة.',qVerbalOlder(true)),qVerbalSkills()];
}
async function qAreaGroup(area,group,trail){
 const info=qTileSets[area],here=[...trail,[qFolderTitles[area],qRoute(area)]];
 const title=group==='explanation'?info.explain:({latest:'الأحدث',december:'تسريبات ديسمبر ٢٠٢٦',older:'الأقدم'})[group]+' · '+info.label;
 document.title=title+' · منصة الشهد';
 if(group==='explanation'){
  frame(title,'شاهد الدرس ثم تدرّب على أسئلته في نفس الكورس.',here);
  root.append(E('div','q-section-tiles q-single-tile',qSectionTile('explanation','التأسيس',ar(foundationRoster(info.kind).length)+' درسًا مع أسئلة التدريب والاختبار',qRoute(info.kind))));
  if(info.kind==='quant'){
   const clip=(await load('library-videos').catch(()=>[])).find(x=>x.group==='qudurat'&&x.part===0&&x.title==='خطواتي نحو قدراتي');
   if(clip)row('شرح إضافي',null,[card(clip.title,clip.desc,external('شاهد على يوتيوب',clip.url))]);
  }
  return;
 }
 if(group==='latest'){
  frame(title,'أحدث النماذج التدريبية في هذا القسم.',here);
  const adj=info.kind==='quant'?'كميًا':'لفظيًا';
  const scored=(number)=>hub({track:'quiz',bank:info.latest,model:`qud-${info.kind}-blend-${String(number).padStart(2,"0")}`});
  row('النماذج',null,[pair('نموذج تدريبي رقم ١','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(1)),pair('نموذج تدريبي رقم ٢','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(2)),pair('نموذج تدريبي رقم ٣','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(3)),pair('نموذج تدريبي رقم ٤','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(4)),pair('نموذج تدريبي رقم ٥','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(5)),pair('نموذج تدريبي رقم ٦','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(6)),pair('نموذج تدريبي رقم ٧','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(7)),pair('نموذج تدريبي رقم ٨','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(8)),pair('نموذج تدريبي رقم ٩','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(9)),pair('نموذج تدريبي رقم ١٠',(info.kind==='verbal'?'٥٩':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(10)),...(info.kind==='verbal'?[pair('نموذج تدريبي رقم ١١',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(11)),pair('نموذج تدريبي رقم ١٢',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(12)),pair('نموذج تدريبي رقم ١٣',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(13)),pair('نموذج تدريبي رقم ١٤',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(14)),pair('نموذج تدريبي رقم ١٥',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(15)),pair('نموذج تدريبي رقم ١٦',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(16)),pair('نموذج تدريبي رقم ١٧',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(17)),pair('نموذج تدريبي رقم ١٨',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(18)),pair('نموذج تدريبي رقم ١٩',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(19)),pair('نموذج تدريبي رقم ٢٠',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(20))]:[]),...(info.kind==='quant'?[pair('نموذج تدريبي رقم ١١','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(11)),pair('نموذج تدريبي رقم ١٢','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(12)),pair('نموذج تدريبي رقم ١٣','٥٠ سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(13)),pair('نموذج تدريبي رقم ١٤',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(14)),pair('نموذج تدريبي رقم ١٥',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(15)),pair('نموذج تدريبي رقم ١٦',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(16)),pair('نموذج تدريبي رقم ١٧',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(17)),pair('نموذج تدريبي رقم ١٨',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(18)),pair('نموذج تدريبي رقم ١٩',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(19)),pair('نموذج تدريبي رقم ٢٠',(info.kind==='verbal'?'٥٠':'٥٠')+' سؤالًا '+adj+' · تظهر الدرجة والشرح بعد التسليم.',scored(20))]:[])]);
  if(info.kind==='quant')row('توقعات الأسبوع',null,[pair('توقعات الأسبوع · تدريب','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',tests('qud-week-exp-practice')),pair('توقعات الأسبوع · اختبار تفاعلي','٨ نماذج · ١٥١ سؤالًا. تظهر الدرجة والشرح بعد التسليم.',tests('qud-week-exp-scored'))]);
  return;
 }
 if(group==='december'){
  frame(title,qDec26Note,here);
  row('نموذج ديسمبر ٢٠٢٦','٣٠ سؤالًا. الأسئلة نفسها في الاختبار والتدريب.',[
   pair('اختبار تفاعلي','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz(info.kind)),
   pair('تدريب على النموذج','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz(info.kind,true,`qud-dec26-${info.kind}-01`))
  ]);
  const supplement=`qud-dec26-${info.kind}-02`;
  row('ملحق ديسمبر ٢٠٢٦','٣٠ سؤالًا جديدًا، مبنية على مهارات الإضافات مع أسئلة أصلية.',[
   pair('اختبار الملحق','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz(info.kind,false,supplement)),
   pair('تدريب على الملحق','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz(info.kind,true,supplement))
  ]);
  if(info.kind==='quant')row('تجميعات الأحد ٢٧ ديسمبر','١٦٥ سؤالًا كميًا من تجميعات الأحد، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار التجميعات','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-quant-03')),pair('تدريب على التجميعات','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-quant-03'))]);
  if(info.kind==='quant')row('تجميعات الاثنين ٢٨ ديسمبر','17 سؤالًا كميًا من تجميعات الاثنين ٢٨ ديسمبر، أُعيد حساب كل جواب وتُركت الأسئلة المكرّرة على المنصة.',[pair('اختبار تجميعات الاثنين','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec28-quant-01')),pair('تدريب على تجميعات الاثنين','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec28-quant-01'))]);
  if(info.kind==='quant')row('تجميعات الثلاثاء ٢٩ ديسمبر','120 سؤال كمي من تجميعات الثلاثاء ٢٩ ديسمبر، أُعيد حساب كل جواب وحُذفت الأسئلة المكرّرة.',[pair('اختبار تجميعات الثلاثاء','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec29-quant-01')),pair('تدريب على تجميعات الثلاثاء','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec29-quant-01'))]);
  if(info.kind==='quant')row('تجميعات الأربعاء ٣٠ ديسمبر','97 سؤالًا كميًا من أسئلة الأربعاء ٣٠ ديسمبر، أُعيد حلّ كل سؤال والتحقق من جوابه، مع إعادة رسم الأشكال والجداول.',[pair('اختبار تجميعات الأربعاء','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec30-quant-01')),pair('تدريب على تجميعات الأربعاء','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec30-quant-01'))]);
  row('مذكرة الشهد ٢٠٢٦ (PDF)','كل تجميعات وتسريبات ديسمبر · كمي ولفظي · ١٠٣٣ سؤالًا في ملف واحد، ومفتاح الإجابة في آخر المذكرة.',[card('مذكرة الشهد ٢٠٢٦','تجميعات وتسريبات ديسمبر · كمي ولفظي · ١٠٣٣ سؤالًا · PDF للقراءة والطباعة.',E('div','schips',el('a',{href:'mudhakkira-shahd-2026.pdf',target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح المذكرة (PDF)'),el('a',{href:'mudhakkira-shahd-2026.pdf',download:'',class:'sbtn'},'حمّل المذكرة (PDF)')))]);
  if(info.kind==='quant')row('تجميعات الخميس ٣١ ديسمبر','60 سؤالًا كميًا من تجميعات الخميس ٣١ ديسمبر (الأقسام ١٣–١٩)، أُعيد حلّ كل سؤال والتحقق من جوابه، مع إعادة رسم الأشكال والجداول.',[pair('اختبار تجميعات الخميس','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec31-quant-01')),pair('تدريب على تجميعات الخميس','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec31-quant-01'))]);
    if(info.kind==='verbal')row('تسريبات ٢٧ ديسمبر','١٢ سؤالًا لفظيًا من تسريبات ٢٧ ديسمبر، أُعيد حساب كل جواب.',[pair('اختبار تسريبات ٢٧ ديسمبر','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('verbal',false,'qud-dec26-verbal-03')),pair('تدريب على تسريبات ٢٧ ديسمبر','يظهر التصحيح والشرح بعد كل محاولة، دون درجة.',qDec26Quiz('verbal',true,'qud-dec26-verbal-03'))]);
if(info.kind==='quant')row('إضافات ديسمبر','٣١ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-01')),pair('تدريب على إضافات ديسمبر','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-01'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٢','٣٠ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٢','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-02')),pair('تدريب على إضافات ديسمبر ٢','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-02'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٣','٢٩ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٣','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-03')),pair('تدريب على إضافات ديسمبر ٣','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-03'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٤','٣٢ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٤','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-04')),pair('تدريب على إضافات ديسمبر ٤','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-04'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٥','٣٣ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٥','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-05')),pair('تدريب على إضافات ديسمبر ٥','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-05'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٦','٣٣ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٦','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-06')),pair('تدريب على إضافات ديسمبر ٦','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-06'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٧','٣١ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٧','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-07')),pair('تدريب على إضافات ديسمبر ٧','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-07'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٨','٢٨ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٨','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-08')),pair('تدريب على إضافات ديسمبر ٨','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-08'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ٩','٣٠ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ٩','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-09')),pair('تدريب على إضافات ديسمبر ٩','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-09'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ١٠','٢٧ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ١٠','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-10')),pair('تدريب على إضافات ديسمبر ١٠','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-10'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ١١','٣٠ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ١١','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-11')),pair('تدريب على إضافات ديسمبر ١١','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-11'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ١٢','٣٠ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ١٢','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-12')),pair('تدريب على إضافات ديسمبر ١٢','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-12'))]);
  if(info.kind==='quant')row('إضافات ديسمبر ١٣','٣٠ سؤالًا كميًا من إضافات ديسمبر، مكتوبة بأسلوبنا ومفتاحها متحقَّق.',[pair('اختبار إضافات ديسمبر ١٣','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-13')),pair('تدريب على إضافات ديسمبر ١٣','يظهر التصحيح والشرح بعد كل محاولة، من دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-13'))]);
  if(info.kind==='quant')row('تسريبات ٢٧ ديسمبر','٨ أسئلة كمية من تسريبات ٢٧ ديسمبر، أُعيد حساب كل جواب.',[pair('اختبار تسريبات ٢٧ ديسمبر','تظهر الدرجة والحلول بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-14')),pair('تدريب على تسريبات ٢٧ ديسمبر','يظهر التصحيح والشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-14'))]);
  if(info.kind==='quant')row('نماذج ديسمبر الأصلية من منصة الشهد',null,[decemberCard(),pair(december20Title,'التدريب أسئلة أصلية على المهارات، والاختبار أسئلة مختارة من المراجع.',december20Route())]);
  return;
 }
 frame(title,'النماذج والتدريبات السابقة في هذا القسم.',here);
 row('النماذج والتدريبات',null,qOldCards(area));
}

async function qLanding(){
 const section=Q.get('section'), trail=[['مكتبة التعلّم',gradeRoute()]];
 if(section==='booklets'){
  const title='مذكرات القدرات', file='qudurat-booklet-december.pdf';
  document.title=title+' · منصة الشهد';
  frame(title,'مذكرات القدرات للقراءة والتحميل.',[...trail,['القدرات',qRoute()]]);
  const key='qudurat-booklet-december-answers.pdf', laws='qudurat-laws-summary-large.pdf';
  const bigQ='shahd2-questions-large.pdf', bigA='shahd2-answers-large.pdf';
  row('المذكرات',null,[card('مذكرة الشهد ديسمبر ٢٠٢٦','تسريبات ديسمبر ٢٠٢٦ كاملة · كل سؤال يليه حلّه مع مساحة للمحاولة · ٦٥٠ صفحة.',E('div','schips',el('a',{href:'mudhakkarat-alshahd-december-2026-phone.pdf',target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح المذكرة (PDF)'),el('a',{href:'mudhakkarat-alshahd-december-2026-phone.pdf',download:'مذكرة الشهد ديسمبر 2026.pdf',class:'sbtn'},'حمّل المذكرة'))),card('ملخص قوانين القدرات - بالأمثلة المحلولة','القسم الكمي · ٨٩ صفحة · ١٤٠ قانونًا بالأمثلة المحلولة · إعداد الأستاذ عصام جاد.',E('div','schips',el('a',{href:laws,target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح ملخص القوانين (PDF)'),el('a',{href:laws,download:'ملخص قوانين القدرات - بالأمثلة المحلولة.pdf',class:'sbtn'},'حمّل ملخص القوانين'))),card('مذكرة الشهد ٢ · قدرات كمي · ديسمبر ٢٠٢٦','٤٣ مجموعة تدريبية متنوعة · ٣٢٦ سؤالًا · نسخة كبيرة الخط: ٢٤٢ صفحة للأسئلة و٨٧ صفحة للإجابات المشروحة. نسخة الطباعة A4: ٤١ و١٨ صفحة.',E('div','schips',el('a',{href:bigQ,target:'_blank',rel:'noopener',class:'sbtn primary'},'اقرأ مذكرة الأسئلة (PDF)'),el('a',{href:bigA,target:'_blank',rel:'noopener',class:'sbtn primary'},'اقرأ الإجابات المشروحة (PDF)'),el('a',{href:bigQ,download:'مذكرة الشهد ٢ - الأسئلة.pdf',class:'sbtn'},'حمّل مذكرة الأسئلة'),el('a',{href:bigA,download:'مذكرة الشهد ٢ - الإجابات.pdf',class:'sbtn'},'حمّل الإجابات المشروحة'),el('a',{href:file,target:'_blank',rel:'noopener',class:'sbtn'},'نسخة الطباعة A4 (الأسئلة)'),el('a',{href:key,target:'_blank',rel:'noopener',class:'sbtn'},'نسخة الطباعة A4 (الإجابات)'),A('تدرّب على الأسئلة داخل المنصة',tests('december-quant-practice'))))]);
  root.append(P('إذا لم يعرض جهازك ملف PDF، استخدم زر التحميل أو افتح التدريب التفاعلي.','snote'));return;
 }
 if(section==='original-2026'){
  document.title=original2026Title+' · منصة الشهد';
  frame(original2026Title,original2026Notice,[...trail,['القدرات',qRoute()],['نماذج كمي ولفظي معًا',qRoute(qMixed)]]);
  row('اختر طريقة الحل','٤٣ نموذجًا · ٣٢٦ سؤالًا أصليًا في القدرات الكمية واللفظية.',[pair('تدريب','يظهر التصحيح والشرح بعد اختيار الإجابة.',tests('akher-tasreebat-2026-practice')),pair('اختبار','تظهر الدرجة وشرح الحل بعد تسليم النموذج.',tests('akher-tasreebat-2026-scored'))]);return;
 }
 if(section==='quant-sim1'){
  document.title=sim1Title+' · منصة الشهد';
  frame(sim1Title,'٥ أقسام · ١١ سؤالًا في كل قسم · ٥٥ سؤالًا في النموذج. الأسئلة نفسها في التدريب والاختبار. نموذج محاكاة تدريبي.',[...trail,['القدرات',qRoute()],[qFolderTitles[qQuantFolder],qRoute(qQuantFolder)]]);
  row('اختر طريقة الحل',null,[pair('تدريب المحاكي الأول','يظهر التصحيح والشرح فور اختيار الإجابة، دون درجة.',tests('qudurat-sim1-practice')),pair('اختبار المحاكي الأول','اختبار تفاعلي من ٥٥ درجة. يبدأ المؤقت عند بدء الاختبار، وتظهر النتيجة والحلول بعد التسليم.',tests('qudurat-sim1-scored'))]);return;
 }
 if(section==='december-quant-20-12'){
  document.title=december20Title+' · منصة الشهد';
  frame(december20Title,december20Notice,[...trail,['القدرات',qRoute()],[qFolderTitles[qQuantFolder],qRoute(qQuantFolder)],['تدريبات ديسمبر الإضافية',decemberRoute()]]);
  row('اختر طريقة الحل',null,[pair('تدريب إضافي ٢٠/١٢','٣٢ سؤالًا مختلفة عن نموذج الاختبار. تحقق من الإجابة بعد المحاولة، من دون درجة.',tests('qudurat-dec20-practice')),pair('اختبار ٢٠/١٢','٣٢ سؤالًا تختلف عن التدريب. تظهر الدرجة والحلول بعد التسليم.',tests('qudurat-dec20-scored'))]);return;
 }
 if(section==='december-quant'){
  frame(decemberTitle,'٤٣ نموذجًا و٣٢٦ سؤالًا أصليًا في القدرات الكمية. الأسئلة نفسها في التدريب والاختبار للتدرّب ثم التأكد من مستواك.',[...trail,['القدرات',qRoute()],[qFolderTitles[qQuantFolder],qRoute(qQuantFolder)]]);
  row('اختر طريقة الحل',null,[pair('تدريب','يظهر التصحيح والشرح بعد اختيار الإجابة.',tests('december-quant-practice')),pair('اختبار','تظهر الدرجة وشرح الحل بعد تسليم النموذج.',tests('december-quant-scored'))]);
  row('تدريبات ديسمبر الإضافية',null,[pair(december20Title,'التدريب أسئلة أصلية على المهارات، والاختبار أسئلة مختارة من المراجع.',december20Route())]);
  root.append(P('نماذج تدريبية من إعداد منصة الشهد، وليست أسئلة اختبار رسمية.','snote'));return;
 }
 if(Object.hasOwn(foundation,section)){
  const [title]=foundation[section],lessons=foundationRoster(section);
  document.title=title+' · منصة الشهد';
  frame(title,ar(lessons.length)+' درسًا منشورًا بالترتيب. شاهد الدرس ثم جرّب التدريب أو الاختبار الخاص به.',[...trail,['القدرات',qRoute()],[qFolderTitles[section==='quant'?qQuantFolder:qVerbalFolder],qRoute(section==='quant'?qQuantFolder:qVerbalFolder)]]);
  root.append(E('p','schips',chip('ابدأ من الدرس ١','#'+lessons[0][1])));
  const activities=await qVideoActivities(section).catch(()=>null);
  const lessonCard=([label,id,time,isNew])=>{
   const tile=videoLesson(label,id,time,activities?.[id]);tile.id=id;
   if(isNew)tile.querySelector('h3').append(' ',el('small',{class:'snote'},'جديد'));
   tile.querySelector('video')?.setAttribute('tabindex','0');return tile;
  };
  row('دروس التأسيس بالترتيب',null,lessons.map(lessonCard));
  const asked=location.hash.slice(1);if(qVideoSlug.test(asked))document.getElementById(asked)?.scrollIntoView({block:'start'});
  return;
 }

 const qTrail=[...trail,['القدرات',qRoute()]];
 if(Object.hasOwn(qTileSets,section)){
  document.title=qFolderTitles[section]+' · منصة الشهد';
  frame(qFolderTitles[section],'اختر ما تريد فتحه.',qTrail);
  root.append(E('div','q-area-deck q-area-single',qAreaPanel(section)));
  if(section===qQuantFolder)row('تجميعات جديدة',null,[pair('تجميعات جديدة · تدريب','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',tests('qud-tajmee3-practice')),pair('تجميعات جديدة · اختبار تفاعلي','٣ نماذج · ١٠٠ سؤال. تظهر الدرجة والشرح بعد التسليم.',tests('qud-tajmee3-scored')),pair('تجميعات جديدة ٢ · تدريب','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',tests('qud-tajmee3-b-practice')),pair('تجميعات جديدة ٢ · اختبار تفاعلي','نموذجان · ٣٦ و٣٥ سؤالًا. تظهر الدرجة والشرح بعد التسليم.',tests('qud-tajmee3-b-scored')),pair('تجميعات جديدة ٣ · تدريب','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',tests('qud-tajmee3-c-practice')),pair('تجميعات جديدة ٣ · اختبار تفاعلي','نموذج من ٣٨ سؤالًا في الهندسة والمجسمات. تظهر الدرجة والشرح بعد التسليم.',tests('qud-tajmee3-c-scored'))]);
  return;
 }
 for(const area of Object.keys(qTileSets))for(const group of qTileGroups){
  if(section===`${area}-${group}`)return qAreaGroup(area,group,qTrail);
 }
 if(section===qDec26Section){
  document.title=qDec26Title+' · منصة الشهد';frame(qDec26Title,qDec26Note,qTrail);
  row('المذكرة',null,[card('مذكرة الشهد ديسمبر ٢٠٢٦','تسريبات ديسمبر ٢٠٢٦ كاملة · كل سؤال يليه حلّه مع مساحة للمحاولة · ٦٥٠ صفحة.',E('div','schips',el('a',{href:'mudhakkarat-alshahd-december-2026-phone.pdf',target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح المذكرة (PDF)'),el('a',{href:'mudhakkarat-alshahd-december-2026-phone.pdf',download:'مذكرة الشهد ديسمبر 2026.pdf',class:'sbtn'},'حمّل المذكرة')))]);
  row('النماذج',null,[pair('نموذج لفظي','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('verbal')),pair('نموذج كمي','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant')),pair('تجميعات الأحد ٢٧ ديسمبر','١٦٥ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-quant-03')),pair('تدريب على تجميعات الأحد','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-quant-03')),pair('تجميعات الاثنين ٢٨ ديسمبر','١٦ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec28-quant-01')),pair('تدريب على تجميعات الاثنين','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec28-quant-01')),pair('تجميعات الثلاثاء ٢٩ ديسمبر','١٢٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec29-quant-01')),pair('تدريب على تجميعات الثلاثاء','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec29-quant-01')),pair('تسريبات ٢٧ ديسمبر · كمي','٨ أسئلة · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-14')),pair('تدريب على تسريبات ٢٧ ديسمبر · كمي','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-14')),pair('تسريبات ٢٧ ديسمبر · لفظي','١١ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('verbal',false,'qud-dec26-verbal-03')),pair('تدريب على تسريبات ٢٧ ديسمبر · لفظي','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('verbal',true,'qud-dec26-verbal-03')),pair('إضافات ديسمبر','٣١ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-01')),pair('تدريب على إضافات ديسمبر','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-01')),pair('إضافات ديسمبر ٢','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-02')),pair('تدريب على إضافات ديسمبر ٢','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-02')),pair('إضافات ديسمبر ٣','٢٩ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-03')),pair('تدريب على إضافات ديسمبر ٣','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-03')),pair('إضافات ديسمبر ٤','٣٢ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-04')),pair('تدريب على إضافات ديسمبر ٤','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-04')),pair('إضافات ديسمبر ٥','٣٣ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-05')),pair('تدريب على إضافات ديسمبر ٥','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-05')),pair('إضافات ديسمبر ٦','٣٣ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-06')),pair('تدريب على إضافات ديسمبر ٦','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-06')),pair('إضافات ديسمبر ٧','٣١ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-07')),pair('تدريب على إضافات ديسمبر ٧','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-07')),pair('إضافات ديسمبر ٨','٢٨ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-08')),pair('تدريب على إضافات ديسمبر ٨','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-08')),pair('إضافات ديسمبر ٩','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-09')),pair('تدريب على إضافات ديسمبر ٩','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-09')),pair('إضافات ديسمبر ١٠','٢٧ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-10')),pair('تدريب على إضافات ديسمبر ١٠','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-10')),pair('إضافات ديسمبر ١١','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-11')),pair('تدريب على إضافات ديسمبر ١١','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-11')),pair('إضافات ديسمبر ١٢','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-12')),pair('تدريب على إضافات ديسمبر ١٢','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-12')),pair('إضافات ديسمبر ١٣','٣٠ سؤالًا · تظهر الدرجة والشرح بعد التسليم.',qDec26Quiz('quant',false,'qud-dec26-idafat-13')),pair('تدريب على إضافات ديسمبر ١٣','تحقّق من إجابتك واقرأ الشرح بعد كل محاولة، دون درجة.',qDec26Quiz('quant',true,'qud-dec26-idafat-13'))]);return;
 }
 if(section===qMixed){
  document.title='نماذج كمي ولفظي معًا · منصة الشهد';
  frame('نماذج كمي ولفظي معًا','نماذج تدريبية تجمع النوعين في مكان واحد.',qTrail);
  row('النماذج المشتركة',null,qMixedTests());row('نماذج سابقة',null,[qLegacyTests()]);return;
 }
 if(!Object.hasOwn(qSections,section)){
  document.title='القدرات · منصة الشهد';
  frame('القدرات','اختر الكمي أو اللفظي، ثم افتح الشرح أو النماذج التي تحتاجها.',trail);
  row('سؤال التحدي',null,[pair('تحدي اليوم','خمسة أسئلة قصيرة · تظهر الإجابة والشرح بعد كل سؤال.',hub({track:'quiz',bank:'daily'}))]);
  root.append(E('div','q-area-deck',qAreaPanel(qQuantFolder),qAreaPanel(qVerbalFolder)));
  root.append(E('details','q-start-path',E('summary',null,'ابدأ من هنا · مسار القدرات'),E('div','sgrid',qPathCards())));
  row('نماذج مشتركة ومصادر إضافية',null,[pair(qDec26Title,qDec26Note,qDec26Route()),pair('نماذج كمي ولفظي معًا','نماذج تجمع النوعين في الاختبار نفسه.',qRoute(qMixed)),...['videos','booklets'].map(k=>pair(qSections[k],null,qRoute(k)))]);return;
 }
 frame(qSections[section],'القدرات العامة',qTrail);
 if(section==='interactive'){row('كمي',null,[decemberCard(),...qQuantTestsWithCompact(),qNewScored()]);row('لفظي',null,[pair(banks.verbal,null,tests('verbal'))]);row('كمي ولفظي',null,qMixedTests());row('نماذج سابقة',null,[qLegacyTests()]);return;}
 if(section==='practice'){
  row('كمي',null,[decemberCard(),qCompactPracticeCard()]);row('لفظي',null,[qVerbalSkills(),qPracticeLink('verbal')]);return;
 }
 row('كورسات التأسيس',null,foundationLinks());
 const clips=(await load('library-videos')).filter(x=>x.group==='qudurat');
 row('شروحات القدرات',null,clips.map(x=>card(x.title,x.desc,external('شاهد على يوتيوب',x.url))));
}
const mawLevels={1:'موهبة ١',2:'موهبة ٢',3:'موهبة ٣'};
const mawLevelInfo={
 1:['الثالث والرابع والخامس الابتدائي','تمهيدي · ملاحظة الأنماط، والتصنيف، والاستدلال اللفظي والمكاني المباشر.','٢٠ إلى ٢٥ دقيقة','١٦'],
 2:['السادس الابتدائي والأول والثاني المتوسط','متوسط · ربط أكثر من خطوة، وتفسير العلاقات، وتطبيق الاستدلال العلمي.','٢٥ إلى ٣٠ دقيقة','٢٤'],
 3:['الثالث المتوسط والأول الثانوي','متقدم · فهم نصوص واستنتاجات أطول، ومسائل مكانية وميكانيكية متعددة الخطوات.','٦٠ دقيقة','٣٠']
};
const mawOfficial='https://www.mawhiba.sa/services/the-national-program-for-gifted-identification/';
const mawDomainNames=['الاستدلال اللغوي وفهم المقروء','الاستدلال الرياضي والمكاني','الاستدلال العلمي والميكانيكي','المرونة العقلية'];
const mawGuidedBank='m3-guided-90',mawJimBank='m3-shamil-jim',mawDalBank='m3-shamil-dal';
const mawSessions=k=>/^m([123])-session-([1-4])$/.exec(k);
function mawGuide(level){const [grade,skills,time,n]=mawLevelInfo[level];return [
  card('الصفوف المستهدفة: '+grade,skills),
  card('ابدأ بجلسة قصيرة','الوقت المقترح على المنصة: '+time+' لكل جلسة من '+n+' سؤالًا. هذا وقت تدريب، وليس مدة المقياس الرسمي.'),
  card('متى تنتقل داخل التدريب؟','اقتراح للمذاكرة: إذا حققت ٨٠٪ أو أكثر في كل مجال وراجعت أخطاءك، جرّب النموذج الكامل لمستواك. الانتقال بين مستويات المقياس يتبع صفّك، وليس نتيجة هذه التدريبات.',external('شروط البرنامج على موقع موهبة',mawOfficial))
 ];}

const mawRoute=(level)=>hub(level?{track:'mawhiba',level}:{track:'mawhiba'});
const mawPrepRoute=()=>hub({track:'mawhiba',level:3,section:'prep10'});
function mawPrepLanding(trail){
 frame('موهبة ٣ · استعداد في ١٠ أيام','ابدأ بنموذج تدريب واختر إجابتك. يمكنك التحقّق بعد المحاولة أو إظهار الحل عند الحاجة. هذا برنامج مقترح، وليس وصفًا للاختبار الرسمي.',[...trail,['الموهبة',mawRoute()],['موهبة ٣',mawRoute(3)]]);
 row('ابدأ التدريب · روايات الطلاب','النموذجان اللفظيان أسئلة أصلية على مهارات وردت في روايات طلاب. يُعرض الحل بعد التحقّق أو عند طلبه، ولا تُحسب درجة.',[
  card('تدريب لفظي · النموذج أ','١٠ أسئلة على التناظر والإكمال والخطأ السياقي وفهم المقروء.',chip('ابدأ النموذج أ',tests('m3-prep10-verbal'))),
  card('تدريب لفظي · النموذج ب','١٠ أسئلة موازية بصياغة جديدة وقطعة مقروءة ببيانات مختلفة.',chip('ابدأ النموذج ب',tests('m3-prep10-verbal-b'))),
  card('تسريبات 2026 · خمس مجموعات أخرى','٥٦ سؤالًا على مهارات متنوعة. بعض الأسئلة مبنية على روايات طلاب.',chip('افتح مجموعات 2026',tests('m3-prep10-tasribat-2026'))),
 ]);
 row('تدريب منصة الشهد · أسئلة أصلية','نموذجان، في كل واحد ١٦ سؤالًا على المجالات الأربعة. الدرجة للتدريب فقط، وليست درجة مقياس موهبة.',[
  pair('نماذج التشخيص','ابدأ بالنموذج أ للتشخيص، واترك النموذج ب حتى اليوم الثامن. تظهر الدرجة والحلول بعد التسليم.',tests('m3-prep10-scored')),
  pair('راجع بالأجوبة المشروحة','حلّ مجددًا بعد تسليم النموذج، واكتب سبب كل خطأ قبل قراءة الحل.',tests('m3-prep10-practice')),
 ]);
 row('خطة الأيام العشرة','يكفي في معظم الأيام ٢٠ إلى ٣٠ دقيقة. الوقت مقترح للتدريب، ولا يمثّل زمن المقياس.',[
  card('اليوم ١ · قياس البداية','حلّ النموذج أ دون مساعدة. بعد التسليم، سجّل درجات المجالات وأسباب الأخطاء.'),
  card('اليومان ٢ و٣ · القراءة والمرونة','أعد حل أخطاء القراءة أولًا باستشهاد من النص، ثم جرّب النموذج اللفظي أ أو ب. في اليوم الثالث، ارسم جدولًا للقيود أو جرّب طريقة ثانية قبل فتح الشرح.'),
  card('اليومان ٤ و٥ · الرياضي والمكاني','في اليوم الرابع، راجع النسب والزمن. في اليوم الخامس، ارسم شبكة وجرّب الدوران في الاتجاهين؛ تحقّق من موقع كل خانة.'),
  card('اليومان ٦ و٧ · العلمي والميكانيكي','ارسم التروس ومسار الحبل قبل الحساب في اليوم السادس. في اليوم السابع، حدّد المتغير الذي تغيّره وما الذي تثبّته، ثم راجع الحلول.'),
  card('اليومان ٨ و٩ · قياس التقدّم','حلّ النموذج ب دون مساعدة في اليوم الثامن. في اليوم التاسع، قارن نتيجة كل مجال بالنموذج أ وأعد أكثر سؤالين أوقعاك في الخطأ.'),
  card('اليوم ١٠ · مراجعة خفيفة','راجع ملاحظاتك والأخطاء التي تكررت. تجنّب نموذجًا طويلًا في آخر لحظة وتأكد من تعليمات موعدك.'),
 ]);
 row('أمثلة منشورة من مؤسسة موهبة','هذه روابط خارجية لنماذج تجريبية منشورة من موهبة، وليست أوراق اختبار فعلية أو أسئلة من منصة الشهد. جرّب اللغة المسجّل بها الطالب.',[
  card('المستوى الثالث · عربي','يفتح نموذج موهبة التجريبي على Microsoft Forms.',external('افتح النموذج العربي','https://forms.office.com/r/Ah6a5aKxEr')),
  card('المستوى الثالث · English','يفتح نموذج موهبة التجريبي باللغة الإنجليزية.',external('افتح النموذج الإنجليزي','https://forms.office.com/r/xjDKYWd8B9')),
  card('عن المقياس','تعرّف على الفئة المستهدفة ومجالات المقياس من موقع موهبة.',external('معلومات البرنامج','https://www.mawhiba.sa/discover-mawhiba/programs/national-program-for-gifted-identification/national-program-for-gifted-identification/')),
 ]);
}
const mawVideos={1:['أنماط الأشكال: أين تتكرّر المجموعة؟','mawhiba-patterns-level-1','٣:٠٠'],2:['البكرات: كيف نقرأ الرسم؟ · خيطان يحملان الحمل','mawhiba-pulleys-level-2','٢:٢٩'],3:['البكرات: كيف نقرأ الرسم؟ · تحدّي الخيوط الثلاثة','mawhiba-pulleys-level-3','٤:٢٩']};
const mawNext={1:['الاستنتاج من النص: ماذا يفهم القارئ؟','mawhiba-inference-level-1','١:٥٢'],2:['المسار الأسرع: لماذا لا نعدّ المحطات؟','mawhiba-fastest-route-level-2','١:٥٦'],3:['الشرط اللازم: ماذا نستطيع أن نجزم؟','mawhiba-necessary-condition-level-3','١:٤٨']};
const mawThird={1:['كيف نجعل التجربة عادلة؟','mawhiba-fair-test-level-1','١:٤٤'],2:['أي نظام بكرات يحقّق الشرطين؟','mawhiba-pulley-constraints-level-2','١:٥٦'],3:['التروس على مرحلتين','mawhiba-compound-gears-level-3','٢:٠٤']};
const mawFourth={1:["الانعكاس في المرآة: المكان والاتجاه", "mawhiba-mirror-reflection-level-1", "١:٤٢"],2:["البكرات: ما الذي يرتفع؟", "mawhiba-moving-pulley-weight-level-2", "١:٥٨"],3:["البكرات: من القوة المثالية إلى القياس", "mawhiba-pulley-efficiency-level-3", "٢:٠٨"]};
const mawFifth={1:['عدّ المكعبات: فكّر في الطبقات','mawhiba-count-cube-layers-level-1','١:٣٨'],2:['البكرة الثابتة: ما قوة الحامل؟','mawhiba-fixed-pulley-support-level-2','١:٤٦'],3:['البكرات على مرحلتين: حبلان مستقلان','mawhiba-cascaded-pulleys-level-3','٢:١٧']};
const mawSixth={1:['نرتّب الأشكال بشرطين','mawhiba-two-rule-sorting-level-1','١:٤٠'],2:['البكرة والميزان: هل تتغيّر القراءة؟','mawhiba-pulley-floor-scale-level-2','١:٥٥'],3:['البكرات: هل يعمل الشد كله إلى أعلى؟','mawhiba-angled-rope-support-level-3','١:٥٥']};
const mawSeventh={"1":["شبكة المكعّب: أيّ وجه يقابله؟","mawhiba-cube-net-opposites-level-1","١:٤٩"],"2":["البكرة الثابتة: أيّ الصندوقين يهبط؟","mawhiba-pulley-two-hanging-boxes-level-2","٢:٠٢"],"3":["البكرات: ماذا يحدث إذا تحرّك طرفا الحبل؟","mawhiba-pulley-two-moving-ends-level-3","٢:٠٨"]};
const mawEighth={"1":["اتجاه السهم بعد ربع دورة","mawhiba-quarter-turns-level-1","١:٤٣"],"2":["كيف يقرأ الميزان الزنبركي شدّ الحبل؟","mawhiba-inline-spring-scale-level-2","١:٥٤"],"3":["البكرة المتحرّكة والثقل الموازن","mawhiba-movable-pulley-counterweight-level-3","٢:٢١"]};
async function mawLanding(){
 root.classList.add('maw-landing');
 const level=Number(Q.get('level')), trail=[['مكتبة التعلّم',gradeRoute()]];
 if(!Object.hasOwn(mawLevels,level)){
  frame('الموهبة','ابدأ بالمستوى المناسب لصفّك، ثم درّب كل مجال في جلسة قصيرة قبل النموذج الكامل.',trail);
  row('مستويات الموهبة','الصفوف حسب برنامج موهبة. مستوى الصعوبة والوقت هنا إرشاد للتدريب على المنصة.',[1,2,3].map(n=>{const [grade,skills,time]=mawLevelInfo[n];return card(mawLevels[n]+' · '+grade,skills+' الوقت المقترح للجلسة: '+time+'.',chip('افتح '+mawLevels[n],mawRoute(n)));}));
  root.append(external('شروط البرنامج على موقع موهبة',mawOfficial));return;
 }
 frame(mawLevels[level],[1,2,3].includes(level)?'تدريبات بتصحيح فوري واختبارات تظهر درجتها بعد التسليم.':'تدريبات بتصحيح فوري بعد كل محاولة.',[...trail,['الموهبة',mawRoute()]]);
 if(level===3&&Q.get('section')==='prep10')return mawPrepLanding(trail);
 row('كيف تبدأ؟',null,mawGuide(level));
 row('جلسات قصيرة بحسب المجال','كل جلسة جزء مستقل من أحد النماذج الكاملة: اختر نموذجًا، ثم راجع درجة هذا المجال وإجاباته بعد التسليم.',mawDomainNames.map((name,i)=>card(name,mawLevelInfo[level][3]+' سؤالًا · الوقت المقترح: '+mawLevelInfo[level][2]+'.',chip('ابدأ جلسة '+name,tests(`m${level}-session-${i+1}`)))));

 if(level===3)row('استعداد في ١٠ أيام',null,[card('موهبة ٣ · نماذج وتدريبات العشرة أيام','ابدأ بالنموذجين اللفظيين أو بالمجموعات الخمس المتنوعة، ثم راجع خطة الأيام العشرة.',chip('افتح تدريبات العشرة أيام',mawPrepRoute()))]);
 if(level===3)row('نموذج موهبة المستوى الثالث · ملفات PDF','إعداد الأستاذ عصام جاد · محاكاة تدريبية، وليست اختبارًا رسميًا.',[pair('نموذج اختبار','١٢٠ سؤالًا · ٤ أجزاء · ١٥ صفحة (PDF).',mu+'mawhiba-level3-shamil-jim-model.pdf'),pair('نموذج الإجابة والشرح الكامل','إجابات الأسئلة الـ١٢٠ مع الشرح · ١٤ صفحة (PDF).',mu+'mawhiba-level3-shamil-jim-answer-key.pdf'),pair('تدريب: التروس والبكرات','تدريب موهبة المستوى الثالث · ١٢ صفحة (PDF).',mu+'mawhiba-level3-gears-pulleys-practice.pdf'),pair('تدريب التروس والبكرات: أسئلة','٤٠ سؤالًا في البكرات والتروس والعجلات · PDF.',mu+'mawhiba-level3-pulleys-gears-questions.pdf'),pair('تدريب التروس والبكرات: إجابات','نموذج الإجابة والشرح الكامل · PDF.',mu+'mawhiba-level3-pulleys-gears-answers.pdf'),pair('النموذج الثاني: أسئلة','نموذج أصعب · ١٢٠ سؤالًا · ١٦٨ دقيقة · PDF.',mu+'mawhiba-level3-model2-questions.pdf'),pair('النموذج الثاني: إجابات','نموذج الإجابة والشرح الكامل · PDF.',mu+'mawhiba-level3-model2-answers.pdf')]);
 if(level===3)row('النماذج الشاملة · المستوى الثالث','تدريب على المجالات الأربعة، وليس اختبارًا رسميًا.',[pair('تدريبان بوقت وتصحيح مشروح','١٢٠ سؤالًا في كل نموذج · ٩٠ دقيقة · الإجابة والشرح بعد التحقق من كل سؤال.',tests(mawGuidedBank)),pair('اختبار شامل ج','١٢٠ سؤالًا · ١٦٨ دقيقة · الإجابة والشرح بعد التحقق من كل سؤال.',tests(mawJimBank)),pair('نموذج دال','١٢٠ سؤالًا · ١٦٨ دقيقة · أسئلة أصعب مع تصحيح مشروح.',tests(mawDalBank))]);
 if(level===3)row('النماذج الكاملة · المستوى الثالث',null,[pair('موهبة ٣ · النماذج الكاملة','نماذج تدريبية · ١٢٠ سؤالًا في ١٦٨ دقيقة · الدرجة بعد التسليم.',tests('m3-full'))]);
 if(level===3){row('النماذج الجديدة · المستوى الثالث','أول ثلاثة نماذج في كل قسم للبكرات والتروس فقط.',[pair('التدريبات','١٠ نماذج · من ٤٧ إلى ٥٠ سؤالًا حسب النموذج · تصحيح فوري.',tests('m3new-practice')),pair('الاختبارات التفاعلية','١٠ نماذج · ٥٠ سؤالًا لكل نموذج · الدرجة بعد التسليم.',tests('m3new-scored'))]);}
 if(level===1)row('النماذج الكاملة · المستوى الأول',null,[pair('موهبة ١ · النماذج الكاملة','نماذج تدريبية · ٦٤ سؤالًا في ١٠٣ دقائق · الدرجة بعد التسليم.',tests('m1-full'))]);
 if(level===1){row('النماذج الجديدة · المستوى الأول','أول نموذجين في كل قسم للبكرات والتروس فقط.',[pair('التدريبات','١٠ نماذج · من ٤٠ إلى ٤٩ سؤالًا حسب النموذج · تصحيح فوري.',tests('m1new-practice')),pair('الاختبارات التفاعلية','١٠ نماذج · من ٣٩ إلى ٤٩ سؤالًا حسب النموذج · الدرجة بعد التسليم.',tests('m1new-scored'))]);}
 if(level===2)row('النماذج الكاملة · المستوى الثاني',null,[pair('موهبة ٢ · النماذج الكاملة','نماذج تدريبية · ٩٦ سؤالًا في ١٢٠ دقيقة · الدرجة بعد التسليم.',tests('m2-full'))]);
 if(level===2){row('النماذج الجديدة · المستوى الثاني','أول نموذجين في كل قسم للبكرات والتروس فقط.',[pair('التدريبات','١٠ نماذج · من ٤٨ إلى ٥٠ سؤالًا حسب النموذج · تصحيح فوري.',tests('m2new-practice')),pair('الاختبارات التفاعلية','١٠ نماذج · ٥٠ سؤالًا لكل نموذج · الدرجة بعد التسليم.',tests('m2new-scored'))]);}
 const data=(await load('mawhiba-practice-bank')).levels[level-1];const entries=data.sets.map((s,j)=>pair('المجموعة '+ar(j+1),'٢٥ سؤالًا مع تصحيح فوري.',tests(`m${level}p${j+1}`)));
 if(level===1)entries.push(pair(banks.maw1,'النماذج المتاحة حاليًا.',tests('maw1')));if(level!==3)entries.push(card('نماذج من الكتب','تُضاف بعد استلام الكتب وتجهيز الأسئلة.'));row('المجموعات السابقة',null,entries);
 if(mawVideos[level])row('فيديوهات التأسيس',null,[videoLesson(...mawVideos[level]),videoLesson(...mawNext[level]),videoLesson(...mawThird[level]),videoLesson(...mawFourth[level]),videoLesson(...mawFifth[level]),videoLesson(...mawSixth[level]),videoLesson(...mawSeventh[level]),videoLesson(...mawEighth[level])]);
 if(level===3){const m=(await load('library-videos')).filter(x=>x.group==='mawhiba');if(m.length)row('فيديوهات الموهبة',null,m.map(v=>card(v.title,v.desc,external('شاهد على يوتيوب',v.url))));}
}
function subjects(){frame('المواد','اختر المادة أولًا، ثم المرحلة والصف والفصل الدراسي الأول.');row('المواد الدراسية',null,[pair('الرياضيات','المجلدات والمراجعات والاختبارات المتاحة.',hub({track:'math'}))]);root.append(P('لم تُنقل مواد دراسية أخرى من الملفات المتاحة. لا نعرض مجلدات غير مكتملة على أنها جاهزة.','snote'));}
async function mathLanding(){const country=Q.get('country')==='eg'?'eg':'sa',st=Q.get('stage'),g=Number(Q.get('grade')),T=Q.get('term')==='1';const math=hub({track:'math'}),path=[['المواد',main()],['الرياضيات',math]];
 const names=country==='eg'?{1:'أول إعدادي مصري',2:'ثاني إعدادي مصري',3:'ثالث إعدادي مصري'}:gradeLabels; const avail=country==='eg'?(st==='middle'?[1,2,3]:[]):stages[st]?.[1]||[];const route=(next)=>hub({track:'math',country,...next});
 frame(T&&avail.includes(g)?names[g]+' · '+term:'الرياضيات','اختر المنهج، ثم الفصل الدراسي، ثم المرحلة، ثم الصف.',path);
 row('أحدث ما أُضيف',null,[pair('النماذج الوزارية ٢٠٢٧','الثالث المتوسط · ١٠ نماذج · ٤٠ سؤالًا لكل نموذج.',hub({track:'quiz',bank:'c9-ministry-2027-practice'})),pair('الاختبارات المعيارية ٣ و٤ و٥','الثاني المتوسط · ٥٠ سؤالًا لكل اختبار.',hub({track:'grades',stage:'middle',term:1,grade:8})),pair('محاكاة الاختبارات المركزية ٢٠٢٧','٦ نماذج · ٤٠ سؤالًا · تصحيح فوري بعد كل سؤال.',hub({track:'quiz',bank:'sim-central-2027-practice'}))]);
 root.append(E('div','schips',A('المنهج السعودي',hub({track:'math',country:'sa'}),country==='sa'?'sbtn primary':'sbtn'),A('المنهج المصري',hub({track:'math',country:'eg'}),country==='eg'?'sbtn primary':'sbtn')));
 if(!Q.has('country'))return;
 if(country==='eg'&&!st&&!g){
  const egT=Q.get('term');
  root.append(E('h2',null,'الفصل الدراسي'),E('div','schips',[1,2].map(t=>A(terms[t],route({term:t}),String(t)===egT?'sbtn primary':'sbtn'))));
  if(egT==='2'){root.append(E('p','snote','قريباً · المحتوى قيد الإعداد. المتاح الآن هو الفصل الدراسي الأول.'));return;}
  if(egT==='1'){
   root.append(E('h2',null,'المرحلة التعليمية'),E('div','schips',[['primary','المرحلة الابتدائية'],['middle','المرحلة المتوسطة (الإعدادية)'],['secondary','المرحلة الثانوية']].map(([id,n])=>A(n,egPart('arabic',{stage:id,term:1}),'sbtn'))));
   root.append(E('h2',null,'القسم'),E('div','schips',A('القسم العربي',egPart('arabic',{term:1}),'sbtn'),A('قسم اللغات',egPart('languages',{term:1}),'sbtn'),A('البكالوريا المصرية',ebRoute(),'sbtn')));
   return;
  }
  return;
 }
 if(!T){root.append(E('h2',null,'الفصل الدراسي'),E('div','schips',A(term,route({term:1}),'sbtn')));return;}
 if(!st){root.append(E('h2',null,'المرحلة التعليمية'),E('div','schips',(country==='eg'?['middle']:Object.keys(stages)).map(id=>A(country==='eg'?'المرحلة الإعدادية':stages[id][0],route({stage:id,term:1}),'sbtn'))));return;}
 if(!avail.includes(g)){root.append(E('h2',null,'الصف'),E('div','schips',avail.map(v=>A(names[v],route({stage:st,grade:v,term:1}),'sbtn'))));return;}
 if(!T){root.append(E('h2',null,'الفصل الدراسي'),E('div','schips',A(term,route({stage:st,grade:g,term:1}),'sbtn')));return;};
 if(country==='eg'){const lessons=await load('egypt-books');const book=lessons[g-1]; const entries=book?.sourceUrl?[card('كتاب الرياضيات · نسخة الطالب',null,external('افتح الكتاب',book.sourceUrl))]:[];if(verifiedEgyptPrepT1.includes(g)){entries.push(pair('نماذج الرياضيات للفصل الأول','10 تفاعلية و10 تدريبية · 30 سؤالًا في كل نموذج.',egRoute({stage:'middle',term:1,grade:g})));entries.push(pair('النماذج الشاملة السابقة','3 نماذج · 40 سؤالًا في كل نموذج.',tests('eg'+g)));}else entries.push(pair('اختبارات رياضيات تفاعلية','نماذج تدريبية مع تصحيح بعد التسليم.',tests('eg'+g)));if(g===3)entries.push(pair('نماذج استرشادية في الرياضيات','10 نماذج في 40 صفحة · نسخة الطالب',mu+'egypt-prep3-term1-math-practice-models.pdf'));row('ملفات المنهج المصري',null,entries);return;}
 if(T&&((st==='secondary'&&(g===10||g===11))||(st==='middle'&&g===9)))root.append(E('div','sgrid sfolders',[exam2027Card(g)]));
 const rows=[];if(verifiedSaudiSecondaryT1.includes(g)){rows.push(pair('نماذج الرياضيات للفصل الأول',(g===12?'10 تفاعلية و10 تدريبية · 29 أو 30 سؤالًا حسب النموذج.':'10 تفاعلية و10 تدريبية · 30 سؤالًا في كل نموذج.'),gradeRoute({stage:'secondary',term:1,grade:g})));if(g===10)rows.push(pair('النماذج المشتركة السابقة','10 نماذج سابقة · 29 أو 30 سؤالًا حسب النموذج.',tests('sa10')));}else if([8,9].includes(g)){rows.push(pair('نماذج الرياضيات للفصل الأول','١٠ تفاعلية و١٠ تدريبية · ٣٠ سؤالًا في كل نموذج.',gradeRoute({stage:'middle',term:1,grade:g})));rows.push(pair('النماذج المشتركة السابقة','٢٠ نموذجًا سابقًا · ٤٠ سؤالًا لكل نموذج.',tests('sa'+g)));}else if(verifiedSaudiPrimaryT1.includes(g)){rows.push(pair('نماذج الرياضيات للفصل الأول',(g===6?'١٠ تفاعلية و١٠ تدريبية · ٢٩ أو ٣٠ سؤالًا حسب النموذج.':'١٠ تفاعلية و١٠ تدريبية · ٣٠ سؤالًا في كل نموذج.'),gradeRoute({stage:'primary',term:1,grade:g})));rows.push(pair('النماذج المشتركة السابقة',(g===4?'٢٠ نموذجًا أصليًا · من ٣٨ إلى ٤٠ سؤالًا لكل نموذج.':g===5?'٢٠ نموذجًا أصليًا · ٤٠ سؤالًا لكل نموذج.':'١٠ نماذج أصلية · ٣٠ سؤالًا لكل نموذج.'),tests('sa'+g)));}else if(g<=10)rows.push(pair('نماذج الرياضيات التفاعلية','اختبارات تدريبية مع تصحيح بعد التسليم.',tests('sa'+g)));
 if([3,4,5,6,7,8,9].includes(g))rows.push(pair('الوحدات · الاختبارات المركزية ١٤٤٧','نماذج تدريبية أصلية وروابط التجميع حسب الصف.',hub({track:'central',grade:g})));
 if([3,4,5,6,9,10].includes(g)){for(const [a,t] of [['notes','مذكرة مراجعة'],['a','النموذج الورقي الأول'],['b','النموذج الورقي الثاني']])rows.push(pair(t,'ملف الطالب (PDF).',mu+`g${g}-${a}.pdf`));}
 if(g===10)rows.push(pair('أسئلة من كتاب الطالب','4 صفحات · 66 سؤالًا مع مرجع كل سؤال في الكتاب (PDF).',mu+'g10-book-questions.pdf'));
 if(g===10)rows.push(pair('اختبار 1-1 · النموذج الأول','9 صفحات · 46 سؤالًا · 90 دقيقة (أسئلة فقط).',mu+'g10-model-1.pdf'));
 if(g===11)rows.push(pair('مراجعة نهائية · الأسئلة وحلولها','١٠ صفحات · أسئلة محلولة على وحدات الفصل الأول بخطوات الحل.',mu+'g11-final-review.pdf'));
 if(g===7)rows.push(pair('مراجعة عامة للكتاب','١٢ صفحة و١١٧ سؤالًا · نسخة الطالب.',hub({track:'review'})));
 if(g===8){rows.push(card('مراجعة الصف الثاني المتوسط','القائمة المرتبة لفيديوهات الشرح.',external('افتح قائمة يوتيوب',chapterUrl)));rows.push(card('مذكرة المراجعة الشاملة','كتاب الطالب.',external('افتح المذكرة','https://drive.google.com/file/d/1_28G5v_DbazITPmu097wLw_CxG1mDa2h/view?usp=sharing')));}
 const books=await saBookCards(g,1);if(books.length)row('كتاب الرياضيات',null,books);
 if(rows.length) row('موارد '+names[g],null,rows);else root.append(P('لا توجد ملفات موثقة لهذا الصف في المواد المتاحة بعد.','snote'));
}
const verifiedSaudiPrimaryT1=[1,2,3,4,5,6];
const verifiedSaudiSecondaryT1=[10,11,12];
const terms={1:'الفصل الدراسي الأول',2:'الفصل الدراسي الثاني'};
const activeSchoolTerm=1;
const gradeRoute=(o={})=>hub({track:'grades',...o});
const standard26Route=()=>gradeRoute({stage:'middle',term:1,grade:8,section:'standardized'});
const standard26Title='الاختبارات المعيارية';
const noMaterials='لا توجد مواد منشورة لهذا الصف والفصل في هذا القسم بعد.';
async function saBookCards(g,t){
 if(g<1||g>11||t!==activeSchoolTerm)return [];
 try{const books=(await load('sa-official-textbooks'))[`${g}-${t}`]??[];
 return books.map(b=>card('كتاب الرياضيات للطالب · الجزء '+(b.part===1?'الأول':'الثاني'),(b.track?b.track+' · ':'')+'الطبعة '+(g>=10?String(b.edition):ar(b.edition))+' هـ · وزارة التعليم السعودية'+(b.needsAccount?' · يُفتح من منصة مدرستي بحساب الطالب':''),external(b.needsAccount?'افتح خدمة مقرراتي في مدرستي':'افتح الكتاب من مدرستي',b.url)));
 }catch{return [];}
}
let grade8ReviewModule;
const grade8ReviewLoad=()=>grade8ReviewModule??=(import('./grade8-review.js?v=chapter-board-1-copy-dec24').then(m=>m.createGrade8Review({root,ar,el,E,B,A,P,hub,frame,load,classic})));
const secondaryReviewBank=k=>/^sareview(10|11|12)-c[1-4]-(?:practice|scored)$/.test(k);
let secondaryReviewModule;
const secondaryReviewLoad=()=>secondaryReviewModule??=Promise.all([import('./secondary-review.js?v=2-notation-dec22-copy-dec24'),grade8ReviewLoad()]).then(([m,board])=>m.createSecondaryReview({root,el,E,B,A,P,hub,frame,load,board}));
const grade8ReviewBank=k=>/^r8t1-(?:chapter[1-5]-(?:practice|scored)|(?:trial|final)[12])$/.test(k);
const grade9Chapters=[['01','الفصل الأول','المعادلات الخطية'],['02','الفصل الثاني','العلاقات والدوال الخطية'],['03','الفصل الثالث','الدوال الخطية'],['04','الفصل الرابع','المتباينات الخطية'],['05','الفصل الخامس','أنظمة المعادلات الخطية']];
const grade9ChapterBank=k=>/^sa9t1-c0[1-5]-(practice|scored)$/.test(k);
const grade9ChapterEntries=practice=>grade9Chapters.map(([n,chapter,title])=>pair(title,(practice?'تدريبان':'اختباران')+' · '+chapter+' من الكتاب · '+(n==='02'?'٢٩':n==='04'?'١٩':n==='05'?'٢١':'٣٠')+' سؤالًا لكل نموذج وسبورة للحل. '+(practice?'تحقّق من إجابتك بعد المحاولة.':'تظهر الدرجة والشرح بعد التسليم.'),tests(`sa9t1-c${n}-${practice?'practice':'scored'}`)));
const grade7TermOne=()=>gradeRoute({stage:'middle',term:1,grade:7});
const grade7Folder=(section)=>gradeRoute({stage:'middle',term:1,grade:7,section});
const gradeFolderSpecs={
 lessons:['شرح المنهج','افتح شروحات المنهج حسب الترتيب.'],
 practice:['تدريبات على المنهج','تدرّب وتحقّق من إجابتك بعد المحاولة.'],
 interactive:['اختبارات تفاعلية','افتح الاختبارات التي تظهر درجتها بعد التسليم.']
};
function gradeFolders(view,makeRoute,back,trail,gradeTitle,data,onlyFilled=false){
 if(!Object.hasOwn(gradeFolderSpecs,view)){
  const hasContent=section=>(data[section]??[]).some(([,items])=>items.length);
  const items=Object.entries(gradeFolderSpecs).filter(([section])=>(!onlyFilled&&section!=='lessons')||hasContent(section)).map(([section,[title,desc]])=>pair(title,desc,makeRoute(section)));
  root.append(stageMap());
  root.append(E('div','sgrid sfolders',items));return false;
 }
 frame(gradeFolderSpecs[view][0],gradeTitle,[...trail,[gradeTitle,back]]);
 const groups=data[view]??[];
 if(!groups.some(([,items])=>items.length)){
  const alternative=['practice','interactive'].find(section=>(data[section]??[]).some(([,items])=>items.length));
  if(view==='lessons'&&alternative)root.append(P('الشرح قيد الإعداد. يمكنك حل الأسئلة المتاحة الآن.','snote'),chip(alternative==='practice'?'جرّب تدريبات هذا الصف':'افتح اختبارات هذا الصف',makeRoute(alternative)));
  else root.append(P(noMaterials,'snote'));
  return true;
 }
 for(const [title,items] of groups)if(items.length)row(title,null,items);
 return true;
}
const stageMapSteps=[['١','1','افهم الشرح','فيديو قصير يوضّح الفكرة'],['٢','2','تدرّب','أسئلة بتصحيح بعد كل محاولة'],['٣','3','اختبر نفسك','اختبار يقيس مستواك ودرجتك']];
const stageMap=()=>{
 const wrap=E('div','sstage-map'),list=E('ol','sstage-list');
 wrap.append(E('p','sstage-title','مسارك في هذا الصف'));
 const western=Number(Q.get('grade'))>=10;
 for(const [an,wn,t,d] of stageMapSteps){const li=E('li','sstage-step');li.append(E('span','sstage-num',western?wn:an),E('strong','sstage-name',t),E('span','sstage-desc',d));list.append(li);}
 wrap.append(list);return wrap;
};
const grade7Lessons={
 '01':[['01','الخطوات الأربع لحل المسألة'],['02','القوى والأسس'],['03','ترتيب العمليات'],['04','استراتيجية حل المسألة: التخمين والتحقق'],['05','الجبر: المتغيرات والعبارات الجبرية'],['06','الجبر: المعادلات'],['07','الجبر: الخصائص'],['08','الجبر: المعادلات والدوال']],
 '02':[['01','الأعداد الصحيحة والقيمة المطلقة'],['02','مقارنة الأعداد الصحيحة وترتيبها'],['03','المستوى الإحداثي'],['04','جمع الأعداد الصحيحة'],['05','طرح الأعداد الصحيحة'],['06','ضرب الأعداد الصحيحة'],['07','استراتيجية حل المسألة: البحث عن نمط'],['08','قسمة الأعداد الصحيحة']],
 '03':[['01','كتابة العبارات الجبرية والمعادلات'],['02','معادلات الجمع والطرح'],['03','معادلات الضرب'],['04','استراتيجية حل المسألة: الحل عكسيًّا'],['05','المعادلات ذات الخطوتين'],['06','القياس: المحيط والمساحة'],['07','التمثيل البياني للدوال']],
 '04':[['01','النسبة'],['02','المعدل'],['03','القياس: التحويل بين الوحدات الإنجليزية']]
};
const grade7LessonBank=(key)=>{const m=/^sa7t1-l(\d{2})-(\d{2})-(practice|scored)$/.exec(key);return m&&Object.hasOwn(grade7Lessons,m[1])&&grade7Lessons[m[1]].some(([n])=>n===m[2])?m:null;};
const grade7Chapters={'01':{title:'الجبر: الأعداد الصحيحة والدوال',versions:[1,2]},'02':{title:'الأعداد الصحيحة والدوال',versions:[1,2]},'03':{title:'الجبر: المعادلات الخطية والدوال',versions:[1,2]},'04':{title:'النسبة والتناسب',versions:[1,2]}};
const grade7ChapterBank=(key)=>{const m=/^sa7t1-c(\d{2})-v([12])-(practice|scored)$/.exec(key);return Boolean(m&&Object.hasOwn(grade7Chapters,m[1])&&grade7Chapters[m[1]].versions.includes(Number(m[2])));};
function grade7ChapterBankGroups(mode){
 const practice=mode==='practice';
 return Object.entries(grade7Chapters).map(([c,{title,versions}])=>[
  (practice?'تدريبات الفصل':'اختبارات الفصل')+' '+ar(Number(c))+': '+title,
  versions.map(v=>pair((practice?'تدريب شامل':'اختبار تفاعلي شامل')+' · النموذج '+ar(v),ar(30)+(practice?' سؤالًا · تحقّق من إجابتك بعد المحاولة.':' سؤالًا · تظهر الدرجة وشرح الحل بعد التسليم.'),tests(`sa7t1-c${c}-v${v}-${mode}`)))
 ]);
}
const grade7LessonLabel=(c,n,title)=>['الدرس ',el('bdi',{dir:'ltr'},ar(Number(c))+'–'+ar(Number(n))),': '+title];
const grade7LessonWatchUrls={'01-01':'https://youtu.be/bAeOSDSLyys','01-02':'https://youtu.be/Wj26IQa0WSM','01-03':'https://youtu.be/ehsEBM2IqBM','01-04':'https://youtu.be/UuBUnDM2o_Y','01-05':'https://youtu.be/g_0ZR3vPYH8','01-06':'https://youtu.be/f1nDDzYkx58','01-07':'https://youtu.be/Foqc1QVb3mY','01-08':'https://youtu.be/kjeQYP-8noE','02-01':'https://youtu.be/RUWYQ6PIG94','02-02':'https://youtu.be/dzOr6io1kik','02-03':'https://youtu.be/4wrx6p-HRNc','02-04':'https://youtu.be/sjoSjcSC48g','02-05':'https://youtu.be/RcuELsK3nK0','02-06':'https://www.youtube.com/watch?v=HA5KvcP0An4','02-07':'https://youtu.be/KpcL_md1TYQ','02-08':'https://youtu.be/7NNCMnNwf94'};
const grade7Watch=(url)=>external('شاهد شرح الدرس على يوتيوب',url);
function grade7LessonVideoGroups(){
 return Object.entries(grade7Lessons).map(([c,lessons])=>[
  'شرح الدروس · الفصل '+ar(Number(c)),
  lessons.flatMap(([n,title])=>{
   const watch=grade7LessonWatchUrls[`${c}-${n}`];
   return watch?[card(grade7LessonLabel(c,n,title),null,grade7Watch(watch))]:[];
  })
 ]);
}
function grade7LessonBankGroups(mode){
 return Object.entries(grade7Lessons).map(([c,lessons])=>[
  (mode==='practice'?'تدريبات الدروس':'اختبارات الدروس')+' · الفصل '+ar(Number(c)),
  lessons.map(([n,title])=>{
   const watch=grade7LessonWatchUrls[`${c}-${n}`], open=A('افتح',tests(`sa7t1-l${c}-${n}-${mode}`));
   return card(grade7LessonLabel(c,n,title),mode==='practice'?'تحقّق من إجابتك بعد كل محاولة، من دون درجة.':'تظهر الدرجة وشرح الحل بعد التسليم.',watch?[open,P(grade7Watch(watch))]:open);
  })
 ]);
}
function grade7SchoolBankGroups(mode){
 const chapters=Object.keys(grade7Lessons), models=grade7ChapterBankGroups(mode), byChapter=Object.fromEntries(Object.keys(grade7Chapters).map((c,i)=>[c,models[i]]));
 return grade7LessonBankGroups(mode).flatMap((group,i)=>[group,...(byChapter[chapters[i]]?[byChapter[chapters[i]]]:[])]);
}
const grade8T2Lessons={
 '06':[['01','استراتيجية حل المسألة: إنشاء جدول'],['02','المدرجات التكرارية'],['03','القطاعات الدائرية'],['04','مقاييس النزعة المركزية والمدى'],['05','مقاييس التشتت'],['06','التمثيل بالصندوق وطرفيه'],['07','التمثيل بالساق والورقة'],['08','اختيار طريقة التمثيل المناسبة']],
 '07':[['01','عد النواتج'],['02','احتمال الحوادث المركبة'],['03','الاحتمال النظري والتجريبي'],['04','تمثيل المسألة'],['05','استعمال المعاينة في التنبؤ']],
 '08':[['01','مساحات الأشكال المركبة'],['02','حل مسألة أبسط'],['03','الأشكال الثلاثية الأبعاد'],['04','حجم المنشور والأسطوانة'],['05','حجم الهرم والمخروط'],['06','مساحة سطح المنشور والأسطوانة'],['07','مساحة سطح الهرم']],
 '09':[['01','تبسيط العبارات الجبرية'],['02','حل معادلات ذات خطوتين'],['03','كتابة معادلات ذات خطوتين'],['04','حل معادلات تتضمن متغيرات في طرفيها'],['05','التخمين والتحقق'],['06','المتباينات'],['07','حل المتباينات']],
 '10':[['01','المتتابعات'],['02','الدوال'],['03','تمثيل الدوال الخطية'],['04','ميل المستقيم'],['05','التغير الطردي'],['06','إنشاء نموذج']]
};
const grade8T2Order=['06','07','08','09','10'];
const grade8T2Units={'06':'الإحصاء','07':'الاحتمالات','08':'القياس: المساحة والحجم','09':'الجبر: المعادلات والمتباينات','10':'الجبر: الدوال الخطية'};
const grade8T2LessonBank=(key)=>{const m=/^sa8t2-l(\d{2})-(\d{2})-(practice|scored)$/.exec(key);return m&&Object.hasOwn(grade8T2Lessons,m[1])&&grade8T2Lessons[m[1]].some(([n])=>n===m[2])?m:null;};
const grade8T2UnitBank=(key)=>{const m=/^sa8t2-u(\d{2})-t([123])-(practice|scored)$/.exec(key);return Boolean(m&&Object.hasOwn(grade8T2Units,m[1]));};
const grade8T2LessonWatchUrls={'06-01':'https://youtu.be/P9lyxNUq2v4'};
const grade8T2Watch=(url)=>external('شاهد الشرح على يوتيوب',url);
const grade8T2Folder=(section)=>gradeRoute({stage:'middle',term:2,grade:8,section});
const grade8T2LessonLabel=(c,n,title)=>['الدرس ',el('bdi',{dir:'ltr'},ar(Number(c))+'–'+ar(Number(n))),': '+title];
function grade8T2LessonVideoGroups(){
 return grade8T2Order.map(c=>[c,grade8T2Lessons[c]]).map(([c,lessons])=>[
  'شرح الدروس · الوحدة '+ar(Number(c))+': '+grade8T2Units[c],
  lessons.flatMap(([n,title])=>{const watch=grade8T2LessonWatchUrls[`${c}-${n}`];return watch?[card(grade8T2LessonLabel(c,n,title),null,grade8T2Watch(watch))]:[];})
 ]).filter(([,items])=>items.length);
}
function grade8T2LessonBankGroups(mode){
 return grade8T2Order.map(c=>[c,grade8T2Lessons[c]]).map(([c,lessons])=>[
  (mode==='practice'?'تدريبات الدروس':'اختبارات الدروس')+' · الوحدة '+ar(Number(c))+': '+grade8T2Units[c],
  lessons.map(([n,title])=>{const watch=grade8T2LessonWatchUrls[`${c}-${n}`],open=A('افتح',tests(`sa8t2-l${c}-${n}-${mode}`));return card(grade8T2LessonLabel(c,n,title),mode==='practice'?'تحقّق من إجابتك بعد كل محاولة، من دون درجة.':'تظهر الدرجة وشرح الحل بعد التسليم.',watch?[open,P(grade8T2Watch(watch))]:open);})
 ]);
}
function grade8T2UnitBankGroups(mode){
 const practice=mode==='practice';
 return grade8T2Order.map(c=>[c,grade8T2Units[c]]).map(([c,title])=>[
  (practice?'تدريبات الوحدة':'اختبارات الوحدة')+' '+ar(Number(c))+': '+title,
  [1,2,3].map(v=>pair((practice?'تدريب شامل':'اختبار تفاعلي شامل')+' · النموذج '+ar(v),practice?'أسئلة الوحدة كاملة · تحقّق من إجابتك بعد كل محاولة.':'أسئلة الوحدة كاملة · تظهر الدرجة وشرح الحل بعد التسليم.',tests(`sa8t2-u${c}-t${v}-${mode}`)))
 ]);
}
function grade8T2SchoolBankGroups(mode){
 const units=grade8T2UnitBankGroups(mode);
 return grade8T2LessonBankGroups(mode).flatMap((group,i)=>[group,...(units[i]?[units[i]]:[])]);
}
async function gradeLanding(){
 const st=Q.get('stage'),data=Object.hasOwn(stages,st)?stages[st]:null,t=Number(Q.get('term')),valid=Object.hasOwn(terms,t),g=Number(Q.get('grade'));
 const trail=[['المراحل الدراسية',gradeRoute()]];
 const saudiSection=Q.get('section')==='saudi';
 const secParam=saudiSection?{section:'saudi'}:{};
 if(!valid){
   frame(saudiSection?'المنهج السعودي':'المراحل الدراسية','اختر الفصل الدراسي، ثم المرحلة.',trail);
   row('الفصل الدراسي',null,[1,2].map(term=>pair(terms[term],(term===activeSchoolTerm||(term===2&&grade8T2Order.length>0))?null:'قريباً',gradeRoute(Object.assign({term},secParam,st&&data?{stage:st}:{})))));
   return;
 }
 trail.push([terms[t],gradeRoute(Object.assign({term:t},secParam,st&&data?{stage:st}:{}))]);
 if(!data){
   frame(terms[t],'اختر المرحلة.',trail);
   row('المرحلة التعليمية',null,Object.entries(stages).map(([k,[name]])=>pair(name,null,gradeRoute(Object.assign({stage:k,term:t},secParam)))));
   if(!saudiSection)row('موارد إضافية',null,[pair('القدرات','تدريبات واختبارات كمية ولفظية.',hub({track:'qudurat'})),pair('الموهبة','موهبة ١ و٢ و٣.',hub({track:'mawhiba'})),pair('المنهج المصري','كتب وتدريبات واختبارات للقسم العربي وقسم اللغات.',egRoute())]);
   return;
 }
 const [stageName,grades]=data;trail.push([stageName,gradeRoute({stage:st,term:t})]);
 if(!grades.includes(g)){frame(terms[t],stageName+' · اختر الصف.',trail.slice(0,-1));row('الصفوف',null,grades.map(grade=>pair(gradeLabels[grade],null,gradeRoute({stage:st,term:t,grade}))));if(st==='secondary'&&t===1)row('اختبارات 2027 - الترم الأول','اختبارات الصفوف الثانوية مجمّعة في مكان واحد.',[pair('اختبارات 2027 - الترم الأول','اختبارات تفاعلية وأوراق للطباعة بحسب الصف.',hub({track:'exams-2027-t1'}))]);return;}
 const standardGrade=st==='middle'&&g===8&&t===1;
 const term2Grade=st==='middle'&&g===8&&t===2;
 const gradeSection=Q.get('section');
 if(standardGrade&&gradeSection==='standardized'){
  frame(standard26Title,'رياضيات · الصف الثاني المتوسط · الفصل الدراسي الأول',[...trail,[gradeLabels[g],gradeRoute({stage:st,term:t,grade:g})]]);
  root.append(el('section',{id:'standard-2026-videos',class:'sstandard-videos','aria-labelledby':'standard-2026-video-heading'},el('h2',{id:'standard-2026-video-heading'},'شرح الاختبارين المعياريين'),el('div',{class:'sstandard-pair'},card('شرح الاختبار المعياري الأول',null,external('شاهد شرح الاختبار الأول على يوتيوب','https://youtu.be/_GjQAIDeL9o')),card('شرح الاختبار المعياري الثاني',null,external('شاهد شرح الاختبار الثاني على يوتيوب',"https://youtu.be/iRb8btIPOFk")))));
  root.append(el('section',{id:'standard-345-videos',class:'sstandard-videos'},el('h2',null,'شرح الاختبارات المعيارية ٣ و٤ و٥'),el('div',{class:'sstandard-pair'},card('شرح الاختبار المعياري الثالث · فيديو شامل',null,external('شاهد الشرح على يوتيوب','https://youtu.be/JX6rFIzoDjg')),card('شرح الاختبار المعياري الرابع',null,external('شاهد الشرح على يوتيوب','https://youtu.be/98iuOvoZAO8')),card('شرح الاختبار المعياري الخامس',null,external('شاهد الشرح على يوتيوب','https://youtu.be/lEz3zHed0bk')))));
  root.append(el('div',{class:'sstandard-pair'},
  el('section',{class:'sstandard-model'},E('h2',null,'الاختبار المعياري الأول'),P('رياضيات · ٢٥ سؤالًا. أُعيدت صياغة سؤال ٨ وصُحّح تعليل الاختيار (ب) في سؤال ١٩.','snote'),E('div','sgrid',[pair('ورقة الاختبار (PDF)','نسخة منسّقة للطباعة.',mu+'sa8t1-standard-2026-paper.pdf'),pair('نموذج الإجابة المشروح (PDF)','راجع الحل بعد الإجابة.',mu+'sa8t1-standard-2026-key.pdf'),pair('الاختبار التفاعلي','يظهر التصحيح والشرح بعد اختيار الإجابة.',tests('sa8t1-standard-2026'))])),
  el('section',{class:'sstandard-model'},E('h2',null,'الاختبار المعياري الثاني'),P('رياضيات · ٢٥ سؤالًا.','snote'),E('div','sgrid',[pair('ورقة الاختبار (PDF)','نسخة منسّقة للطباعة.',mu+'sa8t1-standard-2026-2-paper.pdf'),pair('نموذج الإجابة المشروح (PDF)','راجع الحل بعد الإجابة.',mu+'sa8t1-standard-2026-2-key.pdf'),pair('الاختبار التدريبي','تظهر الدرجة وشرح الإجابات بعد التسليم.',tests('sa8t1-standard-2026-2'))])),
  el('section',{class:'sstandard-model'},E('h2',null,'الاختبار المعياري الثالث'),P('رياضيات · ٥٠ سؤالًا. عشرة أسئلة من كل فصل من فصول الفصل الدراسي الأول.','snote'),E('div','sgrid',[pair('ورقة الاختبار (PDF)','نسخة منسّقة للطباعة.',mu+'sa8t1-standard-2026-3-paper.pdf'),pair('نموذج الإجابة المشروح (PDF)','راجع الحل بعد الإجابة.',mu+'sa8t1-standard-2026-3-key.pdf'),pair('الاختبار التفاعلي','يظهر التصحيح والشرح بعد اختيار الإجابة.',tests('sa8t1-standard-2026-3'))])),
  el('section',{class:'sstandard-model'},E('h2',null,'الاختبار المعياري الرابع'),P('رياضيات · ٥٠ سؤالًا. عشرة أسئلة من كل فصل من فصول الفصل الدراسي الأول.','snote'),E('div','sgrid',[pair('ورقة الاختبار (PDF)','نسخة منسّقة للطباعة.',mu+'sa8t1-standard-2026-4-paper.pdf'),pair('نموذج الإجابة المشروح (PDF)','راجع الحل بعد الإجابة.',mu+'sa8t1-standard-2026-4-key.pdf'),pair('الاختبار التفاعلي','يظهر التصحيح والشرح بعد اختيار الإجابة.',tests('sa8t1-standard-2026-4'))])),
  el('section',{class:'sstandard-model'},E('h2',null,'الاختبار المعياري الخامس'),P('رياضيات · ٥٠ سؤالًا. عشرة أسئلة من كل فصل من فصول الفصل الدراسي الأول.','snote'),E('div','sgrid',[pair('ورقة الاختبار (PDF)','نسخة منسّقة للطباعة.',mu+'sa8t1-standard-2026-5-paper.pdf'),pair('نموذج الإجابة المشروح (PDF)','راجع الحل بعد الإجابة.',mu+'sa8t1-standard-2026-5-key.pdf'),pair('الاختبار التفاعلي','يظهر التصحيح والشرح بعد اختيار الإجابة.',tests('sa8t1-standard-2026-5'))]))
 ));
  return;
 }
 frame(gradeLabels[g],stageName+' · '+terms[t],trail);
 if(((g===10||g===11)||(st==='middle'&&g===9))&&t===1)root.append(E('div','sgrid sfolders',[exam2027Card(g)]));
 if(standardGrade&&!Object.hasOwn(gradeFolderSpecs,gradeSection))root.append(E('div','sgrid sfolders',[pair(standard26Title,'النموذج الأول التفاعلي، والنموذج الثاني التدريبي، والنموذج الثالث التفاعلي، والنموذجان الرابع والخامس التفاعليان، وفيديوهات الشرح.',standard26Route())]));
 const scored=[],practice=[],videos=[],library=[],pastScored=[],pastPractice=[];
 if(term2Grade){practice.push(pair('تدريبات الدروس والوحدات','أسئلة الكتاب نفسها · تحقّق من إجابتك بعد كل محاولة.',grade8T2Folder('practice')));scored.push(pair('اختبارات الدروس والوحدات','كل درس، ثم ثلاثة اختبارات لكل وحدة · تظهر الدرجة والشرح بعد التسليم.',grade8T2Folder('interactive')));}
 if(t===1){
  if(verifiedSaudiPrimaryT1.includes(g)){scored.push(pair('نماذج الرياضيات التفاعلية',(g===6?'١٠ نماذج · ٢٩ أو ٣٠ سؤالًا حسب النموذج · تظهر الدرجة بعد التسليم.':'١٠ نماذج · ٣٠ سؤالًا · تظهر الدرجة بعد التسليم.'),tests(`sa${g}t1-scored`)));practice.push(pair('نماذج الرياضيات التدريبية',(g===6?'١٠ نماذج بأسئلة مختلفة · ٢٩ أو ٣٠ سؤالًا حسب النموذج · تصحيح بعد كل محاولة.':'١٠ نماذج بأسئلة مختلفة · ٣٠ سؤالًا · تصحيح بعد كل محاولة.'),tests(`sa${g}t1-practice`)));}
  else if([8,9].includes(g)){scored.push(pair('نماذج الرياضيات التفاعلية','١٠ نماذج · ٣٠ سؤالًا · تظهر الدرجة بعد التسليم.',tests(`sa${g}t1-scored`)));practice.push(pair('نماذج الرياضيات التدريبية','١٠ نماذج بأسئلة مختلفة · ٣٠ سؤالًا · تصحيح بعد كل محاولة.',tests(`sa${g}t1-practice`)));}
  else if(verifiedSaudiSecondaryT1.includes(g)){scored.push(pair('نماذج الرياضيات التفاعلية','10 نماذج · 30 سؤالًا · تظهر الدرجة بعد التسليم.',tests(`sa${g}t1-scored`)));practice.push(pair('نماذج الرياضيات التدريبية',(g===12?'10 نماذج بأسئلة مختلفة · 29 أو 30 سؤالًا حسب النموذج · تصحيح بعد كل محاولة.':'10 نماذج بأسئلة مختلفة · 30 سؤالًا · تصحيح بعد كل محاولة.'),tests(`sa${g}t1-practice`)));}
  else if(g<=10){scored.push(pair('نماذج الرياضيات التفاعلية','اعرف درجتك بعد تسليم النموذج.',tests('sa'+g)));practice.push(pair('تدريب على نماذج الرياضيات','تدرّب على نفس الأسئلة، وتحقق من الإجابة بعد كل محاولة.',hub({track:'quiz',bank:'sa'+g,practice:1})));}
  if(st==='secondary'&&g===11)practice.push(pair('المراجعة النهائية','نماذج تدريبية · 50 سؤالًا لكل نموذج · يظهر الحل والشرح بعد المحاولة.',tests('sa11t1-final-review-practice')));
  if(st==='secondary'&&g===11){practice.push(pair('مراجعة اختبار الصف الثاني الثانوي · اختبار تدريبي','25 سؤالًا · يظهر التصحيح والشرح بعد كل سؤال.',tests('sa11t1-u1-review-practice')));scored.push(pair('مراجعة اختبار الصف الثاني الثانوي · اختبار تفاعلي','25 سؤالًا · الدرجة من 22 · تظهر الدرجة والشرح بعد التسليم.',tests('sa11t1-u1-review-scored')));library.push(pair('مراجعة اختبار الصف الثاني الثانوي · الاختبار التدريبي (PDF)','ورقة للطباعة · 34 سؤالًا · اختيارات وأكمل ومسائل ومقالية.',mu+'sa11t1-u1-review-training-paper.pdf'),pair('نموذج إجابة الاختبار التدريبي (PDF)','حل كل سؤال بالخطوات.',mu+'sa11t1-u1-review-training-key.pdf'),pair('مراجعة اختبار الصف الثاني الثانوي · الاختبار التفاعلي (PDF)','ورقة للطباعة · 34 سؤالًا · نفس الأسئلة بأرقام متغيرة.',mu+'sa11t1-u1-review-interactive-paper.pdf'),pair('نموذج إجابة الاختبار التفاعلي (PDF)','حل كل سؤال بالخطوات.',mu+'sa11t1-u1-review-interactive-key.pdf'));}
  if([8,9].includes(g))scored.push(pair('نماذج اختبار وزاري','٤ نماذج محاكاة تدريبية · ٥٠ سؤالًا لكل نموذج · الاختيار من متعدد والصواب والخطأ والإجابة القصيرة.',tests(`sa${g}-wizari-t1`)));
  if([4, 6, 3, 5].includes(g))scored.push(pair('نماذج اختبار وزاري','٤ نماذج محاكاة تدريبية · ٥٠ سؤالًا لكل نموذج · الاختيار من متعدد والصواب والخطأ والإجابة القصيرة.',tests(`sa${g}-wizari-t1`)));
  if([3,8].includes(g)){scored.push(pair('اختبار مركزي تجريبي','تقييم ذاتي من غير مراقبة.',tests(`c${g}scored`)));practice.push(pair('تدريب على الاختبار المركزي','تحقق من الإجابة بعد المحاولة.',tests(`c${g}practice`)));}
  if(g===8){const pdfs=pair('مذكرة الاختبارات المركزية','نماذج ١ إلى ٥ · نسخة للطباعة.',hub({track:'central',grade:8}));scored.push(pdfs);library.push(pdfs.cloneNode(true));}
  if(g>=3&&g<=9)practice.push(pair('النموذج المركزي السابق والروابط','نماذج تدريبية وروابط التجميع حسب الصف.',hub({track:'central',grade:g})));
  if(g===9)practice.push(pair('مراجعة عامة للفصل الدراسي الأول · تدريبي','١٠٠ سؤال اختيار من متعدد و١٣ مسألة · تصحيح وشرح بعد كل سؤال.',tests('sa-grade-9-t1-review-practice')));
  if(g===9)scored.push(pair('مراجعة عامة للفصل الدراسي الأول · تفاعلي','١٠٠ سؤال اختيار من متعدد و١٣ مسألة · الدرجة من ١٠٠ بعد التسليم.',tests('sa-grade-9-t1-review-scored')));
  if(g===9)scored.push(pair('النماذج الوزارية ٢٠٢٧','١٠ نماذج · تصحيح فوري بعد كل سؤال.',tests('c9-ministry-2027-practice')));
  if(g===8)scored.push(pair('محاكاة الاختبارات المركزية ٢٠٢٧','نماذج ١ إلى ٣ · ٤٠ سؤالًا لكل نموذج · تصحيح فوري بعد كل سؤال.',tests('sim-central-2027-practice')));
  if([3,4,5,6,9,10].includes(g))for(const [a,title] of [['notes','مذكرة مراجعة'],['a','النموذج الورقي الأول'],['b','النموذج الورقي الثاني']])library.push(pair(title,'ملف الطالب (PDF).',mu+`g${g}-${a}.pdf`));
  if(g===10)library.push(pair('أسئلة من كتاب الطالب','4 صفحات · 66 سؤالًا مع مرجع كل سؤال في الكتاب (PDF).',mu+'g10-book-questions.pdf'));
  if(g===10)library.push(pair('اختبار 1-1 · النموذج الأول','9 صفحات · 46 سؤالًا · 90 دقيقة (أسئلة فقط).',mu+'g10-model-1.pdf'));
  if(g===11&&t===1)library.push(pair('مراجعة نهائية · الأسئلة وحلولها','١٠ صفحات · أسئلة محلولة على وحدات الفصل الأول بخطوات الحل.',mu+'g11-final-review.pdf'));
  if(g===7){scored.push(pair('اختبارات تفاعلية من المراجعة العامة','١٠ نماذج بأرقام جديدة · تظهر الدرجة والتصحيح بعد التسليم.',tests('sa7-review-t1-scored')));practice.push(pair('تدريبات من المراجعة العامة','١٠ نماذج بأسئلة مختلفة · تحقق من إجابتك بعد كل محاولة.',tests('sa7-review-t1-practice')));}
  if(g===7){
   videos.push(videoLesson(...schoolVideo),videoLesson(...schoolVideoNext),videoLesson(...schoolVideoSeventh),videoLesson(...schoolVideoEighth));
   if(st==='middle')videos.push(videoLesson('الكسور والنسب المئوية · تطبيقات إضافية','sa-middle1-term1-04-08-supplement','٢:٤٠'));
   library.push(pair('مراجعة عامة للكتاب','١٢ صفحة و١١٧ سؤالًا · نسخة الطالب.',hub({track:'review'})));
  }
  if(g===8){videos.push(card('مراجعة الصف الثاني المتوسط','قائمة الشرح المرتبة.',external('افتح قائمة يوتيوب',chapterUrl)));const vv=(await load('library-videos')).filter(x=>x.group==='grade8'||x.group==='start');videos.push(...vv.map(x=>card(x.title,x.desc,external('شاهد على يوتيوب',x.url))));library.push(card('مذكرة المراجعة الشاملة','نسخة الطالب.',external('افتح المذكرة','https://drive.google.com/file/d/1_28G5v_DbazITPmu097wLw_CxG1mDa2h/view?usp=sharing')));}
 }
 if(g===10&&t===1){pastScored.push(pair('اختبارات الرياضيات السابقة','10 نماذج أصلية · 29 أو 30 سؤالًا حسب النموذج.',tests('sa10')));pastPractice.push(pair('التدريب على النماذج السابقة','نفس النماذج السابقة · تصحيح بعد كل محاولة.',hub({track:'quiz',bank:'sa10',practice:1})));}
 if([8,9].includes(g)&&t===1){pastScored.push(pair('اختبارات الرياضيات السابقة','٢٠ نموذجًا سابقًا · ٤٠ سؤالًا لكل نموذج.',tests('sa'+g)));pastPractice.push(pair('التدريب على النماذج السابقة','نفس النماذج السابقة · تصحيح بعد كل محاولة.',hub({track:'quiz',bank:'sa'+g,practice:1})));}
 if(verifiedSaudiPrimaryT1.includes(g)&&t===1){pastScored.push(pair('اختبارات الرياضيات السابقة',(g===4?'٢٠ نموذجًا أصليًا · من ٣٨ إلى ٤٠ سؤالًا لكل نموذج.':g===5?'٢٠ نموذجًا أصليًا · ٤٠ سؤالًا لكل نموذج.':'١٠ نماذج أصلية · ٣٠ سؤالًا لكل نموذج.'),tests('sa'+g)));pastPractice.push(pair('التدريب على النماذج السابقة','نفس النماذج الأصلية · تصحيح بعد كل محاولة.',hub({track:'quiz',bank:'sa'+g,practice:1})));}
 const lessonCourse=st==='middle'&&g===7&&t===1;
 const lessonCourseT2=st==='middle'&&g===8&&t===2;
 const active=gradeRoute({stage:st,term:t,grade:g});
 const folder=(section)=>gradeRoute({stage:st,term:t,grade:g,section});
 const isFolderView=Object.hasOwn(gradeFolderSpecs,Q.get('section'));
 if(!isFolderView){
  const kinds=[];
  const westernNums=Number(Q.get('grade'))>=10;
  const ar=n=>westernNums?String(n):String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const cnt=n=>n===1?'بطاقة واحدة':n===2?'بطاقتان':ar(n)+' بطاقات';
  const addKind=(title,desc,count,href,label)=>{if(count<1)return;const t=title+' · '+(label||cnt(count));kinds.push(href?pair(t,desc,href):card(t,desc));};
  addKind('اختبارات تفاعلية','تظهر الدرجة والشرح بعد التسليم.',scored.length,folder('interactive'),term2Grade?'الدروس والوحدات':null);
  addKind('تدريبات تفاعلية','تصحيح بعد كل محاولة.',practice.length,folder('practice'),term2Grade?'الدروس والوحدات':null);
  addKind('شروح بالفيديو','دروس مرتبة بالفيديو.',videos.length,folder('lessons'));
  addKind('اختبارات سابقة','نماذج سابقة للتدريب، مع الدرجة والشرح.',pastScored.length+pastPractice.length,'#past');
  addKind('كتب ومذكرات وملفات','ملفات الطالب والكتب للطباعة.',library.length,'#library');
  if(kinds.length){root.append(stageMap());root.append(E('h2',null,'اختر نوع المحتوى'),P('كل ما في هذه الصفحة مرتب بحسب نوعه.','snote'),E('div','sgrid',kinds));}
 }
 {const pastItems=[...pastScored,...pastPractice];
  if(pastItems.length&&!isFolderView){root.append(E('h2',{id:'past'},'اختبارات سابقة'),E('div','sgrid',pastItems));
   if(location.hash==='#past'){try{document.getElementById('past').scrollIntoView();}catch(e){}}}}
 if(t===1&&g===9)row('أحدث ما أُضيف',null,[pair('النماذج الوزارية ٢٠٢٧','١٠ نماذج من اختبارات مركزية · تصحيح فوري بعد كل سؤال.',tests('c9-ministry-2027-practice'))]);
 if(t===1&&g===8)row('أحدث ما أُضيف',null,[pair('محاكاة الاختبارات المركزية ٢٠٢٧','نماذج ١ إلى ٣ · ٤٠ سؤالًا لكل نموذج · تصحيح فوري بعد كل سؤال.',tests('sim-central-2027-practice')),pair('الاختبارات المعيارية ٣ و٤ و٥','خمسون سؤالًا لكل اختبار، والخيارات الأربعة في صف واحد كما في الورقة.',tests('standard-2026-scored'))]);
 if(isFolderView&&gradeFolders(Q.get('section'),folder,active,trail,gradeLabels[g],{
  lessons:[...(lessonCourse?grade7LessonVideoGroups():[]),...(lessonCourseT2?grade8T2LessonVideoGroups():[]),['فيديوهات الشرح',videos]],
  practice:[...(lessonCourse?grade7SchoolBankGroups('practice'):[]),...(lessonCourseT2?grade8T2SchoolBankGroups('practice'):[]),...(g===9&&t===1?[['تدريبات بحسب فصول الكتاب',grade9ChapterEntries(true)]]:[]),['تدريبات الفصل',practice],['تدريبات على النماذج السابقة',pastPractice]],
  interactive:[...(lessonCourse?grade7SchoolBankGroups('scored'):[]),...(lessonCourseT2?grade8T2SchoolBankGroups('scored'):[]),...(g===9&&t===1?[['اختبارات بحسب فصول الكتاب',grade9ChapterEntries(false)]]:[]),['اختبارات الفصل',scored],['اختبارات سابقة',pastScored]]
 }))return;
 if(st==='secondary'&&t===1&&verifiedSaudiSecondaryT1.includes(g))row('المراجعة الشاملة',null,[pair('مراجعة الرياضيات بالحل','تدريبان واختباران لكل فصل، ونموذج إجابة مشروح وسبورة للحل.',hub({track:'secondary-review',grade:g}))]);
 if(st==='middle'&&g===8&&t===1)row('المراجعة الشاملة',null,[pair('مراجعة الرياضيات بالحل','تدريبات الفصول، واختبارات تفاعلية، وسبورة لكتابة خطوات الحل.',hub({track:'grade8-review'}))]);
 if(st==='secondary'&&g===12)row('كتاب الرياضيات',null,[card('الوصول إلى كتاب الرياضيات من خلال مدرستي','لا يتوفر هنا رابط مباشر للكتاب. تتطلب خدمة مقرراتي حسابًا فعالًا على منصة مدرستي.',external('افتح خدمة مقرراتي','https://moe.gov.sa/ar/services/unified-services-guide/courses'))]);
 else {const books=await saBookCards(g,t);if(books.length){const heading=el('h2',{id:'school-math-books'},'كتاب الرياضيات');root.append(heading,E('div','sgrid',books));if(location.hash==='#school-math-books')heading.scrollIntoView();}}
 if(library.length){root.append(E('h2',{id:'library'},'المذكرات وملفات الطالب'),E('div','sgrid',library));}
 root.append(E('div','schips',A('اختيار صف آخر',gradeRoute({stage:st,term:t})),A('تغيير الفصل الدراسي',gradeRoute({stage:st})),A('كل المراحل والموارد الإضافية',gradeRoute())));
}

const egStages={primary:['المرحلة الابتدائية',{1:'الأول الابتدائي',2:'الثاني الابتدائي',3:'الثالث الابتدائي',4:'الرابع الابتدائي',5:'الخامس الابتدائي',6:'السادس الابتدائي'}],middle:['المرحلة الإعدادية',{1:'الأول الإعدادي',2:'الثاني الإعدادي',3:'الثالث الإعدادي'}]};
const egRoute=(o={})=>hub({track:'egypt',...o});
const egBookGrades={primary:{1:'الأول الابتدائي',2:'الثاني الابتدائي'},secondary:{1:'الأول الثانوي',2:'الثاني الثانوي',3:'الثالث الثانوي'}};
const verifiedEgyptPrepT1=[1,2,3];
const egBooksRoute=(o={})=>egRoute({section:'books',...o});
const egStageNames={primary:'المرحلة الابتدائية',middle:'المرحلة المتوسطة (الإعدادية)',secondary:'المرحلة الثانوية'};
const egSections={arabic:{title:'القسم العربي',short:'القسم العربي',detail:'الرياضيات بالعربية: كتب الطالب، وتدريبات، واختبارات تفاعلية بحسب الصف.',mark:'عربي'},languages:{title:'قسم اللغات (التجريبي)',short:'قسم اللغات',detail:'الرياضيات بالإنجليزية: تدريبات واختبارات تفاعلية بواجهة عربية.',mark:'لغات'}};
const egPart=(part,o={})=>egRoute({section:part,...o});
const egBaseTrail=()=>[['المنهج المصري',egRoute()]];
const egPartTrail=part=>[...egBaseTrail(),[egSections[part].short,egPart(part)]];
const egStageTrail=(part,st)=>[...egPartTrail(part),[egStageNames[st],egPart(part,{stage:st})]];
const egTermOne=(part,stage,grade)=>egPart(part,{stage,term:1,grade});
const egSecondaryBanks = {"eg-secondary-1-lang-en-math-t1":{"part":"languages","grade":1,"label":"الرياضيات","englishLabel":"Mathematics","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry1/Term1/StudentBook/Mathematics_EN_Tr1_Secondary.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"common","pages":123},"language":"en"},"eg-secondary-1-t1":{"part":"arabic","grade":1,"label":"الرياضيات","englishLabel":"Mathematics","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry1/Term1/StudentBook/Mathematics_AR_Tr1_Secondary.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"common","pages":121},"language":"ar"},"eg-secondary-2-applied-lang-en-math-t1":{"part":"languages","grade":2,"label":"تطبيقات الرياضيات · القسم العلمي","englishLabel":"Mathematics Applications · Science","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/Application_Mathematics_EN_Sec2_Tr1.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"scientific","pages":91},"language":"en"},"eg-secondary-2-applied-t1":{"part":"arabic","grade":2,"label":"تطبيقات الرياضيات · القسم العلمي","englishLabel":"Mathematics Applications · Science","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/Application_Mathematics_AR_Sec2_Tr1.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"scientific","pages":89},"language":"ar"},"eg-secondary-2-general-lang-en-math-t1":{"part":"languages","grade":2,"label":"الرياضيات العامة · القسم الأدبي","englishLabel":"General Mathematics · Arts","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/General_Mathematics_ENGLISH_Sec2_Tr1.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"literary","pages":101},"language":"en"},"eg-secondary-2-general-t1":{"part":"arabic","grade":2,"label":"الرياضيات العامة · القسم الأدبي","englishLabel":"General Mathematics · Arts","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/General_Mathematics_ARABIC_Sec2_Tr1.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"literary","pages":191},"language":"ar"},"eg-secondary-2-pure-lang-en-math-t1":{"part":"languages","grade":2,"label":"الرياضيات البحتة · القسم العلمي","englishLabel":"Pure Mathematics · Science","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/pure_Mathematics_ENGLISH_Sec2_Tr1.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"scientific","pages":148},"language":"en"},"eg-secondary-2-pure-t1":{"part":"arabic","grade":2,"label":"الرياضيات البحتة · القسم العلمي","englishLabel":"Pure Mathematics · Science","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/pure_Mathematics_ARABIC_Sec2_Tr1.pdf","edition":"2026/2027","term":1,"volumeScope":"term-1","pdfCatalogTerm":1,"track":"scientific","pages":148},"language":"ar"},"eg-secondary-3-applied-annual":{"part":"arabic","grade":3,"label":"الرياضيات التطبيقية · الميكانيكا","englishLabel":"Applied Mathematics · Mechanics","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/applied_Mathematics_ARABIC_Sec3.pdf","edition":"2026/2027","term":null,"volumeScope":"annual-volume","pdfCatalogTerm":1,"track":"mathematics","pages":162},"language":"ar"},"eg-secondary-3-applied-lang-en-math-annual":{"part":"languages","grade":3,"label":"الرياضيات التطبيقية · الميكانيكا","englishLabel":"Applied Mathematics · Mechanics","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/applied_Mathematics_ENGLISH_Sec3.pdf","edition":"2026/2027","term":null,"volumeScope":"annual-volume","pdfCatalogTerm":1,"track":"mathematics","pages":163},"language":"en"},"eg-secondary-3-pure-annual":{"part":"arabic","grade":3,"label":"الرياضيات البحتة","englishLabel":"Pure Mathematics","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/pure_Mathematics_ARABIC_Sec3.pdf","edition":"2026/2027","term":null,"volumeScope":"annual-volume","pdfCatalogTerm":1,"track":"mathematics","pages":203},"language":"ar"},"eg-secondary-3-pure-lang-en-math-annual":{"part":"languages","grade":3,"label":"الرياضيات البحتة","englishLabel":"Pure Mathematics","source":{"url":"https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/pure_Mathematics_ENGLISH_Sec3.pdf","edition":"2026/2027","term":null,"volumeScope":"annual-volume","pdfCatalogTerm":1,"track":"mathematics","pages":199},"language":"en"}};
const egS3Statistics='eg-secondary-3-statistics-ar-annual';
const egS3Pure='eg-secondary-3-pure-annual';
egSecondaryBanks[egS3Statistics]={part:'arabic',grade:3,label:'الإحصاء',source:{volumeScope:'annual-volume'}};
const egSecondaryRows=(part,g)=>Object.entries(egSecondaryBanks).filter(([,r])=>r.part===part&&(!g||r.grade===g));
const egSecondaryBank=k=>Object.entries(egSecondaryBanks).find(([prefix])=>k===prefix+'-practice'||k===prefix+'-scored');
const egVisibleStages=part=>(part==='arabic'||egSecondaryRows(part).length)?['primary','middle','secondary']:['primary','middle'];
const egAnnualLabel=part=>part==='languages'?'المنهج السنوي الكامل · \u2066Full\u00a0Year\u2069':'المنهج السنوي الكامل';
const egSecondaryRoute=(part,g,view)=>egPart(part,{stage:'secondary',...(Number(g)===3?{grade:g,scope:'annual'}:{term:1,grade:g}),...(view?{view}:{})});
function egSecondaryLanding(part,g){
 const title=egBookGrades.secondary[g]+(part==='languages'?' · الرياضيات بالإنجليزية':'');
 const trail=egStageTrail(part,'secondary'), home=egSecondaryRoute(part,g), annual=g===3;
 const folder=view=>egSecondaryRoute(part,g,view);
 const entries=egSecondaryRows(part,g), view=Q.get('view');
 const specs={practice:gradeFolderSpecs.practice,interactive:gradeFolderSpecs.interactive,books:['كتب الرياضيات','افتح كتاب الطالب من موقع الوزارة.']};
 if(!Object.hasOwn(specs,view)){
  frame(title,annual?'المنهج المصري · '+egAnnualLabel(part)+' · طبعة 2026/2027':'المنهج المصري · الفصل الدراسي الأول',trail);
  root.append(E('div','sgrid sfolders',Object.entries(specs).map(([name,[label,desc]])=>pair(label,desc,folder(name)))));
  return;
 }
 frame(specs[view][0],annual?title+' · '+egAnnualLabel(part):title,[...trail,[title,home]]);
 const practice=view==='practice', books=view==='books';
 const item=([prefix,r])=>{
  if(books)return card(r.label,annual?egAnnualLabel(part)+' · طبعة 2026/2027':'الطبعة 2026/2027 · نسخة الطالب',external('افتح الكتاب الرسمي',r.source.url));
  const count=prefix===egS3Statistics?'نموذجان · 10 أسئلة في كل نموذج':prefix===egS3Pure?'12 نموذجًا · 10 أسئلة في كل من النموذجين 1 و2، و30 سؤالًا في كل نموذج آخر':'10 نماذج · 30 سؤالًا في كل نموذج';
  const mode=practice?'تحقّق من الإجابة بعد المحاولة.':'تقييم ذاتي تظهر درجته بعد التسليم.';
  return pair(r.label,count+' · '+mode,tests(prefix+(practice?'-practice':'-scored')));
 };
 if(g!==2){
  const items=annual?[...entries.filter(([k])=>k.startsWith('eg-secondary-3-pure-')),...entries.filter(([k])=>k.startsWith('eg-secondary-3-applied-')),...entries.filter(([k])=>!books&&k===egS3Statistics)]:entries;
  row(books?'كتب الطالب':specs[view][0],null,items.map(item));return;
 }
 const order=['pure','applied','general'];
 const courses=entries.slice().sort(([a],[b])=>order.indexOf(a.split('-')[3])-order.indexOf(b.split('-')[3]));
 for(const [track,label] of [['scientific','القسم العلمي'],['literary','القسم الأدبي']]){
  const items=courses.filter(([,r])=>r.source.track===track).map(item);
  if(items.length)row(label,null,items);
 }
}
function egPathCards(title,items){root.append(el('section',{class:'seg-tree','aria-label':title},E('h2',null,title),E('div','sgrid sfolders',items)));}
const egOpen=(title,desc,url)=>card(title,desc,el('a',{href:url,class:'sbtn','aria-label':'افتح '+title},'افتح'));
const egUpperPrimary=(stage,g)=>stage==='primary'&&(Number(g)===5||Number(g)===6);
const egUpperBank=k=>/^eg-primary-([1-6])-t1-levels-(ar|en)-(practice|scored)$/.exec(k);
const egUpperKey=(grade,lang,mode)=>`eg-primary-${grade}-t1-levels-${lang}-${mode}`;
const egUpperPath=(part,grade,term,level)=>egPart(part,{stage:'primary',grade,...(term?{term:1}:{}),...(level?{level}:{})});
const egUpperPart=lang=>lang==='en'?'languages':'arabic';
const egUpperRelease='eg-primary-upper-levels-t1-v2';
const egUpperModes=['practice','scored'];
const egUpperLoaded=new Map();
function egUpperData(g,lang,mode){
 const key=egUpperKey(g,lang,mode);
 if(!egUpperLoaded.has(key))egUpperLoaded.set(key,load(key,Number(g)===4?egP4Release:egUpperRelease));
 return egUpperLoaded.get(key);
}
function egUpperComplete(banks){
 return banks.length===egUpperModes.length&&banks.every(bank=>bank?.release===egUpperRelease&&[1,2,3].every(level=>{
  const sets=bank.models.filter(model=>model.level===level);
  return sets.length>2&&sets.every(set=>typeof set.id==='string'&&Array.isArray(set.items)&&set.items.length>0);
 }));
}
const egUpperLevels={1:['المستوى الأول','تطبيق مباشر','Level 1','Direct application'],2:['المستوى الثاني','مسائل تربط أكثر من خطوة','Level 2','Linked steps'],3:['المستوى الثالث','مسائل استدلال وتحدٍّ','Level 3','Extended reasoning']};
function egUpperLinks(part,g,en=false,path=level=>egUpperPath(part,g,true,level)){
 const tr=(ar,en0)=>en?en0:ar,label=tr('نماذج حسب المستوى','Models by level');
 root.append(el('section',{class:'eg-level-nav','aria-label':label},E('h2',null,label),E('p','snote',tr('اختر المستوى المناسب لك.','Choose your level.')),E('div','eg-level-grid',Object.entries(egUpperLevels).map(([level,[a,ad,e,ed]])=>el('a',{href:path(level),class:'eg-level-link','data-level':Number(level)},E('strong',null,tr(a,e)),E('span',null,tr(ad,ed)))))));
}
async function egUpperLanding(part,g,t){
 if(!egUpperPrimary(Q.get('stage'),g)||Q.get('view'))return false;
 const lang=part==='languages'?'en':'ar',grade='الصف '+egStages.primary[1][g],level=Number(Q.get('level')),trail=egStageTrail(part,'primary');
 if(!Q.get('term')){frame(grade,lang==='en'?'المنهج المصري · الرياضيات بالإنجليزية':'المنهج المصري · الرياضيات',trail);egPathCards('اختر الفصل الدراسي',[egOpen(terms[1],null,egUpperPath(part,g,true))]);return true;}
 if(t!==1)return false;
 if(!Q.has('level')){
  // Keep the existing routes during migration until both complete banks are present.
  const banks=await Promise.all(egUpperModes.map(mode=>egUpperData(g,lang,mode))).catch(()=>null);
  if(!banks||!egUpperComplete(banks))return false;
  if(lang==='en'){
   egChapterEnglish(true);frame('Term 1','Primary '+g+' · Mathematics',[['Primary '+g,egUpperPath(part,g)]]);egChapterBread(true);
  }else frame(terms[1],grade+' · الرياضيات',[...trail,[grade,egUpperPath(part,g)]]);
  egUpperLinks(part,g,lang==='en');
  const legacy=await load(lang==='en'?`eg-primary-${g}-lang-en-math-t1-practice`:`eg-primary-${g}-t1-practice`).catch(()=>null);
  if(lang==='ar'){
   if(g===6)row('مذكرة مراجعة الرياضيات',null,[pair('مراجعة الوحدات السبع','قواعد مختصرة وأمثلة محلولة وأسئلة قصيرة · الفصل الأول.','egypt-primary6-term1-math-review-book.html')]);
  }
  if(legacy?.source?.url)row(lang==='en'?'Student book':'الكتب وملفات الطالب',null,[card(lang==='en'?'Mathematics · Student book':'كتاب الرياضيات · نسخة الطالب',null,external(lang==='en'?'Open the book':'افتح الكتاب',legacy.source.url))]);
  return true;
 }
 if(!Object.hasOwn(egUpperLevels,level))return false;
 const local=lang==='en',tr=(ar,en)=>local?en:ar,[ar,arDesc,en,enDesc]=egUpperLevels[level];
 const context=local?[['Primary '+g,egUpperPath(part,g)],['Term 1',egUpperPath(part,g,true)]]:[...trail,[grade,egUpperPath(part,g)],[terms[1],egUpperPath(part,g,true)]];
 egChapterEnglish(local);frame(tr(ar,en),tr(arDesc,enDesc),context);egChapterBread(local);
 try{
  const modes=egUpperModes;const banks=await Promise.all(modes.map(mode=>egUpperData(g,lang,mode))); 
  for(const [i,mode] of modes.entries()){
   const practice=mode==='practice',title=practice?tr('التدريبات','Practice'):tr('الاختبارات التفاعلية','Interactive tests'),rows=banks[i].models.filter(m=>m.level===level);
   if(!rows.length)throw Error('No models for level');
   root.append(el('section',{class:'eg-level-nav eg-level-forms','aria-label':title},E('h2',null,title),E('div','eg-level-grid',rows.map((m,j)=>el('a',{href:hub({track:'quiz',bank:egUpperKey(g,lang,mode),level,launch:m.id}),class:'eg-level-link','data-mode':mode},E('strong',null,tr('نموذج ','Form ')+String(j+1)),E('span',null,tr(m.items.length+' أسئلة',m.items.length+' questions')),el('span',{'aria-hidden':'true',class:'eg-level-arrow'},local?'›':'‹'))))));
  }
 }catch{root.append(P(tr('تعذّر فتح النماذج. أعد تحميل الصفحة.','Could not load the forms. Reload to try again.'),'snote'));}
 return true;
}
// Grade 4 is additive: show no new links unless both same-language bundles are complete.
const egPrimaryLevelsRelease={1:'eg-primary-1-levels-t1-v1',2:'eg-primary-2-levels-t1-v1',3:'eg-primary-3-levels-t1-v1',4:'eg-primary-4-levels-t1-v1'};
const egPrimaryLevelsSize={1:10,2:10,3:10,4:8};
const egPrimaryGradeName={1:['الصف الأول الابتدائي','Primary 1'],2:['الصف الثاني الابتدائي','Primary 2'],3:['الصف الثالث الابتدائي','Primary 3'],4:['الصف الرابع الابتدائي','Primary 4']};
const egP4Release=egPrimaryLevelsRelease[4];
const egP4On=(stage,g,t)=>stage==='primary'&&Object.hasOwn(egPrimaryLevelsRelease,Number(g))&&t===1&&!Q.get('view');
function egP4Bundle(bank,lang,mode,grade=4){
 const g=Number(grade),size=egPrimaryLevelsSize[g]||8;
 if(bank?.release!==egPrimaryLevelsRelease[g]||bank.numerals!=='western'||bank.language!==lang||bank.mode!==mode||bank.models?.length!==6)return false;
 return [1,2,3].every(level=>[1,2].every(number=>bank.models.some(m=>m?.level===level&&m.id===`${egUpperKey(g,lang,mode)}-l${level}-m${number}`&&m.items?.length===size)));
}
async function egP4Banks(lang,grade=4){
 const banks=await Promise.all(egUpperModes.map(mode=>egUpperData(Number(grade),lang,mode)));
 if(!banks.every((bank,i)=>egP4Bundle(bank,lang,egUpperModes[i],grade)))throw Error('Incomplete Primary level banks');
 return banks;
}
async function egP4Landing(part,level,grade=4){
 const g=Number(grade),size=egPrimaryLevelsSize[g]||8;
 const en=part==='languages',lang=en?'en':'ar',banks=await egP4Banks(lang,g).catch(()=>null);
 if(!banks)return false;
 const termRoute=egUpperPath(part,g,true);
 if(!Object.hasOwn(egUpperLevels,level)){egUpperLinks(part,g,en);return false;}
 const tr=(ar,eng)=>en?eng:ar,[ar,arDesc,eng,engDesc]=egUpperLevels[level];
 egChapterEnglish(en);
 frame(tr(ar,eng),tr(arDesc,engDesc),[[tr(egPrimaryGradeName[g][0]+' · الفصل الدراسي الأول',egPrimaryGradeName[g][1]+' · Term 1'),termRoute]]);egChapterBread(en);
 egUpperModes.forEach((mode,i)=>{
  const text=mode==='practice'?tr('التدريبات','Practice'):tr('الاختبارات التفاعلية','Interactive tests');
  const links=banks[i].models.filter(m=>m.level===level).map((m,j)=>el('a',{href:hub({track:'quiz',bank:egUpperKey(g,lang,mode),level,launch:m.id}),class:'eg-level-link','data-mode':mode},E('strong',null,tr('نموذج ','Form ')+String(j+1)),E('span',null,tr(size+' أسئلة',size+' questions'))));
  root.append(el('section',{class:'eg-level-nav eg-level-forms','aria-label':text},E('h2',null,text),E('div','eg-level-grid',links)));
 });
 return true;
}
// Preparatory leveled models use one independently gated Term 1 release per grade. Keep the original folders.
const egPrepLevelsRelease={1:'eg-prep-1-levels-t1-v1',2:'eg-prep-2-levels-t1-v1',3:'eg-prep-3-levels-t1-v2'},egPrepLevelsBank=k=>/^eg-(prep-[123])-t1-levels-(ar|en)-(practice|scored)$/.exec(k);
const egPrepLevelsKey=(g,lang,mode)=>`eg-prep-${g}-t1-levels-${lang}-${mode}`;
const egPrepLevelsPath=(part,g,level)=>egPart(part,{stage:'middle',grade:g,term:1,...(level?{level}:{})});
const egPrepLevelsOn=(st,g,t)=>st==='middle'&&Object.hasOwn(egPrepLevelsRelease,g)&&t===1&&!Q.get('view');
const egPrepLevelsParse=value=>['1','2','3'].includes(String(value))?Number(value):null;
const egPrepLevelsLoads=new Map();
const egPrep3FormSizes={practice:[9,9,10,9,12,11],scored:[10,10,10,8,10,10]};
function egPrep3BundleComplete(bank,lang,mode){
 const sizes=egPrep3FormSizes[mode];
 return bank.models.length===sizes.length&&bank.models.every((m,i)=>{
  const level=1+Math.floor(i/2),number=1+i%2;
  return m?.level===level&&m.id===`${egPrepLevelsKey(3,lang,mode)}-l${level}-m${number}`&&m.items?.length===sizes[i];
 });
}
function egPrepLevelsData(g,lang){
 const cached=g+':'+lang,release=egPrepLevelsRelease[g];
 if(!egPrepLevelsLoads.has(cached))egPrepLevelsLoads.set(cached,Promise.all(egUpperModes.map(mode=>load(egPrepLevelsKey(g,lang,mode),release))).then(banks=>{
  const ids=new Set();
  if(!banks.every((b,i)=>b?.release===release&&b.mode===egUpperModes[i]&&b.numerals==='western'&&Array.isArray(b.models)&&(g!==2||(b.models.length===3&&b.models.every(m=>m?.items?.length===17)))&&(g!==3||egPrep3BundleComplete(b,lang,egUpperModes[i]))&&[1,2,3].every(n=>b.models.some(m=>m?.level===n))&&b.models.every(m=>Number.isInteger(m?.level)&&Object.hasOwn(egUpperLevels,m.level)&&typeof m.id==='string'&&m.id.length>0&&!ids.has(m.id)&&ids.add(m.id)&&Array.isArray(m.items)&&m.items.length>0)))throw Error('Incomplete preparatory level banks');
  return banks;
 }));
 return egPrepLevelsLoads.get(cached);
}
async function egPrepLevelsLanding(part,g,level){
 const en=part==='languages',lang=en?'en':'ar',banks=await egPrepLevelsData(g,lang).catch(()=>null);
 if(!banks)return false;
 if(!level){egUpperLinks(part,g,en,n=>egPrepLevelsPath(part,g,n));return false;}
 const tr=(ar,en0)=>en?en0:ar,[ar,ad,e,ed]=egUpperLevels[level];
 egChapterEnglish(en);frame(tr(ar,e),tr(ad,ed),[[tr('الفصل الدراسي الأول','Term 1'),egPrepLevelsPath(part,g)]]);egChapterBread(en);
 for(const [i,mode] of egUpperModes.entries()){
  const title=mode==='practice'?tr('التدريبات','Practice'):tr('الاختبارات التفاعلية','Interactive tests');
  const links=banks[i].models.filter(m=>m.level===level).map((m,j)=>el('a',{href:hub({track:'quiz',bank:egPrepLevelsKey(g,lang,mode),level,launch:m.id}),class:'eg-level-link','data-mode':mode},E('strong',null,tr('نموذج ','Form ')+String(j+1)),E('span',null,tr(m.items.length+' أسئلة',m.items.length+' questions'))));
  root.append(el('section',{class:'eg-level-nav eg-level-forms','aria-label':title},E('h2',null,title),E('div','eg-level-grid',links)));
 }
 return true;
}
function egSectionView(part,st){
 const data=egSections[part],visible=egVisibleStages(part);
 const egTerm=Number(Q.get('term')),egHasGrade=!!Q.get('grade');
 if(!egHasGrade&&egTerm!==1&&egTerm!==2){
  frame(data.title,part==='arabic'?'الرياضيات بالعربية · المنهج المصري':'الرياضيات بالإنجليزية · المنهج المصري',egBaseTrail());
  row('الفصل الدراسي',null,[1,2].map(t=>pair(terms[t],t===1?null:'قريباً',egPart(part,{term:t}))));
  return;
 }
 if(!egHasGrade&&egTerm===2){
  frame(terms[2],'قريباً · المحتوى قيد الإعداد. المتاح الآن هو الفصل الدراسي الأول.',[...egPartTrail(part),[terms[2],egPart(part,{term:2})]]);
  root.append(E('div','schips',chip('ارجع إلى الفصل الدراسي الأول',egPart(part,{term:1}))));
  return;
 }
 if(!visible.includes(st)){
  frame(data.title,part==='arabic'?'الرياضيات بالعربية · المنهج المصري':'الرياضيات بالإنجليزية · المنهج المصري',egBaseTrail());
  egPathCards('اختر المرحلة',visible.map(id=>egOpen(egStageNames[id],id==='secondary'?(egSecondaryRows(part).length?'كتب الرياضيات، وتدريبات واختبارات بحسب الصف.':'كتب الرياضيات الرسمية فقط.'):null,egPart(part,{stage:id,term:egTerm}))));
  if(part==='arabic')row('امتحانات الصف الثالث الإعدادي',null,[egOpen(egPastTitle,'الفصل الدراسي الأول · ورقة الامتحان بجانب الحل المراجع.',egPastRoute()),egOpen(egGovTitle,'الفصل الدراسي الأول · اختبر نفسك أو تدرّب مع التصحيح.',egGovRoute())]);return;
 }
 frame(egStageNames[st],data.short+' · المنهج المصري',egPartTrail(part));
 const grades=st==='secondary'?egBookGrades.secondary:egStages[st][1];
 egPathCards('اختر الصف',Object.entries(grades).filter(([g])=>st!=='secondary'||part==='arabic'||egSecondaryRows(part,Number(g)).length).map(([g,label])=>{
  const bookOnly=st==='secondary'&&!egSecondaryRows(part,Number(g)).length;
  return egOpen(label,bookOnly?'كتب الرياضيات الرسمية فقط.':st==='secondary'&&Number(g)===3?egAnnualLabel(part)+' · تدريبات واختبارات.':'الفصل الدراسي الأول · تدريبات واختبارات.',bookOnly?egBooksRoute({stage:st,grade:g}):st==='secondary'?egSecondaryRoute(part,g):egUpperPrimary(st,g)?egUpperPath(part,g):egTermOne(part,st,g));
 }));
 if(st==='secondary'){const lang=part==='languages'?'en':'ar';row(ebTitle,null,[pair(ebGradeTitle+' · '+ebLangs[lang],ebHint,ebRoute({grade:11,lang}))]);}
}
async function egyptBooksLanding(){
 const st=Q.get('stage'),g=Number(Q.get('grade')),names=Object.hasOwn(egBookGrades,st)?egBookGrades[st]:null;
 const trail=[['المنهج المصري',egRoute()]];
 if(!names||!Object.hasOwn(names,g)){
  const stageTitle=st==='primary'?'المرحلة الابتدائية':st==='secondary'?'المرحلة الثانوية':null;
  frame(stageTitle||'كتب الرياضيات · المنهج المصري','كتب الطالب الرسمية · المنهج المصري. لا تتضمن هذه الصفحات اختبارات أو فيديوهات.',trail);
  for(const [stage,grades] of (names?[[st,names]]:Object.entries(egBookGrades)))row(stage==='primary'?'المرحلة الابتدائية':'المرحلة الثانوية',null,Object.entries(grades).map(([grade,title])=>pair(title,null,egBooksRoute({stage,grade}))));
  return;
 }
 frame(names[g]+' · كتب الرياضيات','المنهج المصري · روابط رسمية لكتب الطالب فقط.',egStageTrail('arabic',st));
 try{
  const books=(await load('egypt-books-extra'))[`${st}-${g}`]??[];
  const label=st==='secondary'&&g===3?'العام الدراسي 2026/2027 · نسخة الطالب':'الفصل الدراسي الأول · طبعة 2026/2027 · نسخة الطالب';
  if(books.length)row('كتب الطالب',null,books.map(b=>card(b.userLabel,label,external('افتح الكتاب الرسمي',b.sourceUrl))));
 }catch{root.append(P('تعذّر تحميل روابط الكتب. حاول مرة أخرى.','snote'));}
}
const egChapterBank=k=>/^eg-chapter-p3-t1-c([123456789]|10)-(ar|en)-(practice|scored)$/.exec(k);
const egChapterHome=(lang,chapter=1)=>hub({track:'egypt-chapter-review',grade:3,term:1,chapter,lang});
const egChapterTitle=(en,chapter)=>String(chapter)==='10'?(en?'Chapter 10: Vertical Multiplication (Part 1)':'الفصل 10: الضرب الرأسي (الجزء الأول)'):String(chapter)==='9'?(en?'Chapter 9: Numbers Bigger than 10,000':'الفصل 9: أعداد أكبر من 10,000'):String(chapter)==='8'?(en?'Chapter 8: Division with Remainders':'الفصل 8: القسمة مع الباقي'):String(chapter)==='7'?(en?'Chapter 7: Mental Math':'الفصل 7: الحساب الذهني'):String(chapter)==='6'?(en?'Chapter 6: Organizing Data':'الفصل 6: تنظيم البيانات'):String(chapter)==='5'?(en?'Chapter 5: Length':'الفصل 5: الطول'):String(chapter)==='4'?(en?'Chapter 4: Addition and Subtraction':'الفصل 4: الجمع والطرح'):String(chapter)==='3'?(en?'Chapter 3: Division':'الفصل 3: القسمة'):String(chapter)==='2'?(en?'Chapter 2: Time and Duration':'الفصل 2: الوقت والمدة الزمنية'):(en?'Chapter 1: Rules of Multiplication':'الفصل 1: قواعد الضرب');
function egChapterEnglish(on){
 if(!on)return;
 document.documentElement.lang='en';document.documentElement.dir='ltr';
 const brand=document.querySelector('.sbrand');if(brand)brand.textContent='Al Shahd Educational Platform';
 const nav=document.querySelector('.sbar nav');if(nav){nav.setAttribute('aria-label','Main menu');nav.querySelectorAll('a').forEach((a,i)=>a.textContent=['Home','Courses','My account'][i]??a.textContent);}
}
function egChapterBread(en){if(en){const a=root.querySelector('.sbread a');if(a)a.textContent='Home';}}
function egChapterLanding(){
 const lang=Q.get('lang'),chapter=Q.get('chapter');if(!['ar','en'].includes(lang)||Q.get('grade')!=='3'||Q.get('term')!=='1'||!['1','2','3','4','5','6','7','8','9','10'].includes(chapter))return egyptLanding();
 const en=lang==='en',tr=(ar,english)=>en?english:ar;egChapterEnglish(en);
 const old=egTermOne(en?'languages':'arabic','primary',3);
 frame(egChapterTitle(en,chapter),tr('الصف الثالث الابتدائي · الفصل الدراسي الأول','Primary 3 · Term 1'),[[tr('العودة إلى الصف الثالث الابتدائي','Back to Primary 3'),old]]);egChapterBread(en);
 row(tr('اختر طريقة الحل','Choose how to work'),tr('نموذجان لكل طريقة · 30 سؤالًا لكل نموذج · سبورة للحل','Two forms in each mode · 30 questions per form · working board'),[
  card(tr('تدريبات الفصل','Chapter practice'),tr('تحقّق من إجابتك بعد كل محاولة.','Check your answer after each attempt.'),chip(tr('افتح التدريبات','Open practice'),tests(`eg-chapter-p3-t1-c${chapter}-${lang}-practice`))),
  card(tr('اختبارات الفصل','Chapter tests'),tr('تظهر الدرجة وشرح الحل بعد التسليم.','Your score and explanations appear after submission.'),chip(tr('افتح الاختبارات','Open tests'),tests(`eg-chapter-p3-t1-c${chapter}-${lang}-scored`)))]);
}
const egChapterEntry=(lang,chapter=1)=>card(egChapterTitle(lang==='en',chapter),lang==='en'?'Two practice sets and two tests with a working board.':'تدريبان واختباران، مع سبورة للحل.',A(lang==='en'?'Open chapter review':'افتح مراجعة الفصل',egChapterHome(lang,chapter)));
const egLangRoute=(o={})=>egPart('languages',o);
const egLangStage=(type)=>type==='prep'?'middle':'primary';
const egLangGrade=(stage,g)=>egLangRoute({stage,term:1,grade:g});
const egLangBank=(k)=>/^eg-(primary-[1-6]|prep-[1-3])-lang-en-math-t1-(practice|scored)$/.exec(k);
const egLangBankContext=(k)=>{const [type,g]=egLangBank(k)[1].split('-');return [egLangStage(type),g];};
async function egyptLanguagesLanding(){
 const st=Q.get('stage'),t=Number(Q.get('term')),g=Number(Q.get('grade'));
 if(egUpperPrimary(st,g)&&await egUpperLanding('languages',g,t))return;
 const p4Levels=egP4On(st,g,t),p4Level=['1','2','3'].includes(Q.get('level'))?Number(Q.get('level')):null;
 if(p4Levels&&p4Level&&await egP4Landing('languages',p4Level,g))return;
 const prepLevels=egPrepLevelsOn(st,g,t),prepLevel=egPrepLevelsParse(Q.get('level'));
 if(prepLevels&&prepLevel&&await egPrepLevelsLanding('languages',g,prepLevel))return;
 if(st==='secondary'&&g&&(g===3||t===1)&&egSecondaryRows('languages',g).length)return egSecondaryLanding('languages',g);
 if(t===1&&Object.hasOwn(egStages,st)&&Object.hasOwn(egStages[st][1],g)){
  const title=egStages[st][1][g]+' · الرياضيات بالإنجليزية', type=st==='middle'?'prep':'primary';
  const parts=egStageTrail('languages',st);
  frame(egUpperPrimary(st,g)&&!Q.get('view')?terms[1]:title,egUpperPrimary(st,g)&&!Q.get('view')?title:'المنهج المصري · الفصل الدراسي الأول',egUpperPrimary(st,g)&&!Q.get('view')?[...parts,[egStages.primary[1][g],egUpperPath('languages',g)]]:parts);
  if(egUpperPrimary(st,g)&&!Q.get('view'))egUpperLinks('languages',g);
 if(p4Levels&&!p4Level)await egP4Landing('languages',null,g);
 if(prepLevels&&String(Q.get('section'))==='languages')await egPrepLevelsLanding('languages',g,null);
  const folder=(view)=>egLangRoute({stage:st,term:t,grade:g,view});
  gradeFolders(Q.get('view'),folder,egLangGrade(st,g),parts,title,{
   practice:[['تدريبات الفصل',[
    pair('التدريبات',(type==='primary'&&g===4?'10 نماذج · من 25 إلى 30 سؤالًا حسب النموذج · تحقّق من إجابتك بعد المحاولة.':'10 نماذج · 30 سؤالًا لكل نموذج · تحقّق من إجابتك بعد المحاولة.'),tests(`eg-${type}-${g}-lang-en-math-t1-practice`))]]],
   interactive:[['اختبارات الفصل',[
    pair('الاختبارات التفاعلية',(type==='primary'&&(g===3||g===4)?(g===3?'10 نماذج · 29 أو 30 سؤالًا حسب النموذج · تظهر الدرجة بعد التسليم.':'10 نماذج · من 24 إلى 30 سؤالًا حسب النموذج · تظهر الدرجة بعد التسليم.'):'10 نماذج · 30 سؤالًا لكل نموذج · تظهر الدرجة بعد التسليم.'),tests(`eg-${type}-${g}-lang-en-math-t1-scored`))]]]
  },st==='primary'&&g<=2);if(st==='primary'&&g===3)row('Chapter review',null,[egChapterEntry('en'),egChapterEntry('en',2),egChapterEntry('en',3),egChapterEntry('en',4),egChapterEntry('en',5),egChapterEntry('en',6),egChapterEntry('en',7),egChapterEntry('en',8),egChapterEntry('en',9),egChapterEntry('en',10)]);return;
 }
 egSectionView('languages',st);
}
const ebTitle='البكالوريا المصرية';
const ebGradeTitle='تانية ثانوي بكالوريا · الرياضيات';
const ebHint='مسار الطب وعلوم الحياة · مادة اختيارية';
const ebRoute=(o={})=>hub({track:'baccalaureate',...o});
const ebParts={'1':['الجزء الأول','Part 1'],'2':['الجزء الثاني','Part 2']};
const ebLangs={ar:'الرياضيات بالعربية',en:'الرياضيات بالإنجليزية'};
const ebG11Banks={"eg-bacc-g11-math-p1-ar":{"part":"1","lang":"ar","url":"https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Mathematics-Ar-EB-Part1.pdf"},"eg-bacc-g11-math-p1-en":{"part":"1","lang":"en","url":"https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Mathematics-En-EB-Part1.pdf"},"eg-bacc-g11-math-p2-ar":{"part":"2","lang":"ar","url":"https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Mathematics-Ar-EB-Part2.pdf"},"eg-bacc-g11-math-p2-en":{"part":"2","lang":"en","url":"https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Mathematics-En-EB-Part2.pdf"}};
const ebBank=k=>Object.entries(ebG11Banks).find(([prefix])=>k===prefix+'-practice'||k===prefix+'-scored')?.[1];
const ebPartRoute=(part,lang)=>ebRoute({grade:11,part,lang});
const ebPartLabel=(part,lang)=>ebParts[part][0]+(lang==='en'?' · '+ebParts[part][1]:'');
const ebEntry=()=>pair(ebTitle,'رياضيات أولى ثانوي المشتركة ورياضيات تانية ثانوي بكالوريا.',ebRoute());
function ebLanding(){
 const grade=Q.get('grade'),part=Q.get('part'),lang=Q.get('lang');
 const trail=[...egBaseTrail(),[ebTitle,ebRoute()]];
 if(grade!=='11'){
  frame(ebTitle,'الرياضيات · اختر الصف.',egBaseTrail());
  row('أولى ثانوي','منهج الرياضيات مشترك مع الثانوية العامة.',[{part:'arabic',label:'القسم العربي'},{part:'languages',label:'قسم اللغات'}].map(x=>pair(x.label,null,egSecondaryRoute(x.part,1))));
  row('تانية ثانوي بكالوريا',ebHint,[pair('كتب الرياضيات والتدريبات والاختبارات',null,ebRoute({grade:11}))]);return;
 }
 const found=Object.entries(ebG11Banks).find(([,book])=>book.part===part&&book.lang===lang);
 if(!found){
  const selected=Object.hasOwn(ebLangs,lang)?lang:null;
  frame(ebGradeTitle,selected?ebHint+' · '+ebLangs[selected]:ebHint,trail);
  for(const key of selected?[selected]:['ar','en'])row(ebLangs[key],null,Object.values(ebG11Banks).filter(book=>book.lang===key).map(book=>card(ebPartLabel(book.part,key),'كتاب الوزارة · 10 تدريبات · 10 اختبارات · عدد الأسئلة يختلف حسب النموذج.',E('div','seg-choice',chip('النماذج',ebPartRoute(book.part,key)),external('افتح كتاب الوزارة',book.url)))));
  return;
 }
 const [key,book]=found;
 frame(ebGradeTitle+' · '+ebPartLabel(part,lang),ebHint+' · '+ebLangs[lang],[...trail,[ebGradeTitle,ebRoute({grade:11,lang})]]);
 row('كتاب الوزارة',null,[card(ebLangs[lang]+' · '+ebPartLabel(part,lang),null,external('افتح كتاب الوزارة',book.url))]);
 row('النماذج',null,[pair('تدريبات على المنهج','10 نماذج · عدد الأسئلة يختلف حسب النموذج · يظهر التصحيح عند التحقق.',tests(key+'-practice')),pair('اختبارات تفاعلية','10 نماذج · عدد الأسئلة يختلف حسب النموذج · تظهر الدرجة بعد التسليم.',tests(key+'-scored'))]);
}

const egGovTitle='امتحانات المحافظات التفاعلية';
const egGovActiveTerm=1;
const egGovRoute=()=>egRoute({section:'governorate-interactive'});
const egGovBank=(k)=>/^eg-gov-(9)-(practice|scored)$/.exec(k);
const egGovBankKey=(g,mode)=>`eg-gov-${g}-${mode}`;
const ministry2027Bank=k=>/^c9-ministry-2027-practice$/.test(k);
const simCentral2027=k=>k==='sim-central-2027-practice';
const egGovGrade=(g)=>g===9?'الصف الثالث الإعدادي':'الصف السادس الابتدائي';
const egGovEntry=(mode)=>pair(mode==='practice'?'تدريبات من امتحانات المحافظات':'اختبارات المحافظات التفاعلية',mode==='practice'?'صحّح كل إجابة بعد المحاولة.':'تظهر الدرجة والشرح بعد التسليم.',tests(egGovBankKey(9,mode)));
function egGovLanding(){
 frame(egGovTitle,'الرياضيات · الصف الثالث الإعدادي · الفصل الدراسي الأول',[['المنهج المصري',egRoute()]]);
 row('اختر طريقة الحل','أسئلة من أوراق امتحانات فعلية؛ بعض الأسئلة المقالية مكيَّفة للإجابة على الشاشة. الدرجة تدريبية وليست درجة الامتحان الأصلي.',[egGovEntry('scored'),egGovEntry('practice')]);
 row('ورق الامتحانات',null,[pair('امتحانات المحافظات السابقة','أرشيف الفصل الدراسي الأول: الورقة الأصلية والحل المراجع للامتحانات المتاحة.',egPastRoute())]);
}
const egPrimaryApplicationsBank=k=>/^egp6t1-app-(practice|scored)$/.exec(k);
const egPrimaryApplicationsTitle='تطبيقات من كتاب الرياضيات';
const egPrimaryApplicationsEntry=mode=>pair(egPrimaryApplicationsTitle,mode==='practice'?'3 نماذج · 30 سؤالًا في كل نموذج · تحقّق بعد كل محاولة.':'3 نماذج · 30 سؤالًا في كل نموذج · تصحيح بعد التسليم.',tests(`egp6t1-app-${mode}`));
const egPastTitle='امتحانات المحافظات السابقة';
const egPastActiveTerm=egGovActiveTerm;
const egPastRoute=(o={})=>egRoute({section:'past-exams',...o});
const egPastGovs={giza:'الجيزة',qalyubia:'القليوبية'};
const egPastMath=(text)=>text.split('`').map((s,i)=>i%2?el('bdi',{class:'seg-past-math',dir:'ltr'},s):s);
const egPastIsolate=(text)=>el('bdi',{dir:'ltr'},text);
const egPastLabel=(exam)=>egPastGovs[exam.gov]+' · '+exam.subject;
const egPastInfo=(exam)=>['الصف الثالث الإعدادي · الفصل الدراسي '+(exam.term===2?'الثاني':'الأول')+' · '+exam.month+' ',egPastIsolate(exam.calendarYear),exam?.model?' · '+exam.model:null];
function egPastSource(exam){
 return E('p','seg-past-source','مصدر ورقة الأسئلة: ',el('a',{href:exam.source,target:'_blank',rel:'noopener noreferrer'},exam.sourceName||(exam.pdf?'تعليم أونلاين':'شبابيك')),' (رابط خارجي وقد يتضمن إجابات منشورة).');
}
async function egyptPastLanding(){
 root.classList.add('seg-past');
 const trail=[['المنهج المصري',egRoute()]],id=Q.get('paper'),view=Q.get('view');
 document.title=egPastTitle+' · منصة الشهد';
 frame(egPastTitle,'الرياضيات · الصف الثالث الإعدادي · '+terms[egPastActiveTerm],[...trail]);
 let exams;
 try{exams=(await load('egypt-past-exams')).filter(exam=>exam.term===egPastActiveTerm);}catch{root.append(P('تعذّر تحميل الأرشيف. جرّب تحديث الصفحة.','snote'));return;}
 if(id){
  const exam=exams.find(item=>item.id===id);
  const back=[...trail,[egPastTitle,egPastRoute()]];
  if(!exam||!['paper','key'].includes(view)){frame('الصفحة غير موجودة','ارجع إلى الأرشيف لاختيار ورقة متاحة.',back);return;}
  const key=view==='key', title=key?'الحل المراجع':'ورقة الامتحان';
  document.title=title+' · '+egPastLabel(exam)+' · منصة الشهد';
  frame(title+' · '+egPastLabel(exam),egPastInfo(exam),back);
  root.append(E('div','seg-past-tools',chip(key?'ارجع إلى ورقة الامتحان':'افتح الحل المراجع',egPastRoute({paper:id,view:key?'paper':'key'})),A('كل الامتحانات',egPastRoute())));
  if(key){
   const groups=exam.groups||[{choices:exam.choices,written:exam.written,start:exam.gov==='giza'?exam.choices.length+1:1}];
   root.append(P('حل مراجع على الورقة المرتبطة بهذه الصفحة، وليس نموذج إجابة رسميًّا.','seg-past-note'));
   for(const group of groups){
    const level=group.title?'h3':'h2';
    if(group.title)root.append(E('h2','seg-past-keygroup',group.title));
    if(group.choices.length)root.append(E(level,null,'أولًا: الاختيار من متعدد'),E('ol','seg-past-choices',group.choices.map(a=>E('li',null,egPastMath(a)))));
    root.append(E(level,null,group.choices.length?'ثانيًا: الأسئلة المقالية':'الأسئلة المقالية'),el('ol',{class:'seg-past-written',start:group.start||1},group.written.map(a=>E('li',null,egPastMath(a)))));
   }
  }else if(exam.pdf){
   root.append(P(['ورقة الأسئلة في الصفحات ',egPastIsolate('1–5'),' فقط. الصفحات ',egPastIsolate('6–10'),' في الملف الخارجي تتضمن حلًا منشورًا.'],'seg-past-note'),external('افتح ملف ورقة الامتحان (PDF)',exam.pdf));
  }else{
   root.append(P('افتح صور الورقة بالترتيب. كل صورة تفتح في تبويب جديد ولا تعرض الحل.','seg-past-note'),E('div','seg-past-tools',exam.pages.map((url,i)=>external(exam.pageLabels?.[i]||'الصفحة '+(i+1),url))));
  }
  if(!key&&exam.scanNote)root.append(P(exam.scanNote,'seg-past-note'));
 root.append(egPastSource(exam));
 if(exam.corroboration)root.append(E('p','seg-past-source','نسخة أخرى من الورقة: ',el('a',{href:exam.corroboration,target:'_blank',rel:'noopener noreferrer'},'الرئيس نيوز'),' (قد تتضمن إجابات منشورة).'));
 return;
 }
 root.querySelector('h1').after(P('ورق امتحانات فعلية من الأرشيف. حل الورقة أولًا، ثم افتح الحل المراجع من الزر المجاور.','seg-past-intro'));
 const groupKeys=[...new Set(exams.map(exam=>exam.year+'|'+exam.term))];
 for(const group of groupKeys){
  const groupExams=exams.filter(exam=>exam.year+'|'+exam.term===group);
  const {year,term,month,calendarYear}=groupExams[0];
  const season=E('section','seg-past-season',E('h2',null,'العام الدراسي ',egPastIsolate(year)),P(['الفصل الدراسي '+(term===2?'الثاني':'الأول')+' · '+month+' ',egPastIsolate(calendarYear)],'seg-past-term'));
  for(const [gov,name] of Object.entries(egPastGovs)){
   const papers=groupExams.filter(exam=>exam.gov===gov);
   if(!papers.length)continue;
   season.append(E('h3','seg-past-gov','محافظة '+name),E('div','seg-past-grid',papers.map(exam=>E('article','scell seg-past-card',E('h4',null,exam.subject),P(exam.model||'الصف الثالث الإعدادي'),E('div','seg-past-tools',el('a',{href:egPastRoute({paper:exam.id,view:'paper'}),class:'sbtn primary','aria-label':'ورقة الامتحان: '+egPastLabel(exam)+' · '+month+' '+calendarYear},'ورقة الامتحان'),el('a',{href:egPastRoute({paper:exam.id,view:'key'}),class:'sbtn','aria-label':'الحل المراجع: '+egPastLabel(exam)+' · '+month+' '+calendarYear},'الحل المراجع')),egPastSource(exam)))));
  }
  root.append(season);
 }
 root.append(E('section','seg-past-status',E('h2',null,'ما لم يُضَف بعد'),P(['يعرض الأرشيف أوراق الفصل الدراسي الأول المتاحة. أوراق الجيزة والقليوبية الأخرى لهذا الفصل في ',egPastIsolate('2025/2026'),' و',egPastIsolate('2024/2025'),' تُضاف بعد التحقق من كل ورقة وحلّها.']),P('امتحانات الصف الثالث الثانوي عامة على مستوى الجمهورية، ولا تُدرج تحت المحافظات.')));
}

async function egyptLanding(){
 if(Q.get('section')==='past-exams')return egyptPastLanding();
 if(Q.get('section')==='governorate-interactive')return egGovLanding();
 if(Q.get('section')==='languages')return egyptLanguagesLanding();
 if(Q.get('section')==='books')return egyptBooksLanding();
 const st=Q.get('stage'), section=Q.get('section'), data=Object.hasOwn(egStages,st)?egStages[st]:null,t=Number(Q.get('term')),g=Number(Q.get('grade'));
 if(!section&&!st){
  frame('رياضيات المنهج المصري · عربي ولغات','اختر القسم، ثم الفصل الدراسي، ثم المرحلة والصف.',[['المراحل والموارد',gradeRoute()]]);
  egPathCards('اختر القسم',Object.entries(egSections).map(([id,d])=>card(d.title,d.detail,E('div','seg-choice',el('span',{class:'seg-tag','aria-hidden':'true'},d.mark),el('a',{href:egPart(id),class:'sbtn primary','aria-label':'افتح '+d.short},'افتح القسم')))));row('مسارات مستقلة',null,[ebEntry()]);return;
 }
 if(st==='secondary'&&Object.hasOwn(egBookGrades.secondary,g)){if((g===3||t!==2)&&egSecondaryRows('arabic',g).length)return egSecondaryLanding('arabic',g);return egyptBooksLanding();}
 if(egUpperPrimary(st,g)&&await egUpperLanding('arabic',g,t))return;
 const p4Levels=egP4On(st,g,t),p4Level=['1','2','3'].includes(Q.get('level'))?Number(Q.get('level')):null;
 if(p4Levels&&p4Level&&await egP4Landing('arabic',p4Level,g))return;
 const prepLevels=egPrepLevelsOn(st,g,t),prepLevel=egPrepLevelsParse(Q.get('level'));
 if(prepLevels&&prepLevel&&await egPrepLevelsLanding('arabic',g,prepLevel))return;
 if(st==='primary'&&g<=2&&t===2){egSectionView('arabic',st);return;}
 if(!data||!Object.hasOwn(data[1],g)){egSectionView('arabic',st);return;}
 const [stage,grades]=data, term=Object.hasOwn(terms,t)?t:1;
 const trail=egStageTrail('arabic',st);
 frame(egUpperPrimary(st,g)&&term===1&&!Q.get('view')?terms[1]:grades[g],egUpperPrimary(st,g)&&term===1&&!Q.get('view')?grades[g]+' · الرياضيات':stage+' · '+terms[term]+' · المنهج المصري',egUpperPrimary(st,g)&&term===1&&!Q.get('view')?[...trail,[grades[g],egUpperPath('arabic',g)]]:trail);
 if(egUpperPrimary(st,g)&&term===1&&!Q.get('view'))egUpperLinks('arabic',g);
 if(p4Levels&&!p4Level)await egP4Landing('arabic',null,g);
 if(prepLevels&&String(Q.get('section'))==='arabic')await egPrepLevelsLanding('arabic',g,null);
 const scored=[],practice=[],books=[];
 if(st==='primary'&&term===1&&[1,2,3,4,5,6].includes(g)){const source=(await load(`eg-primary-${g}-t1-practice`)).source; scored.push(pair('اختبارات الرياضيات التفاعلية','10 نماذج · تظهر الدرجة وشرح الإجابات بعد التسليم.',tests(`egp${g}t1-scored`)));practice.push(pair('اختبارات الرياضيات التدريبية','10 نماذج بأسئلة مختلفة · تحقّق من إجابتك بعد كل محاولة.',tests(`egp${g}t1-practice`)));books.push(card('كتاب الرياضيات · نسخة الطالب','الصف '+grades[g]+' · الطبعة 2026/2027.',external('افتح الكتاب',source.url)));}
 if(st==='middle'&&term===1){if(verifiedEgyptPrepT1.includes(g)){scored.push(pair('اختبارات الرياضيات التفاعلية','نماذج المراجعة أولًا، ثم نماذج المنهج · الدرجة والشرح بعد التسليم.',tests(`egm${g}t1-scored`)));practice.push(pair('اختبارات الرياضيات التدريبية','نماذج المراجعة أولًا، ثم نماذج المنهج · تصحيح وشرح بعد المحاولة.',tests(`egm${g}t1-practice`)));}else{scored.push(pair('اختبارات الرياضيات التفاعلية','نماذج مع تصحيح بعد التسليم.',tests('eg'+g)));practice.push(pair('تدريب على نماذج الرياضيات','تدرّب على نفس الأسئلة وتحقّق بعد المحاولة.',hub({track:'quiz',bank:'eg'+g,practice:1})));} const book=(await load('egypt-books'))[g-1];if(book?.sourceUrl)books.push(card('كتاب الرياضيات · نسخة الطالب',null,external('افتح الكتاب',book.sourceUrl)));if(g===3)books.push(pair('نماذج استرشادية في الرياضيات','10 نماذج في 40 صفحة · نسخة الطالب',mu+'egypt-prep3-term1-math-practice-models.pdf'));}
 if(st==='primary'&&g===5&&term===1){practice.push(pair('تدريبات مذكرة المراجعة النهائية','60 سؤالًا · 6 تدريبات حسب الوحدات.',tests('egp5t1-review-book-practice')));scored.push(pair('اختبارات مذكرة المراجعة النهائية','نموذجان · 40 سؤالًا في كل نموذج · الدرجة والحلول بعد التسليم.',tests('egp5t1-review-book-scored')));}
 if(st==='primary'&&g===6&&term===1){practice.push(egPrimaryApplicationsEntry('practice'),pair('تدريب على مذكرة المراجعة','21 سؤالًا جديدًا · تحقّق من إجابتك أثناء الحل.',tests('egp6t1-review-book-practice')));scored.push(egPrimaryApplicationsEntry('scored'),pair('اختبار تفاعلي على مذكرة المراجعة','21 سؤالًا جديدًا · الدرجة والحلول بعد التسليم.',tests('egp6t1-review-book-scored')));if(!Q.get('view'))row('مذكرة مراجعة الرياضيات',null,[pair('مراجعة الوحدات السبع','قواعد مختصرة وأمثلة محلولة وأسئلة قصيرة · الفصل الأول.', 'egypt-primary6-term1-math-review-book.html')]);}
 if(st==='primary'&&g===6&&term===1){
  practice.push(pair('تدريبات مذكرة مهارات الفصل الأول','56 سؤالًا في 7 وحدات · تحقّق من إجابتك أثناء الحل.',tests('egp6t1-notes-review-practice')));
  scored.push(pair('اختبارا مذكرة مهارات الفصل الأول','نموذجان · 40 سؤالًا في كل نموذج · الدرجة والشرح بعد التسليم.',tests('egp6t1-notes-review-scored')));
 }
 if(st==='primary'&&g===3&&term===1&&!Q.get('view'))row('مراجعة الفصل',null,[egChapterEntry('ar'),egChapterEntry('ar',2),egChapterEntry('ar',3),egChapterEntry('ar',4),egChapterEntry('ar',5),egChapterEntry('ar',6),egChapterEntry('ar',7),egChapterEntry('ar',8),egChapterEntry('ar',9),egChapterEntry('ar',10)]);
 if(st==='middle'&&g===2&&term===1){practice.push(pair('تدريبات من مهارات المراجعة','نموذجان جديدان · 14 سؤالًا لكل نموذج · تحقّق من إجابتك أثناء التدريب.',tests('egm2t1-review-activities-practice')));scored.push(pair('اختبارات تفاعلية من مهارات المراجعة','نموذجان جديدان · 14 سؤالًا لكل نموذج · الدرجة والشرح بعد التسليم.',tests('egm2t1-review-activities-scored')));}
  if(st==='middle'&&term===1&&(g===1||g===2)){const dn=g===1?17:20;practice.push(pair('نموذج دمياط الاسترشادي · تدريب',dn+' سؤالًا من نموذج توجيه الرياضيات بمديرية دمياط · تحقّق من إجابتك أثناء الحل.',tests('egm'+g+'t1-damietta-practice')));scored.push(pair('نموذج دمياط الاسترشادي · اختبار',dn+' سؤالًا · الدرجة والشرح بعد التسليم.',tests('egm'+g+'t1-damietta-scored')));}
const originalPrep2=st==='middle'&&g===2&&term===1;
 if(originalPrep2){practice.push(pair('تدريبات مراجعة الرياضيات','40 سؤالًا في 4 موضوعات · تحقّق من إجابتك أثناء الحل.',tests('egm2t1-original-review-practice')));scored.push(pair('اختبارا مراجعة الرياضيات','النموذجان أ وب · 40 سؤالًا في كل نموذج · الدرجة والشرح بعد التسليم.',tests('egm2t1-original-review-scored')));}
 if(st==='middle'&&g===1&&term===1){practice.push(pair('تدريبات في الرياضيات · من أوراق المراجعة','40 تدريبًا في 5 مهارات · تحقّق من إجابتك واقرأ الشرح.',tests('egm1t1-paper-review-practice')));scored.push(pair('اختبار تفاعلي في الرياضيات · من أوراق المراجعة','44 سؤالًا · تقييم ذاتي بلا مراقبة أو مؤقت.',tests('egm1t1-paper-review-scored')));}
 if(originalPrep2){practice.push(pair('تدريبات في الرياضيات · من أوراق المراجعة','38 تدريبًا في 5 مهارات · تحقّق من إجابتك واقرأ الشرح.',tests('egm2t1-paper-review-practice')));scored.push(pair('اختبار تفاعلي في الرياضيات · من أوراق المراجعة','44 سؤالًا · تقييم ذاتي بلا مراقبة أو مؤقت.',tests('egm2t1-paper-review-scored')));}
 const folder=(view)=>egPart('arabic',{stage:st,term,grade:g,view});
 const past=st==='middle'&&verifiedEgyptPrepT1.includes(g)&&term===1;
 const egIsFolderView=Object.hasOwn(gradeFolderSpecs,Q.get('view')||section);
 if(!egIsFolderView){
  const kinds=[];
  const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const cnt=n=>n===1?'بطاقة واحدة':n===2?'بطاقتان':ar(n)+' بطاقات';
  const addKind=(title,desc,count,href)=>{if(count<1)return;const t=title+' · '+cnt(count);kinds.push(href?pair(t,desc,href):card(t,desc));};
  addKind('اختبارات تفاعلية','تظهر الدرجة والشرح بعد التسليم.',scored.length,folder('interactive'));
  addKind('تدريبات تفاعلية','تصحيح بعد كل محاولة.',practice.length,folder('practice'));
  addKind('كتب وملفات الطالب','الكتب الرسمية والمذكرات للطباعة.',books.length,'#library');
  if(kinds.length){root.append(stageMap());root.append(E('h2',null,'اختر نوع المحتوى'),P('كل ما في هذه الصفحة مرتب بحسب نوعه.','snote'),E('div','sgrid',kinds));}
 }
 if(egIsFolderView&&gradeFolders(Q.get('view')||section,folder,egPart('arabic',{stage:st,term,grade:g}),trail,grades[g],{
  practice:[['تدريبات الفصل',practice],['امتحانات المحافظات · الفصل الأول',st==='middle'&&g===3&&term===egGovActiveTerm?[egGovEntry('practice')]:[]],['تدريبات على النماذج السابقة',past?[pair('التدريب على النماذج الشاملة السابقة','نفس النماذج · تصحيح بعد كل محاولة.',hub({track:'quiz',bank:'eg'+g,practice:1}))]:[]]],
  interactive:[['اختبارات الفصل',scored],['امتحانات المحافظات · الفصل الأول',st==='middle'&&g===3&&term===egGovActiveTerm?[egGovEntry('scored')]:[]],['اختبارات سابقة',past?[pair('اختبارات شاملة سابقة','3 نماذج · 40 سؤالًا لكل نموذج.',tests('eg'+g))]:[]]]
 },st==='primary'&&term===1&&g<=2))return;
 if(st==='middle'&&term===1&&[1,2,3].includes(g)){
  const pdf=`al-shahd-egypt-prep${g}-math-term1-2026-27.pdf`;
  row('مذكرة المراجعة',null,[card('مذكرة مراجعة الرياضيات · '+grades[g],'خرائط ذهنية وأمثلة محلولة وتدريبات مع إجاباتها · الفصل الدراسي الأول 2026/2027 · 10 صفحات (PDF).',E('div','schips',el('a',{href:pdf,target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح المذكرة (PDF)'),el('a',{href:pdf,download:'',class:'sbtn'},'حمّل المذكرة (PDF)')))]);
 }
 if(st==='middle'&&g===1&&term===1)row('مراجعة الرياضيات · من أوراق المراجعة',null,[pair('اختبار تفاعلي في الرياضيات','44 سؤالًا · الدرجة والشرح بعد التسليم.',tests('egm1t1-paper-review-scored')),pair('تدريبات في الرياضيات','40 تدريبًا في 5 مهارات · الشرح بعد المحاولة.',tests('egm1t1-paper-review-practice')),card('مذكرة مراجعة الرياضيات','11 صفحة (PDF) · قواعد وأمثلة محلولة و20 تمرينًا قصيرًا و12 مسألة، مع مساحة للحل والرسم.',E('div','schips',el('a',{href:mu+'eg-prep1-t1-paper-review-booklet.pdf',target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح مذكرة أوراق المراجعة (PDF)'),el('a',{href:mu+'eg-prep1-t1-paper-review-booklet.pdf',download:'',class:'sbtn'},'حمّل مذكرة أوراق المراجعة (PDF)')))]);
 if(originalPrep2)row('مراجعة الرياضيات · من أوراق المراجعة',null,[pair('اختبار تفاعلي في الرياضيات','44 سؤالًا · الدرجة والشرح بعد التسليم.',tests('egm2t1-paper-review-scored')),pair('تدريبات في الرياضيات','38 تدريبًا في 5 مهارات · الشرح بعد المحاولة.',tests('egm2t1-paper-review-practice')),card('مذكرة مراجعة الرياضيات','13 صفحة (PDF) · قواعد وأمثلة محلولة و30 تمرينًا ومسألة، مع مساحة للحل والرسم.',E('div','schips',el('a',{href:mu+'eg-prep2-t1-paper-review-booklet.pdf',target:'_blank',rel:'noopener',class:'sbtn primary'},'افتح مذكرة أوراق المراجعة (PDF)'),el('a',{href:mu+'eg-prep2-t1-paper-review-booklet.pdf',download:'',class:'sbtn'},'حمّل مذكرة أوراق المراجعة (PDF)'))),pair('حلول مذكرة أوراق المراجعة (PDF)','7 صفحات · حلول مشروحة لتمارين المذكرة ومسائلها. راجعها بعد الحل.',mu+'eg-prep2-t1-paper-review-worked-key.pdf')]);
 if(originalPrep2)row('مراجعة الرياضيات · أسئلة أصلية',null,[pair('مذكرة مراجعة الرياضيات (PDF)','ملخّص و40 سؤالًا للتدريب في الأعداد والتحليل والهندسة والإحصاء.',mu+'eg-prep2-t1-original-review-review.pdf'),pair('تدريبات مراجعة الرياضيات','تدرّب على 40 سؤالًا مع تصحيح بعد المحاولة.',tests('egm2t1-original-review-practice')),pair('اختبارا مراجعة الرياضيات','نموذجان تفاعليان · 40 سؤالًا في كل نموذج.',tests('egm2t1-original-review-scored')),pair('النموذجان أ وب للطباعة (PDF)','نسخة الأسئلة من دون الحلول.',mu+'eg-prep2-t1-original-review-tests.pdf'),pair('الإجابات بالشرح (PDF)','ملف مستقل للمراجعة بعد الحل أو التسليم.',mu+'eg-prep2-t1-original-review-worked-key.pdf')]);
 if(books.length)row('الكتب وملفات الطالب',null,books);
 root.append(E('div','schips',A('اختيار صف آخر',egPart('arabic',{stage:st})),A('تغيير القسم',egRoute())));
}

function grade8CentralBooklet(){
 const actions=(file,openLabel,downloadLabel)=>E('div','schips',el('a',{href:file,target:'_blank',rel:'noopener',class:'sbtn primary'},openLabel),el('a',{href:file,download:'',class:'sbtn'},downloadLabel));
 row('الأحدث',null,[card('اختبارات مركزية ١٤٤٧ — النماذج الثلاثة','الصف الثاني المتوسط · الفصل الأول · ٣ نماذج كاملة · ٤٠ درجة لكل نموذج.',actions('central-math-grade8-1447-models.pdf?v=mn-14','افتح النماذج (PDF)','حمّل النماذج (PDF)')),card('اختبارات مركزية ١٤٤٧ — مفتاح الإجابة المشروح','مفتاح مشروح للنماذج الثلاثة · رقم السؤال والإجابة وسببها.',actions('central-math-grade8-1447-key.pdf?v=mn-14','افتح المفتاح (PDF)','حمّل المفتاح (PDF)')),pair('تدريبات اختبارات مركزية ١٤٤٧','٣ تدريبات · ٣١ سؤالًا لكل تدريب · تظهر الإجابة والشرح بعد كل سؤال، بلا مؤقت.',tests('c8practice')),pair('بنك أسئلة اختبارات مركزية ١٤٤٧','١١٦ سؤالًا في أربع وحدات بحسب المنهج · تظهر الإجابة والشرح بعد كل سؤال، بلا مؤقت.',tests('c8bank1447'))]);
 row('مذكرة الاختبارات المركزية',null,[card('نماذج ١ إلى ٥','الصف الثاني المتوسط · ٥ نماذج ورقية · ٤٠ سؤالًا في كل نموذج.',actions('central-math-grade8-models-1-5.pdf','افتح المذكرة (PDF)','حمّل المذكرة (PDF)')),card('الإجابات بالشرح','نموذج الإجابة المشروح لنماذج ١ إلى ٥ · ١٠ صفحات.',actions('central-math-grade8-models-1-5-answers.pdf','افتح الإجابات (PDF)','حمّل الإجابات (PDF)')),card('نماذج ٦ إلى ١٥','الصف الثاني المتوسط · ١٠ نماذج ورقية · ٤٠ سؤالًا في كل نموذج.',actions('central-math-grade8-models-6-15.pdf','افتح المذكرة (PDF)','حمّل المذكرة (PDF)')),card('الإجابات بالشرح - نماذج ٦ إلى ١٥','نموذج الإجابة المشروح لنماذج ٦ إلى ١٥ · ٢٠ صفحة.',actions('central-math-grade8-models-6-15-answers.pdf','افتح الإجابات (PDF)','حمّل الإجابات (PDF)'))]);
}
async function central(){const g=Number(Q.get('grade'));if(![3,4,5,6,7,8,9].includes(g))return mathLanding();frame('الاختبارات المركزية ١٤٤٧',gradeLabels[g]+' · '+term,[['الرياضيات',hub({track:'math'})]]);if(g===8)grade8CentralBooklet();const rows=[];if([3,8].includes(g)){rows.push(pair('تدريب على الاختبار المركزي',g===8?'١٣ مجموعة · تصحيح فوري بعد كل سؤال.':'١٠ مجموعات · تصحيح فوري بعد كل سؤال.',tests(`c${g}practice`)));rows.push(pair('اختبار مركزي تجريبي','١٠ نماذج · ٣٠ سؤالًا · ٤٠ درجة · تقييم ذاتي من غير مراقبة.',tests(`c${g}scored`)));}if(g===8)rows.push(pair('محاكاة الاختبارات المركزية ٢٠٢٧','نماذج ١ إلى ٣ · ٤٠ سؤالًا لكل نموذج · تصحيح فوري بعد كل سؤال.',tests('sim-central-2027-practice')));if(g===9)rows.push(pair('النماذج الوزارية ٢٠٢٧','نماذج تدريبية من اختبارات مركزية · تصحيح فوري بعد كل سؤال.',tests('c9-ministry-2027-practice')));rows.push(pair('النموذج التدريبي السابق','اختبار سابق بأسئلة أصلية.',tests(`c${g}legacy`)));row('النماذج والتدريبات',null,rows);const src=(await load('central-sources')).find(x=>x.grade===g);if(src?.sources.length)row('روابط التجميع المرسلة', 'روابط خارجية. ملفات التجميع الأصلية ليست معروضة هنا.',src.sources.map(x=>card(x.label,x.context,external('افتح في تليجرام',x.url))));}
function review(){frame('المراجعة العامة للكتاب','الأول المتوسط · ١٢ صفحة · ١١٧ سؤالًا',[['الرياضيات',hub({track:'math'})]]);let i=1;const content=E('div','sqbox');root.append(content);function draw(){content.replaceChildren(E('div','sactions',B('السابق',()=>{i--;draw();},{disabled:i===1}),P('صفحة '+ar(i)+' من ١٢'),B('التالي',()=>{i++;draw();},{disabled:i===12})),el('img',{class:'sreview-media',src:mu+`grade7-review-${String(i).padStart(2,'0')}.jpg`,alt:'صفحة '+ar(i)+' من المراجعة'}));}draw();}
const g8tags={sup:'sup',sub:'sub',tahmath:'bdi',tahwide:'bdi',ltr:'bdi',frac:'span',top:'span',bot:'span',rad:'span',radicand:'span'};
const rtlMathTokens=new Set(['rtlm','rneg','rpow','ratom','rpar']);
function rtlMath([tag,children]){return el('span',{class:'s'+tag,dir:'rtl'},children.map(x=>typeof x==='string'?el('bdi',{dir:'ltr'},x):rich([x])));}
function rich(v){if(Array.isArray(v))return v.map(x=>typeof x==='string'?x:rtlMathTokens.has(x[0])?rtlMath(x):el(g8tags[x[0]]||'span',{class:'s'+x[0],dir:['ltr','tahmath','tahwide'].includes(x[0])?'ltr':null},rich(x[1])));const s=String(v??'');return s.split(/([٠-٩0-9]+)<sup>([٠-٩0-9−-]+)<\/sup>/g).flatMap((z,i,ls)=>i%3===1?[el('bdi',{dir:'ltr'},z,el('sup',{},ls[i+1]))]:i%3===2?[]:[z]);}
// Presentation only. The runner still grades the original bank values.
const schoolDigits='0-9٠-٩۰-۹';
const schoolNumber=new RegExp(`^[${schoolDigits}]+(?:[.,٫][${schoolDigits}]+)*`,'u');
function schoolParen(text,start,direction=1){
 let depth=0;const square=text[start]==='['||text[start]===']';
 const open=direction===1?(square?'[':'('):(square?']':')'),close=direction===1?(square?']':')'):(square?'[':'(');
 for(let i=start;i>=0&&i<text.length;i+=direction){if(text[i]===open)depth++;else if(text[i]===close&&--depth===0)return i;}
 return -1;
}
function schoolPowerAt(text,i){
 const s=text.slice(i);
 let m=s.match(/^<sup>([0-9٠-٩۰-۹A-Za-z+−/ \t-]+)<\/sup>/u);if(m)return [m[1],i+m[0].length];
 if(s[0]==='^'){
  if(s[1]==='('){const end=schoolParen(text,i+1);return end<0?null:[text.slice(i+2,end),end+1];}
  m=s.match(/^\^([+−-]?(?:[0-9٠-٩۰-۹]+|[a-zA-Z](?![a-zA-Z])))/u);if(m)return [m[1],i+m[0].length];
 }
 return null;
}
function schoolRoot(mark,inside,rtl=false){
 const index=mark==='∛'?'3':mark==='∜'?'4':'';
 return el('span',{class:'school-root'+(rtl?' school-root-rtl':''),dir:rtl?'rtl':'ltr'},
   el('span',{class:'school-root-read'},mark),
   el('span',{class:'school-root-hook','aria-hidden':'true'},index&&el('span',{class:'school-root-index'},index)),
   el('span',{class:'school-root-body'},inside));
}
function egyptPlain(text){
 // The old numeric-only formatter recurses on unsupported <sup> syntax.
 // Plain fallback must always render as text without re-entering that formatter.
 return text.includes('<sup>')?[text]:pilotRich(text,false);
}
// Recognize complete operands around a fraction slash, without absorbing prose,
// surrounding sums, or multiplication. This applies only in Baccalaureate banks.
const baccSlash=/[/⁄∕]/u;
const baccAtom=String.raw`(?:sin|cos|tan|cot|sec|csc)[²³]?[ \t\u00a0]*[θπαβa-z]|[√∛∜]?(?:[0-9٠-٩۰-۹]+(?:[.٫][0-9٠-٩۰-۹]+)?)(?:°|[a-zα-ω](?![a-zα-ω]))?[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]*|[√∛∜]?[a-zα-ω](?![a-zα-ω])[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]*|[A-Z]{1,3}`;
const baccLeft=new RegExp(`(?<![A-Za-z0-9α-ω])(?:${baccAtom})$`,'u');
const baccRight=new RegExp(`^(?:${baccAtom})(?![A-Za-z0-9α-ω])`,'u');
const baccCoefficient=/(?<![A-Za-z0-9α-ω])[0-9]+(?:\.[0-9]+)?$/u;
function baccFractionRanges(text){
 const terms=[];
 for(let i=0;i<text.length;i++){
  if(!baccSlash.test(text[i]))continue;
  let l=i,r=i+1;while(l>0&&/\s/u.test(text[l-1]))l--;while(r<text.length&&/\s/u.test(text[r]))r++;
  const signed=/[+−-]/u.test(text[r]??'');let after=signed?r+1:r;
  let a=-1,b=-1;
  if(/[)\]]/u.test(text[l-1]??'')){
   a=schoolParen(text,l-1,-1);
   if(a>=0)a-=text.slice(0,a).match(baccCoefficient)?.[0].length??0;
  }else{const m=baccLeft.exec(text.slice(0,l));if(m)a=m.index;}
  if(/[([]/u.test(text[after]??'')){
   const close=schoolParen(text,after);if(close>=0)b=close+1;
  }else{const m=baccRight.exec(text.slice(after));if(m)b=after+m[0].length;}
  if(a>=0&&b>=0)terms.push([a,b,text.slice(a,l),text.slice(r,b)]);
 }
 return terms;
}
function baccStack(top,bot){
 return el('span',{class:'sfrac sq-bacc-frac',dir:'ltr',role:'math','aria-label':`${top} over ${bot}`},
  el('span',{class:'stop'},egyptInline(top,true)),el('span',{class:'sbot'},egyptInline(bot,true)));
}
function egyptInline(text,bacc=false){
 const terms=bacc?baccFractionRanges(text).map(([a,b,top,bot])=>[a,b,()=>baccStack(top,bot)]):[];
 for(let i=0;i<text.length;i++){
  if(/[√∛∜]/u.test(text[i])){
   const start=i+1;let end=start,inside='';
   if(text[start]==='('){const close=schoolParen(text,start);if(close>=0){end=close+1;inside=text.slice(start+1,close);}}
   else{inside=text.slice(start).match(schoolNumber)?.[0]??text.slice(start).match(/^[a-zA-Zα-ω](?![a-zA-Zα-ω])/u)?.[0]??'';end=start+inside.length;}
   if(!inside)continue;
   const coefficient=text.slice(0,i).match(/(?:[+−-]?[0-9]+(?:\.[0-9]+)?|[+−-])$/u)?.[0]??'';
   terms.push([i-coefficient.length,end,()=>{
    const root=schoolRoot(text[start-1],egyptInline(inside,bacc));
    return coefficient?el('span',{class:'school-root-term'},egyptInline(coefficient,bacc),root):root;
   }]);
   continue;
  }
  if(text[i]!=='^'&&text[i]!=='<')continue;
  const power=schoolPowerAt(text,i);if(!power||i===0)continue;
  const stop=i,baseAt=/[)\]]/u.test(text[stop-1])?schoolParen(text,stop-1,-1):stop-(text.slice(0,stop).match(/[0-9٠-٩۰-۹]+(?:[.٫][0-9٠-٩۰-۹]+)?$|[a-zA-Zα-ω]$/u)?.[0].length??0);
  if(baseAt<0||baseAt===stop)continue;
  terms.push([baseAt,power[1],()=>el('span',{class:'school-power',dir:'ltr'},egyptInline(text.slice(baseAt,stop),bacc),el('sup',null,egyptInline(power[0],bacc)))]);
 }
 if(bacc){
  const fractions=baccFractionRanges(text);
  for(let j=terms.length-1;j>=fractions.length;j--){const [a,b]=terms[j];if(fractions.some(([l,r])=>a<l&&l<b&&b<r))terms.splice(j,1);}
 }
 // Render outer groups first, so nested powers and radicals stay attached to their bases.
 terms.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
 const result=[];let begin=0;
 for(const [start,end,make] of terms){
  if(start<begin)continue;
  if(start>begin)result.push(...egyptPlain(text.slice(begin,start)));
  result.push(make());begin=end;
 }
 if(begin<text.length)result.push(...egyptPlain(text.slice(begin)));return result;
}
function egyptMixedInline(text,bacc=false){
 // Arabic instructions, with Western notation grouped in its intended LTR order.
 // Only isolate formula runs; keep ordinary words and punctuation on their original side.
 const pattern=/(?<![A-Za-z])(?:[0-9]|[A-Za-z](?![A-Za-z])|[√∛∜]|\|(?=[0-9A-Za-z+−-])|[+−-](?=[0-9A-Za-z√∛∜(])|\((?=[+−-]?[0-9A-Za-z√∛∜(]))(?:(?:<sup>[0-9A-Za-z+−/ \t-]+<\/sup>)|[0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ(),.°%×÷+−*/=<>≤≥≠≈√∛∜|^→–-]|[A-Za-z](?![A-Za-z])|[ \t]+(?=[+−*/=<>≤≥≠≈×÷√∛∜A-Za-z0-9(]))*/gu;
 const result=[];let at=0;
 for(const match of text.matchAll(pattern)){
  const expr=match[0].trimEnd().replace(/[,.]+$/u,'');if(!expr)continue;
  if(match.index>at)result.push(...egyptPlain(text.slice(at,match.index)));
  result.push(el('bdi',{class:'sq-eg-expression',dir:'ltr'},egyptInline(expr,bacc)));at=match.index+expr.length;
 }
 if(at<text.length)result.push(...egyptPlain(text.slice(at)));return result;
}
function egyptMath(value,outerLtr=false,groupStemMath=false,bacc=false){
 function draw(v,ltr){
  if(!Array.isArray(v))return (ltr?egyptInline:egyptMixedInline)(String(v??''),bacc);
  if(bacc){
   v=v.reduce((a,x)=>{if(typeof x==='string'&&typeof a.at(-1)==='string')a[a.length-1]+=x;else a.push(x);return a;},[]);
   const grouped=[];
   for(let i=0;i<v.length;i++){
    const term=v[i],sub=v[i+1],next=v[i+2];
    const label=typeof term==='string'&&term.match(/(?<![A-Za-z])log$/u);
    if(label&&Array.isArray(sub)&&sub[0]==='sub'&&typeof next==='string'&&next.startsWith('\u2060(')){
     const close=schoolParen(next,1);
     if(close>=0){
      if(label.index)grouped.push(term.slice(0,label.index));
      grouped.push(['bacc-log',['log',sub,next.slice(0,close+1)]]);
      if(close+1<next.length){v[i+2]=next.slice(close+1);i+=1;}else i+=2;
      continue;
     }
    }
    grouped.push(term);
   }
   v=grouped;
  }
  return v.flatMap(token=>{
   if(typeof token==='string')return draw(token,ltr);
   const [tag,children]=token;
   if(tag==='ltr')return [el('bdi',{class:'sltr',dir:'ltr',style:groupStemMath?'display:inline-block;max-width:100%;overflow-wrap:break-word':null},draw(children,true))];
   if(tag==='rad'&&typeof children[0]==='string'&&children[1]?.[0]==='radicand')return [schoolRoot(children[0],draw(children[1][1],true))];
   if(tag==='bacc-log'){const [name,base,arg]=children;return [el('span',{class:'sq-bacc-log',dir:'ltr',style:'display:inline-block;white-space:nowrap'},name,el('sub',{class:'ssub'},draw(base[1],true)),draw(arg,true))];}
   if(tag==='sup'||tag==='sub')return [el(tag,{class:'s'+tag},draw(children,true))];
   if(['frac','top','bot'].includes(tag))return [el('span',{class:'s'+tag},draw(children,true))];
   return rich([token]);
  });
 }
 return draw(value,outerLtr);
}
const saSchoolCompare=new Set(['<','>','≤','≥']);
const saSchoolNumber=`[${schoolDigits}]+(?:[.٫][${schoolDigits}]+)?`;
const saSchoolSigned=new RegExp(`^[+−-]${saSchoolNumber}(?:/${saSchoolNumber})?$`,'u');
function saSchoolSign(text){return el('span',{class:'srneg',dir:'rtl'},el('bdi',{dir:'ltr'},text[0]==='-'?'−':text[0]),pilotRich(text.slice(1),false));}
function saSchoolPlain(text,nested=false){
 const result=[];let at=0;const plain=s=>nested?[s]:pilotRich(s,false);
 const exponents=`(${saSchoolNumber})(?:<sup>([+−-]?${saSchoolNumber})<\\/sup>|[ \\t]+أس[ \\t]+([+−-]?${saSchoolNumber}))`;
 const sig=`([+−-]${saSchoolNumber}(?:/${saSchoolNumber})?)`;
 for(const match of text.matchAll(new RegExp(exponents+'|'+sig,'gu'))){
  const [full,base,tag,word,sign]=match,i=match.index;
  // A sign after another operand (as in ٥−٣) is binary subtraction, not a signed number.
  if(sign&&/[0-9٠-٩۰-۹)\]]\s*$/u.test(text.slice(at,i)))continue;
  if(i>at)result.push(...plain(text.slice(at,i)));
  if(base){const p=tag??word;result.push(el('span',{class:'srpow',dir:'rtl'},pilotRich(base,false),el('sup',null,saSchoolSigned.test(p)?saSchoolSign(p):p)));}
  else result.push(saSchoolSign(sign));
  at=i+full.length;
 }
 if(at<text.length)result.push(...plain(text.slice(at)));return result;
}
function sa11FinalText(value){
 const draw=nodes=>nodes.map(node=>{
  if(typeof node==='string')return node;
  const [type,body,extra]=node;
  if(type==='fraction')return el('span',{class:'sfrac'},el('span',{class:'stop'},draw(body)),el('span',{class:'sbot'},draw(extra)));
  if(type==='root'){
   const root=schoolRoot('√',draw(body),true);
   if(extra!=='2'){
    root.querySelector('.school-root-read').textContent=`جذر من الرتبة ${extra}: `;
    root.querySelector('.school-root-hook').append(el('span',{class:'school-root-index'},extra));
   }
   return root;
  }
  if(type==='abs')return el('span',{style:'white-space:nowrap'},'|',draw(body),'|');
  if(type==='number-power')return el('span',{class:'sfinal-power',dir:'rtl'},el('bdi',{dir:'ltr'},body),el('sup',{dir:'ltr'},draw(extra)));
  if(type==='sup'||type==='sub')return el(type,{},draw(body));
  if(type==='matrix'||type==='det'){
   const frame=el('span',{class:'sfinal-matrix '+(type==='det'?'sfinal-det':''),dir:'ltr'});
   const grid=el('span',{class:'sfinal-matrix-grid',style:`grid-template-columns:repeat(${body[0].length},auto)`},body.flatMap(row=>row.map(cell=>el('span',{},draw(cell)))));
   frame.append(grid);return frame;
  }
  return '';
 });
 if(!Array.isArray(value))return qudPercentSplit(value,saSchoolMath);
 return value.flatMap(t=>{
  if(typeof t==='string')return qudPercentSplit(t,saSchoolMath);
  if(t[0]!=='frmath')return saSchoolMath([t]);
  if(t[1].length===1&&typeof t[1][0]==='string'&&saSchoolSigned.test(t[1][0].trim()))return [saSchoolSign(t[1][0].trim())];
  const m=el('bdi',{dir:'ltr',class:'sfinal-math',role:'math','aria-label':t[2]},draw(t[1]));
  return [m];
 });
}

function saSchoolMath(value,nested=false){
 if(!Array.isArray(value))return saSchoolPlain(String(value??''),nested);
 return value.flatMap(token=>{
  if(typeof token==='string')return saSchoolPlain(token,nested);
  const [tag,parts]=token;
  if(tag==='srformula'){
   const formula=values=>values.flatMap(value=>{
    if(typeof value==='string')return value;
    const [atom,child]=value;
    if(atom==='rsqrt')return schoolRoot('√',formula(child[0][1]),true);
    if(['frac','top','bot'].includes(atom))return el(g8tags[atom],{class:'s'+atom},formula(child));
    return saSchoolMath([value],true);
   });
   return [el('bdi',{dir:'ltr',class:'sr-formula',role:'math','aria-label':token[2]},formula(parts))];
  }
  if(tag==='rsqrt'&&parts[0]?.[0]==='sqrtn')return [schoolRoot('√',saSchoolMath(parts[0][1],true),true)];
  if(tag==='rad'&&typeof parts[0]==='string'&&parts[1]?.[0]==='radicand')return [schoolRoot(parts[0],saSchoolMath(parts[1][1],true),true)];
  if(rtlMathTokens.has(tag))return [el('span',{class:'s'+tag,dir:'rtl'},parts.map(t=>{
   if(typeof t!=='string')return saSchoolMath([t],true);
   if(saSchoolSigned.test(t))return saSchoolSign(t);
   // Let Unicode mirror angle/inequality glyphs in the RTL math sequence.
   return el('bdi',{dir:tag==='rtlm'&&saSchoolCompare.has(t.trim())?'rtl':'ltr'},t);
  }))];
  if(tag==='ltr'&&parts.length===1&&typeof parts[0]==='string'&&saSchoolSigned.test(parts[0]))return [saSchoolSign(parts[0])];
  if(['sup','sub','frac','top','bot'].includes(tag))return [el(g8tags[tag],{class:'s'+tag},saSchoolMath(parts,true))];
  return rich([token]);
 });
}
// The legacy central Grade 8 banks put superscripts in standalone tokens.
// Group each power as a single RTL atom without changing the bank or scoring.
function central8Math(value){
 const digits='٠١٢٣٤٥٦٧٨٩', supers='⁰¹²³⁴⁵⁶⁷⁸⁹';
 const power=(base,exp)=>['rpow',[base,['sup',exp]]];
 const draw=tokens=>{
  // Use the existing math renderer for every non-percentage token.
  const nodes=tokens.some(t=>typeof t==='string'&&/[٪%]/u.test(t))
   ?tokens.flatMap(t=>typeof t==='string'?qudPercentSplit(t,x=>saSchoolMath([x])):saSchoolMath([t]))
   :saSchoolMath(tokens);
  return nodes.map(node=>{if(node?.classList?.contains('srpow'))node.classList.add('central8-power');return node;});
 };
 const factor=base=>{
  const m=base.match(/^([٠-٩0-9]+)([سص])$/u);
  return m?['ratom',[m[1],m[2]]]:base;
 };
 const inline=text=>{
  const out=[];let at=0;
  for(const m of text.matchAll(/([٠-٩0-9]+(?:[.٫][٠-٩0-9]+)?|[٠-٩0-9]*[سص])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/gu)){
   if(m.index>at)out.push(text.slice(at,m.index));
   out.push(power(factor(m[1]),[[...m[2]].map(x=>digits[supers.indexOf(x)]).join('')]));at=m.index+m[0].length;
  }
  if(at<text.length)out.push(text.slice(at));return out;
 };
 if(!Array.isArray(value))return draw(inline(String(value??'')));
 const out=[];
 for(const item of value){
  if(typeof item==='string'){out.push(...inline(item));continue;}
  if(item[0]==='sup'){
   const prev=out.at(-1),signed=out.at(-2),before=out.at(-3);
   const neg=signed?.[0]==='ltr'&&signed[1].length===1&&signed[1][0].match(/^([٠-٩0-9]+)[−-]$/u);
   if(prev===')'&&neg&&typeof before==='string'&&before.endsWith('(')){
    out.splice(-3,3,...(before.length>1?[before.slice(0,-1)]:[]),power(['rpar',[')',['rneg',['−',neg[1]]],'(']],item[1]));continue;
   }
   const base=typeof prev==='string'&&prev.match(/([٠-٩0-9]+(?:[.٫][٠-٩0-9]+)?|[٠-٩0-9]*[سص])$/u);
   if(base){out.pop();if(base.index)out.push(prev.slice(0,base.index));out.push(power(factor(base[0]),item[1]));continue;}
  }
  out.push(item);
 }
 return draw(out);
}
function pilotRich(value,words=true,tokenNumbers=false,extendedPowers=false){
 if(Array.isArray(value))return tokenNumbers?value.flatMap(token=>typeof token==='string'?pilotRich(token,words):rich([token])):rich(value);
 if(extendedPowers&&typeof value==='string'&&value.includes('<sup>')){const parts=value.split(/([٠-٩0-9]+|[A-Za-z\u0621-\u064a)\]])<sup>([٠-٩0-9A-Za-z\u0621-\u064a−+ /-]+)<\/sup>/g);if(parts.length>1)return parts.flatMap((x,i,segments)=>i%3===1?[el('bdi',{class:'sqnum',dir:'ltr'},x,el('sup',{},segments[i+1].includes('/')?pilotRich(segments[i+1],false):segments[i+1]))]:i%3===2?[]:pilotRich(x,words,false,true));}
 if(typeof value==='string'&&value.includes('<sup>'))return value.split(/([٠-٩0-9]+)<sup>([٠-٩0-9−-]+)<\/sup>/g).flatMap((x,i,parts)=>i%3===1?[el('bdi',{class:'sqnum',dir:'ltr'},x,el('sup',{},parts[i+1]))]:i%3===2?[]:pilotRich(x,words));
 const digit='[0-9٠-٩۰-۹]', number=`[+−-]?${digit}+(?:[.٫]${digit}+)?`, operand=`${number}(?:[ \\t]+أس[ \\t]+${number})?`;
 const divider=words?'(?:على[ \\t]+|[/⁄∕][ \\t]*)':'[/⁄∕][ \\t]*';
 const inline=new RegExp(`(?:قسمة[ \\t]+)?(${operand})[ \\t]*${divider}(${operand})|(${number})`,'gu');
 const nodes=[],text=String(value??'');let end=0;
 const M=(name,...children)=>{const n=document.createElementNS('http://www.w3.org/1998/Math/MathML',name);n.append(...children);return n;};
 const term=s=>{const [base,power]=s.split(/[ \t]+أس[ \t]+/u);return power?M('msup',M('mn',base),M('mn',power)):M('mn',base);};
 for(const match of text.matchAll(inline)){
  let before=text.slice(end,match.index);
  const square=!match[3]&&/قسمة مربع $/u.test(before)&&/^[؟?]/u.test(text.slice(match.index+match[0].length));
  if(square)before=before.replace(/قسمة مربع $/u,'');
  if(before)nodes.push(before);
  if(match[3])nodes.push(el('bdi',{class:'sqnum',dir:'ltr'},match[3]));
  else{const top=square?M('msup',term(match[1]),M('mn',/[٠-٩]/u.test(match[1])?'٢':'2')):term(match[1]);const math=M('math',M('mfrac',top,term(match[2])));math.setAttribute('class','sqp-frac');math.setAttribute('dir','ltr');math.setAttribute('displaystyle','true');nodes.push(math);}
  end=match.index+match[0].length;
 }
 if(end<text.length)nodes.push(text.slice(end));
 return nodes;
}
const qudRaised='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
const qudRaisedPlain='٠١٢٣٤٥٦٧٨٩+−';
// Display only: keep the stored numbers, choices, answer keys and attempt data intact.
const qudPercentNumber=String.raw`[+−-]?[0-9٠-٩۰-۹]+(?:[.٫][0-9٠-٩۰-۹]+)?`;
const qudPercentPattern=()=>new RegExp(String.raw`(${qudPercentNumber})[ \t]*[%٪]|[%٪][ \t]*(${qudPercentNumber})`,'gu');
function qudPercentAtom(value){
 const hasSign=/^[+−-]/u.test(value);
 return el('bdi',{dir:'rtl',class:'sqnum sq-qud-percent'},hasSign?el('span',{},value[0]):null,el('bdi',{dir:'ltr',class:'sq-qud-percent-digits'},hasSign?value.slice(1):value),el('span',{class:'sq-qud-percent-sign'},'٪'));
}
function qudPercentSplit(value,render=x=>x){
 if(typeof value!=='string'||!/[٪%]/u.test(value))return render(value);
 const nodes=[];let at=0;
 for(const m of value.matchAll(qudPercentPattern())){
  if(m.index>at)nodes.push(render(value.slice(at,m.index)));
  nodes.push(qudPercentAtom(m[1]??m[2]));at=m.index+m[0].length;
 }
 if(at<value.length)nodes.push(render(value.slice(at)));
 return nodes.flat(Infinity);
}
function qudReadable(value,words=true){
 const variableFraction=typeof value==='string'&&value.match(/^([\u0621-\u064a]) على ([٠-٩0-9]+)$/u);
 if(variableFraction){const f=document.createElementNS('http://www.w3.org/1998/Math/MathML','math');const part=(name,text)=>{const e=document.createElementNS(f.namespaceURI,name);if(text)e.textContent=text;return e;};const bar=part('mfrac');bar.append(part('mi',variableFraction[1]),part('mn',variableFraction[2]));f.append(bar);f.setAttribute('class','sqp-frac');f.setAttribute('dir','rtl');return [f];}
 if(Array.isArray(value))return value.flatMap(t=>{
  if(typeof t==='string')return qudReadable(t,words);
  const [tag,children]=t;
  if(tag==='rtlm'){
   const eq=children.findIndex(x=>typeof x==='string'&&['=','≤','≥','<','>','≠'].includes(x.trim()));
   if(eq>0&&eq<children.length-1){
    const out=rich([[tag,[]]])[0];
    const side=tokens=>rich([[tag,tokens]])[0];
    out.append(side(children.slice(0,eq+1)),side(children.slice(eq+1)));return [out];
   }
  }
  if(rtlMathTokens.has(tag)||tag==='sup'||tag==='sub')return rich([t]);
  const box=rich([[tag,[]]])[0];box.append(...qudReadable(children,words));return [box];
 });
 const digit='[0-9٠-٩۰-۹]', n=`${digit}+(?:[.٫]${digit}+)?`, s=`[${qudRaised}]+`, p=`[+−-]?${n}`;
 const math=new RegExp(`(?<leftP>\\([^)]{1,14}\\)|${n})(?<caretX>\\^[ \\t]*)(?<expX>\\([^)]{1,24}\\)|[\\p{L}]+)|(?<after>${p})[ \\t]*[%٪]|[%٪][ \\t]*(?<before>${p})|(?<left>${n})(?<times>(?:<sup>|\\^[ \\t]*|[ \\t]+أس[ \\t]+))(?<exp>${p})(?:</sup>)?|(?<base>${n}|[A-Za-z]|[\\p{L}]+)(?<raised>${s})|(?<index>${s})(?=√)`,'gu');
 const text=String(value??'').replaceAll('كم/ساعة','كيلومترًا في الساعة'), nodes=[]; let at=0;
 const plain=x=>pilotRich(x,words);
 const normal=x=>[...x].map(g=>qudRaisedPlain[qudRaised.indexOf(g)]).join('');
 for(const m of text.matchAll(math)){
  if(m.index>at)nodes.push(...plain(text.slice(at,m.index)));
  const g=m.groups, percent=g.after??g.before;
  if(percent!==undefined)nodes.push(qudPercentAtom(percent));
  else if(g.index)nodes.push(el('sup',{class:'sq-qud-root-index'},normal(g.index)));
  else {
   let base=g.left??g.base??'', exponent=g.exp??(g.raised?normal(g.raised):'');
   if(g.expX!==undefined){base=g.leftP;exponent=g.expX;if(exponent[0]==='('&&exponent[exponent.length-1]===')')exponent=exponent.slice(1,-1);}
   const direction=/^[A-Za-z0-9٠-٩۰-۹]/u.test(base)?'ltr':'rtl';
   nodes.push(el('bdi',{dir:direction,class:'sq-qud-power'},base,el('sup',{},exponent)));
  }
  at=m.index+m[0].length;
 }
 if(at<text.length)nodes.push(...plain(text.slice(at)));
 return nodes;
}
function pilotStem(v,words=true,dottedComparison=false,tokenNumbers=false,reviewed=false,qudPercent=false){
 const render=reviewed?x=>qudReadable(x,words):qudPercent?x=>qudPercentSplit(x,t=>pilotRich(t,words)):x=>pilotRich(x,words);
 if(reviewed&&typeof v!=='string')return render(v);
 if(typeof v!=='string')return pilotRich(v,words,tokenNumbers);
 const dotted=dottedComparison&&v.match(/^([\s\S]*?)القيمة الأولى:\s*(.+?)\.\s+القيمة الثانية:\s*(.+?)\.\s+(.+)$/su);
 const letters=v.match(/^([\s\S]*?)القيمة أ:\s*(.+?)\.\s+القيمة ب:\s*(.+?)\.\s+(.+)$/su);
 const annotation=v.match(/^([\s\S]*?قارن بين)\s+([\s\S]+?)\s*\(القيمة الأولى\)\s+و\s*([\s\S]+?)\s*\(القيمة الثانية\)[.。]?$/u);
 const m=letters||dotted||annotation||v.match(/^([\s\S]*?)القيمة الأولى\s*[:：]?\s*([\s\S]+?)(?:[،,]\s*و?\s*|\r?\n\s*و?\s*)القيمة الثانية\s*[:：]?\s*([\s\S]+)$/u);
 if(!m||(!letters&&!dotted&&!m[1].trim())||!m[2].trim()||!m[3].trim())return render(v);
 const ratio=t=>t.trim().replace(/[.。]$/u,'').replace(/^([٠-٩۰-۹0-9]+)\s+من\s+([٠-٩۰-۹0-9]+)$/u,'$1/$2');
 const cell=(label,value)=>E('span','sqcompare-cell',E('span','sqcompare-label',label),E('span','sqcompare-value',render(ratio(value))));
 return [E('span','sqcompare-intro',render(m[1].trim()+(annotation?':':''))),E('span','sqcompare',cell(letters?'القيمة أ':'القيمة الأولى',m[2]),cell(letters?'القيمة ب':'القيمة الثانية',m[3])),(letters||dotted)&&E('span','sqcompare-outro',render(m[4]))];
}
function quantBlendMath(value){return qudPercentSplit(value,quantBlendMathPlain);}
function quantBlendMathPlain(value){
 const s=String(value??'');
 // Make these authored comparison tokens direction-safe; other banks are unchanged.
 if(s==='ص⁄((ص − ١)(ص + ١))'||s.includes('ص > ١')){
  const node=(tag,...kids)=>{const n=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag);n.append(...kids);return n;};
  const mi=()=>node('mi','ص'),mn=()=>node('mn','١'),mo=x=>node('mo',x),factor=x=>node('mrow',mo('('),mi(),mo(x),mn(),mo(')'));
  const fraction=s==='ص⁄((ص − ١)(ص + ١))';
  const math=node('math',fraction?node('mfrac',mi(),node('mrow',factor('−'),factor('+'))):node('mrow',mi(),mo('>'),mn()));
  math.setAttribute('dir','ltr');math.style.cssText='direction:ltr;unicode-bidi:isolate;vertical-align:middle;font-size:1em';
  if(fraction)return math;
  const [before,after]=s.split('ص > ١');return [before,math,after];
 }
 const digit='[٠-٩]';
 const specials=new RegExp(`(${digit}+⁄[سص])|((?:\\(${digit}+ [−+] ${digit}+\\))[²³] − (?:\\(${digit}+ [−+] ${digit}+\\))[²³])|(${digit}+[²³] [×+] √${digit}+)|(${digit}+[:٫]${digit}+)|([٠-٩]+(?:٫[٠-٩]+)? (?:كم\\/ساعة|سم²))`,'gu');
 const M=(tag,...children)=>{const n=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag);n.append(...children);return n;};
 const base=v=>M('mn',v), sign=v=>M('mo',v);
 const power=(n,p)=>M('msup',base(n),base(p==='²'?'٢':'٣'));
 const visible=expr=>{const math=M('math',expr);math.setAttribute('dir','ltr');math.setAttribute('style','font-size:1em;vertical-align:middle;direction:ltr;unicode-bidi:isolate;');return math;};
 const out=[];let end=0;
 for(const m of s.matchAll(specials)){
  if(m.index>end)out.push(...qudReadable(s.slice(end,m.index),false));
  const token=m[0];
  if(m[1]){const [num,den]=token.split('⁄');out.push(visible(M('mfrac',base(num),M('mi',den))));}
  else if(m[2]){const ar=[...token.matchAll(/\(([٠-٩]+) ([+−]) ([٠-٩]+)\)([²³])/gu)];const group=(parts)=>{const [,a,op,b,p]=parts;return M('msup',M('mrow',sign('('),base(a),sign(op),base(b),sign(')')),base(p==='²'?'٢':'٣'));};out.push(visible(M('mrow',group(ar[0]),sign('−'),group(ar[1]))));}
  else if(m[3]){const [,n,p,op,r]=token.match(/^([٠-٩]+)([²³]) ([×+]) √([٠-٩]+)$/u);out.push(visible(M('mrow',power(n,p),sign(op),M('msqrt',base(r)))));}
  else if(m[4])out.push(el('bdi',{dir:'ltr'},token));
  else out.push(el('span',{style:'white-space:nowrap;'},token));
  end=m.index+token.length;
 }
 if(end<s.length)out.push(...qudReadable(s.slice(end),false));
 return out;
}
function decemberQuantMath(value){
 const s=String(value??'');
 const compare=/^(?:[٠-٩]+⁄[٠-٩]+(?: [−+×÷] [٠-٩]+⁄[٠-٩]+)?|٥ [−+] \(−?٥\)²|−?[٣] − \|−٣\||[٠-٩]+(?: [−+×÷=:] [٠-٩]+){1,4}|\(٢س\)⁻¹|٢\^س|٢س)$/u;
 const token=/(?:\([^)]{1,14}\)|[٠-٩]+)(?:\^[ \t]*(?:\([^)]{1,14}\)|[٠-٩]+|[\u0621-\u064a]+|[A-Za-z]+))|\([٠-٩]+، [٠-٩]+\)|[سص] [<=] (?:صفر|[٠-٩]+)|\([٠-٩]+(?: [−+×÷] [٠-٩]+)+\)(?: [−+×÷=] −?[٠-٩]+)*|[٠-٩]+(?:٪|°)?(?: [−+×÷=:] −?[٠-٩]+(?:٪|°)?)+(?!\^)|−[٠-٩]+|[٠-٩]+°/gu;
 const ltr=t=>el('bdi',{dir:'ltr',style:'direction:ltr;unicode-bidi:isolate-override;white-space:nowrap;'},qudPercentSplit(t));
 const M=(tag,...children)=>{const n=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag);n.append(...children.filter(x=>x!=null));return n;};
 const visible=(expr,label)=>{const n=M('math',expr);n.setAttribute('dir','ltr');n.setAttribute('aria-label',label);n.style.cssText='direction:ltr;unicode-bidi:isolate;font-size:1em;vertical-align:middle;';return n;};
 if(compare.test(s)){
  if(s==='٢س')return visible(M('mrow',M('mn','٢'),M('mi','س')),s);
  if(!/[⁄²⁻^]/u.test(s)) return ltr(s);
  const mn=t=>M('mn',t),mo=t=>M('mo',t),mi=t=>M('mi',t),row=(...xs)=>M('mrow',...xs);
  const operand=t=>{
   if(t.includes('⁄')){const [n,d]=t.split('⁄');return M('mfrac',mn(n),mn(d));}
   if(t==='٢^س') return M('msup',mn('٢'),mi('س'));
   if(t==='(٢س)⁻¹')return M('msup',row(mo('('),mn('٢'),mi('س'),mo(')')),row(mo('−'),mn('١')));
   if(t.endsWith('²')){const inside=t.slice(1,-2); return M('msup',row(mo('('),inside.startsWith('−')?mo('−'):null,mn(inside.replace('−','')),mo(')')),mn('٢'));}
   return mn(t);
  };
  const math=M('math',row(...s.split(' ').map(t=>['−','+','×','÷'].includes(t)?mo(t):operand(t))));
  math.setAttribute('dir','ltr');math.setAttribute('aria-label',s);math.style.cssText='direction:ltr;unicode-bidi:isolate;font-size:1em;vertical-align:middle;';return math;
 }
 const out=[];let end=0;
 for(const m of s.matchAll(token)){
  if(m.index>end)out.push(quantBlendMath(s.slice(end,m.index)));
  if(m[0].includes('^')){
   const caret=m[0].indexOf('^'),powBase=m[0].slice(0,caret),rawExp=m[0].slice(caret+1).trim(),innerExp=rawExp.replace(/^\(|\)$/g,'');
   const expNode=/^[٠-٩0-9]+$/u.test(innerExp)?M('mn',innerExp):(innerExp.length===1&&/^[\u0621-\u064a]$/u.test(innerExp)?M('mi',innerExp):M('mrow',...Array.from(innerExp).filter(ch=>ch!==' ').map(ch=>/^[٠-٩0-9]$/u.test(ch)?M('mn',ch):/[−+×÷=]/.test(ch)?M('mo',ch):M('mi',ch))));
   const baseNode=/^\([^)]*\)$/u.test(powBase)?M('mrow',M('mo','('),...Array.from(powBase.slice(1,-1)).filter(ch=>ch!==' ').map(ch=>/^[٠-٩0-9]$/u.test(ch)?M('mn',ch):/[−+×÷=]/.test(ch)?M('mo',ch):M('mi',ch)),M('mo',')')):M('mn',powBase);
   out.push(visible(M('msup',baseNode,expNode),m[0]));end=m.index+m[0].length;continue;
  }
  const [a,op,b]=m[0].split(' ');
  out.push((op==='<'||op==='=')&&/^[سص]$/u.test(a)?visible(M('mrow',M('mi',a),M('mo',op),M(b==='صفر'?'mtext':'mn',b)),m[0]):ltr(m[0]));end=m.index+m[0].length;
 }
 if(end<s.length)out.push(quantBlendMath(s.slice(end)));
 return out;
}
function quantBlendLatestMath(value){
 const s=String(value??'');
 const N=(tag,...children)=>{const n=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag);n.append(...children);return n;};
 const mn=t=>N('mn',t), mi=t=>N('mi',t), mo=t=>N('mo',t), row=(...t)=>N('mrow',...t);
 const power=(p)=>N('msup',mi('س'),mn(p));
 const is05=Q.get('model')==='qud-quant-blend-05';
 const atom=t=>{
  if(t==='ط'||t==='س')return mi(t);
  if(t.includes('⁄')){const [a,b]=t.split('⁄');return N('mfrac',mn(a),mn(b));}
  if(t.endsWith('ط')||t.endsWith('س'))return row(mn(t.slice(0,-1)),mi(t.slice(-1)));
  if(t.endsWith('²')||t.endsWith('³'))return N('msup',mn(t.slice(0,-1)),mn(t.endsWith('²')?'٢':'٣'));
  return mn(t);
 };
 const operand='(?:[٠-٩]+(?:٫[٠-٩]+)?(?:⁄[٠-٩]+|[طس²³])?|[طس])';
 const expression=`${operand}(?: [−+×÷=] ${operand})+`;
 const authored={
  'س⁴ − ٣س² − ٢س² + ٥س':()=>row(power('٤'),mo('−'),mn('٣'),power('٢'),mo('−'),mn('٢'),power('٢'),mo('+'),mn('٥'),mi('س')),
  '٤س = −١٤':()=>row(mn('٤'),mi('س'),mo('='),mo('−'),mn('١٤')),
  'ص س = −١':()=>row(mi('ص'),mo('×'),mi('س'),mo('='),mo('−'),mn('١')),
  '٢س = ٣ + ص':()=>row(mn('٢'),mi('س'),mo('='),mn('٣'),mo('+'),mi('ص')),
  'س = −١':()=>row(mi('س'),mo('='),mo('−'),mn('١')),
  'س = ص':()=>row(mi('س'),mo('='),mi('ص')),
  'س − ص':()=>row(mi('س'),mo('−'),mi('ص')),
  'ص = ٢⁄٧':()=>row(mi('ص'),mo('='),N('mfrac',mn('٢'),mn('٧'))),
  'س = ٥':()=>row(mi('س'),mo('='),mn('٥')),
  'س + ل = ٣٧':()=>row(mi('س'),mo('+'),mi('ل'),mo('='),mn('٣٧')),
 };
 const shared=/س⁴ − ٣س² − ٢س² \+ ٥س|٤س = −١٤|ص س = −١|٢س = ٣ \+ ص|س = −١|س = ص|س − ص|ص = ٢⁄٧|س = ٥|س \+ ل = ٣٧|\(−?[٠-٩]+، −?[٠-٩]+\)|−?[٠-٩]+⁄[٠-٩]+|−[٠-٩]+|[٠-٩]+ط|[٠-٩]+ : [٠-٩]+ : [٠-٩]+|[٠-٩]+(?: [−+×÷=] [٠-٩]+)+/gu;
 const token=is05?new RegExp(`(?:${expression})|(?:[٠-٩]+[²³])|${shared.source}`,'gu'):shared;
 const out=[];let end=0;
 for(const m of s.matchAll(token)){
  if(m.index>end)out.push(...quantBlendMath(s.slice(end,m.index)));
  const t=m[0], frac=t.match(/^(−?)([٠-٩]+)⁄([٠-٩]+)$/u);
  let expr=authored[t]?.(),dir='rtl';
  if(frac){const [,negative,num,den]=frac;expr=row(...(negative?[mo('−')]:[]),N('mfrac',mn(num),mn(den)));}
  if(!expr&&is05&&new RegExp(`^(?:${expression}|[٠-٩]+[²³])$`,'u').test(t))expr=row(...t.split(' ').map(k=>/^[−+×÷=]$/u.test(k)?mo(k):atom(k)));
  if(!expr&&t.endsWith('ط'))expr=row(mn(t.slice(0,-1)),mi('ط'));
  if(!expr&&t[0]!=='(')expr=row(...t.split(/(\s*[−+×÷=:]\s*)/u).filter(Boolean).map(k=>/^[٠-٩]+$/u.test(k)?mn(k):mo(k.trim())));
  if(expr){const math=N('math',expr);math.setAttribute('dir',dir);math.setAttribute('aria-label',t);math.style.cssText='direction:'+dir+';unicode-bidi:isolate;font-size:'+(frac&&s===t?'1.25em':'1em')+';vertical-align:middle';out.push(math);}
  else out.push(el('bdi',{dir:'rtl',style:'unicode-bidi:isolate;white-space:nowrap;'},t));
  end=m.index+t.length;
 }
 if(end<s.length)out.push(...quantBlendMath(s.slice(end)));
 return out;
}
function quantBlend06Math(value, fitLong=false, wrapModel11=false){
 const ns='http://www.w3.org/1998/Math/MathML';
 const build=(tag,...kids)=>{const node=document.createElementNS(ns,tag); node.append(...kids); return node;};
 const pattern=/(?:[٠-٩]+(?:٫[٠-٩]+)?|frac|pow|root|[ء-ي]|[()+−×÷=<>:؛،%;٪°–…]|\s+)/uy;
 const source=String(value??'');
 const parse=expression=>{
  if(expression.length>240)throw Error('Formula length');
  const tokens=[];
  for(let pos=0;pos<expression.length;){
   pattern.lastIndex=pos;const hit=pattern.exec(expression);
   if(!hit)throw Error('Formula token');
   if(hit[0].trim())tokens.push(hit[0]);pos=pattern.lastIndex;
  }
  let pos=0;
  const expect=t=>{if(tokens[pos++]!==t)throw Error('Formula delimiter');};
  const seq=(depth=0)=>{
   if(depth>12)throw Error('Formula depth');
   const nodes=[];
   while(pos<tokens.length&&tokens[pos]!==';'&&tokens[pos]!==')'){
    const t=tokens[pos++];
    if(t==='('){const inner=seq(depth+1);expect(')');nodes.push(build('mrow',build('mo','('),inner,build('mo',')')));}
    else if(t==='frac'||t==='pow'||t==='root'){
     expect('(');const first=seq(depth+1);
     if(t==='root'&&tokens[pos]===')')nodes.push(build('msqrt',first));
     else {expect(';');const second=seq(depth+1);nodes.push(build(t==='frac'?'mfrac':t==='pow'?'msup':'mroot',first,second));}
     expect(')');
    }else if(/^[٠-٩]/u.test(t))nodes.push(build('mn',t));
    else if(/^[ء-ي]$/u.test(t))nodes.push(build('mi',t));
    else nodes.push(build('mo',t));
   }
   if(!nodes.length)throw Error('Formula operand');
   return nodes.length===1?nodes[0]:build('mrow',...nodes);
  };
  const expressionTree=seq();if(pos!==tokens.length)throw Error('Formula tail');
  const math=build('math',expressionTree);math.setAttribute('dir','rtl');math.style.cssText='direction:rtl;unicode-bidi:isolate;vertical-align:middle;font-size:1.1em';if(fitLong&&expression.length>=26)math.style.fontSize='min(1.1em, 7.5vw)';return math;
 };
 const out=[];let end=0;
 for(const m of source.matchAll(/⟦([^⟦⟧]+)⟧/gu)){
  if(m.index>end)out.push(...quantBlendLatestMath(source.slice(end,m.index)));
  try{
   const expr=m[1];
   const lineBreak=wrapModel11?(expr.startsWith('(−٣٢) − ')?expr.indexOf(' + '):expr.startsWith('frac(pow(١٤٣٧;٢)')?expr.indexOf(' − frac('):expr.startsWith('−٣٢ − ١ + ')?expr.indexOf(' = '):-1):-1;
   if(lineBreak>0){
    const lines=[expr.slice(0,lineBreak),expr.slice(lineBreak+1)];
    const period=source[m.index+m[0].length]==='.';
    out.push(el('span',{class:'q11-math-lines',dir:'rtl',role:'math','aria-label':expr,'data-period':period?'.':null},lines.map((line,i)=>{const math=parse(line);math.style.fontSize='min(1em, 20px)';math.setAttribute('aria-hidden','true');return el('span',{style:'white-space:nowrap;'},math,period&&i===lines.length-1?'.':null);})));
    if(period){end=m.index+m[0].length+1;continue;}
   }else out.push(parse(expr));
  }catch(err){console.error(err);out.push(document.createTextNode(m[1]));}
  end=m.index+m[0].length;
 }
 if(end<source.length)out.push(...quantBlendLatestMath(source.slice(end)));
 return out;
}
function quantBlendStem(value,format=quantBlendMath){
 const m=String(value??'').match(/^([\s\S]+)\nالقيمة الأولى:\s*([^\n]+)\nالقيمة الثانية:\s*([^\n]+)$/u);
 if(!m)return format(value);
 const cell=(label,v)=>el('span',{style:'display:block;border:1px solid #a99356;border-radius:.42rem;padding:.35em .5em;background:#fffdf3;min-width:0;'},el('span',{style:'display:block;font-size:.78em;color:#314d6f;'},label),el('span',{style:'display:block;'},format(v.replace(/\.$/u,''))));
 return [el('span',{style:'display:block;'},format(m[1])),el('span',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.38em;margin-top:.35em;'},cell('القيمة الأولى:',m[2]),cell('القيمة الثانية:',m[3]))];
}

function pilotLines(head){
 const intro=head.querySelector(':scope > .sqcompare-intro');
 if(intro)return pilotLines(intro)+1+Math.max(...Array.from(head.querySelectorAll('.sqcompare-value'),pilotLines))+(head.querySelector('.sqcompare-outro')?pilotLines(head.querySelector('.sqcompare-outro')):0);
 const size=parseFloat(getComputedStyle(head).fontSize), rects=[];
 for(const child of head.childNodes){
  if(!child.textContent.trim())continue;
  if(child.nodeType===Node.TEXT_NODE){const range=new Range();range.selectNodeContents(child);rects.push(...range.getClientRects());}
  else if(head.lang==='en'||head.closest('.seg-secondary-quiz.sq-pilot,.sq-tah-quiz'))rects.push(...child.getClientRects());
  else rects.push(child.getBoundingClientRect());
 }
 const centers=rects.filter(r=>r.width>.5&&r.height>.5).map(r=>(r.top+r.bottom)/2).sort((a,b)=>a-b), rows=[];
 for(const y of centers)if(!rows.length||y-rows.at(-1)>size*.72)rows.push(y);
 return rows.length;
}
function fitPilotQuestion(head){
 if(!head?.isConnected)return;
 head.classList.remove('sqtitle-long','sqtitle-maw-size');
 if(head.closest('.sq-qud-reviewed'))return;
 if(pilotLines(head)>3||head.closest(".sq-tah-quiz")&&head.scrollWidth>head.clientWidth+1||head.closest(".sq-structured")&&head.querySelector(".srtlm")&&head.scrollWidth>head.clientWidth+1)head.classList.add('sqtitle-long');
 if(head.closest('.maw-run'))head.classList.add('sqtitle-maw-size');
}
const norm=s=>String(s??'').trim().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٫/g,'.').replace(/[−–]/g,'-').replace(/[‎‏؜]/g,'').replace(/[،;]/g,',').replace(/\s+/g,'').replace(/^\((.*)\)$/,'$1');
function frac(x){const y=x.replace(/^([\d./]+)-$/,'-$1');if(!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/\d+)?$/.test(y))return null;const [a,b='1']=y.split('/'),[u,z='']=a.replace(/^[+\-]/,'').split('.');const d=BigInt(b)*10n**BigInt(z.length);return d===0n?null:[BigInt((a.startsWith('-')?'-':'')+(u||'0')+z),d];}
function scalar(x,y){const a=frac(x),b=frac(y);return a&&b?a[0]*b[1]===b[0]*a[1]:x===y;}
function same(q,v){if(q.options)return v===q.key;if(!v?.trim()||q.size&&q.size!==q.which)return false;const a=norm(v).split(',');return String(q.key).split('|').some(k=>{const b=norm(k).split(',');return a.length===b.length&&a.every((x,i)=>scalar(x,b[i]));});}
function saFractionForm(k,q){
 if(k==='c5legacy'&&!q.options&&q.stem==='اكتب الكسر العشري ٠٫٢٥ على صورة كسر اعتيادي في أبسط صورة.')return 'fraction';
 if(!q.options&&((/^sa6(?:t1-(?:practice|scored)|-wizari-t1)$/.test(k)&&Array.isArray(q.stem)&&q.stem[0]==='ما الكسر العشري المكافئ لـ ')||(k==='sa6'&&q.stem==='ما الصيغة العشرية للكسر «٢ على ٥»؟')))return 'decimal';
 if(q.options||!Array.isArray(q.stem))return '';
 const tail=q.stem.at(-1);
 if(/^sa12t1-(?:practice|scored)$/.test(k)&&tail===' اكتب الناتج ككسر في أبسط صورة.')return 'fraction';
 if((/^sa8(?:t1-(?:practice|scored)|-wizari-t1)$/.test(k)||grade8ReviewBank(k))&&tail===' في أبسط صورة.')return 'simplest';
 if(k==='c8scored'&&tail===' في أبسط صورة تساوي:'&&q.stem[1]?.[0]==='rtlm')return 'simplest';
 return '';
}
function saFractionFormOkay(form,v){
 if(!form)return true;
 const s=norm(v).replace(/^([\d/]+)-$/,'-$1');
 if(form==='decimal')return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s);
 if(form==='simplest'&&!s.includes('/'))return true;
 const m=/^[+-]?(\d+)\/(\d+)$/.exec(s);
 if(!m)return false;
 let a=BigInt(m[1]),b=BigInt(m[2]);if(b===0n)return false;
 while(b)[a,b]=[b,a%b];
 return a===1n;
}
function fig(q,signedFigureDir,qudReviewed=false){if(q.reviewTable){const {fields,rows}=q.reviewTable;return el('table',{style:'margin:.75rem auto;border-collapse:collapse;text-align:center;max-width:100%;font-size:1rem', 'aria-label':'الجدول المرفق بالسؤال'},E('thead',null,E('tr',null,fields.map(v=>el('th',{scope:'col',style:'border:1px solid #8d886f;padding:.22rem .6rem'},v)))),E('tbody',null,rows.map(r=>E('tr',null,r.map(v=>el('td',{style:'border:1px solid #8d886f;padding:.22rem .6rem'},el('bdi',{dir:'ltr'},String(v))))))));}if(q.figure){const ns='http://www.w3.org/2000/svg';function svg([tag,attrs,cs,t]){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs||{}))if(!['width','height'].includes(k)||tag!=='svg')e.setAttribute(k,k==='marker-end'?'url(#study-arr)':v);if(tag==='svg'){e.setAttribute('role','img');e.setAttribute('aria-label',e.getAttribute('aria-label')||'الرسم المرفق بالسؤال');const d=document.createElementNS(ns,'defs'),m=document.createElementNS(ns,'marker'),a=document.createElementNS(ns,'path');for(const [k,v] of Object.entries({id:'study-arr',markerWidth:'7',markerHeight:'7',refX:'5',refY:'3.5',orient:'auto'}))m.setAttribute(k,v);a.setAttribute('d','M0 0 L7 3.5 L0 7 z');m.append(a);d.append(m);e.append(d);}if(tag==='text'&&signedFigureDir&&/^[−-][0-9٠-٩۰-۹]+(?:[.٫][0-9٠-٩۰-۹]+)?$/u.test(t??'')&&attrs['text-anchor']==='middle')e.setAttribute('direction',signedFigureDir);if(t){
 if(qudReviewed&&tag==='text'&&/[%٪]/u.test(t)) {
  const re=qudPercentPattern();let start=0;
  for(const m of t.matchAll(re)){if(m.index>start)e.append(t.slice(start,m.index));const span=document.createElementNS(ns,'tspan');span.setAttribute('direction','ltr');span.setAttribute('unicode-bidi','bidi-override');span.classList.add('sq-qud-svg-percent');span.textContent='٪'+(m[1]??m[2]);e.append(span);start=m.index+m[0].length;}
  if(start<t.length)e.append(t.slice(start));
 }else e.append(t);
}if(Array.isArray(cs))e.append(...cs.map(svg));return e;}return E('figure','sfig',svg(q.figure));}if(q.diagram?.type==='comparison'){const left=ar(q.diagram.left),right=ar(q.diagram.right);if(q.comparisonRTL)return el('div',{class:'scomp',style:'direction:rtl'},el('bdi',{dir:'ltr'},left),' □ ',el('bdi',{dir:'ltr'},right));return E('div','scomp',left+'   □   '+right);}if(q.diagram?.type==='dot_array'){const {rows,columns}=q.diagram;return el('div',{class:'sarray',role:'img','aria-label':ar(rows)+' صفوف ونقاط كل صف '+ar(columns),style:`grid-template-columns:repeat(${columns},1fr)`},Array.from({length:rows*columns},()=>el('span',{'aria-hidden':true})));}if(q.vertical)return E('div','svert',E('div',null,ar(q.vertical.top)),E('div',null,E('span',null,q.vertical.operator),ar(q.vertical.bottom)));if(q.gears){const count=q.gears.length;return el('div',{class:'schips',dir:'ltr','aria-label':'الأسنان لكل ترس، بالترتيب'},q.gears.map((n,i)=>E('span','sbtn',`${'ABCDE'[i]}: ${ar(n)} ⚙`)));}if(q.visual?.kind==='cubes')return el('div',{class:'scomp','aria-label':ar(q.visual.value)+' مكعبات'},'■ '.repeat(q.visual.value));if(q.visual?.kind==='compass')return el('div',{class:'scomp','aria-label':'بوصلة'},['↑','→','↓','←'][q.visual.value%4]+' 🧭');return null;}
// Only release report links for bank/form/question IDs verified by the private intake.
const mistakeRoutes={"azhar-arud-arud-intro-practice":{"azhar-arud-arud-intro-practice":["azhar-arud-arud-intro-practice-01","azhar-arud-arud-intro-practice-02","azhar-arud-arud-intro-practice-03","azhar-arud-arud-intro-practice-04"]},"azhar-arud-feet-practice":{"azhar-arud-feet-practice":["azhar-arud-feet-practice-01","azhar-arud-feet-practice-02","azhar-arud-feet-practice-03","azhar-arud-feet-practice-04"]},"azhar-arud-notation-practice":{"azhar-arud-notation-practice":["azhar-arud-notation-practice-01","azhar-arud-notation-practice-02","azhar-arud-notation-practice-03","azhar-arud-notation-practice-04"]},"azhar-arud-terminology-practice":{"azhar-arud-terminology-practice":["azhar-arud-terminology-practice-01","azhar-arud-terminology-practice-02","azhar-arud-terminology-practice-03","azhar-arud-terminology-practice-04"]},"azhar-arud-wafir-practice":{"azhar-arud-wafir-practice":["azhar-arud-wafir-practice-01","azhar-arud-wafir-practice-02","azhar-arud-wafir-practice-03","azhar-arud-wafir-practice-04"]},"azhar-arud-kamil-practice":{"azhar-arud-kamil-practice":["azhar-arud-kamil-practice-01","azhar-arud-kamil-practice-02","azhar-arud-kamil-practice-03","azhar-arud-kamil-practice-04"]},"azhar-arud-hazaj-practice":{"azhar-arud-hazaj-practice":["azhar-arud-hazaj-practice-01","azhar-arud-hazaj-practice-02","azhar-arud-hazaj-practice-03","azhar-arud-hazaj-practice-04"]},"azhar-arud-rajaz-practice":{"azhar-arud-rajaz-practice":["azhar-arud-rajaz-practice-01","azhar-arud-rajaz-practice-02","azhar-arud-rajaz-practice-03","azhar-arud-rajaz-practice-04"]},"azhar-arud-ramal-practice":{"azhar-arud-ramal-practice":["azhar-arud-ramal-practice-01","azhar-arud-ramal-practice-02","azhar-arud-ramal-practice-03","azhar-arud-ramal-practice-04"]},"azhar-arud-mutaqarib-practice":{"azhar-arud-mutaqarib-practice":["azhar-arud-mutaqarib-practice-01","azhar-arud-mutaqarib-practice-02","azhar-arud-mutaqarib-practice-03","azhar-arud-mutaqarib-practice-04"]},"azhar-arud-tawil-practice":{"azhar-arud-tawil-practice":["azhar-arud-tawil-practice-01","azhar-arud-tawil-practice-02","azhar-arud-tawil-practice-03","azhar-arud-tawil-practice-04"]},"azhar-arud-term-1-practice":{"azhar-arud-term-1-practice":["azhar-arud-arud-intro-practice-01","azhar-arud-arud-intro-practice-02","azhar-arud-arud-intro-practice-03","azhar-arud-arud-intro-practice-04","azhar-arud-feet-practice-01","azhar-arud-feet-practice-02","azhar-arud-feet-practice-03","azhar-arud-feet-practice-04","azhar-arud-notation-practice-01","azhar-arud-notation-practice-02","azhar-arud-notation-practice-03","azhar-arud-notation-practice-04","azhar-arud-terminology-practice-01","azhar-arud-terminology-practice-02","azhar-arud-terminology-practice-03","azhar-arud-terminology-practice-04","azhar-arud-wafir-practice-01","azhar-arud-wafir-practice-02","azhar-arud-wafir-practice-03","azhar-arud-wafir-practice-04","azhar-arud-kamil-practice-01","azhar-arud-kamil-practice-02","azhar-arud-kamil-practice-03","azhar-arud-kamil-practice-04","azhar-arud-hazaj-practice-01","azhar-arud-hazaj-practice-02","azhar-arud-hazaj-practice-03","azhar-arud-hazaj-practice-04","azhar-arud-rajaz-practice-01","azhar-arud-rajaz-practice-02","azhar-arud-rajaz-practice-03","azhar-arud-rajaz-practice-04","azhar-arud-ramal-practice-01","azhar-arud-ramal-practice-02","azhar-arud-ramal-practice-03","azhar-arud-ramal-practice-04","azhar-arud-mutaqarib-practice-01","azhar-arud-mutaqarib-practice-02","azhar-arud-mutaqarib-practice-03","azhar-arud-mutaqarib-practice-04","azhar-arud-tawil-practice-01","azhar-arud-tawil-practice-02","azhar-arud-tawil-practice-03","azhar-arud-tawil-practice-04"]},"qud-compact-practice":{"qud-compact-extra-practice":["qcompact-b48cbc61d7024534","qcompact-e5598d97b43ad8c2","qcompact-e44fefe620e89d0d","qcompact-8587acebaffcfa6a","qcompact-c2bcffbddde749ed","qcompact-56cd66b7f7139e02","qcompact-50c11885b6981223","qcompact-00171d319e229515","qcompact-0d49eea2493e4e48","qcompact-68ad876e1c38ff69","qcompact-fdd0ebefa2145880","qcompact-b5f00d93c7dba674","qcompact-6ca4ea1df855864f","qcompact-3806159589a190e3","qcompact-a7c0ce3d3ab98110"]},"azhar-arud-arud-intro-scored":{"azhar-arud-arud-intro-scored":["azhar-arud-arud-intro-scored-01","azhar-arud-arud-intro-scored-02","azhar-arud-arud-intro-scored-03","azhar-arud-arud-intro-scored-04"]},"azhar-arud-feet-scored":{"azhar-arud-feet-scored":["azhar-arud-feet-scored-01","azhar-arud-feet-scored-02","azhar-arud-feet-scored-03","azhar-arud-feet-scored-04"]},"azhar-arud-notation-scored":{"azhar-arud-notation-scored":["azhar-arud-notation-scored-01","azhar-arud-notation-scored-02","azhar-arud-notation-scored-03","azhar-arud-notation-scored-04"]},"azhar-arud-terminology-scored":{"azhar-arud-terminology-scored":["azhar-arud-terminology-scored-01","azhar-arud-terminology-scored-02","azhar-arud-terminology-scored-03","azhar-arud-terminology-scored-04"]},"azhar-arud-wafir-scored":{"azhar-arud-wafir-scored":["azhar-arud-wafir-scored-01","azhar-arud-wafir-scored-02","azhar-arud-wafir-scored-03","azhar-arud-wafir-scored-04"]},"azhar-arud-kamil-scored":{"azhar-arud-kamil-scored":["azhar-arud-kamil-scored-01","azhar-arud-kamil-scored-02","azhar-arud-kamil-scored-03","azhar-arud-kamil-scored-04"]},"azhar-arud-hazaj-scored":{"azhar-arud-hazaj-scored":["azhar-arud-hazaj-scored-01","azhar-arud-hazaj-scored-02","azhar-arud-hazaj-scored-03","azhar-arud-hazaj-scored-04"]},"azhar-arud-rajaz-scored":{"azhar-arud-rajaz-scored":["azhar-arud-rajaz-scored-01","azhar-arud-rajaz-scored-02","azhar-arud-rajaz-scored-03","azhar-arud-rajaz-scored-04"]},"azhar-arud-ramal-scored":{"azhar-arud-ramal-scored":["azhar-arud-ramal-scored-01","azhar-arud-ramal-scored-02","azhar-arud-ramal-scored-03","azhar-arud-ramal-scored-04"]},"azhar-arud-mutaqarib-scored":{"azhar-arud-mutaqarib-scored":["azhar-arud-mutaqarib-scored-01","azhar-arud-mutaqarib-scored-02","azhar-arud-mutaqarib-scored-03","azhar-arud-mutaqarib-scored-04"]},"azhar-arud-tawil-scored":{"azhar-arud-tawil-scored":["azhar-arud-tawil-scored-01","azhar-arud-tawil-scored-02","azhar-arud-tawil-scored-03","azhar-arud-tawil-scored-04"]},"azhar-arud-term-1-scored":{"azhar-arud-term-1-scored":["azhar-arud-arud-intro-scored-01","azhar-arud-arud-intro-scored-02","azhar-arud-arud-intro-scored-03","azhar-arud-arud-intro-scored-04","azhar-arud-feet-scored-01","azhar-arud-feet-scored-02","azhar-arud-feet-scored-03","azhar-arud-feet-scored-04","azhar-arud-notation-scored-01","azhar-arud-notation-scored-02","azhar-arud-notation-scored-03","azhar-arud-notation-scored-04","azhar-arud-terminology-scored-01","azhar-arud-terminology-scored-02","azhar-arud-terminology-scored-03","azhar-arud-terminology-scored-04","azhar-arud-wafir-scored-01","azhar-arud-wafir-scored-02","azhar-arud-wafir-scored-03","azhar-arud-wafir-scored-04","azhar-arud-kamil-scored-01","azhar-arud-kamil-scored-02","azhar-arud-kamil-scored-03","azhar-arud-kamil-scored-04","azhar-arud-hazaj-scored-01","azhar-arud-hazaj-scored-02","azhar-arud-hazaj-scored-03","azhar-arud-hazaj-scored-04","azhar-arud-rajaz-scored-01","azhar-arud-rajaz-scored-02","azhar-arud-rajaz-scored-03","azhar-arud-rajaz-scored-04","azhar-arud-ramal-scored-01","azhar-arud-ramal-scored-02","azhar-arud-ramal-scored-03","azhar-arud-ramal-scored-04","azhar-arud-mutaqarib-scored-01","azhar-arud-mutaqarib-scored-02","azhar-arud-mutaqarib-scored-03","azhar-arud-mutaqarib-scored-04","azhar-arud-tawil-scored-01","azhar-arud-tawil-scored-02","azhar-arud-tawil-scored-03","azhar-arud-tawil-scored-04"]},"qud-compact-scored":{"qud-compact-01":["qcompact-e7f5b2d765f92c99","qcompact-85d615ec506571ae","qcompact-e27d9bd1e9a04d97","qcompact-e199ebc428babe60","qcompact-23ef2ba8bbc93cd7","qcompact-b5a9282e840d005e","qcompact-f0efc82ec19a3bec","qcompact-66263b16bccefa02","qcompact-7326a91acfefc971","qcompact-8dab46ddc2efb467","qcompact-2ab151519595c6eb","qcompact-bc495897923f7ea1","qcompact-49ceb38349fe5f81","qcompact-c8f97f8724882231","qcompact-85149092c49d66fc","qcompact-d23c8216208bca13","qcompact-c6d037dad786651a","qcompact-1cede8f81471eb66","qcompact-cc1afbf782bcc583","qcompact-fa0278cf256c8d6f","qcompact-32a4bc4e4470a1ed","qcompact-73194478f480d2e9","qcompact-9fbaac92f8f8d3ab","qcompact-5bd36d8032381426","qcompact-0e26624d70c5c38c","qcompact-121766712b69ffbc","qcompact-730df3189ce2709b","qcompact-accc5f35ccdff76e","qcompact-3b360b96d2ec5ee2","qcompact-fbd8baca2252a19f"],"qud-compact-02":["qcompact-4ad039e40ea57f85","qcompact-d37603610bab8a57","qcompact-0c0ca57d4d57e948","qcompact-859cec25c64666ed","qcompact-cf70d6d1c1c6c056","qcompact-9502ff3be7785bb1","qcompact-9db632c3600c6475","qcompact-2106685a0f67b930","qcompact-4d43043c472a9831","qcompact-b57309799d80591d","qcompact-395001a5b39f54e8","qcompact-2e057a9849235dd4","qcompact-5a533912d2b3ca05","qcompact-77fe5f14f0d0f684","qcompact-20bccc6e551e2685","qcompact-b64ae26efd77c268","qcompact-4d21cbfc44e30598","qcompact-76f215cfe01098c3","qcompact-f71619303ff3d945","qcompact-2e14ee56982679d6","qcompact-4e26ffef547a2f00","qcompact-0b788e3d09070274","qcompact-ae0f8e161122de2a","qcompact-a574e9df4cc7e8ff","qcompact-7b6c425387c69f38","qcompact-95f175ae28686dcc","qcompact-cce9575907ae03a1","qcompact-f852cbb2b86b7d47","qcompact-5455c72e28fd16b7","qcompact-95873647c32499f6","qcompact-856cfba6d5775ced"],"qud-compact-03":["qcompact-fd2e37b9764673be","qcompact-63df8799cd49cfa4","qcompact-33ba2be858b92983","qcompact-44f53ccb26146668","qcompact-799804101442e11f","qcompact-bc935102d6e9ee94","qcompact-6b89cac9ca74c4f6","qcompact-0d63b3987f5f98b1","qcompact-bc30bcafd7f17b8f","qcompact-143ed9871e95bfa3","qcompact-b660b836438992e0","qcompact-b2210d71e25c20b1","qcompact-b4f41d12d5a0c292","qcompact-b967c6d56d947812","qcompact-b02fc49b721b0766","qcompact-ef74cddd19e37969","qcompact-b02374bb0e8ec4c9","qcompact-04f2261d8a3d7e7d","qcompact-366515f72fbc704d","qcompact-c8b900fd04521dc9","qcompact-0f17acb9cfdf0b25","qcompact-20f58d220d20e469","qcompact-a1326402c83cc0e6","qcompact-9cea584f5e16f7e5","qcompact-07573ffd486b1278","qcompact-cce1f31b106392f1","qcompact-fc61b94d43b77704","qcompact-b44cbd07a3107532"],"qud-compact-04":["qcompact-870e0d8d4fed9de7","qcompact-1a65680bf749f7d8","qcompact-02a67478317450c7","qcompact-2ac96a1bb372eea6","qcompact-5b63d030def99ff3","qcompact-552e58ccfcfb0cb1","qcompact-78a14f77955cf033","qcompact-2e6f86a486fec613","qcompact-cfecf5303f2600ec","qcompact-fc6bbb852792e9a0","qcompact-b4f472c94f849b9b","qcompact-aa71877ab35ee2bc","qcompact-83ef8224dca02264","qcompact-42fabfb1fbcee93c","qcompact-60f9911f7e352a90","qcompact-88b346cefab06b7d","qcompact-7beaf5f2ad3d25f4","qcompact-1023563dd2d65d34","qcompact-fbc0c83487138cc7","qcompact-b89a69e4f248a9d1","qcompact-0f5db29f0817c48c","qcompact-c9428245f996a755","qcompact-8cdef5d4556f4f01","qcompact-ce3cea8f25fca57c","qcompact-4b5c86216d7ef2e8","qcompact-6cffb15eb2a8e066","qcompact-2067bfadd7bced43","qcompact-98a1cfddaee38614","qcompact-589262ee21446f05","qcompact-09d92eaa55dbd226","qcompact-e3a7dd7c67055bc2","qcompact-ebf992e4e2d0485e"]}};
function mistakeLink(bank,form,id){
 const banks=mistakeRoutes[bank];
 if(typeof id!=='string'||!Object.hasOwn(mistakeRoutes,bank)||!Object.hasOwn(banks,form)||!banks[form].includes(id))return null;
 const url=new URL("https://script.google.com/macros/s/AKfycbwGlphwpxCLgon_k4dbPiaC_MEgEoudqb59SEqQsCa0hIzXeaBtOYr9azeaaEqP85ywQQ/exec");url.searchParams.set('r',[bank,form,id].join('.'));
 return el('a',{href:url.href,target:'_blank',rel:'noopener noreferrer',class:'sbtn mistake-link','aria-label':'أبلغ عن خطأ في هذا السؤال (يفتح في نافذة جديدة)'},'أبلغ عن خطأ في هذا السؤال');
}
const classic=x=>({id:x.id,title:x.title,note:x.note,items:x.items.map(y=>({id:y.id,stem:y.q[0],options:y.q[1].length?y.q[1]:null,key:y.q[2],exp:y.q[3],points:1,gears:y.gears,visual:y.visual,figure:y.figure,display:y.display}))});
const tahs=Object.freeze({math:'الرياضيات',physics:'الفيزياء',chemistry:'الكيمياء',biology:'الأحياء'});
// Tahseeli mathematics practice and timed models.
const tahMathCandidateIds=new Set(['tahseeli-book-math-01','tahseeli-book-math-02','tahseeli-book-math-03','tahseeli-book-math-04','tahseeli-book-math-05','tahseeli-book-math-06','tahseeli-book-math-07','tahseeli-book-math-08','tahseeli-book-math-09','tahseeli-book-math-10']);
const tahExtraCandidateIds=Object.freeze({physics:['tahseeli-book-physics-01','tahseeli-book-physics-02','tahseeli-book-physics-03','tahseeli-book-physics-04'],biology:['tahseeli-book-biology-01','tahseeli-book-biology-02','tahseeli-book-biology-03','tahseeli-book-biology-04'],chemistry:['tahseeli-book-chemistry-01','tahseeli-book-chemistry-02','tahseeli-book-chemistry-03','tahseeli-book-chemistry-04']});
const tahBookCandidateBank=k=>/^tahseeli-book-(math|physics|chemistry|biology)-(scored|practice)$/.exec(k);
const tahMathCandidateMode=k=>tahBookCandidateBank(k)?.[2];
const tahMathCandidateRoute=(practice,model)=>hub({track:'quiz',bank:'tahseeli-book-'+model.split('-')[2]+'-'+(practice?'practice':'scored'),model});
const tahMathCandidateText=value=>tahModelMath(value,false,true,tahBookCandidateBank(Q.get('bank'))?.[1]==='chemistry');
function fitTahMathCandidate(area){
 for(const block of area.querySelectorAll('.sqtitle,.sopts button > span,.sfeedback p')){
  for(const math of block.querySelectorAll('math')){
   math.style.zoom='1';
   const option=block.closest('.sopts button');
   const style=getComputedStyle(block);
   const room=option?option.clientWidth-76:block.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0)-18;
   const width=math.getBoundingClientRect().width;
   if(room>0&&width>room)math.style.zoom=String(room/width);
  }
 }
}
const tahBookMode=k=>/^tahseeli-model-(scored|practice)$/.exec(k)?.[1];
const tahBookModel=(id,practice=false)=>hub({track:'quiz',bank:'tahseeli-model-'+(practice?'practice':'scored'),model:id});
const tahSubjectMode=k=>k==='tahseeli-subject-practice';
const tahSubjectRoute=id=>hub({track:'quiz',bank:'tahseeli-subject-practice',model:id});
const tahSubjectId=id=>`tahseeli-subject-${id}-01`;
const tahSubjectData=()=>load('tahseeli-subject-practice','tah-subjects-01');
const tahExamMode=k=>/^tahseeli-exam-(scored|practice)$/.exec(k)?.[1];
const tahExamRoute=(id,practice=false)=>hub({track:'quiz',bank:'tahseeli-exam-'+(practice?'practice':'scored'),model:id});
const tahExamData=()=>load('tahseeli-exams','tah-exam-03');
function tahseeli(){
 const selected=Q.get('subject');
 if(Object.hasOwn(tahExtraCandidateIds,selected)){
  frame('التحصيلي · '+tahs[selected],'اختر اختبارًا مدته ١١٥ دقيقة أو تدريبًا بلا وقت يظهر فيه التصحيح وطريقة الحل فورًا.');
  root.classList.add('study-tahseeli-models');
  root.append(A('العودة إلى التحصيلي',hub({track:'tahseeli'}),'sbtn'));
  root.append(el('div',{class:'sgrid','aria-label':'نماذج '+tahs[selected]},tahExtraCandidateIds[selected].map((id,i)=>{
   const title='نموذج تدريبي رقم '+ar(i+1);
   const tile=card(title,'٥٠ سؤالًا · '+tahs[selected],E('div','schips',[
    el('a',{href:tahMathCandidateRoute(false,id),class:'sbtn','aria-label':'ابدأ الاختبار: '+title},'ابدأ الاختبار'),
    el('a',{href:tahMathCandidateRoute(true,id),class:'sbtn','aria-label':'وضع التدريب: '+title},'وضع التدريب')
   ]));
   tile.classList.add('qud-numbered-model');return tile;
  })));
  return;
 }
 frame('التحصيلي · الرياضيات','١٠ نماذج تدريبية في الرياضيات، كل نموذج ٥٠ سؤالًا. اختر اختبارًا مدته ١١٥ دقيقة أو تدريبًا بلا وقت يظهر فيه التصحيح وطريقة الحل فورًا.');
 root.classList.add('study-tahseeli-models');
 root.append(E('nav','schips',Object.keys(tahExtraCandidateIds).map(subject=>A(tahs[subject],hub({track:'tahseeli',subject}),'sbtn'))));
 root.append(proseNumberGap(el('h2',{id:'tah-latest'},'النماذج التدريبية')));
 const cards=Array.from(tahMathCandidateIds,(id,i)=>{
  const title='نموذج تدريبي رقم '+ar(i+1);
  const tile=card(title,'٥٠ سؤالًا · الرياضيات',E('div','schips',[
   el('a',{href:tahMathCandidateRoute(false,id),class:'sbtn','aria-label':'ابدأ الاختبار: '+title},'ابدأ الاختبار'),
   el('a',{href:tahMathCandidateRoute(true,id),class:'sbtn','aria-label':'وضع التدريب: '+title},'وضع التدريب')
  ]));
  tile.classList.add('qud-numbered-model');
  return tile;
 });
 root.append(el('div',{class:'sgrid','aria-labelledby':'tah-latest'},cards));
}
const oldTahseeliBank=k=>/^tahseeli-(?:math|mixed|subject-practice|(?:model|exam)-(?:scored|practice)|(?:drills|instant)-(?:math|physics|chemistry|biology))$/.test(k);
function tahSubjectMath(value){return tahModelMath(value,true);}
function tahModelMath(value,subject=false,candidate=false,chemistry=false){
 const digits=v=>candidate?v.replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]).replace(/(?<=[٠-٩])\.(?=[٠-٩])/gu,'٫'):v;
 const units=new Map([['²','2'],['³','3'],['⁴','4'],['⁵','5'],['⁶','6'],['⁷','7'],['⁸','8'],['⁹','9'],['⁰','0'],['¹','1'],['⁻','−'],['⁺','+'],['ˣ','x']]);
 if(subject){units.set('ᴬ','A');units.set('ᴮ','B');}
 const subs=new Map([...('₀₁₂₃₄₅₆₇₈₉ₙ₋₊')].map((c,i)=>[c,'0123456789n−+'[i]]));
 if(candidate)subs.set('ₓ','x');
 const ns='http://www.w3.org/1998/Math/MathML';
 function m(tag,...cs){const n=document.createElementNS(ns,tag);n.append(...cs.map(c=>typeof c==='string'?digits(c):c));return n;}
 const fractionTerms=new Map([['2π/3','{2π}/{3}'],['π/3','{π}/{3}'],['6/s','{6}/{s}'],['4x/(4x + h)','{4x}/{4x + h}'],['(x − 3)/x','{x − 3}/{x}'],['(4x + h)/(4x)','{4x + h}/{4x}'],['(4x − 12)/(4x)','{4x − 12}/{4x}'],['x/(2 + x)','{x}/{2 + x}'],['1/x','{1}/{x}'],['(9 + 2)/36','{9 + 2}/{36}'],['1/√n','{1}/{√n}'],['360°/5','{360°}/{5}']]);
 function prepare(s){if(candidate)return s;for(const [a,b] of fractionTerms)s=s.replaceAll(a,b);return s.replace(subject?subjectFraction:/(?<![\d])([−±]?(?:√)?\d+)\/([−±]?(?:√)?\d+)(?![\d])/gu,'{$1}/{$2}').replace('½','{1}/{2}');}
 const subjectFraction=/(?<![\d.])([−±]?(?:√)?\d+(?:\.\d+)?)\/([−±]?(?:√)?\d+(?:\.\d+)?)(?![\d.])/gu;
 const unitNames=['sin','cos','tan','cm','m','kg','eV','mA','μA','Ω','Hz'];
 const spacedUnitNames=['Ω','s','m','mol','g','N','Hz','eV','mL'];
 if(candidate)unitNames.push('sec','csc','cot','log','lim','dx');
 if(chemistry){const u=['atm','K','L','Pa','g','mol','V','M','aq','g','s','l','IUPAC'];unitNames.push(...u);spacedUnitNames.push(...u.slice(0,8));}
 if(subject){const extra=['L','K','s','V','T','W','μF','μC','mol','N','J','g','M','kPa','MB','u','kg','cm','mA'];unitNames.push(...extra);spacedUnitNames.push(...extra);}
 const mathToken=/[0-9]+(?:\.[0-9]+)?|[RZWIN]|[A-Za-zθπμΩ]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ˣᴬᴮ]+|[₀₁₂₃₄₅₆₇₈₉ₙ₋₊]+|[^\s]/gu;
 function mathRows(s){
  const slash=s.match(/^([−±]?\d+|√\d+)\/([−±]?\d+|√\d+)$/u);
  if(slash)return m('mfrac',mathRows(slash[1]),mathRows(slash[2]));
  const ts=prepare(s).match(mathToken)??[];let out=[];
  function sequence(until=''){
   const a=[];
   while(ts.length&&!(Array.isArray(until)?until.includes(ts[0]):ts[0]===until)){
    const x=ts.shift();let el;
    if(candidate&&((x==='^'&&ts[0]==='('&&a.length)||((x==='lim'||x==='∫'||x==='∑')&&ts[0]==='_'&&ts[1]==='['))){
     if(x==='^'){ts.shift();const exponent=sequence(')');if(ts[0]===')')ts.shift();a.push(m('msup',a.pop(),m('mrow',...exponent)));}
     else {ts.splice(0,2);const lower=m('mrow',...sequence(']'));if(ts[0]===']')ts.shift();if((x==='∫'||x==='∑')&&ts[0]==='^'&&ts[1]==='['){ts.splice(0,2);const upper=m('mrow',...sequence(']'));if(ts[0]===']')ts.shift();a.push(m(x==='∑'?'munderover':'msubsup',m('mo',x),lower,upper));}else a.push(m('munder',m('mtext',x),lower));}
     continue;
    }
    if(candidate&&(x==='log'||x==='√')&&ts[0]==='_'&&ts[1]==='['){
     ts.splice(0,2);const idx=m('mrow',...sequence(']'));if(ts[0]===']')ts.shift();
     if(x==='log')el=m('msub',m('mtext','log'),idx);
     else {if(ts[0]==='(')ts.shift();const rad=m('mrow',...sequence(')'));if(ts[0]===')')ts.shift();el=m('mroot',rad,idx);}
    }else if(candidate&&/^[₀-₉]+$/u.test(x)&&ts[0]==='P'&&/^[₀-₉]+$/u.test(ts[1]??'')){
     ts.shift();const r=ts.shift();const idx=v=>m('mtext',[...v].map(c=>subs.get(c)).join(''));
     el=m('mmultiscripts',m('mi','P'),idx(r),m('none'),m('mprescripts'),idx(x),m('none'));
    }else if(candidate&&(x==='⦃'||x==='⦄'))el=m('mo',x==='⦃'?'{':'}');
    else if(x==='{' ){
     const num=sequence('}');if(ts[0]==='}')ts.shift();
     if(ts[0]==='/'&&ts[1]==='{'){ts.splice(0,2);const den=sequence('}');if(ts[0]==='}')ts.shift();el=m('mfrac',m('mrow',...num),m('mrow',...den));}
     else el=m('mrow',...num);
    }else if(candidate&&(x==='⟦'||x==='⟪')){
     const end=x==='⟦'?'⟧':'⟫', rows=[];
     let cells=[];
     while(ts.length&&ts[0]!==end){
      cells.push(m('mtd',m('mrow',...sequence([',',';',end]))));
      if(ts[0]===',')ts.shift();
      else {rows.push(m('mtr',...cells));cells=[];if(ts[0]===';')ts.shift();}
     }
     if(ts[0]===end)ts.shift();
     el=m('mrow',m('mo',x==='⟦'?'[':'|'),m('mtable',...rows),m('mo',x==='⟦'?']':'|'));
    }else if(x==='√'||(candidate&&x==='∛')){
     const rootOf=r=>x==='∛'?m('mroot',r,m('mn','3')):m('msqrt',r);
     if(ts[0]==='('){ts.shift();el=rootOf(m('mrow',...sequence(')')));if(ts[0]===')')ts.shift();}
     else if(ts.length){const v=ts.shift();el=rootOf(m(/^\d/u.test(v)?'mn':'mi',v));}
     else el=m('mo',x);
    }else if(x==='('){const group=sequence(')');if(ts[0]===')')ts.shift();el=m('mrow',m('mo','('),...group,m('mo',')'));}
    else if(units.has(x[0])&&a.length){const base=a.pop();const t=[...x].map(c=>units.get(c)).join('');el=m('msup',base,m('mtext',t));}
    else if(subs.has(x[0])&&a.length){const base=a.pop();const t=[...x].map(c=>subs.get(c)).join('');el=m('msub',base,m('mtext',t));}
    else if(/^\d/u.test(x))el=m('mn',x);
    else if(/^[a-zA-ZθπμΩ]+$/u.test(x)){
     const isChemical=/^(?:[A-Z][a-z]?)+$/u.test(x)&&(chemistry||/[₀₁₂₃₄₅₆₇₈₉ₙ₋₊]/u.test(s));
     if(isChemical&&!unitNames.includes(x)){a.push(...x.match(/[A-Z][a-z]?/gu).map(z=>m('mtext',z)));continue;}
     el=m(unitNames.includes(x)?'mtext':'mi',x);
    }
    else el=m('mo',x);
    if(a.at(-1)?.localName==='mn'&&spacedUnitNames.includes(x)){const gap=m('mspace');gap.setAttribute('width','0.2em');a.push(gap);}
    a.push(el);
   }
   return a;
  }
  out=sequence();return m('mrow',...out);
 }
 if(typeof value!=='string')return rich(value);
 if (/^[−±]\d+(?:\.\d+)?$/u.test(value)) value='§'+value+'§';
 return value.split(/§([^§]+)§/u).flatMap((x,i)=>{
  if(!(i%2))return x.split('\n').flatMap((line,j)=>j?[document.createElement('br'),digits(line)]:[digits(line)]);
  const spoken=candidate?digits(x).replace(/log_\[([^\]]+)\]/gu,'لوغاريتم للأساس $1 لـ').replace(/√_\[([^\]]+)\]\(([^)]+)\)/gu,'الجذر من الرتبة $1 لـ $2').replaceAll('⦃','{').replaceAll('⦄','}').replace(/([⟦⟪])([^⟧⟫]+)[⟧⟫]/gu,(_,open,body)=>{
   const rows=body.split(';'); return (open==='⟦'?'مصفوفة':'محدد')+': '+rows.map((row,j)=>'الصف '+digits(String(j+1))+': '+row.replaceAll(',','، ')).join('؛ ');
  }).replaceAll('∛','الجذر التكعيبي لـ '):x;
  const n=m('math',mathRows(x));n.setAttribute('aria-label',spoken);n.setAttribute('dir','ltr');n.style.direction='ltr';n.style.unicodeBidi='isolate';n.style.display='inline-block';n.style.whiteSpace='nowrap';return [n];
 });
}

function sim1Math(value){
 if(!Array.isArray(value))return qudReadable(value,false);
 const speak=x=>{
  if(typeof x==='string')return x;
  const [tag,a]=x;
  if(tag==='frac')return speak(a[0])+' على '+speak(a[1]);
  if(tag==='rpow')return speak(a[0])+' أُس '+speak(a[1]);
  if(tag==='rsqrt')return 'الجذر التربيعي لـ '+speak(a[0]);
  if(tag==='rneg')return 'سالب '+speak(a[1]);
  return a.map(speak).join(tag==='rtlm'?' ':'');
 };
 return value.flatMap(x=>{
  if(typeof x==='string')return qudReadable(x,false);
  if(x[0]==='simbr')return [el('br',{})];
  const nodes=saSchoolMath([x]);
  return [el('span',{role:'math','aria-label':speak(x)},el('span',{'aria-hidden':'true'},nodes))];
 });
}
const standard26Bank=k=>k==='sa8t1-standard-2026'||k==='sa8t1-standard-2026-2'||k==='sa8t1-standard-2026-3'||k==='sa8t1-standard-2026-4'||k==='sa8t1-standard-2026-5';
const unknownQuiz=Error('Quiz not found');
async function getQuiz(k){
 if(k==='daily'){
  const v=await load('qud-quant-blend-a30','quant-blend-20-dec28-corr4-audit30');
  const all=[];for(const m of v.models)for(const it of m.items)all.push(it);
  const day=Math.floor(Date.now()/86400000),picked=[],seen=new Set();
  for(let i=0;picked.length<5&&i<all.length*2;i++){const j=(day*37+i*197)%all.length;if(seen.has(j)||!Array.isArray(all[j]?.q?.[1])||all[j].q[1].length!==4)continue;seen.add(j);picked.push(all[j]);}
  const items=picked.map((x,i)=>({id:'daily-'+day+'-'+i,domain:x.domain||'',q:x.q}));
  return {title:'تحدي اليوم',note:'خمسة أسئلة من بنوك مراجَعة، بلا وقت، والتصحيح بعد كل إجابة.',practice:true,instant:true,numerals:'arabic-indic',models:[classic({id:'daily-'+day,title:'تحدي اليوم',note:'',items})]};
 }
 const mathCandidate=tahMathCandidateMode(k);
 if(mathCandidate){
  const modelId=Q.get('model');
  const subject=tahBookCandidateBank(k)[1];
  if(subject==='math'?!tahMathCandidateIds.has(modelId):!tahExtraCandidateIds[subject]?.includes(modelId))throw unknownQuiz;
  const {model:raw}=await load(modelId,`candidate-${modelId.slice(-2)}`);
  if(raw?.id!==modelId||raw.items?.length!==50||new Set(raw.items.map(x=>x.id)).size!==50||raw.items.some(x=>typeof x.q?.[0]!=='string'||x.q?.[1]?.length!==4||!Number.isInteger(x.q?.[2])||x.q[2]<0||x.q[2]>3||typeof x.q[3]!=='string'))throw unknownQuiz;
  const model=classic(raw),practice=mathCandidate==='practice';
  return {title:model.title,note:practice?'يظهر التصحيح والشرح بعد اختيار الإجابة، ولا تُحسب درجة.':model.note,practice,instant:practice,direct:practice,numerals:'arabic-indic',models:[model]};
 }
 if(standard26Bank(k)){
  root.classList.add('standard-2026-math');
  const v=await load(k,'review-2');
  if(v.status!=='checked' || !v.model?.items?.length || v.model.items.some(x=>!Array.isArray(x.q[1])||x.q[1].length!==4||!Number.isInteger(x.q[2])||x.q[2]<0||x.q[2]>3||!x.q[3]))throw unknownQuiz;
  const m=classic(v.model);
  return {title:v.title,note:v.note,practice:false,instant:v.instant===true,untimed:true,numerals:'arabic-indic',models:[{...m,items:m.items.map((q,i)=>({...q,section:v.model.items[i].section,reviewTable:v.model.items[i].reviewTable}))}]};
 }

 const arud=azharBank(k);if(arud)return azharQuiz(arud);
 if(k==='qudurat-start-check'){
  const title='اختبار تشخيصي قصير للقدرات',note='٨ أسئلة أصلية (٤ كمية و٤ لفظية). راجع درجة كل جانب بعد التسليم. هذا اختبار تدريبي، وليس مقياسًا معتمدًا.';
  const z=classic({id:k,title,note,items:qPathCheck.map(q=>({q}))});
  return {title,note,practice:false,blocks:2,blockSize:4,domainNames:qPathBlocks,models:[{...z,items:z.items.map((item,i)=>({...item,section:qPathBlocks[Math.floor(i/4)],passage:i===7?qPathPassage:null}))}]};
 }
 if(k==='qudurat-timed-models'){
  const b=await load(qCompactScored,'reviewed-1');
  if(b.models.length!==4||b.models.some(x=>x.items.length<28||x.items.length>32))throw Error('timed models coverage');
  const title='نماذج قدرات كمية بوقت',note='المدة التدريبية ٣٠ دقيقة لكل نموذج، وليست مدة رسمية.';
  return{title,note,practice:false,duration:30,models:b.models.map(z=>({...classic(z),id:z.id+'-timed',note:ar(z.items.length)+' سؤالًا · ٣٠ دقيقة'}))};
 }

 if(sim1Bank(k)){
  const v=await load('qudurat-sim1','sim1-dec22-1'),practice=k.endsWith('-practice');
  if(v.items.length!==55||v.sections.length!==5)throw Error('sim1 coverage');
  const title=(practice?'تدريب':'اختبار تفاعلي')+' · '+v.title;
  const z=classic({id:k,title,items:v.items});
  const domains=v.sections.map((name,i)=>'القسم '+ar(i+1)+' · '+name);
  return {title,numerals:v.numerals,note:practice?'٥ أقسام من ١١ سؤالًا، دون مراقبة أو مؤقت.':'٥ أقسام من ١١ سؤالًا، دون مراقبة.',practice,instant:practice,blocks:5,blockSize:11,domainNames:domains,blockNavLabels:domains.map((_,i)=>'القسم '+ar(i+1)),models:[{...z,items:z.items.map((item,i)=>({...item,section:domains[Math.floor(i/11)]}))}]};
 }
 if(qCompactMode(k)){
  const v=await load(k,'reviewed-1'),practice=k===qCompactPractice;
  if(v.models.length!==(practice?1:4)||v.models.some(m=>!m.items.length))throw Error('compact model coverage');
  return {title:v.title,note:v.note,practice,auto:practice,models:v.models.map(classic)};
 }

 if(qWeekExpBank(k)){const v=await load('qud-week-exp-dec27-a30','reviewed-1');return {title:v.title,note:v.note,practice:k.endsWith('-practice'),instant:k.endsWith('-practice'),models:v.models.map(classic)};}
 if(qTajmee3CBank(k)){const v=await load('qud-tajmee3-c-a30','reviewed-1');return {title:v.title,note:v.note,practice:k.endsWith('-practice'),instant:k.endsWith('-practice'),models:v.models.map(classic)};}
 if(qTajmee3BBank(k)){const v=await load('qud-tajmee3-b-a30','reviewed-1');return {title:v.title,note:v.note,practice:k.endsWith('-practice'),instant:k.endsWith('-practice'),models:v.models.map(classic)};}
 if(qTajmee3Bank(k)){const v=await load('qud-tajmee3-a30','reviewed-1');return {title:v.title,note:v.note,practice:k.endsWith('-practice'),instant:k.endsWith('-practice'),models:v.models.map(classic)};}
 if(qNewSectionsBank(k)){
  const v=await load('qud-new-sections','reviewed-1');
  return {title:v.title,note:'نماذج تدريبية للقدرات الكمية.',practice:k.endsWith('-practice'),models:v.models.map(classic)};
 }
 const videoActivity=k.match(qVideoActivity);
 if(videoActivity){
  const [,slug,section,index,mode]=videoActivity, practice=mode==='practice';
  if(!qVideoAvailable(slug,section,Number(index)))throw Error('material');
  const banks=await qVideoActivities(section),bank=banks?.[slug],set=bank?.[mode];
  if(!Array.isArray(set)||!set.length)throw Error('material');
  const title=(practice?'تدريب':'اختبار تفاعلي')+' · '+bank.title;
  return {title,practice,direct:true,lessonHref:qRoute(section)+'#'+slug,models:[{id:k,title,items:set.map(({q,passage,figure})=>({stem:q[0],options:q[1],key:q[2],exp:q[3],points:1,passage,figure}))}]};
 }

 const egChapter=egChapterBank(k);
 if(egChapter){const v=await load(k);if(v.models.length!==2||v.models.some(m=>m.items.length!==30))throw Error('chapter model coverage');return {title:v.title,numerals:'western',language:egChapter[2],practice:egChapter[3]==='practice',models:v.models.map(classic)};}
 if(grade9ChapterBank(k)){
  const bank=await load(k),practice=k.endsWith('-practice');
  const types={mcq:'الاختيار من متعدد','true-false':'صواب أو خطأ',typed:'أكمل',written:'مسألة تطبيقية'};
  return {title:bank.title,note:bank.note,practice,models:bank.models.map(raw=>{const m=classic(raw);return{...m,items:m.items.map((q,i)=>({...q,section:types[raw.items[i].questionType],label:raw.items[i].label}))};})};
 }
 if(/^sa-grade-9-t1-review-(?:practice|scored)$/.test(k)){
  const bank=await load(k),practice=k.endsWith('-practice');
  if(!Array.isArray(bank.models)||bank.models.length!==1||bank.models[0].items.length!==113)throw Error('g9 review forms');
  const types={mcq:'الاختيار من متعدد',written:'مسائل'};
  return {title:bank.title,note:bank.note,numerals:bank.numerals,practice,grade:9,models:bank.models.map(raw=>{const m=classic(raw);return{...m,items:m.items.map((q,i)=>({...q,section:types[raw.items[i].questionType],solutionOnly:raw.items[i].solutionOnly===true}))};})};
 }
 const primaryApplications=egPrimaryApplicationsBank(k);
 if(primaryApplications){
  const b=await load('eg-primary-6-t1-applications','expanded-30-1'),practice=primaryApplications[1]==='practice';
  return {title:egPrimaryApplicationsTitle+' · '+(practice?'تدريبات':'اختبارات'),note:'الصف السادس الابتدائي · الفصل الدراسي الأول 2026/2027. أسئلة تدريبية جديدة مبنية على دروس كتاب الوزارة، وليست امتحانات محافظات. رقم صفحة الكتاب مكتوب مع كل سؤال.',numerals:'western',language:'ar',practice,sourceBook:b.source,models:b.models.map(raw=>{const m=classic(raw);return {...m,items:m.items.map((q,i)=>({...q,section:'كتاب الوزارة · ص '+raw.items[i].page}))};})};
 }
 if(ministry2027Bank(k)){const v=await load('central-ministry-2027','models-1-10-ar3');return {title:v.title,note:v.note,numerals:v.numerals,language:v.language,practice:true,instant:true,models:v.models.map(classic)};}
 if(simCentral2027(k)){const v=await load('sim-central-2027','forms-1-5');const toModel=f=>({id:f.id,title:f.title,note:f.note,items:f.items.map(it=>({id:it.id,section:it.domain,q:[it.stem,it.options,it.check,it.explanation]}))});return {title:v.title,note:v.note,numerals:v.numerals,language:v.language,practice:true,instant:true,models:v.forms.map(f=>classic(toModel(f)))};}
 const gov=egGovBank(k);
 if(gov){
  const response=await fetch(`${mu}eg-governorate-interactive-${gov[1]}.json?v=jan-2026-term1-models`);if(!response.ok)throw Error('material');
  const bank=await response.json(),practice=gov[2]==='practice';
  return {title:(practice?'تدريبات امتحانات المحافظات':'اختبارات المحافظات التفاعلية')+' · '+egGovGrade(bank.grade)+' · الفصل الأول',numerals:'western',language:'ar',practice,note:'صياغة تفاعلية لأسئلة من أوراق فعلية، مع تكييف بعض الأسئلة المقالية، ويجري التصحيح على المنصة.',models:bank.models.filter(raw=>raw.term===egGovActiveTerm).map(raw=>{const m=classic(raw);return {...m,source:raw.source,sourceSupplement:raw.sourceSupplement,note:`${raw.items.length} سؤالًا · الفصل ${raw.term===1?'الأول':'الثاني'} · ${raw.month} · العام الدراسي ${raw.year}`,items:m.items.map((q,i)=>({...q,section:'الورقة: '+raw.items[i].ref+(raw.items[i].adapted?' · مكيَّف رقميًّا':'')}))};})};
 }

 if(k==='verbal-skills'){
  const v=await load('qud-verbal-skills');
  return {title:v.title,note:v.note,practice:true,instant:true,models:v.models.map(z=>{
   const model=classic(z);
   return {...model,items:model.items.map((q,i)=>({...q,passage:z.items[i].passage}))};
  })};
 }
 if(ebBank(k)){const v=await load(k);return {title:v.title,note:v.note,numerals:v.numerals,language:v.language,practice:k.endsWith('-practice'),models:v.models.map(classic)};}
 const secondary=egSecondaryBank(k);
 if(secondary){
  const [prefix]=secondary,practice=k.endsWith('-practice'),mode=practice?'practice':'scored';
  const mapModel=z=>{const model=classic(z);return {...model,items:model.items.map((q,i)=>({...q,label:z.items[i].label}))};};
  const picked=(source,track)=>source[track].map(z=>mapModel({...z,id:`${z.id}-${mode}`}));
  if(prefix===egS3Statistics){
   const source=await load('eg-secondary-3-source-models');
   return {title:'الثالث الثانوي المصري · الإحصاء · '+(practice?'التدريبات':'الاختبارات التفاعلية'),note:'النموذجان 1 و2: أسئلة مختارة من ملف الإحصاء المرسل. ليست نقلًا كاملًا للامتحانات.',numerals:'western',language:'ar',practice,models:picked(source,'statistics')};
  }
  if(prefix===egS3Pure){
   const [v,source]=await Promise.all([load(k),load('eg-secondary-3-source-models')]);
   const previous=v.models.map((z,i)=>mapModel({...z,title:`نموذج ${i+3}`}));
   return {title:v.title,note:'النموذجان 1 و2: أسئلة مختارة من ملفات الجبر والهندسة الفراغية والتفاضل والتكامل المرسلة. النماذج 3 إلى 12: '+v.note,numerals:v.numerals,language:v.language,practice,models:[...picked(source,'pure'),...previous]};
  }
  const v=await load(k);
  return {title:v.title,note:v.note,numerals:v.numerals,language:v.language,practice,models:v.models.map(mapModel)};
 }
 if(original2026Bank(k)){
  const v=await load(k);
  return {title:v.title,note:original2026Notice,numerals:v.numerals,practice:k.endsWith('-practice'),models:v.models.map(z=>{const mapped=classic(z);return {...mapped,items:mapped.items.map((x,i)=>{const y=z.items[i];return y.passage?{...x,stem:y.readingPrompt,passage:y.passage}:x;})};})};
 }
 if(december20Bank(k)){
  const v=await load(k,k.endsWith('-scored')?'dec20-source-repairs-2':'');
  return {title:v.title,note:december20Notice+' '+v.note,numerals:v.numerals,practice:k.endsWith('-practice'),models:v.models.map(classic)};
 }
 if(decemberBank(k)){
  const v=await load(k==='december-quant-scored'?'december-quant-scored-v1':k,'dec-quant-audit-repairs-1');
  return {title:v.title,note:v.note,numerals:v.numerals,practice:k.endsWith('-practice'),models:v.models.map(classic)};
 }
 const prep=egPrepLevelsBank(k);
 if(prep){const [,grade,lang,mode]=prep,bank=(await egPrepLevelsData(Number(grade.slice(-1)),lang))[egUpperModes.indexOf(mode)],level=egPrepLevelsParse(Q.get('level')),models=bank.models.filter(m=>!level||m.level===level).map(m=>({...classic(m),level:m.level}));return {title:bank.title,numerals:'western',language:lang,practice:mode==='practice',models};}
 const upper=egUpperBank(k);
 if(upper){const v=Number(upper[1])===4?(await egP4Banks(upper[2]))[egUpperModes.indexOf(upper[3])]:await egUpperData(upper[1],upper[2],upper[3]),level=Number(Q.get('level')),models=v.models.filter(m=>!Object.hasOwn(egUpperLevels,level)||m.level===level).map(m=>({...classic(m),level:m.level}));return {title:v.title,note:v.note,numerals:'western',language:upper[2],practice:upper[3]==='practice',models};}
 if(egLangBank(k)){
  const v=await load(k);
  return{title:v.title,note:v.note,numerals:v.numerals,language:'en',practice:k.endsWith('-practice'),models:v.models.map(classic)};
 }
 if(grade7LessonBank(k)||grade7ChapterBank(k)||grade8T2LessonBank(k)||grade8T2UnitBank(k)){
  const v=await load(k);
  return{title:v.title,note:v.note,numerals:v.numerals,practice:k.endsWith('-practice'),models:v.models.map(classic)};
 }
 if(/^tahseeli-(math|mixed|(?:drills|instant)-(math|physics|chemistry|biology))$/.test(k)){
  const v=await load(k);
  return{title:v.title,note:v.note,numerals:v.numerals,practice:/^tahseeli-(drills|instant)-/.test(k),instant:k.startsWith('tahseeli-instant-'),models:v.models.map(z=>{
   const model=classic(z);
   return{...model,items:model.items.map((q,i)=>({...q,section:tahs[z.items[i].domain]}))};
  })};
 }
const session=mawSessions(k);
 if(session||/^m[123]-full$/.test(k)||k===mawGuidedBank||k===mawJimBank||k===mawDalBank){
  const dal=k===mawDalBank,mixed=k===mawJimBank||dal,guided=k===mawGuidedBank||mixed,level=Number(k[1]),d=mixed?await load(dal?'mawhiba-level-3-shamil-dal':'mawhiba-level-3-shamil-jim','1'):guided?await load('mawhiba-level-3-guided-90','dec22-1'):await load('mawhiba-level-'+level+'-full');
  if(mixed&&(d.durationMinutes!==168||d.blockSize!==30||d.domains.length!==4||d.sets.length!==1||d.sets[0].items.length!==120||d.domains.some((_,i)=>d.sets[0].items.filter(q=>q.domain===i).length!==30)))throw Error('mawhiba mixed coverage');
  if(!mixed&&guided&&(d.durationMinutes!==90||d.blockSize!==30||d.sets.length!==2||d.domains.length!==4||d.domains.some((name,i)=>name!==mawDomainNames[i])||d.sets.some(z=>z.items.length!==120||z.items.some((q,i)=>q.domain!==Math.floor(i/30)))))throw Error('mawhiba guided coverage');
  const models=d.sets.map(z=>({id:z.id,title:z.title,note:z.note,items:z.items.map(q=>({stem:q.prompt.split(/(\([−٠-٩]+، [−٠-٩]+\))/u).map((v,i)=>i%2?['ltr',[v.replace('، ','‎، ‎')]]:v),options:q.choices,key:q.correctIndex,exp:q.explanation,points:1,section:d.domains[q.domain],passage:q.passage,figure:q.figure,symbol:q.symbol}))}));
  if(!session)return{title:d.title,note:d.note,practice:false,guided,mixedParts:mixed,blocks:4,blockSize:d.blockSize??30,domainNames:d.domains,duration:d.durationMinutes,models};
  const idx=Number(session[2])-1, name=mawDomainNames[idx],len=Number(mawLevelInfo[level][3].replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)));
  if(d.domains.some((v,i)=>v!==mawDomainNames[i])||models.some(z=>z.items.filter(q=>q.section===name).length!==len))throw Error('mawhiba session coverage');
  const title=mawLevels[level]+' · جلسة '+name,note='تظهر درجة هذا المجال بعد التسليم. المدة تدريبية وليست رسمية.';
  return {title,note,practice:false,duration:[25,30,60][level-1],models:models.map((z,i)=>({id:z.id+'-session-'+session[2],title:'الجلسة من النموذج '+ar(i+1),note:ar(len)+' سؤالًا · '+name,items:z.items.filter(q=>q.section===name)}))};
 }
 if(tahExamMode(k)){
  const practice=tahExamMode(k)==='practice', id=Q.get('model'), v=await tahExamData();
  const raw=v.models.find(m=>m.id===id);if(!raw)throw unknownQuiz;
  const model=classic(raw);
  model.items=model.items.map((q,i)=>{const item=raw.items[i],[stem,options,exp]=item.formatted;return {...q,stem,options,exp,section:tahs[item.domain]};});
  const partNames=['الجزء الأول','الجزء الثاني','الجزء الثالث','الجزء الرابع'];
  return {title:model.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح والشرح بعد اختيار الإجابة، ولا تُحسب درجة.':model.note,practice,instant:practice,duration:v.duration,blocks:4,blockSize:25,domainNames:partNames,models:[model]};
 }
 if(tahSubjectMode(k)){
  const id=Q.get('model');if(!Object.keys(tahs).some(domain=>id===tahSubjectId(domain)))throw unknownQuiz;
  const v=await tahSubjectData(),raw=v.models.find(m=>m.id===id);if(!raw)throw unknownQuiz;
  const model=classic(raw);
  model.items=model.items.map((q,i)=>{const [stem,options,exp]=raw.items[i].formatted;return {...q,stem,options,exp,section:tahs[raw.domain]};});
  return {title:model.title,note:model.note,practice:true,instant:true,models:[model]};
 }
 if(tahBookMode(k)){
  const practice=tahBookMode(k)==='practice', id=Q.get('model'), v=await load('tahseeli-models','tah-models-01');
  const raw=v.models.find(m=>m.id===id);if(!raw)throw unknownQuiz;
  const model=classic(raw);
  model.items=model.items.map((q,i)=>{const item=raw.items[i], [stem,options,exp]=item.formatted;return {...q,stem,options,exp,section:tahs[item.domain]};});
  return {title:model.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح بعد اختيار الإجابة.':model.note,practice,instant:practice,models:[model]};
 }
 if(qDec26Bank(k)){
  const [,kind,mode]=qDec26Bank(k),practice=mode==='practice',v=await load('qud-december-2026-editions-a30','dec26-editions-v51-dec31-quant'),id1=`qud-dec26-${kind}-01`,id2=`qud-dec26-${kind}-02`,requested=Q.get('model'),id=practice?requested:(requested&&v.models.some(m=>m.id===requested)?requested:id1);
  if(!v.models.some(m=>m.id===id))throw unknownQuiz;
  const raw=v.models.find(m=>m.id===id);if(!raw)throw unknownQuiz;
  const model=classic(raw);
  return {title:raw.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح بعد اختيار الإجابة.':id===id1?v.note:raw.note,practice,instant:practice,numerals:v.numerals,models:[{...model,items:model.items.map((q,i)=>({...q,section:raw.items[i].domain,passage:raw.items[i].passage}))}]};
 }
 if(qQuantBlendBank(k)){const v=await load('qud-quant-blend-a30','quant-blend-20-dec28-corr4-audit30'),practice=k===qQuantBlendPractice,id=Q.get('model');if(practice&&!id)throw unknownQuiz;const models=id?v.models.filter(m=>m.id===id):v.models;if(!models.length)throw unknownQuiz;return {title:v.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح بعد اختيار الإجابة.':v.note,practice,instant:practice,numerals:v.numerals,blocks:3,blockSize:20,domainNames:['القسم الأول','القسم الثاني','القسم الثالث'],models:models.map(z=>{const base=classic(z);return {...base,items:base.items.map((q,i)=>({...q,section:z.items[i].domain}))};})};}
 if(qVerbalBlendBank(k)){const v=await load('qud-verbal-blend-a30','verbal-blend-23-dec28-fold-1-corr3-audit30'),practice=k===qVerbalBlendPractice,id=Q.get('model');if(practice&&!id)throw unknownQuiz;const models=id?v.models.filter(m=>m.id===id):v.models;if(!models.length)throw unknownQuiz;return {title:v.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح بعد اختيار الإجابة.':v.note,practice,instant:practice,numerals:v.numerals,blocks:3,blockSize:20,domainNames:['القسم الأول','القسم الثاني','القسم الثالث'],models:models.map(z=>{const base=classic(z);return {...base,items:base.items.map((q,i)=>({...q,section:z.items[i].domain,passage:z.items[i].passage}))};})};}
 if(k==='qud-mixed-original-scored'||k==='qud-mixed-original-practice'){const v=await load('qud-mixed-original','mixed-original-03-dec24');const practice=k.endsWith('-practice'),id=practice?Q.get('model'):null,models=id?v.models.filter(m=>m.id===id):v.models;if(!models.length)throw Error('model');return {title:v.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح بعد اختيار الإجابة.':v.note,practice,instant:practice,numerals:v.numerals,blocks:5,blockSize:20,domainNames:['القسم الأول','القسم الثاني','القسم الثالث','القسم الرابع','القسم الخامس'],models:models.map(z=>{const base=classic(z);return {...base,items:base.items.map((q,i)=>({...q,section:z.items[i].band+' · '+z.items[i].domain,passage:z.items[i].passage}))};})};}
 if(qQuantOriginalBank(k)){const v=await load('qud-quant-original','quant-original-numbered-dec24');const practice=k.endsWith('-practice'),id=practice?Q.get('model'):null,models=id?v.models.filter(m=>m.id===id):v.models;if(!models.length)throw Error('model');return {title:v.title,note:practice?'تدريب على هذا النموذج · يظهر التصحيح بعد اختيار الإجابة.':v.note,practice,instant:practice,numerals:v.numerals,duration:90,blocks:2,blockSize:20,domainNames:['القسم الأول','القسم الثاني'],models:models.map(z=>{const base=classic(z);return {...base,items:base.items.map((q,i)=>({...q,section:z.items[i].band+' · '+z.items[i].domain}))};})};}
 if(files[k]){const v=await load(files[k]);const curated=k==='verbal'&&Q.get('collection')==='older',models=curated?v.models.filter(z=>qVerbalOldIds.has(z.id)):v.models;return {title:curated?'نماذج لفظية مختارة':banks[k],note:curated?'ستة نماذج للتدريب مع شرح الإجابات.':k==='verbal'?'أحد عشر نموذجًا للتدريب مع شرح الإجابات: نموذج مختصر من ٣٠ سؤالًا، وعشرة نماذج من ٤٧ إلى ٥٠ سؤالًا.':v.note,models:models.map(z=>{const model=classic(k==='verbal'&&z.id==='qudurat-verbal-recent-01'?{...z,title:'نموذج لفظي مختصر'}:z);return k==='verbal'?{...model,items:model.items.map((q,i)=>{const parts=z.items[i].skill==='استيعاب المقروء'&&typeof q.stem==='string'?q.stem.split(/\n\s*\n/u):[];return parts.length===2?{...q,stem:parts[1],passage:{title:'القطعة المقروءة',paragraphs:[parts[0]]}}:q;})}:model;})};}
 let m=k.match(/^sa7-review-t1-(practice|scored)$/);if(m){const v=await load(`sa-middle-1-review-t1-${m[1]}`);return{title:v.title,note:v.note,practice:m[1]==='practice',models:v.models.map(classic)};}
 m=k.match(/^egp6t1-notes-review-(practice|scored)$/);if(m){const v=await load(`eg-primary-6-t1-notes-review-${m[1]}`);const names={mcq:'الاختيار من متعدد',complete:'أكمل','true-false':'الصواب والخطأ',problem:'مسائل تطبيقية'};return{title:v.title,note:v.note,numerals:v.numerals,practice:m[1]==='practice',models:v.models.map(raw=>{const m=classic(raw);return{...m,items:m.items.map((q,i)=>({...q,section:names[raw.items[i].questionType]}))};})};}
 m=k.match(/^egp([56])t1-review-book-(practice|scored)$/);if(m){const v=await load(`eg-primary-${m[1]}-t1-review-book-${m[2]}`);return{title:v.title,note:v.note,numerals:v.numerals,practice:m[2]==='practice',models:v.models.map(classic)};}
 m=k.match(/^egp([1-6])t1-(practice|scored)$/);if(m){const v=await load(`eg-primary-${m[1]}-t1-${m[2]}`);return{title:v.title,note:v.note,numerals:v.numerals,practice:m[2]==='practice',models:v.models.map(classic)};}
 m=k.match(/^egm([12])t1-paper-review-(practice|scored)$/);if(m){const [,grade,mode]=m,practice=mode==='practice',v=await load(`eg-prep${grade}-t1-paper-review-${mode}`,'v1'),sizes=practice?(grade==='1'?[8,8,8,8,8]:[10,7,8,6,7]):[44];if(v.numerals!=='western'||v.models.length!==sizes.length||v.models.some((x,i)=>x.items.length!==sizes[i]))throw Error('paper review coverage');return {title:v.title,numerals:v.numerals,practice,untimed:!practice,models:v.models.map(x=>({...classic(x),items:classic(x).items.map((q,i)=>({...q,section:x.items[i].section,reviewTable:x.items[i].reviewTable}))}))};}
 m=k.match(/^egm2t1-original-review-(practice|scored)$/);if(m){const v=await load(`eg-prep2-t1-original-review-${m[1]}`);return{title:v.title,note:v.note,numerals:v.numerals,practice:m[1]==='practice',models:v.models.map(x=>{const model=classic(x);return{...model,items:model.items.map((q,i)=>({...q,section:x.items[i].section,reviewTable:x.items[i].table}))};})};}
 
 m=k.match(/^egm([12])t1-damietta-(practice|scored)$/);if(m){const v=await load(`eg-prep-${m[1]}-t1-damietta-${m[2]}`,'v4');return{title:v.title,note:v.note,numerals:v.numerals,practice:m[2]==='practice',models:v.models.map(x=>{const mm=classic(x);return{...mm,items:mm.items.map((q,i)=>({...q,section:x.items[i].section,reviewTable:x.items[i].table}))};})};}
 m=k.match(/^egm2t1-review-activities-(practice|scored)$/);if(m){const v=await load(`eg-prep-2-t1-review-activities-${m[1]}`);return{title:v.title,note:v.note,numerals:v.numerals,practice:m[1]==='practice',models:v.models.map(classic)};}
 m=k.match(/^egm([123])t1-(practice|scored)$/);if(m&&verifiedEgyptPrepT1.includes(Number(m[1]))){const prefix=`eg-prep-${m[1]}-t1-`,mode=m[2],v=await load(prefix+mode),r=await load(prefix+'review-'+mode).catch(()=>null),review=r?.models.map(classic)??[];return{title:v.title,note:v.note,numerals:v.numerals,practice:mode==='practice',reviewCount:review.length,models:[...review,...v.models.map(classic)]};}
 m=k.match(/^eg([123])$/);if(m){const v=await load('eg-grade-'+m[1]);if(verifiedEgyptPrepT1.includes(Number(m[1])))return{title:'النماذج الشاملة السابقة · '+egStages.middle[1][m[1]],note:'3 نماذج أصلية · 40 سؤالًا لكل نموذج.',numerals:'western',models:v.models.filter(m=>m.items.length===40).map(classic)};return{title:v.title,note:v.note,models:v.models.map(classic)};}
 m=k.match(/^sa([4635])-wizari-t1$/);if(m){const v=await load(`sa-primary-${m[1]}-t1-wizari`),types={'mcq':'الاختيار من متعدد','true-false':'صواب أو خطأ','typed':'الإجابة القصيرة'};return{title:v.title,note:v.note,practice:false,models:v.models.map(x=>{const z=classic(x);return{...z,items:z.items.map((y,i)=>({...y,section:types[x.items[i].questionType]}))}})};}
 m=k.match(/^sa([123456])t1-(practice|scored)$/);if(m&&verifiedSaudiPrimaryT1.includes(Number(m[1]))){const v=await load(`sa-primary-${m[1]}-t1-${m[2]}`);return{title:v.title,note:v.note,practice:m[2]==='practice',models:v.models.map(classic)};}
 const middleTypes={'mcq':'الاختيار من متعدد','true-false':'صواب أو خطأ','typed':'الإجابة القصيرة'};
 const middleView=(v,p)=>({title:v.title,note:v.note,numerals:v.numerals,practice:p,models:v.models.map(x=>{const z=classic(x);return{...z,items:z.items.map((y,i)=>({...y,section:middleTypes[x.items[i].questionType]}))};})});
 m=k.match(/^sa([89])-wizari-t1$/);if(m){return middleView(await load(`sa-middle-${Number(m[1])-6}-t1-wizari`),false);}
 m=k.match(/^sa([89])t1-(practice|scored)$/);if(m){return middleView(await load(`sa-middle-${Number(m[1])-6}-t1-${m[2]}`),m[2]==='practice');}
 if(k==='sa11t1-final-review-practice'){const v=await load('sa-secondary-2-t1-final-review-practice','initial');if(v.numerals!=='western'||!Array.isArray(v.models)||v.models.length!==2||v.models.some(m=>m.items.length!==50))throw Error('final review forms');const sections={mcq:'الاختيار من متعدد','true-false':'صواب أو خطأ',fill:'أكمل',written:'مسائل',typed:'الإجابة القصيرة'};return{...middleView(v,true),reveal:true,grade:11,models:v.models.map(x=>({...classic(x),items:classic(x).items.map((q,i)=>({...q,section:sections[x.items[i].questionType],solutionOnly:x.items[i].solutionOnly===true}))}))};}
 if(k==='sa11t1-u1-review-practice'||k==='sa11t1-u1-review-scored'){const p=k.endsWith('-practice'),v=await load(p?'sa-secondary-2-u1-review-practice':'sa-secondary-2-u1-review-scored','r1');if(v.numerals!=='western'||!Array.isArray(v.models)||v.models.length!==1||v.models[0].items.length!==25)throw Error('unit1 review forms');const sections={mcq:'الاختيار من متعدد','true-false':'صواب أو خطأ',fill:'أكمل',written:'مسائل'};return{...middleView(v,p),reveal:p,grade:11,models:v.models.map(x=>({...classic(x),items:classic(x).items.map((q,i)=>({...q,section:sections[x.items[i].questionType],solutionOnly:x.items[i].solutionOnly===true}))}))};}
 m=k.match(/^sa-secondary-1-t1-exam-([ab])-(practice|scored)$/);if(m){const p=m[2]==='practice',v=await load(k);if(v.numerals!=='western'||!Array.isArray(v.models)||v.models.length!==1||v.models[0].items.length!==46)throw Error('sec1 exam forms');const sections={mcq:'الاختيار من متعدد','true-false':'صواب أو خطأ',written:'مسائل'};return{...middleView(v,p),reveal:p,grade:10,models:v.models.map(x=>({...classic(x),items:classic(x).items.map((q,i)=>({...q,section:sections[x.items[i].questionType],solutionOnly:x.items[i].solutionOnly===true}))}))};}
 m=k.match(/^sa(1[012])t1-(practice|scored)$/);if(m&&verifiedSaudiSecondaryT1.includes(Number(m[1]))){return middleView(await load(`sa-secondary-${Number(m[1])-9}-t1-${m[2]}`),m[2]==='practice');}
 m=k.match(/^sa(10|[1-9])$/);if(m){const v=await load('sa-grade-'+m[1]);return{title:v.title,note:m[1]==='4'?'٢٠ نموذجًا سابقًا · من ٣٨ إلى ٤٠ سؤالًا لكل نموذج.':m[1]==='5'?'٢٠ نموذجًا سابقًا · ٤٠ سؤالًا لكل نموذج.':v.note,numerals:m[1]==='10'?v.numerals:undefined,models:v.models.map(classic)};}
 m=k.match(/^c([3-9])legacy$/);if(m){const v=(await load('central-existing')).find(x=>x.grade===Number(m[1])).track;return{title:v.title,note:v.note,models:v.models.map(classic)};}
 if(k==='m3-prep10-tasribat-2026'){
  const d=await load('mawhiba-level-3-tasribat-2026-expanded');
  return {title:d.title,note:d.notice,practice:true,auto:true,instant:true,models:d.sets.map(z=>({id:z.id,title:z.title,note:z.note,items:z.items.map(y=>({stem:y.prompt,options:y.choices,key:y.correctIndex,exp:y.explanation,points:1,section:y.domain,figure:y.figure}))}))};
 }
 if(k==='m3-prep10-verbal'||k==='m3-prep10-verbal-b'){
  const b=k==='m3-prep10-verbal-b',z=b?await load('mawhiba-level-3-prep10-verbal-b','maw-report-pair-1'):(await load('mawhiba-level-3-prep10')).verbalExtra,title='تدريب لفظي · النموذج '+(b?'ب':'أ');
  return {title,note:'أسئلة تدريبية أصلية.',practice:true,direct:true,reveal:true,models:[{id:z.id,title,items:z.items.map(y=>({stem:y.prompt,options:y.choices,key:y.correctIndex,exp:y.explanation,points:1,section:y.skill,passage:y.passage}))}]};
 }
 m=k.match(/^m3-prep10-(practice|scored)$/);if(m){
  const d=await load('mawhiba-level-3-prep10'),practice=m[1]==='practice';
  return {title:d.title,note:d.notice,practice,auto:practice,...(!practice?{blocks:4,blockSize:4,domainNames:d.domains}:{}),models:d.sets.map(z=>({id:z.id,title:z.title,note:z.note,items:z.items.map((y,i)=>({stem:y.prompt,options:y.choices,key:y.correctIndex,exp:y.explanation,points:1,section:d.domains[Math.floor(i/4)],figure:y.figure,passage:y.passage}))}))};
 }
 m=k.match(/^m([123])new-(practice|scored)$/);if(m){const d=await load('mawhiba-level-'+m[1]+'-'+m[2]);return{title:d.title,note:d.notice,practice:m[2]==='practice',auto:m[2]==='practice',models:d.sets.map(z=>({id:z.id,title:z.title,note:z.note,items:z.items.map(y=>({stem:y.prompt,options:y.choices,key:y.correctIndex,exp:y.explanation,points:1,figure:y.figure}))}))};}
 m=k.match(/^m([123])p([1-4])$/);if(m){const b=await load('mawhiba-practice-bank'),s=b.levels[m[1]-1].sets[m[2]-1];const title='موهبة · المستوى '+ar(m[1])+' · المجموعة '+ar(m[2]);return{title,practice:true,models:[{id:k,title,items:(s.questions??s.items).map(y=>({stem:y.prompt,options:y.choices??y.options,key:y.correctIndex??y.answerIndex,exp:y.explanation,points:1}))}],auto:true};}
 m=k.match(/^c8bank1447$/);if(m){const d=await load('central-math-grade8-bank-1447');return{title:'بنك أسئلة اختبارات مركزية ١٤٤٧',note:'١١٦ سؤالًا موزعة على وحدات المنهج الأربع · تظهر الإجابة والشرح بعد كل سؤال، بلا مؤقت.',practice:true,auto:true,models:d.forms.map(f=>({id:f.id,title:f.title,items:f.items.map(y=>({stem:y.stem,options:y.options,key:y.check,points:y.points,exp:y.explanation,display:y.display,size:y.size,figure:y.figure,label:y.label}))}))};} m=k.match(/^c([38])(practice|scored)$/);if(!m)throw unknownQuiz;const practice=m[2]==='practice',d=await load(`central-math-grade${m[1]}-${practice?'practice':'self-check'}`);const title=practice?'تدريب على الاختبار المركزي':'اختبار مركزي تجريبي';
 if(m[1]==='3'){const models=d[m[2]].map(f=>({id:f.id,title:f.title,items:f.items.map(y=>{const o=y.options??y.inputOptions?.map(z=>({id:z,text:z}));const k=practice?(y.correctOptionId??y.answer):y.check;const comparisonRTL=y.type==='symbol'&&y.diagram?.type==='comparison',glyph=t=>t==='<'?'>':t==='>'?'<':t;return{stem:y.prompt,options:o?.map(x=>comparisonRTL?glyph(x.text):x.text),key:o?o.findIndex(x=>x.id===k):k,points:y.points,exp:y.explanation,diagram:y.diagram,vertical:y.vertical,symbol:y.type==='symbol',comparisonRTL,comparisonFeedbackGlyph:comparisonRTL?glyph(k):undefined};})}));return{title,practice,models};}
 return{title,practice,models:d.forms.map(f=>({id:f.id,title:f.title,items:f.items.map(y=>({stem:y.stem,options:y.options,key:y.check,points:y.points,exp:y.explanation,display:y.display,size:y.size,figure:y.figure,label:y.label}))}))};}
async function quiz(){const k=Q.get('bank')||'',dec26=qDec26Bank(k),tahBook=tahBookMode(k),tahSubject=tahSubjectMode(k),tahExam=tahExamMode(k),mathCandidate=tahMathCandidateMode(k),numberedQudurat=mathCandidate||tahBook||tahSubject||tahExam||dec26||qQuantBlendBank(k)||qVerbalBlendBank(k)||qQuantOriginalBank(k)||k==='qud-mixed-original-scored'||k==='qud-mixed-original-practice';
 if(qRetiredCompactKeys.has(k)){
  location.replace(hub({track:'quiz',bank:Q.get('practice')==='1'?qCompactPractice:qCompactScored,from:k}));return;
 }
 const g9ReviewBank=/^sa-grade-9-t1-review-(?:practice|scored)$/.test(k);
 const prepLevelsQuiz=egPrepLevelsBank(k),upper=egUpperBank(k)||prepLevelsQuiz,upperEn=upper?.[2]==='en',egChapter=egChapterBank(k),egChapterEn=egChapter?.[2]==='en',tr=(ar,en)=>egChapterEn||upperEn?en:ar,chapterBoard=egChapter?await grade8ReviewLoad():null,sa9Chapter=grade9ChapterBank(k),sr=secondaryReviewBank(k)?await secondaryReviewLoad():null,r8=sr||(grade8ReviewBank(k)||sa9Chapter?await grade8ReviewLoad():null);if(r8)await r8.ready();if(chapterBoard)await chapterBoard.boardReady();egChapterEnglish(egChapterEn||upperEn);const d=r8&&!sa9Chapter?await r8.bank(k):await getQuiz(k),egyptArabic=upper?.[2]==='ar'||egChapter?.[2]==='ar'||Boolean(egPrimaryApplicationsBank(k))||Boolean(egGovBank(k))||/^eg(?:p[1-6]t1-(?:practice|scored)|p[56]t1-review-book-(?:practice|scored)|p6t1-notes-review-(?:practice|scored)|m[1-3]t1-(?:practice|scored)|m2t1-(?:review-activities|original-review)-(?:practice|scored)|m[12]t1-paper-review-(?:practice|scored)|[1-3])$/.test(k),egyptEnglish=upperEn||egChapterEn||Boolean(egLangBank(k)),mawQuiz=k===mawGuidedBank||k===mawJimBank||k===mawDalBank||/^(?:m[1-3](?:-full|-session-[1-4]|new-(?:practice|scored)|p[1-4])|maw1|m3-prep10-(?:practice|scored|verbal(?:-b)?|tasribat-2026))$/.test(k),tahQuiz=Boolean(mathCandidate||tahBook||tahExam)||tahSubject||/^tahseeli-(?:math|mixed|(?:drills|instant)-(?:math|physics|chemistry|biology))$/.test(k),egyptSecondaryOrBac=Boolean(egSecondaryBank(k)||ebBank(k)),schoolTerm=/^sa11t1-(?:final-review|u1-review)-(?:practice|scored)$/.test(k)||standard26Bank(k)||Boolean(r8)||/^sa-grade-9-t1-review-(?:practice|scored)$/.test(k)||/^sa(?:[1-689]|1[012])t1-(practice|scored)$/.test(k)||Boolean(grade7LessonBank(k)||grade7ChapterBank(k)||grade8T2LessonBank(k)||grade8T2UnitBank(k)||/^sa7-review-t1-(?:practice|scored)$/.test(k))||/^sa(?:(?:10|[1-9])|[345689]-wizari-t1)$|^c(?:[38](?:practice|scored)|[3-9]legacy)$/.test(k),structured=schoolTerm||egyptArabic||egyptEnglish||egyptSecondaryOrBac||mawQuiz||tahQuiz,western=d.numerals==='western',quizNum=western?String:ar,english=d.language==='en',pilot=(Boolean(d.lessonHref)||decemberBank(k)||december20Bank(k)||original2026Bank(k)||k==='verbal'||k==='verbal-skills'||k==='latest'||k==='shahd'||k==='shahd-original'||k==='red'||qReviewedPresentation(k)||structured),wordFractions=k!=='red'&&!structured,renderQuizText=mathCandidate?tahMathCandidateText:tahBook?tahModelMath:(tahSubject||tahExam)?tahSubjectMath:dec26?.[1]==='quant'?decemberQuantMath:qQuantBlendBank(k)?(/^qud-quant-blend-(?:0[789]|1[0-9]|20)$/.test(Q.get('model'))?(value=>quantBlend06Math(value,true,['qud-quant-blend-11','qud-quant-blend-12','qud-quant-blend-13','qud-quant-blend-14','qud-quant-blend-15','qud-quant-blend-16','qud-quant-blend-17','qud-quant-blend-18','qud-quant-blend-19','qud-quant-blend-20'].includes(Q.get('model')))):Q.get('model')==='qud-quant-blend-06'?quantBlend06Math:/^qud-quant-blend-0[45]$/.test(Q.get('model'))?quantBlendLatestMath:quantBlendMath):d.mixedParts?value=>qudReadable(value,false):sim1Bank(k)?sim1Math:qReviewedPresentation(k)?value=>qudReadable(value,wordFractions):(egyptArabic||egyptEnglish||egyptSecondaryOrBac)?value=>egyptMath(value,english,false,Boolean(ebBank(k)||/^eg-secondary-1-(?:lang-en-math-)?t1-(?:practice|scored)$/.test(k))):/^c8(?:practice|scored)$/.test(k)?central8Math:/^sa11t1-(?:final-review|u1-review)-(?:practice|scored)$/.test(k)?sa11FinalText:schoolTerm?value=>saSchoolMath(value):k==='shahd-original'?value=>qudPercentSplit(value,t=>pilotRich(t,wordFractions,structured)):pilot?value=>pilotRich(value,wordFractions,structured):rich,renderExplanation=qQuantBlendBank(k)&&['qud-quant-blend-11','qud-quant-blend-12','qud-quant-blend-13','qud-quant-blend-14','qud-quant-blend-15','qud-quant-blend-16','qud-quant-blend-17','qud-quant-blend-18','qud-quant-blend-19','qud-quant-blend-20'].includes(Q.get('model'))?(value=>value.match(/⟦[^⟦⟧]+⟧/u)?renderQuizText(value):qudReadable(value,false)):tahBook?tahModelMath:dec26?.[1]==='quant'?decemberQuantMath:sim1Bank(k)?sim1Math:qReviewedPresentation(k)?value=>qudReadable(value,false):k==='shahd-original'?value=>qudPercentSplit(value,t=>pilotRich(t,false)):renderQuizText,modelTitle=m=>english?el('span',{class:'sen-title',lang:'en',dir:'ltr'},m.title):m.title;if(/^(sa(10|[1-9])|eg[1-3]|shahd|latest|verbal)$/.test(k)&&Q.get('practice')==='1')d.practice=true;const sec=egSecondaryBank(k)?.[1],eb=ebBank(k);const target=(upper||k==='sa11t1-final-review-practice')&&d.models.find(m=>m.id===Q.get('launch')),upperLevel=target?.level||Number(Q.get('level'));const context=standard26Bank(k)?standard26Route():d.azharBack||(d.lessonHref?d.lessonHref:upper?(prepLevelsQuiz?egPrepLevelsPath(egUpperPart(upper[2]),Number(prepLevelsQuiz[1].slice(-1)),egPrepLevelsParse(upperLevel)):egUpperPath(egUpperPart(upper[2]),upper[1],true,Object.hasOwn(egUpperLevels,upperLevel)?upperLevel:null)):egChapter?egChapterHome(egChapter[2],egChapter[1]):egGovBank(k)?egGovRoute():eb?ebPartRoute(eb.part,eb.lang):sec?egSecondaryRoute(sec.part,sec.grade):sr?sr.home(k.slice(8,10)):(sa9Chapter||g9ReviewBank)?gradeRoute({stage:'middle',term:1,grade:9,section:d.practice?'practice':'interactive'}):r8?r8.home():dec26?qDec26Route():sim1Bank(k)?sim1Route():december20Bank(k)?december20Route():decemberBank(k)?decemberRoute():original2026Bank(k)?original2026Route():english?egLangGrade(...egLangBankContext(k)):k.startsWith('tahseeli-')?hub({track:'tahseeli',...(mathCandidate&&tahBookCandidateBank(k)[1]!=='math'?{subject:tahBookCandidateBank(k)[1]}:{})}):/^sa(?:[123456]t1-|[4635]-wizari-t1$)/.test(k)?gradeRoute({stage:'primary',term:1,grade:Number(k[2])}):/^sa[89](t1-|-wizari-t1$)/.test(k)?gradeRoute({stage:'middle',term:1,grade:Number(k[2])}):/^sa1[012]t1-/.test(k)?gradeRoute({stage:'secondary',term:1,grade:Number(k.slice(2,4))}):grade7ChapterBank(k)?grade7TermOne():grade7LessonBank(k)?grade7Folder(k.endsWith('-practice')?'practice':'interactive'):grade8T2LessonBank(k)||grade8T2UnitBank(k)?grade8T2Folder(k.endsWith('-practice')?'practice':'interactive'):/^sa7-review-t1-/.test(k)?grade7TermOne():simCentral2027(k)?hub({track:'central',grade:8}):k.startsWith('c')?hub({track:'central',grade:k[1]}):k.startsWith('m3-prep10-')?mawPrepRoute():k.startsWith('m')?mawRoute(k==='maw1'?1:Number(k[1])):/^egp[1-6]t1-/.test(k)?egTermOne('arabic','primary',Number(k[3])):k.startsWith('eg')?egTermOne('arabic','middle',k.startsWith('egm')?k[3]:k[2]):k.startsWith('sa')?gradeRoute({stage:Object.keys(stages).find(st=>stages[st][1].includes(Number(k.slice(2)))),term:1,grade:Number(k.slice(2))}):qQuantBlendBank(k)?qRoute(qQuantFolder):qVerbalBank(k)?qRoute(qVerbalFolder):(qQuantOriginalBank(k)||qNewSectionsBank(k)||Object.hasOwn(files,k)||qCompactMode(k))?qRoute(qQuantFolder):qRoute(Q.get('practice')==='1'?'practice':'interactive'));const base=[[standard26Bank(k)?standard26Title:d.azharBack?azharTitle:d.lessonHref?'العودة إلى الفيديو':upper?tr('العودة إلى المستوى','Back to level'):egChapter?tr('العودة إلى مراجعة الفصل','Back to chapter review'):sr?'مراجعة الرياضيات للثانوي':(sa9Chapter||g9ReviewBank)?'الثالث المتوسط · الفصل الدراسي الأول':r8?'مراجعة ثاني متوسط':dec26?qDec26Title:sim1Bank(k)?sim1Title:december20Bank(k)?december20Title:decemberBank(k)?decemberTitle:qQuantBlendBank(k)?qFolderTitles[qQuantFolder]:qVerbalBank(k)?qFolderTitles[qVerbalFolder]:eb?'العودة إلى '+ebTitle+' · '+ebParts[eb.part][0]:sec?'العودة إلى '+egBookGrades.secondary[sec.grade]+' · '+egSections[sec.part].short:english?'العودة إلى '+egStages[egLangBankContext(k)[0]][1][egLangBankContext(k)[1]]+' · قسم اللغات':(grade8T2LessonBank(k)||grade8T2UnitBank(k)?'الثاني المتوسط · الفصل الدراسي الثاني':simCentral2027(k)?'الثاني المتوسط · الاختبارات المركزية':'رجوع إلى المسار'),context]];
 // Keep the authored limits when a bank has them. Otherwise allow two minutes
 // per question through 30, three for each extra question through 40, then 2.25.
 // Give very short forms at least five minutes; round up to a five-minute step.
 const minutesFor=m=>d.practice||d.untimed?0:Number.isFinite(d.duration)&&d.duration>0?d.duration:Math.max(5,5*Math.ceil((2*Math.min(m.items.length,30)+3*Math.min(Math.max(m.items.length-30,0),10)+2.25*Math.max(m.items.length-40,0))/5));
 const minutesLabel=m=>quizNum(minutesFor(m))+tr(' دقيقة',' min');
 const progress=window.alShahdProgress;
 const draftKey=m=>'study:'+k+':'+m.id;
 const revision=m=>progress?.shape(m.items.map(q=>[q.stem,q.options,q.key,q.size,q.points]));
 function loadDraft(m){
  if(d.practice||!minutesFor(m)||!progress)return null;
  const v=progress.draft(draftKey(m)), n=m.items.length;
  if(!v||typeof v.id!=='string'||!Number.isSafeInteger(v.deadline)||v.deadline<0||v.deadline>Date.now()+minutesFor(m)*60000||!Number.isInteger(v.index)||v.index<0||v.index>=n||v.ver!==revision(m)||!Array.isArray(v.reps)||v.reps.length>n||!Array.isArray(v.kinds)||v.kinds.length>n||!Array.isArray(v.checked)||v.checked.some(i=>!Number.isInteger(i)||i<0||i>=n))return null;
  if(!v.reps.every((x,i)=>x==null||(m.items[i].options?Number.isInteger(x)&&x>=0&&x<m.items[i].options.length:typeof x==='string'&&x.length<=70)))return null;
  if(!v.kinds.every(x=>x==null||x===''||x==='تكبير'||x==='تصغير'))return null;
  return v;
 }
 function resumeAddress(model){const u=new URL(location.href);if(model)u.searchParams.set('resume',model.id);else u.searchParams.delete('resume');if(u.href!==location.href)history.replaceState(history.state,'',u.href);}
 const resumedText=tr('حُفظت إجاباتك على هذا المتصفح. يستمر احتساب الوقت عند مغادرة الصفحة.','Your answers were saved in this browser. Time keeps running when you leave the page.');
 const boardTop=()=>{const toolbar=r8.top();if(sa9Chapter)toolbar.querySelector('.r8-board-open').classList.add('primary');return toolbar;};
 const sa7VideoLesson=grade7LessonBank(k),sa7VideoUrl=sa7VideoLesson&&grade7LessonWatchUrls[`${sa7VideoLesson[1]}-${sa7VideoLesson[2]}`];
 const sa8t2VideoLesson=grade8T2LessonBank(k),sa8t2VideoUrl=sa8t2VideoLesson&&grade8T2LessonWatchUrls[`${sa8t2VideoLesson[1]}-${sa8t2VideoLesson[2]}`];
 const qInstant=qInstantMode(k);
 if(qInstant){
  d.practice=true;d.instant=true;d.untimed=true;
  d.note='وضع التدريب · يظهر التصحيح والشرح بعد اختيار الإجابة، من دون مؤقت أو درجة.';
  const picked=Q.get('model');
  if(picked){d.models=d.models.filter(m=>m.id===picked);if(d.models.length!==1)throw unknownQuiz;}
 }
 if(!mawQuiz)root.classList.add('study-colors');if(d.azharBack)root.classList.add('study-azhar-quiz');
 if(/^egm2t1-review-activities-(?:practice|scored)$/.test(k))root.classList.add('eg-prep2-review-activities');
 function list(only){if(mawQuiz){root.classList.remove('maw-run');root.classList.add('study-colors','maw-selector');}frame(eb&&english?el('span',{dir:'ltr',lang:'en'},d.title):d.title,sec?.source.volumeScope==='annual-volume'?egAnnualLabel(sec.part)+' · '+(d.practice?'جرب إجابتك قبل عرض التصحيح. لا تُحسب درجة اختبار.':'تقييم ذاتي من غير مراقبة. تظهر الدرجة بعد التسليم.'):d.practice?'جرب إجابتك قبل عرض التصحيح. لا تُحسب درجة اختبار.':'تقييم ذاتي من غير مراقبة. تظهر الدرجة بعد التسليم. التصحيح بحسب الإجابة النهائية في متصفحك.',base);if(egChapterEn||upperEn){egChapterBread(true);root.querySelector('p.snote').textContent=d.practice?'Check your answer after each attempt.':'Answers and your score appear after submission.';}if(r8)root.append(boardTop());if(sa7VideoUrl)root.append(P(grade7Watch(sa7VideoUrl)));if(sa8t2VideoUrl)root.append(P(grade8T2Watch(sa8t2VideoUrl)));if(d.note&&!d.reviewCount)root.append(P(d.note,'snote'));if(d.sourceBook)root.append(E('div','schips',external('افتح كتاب الوزارة',d.sourceBook)));if(d.guided)root.append(P((d.mixedParts?'يبدأ المؤقت عند الضغط على «ابدأ الاختبار».':'يبدأ المؤقت عند الضغط على «ابدأ التدريب».')+' تُسلَّم الاختيارات الحالية عند انتهاء الوقت. يمكن متابعة المحاولة المحفوظة في هذا المتصفح، ولا يتوقف المؤقت عند الخروج.','snote'));
  else if(d.untimed)root.append(P(standard26Bank(k)&&d.instant?'هذا الاختبار بلا مؤقت. يظهر التصحيح بعد اختيار كل إجابة والدرجة بعد التسليم.':'هذا الاختبار بلا مؤقت. يمكنك التنقل بين الأسئلة، وتظهر النتيجة بعد التسليم.','snote'));
  else if(!d.practice)root.append(P(tr('يبدأ المؤقت عند الضغط على «ابدأ الاختبار». يمكنك التنقل أثناء المحاولة. تُسلَّم الإجابات تلقائيًا عند انتهاء الوقت. يمكن متابعة المحاولة المحفوظة في هذا المتصفح، ولا يتوقف المؤقت عند الخروج.','The timer starts when you select Start test. You can move between questions. Your answers are submitted automatically when time runs out. You can resume a saved attempt in this browser. The timer keeps running when you leave the page.'),'snote'));if(qCompactMode(k)&&qRetiredCompactKeys.has(Q.get('from'))){
 root.append(el('aside',{class:'snote',role:'status'},P(qCompactNotice),E('div','sactions',A('الاختبارات المركزة',tests(qCompactScored)),A('التدريب الإضافي',tests(qCompactPractice)))));
 }
 const tiles=(only?[only]:d.models).map((m,i)=>{
  const saved=loadDraft(m);
  const start=B(saved?tr('استئناف المحاولة','Resume attempt'):d.practice||d.guided&&!d.mixedParts?tr('ابدأ التدريب','Start practice'):tr('ابدأ الاختبار','Start test'),()=>run(m,saved));
  const practiceHref=!d.practice&&(mathCandidate?tahMathCandidateRoute(true,m.id):qModelPracticeHref(k,m.id));
  const actions=practiceHref?E('div','schips q-model-mode-actions',start,el('a',{href:practiceHref,class:'sbtn','aria-label':'وضع التدريب: '+m.title},'وضع التدريب')):start;
  const tile=card(modelTitle(m),m.note??(quizNum(m.items.length)+tr(' سؤالًا',' questions')),egGovBank(k)&&m.source?E('div','schips',start,external('مصدر ورقة الامتحان',m.source),m.sourceSupplement?external('الصفحة الأخيرة',m.sourceSupplement):null):actions);
  if(numberedQudurat)tile.classList.add('qud-numbered-model');
  if(minutesFor(m))tile.append(P((tahExam?'مدة النموذج على المنصة: ':tr('المدة: ','Time limit: '))+minutesLabel(m),'snote quiz-duration'))
  if(d.practice||mawQuiz){
   tile.classList.add(mawQuiz?'maw-model':'practice-model');
   tile.dataset.palette=['sky','mint','violet','sun','rose'][i%5];
  }
  return tile;
 });if(k===mawGuidedBank)tiles.push(pair('اختبار شامل ج','١٢٠ سؤالًا · ١٦٨ دقيقة · الإجابة والشرح بعد التحقق من كل سؤال.',tests(mawJimBank)),pair('نموذج دال','١٢٠ سؤالًا · ١٦٨ دقيقة · أسئلة أصعب مع تصحيح مشروح.',tests(mawDalBank)));if(d.reviewCount&&!only){row('من أوراق المراجعة النهائية','أسئلة مختارة من المراجعات والنماذج المرسلة، وليست امتحانات رسمية على المنصة.',tiles.slice(0,d.reviewCount));row('نماذج المنهج',d.note,tiles.slice(d.reviewCount));}else row(d.practice?tr('المجموعات','Practice sets'):tr('النماذج','Test forms'),null,tiles);}
 function run(model,saved){if(mawQuiz){root.classList.remove('maw-selector');root.classList.add('study-colors','maw-run');}let at=saved?.index??0,submitted=false,confirm=false,feedback=(saved?.checked.includes(at)??false)||(standard26Bank(k)&&d.instant&&saved?.reps[at]!=null),timedOut=false,timerId=null,draftOkay=false;const minutes=minutesFor(model),deadline=saved?.deadline??(minutes?Date.now()+minutes*60000:0),attemptId=saved?.id??progress?.id(),ver=minutes?revision(model):null;const reps=saved?.reps??[],kinds=saved?.kinds??[],revealed=new Set(),checked=new Set(saved?.checked);const modelBack=prepLevelsQuiz?.[1]==='prep-3'?egPrepLevelsPath(egUpperPart(upper[2]),3,model.level):prepLevelsQuiz?.[1]==='prep-2'?egPrepLevelsPath(egUpperPart(upper[2]),2,model.level):context;frame(modelTitle(model),(k===qQuantBlendPractice||k===qVerbalBlendPractice||k==='qud-mixed-original-practice'||k==='qud-quant-original-practice')?d.note:d.guided?'اختر إجابة ثم تحقّق منها لتظهر الإجابة الصحيحة والشرح. لا يمكنك تغيير الإجابة بعد التحقق منها.':tahExam==='practice'?d.note:qInstant?'وضع التدريب · تظهر الإجابة والشرح بعد اختيارك، من دون مؤقت أو درجة.':d.instant&&sim1Bank(k)?'تظهر الإجابة والشرح بمجرد اختيارك.':d.blocks?'نموذج تدريبي · لا تظهر الإجابات قبل التسليم.':d.reveal?'تحقّق بعد المحاولة، أو أظهر الحل إذا توقفت. لا توجد درجات.':d.instant?'تظهر الإجابة والشرح بمجرد اختيارك.':d.practice?'صحّح بعد كل محاولة.':'لا تظهر الإجابات قبل التسليم.',modelBack===context?base:[[base[0][0],modelBack]]);if(egChapterEn||upperEn){egChapterBread(true);root.querySelector('p.snote').textContent=d.practice?'Check your answer after each attempt.':'Answers are hidden until you submit.';}if(d.reveal&&d.note)root.append(P(d.note,'snote'));if(r8)root.append(boardTop());if(chapterBoard)root.append(chapterBoard.board(egChapterEn));const area=E('section',['sqbox',english?'senglish':'',upper?'sq-eg-leveled':'',upper?.[1]==='4'?'sq-eg-primary4-levels':'',prepLevelsQuiz?.[1]==='prep-1'?'sq-eg-prep1-levels':'',prepLevelsQuiz?.[1]==='prep-2'?'sq-eg-prep2-levels':'',prepLevelsQuiz?.[1]==='prep-3'?'sq-eg-prep3-levels':'',sec||eb?'seg-secondary-quiz':'',eb?'seb-quiz':'',pilot?'sq-pilot':'',qReviewedPresentation(k)?'sq-qud-reviewed':'',structured?'sq-structured':'',schoolTerm?'school-sa':'',/^egm[1-3]t1-review-/.test(model.id)?'sq-eg-review':'',tahQuiz?'sq-tah-quiz':'',(egyptArabic||schoolTerm&&(r8||Number(k.match(/^sa(\d+)/)?.[1])>=7))?'sq-midsen':''].filter(Boolean).join(' ')),timer=deadline&&el('p',{id:'maw-clock',class:'snote',role:'timer','aria-live':'off',style:'position:sticky;top:0;z-index:2;background:#f9f3e1;border:1px solid #b0a78b;border-radius:.5rem;margin:.55rem 0;padding:.55rem .75rem;color:#26341e;font-weight:700' },tr('الوقت المتبقي: ','Time left: '),el('bdi',{dir:'ltr',style:'font-variant-numeric:tabular-nums'}));let fitObserver;root.append(d.lessonHref&&d.practice?A('العودة إلى الفيديو',d.lessonHref):d.reveal&&d.direct?A('كل تدريبات العشرة أيام',context):upper?A(tr('نماذج المستوى','Level forms'),modelBack):qInstant&&Q.get('model')?A('رجوع إلى النماذج',context):B(tr('كل النماذج','All forms'),()=>{if(deadline&&!submitted&&!window.confirm(draftOkay?resumedText:tr('هل تريد الخروج؟ لم يتمكن هذا المتصفح من حفظ المحاولة.','Leave this test? This browser could not save the attempt.')))return;resumeAddress(null);stopClock();fitObserver?.disconnect();list();}),timer||'',area);
 if(numberedQudurat)root.querySelector('h1').classList.add('qud-numbered-model-heading');
 if(pilot||mathCandidate){let lastWidth=0;const refit=()=>mathCandidate?fitTahMathCandidate(area):fitPilotQuestion(area.querySelector('.sqtitle'));if(typeof ResizeObserver==='function'){fitObserver=new ResizeObserver(([entry])=>{const width=entry.contentRect.width;if(width!==lastWidth){lastWidth=width;refit();}});fitObserver.observe(area);}document.fonts?.ready.then(refit);}
 function saveAttempt(){if(!deadline||submitted||!progress)return;draftOkay=progress.saveDraft(draftKey(model),{id:attemptId,ver,deadline,index:at,reps,kinds,checked:[...checked]});if(draftOkay)resumeAddress(model);}
 function stopClock(){clearInterval(timerId);if(timer)timer.hidden=true;document.removeEventListener('visibilitychange',tick);window.removeEventListener('pageshow',tick);}
 const expire=()=>{if(deadline&&!submitted&&Date.now()>=deadline){timedOut=true;complete();return true;}return false;};
 const tick=()=>{if(!timer||submitted)return;const sec=Math.max(0,Math.ceil((deadline-Date.now())/1000));timer.querySelector('bdi').textContent=quizNum(Math.floor(sec/60))+':'+quizNum(String(sec%60).padStart(2,'0'));expire();};const total=model.items.length,graded=i=>!model.items[i].solutionOnly,possible=model.items.reduce((s,q)=>s+(q.solutionOnly?0:q.points),0);const numericMark=i=>same({...model.items[i],which:kinds[i]},reps[i]);const answerForm=i=>saFractionForm(k,model.items[i]);const formMark=i=>saFractionFormOkay(answerForm(i),reps[i]);const marks=i=>numericMark(i)&&formMark(i);const answered=(i)=>reps[i]!=null&&String(reps[i]).trim()!==''&&(!model.items[i].size||!!kinds[i]);
 function move(i){if(expire())return;at=i;confirm=false;feedback=(!!d.instant&&answered(i))||revealed.has(i)||checked.has(i);draw(true);}function choose(v){if(submitted||expire()||d.guided&&checked.has(at))return;reps[at]=v;confirm=false;checked.delete(at);revealed.delete(at);feedback=!!(d.auto||d.instant);draw(false);if(qInstant)area.querySelector('#sq-feedback')?.focus();else if(d.instant||d.reveal)area.querySelectorAll('.sopts button')[v]?.focus({preventScroll:true});}function submit(){if(submitted||expire())return;if(!confirm&&model.items.some((_,i)=>graded(i)&&!answered(i))){confirm=true;draw(false);return;}complete();}
 function complete(){submitted=true;confirm=false;at=0;stopClock();if(egChapter)root.querySelector('p.snote').textContent=tr('تم تسليم الاختبار. راجع إجاباتك.','Test submitted. Review your answers.');resumeAddress(null);draw(false);const reward=window.alShahdAward;
  const entry={id:attemptId,title:model.title||d.title,score:model.items.reduce((sum,q,i)=>sum+(marks(i)?q.points:0),0),total:possible,correct:model.items.filter((_,i)=>marks(i)).length,questionCount:model.items.length,at:Date.now(),english:reviewEn,western};
  const stored=progress?progress.complete(entry,draftKey(model)):{award:reward?.record(),saved:false};
  const earned=reward?.render({...entry,award:stored.award});
  const resultLink=stored.saved?A(tr('عرض النتائج والشهادات المحفوظة','View saved results and certificates'),'result.html','as-progress-open'):P(tr('تعذّر حفظ النتيجة في هذا المتصفح.','This browser could not save the result.'),'snote');
  if(earned){earned.append(resultLink);area.before(earned);earned.querySelector('.as-award-praise').focus();}else{area.before(resultLink);area.querySelector('#study-review-title').focus();}}
 const reviewEn=english||egChapterEn||upperEn,reviewText=(ar,en)=>reviewEn?en:ar;
 function reviewSummary(){
  const missed=[],blank=[];
  model.items.forEach((_,i)=>{if(!graded(i))return;if(!marks(i))(answered(i)?missed:blank).push(i);});
  function group(title,items,kind){
   if(!items.length)return null;
   const label=title+' ('+quizNum(items.length)+')', links=el('ul',{},items.map(i=>E('li',null,B(quizNum(i+1),()=>move(i),{'aria-label':title+': '+reviewText('السؤال ','Question ')+quizNum(i+1),'data-review-item':i,'data-review-kind':kind,'aria-current':i===at?'true':null}))));
   if(items.length<=12)return el('div',{class:'sreview-group'},E('h3',null,label),links);
   const old=area.querySelector('#study-review-'+kind);
   return el('details',{class:'sreview-group',id:'study-review-'+kind,open:old?.open||false},E('summary',null,label),links);
  }
  return el('section',{id:'study-review',class:'sreview',dir:reviewEn?'ltr':null,lang:reviewEn?'en':null,'aria-labelledby':'study-review-title'},
   el('h2',{id:'study-review-title',tabindex:'-1'},reviewText('مراجعة إجاباتك','Review your answers')),
   missed.length||blank.length?E('p',null,reviewText('اختر رقم السؤال لتراجع إجابتك والإجابة الصحيحة، وتقرأ الشرح عند توفره.','Select a question to compare your answer with the correct answer and read the explanation when available.')):E('p','sreview-perfect',reviewText('أحسنت! كل إجاباتك صحيحة.','Well done! All your answers are correct.')),
   mathCandidate==='scored'&&A('تدريب على هذا النموذج',tahMathCandidateRoute(true,model.id),'sbtn'),
   tahBook==='scored'&&A('تدريب على هذا النموذج',tahBookModel(model.id,true),'sbtn'),
   tahExam==='scored'&&A('تدريب على هذا النموذج',tahExamRoute(model.id,true),'sbtn'),
   dec26?.[2]==='scored'&&A('تدريب على هذا النموذج',qDec26Quiz(dec26[1],true,model.id),'sbtn'),
   k===qQuantBlendScored&&A('تدريب على هذا النموذج',hub({track:'quiz',bank:qQuantBlendPractice,model:model.id}),'sbtn'),
   k===qVerbalBlendScored&&A('تدريب على هذا النموذج',hub({track:'quiz',bank:qVerbalBlendPractice,model:model.id}),'sbtn'),
   k==='qud-mixed-original-scored'&&A('تدريب على هذا النموذج',hub({track:'quiz',bank:'qud-mixed-original-practice',model:model.id}),'sbtn'),
   k==='qud-quant-original-scored'&&A('تدريب على هذا النموذج',hub({track:'quiz',bank:'qud-quant-original-practice',model:model.id}),'sbtn'),
   group(reviewText('إجابات تحتاج تصحيحًا','Incorrect answers'),missed,'incorrect'),group(reviewText('أسئلة لم تُجب عنها','Unanswered questions'),blank,'unanswered'));
 }
 function draw(focus){saveAttempt();const q=model.items[at],head=el('h2',{class:'sqtitle',tabindex:'-1',dir:english?'ltr':null,lang:english?'en':null,'data-question-tone':mawQuiz?['black','blue','purple','teal','red'][at%5]:headingTones[at%headingTones.length]},(mathCandidate?tahMathCandidateText(q.stem):tahBook?tahModelMath(q.stem):(tahSubject||tahExam)?tahSubjectMath(q.stem):dec26?.[1]==='quant'?quantBlendStem(q.stem,decemberQuantMath):qQuantBlendBank(k)?quantBlendStem(q.stem,renderQuizText):d.mixedParts?qudReadable(q.stem,false):d.azharBack?q.stem:sim1Bank(k)?sim1Math(q.stem):upper?egyptMath(q.stem,english,true):(egGovBank(k)||egPrimaryApplicationsBank(k))?egyptMath(q.stem,false,true):(egyptArabic||egyptEnglish||egyptSecondaryOrBac||schoolTerm)?renderQuizText(q.stem):pilot?pilotStem(q.stem,wordFractions,k==='red',structured,qReviewedPresentation(k),k==='shahd-original'):rich(q.stem)));const okay=marks(at), blockSize=d.blockSize??20, group=Math.floor(at/blockSize);
const groups=d.blocks&&el('nav',{class:tahExam?'schips tah-exam-parts':'schips',id:'qud-blocks','aria-label':tahExam?'أجزاء النموذج':'أقسام النموذج'},Array.from({length:d.blocks},(_,j)=>B(d.mixedParts?'الجزء '+quizNum(j+1):d.blockNavLabels?.[j]??d.domainNames?.[j]??('القسم '+quizNum(j+1)),()=>{if(!expire())move(j*blockSize);},{'aria-current':group===j?'step':false,'aria-label':d.blockNavLabels?d.domainNames?.[j]:null})));const indexes=d.blocks?model.items.slice(group*blockSize,(group+1)*blockSize).map((_,j)=>group*blockSize+j):model.items.map((_,j)=>j);
const passage=q.passage&&el('section',{'aria-label':'القطعة المقروءة',tabindex:'-1',style:'margin: 1rem 0; padding: .8rem; border: 1px solid #9ba98a; border-radius: .65rem; line-height: 1.8;' },el('h3',{style:'margin:.2rem 0;'},q.passage.title),...q.passage.paragraphs.map(t=>el('p',{},qReviewedPresentation(k)||k==='shahd-original'?qudPercentSplit(t):t)));
const parts=[timedOut&&el('p',{role:'status',class:'snote'},tr('انتهت مدة النموذج وسُلّمت الإجابات المحددة.','Time is up. Your answers were submitted.')),submitted&&el('p',{role:'status',class:'sfeedback'},tr('الدرجة: ','Score: ')+quizNum(model.items.reduce((s,x,i)=>s+(marks(i)?x.points:0),0))+tr(' من ',' of ')+quizNum(possible)),submitted&&reviewSummary(),submitted&&d.domainNames&&el('ul',{id:'maw-domain-results',class:'snote','aria-label':tahExam?'الدرجة بحسب الجزء':'الدرجة بحسب المجال'},d.domainNames.map((name,j)=>{const first=j*blockSize,n=d.mixedParts?model.items.reduce((count,x,i)=>count+(x.section===name&&marks(i)?1:0),0):model.items.slice(first,first+blockSize).filter((_,i)=>marks(first+i)).length;return el('li',{},name+'، ',el('span',{style:'white-space:nowrap'},quizNum(n)+tr(' من ',' of ')+quizNum((qQuantBlendBank(k)||qVerbalBlendBank(k))?Math.min(blockSize,total-first):blockSize)));})),groups,!d.practice&&el('nav',{class:'sqnav','aria-label':tr('أرقام الأسئلة','Question numbers')},indexes.map(i=>B(quizNum(i+1),()=>move(i),{'data-quiz-item':d.blocks?String(i):null,'aria-label':tr('السؤال ','Question ')+quizNum(i+1),'aria-current':i===at?'step':false,'data-mark':submitted&&graded(i)?(marks(i)?'good':'bad'):null}))),P(tr('السؤال ','Question ')+quizNum(at+1)+tr(' من ',' of ')+quizNum(total)+(!d.practice?(q.solutionOnly?tr(' · مسألة لا تُحتسب في الدرجة',' · not scored'):(tahExam?' · درجة واحدة':' · '+quizNum(q.points)+tr(' درجة',' point'))):''),'snote'),q.section?P(q.section,'snote'):null,passage,head,fig(q,schoolTerm?'rtl':egyptSecondaryOrBac?'ltr':null,qReviewedPresentation(k))];
 if(q.options)parts.push(el('div',{class:(/^sa8t1-standard-2026(?:-[2-5])?$/.test(k)?'sopts sopts-four':(pilot&&(!/^egp5t1-review-book-(?:practice|scored)$/.test(k)||q.options.every(o=>typeof o==='string'&&o.trim().length<=4))&&q.options.every(o=>typeof o==='string'&&/^[0-9٠-٩۰-۹+−.,٫٪%⁄∕/ \t-]{1,14}$|^[0-9٠-٩]{1,4} على [0-9٠-٩]{1,4}$/u.test(o))?'sopts sopts-compact':'sopts')),style:(mathCandidate||tahSubject||tahExam)?'grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))':/^sa1[012]t1-(practice|scored)$/.test(k)&&q.options.every(o=>typeof o==='string'&&/^[-−]?[0-9]+$/.test(o.trim()))&&q.options.some(o=>o.trim().replace(/^[-−]/,'').length>=7)?'grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))':null,role:'group',dir:english?'ltr':null,lang:english?'en':null,'aria-label':english?'Answer choices':'الاختيارات'},q.options.map((o,i)=>B([E('b',null,(english?['A','B','C','D']:['أ','ب','ج','د'])[i]),q.symbol?el('bdi',{dir:'ltr'},d.mixedParts?renderQuizText(o):o):E('span',null,d.azharBack?o:renderQuizText(o))],()=>choose(i),{'aria-pressed':reps[at]===i?'true':'false',disabled:submitted||d.guided&&checked.has(at),'data-mark':(submitted||(d.guided||d.instant||pilot&&d.practice)&&feedback)?(q.key===i?'good':reps[at]===i?'bad':null):null}))));
 let checkBtn=null;if(q.solutionOnly)parts.push(P("اكتب خطوات الحل في ورقتك، ثم اعرض الحل المشروح وقارن إجابتك.","snote"));if(!q.options&&!q.solutionOnly){const input=el('input',{type:'text',dir:sr||sa9Chapter?'auto':/^sa7-review-t1-/.test(k)?'rtl':'ltr',maxlength:'70',value:reps[at]??'',disabled:submitted,oninput:e=>{if(submitted||expire())return;reps[at]=e.target.value;saveAttempt();feedback=false;confirm=false;area.querySelector('.salert')?.remove();const sub=area.querySelector('#study-submit');if(sub)sub.textContent=tr('سلّم الاختبار','Submit test');area.querySelector('#sq-feedback')?.remove();if(checkBtn)checkBtn.disabled=!answered(at);}});parts.push(el('label',{},q.label??tr('الإجابة','Answer'),input));if(q.size){const select=el('select',{disabled:submitted,onchange:e=>{if(submitted||expire())return;kinds[at]=e.target.value;saveAttempt();if(checkBtn)checkBtn.disabled=!answered(at);}},['','تكبير','تصغير'].map(t=>el('option',{value:t,selected:t===(kinds[at]??'')},t||'اختر نوع التمدد')));parts.push(el('label',{},'نوع التمدد',select));}}
 if(feedback||submitted){const val=q.display??(q.options?q.options[q.key]:String(q.key).replace(/\|.*/,'').replace(/[0-9]/g,x=>western?x:'٠١٢٣٤٥٦٧٨٩'[x]).replace(western?/\/1(?=,|$)/g:/\/١(?=,|$)/g,'')+(q.size?'، '+q.size:''));parts.push(el('div',{id:'sq-feedback',class:'sfeedback',role:d.practice||d.guided&&!submitted||standard26Bank(k)&&d.instant&&!submitted?'status':null,'data-mark':okay?'good':d.reveal&&!answered(at)?null:'bad',tabindex:d.reveal||d.guided||qInstant?'-1':null},E('strong',null,okay?tr('إجابة صحيحة.','Correct.'):answered(at)?(numericMark(at)&&!formMark(at)?(answerForm(at)==='decimal'?'القيمة صحيحة، لكن اكتب الإجابة في صورة عدد عشري.':answerForm(at)==='fraction'?'القيمة صحيحة، لكن اكتبها ككسر في أبسط صورة.':'القيمة صحيحة، لكن الكسر ليس في أبسط صورة.'):tr(['محاولة جيدة، والشرح بالأسفل يوضّح الفكرة.','قريب من الإجابة، راجع طريقة الحل بالأسفل.','لا بأس، الخطأ جزء من التعلّم، والشرح بالأسفل.','خطوة صغيرة تفصلك عن الإجابة، راجع الشرح بالأسفل.'][Math.abs(Number(at)||0)%4],'Incorrect.')):d.reveal?'الحل المشروح':tr('لم تجب عن السؤال.','Not answered.')),submitted&&!okay&&answered(at)&&E('p','sreview-answer',reviewText('إجابتك: ','Your answer: '),q.options?(q.symbol?el('bdi',{dir:'ltr'},d.mixedParts?renderQuizText(q.options[reps[at]]):q.options[reps[at]]):d.azharBack?q.options[reps[at]]:renderQuizText(q.options[reps[at]])):[el('bdi',{dir:'auto'},String(reps[at])),q.size?'، '+kinds[at]:null]),...(model.items[at].solutionOnly?[]:[E('p','solution-key',tr('الإجابة الصحيحة: ','Correct answer: '),q.comparisonFeedbackGlyph?el('bdi',{dir:'ltr',role:'img','aria-label':q.comparisonFeedbackGlyph+' '+({'<':'أصغر من','>':'أكبر من','=':'يساوي'}[q.comparisonFeedbackGlyph])},el('span',{'aria-hidden':'true'},q.comparisonFeedbackGlyph)):english?el('bdi',{dir:'ltr',lang:'en'},renderQuizText(val)):d.azharBack?val:renderQuizText(val))]),q.exp&&el('p',{class:'solution-explanation'+(english?' sen-expl':''),dir:english?'ltr':null,lang:english?'en':null},E('span','solution-label',tr('طريقة الحل','Worked solution')+(['qud-verbal-blend-05','qud-verbal-blend-06','qud-verbal-blend-07','qud-verbal-blend-08','qud-verbal-blend-09','qud-verbal-blend-10','qud-verbal-blend-11','qud-verbal-blend-12','qud-verbal-blend-13','qud-verbal-blend-14','qud-verbal-blend-15','qud-verbal-blend-16','qud-verbal-blend-17','qud-verbal-blend-18','qud-verbal-blend-19','qud-verbal-blend-20'].includes(model.id)?' · ':'')),d.azharBack?q.exp:renderExplanation(q.exp))));}
 const report=mistakeLink(k,model.id,q.id);if(report)parts.push(E('div','sactions',report));
 const revealBtn=d.reveal&&!feedback&&B('إظهار الحل',()=>{revealed.add(at);feedback=true;draw(false);area.querySelector('#sq-feedback')?.focus();});
 if(d.guided&&!submitted&&!checked.has(at))checkBtn=B('تحقّق من الإجابة',()=>{if(expire()||submitted||!answered(at)||checked.has(at))return;checked.add(at);feedback=true;draw(false);area.querySelector('#sq-feedback')?.focus();},{disabled:!answered(at)});
 else if(d.practice&&(!d.auto||!q.options)&&!d.instant&&!q.solutionOnly)checkBtn=B(d.reveal?'تحقّق من الإجابة':tr('تحقق من الإجابة','Check answer'),()=>{if(d.reveal)checked.add(at);feedback=true;draw(false);if(d.reveal)area.querySelector('#sq-feedback')?.focus();},{disabled:!answered(at)||d.reveal&&feedback});
 parts.push(E('div','sactions',d.reveal&&checkBtn,revealBtn,B(tr('السابق','Previous'),()=>move(at-1),{disabled:at===0}),B(tr('التالي','Next'),()=>move(at+1),{disabled:at===total-1}),!d.reveal&&checkBtn,submitted&&B(reviewText('العودة إلى مراجعة الإجابات','Back to answer review'),()=>area.querySelector('#study-review-title').focus()),!d.practice&&!submitted&&B(confirm?tr('تأكيد التسليم','Confirm submission'):d.guided&&!d.mixedParts?'أنه التدريب':tr('سلّم الاختبار','Submit test'),submit,{id:'study-submit'})),confirm&&el('p',{class:'salert',role:'alert'},tr('بعض الأسئلة بلا إجابة. يمكنك الرجوع إليها أو تأكيد التسليم.','Some questions are unanswered. Go back or confirm submission.')));
 area.replaceChildren(...parts.filter(Boolean).map(n=>n instanceof Node?n:document.createTextNode(n)));for(const n of area.querySelectorAll('.sqtitle,.sopts button > span,.sfeedback p,section[aria-label="القطعة المقروءة"] p'))proseNumberGap(n);if((prepLevelsQuiz?.[1]==='prep-2'||prepLevelsQuiz?.[1]==='prep-3')&&!english)for(const n of area.querySelectorAll('.sqtitle,#sq-feedback p'))egPrep2ProseWrap(n);if(pilot)fitPilotQuestion(head);if(mathCandidate)fitTahMathCandidate(area);if(focus)(passage||head).focus();}
 if(timer){tick();if(submitted)return;timerId=setInterval(tick,250);document.addEventListener('visibilitychange',tick);window.addEventListener('pageshow',tick);}
 draw(true);}
 const resumeModel=!d.practice&&d.models.find(m=>m.id===Q.get('resume')&&(!target||target===m));const saved=resumeModel&&loadDraft(resumeModel);if(saved){run(resumeModel,saved);return;}if(Q.has('resume'))resumeAddress(null);
 if(qInstant&&Q.get('model')){run(d.models[0]);return;}
 if(target){if(d.practice)run(target);else list(target);}else if(d.practice&&!qCompactMode(k)&&(d.auto||d.direct)&&d.models.length===1)run(d.models[0]);else list();}
const searchTypes={courses:'مسارات ودورات',lessons:'دروس',practice:'تدريبات',scored:'اختبارات ونماذج',booklets:'كتب ومذكرات'};
const searchPalettes={courses:'sky',lessons:'sky',practice:'mint',scored:'violet',booklets:'sun'};
function studySearchItems(){
 const v=[],add=(type,title,section,level,href,detail='',aliases='')=>v.push({type,title,section,level,href,detail,aliases});
 for(const c of window.CATALOG??[])add('courses',c.title,c.subject,'كورس',c.href,c.note);
 for(const id of ['quant','verbal']){
  const kind=qFolderTitles[id==='quant'?qQuantFolder:qVerbalFolder],type='تأسيس';
  add('courses',foundation[id][0],kind,type,qRoute(id),ar(foundationRoster(id).length)+' درسًا');
  for(const [title,slug,time] of foundationRoster(id))add('lessons',title,kind,type,qRoute(id)+'#'+slug,'فيديو '+time+' · تدريب واختبار');
 }
 add('scored','اختبار تشخيصي قصير للقدرات','القدرات','قياس البداية',tests('qudurat-start-check'),'٨ أسئلة كمية ولفظية');
 add('scored','نماذج قدرات كمية بوقت','قدرات كمي','تدريب بالوقت',tests('qudurat-timed-models'),'٤ نماذج · ٣٠ دقيقة لكل نموذج');
 add('practice','تدريب كمي إضافي','قدرات كمي','متنوع',tests(qCompactPractice),'١٥ سؤالًا');
 add('practice','الأقسام الجديدة · تدريب كمي','قدرات كمي','متنوع',tests('qud-new-sections-practice'));
 add('scored','الأقسام الجديدة · اختبار كمي','قدرات كمي','متنوع',tests('qud-new-sections-scored'));
 add('practice','تدريبات لفظية حسب المهارة','قدرات لفظي','متنوع',tests('verbal-skills'),'٥ مجموعات');
 add('scored','نماذج القدرات اللفظية','قدرات لفظي','متنوع',tests('verbal'));
 add('scored',sim1Title,'قدرات كمي','محاكاة كاملة',sim1Route(),'٥٥ سؤالًا · تدريب واختبار');
 add('scored',original2026Title,'قدرات كمي ولفظي','متنوع',original2026Route(),'نماذج تدريبية');
 add('scored','اختبارات ديسمبر','قدرات كمي','متنوع',decemberRoute(),'٤٣ نموذجًا · تدريب واختبار');
 add('booklets','ملخص قوانين القدرات - بالأمثلة المحلولة','القدرات','القسم الكمي',qRoute('booklets'),'٨٩ صفحة · ١٤٠ قانونًا','ملخص القوانين مذكرة الأمثلة المحلولة');
 add('booklets','مذكرة الشهد ٢ · قدرات كمي · ديسمبر ٢٠٢٦','القدرات','مهارات متنوعة',qRoute('booklets'),'٣٢٦ سؤالًا · إجابات مشروحة منفصلة');
 add('courses','المنهج السعودي','الرياضيات','ابتدائي ومتوسط وثانوي',gradeRoute({section:'saudi'}),'دروس وتدريبات واختبارات الفصل الأول','السعودية سعودي مناهج المملكة');
 add('courses',ebTitle,'المنهج المصري','المرحلة الثانوية',ebRoute(),'رياضيات الأولى والثانية الثانوية','بكالوريا بكالوريه البكالوريه المصريه');
 add('courses','رياضيات الثاني الثانوي · البكالوريا المصرية','المنهج المصري','الصف الثاني الثانوي',ebRoute({grade:11}),'الكتب والتدريبات والاختبارات','بكالوريا تانية ثاني ثانوي');
 add('lessons','الكسور والنسب المئوية · تطبيقات إضافية','المنهج السعودي','الأول المتوسط',grade7Folder('lessons'),'الفصل الدراسي الأول','درس النسبة الكسور النسب فيديو أول متوسط');
 add('scored','كل نماذج القدرات','القدرات','كل النماذج',hub({track:'models'}),'كل النماذج في صفحة واحدة مع فلاتر النوع والطول والمكتمل','نماذج القدرات كلها فلترة'),
 add('scored','تحدي اليوم · خمسة أسئلة','القدرات','كل يوم',hub({track:'quiz',bank:'daily'}),'خمسة أسئلة متغيّرة كل يوم من بنوك مراجَعة','تحدي يومي سؤال قصير كل يوم'),
 add('booklets','كتاب الرياضيات للصف الأول المتوسط','المنهج السعودي','الأول المتوسط',gradeRoute({stage:'middle',term:1,grade:7})+'#school-math-books','الفصل الدراسي الأول · روابط الكتاب','مدرستي مقرراتي كتاب طالب كتب أول متوسط السعودية');
 add('lessons','شرح رياضيات الأول المتوسط','المنهج السعودي','الأول المتوسط',grade7Folder('lessons'),'الفصل الدراسي الأول');
 add('scored','اختبارات فصول الرياضيات','المنهج السعودي','الثالث المتوسط',gradeRoute({stage:'middle',grade:9,term:1,section:'interactive'}));
 add('scored','مراجعة الرياضيات بالحل','المنهج السعودي','الثاني المتوسط',hub({track:'grade8-review'}));
 add('scored',egGovTitle,'رياضيات المنهج المصري','الثالث الإعدادي',egGovRoute());
 add('booklets',egPastTitle,'رياضيات المنهج المصري','الثالث الإعدادي',egPastRoute());
 for(const [grade,label] of Object.entries(egStages.middle[1]))add('booklets','مذكرة مراجعة الرياضيات · '+label,'رياضيات المنهج المصري',label,egPart('arabic',{stage:'middle',grade,term:1}));
 add('scored','التحصيلي · نماذج الرياضيات','التحصيلي','الثانوي',hub({track:'tahseeli'}),'١٠ نماذج في الرياضيات، اختبار بوقت وتدريب بلا وقت');
 for(const [subject,ids] of Object.entries(tahExtraCandidateIds))add('scored','التحصيلي · نماذج '+tahs[subject],'التحصيلي','الثانوي',hub({track:'tahseeli',subject}),ar(ids.length)+' · اختبار بوقت وتدريب بلا وقت');
 for(const [l,[grades,detail]] of Object.entries(mawLevelInfo)){
  add('courses','موهبة '+ar(l),'الموهبة',grades,mawRoute(l),detail);
  add('scored','موهبة '+ar(l)+' · النماذج الكاملة','الموهبة',grades,tests('m'+l+'-full'));
  for(const [i,domain] of mawDomainNames.entries())add('scored','موهبة '+ar(l)+' · '+domain,'الموهبة',grades,tests('m'+l+'-session-'+(i+1)));
 }
 return v;
}
function studySearchNormalize(v){return String(v??'').toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىيئ]/g,'ي').replace(/ؤ/g,'و').replace(/ء/g,'').replace(/ة/g,'ه').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
const studySearchWords=v=>studySearchNormalize(v).split(' ').filter(Boolean).map(w=>w.startsWith('ال')&&w.length>4?w.slice(2):w);
function studySearch(){
 document.title='بحث · منصة الشهد';frame('البحث في المنصة','ابحث في الدروس والتدريبات والاختبارات والمذكرات المتاحة في الفهرس.');
 const items=studySearchItems(),query=el('input',{id:'study-search',type:'search',placeholder:'مثال: المتوسط أو مذكرة ديسمبر',value:(Q.get('q')??'').slice(0,160),maxlength:'160',autocomplete:'off'}),types=el('select',{id:'study-search-kind'},el('option',{value:''},'كل الأنواع'),Object.entries(searchTypes).map(([id,t])=>el('option',{value:id},t))),status=el('p',{role:'status',class:'snote'}),hits=E('div','sgrid');
 const form=el('form',{class:'study-search-fields',onsubmit:e=>{e.preventDefault();draw();}},el('label',{for:'study-search'},'موضوع البحث'),query,el('label',{for:'study-search-kind'},'نوع المحتوى'),types,el('button',{type:'submit',class:'sbtn primary'},'ابحث'));
 root.append(form,status,hits);root.classList.add('study-search-page');
 function draw(){
  const needle=studySearchNormalize(query.value),words=studySearchWords(query.value),selected=types.value;
  const filtered=items.filter(x=>!selected||x.type===selected).map(x=>{
   const title=studySearchNormalize(x.title),body=studySearchWords([x.title,x.section,x.level,x.detail,x.aliases].join(' ')),name=studySearchWords(x.title),aliases=studySearchWords(x.aliases);
   const contains=(list,w)=>list.some(t=>t===w||(w.length>=3&&t.includes(w)));
   return [x,!needle?0:title===needle?20:title.includes(needle)?12:words.every(w=>contains(name,w))?9:words.every(w=>contains(aliases,w))?7:words.every(w=>contains(body,w))?3:-1];
  }).filter(([,score])=>score>=0).sort((a,b)=>b[1]-a[1]);
  hits.replaceChildren(...filtered.slice(0,36).map(([x])=>{
   const y=card(x.title,[searchTypes[x.type],x.section,x.level,x.detail].filter(Boolean).join(' · '),el('a',{href:x.href,class:'sbtn','aria-label':'افتح '+x.title},({courses:'افتح المسار',lessons:'افتح الدرس',practice:'افتح التدريب',scored:'افتح النموذج',booklets:'افتح المصدر'})[x.type]));
   y.dataset.palette=searchPalettes[x.type];return y;
  }));
  status.textContent=filtered.length===0?'لم نجد نتيجة. جرّب كلمة أقصر أو اختر كل الأنواع.':filtered.length>36?'نعرض أول ٣٦ من '+ar(filtered.length)+' نتيجة. اكتب كلمة أدق أو اختر نوعًا.':ar(filtered.length)+' نتيجة.';
 }
 query.addEventListener('input',draw);types.addEventListener('change',draw);draw();
}

const azharTitle='العروض والقافية',azharGrade='الصف الثاني الثانوي الأزهري · القسم الأدبي';
const azharBank=k=>/^azhar-arud-(term-1|[a-z][a-z-]+)-(practice|scored)$/.exec(k);
const azharRoute=lesson=>hub({track:'azhar',...(lesson?{lesson}:{})});
const azharEntry=()=>pair('المنهج الأزهري · العروض والقافية',azharGrade+' · شرح وتدريبات واختبارات الفصل الدراسي الأول.',azharRoute());
let azharPackPromise;
const azharPack=()=>azharPackPromise??=(async()=>{
 const r=await fetch('azhar-prosody-t1.json?v=2026-27-1');if(!r.ok)throw Error('Azhar content not available');const d=await r.json();
 if(d.numerals!=='arabic-indic'||d.lessons.length!==11||d.lessons.some(x=>x.term!==1))throw Error('Azhar content scope');return d;
})();
const azharSource=(source,label)=>external(label,source.url+(source.pdfPage?'#page='+source.pdfPage:''));
const azharButton=(lesson,mode)=>tests('azhar-arud-'+lesson+'-'+mode);
const azharContent=(items,klass)=>E('div',klass,items.map(t=>P(t)));
const azharSolution=(summary,answer)=>el('details',{class:'azhar-solution'},el('summary',{},summary),P(answer));
function azharClosed(){frame('هذا الفصل غير متاح حاليًا','المتاح الآن هو الفصل الدراسي الأول من العروض والقافية.',[['العروض والقافية',azharRoute()]]);root.append(E('div','schips',chip('ارجع إلى الفصل الدراسي الأول',azharRoute())));}
async function azharLanding(){
 const d=await azharPack(),lesson=Q.get('lesson'),trail=[['المراحل الدراسية',gradeRoute()]];root.classList.add('study-azhar');
 if(!lesson){
  frame(azharTitle,azharGrade+' · الفصل الدراسي الأول (٢٠٢٦–٢٠٢٧) · إعداد الأستاذ عصام جاد',trail);
  root.append(E('div','schips',A('اضغط لعرض تدريبات واختبار الفصل','#azhar-term-check')));
  row('شرح الدروس','١١ درسًا بترتيب المقرر، مع أمثلة محلولة وتدريبات لكل درس.',d.lessons.map(x=>pair(ar(x.sequence)+'. '+x.title,null,azharRoute(x.slug))));
  row('تدريب واختبار الفصل',null,[pair('تدريب الفصل الأول','٤٤ سؤالًا مع تصحيح وشرح بعد المحاولة، من غير درجة.',azharButton('term-1','practice')),pair('اختبار الفصل الأول','٤٤ سؤالًا مختلفة عن التدريب. تظهر الدرجة والشرح بعد التسليم.',azharButton('term-1','scored'))]);
  root.lastElementChild.previousElementSibling.id='azhar-term-check';
  row('المصدر الرسمي',null,[card(d.book.title,'كتاب الطالب على بوابة الأزهر التعليمية.',azharSource(d.book,'افتح كتاب الأزهر (PDF)'))]);return;
 }
 const x=d.lessons.find(y=>y.slug===lesson);if(!x){azharClosed();return;}
 frame(x.title,azharGrade+' · الدرس '+ar(x.sequence)+' من '+ar(d.lessons.length),[...trail,[azharTitle,azharRoute()]]);
 const lessonBody=el('section',{class:'azhar-lesson',dir:'rtl',lang:'ar','aria-label':'شرح الدرس'});root.append(lessonBody);
 lessonBody.append(E('h2',null,'هدف الدرس'),E('ul',null,x.learningAims.map(t=>E('li',null,t))),E('h2',null,'الشرح'),azharContent(x.explanation,'azhar-paras'),E('h2',null,'أهم النقاط'),E('ul',null,x.keyPoints.map(t=>E('li',null,t))),E('h2',null,'أمثلة محلولة'),...x.workedExamples.map(e=>el('article',{class:'scell azhar-example'},e.firstHemistich?el('blockquote',{class:'azhar-line',dir:'rtl'},el('span',{},e.firstHemistich),el('span',{},e.secondHemistich)):P(e.prompt),e.attribution?P(e.attribution,'snote'):null,P(e.workedSolution),azharSource(e.source,'مرجع المثال: صفحة '+ar(e.source.printedPage)))));
 const drills=d.open.find(y=>y.lessonId===x.id)?.items??[];
 if(drills.length)row('تطبيقات مفتوحة','حاول كتابة الحل أولًا، ثم قارن إجابتك بالحل المشروح.',drills.map(y=>card('تطبيق',y.prompt,azharSolution('اعرض الحل المشروح',y.workedSolution))));
 row('تدرّب واختبر نفسك',null,[pair('تدريب الدرس','٤ أسئلة، مع شرح بعد المحاولة دون درجة.',azharButton(x.slug,'practice')),pair('اختبار الدرس','٤ أسئلة مختلفة عن التدريب. تظهر الإجابات بعد التسليم.',azharButton(x.slug,'scored'))]);
 const idx=d.lessons.indexOf(x),next=d.lessons[idx+1],prev=d.lessons[idx-1];root.append(E('div','schips',prev&&A('الدرس السابق',azharRoute(prev.slug)),next&&A('الدرس التالي',azharRoute(next.slug)),azharSource(x.source,'افتح مرجع الدرس (PDF)')));
}
async function azharQuiz(m){
 const d=await azharPack(),level=m[1],mode=m[2],practice=mode==='practice';
 const isTerm=level==='term-1',lesson=isTerm?null:d.lessons.find(x=>x.slug===level);if(!isTerm&&!lesson)throw Error('Azhar lesson not available');
 const model=isTerm?d.term[mode]:d.models[mode][level];
 if(!model||model.items.length!==(isTerm?44:4))throw Error('Azhar model coverage');
 const parsed=classic(model),items=parsed.items.map((q,i)=>({...q,id:model.items[i].id}));
 return {title:model.title,language:'ar',numerals:'arabic-indic',practice,instant:practice,note:practice?'يظهر التصحيح والشرح بعد اختيار إجابتك، دون درجة.':'تظهر الدرجة والإجابات المشروحة بعد التسليم.',models:[{...parsed,items}],azharBack:azharRoute(lesson?.slug)};
}

async function modelsLanding(){
 const v=await load('qud-models-index','v4');
 const all=(v?.models||[]).filter(m=>m&&m.bank);
 if(!document.getElementById('smodels-style')){
  const st=el('style',{id:'smodels-style'});st.textContent='.sfilter-bar{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}.sfilter-group{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#f3f8ff;border:1px solid #dbe9fa;border-radius:14px;padding:6px 8px}.sfilter-label{font-size:.8rem;color:#5b7290;padding-inline-end:4px}.schip{font:inherit;font-size:.85rem;border:1px solid #cfe0f5;background:#fff;color:#12304f;border-radius:999px;padding:5px 12px;cursor:pointer}.schip[aria-pressed="true"]{background:#1f6feb;border-color:#1f6feb;color:#fff}.smcount{font-size:.85rem;color:#546b85;margin:0 0 10px}';document.head.append(st);
 }
 const state={subject:'',len:'',done:''};
 frame('كل النماذج','كل نماذج القدرات في مكان واحد: اختر النوع أو الطول أو ما لم تحله بعد.');
 const bar=E('div','sfilter-bar'),count=E('p','smcount'),list=E('div','sgrid sfolders');
 const saved=(()=>{try{const d=JSON.parse(localStorage.getItem('alShahdProgress.v1')||'null');return Array.isArray(d?.scores)?d.scores:[]}catch(_){return []}})();
 const band=m=>m.count<=30?'short':m.count<=45?'mid':'long';
 const bandLabel={short:'قصير',mid:'متوسط',long:'طويل'};
 const done=m=>saved.some(x=>x&&x.title===m.title&&Number(x.total)===Number(m.count));
 const groups=[['subject','النوع',[['','الكل'],['quant','كمي'],['verbal','لفظي']]],['len','الطول',[['','الكل'],['short','قصير'],['mid','متوسط'],['long','طويل']]],['done','الحالة',[['','الكل'],['todo','لم يُحل'],['done','مكتمل']]]];
 const chips={};
 for(const [k,label,opts] of groups){
  const g=E('div','sfilter-group');g.append(E('span','sfilter-label',label));chips[k]=[];
  for(const [val,txt] of opts){
   const b=el('button',{type:'button',class:'schip','aria-pressed':String(state[k]===val)},txt);
   b.addEventListener('click',()=>{state[k]=val;for(const x of chips[k])x.setAttribute('aria-pressed',String(x===b));draw();});
   chips[k].push(b);g.append(b);
  }
  bar.append(g);
 }
 function draw(){
  const rows=all.filter(m=>(!state.subject||m.subject===state.subject)&&(!state.len||band(m)===state.len)&&(!state.done||(state.done==='done'?done(m):!done(m))));
  count.textContent=rows.length===all.length?ar(rows.length)+' نموذجًا':ar(rows.length)+' من '+ar(all.length)+' نموذجًا';
  list.replaceChildren(...rows.map(m=>card(m.title,m.group+' · '+ar(m.count)+' سؤالًا · '+bandLabel[band(m)]+(done(m)?' · مكتمل':''),A('افتح النموذج',hub({track:'quiz',bank:m.bank,model:m.id})))));
 }
 root.append(bar,count,list);
 draw();
}
async function saExams2027(){
 const eg2027Grade=Number(Q.get('grade'))||null;
 const g9row=eg2027Grade===9;
 frame('اختبارات 2027 - الترم الأول','اختبارات الصفوف الثانوية والمتوسطة للفصل الدراسي الأول، مجمّعة في مكان واحد.',g9row?[['المراحل الدراسية',gradeRoute()],['المرحلة المتوسطة',gradeRoute({stage:'middle',term:1})]]:[['المراحل الدراسية',gradeRoute()],['المرحلة الثانوية',gradeRoute({stage:'secondary',term:1})]]);
 const tests=bank=>hub({track:'quiz',bank});
 if(!eg2027Grade||eg2027Grade===9)row('ثالث متوسط',null,[
  pair('مراجعة عامة للفصل الدراسي الأول · تدريبي','١٠٠ سؤال اختيار من متعدد و١٣ مسألة · تصحيح وشرح بعد كل سؤال.',tests('sa-grade-9-t1-review-practice')),
  pair('مراجعة عامة للفصل الدراسي الأول · تفاعلي','١٠٠ سؤال اختيار من متعدد و١٣ مسألة · الدرجة من ١٠٠ بعد التسليم.',tests('sa-grade-9-t1-review-scored')),
  pair('مذكرة مراجعة الرياضيات · الفصل الدراسي الأول (PDF)','20 صفحة · أسئلة فقط · للطباعة.',mu+'g9-review-booklet.pdf'),
  pair('نموذج إجابة مذكرة المراجعة (PDF)','20 صفحة · حل كل سؤال بالخطوات · راجعه بعد الحل.',mu+'g9-review-key.pdf')
 ]);
 if(!eg2027Grade||eg2027Grade===10)row('الأول الثانوي',null,[
  pair('اختبار 1-1 · النموذج الأول · تدريبي','46 سؤالًا · الدرجة من 29 · تصحيح وشرح بعد كل سؤال.',tests('sa-secondary-1-t1-exam-a-practice')),
  pair('اختبار 1-1 · النموذج الأول · تفاعلي','46 سؤالًا · الدرجة من 29 · تظهر الدرجة والشرح بعد التسليم.',tests('sa-secondary-1-t1-exam-a-scored')),
  pair('اختبار 1-1 · النموذج الثاني · تدريبي','46 سؤالًا · الدرجة من 29 · تصحيح وشرح بعد كل سؤال.',tests('sa-secondary-1-t1-exam-b-practice')),
  pair('اختبار 1-1 · النموذج الثاني · تفاعلي','46 سؤالًا · الدرجة من 29 · تظهر الدرجة والشرح بعد التسليم.',tests('sa-secondary-1-t1-exam-b-scored')),
  pair('أسئلة من كتاب الطالب · الرياضيات 1-1','4 صفحات · 66 سؤالًا مع مراجع صفحات الكتاب وتمارينه · ملف المراجعة.',mu+'g10-book-questions.pdf'),
  pair('اختبار 1-1 · النموذج الأول (PDF)','9 صفحات · 46 سؤالًا · 90 دقيقة · أسئلة فقط.',mu+'g10-model-1.pdf'),
  pair('النموذج الورقي الأول (PDF)','تدريب أصلي · 20 سؤالًا.',mu+'g10-a.pdf'),
  pair('النموذج الورقي الثاني (PDF)','تدريب أصلي · 20 سؤالًا.',mu+'g10-b.pdf')
 ]);
 if(!eg2027Grade||eg2027Grade===11)row('الثاني الثانوي',null,[
  pair('مراجعة اختبار الصف الثاني الثانوي · اختبار تدريبي','25 سؤالًا · يظهر التصحيح والشرح بعد كل سؤال.',tests('sa11t1-u1-review-practice')),
  pair('مراجعة اختبار الصف الثاني الثانوي · اختبار تفاعلي','25 سؤالًا · الدرجة من 22 · تظهر الدرجة والشرح بعد التسليم.',tests('sa11t1-u1-review-scored')),
  pair('الاختبار التدريبي (PDF)','ورقة للطباعة · 34 سؤالًا.',mu+'sa11t1-u1-review-training-paper.pdf'),
  pair('نموذج إجابة الاختبار التدريبي (PDF)','حل كل سؤال بالخطوات.',mu+'sa11t1-u1-review-training-key.pdf'),
  pair('الاختبار التفاعلي (PDF)','ورقة للطباعة · 34 سؤالًا.',mu+'sa11t1-u1-review-interactive-paper.pdf'),
  pair('نموذج إجابة الاختبار التفاعلي (PDF)','حل كل سؤال بالخطوات.',mu+'sa11t1-u1-review-interactive-key.pdf')
 ]);
}
const views={azhar:azharLanding,models:modelsLanding,search:studySearch,'egypt-chapter-review':egChapterLanding,baccalaureate:ebLanding,'secondary-review':async()=> (await secondaryReviewLoad()).landing(Q.get('grade')),'grade8-review':async()=> (await grade8ReviewLoad()).landing(),grades:gradeLanding,egypt:egyptLanding,qudurat:qLanding,math:mathLanding,mawhiba:mawLanding,subjects,central,review,quiz,tahseeli};
views['exams-2027-t1']=saExams2027;
const requested=Q.get('track');
const headingTones=['red','green','blue','purple','teal'];
const headingTone=(label,fallback)=>{
 const chapter=label.match(/الفصل\s+([0-9٠-٩]+)/u);
 const no=chapter?Number(chapter[1].replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c))):0;
 return headingTones[no?(no-1)%headingTones.length:fallback%headingTones.length];
};
function applyCurriculumColors(){
 if(requested==='qudurat')root.classList.add('study-qudurat');
 if(requested==='quiz')return;
 root.classList.add('study-colors');
 const h1=root.querySelector(':scope > h1,.r8-hero > h1');
 const title=h1?.textContent??'';
 const mawTone=Object.hasOwn(mawLevels,Number(Q.get('level')))?['blue','teal','red'][Number(Q.get('level'))-1]:'purple';
 const tone=title==='المنهج السعودي'||requested==='subjects'?'green':requested==='math'?'purple':['grade8-review','secondary-review'].includes(requested)?'red':requested==='tahseeli'?'teal':requested==='qudurat'?'blue':requested==='mawhiba'?mawTone:'blue';
 h1?.style.setProperty('--tone',`var(--study-${tone})`);
 root.querySelectorAll(':scope > h2,.seg-tree > h2,.r8-section-head h2,.r8-chapter').forEach((h,i)=>{
  const label=h.matches('.r8-chapter')?(h.querySelector('.r8-eyebrow')?.textContent??''):h.textContent;
  h.style.setProperty('--tone',`var(--study-${headingTone(label,i+1)})`);
 });
 const stagePalettes=new Map(Object.keys(stages).map((id,i)=>[id,['mint','sky','violet'][i]]));
 const roles=new Map([
  [qFolderTitles[qQuantFolder],'mint'],[qFolderTitles[qVerbalFolder],'violet'],['القسم العربي','sun'],['قسم اللغات (التجريبي)','sky'],['قسم اللغات','sky'],['الرياضيات','violet'],['البكالوريا المصرية','violet'],
  ['التدريبات','mint'],['الاختبارات التفاعلية','rose'],['موهبة ١','sky'],['موهبة ٢','mint'],['موهبة ٣','rose'],
  ['شرح المنهج','sky'],['تدريبات على المنهج','mint'],['اختبارات تفاعلية','rose'],
 ]);
 const headingFor=group=>{const h=group.previousElementSibling;return h?.matches('h2')?h.textContent:h?.previousElementSibling?.matches('h2')?h.previousElementSibling.textContent:'';};
 root.querySelectorAll('.sgrid,.schips,.r8-chapter-grid').forEach(group=>{
  const children=[...group.children];
  const stageOf=node=>{
   if(node.matches('a.sbtn')&&headingFor(group)!=='المرحلة التعليمية')return [];
   const label=node.querySelector('h3')?.textContent??node.textContent;
   return Object.keys(stages).filter(id=>[stages[id][0],egStageNames[id],...(id==='middle'?['المرحلة الإعدادية']:[])].includes(label));
  };
  const isStageList=children.length>0&&children.every(n=>stageOf(n).length===1);
  if(isStageList)group.classList.add('study-stages');
  children.forEach((node,i)=>{
   if(!node.matches('.scell,.r8-chapter')&&!(isStageList&&node.matches('.sbtn')))return;
   const label=node.querySelector('h3')?.textContent??'';
   const stage=stageOf(node)[0];
   const sectionPalette=({'القدرات':'rose','الموهبة':'violet','التحصيلي':'mint'})[label];
   const groupLabel=headingFor(group),copy=label+' '+groupLabel;
   const contentTone=requested!=='qudurat'?null:
    /مذكر|الكتب/.test(copy)?'sun':/تأسيس|^الدرس|فيديو|شروح/.test(copy)?'sky':/اختبار|محاكا|نماذج بوقت/.test(copy)?'violet':/تدريب/.test(copy)?'mint':null;
   const palette=node.dataset.palette||(stage&&stagePalettes.get(stage))||contentTone||roles.get(label)||sectionPalette
    ||((/^كتب(?: |$)|^كتاب(?: |$)/u.test(headingFor(group))||/^كتب(?: |$)|^كتاب(?: |$)/u.test(label))?'sun':null)
    ||(node.querySelector('a[href$=".pdf"]')?'sun':null)
    ||(['sky','mint','rose','sun','violet'][i%5]);
   node.dataset.palette=palette;
  });
 });
}
function closedSchoolTerm(){
 const st=Q.get('stage'), egypt=['egypt','egypt-chapter-review','baccalaureate'].includes(requested)||(requested==='math'&&Q.get('country')==='eg')||(requested==='quiz'&&(Q.get('bank')||'').startsWith('eg'));
 const termOne=new URLSearchParams(Q);termOne.set('term',String(activeSchoolTerm));
 if(requested==='egypt'&&termOne.get('section')==='past-exams'){termOne.delete('paper');termOne.delete('view');}
 const back=['grades','egypt','math'].includes(requested)?'study.html?'+termOne:(egypt?egRoute():gradeRoute(Object.hasOwn(stages,st)?{stage:st}:{section:'saudi'}));
 frame(terms[2]||'الفصل الدراسي الثاني','قريباً · المحتوى قيد الإعداد. المتاح الآن هو الفصل الدراسي الأول.',[[egypt?'المنهج المصري':'المنهج السعودي',egypt?egRoute():gradeRoute({section:'saudi'})]]);
 root.append(E('div','schips',chip('ارجع إلى الفصل الدراسي الأول',back)));
}
const schoolTermTrack=!requested||['grades','egypt','math','egypt-chapter-review','grade8-review','secondary-review','baccalaureate','subjects'].includes(requested);
const schoolQuiz=requested==='quiz'&&/^(?:sa|eg)/.test(Q.get('bank')||'');
const azharTerm=requested==='azhar'||requested==='quiz'&&!!azharBank(Q.get('bank')||'');
const closedTerm=(schoolTermTrack||schoolQuiz||azharTerm)&&Q.has('term')&&Number(Q.get('term'))===2&&activeSchoolTerm!==2&&!(requested==='quiz'&&/^sa8t2-/.test(Q.get('bank')||''))&&!(requested==='grades'&&Number(Q.get('grade'))===8&&Number(Q.get('term'))===2);
const replacedTahseeli=requested==='quiz'&&oldTahseeliBank(Q.get('bank')||'');
if(replacedTahseeli)location.replace(hub({track:'tahseeli'}));
else Promise.resolve().then(azharTerm?()=>{throw unknownQuiz;}:closedTerm?(azharTerm?azharClosed:closedSchoolTerm):Object.hasOwn(views,requested)?views[requested]:gradeLanding).then(applyCurriculumColors).catch(error=>{if(error===unknownQuiz){document.title='الصفحة غير موجودة';root.replaceChildren(E('h1',null,'الصفحة غير موجودة'));return;}if(error&&error.message==='material-missing'&&requested==='quiz'){document.title='هذا الدرس قيد النشر';root.replaceChildren(E('h1',null,'هذا الدرس قيد النشر'),el('p',{class:'snote',role:'status'},'لم يُنشر تدريب هذا الدرس أو اختباره بعد. عُد إلى قائمة الدروس واختر درسًا منشورًا.'),A('العودة إلى المواد',main()));return;}root.append(el('p',{class:'salert',role:'alert'},'تعذّر تحميل هذا المورد. حاول مرة أخرى أو ارجع إلى المواد.'),A('العودة إلى المواد',main()));});
