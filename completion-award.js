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
      star: 'نجوم الإكمال على هذا الجهاز', shared: 'تُحفظ النجوم في هذا المتصفح، وقد يشاركك فيها من يستخدمه.', one: 'نجمة إكمال لهذه المحاولة', noSave: 'لم تُحفظ النجمة لأن التخزين غير متاح.', show: 'شهادة الإكمال', print: 'طباعة الشهادة', brand: 'منصة الشهد التعليمية', title: 'شهادة إكمال تدريبية', body: 'تقديرًا للجهد المبذول في إكمال الاختبار التدريبي.', score: 'الدرجة', date: 'التاريخ', note: 'شهادة تشجيعية غير رسمية.'
    },
    en: {
      lines: [
        ['Every attempt is a step forward. Well done for finishing!', 'Thanks for giving it a go! Pick one question to review.', 'You finished the test. Take the tricky questions one at a time.'],
        ['Well done! Review your answers to see where you can improve.', 'Good work! Pick one idea from the answer review and try it again.', 'Nice progress! A quick review now can help on your next attempt.'],
        ['Excellent work! Keep it up with another practice test.', 'Strong work! Ready for a new challenge?', 'Well done! Keep going with some harder questions.']
      ],
      star: 'Completion stars on this device', shared: 'Stars are saved in this browser and may be shared by others using it.', one: 'One completion star for this attempt', noSave: 'Your star was not saved because browser storage is unavailable.', show: 'Completion certificate', print: 'Print certificate', brand: 'Al-Shahd Learning Platform', title: 'Practice Completion Certificate', body: 'In recognition of the effort to complete this practice test.', score: 'Score', date: 'Date', note: 'An informal certificate for encouragement.'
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
  function render({award, score, total, at, english = false, western = false, historic = false}) {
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
    const facts = node('p', 'as-award-facts');
    const stat = node('bdi', '', `${number.format(score)} / ${number.format(total)}`);
    stat.dir = 'ltr';
    facts.append(document.createTextNode(`${w.score}: `), stat);
    if (Number.isFinite(at) && at > 0) {
      const date = new Intl.DateTimeFormat(lang, {dateStyle: 'medium', calendar: 'gregory'}).format(at);
      facts.append(document.createTextNode(` · ${w.date}: ${date}`));
    }
    const signature = node('p', 'as-award-signature', english ? 'Presented by' : 'مقدّمة من');
    const giver = node('strong', '', 'الأستاذ عصام جاد');
    giver.dir = 'rtl';
    giver.lang = 'ar';
    signature.append(giver);
    cert.append(node('p', 'as-award-brand', w.brand), node('h3', '', w.title), node('p', '', w.body), facts, signature, node('p', 'as-award-note', w.note));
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
