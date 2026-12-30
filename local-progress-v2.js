(function () {
  'use strict';
  const ledgerKey='alShahdProgress.v1', starKey='alShahdCompletionStars.v1';
  const cap=100, draftCap=16, day=86400000;
  const keyIsSafe=k=>typeof k==='string'&&k.length<=240;
  const validDate=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000;
  const validScore=x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&validDate(x.at)&&Number.isFinite(x.score)&&Number.isFinite(x.total)&&x.score>=0&&x.total>0&&x.score<=x.total;
  const fresh=()=>({scores:[],drafts:[]});
  function read(){
    try {
      const d=JSON.parse(localStorage.getItem(ledgerKey)||'null');
      return d ? {scores:Array.isArray(d.scores)?d.scores.filter(validScore).slice(0,cap):[],drafts:Array.isArray(d.drafts)?d.drafts.filter(x=>x&&keyIsSafe(x.key)&&validDate(x.at)&&x.at>Date.now()-30*day).slice(0,draftCap):[]} : fresh();
    } catch (_) { return fresh(); }
  }
  function write(d){try{localStorage.setItem(ledgerKey,JSON.stringify(d));return true;}catch(_){return false;}}
  function draft(key){return read().drafts.find(x=>x.key===key)||null;}
  function saveDraft(key,data){
    if(!keyIsSafe(key))return false;
    const d=read();
    if(d.scores.some(x=>x.id===data.id))return false;
    d.drafts=[{...data,key,at:Date.now()},...d.drafts.filter(x=>x.key!==key)].slice(0,draftCap);
    return write(d);
  }
  function complete(entry,draftKey){
    const d=read(), prior=d.scores.find(x=>x.id===entry.id);
    if(prior)return {award:prior.award||null,saved:true};
    const award=window.alShahdAward?.record()||null;
    if(!validScore(entry))return {award,saved:false};
    d.scores=[{id:entry.id,title:entry.title.slice(0,180),at:entry.at,score:entry.score,total:entry.total,correct:entry.correct,questionCount:entry.questionCount,english:!!entry.english,western:!!entry.western,bank:typeof entry.bank==='string'?entry.bank.slice(0,80):undefined,model:typeof entry.model==='string'?entry.model.slice(0,80):undefined,award},...d.scores].slice(0,cap);
    if(draftKey)d.drafts=d.drafts.filter(x=>x.key!==draftKey||x.id!==entry.id);
    return {award,saved:write(d)};
  }
  function shape(values){let n=2166136261;const text=JSON.stringify(values);for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);return (n>>>0).toString(36);}
  function id(){return globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;}
  function starCount(){
    try{const n=Number(localStorage.getItem(starKey));return Number.isSafeInteger(n)&&n>0?n:0;}catch(_){return 0;}
  }
  function oldExam(){
    for(const name of ['localStorage','sessionStorage'])try{
      const x=JSON.parse(window[name].getItem('esam_last_exam')||'null');
      if(x&&Number.isFinite(x.score)&&Number.isFinite(x.total)&&x.score>=0&&x.total>0&&x.score<=x.total)return x;
    }catch(_){}
    return null;
  }
  function elem(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function history({legacyDetails=false}={}){
    const d=read(), old=oldExam(), stars=starCount();
    if(old&&!d.scores.some(x=>x.id===(old.progressId||`legacy-${old.at}`))&&validDate(old.at))d.scores.push({id:old.progressId||`legacy-${old.at}`,title:'اختبار تحديد المستوى',at:old.at,score:old.score,total:old.total,western:true,award:old.award||null});
    if(!d.scores.length&&!stars)return null;
    d.scores.sort((a,b)=>b.at-a.at);
    const right=new Intl.NumberFormat('ar-u-nu-arab',{maximumFractionDigits:2});
    const section=elem('section','as-progress');section.dir='rtl';section.setAttribute('aria-label','التقدم المحفوظ على هذا الجهاز');
    section.append(elem('h2','','نتائجي ونجومي'),elem('p','as-progress-count',`نجوم الإكمال: ${right.format(stars)}`),elem('p','as-progress-note','تُحفظ أحدث ١٠٠ نتيجة وشهاداتها في هذا المتصفح فقط. لا تنتقل إلى جهاز آخر، وقد يراها من يستخدم المتصفح نفسه.'));
    if(!d.scores.length){section.append(elem('p','as-progress-note','لم يُحفظ سجل نتائج بعد. تظهر نتائج الاختبارات الجديدة هنا بعد التسليم.'));return section;}
    const top=d.scores[0],best=d.scores.reduce((a,b)=>b.score/b.total>a.score/a.total?b:a,top);
    const stat=elem('dl','as-progress-overview');
    for(const [label,text] of [['آخر نتيجة',`${right.format(Math.round(top.score/top.total*100))}٪`],['أفضل نتيجة',`${right.format(Math.round(best.score/best.total*100))}٪`],['نتائج محفوظة',right.format(d.scores.length)]]){
      const item=elem('div');item.append(elem('dt','',label),elem('dd','',text));stat.append(item);
    }
    section.append(stat);
    const list=elem('ol','as-progress-list');
    for(const row of d.scores.slice(0,cap)){
      const li=elem('li','as-progress-row'), locale=row.english?'en':row.western?'ar-u-nu-latn':'ar-u-nu-arab';
      const n=new Intl.NumberFormat(locale,{maximumFractionDigits:2});
      const score=elem('bdi','',`${n.format(row.score)} / ${n.format(row.total)}`);score.dir='ltr';
      const date=new Intl.DateTimeFormat(locale,{dateStyle:'medium',calendar:'gregory'}).format(row.at);
      li.append(elem('h3','',row.title),elem('p','as-progress-score','الدرجة: '));li.lastElementChild.append(score,document.createTextNode(` · ${date}`));
      if(Number.isInteger(row.correct)&&Number.isInteger(row.questionCount))li.append(elem('p','as-progress-score',`الإجابات الصحيحة: ${n.format(row.correct)} من ${n.format(row.questionCount)}`));
      if(row.award&&window.alShahdAward){
        const btn=elem('button','as-award-print-button','عرض الشهادة');btn.type='button';btn.setAttribute('aria-expanded','false');
        let certificate;
        btn.addEventListener('click',()=>{
          if(!certificate){certificate=window.alShahdAward.render({...row,historic:true});if(!certificate)return;li.append(certificate);}
          else certificate.hidden=!certificate.hidden;
          btn.setAttribute('aria-expanded',String(!certificate.hidden));btn.textContent=certificate.hidden?'عرض الشهادة':'إخفاء الشهادة';
        });
        li.append(btn);
      }
      list.append(li);
    }
    section.append(list);
    if(legacyDetails&&old){const a=elem('a','','مراجعة اختبار تحديد المستوى');a.href='progress.html#skills';section.append(a);}
    return section;
  }
  window.alShahdProgress=Object.freeze({draft,saveDraft,complete,id,shape,history,oldExam});
}());
