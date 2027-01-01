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

  const SEAL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs><path id="topArc" d="M 62,200 A 138,138 0 0 1 338,200"/></defs><circle cx="200" cy="200" r="184" fill="none" stroke="#0E6B5E" stroke-width="4.2"/><circle cx="200" cy="200" r="174.5" fill="none" stroke="#C8A03C" stroke-width="1.1"/><g font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="700" fill="#0E6B5E" direction="rtl"><text font-size="29" letter-spacing="1.2"><textPath href="#topArc" startOffset="50%" text-anchor="middle">منصة الشهد التعليمية</textPath></text></g><text x="200" y="172" text-anchor="middle" font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="700" font-size="34" letter-spacing="1" fill="#B07C2A" direction="rtl">الأستاذ</text><text x="200" y="236" text-anchor="middle" font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="700" font-size="62" letter-spacing="1" fill="#0E6B5E" direction="rtl">عصام جاد</text><g stroke="#C8A03C" fill="none" stroke-width="1.2"><line x1="118" y1="282" x2="184" y2="282"/><line x1="216" y1="282" x2="282" y2="282"/></g><polygon points="200,274 208,282 200,290 192,282" fill="#C8A03C"/><circle cx="109" cy="282" r="2.4" fill="#C8A03C"/><circle cx="291" cy="282" r="2.4" fill="#C8A03C"/></svg>';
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
    + '.as-award-score{color:#C0261F;font-weight:800;font-size:1.06em;white-space:nowrap}'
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
    body.append(document.createTextNode(w.passed + ' '), node('strong', 'as-award-exam', exam), document.createTextNode(' ' + w.withScore + ' '));
    const scoreWrap = node('span', 'as-award-score');
    scoreWrap.append(num(score), document.createTextNode(' ' + w.outOf + ' '), num(total));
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
