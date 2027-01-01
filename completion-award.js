(function () {
  'use strict';
  const key = 'alShahdCompletionStars.v1';
  let memoryCount = 0, printCard;
  const words = {
    ar: {
      lines: [
        ['كل محاولة خطوة للأمام. أحسنت بإكمال الاختبار!', 'شكرًا على المحاولة! راجع سؤالًا واحدًا وابدأ منه.', 'أكملت الاختبار. جرّب مراجعة ما صعب عليك خطوة بخطوة.'],
        ['أحسنت! راجع إجاباتك لتعرف كيف تتقدّم أكثر.', 'عمل طيب! اختر فكرة من المراجعة وتدرّب عليها من جديد.', 'تقدّم جميل! المراجعة الآن تساعدك في المحاولة التالية.'],
        ['عمل ممتاز! حافظ على هذا الأداء بتدريب جديد.', 'أداء قوي! هل أنت مستعد لتحدٍّ جديد؟', 'أحسنت! استمر وتدرّب على أفكار أصعب.']
      ],
      star: 'نجوم الإكمال على هذا الجهاز', shared: 'تُحفظ النجوم في هذا المتصفح، وقد يشاركك فيها من يستخدمه.', one: 'نجمة إكمال لهذه المحاولة', noSave: 'لم تُحفظ النجمة لأن التخزين غير متاح.', show: 'شهادة الإكمال', print: 'طباعة الشهادة', brand: 'منصة الشهد التعليمية', title: 'شهادة إكمال تدريبية', score: 'الدرجة', date: 'التاريخ', note: 'شهادة تشجيعية.', certifies: 'تشهد منصة الشهد التعليمية بمنح الطالب المتفوق', passed: 'لاجتيازه اختبار', withScore: 'بدرجة', outOf: 'من', signature: 'امضاء', role: ' - مسؤول المنصة', unnamed: '', examFallback: 'الاختبار'
    },
    en: {
      lines: [
        ['Every attempt is a step forward. Well done for finishing!', 'Thanks for giving it a go! Pick one question to review.', 'You finished the test. Take the tricky questions one at a time.'],
        ['Well done! Review your answers to see where you can improve.', 'Good work! Pick one idea from the answer review and try it again.', 'Nice progress! A quick review now can help on your next attempt.'],
        ['Excellent work! Keep it up with another practice test.', 'Strong work! Ready for a new challenge?', 'Well done! Keep going with some harder questions.']
      ],
      star: 'Completion stars on this device', shared: 'Stars are saved in this browser and may be shared by others using it.', one: 'One completion star for this attempt', noSave: 'Your star was not saved because browser storage is unavailable.', show: 'Completion certificate', print: 'Print certificate', brand: 'Al-Shahd Learning Platform', title: 'Practice Completion Certificate', score: 'Score', date: 'Date', note: 'An informal certificate for encouragement.', certifies: 'Al-Shahd Learning Platform certifies that the outstanding student', passed: 'has passed the exam', withScore: 'with a score of', outOf: 'out of', signature: 'Signature:', role: ' - Platform Director', unnamed: '', examFallback: 'the exam'
    }
  };
  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  function record() {
    let count = ++memoryCount;
    try {
      const saved = Number(localStorage.getItem(key));
      count = Number.isSafeInteger(saved) && saved >= 0 && saved < Number.MAX_SAFE_INTEGER ? saved + 1 : 1;
      localStorage.setItem(key, String(count));
      memoryCount = count;
      return {count, saved: true};
    } catch (_) {
      return {count, saved: false};
    }
  }
  function studentName() {
    try {
      const rec = JSON.parse(localStorage.getItem('shahd-student-v2') || 'null');
      const name = rec && typeof rec.name === 'string' ? rec.name.trim().replace(/\s+/g, ' ') : '';
      return name.length >= 2 ? name.slice(0, 60) : '';
    } catch (_) { return ''; }
  }
  function examName(title, fallback) {
    const raw = typeof title === 'string' ? title.trim() : '';
    const clean = raw.replace(/^(?:تدريب|اختبار\s+تفاعلي|اختبار)\s*[|·-]\s*/u, '').trim();
    return clean || raw || fallback;
  }

  const SEAL_SVG = '<img src="data:image/png;base64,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" alt="" width="400" height="400" style="display:block;width:100%;height:100%">';
  let sealSeq = 0;
  function sealNode() {
    const wrap = node('span', 'as-award-seal');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'display:inline-block;width:158px;height:158px;flex:0 0 auto';
    const id = ++sealSeq;
    wrap.innerHTML = SEAL_SVG.replace(/topArc/g, 'topArc' + id).replace(/botArc/g, 'botArc' + id);
    const svg = wrap.firstElementChild;
    if (svg) { svg.setAttribute('width', '158'); svg.setAttribute('height', '158'); svg.style.width = '100%'; svg.style.height = '100%'; }
    return wrap;
  }


  const CERT_CSS = '.as-award-frame{padding:3px;border-radius:18px;background:linear-gradient(135deg,#0E6B5E 0%,#C8A03C 30%,#0E6B5E 55%,#C8A03C 80%,#0E6B5E 100%);box-shadow:0 12px 26px rgba(14,107,94,.16)}'
    + '.as-award-cert{position:relative;overflow:hidden;background:radial-gradient(130% 120% at 50% -10%,#FFFEFB 0%,#FFF8E8 55%,#FCEFD3 100%);border-radius:15px;padding:1.35rem 1.05rem 1.05rem;border:1px solid rgba(200,160,60,.55);text-align:center}'
    + '.as-award-cert::after{content:"";position:absolute;inset:8px;border:1px solid rgba(14,107,94,.22);border-radius:11px;pointer-events:none}'
    + '.as-award-corner{position:absolute;width:26px;height:26px;border:2px solid #C8A03C;pointer-events:none;z-index:1}'
    + '.as-award-corner.tl{top:10px;left:10px;border-right:0;border-bottom:0;border-radius:8px 0 0 0}'
    + '.as-award-corner.tr{top:10px;right:10px;border-left:0;border-bottom:0;border-radius:0 8px 0 0}'
    + '.as-award-corner.bl{bottom:10px;left:10px;border-right:0;border-top:0;border-radius:0 0 0 8px}'
    + '.as-award-corner.br{bottom:10px;right:10px;border-left:0;border-top:0;border-radius:0 0 8px 0}'
    + '.as-award-brand{display:inline-block;margin:0 0 .55rem;padding:.24rem .85rem;border-radius:999px;background:linear-gradient(135deg,#0E6B5E,#13897A);color:#FFF8E1;font-size:.74rem;font-weight:700;letter-spacing:.01em}'
    + '.as-award-title{margin:.1rem 0 .3rem;color:#0B4F45;font-size:1.3rem;font-weight:800;line-height:1.45}'
    + '.as-award-flourish{display:flex;align-items:center;justify-content:center;gap:8px;margin:.1rem 0 .8rem}'
    + '.as-award-flourish i{display:block;height:1px;width:58px;background:linear-gradient(90deg,rgba(200,160,60,0),#C8A03C)}'
    + '.as-award-flourish i+i{background:linear-gradient(90deg,#C8A03C,rgba(200,160,60,0))}'
    + '.as-award-flourish b{width:7px;height:7px;background:#C8A03C;transform:rotate(45deg)}'
    + '.as-award-body{margin:0 auto;max-width:34rem;color:#3B2F20;font-size:1rem;line-height:2.05}'
    + '.as-award-student{color:#1D4ED8;font-weight:800;background:linear-gradient(180deg,rgba(0,0,0,0) 62%,#DCE7FF 62%);padding:0 .18rem;border-radius:3px}'
    + '.as-award-exam{color:#6B3FA0;font-weight:800}'
    + '.as-award-score{color:#C0261F;font-weight:800;font-size:1.06em;white-space:nowrap;unicode-bidi:isolate}'
    + '.as-award-date{margin:.65rem 0 0;color:#6B5B3E;font-size:.82rem;font-weight:700}'
    + '.as-award-certnote{margin:.4rem 0 0;color:#8A7A5C;font-size:.78rem}';
  function ensureCertStyle() {
    if (document.getElementById('as-award-cert-v4')) return;
    const st = document.createElement('style');
    st.id = 'as-award-cert-v4';
    st.textContent = CERT_CSS;
    document.head.append(st);
  }
  function clearPrint() {
    printCard?.remove();
    printCard = null;
    document.body.classList.remove('as-award-printing');
  }
  function printCertificate(certificate) {
    clearPrint();
    printCard = certificate.cloneNode(true);
    printCard.classList.add('as-award-print');
    document.body.append(printCard);
    document.body.classList.add('as-award-printing');
    try { window.print(); } catch (_) { clearPrint(); }
  }
  window.addEventListener('afterprint', clearPrint);
  function render({award, score, total, at, title, english = false, western = false, historic = false}) {
    if (!award || !Number.isSafeInteger(award.count) || award.count < 1 || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) return null;
    const lang = english ? 'en' : western ? 'ar-u-nu-latn' : 'ar-u-nu-arab', dir = english ? 'ltr' : 'rtl';
    const w = words[english ? 'en' : 'ar'], number = new Intl.NumberFormat(lang, {maximumFractionDigits: 2});
    const tier = score / total >= .85 ? 2 : score / total >= .5 ? 1 : 0;
    const line = w.lines[tier][(award.count - 1) % w.lines[tier].length];
    const panel = node('section', historic ? 'as-award as-award-historic' : 'as-award');
    panel.dir = dir;
    panel.lang = english ? 'en' : 'ar';
    panel.setAttribute('aria-label', w.show);
    const spark = node('div', 'as-award-spark');
    spark.setAttribute('aria-hidden', 'true');
    ['✦', '★', '♥', '★', '✦'].forEach((glyph, i) => {
      const icon = node('span', '', glyph);
      icon.style.setProperty('--spark-delay', `${i * 75}ms`);
      spark.append(icon);
    });
    const heading = node('h2', 'as-award-praise', line);
    heading.tabIndex = -1;
    const stars = node('p', 'as-award-stars', award.saved ? `${w.star}: ${number.format(award.count)}` : w.one);
    const note = node('p', 'as-award-note', award.saved ? w.shared : w.noSave);
    const details = node('details', 'as-award-details');
    details.append(node('summary', '', w.show));
    ensureCertStyle();
    const cert = node('div', 'as-award-cert');
    cert.dir = dir;
    cert.lang = english ? 'en' : 'ar';
    ['tl', 'tr', 'bl', 'br'].forEach(pos => {
      const corner = node('span', 'as-award-corner ' + pos);
      corner.setAttribute('aria-hidden', 'true');
      cert.append(corner);
    });
    let facts = null;
    if (Number.isFinite(at) && at > 0) {
      const date = new Intl.DateTimeFormat(lang, {dateStyle: 'medium', calendar: 'gregory'}).format(at);
      facts = node('p', 'as-award-date', `${w.date}: ${date}`);
    }
    const num = (value) => { const b = node('bdi', '', number.format(value)); b.dir = 'ltr'; return b; };
    const who = studentName(), exam = examName(title, w.examFallback);
    const flourish = node('div', 'as-award-flourish');
    flourish.setAttribute('aria-hidden', 'true');
    flourish.append(node('i'), node('b'), node('i'));
    const body = node('p', 'as-award-body');
    body.append(document.createTextNode(w.certifies + ' '));
    if (who) body.append(node('strong', 'as-award-student', who), document.createTextNode(' '));
    body.append(document.createTextNode(w.passed + ' '), node('strong', 'as-award-exam', exam), document.createTextNode(' '));
    const scoreWrap = node('span', 'as-award-score');
    scoreWrap.dir = dir;
    scoreWrap.append(document.createTextNode(w.withScore + ' ' + number.format(score) + ' ' + w.outOf + ' ' + number.format(total)));
    body.append(scoreWrap, document.createTextNode('.'));
    const signRow = node('div', 'as-award-signrow');
    signRow.append(sealNode());
    const frame = node('div', 'as-award-frame');
    frame.dir = dir;
    cert.append(node('p', 'as-award-brand', w.brand), node('h3', 'as-award-title', w.title), flourish, body, ...(facts ? [facts] : []), signRow, node('p', 'as-award-certnote', w.note));
    frame.append(cert);
    const print = node('button', 'as-award-print-button', w.print);
    print.type = 'button';
    print.addEventListener('click', () => printCertificate(frame));
    details.append(frame, print);
    if (historic) { details.open = true; panel.append(details); }
    else panel.append(spark, heading, stars, note, details);
    return panel;
  }
  window.alShahdAward = Object.freeze({record, render});
}());
