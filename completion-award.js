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

  const SEAL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs><path id="arcTop" d="M 62,200 A 138,138 0 0 1 338,200"/><path id="arcBot" d="M 62,200 A 138,138 0 0 0 338,200"/></defs><circle cx="200" cy="200" r="181" fill="none" stroke="#0E6B5E" stroke-width="6.5"/><circle cx="200" cy="200" r="170" fill="none" stroke="#C8A03C" stroke-width="1.4"/><circle cx="200" cy="200" r="122" fill="none" stroke="#0E6B5E" stroke-width="1.6"/><circle cx="200" cy="200" r="116" fill="none" stroke="#C8A03C" stroke-width="0.9"/><g font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="700" fill="#0E6B5E" direction="rtl"><text font-size="31"><textPath href="#arcTop" startOffset="50%" text-anchor="middle">منصة الشهد التعليمية</textPath></text></g><g font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="700" fill="#B8933A" direction="rtl"><text font-size="28"><textPath href="#arcBot" startOffset="50%" text-anchor="middle">عصام جاد</textPath></text></g><g fill="#C8A03C"><rect x="56" y="196" width="8" height="8" transform="rotate(45 60 200)"/><rect x="336" y="196" width="8" height="8" transform="rotate(45 340 200)"/></g><g transform="translate(200,200)"><polygon points="0,-52 45,-26 45,26 0,52 -45,26 -45,-26" fill="none" stroke="#C8A03C" stroke-width="1.7"/><polygon points="0,-44 38,-22 38,22 0,44 -38,22 -38,-22" fill="none" stroke="#0E6B5E" stroke-width="0.9"/><text x="0" y="8" text-anchor="middle" font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="700" font-size="31" fill="#0E6B5E">الشهد</text><text x="0" y="82" text-anchor="middle" font-family="Noto Naskh Arabic, Noto Sans Arabic, serif" font-weight="400" font-size="14" fill="#B8933A">مسؤول المنصة</text></g></svg>';
  let sealSeq = 0;
  function sealNode() {
    const wrap = node('span', 'as-award-seal');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'display:inline-block;width:132px;height:132px;flex:0 0 auto';
    const id = ++sealSeq;
    wrap.innerHTML = SEAL_SVG.replace(/arcTop/g, 'arcTop' + id).replace(/arcBot/g, 'arcBot' + id);
    const svg = wrap.firstElementChild;
    if (svg) { svg.setAttribute('width', '132'); svg.setAttribute('height', '132'); svg.style.width = '100%'; svg.style.height = '100%'; }
    return wrap;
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
    const cert = node('div', 'as-award-cert');
    cert.dir = dir;
    cert.lang = english ? 'en' : 'ar';
    let facts = null;
    if (Number.isFinite(at) && at > 0) {
      const date = new Intl.DateTimeFormat(lang, {dateStyle: 'medium', calendar: 'gregory'}).format(at);
      facts = node('p', 'as-award-facts', `${w.date}: ${date}`);
    }
    const num = (value) => { const b = node('bdi', '', number.format(value)); b.dir = 'ltr'; return b; };
    const who = studentName(), exam = examName(title, w.examFallback);
    const body = node('p', 'as-award-body');
    body.append(document.createTextNode(w.certifies + ' '));
    if (who) body.append(node('strong', 'as-award-student', who), document.createTextNode(' '));
    body.append(document.createTextNode(w.passed + ' '), node('strong', 'as-award-exam', exam));
    body.append(document.createTextNode(' ' + w.withScore + ' '), num(score), document.createTextNode(' ' + w.outOf + ' '), num(total), document.createTextNode('.'));
    const signature = node('p', 'as-award-signature', w.signature + ' ');
    const giver = node('strong', '', 'الأستاذ عصام جاد');
    giver.dir = 'rtl';
    giver.lang = 'ar';
    signature.append(giver, document.createTextNode(w.role));
    const signRow = node('div', 'as-award-signrow');
    signRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:.55rem 0 .2rem';
    signRow.append(signature, sealNode());
    cert.append(node('p', 'as-award-brand', w.brand), node('h3', '', w.title), body, ...(facts ? [facts] : []), signRow, node('p', 'as-award-note', w.note));
    const print = node('button', 'as-award-print-button', w.print);
    print.type = 'button';
    print.addEventListener('click', () => printCertificate(cert));
    details.append(cert, print);
    if (historic) { details.open = true; panel.append(details); }
    else panel.append(spark, heading, stars, note, details);
    return panel;
  }
  window.alShahdAward = Object.freeze({record, render});
}());
