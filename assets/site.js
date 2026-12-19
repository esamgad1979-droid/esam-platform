(function () {
  'use strict';
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* the grade the student picked on this device. it is remembered the moment the
     chip is tapped, and a registered student's own grade follows it. */
  var PICK_KEY = 'esam_pick';
  function rememberGrade(grade) {
    if (!grade) return;
    try { localStorage.setItem(PICK_KEY, JSON.stringify({ grade: grade, at: Date.now() })); } catch (err) {}
    var st = null;
    try { st = JSON.parse(localStorage.getItem('esam_student') || 'null'); } catch (err) {}
    if (st && st.name) {
      st.grade = grade;
      try { localStorage.setItem('esam_student', JSON.stringify(st)); } catch (err) {}
    }
  }

  /* ================= home: stage tabs, grade chips, subject cards ================= */
  var STAGES = {
    'الابتدائي': ['الثالث', 'الرابع', 'الخامس', 'السادس'],
    'الإعدادي': ['الأول', 'الثاني', 'الثالث'],
    'الثانوي': ['الأول', 'الثاني', 'الثالث']
  };
  var stageBar = document.querySelector('.stagebar');
  var yearsBox = document.querySelector('.years');
  var subsBox = document.querySelector('.subs');

  function selectedStage() {
    var s = stageBar ? stageBar.querySelector('.sg.on') : null;
    return s ? s.textContent.trim() : '';
  }
  function selectedYear() {
    var y = yearsBox ? yearsBox.querySelector('.yr.on') : null;
    return y ? y.textContent.trim() : '';
  }
  function coursesHref(subject) {
    var q = [];
    if (window.__SV) q.push('v=' + window.__SV);
    if (selectedStage()) q.push('stage=' + encodeURIComponent(selectedStage()));
    if (selectedYear()) q.push('year=' + encodeURIComponent(selectedYear()));
    if (subject) q.push('subject=' + encodeURIComponent(subject));
    return 'courses.html' + (q.length ? '?' + q.join('&') : '');
  }
  function refreshHomeLinks() {
    if (subsBox) {
      all('.sub', subsBox).forEach(function (a) {
        var b = a.querySelector('b');
        a.setAttribute('href', coursesHref(b ? b.textContent.trim() : ''));
      });
    }
    all('.more, .pill').forEach(function (a) { a.setAttribute('href', coursesHref('')); });
  }
  function renderYears() {
    if (!yearsBox) return;
    var list = STAGES[selectedStage()] || ['الأول', 'الثاني', 'الثالث'];
    yearsBox.innerHTML = '';
    list.forEach(function (label, i) {
      var a = document.createElement('a');
      a.className = 'yr' + (i === 0 ? ' on' : '');
      a.setAttribute('href', '#');
      a.textContent = label;
      yearsBox.appendChild(a);
    });
  }
  if (stageBar) {
    stageBar.addEventListener('click', function (e) {
      var s = e.target.closest('.sg');
      if (!s) return;
      e.preventDefault();
      all('.sg', stageBar).forEach(function (x) { x.classList.remove('on'); });
      s.classList.add('on');
      renderYears();
      refreshHomeLinks();
    });
    renderYears();
  }
  if (yearsBox) {
    yearsBox.addEventListener('click', function (e) {
      var y = e.target.closest('.yr');
      if (!y) return;
      e.preventDefault();
      all('.yr', yearsBox).forEach(function (x) { x.classList.remove('on'); });
      y.classList.add('on');
      refreshHomeLinks();
    });
  }
  refreshHomeLinks();

  /* ================= courses: subject filter ================= */
  var frow = document.querySelector('.frow');
  var clist = document.querySelector('.clist');
  function applyFilter(label) {
    if (!clist) return;
    all('.ccv', clist).forEach(function (card) {
      var cat = card.querySelector('.cat');
      var text = cat ? cat.textContent : '';
      var show = !label || label === 'الكل' || text.indexOf(label) >= 0;
      card.style.display = show ? '' : 'none';
    });
  }
  if (frow) {
    frow.addEventListener('click', function (e) {
      var p = e.target.closest('.fpill');
      if (!p) return;
      e.preventDefault();
      all('.fpill', frow).forEach(function (x) { x.classList.remove('on'); });
      p.classList.add('on');
      applyFilter(p.textContent.trim());
    });
    var want = '';
    try { want = new URLSearchParams(location.search).get('subject') || ''; } catch (err) {}
    if (want) {
      var match = all('.fpill', frow).filter(function (x) { return x.textContent.trim() === want; })[0];
      if (match) {
        all('.fpill', frow).forEach(function (x) { x.classList.remove('on'); });
        match.classList.add('on');
        applyFilter(want);
      }
    }
  }

  /* ================= home course carousel ================= */
  var car = document.querySelector('.carwrap');
  if (car) {
    var keys = ['nx', 'm', 'pr'];
    var move = function (dir) {
      var cards = all('.cc', car);
      var cur = cards.map(function (c) {
        for (var i = 0; i < keys.length; i++) if (c.classList.contains(keys[i])) return i;
        return 1;
      });
      cards.forEach(function (c, i) {
        keys.forEach(function (k) { c.classList.remove(k); });
        c.classList.add(keys[(cur[i] + dir + keys.length) % keys.length]);
      });
    };
    all('.cbtn.l', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(-1); }); });
    all('.cbtn.r', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(1); }); });
  }

  /* ================= exam: answer selection ================= */
  all('.opts').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var o = e.target.closest('.opt');
      if (!o) return;
      all('.opt', box).forEach(function (x) { x.classList.remove('sel'); });
      o.classList.add('sel');
    });
  });

  /* ================= controls with nothing behind them yet ================= */
  /* the lesson has no video file and the exam has one question, so these are
     shown as not available rather than left looking pressable */
  function notYet(el) {
    el.setAttribute('aria-disabled', 'true');
    el.style.opacity = '.45';
    el.style.cursor = 'default';
    el.addEventListener('click', function (e) { e.preventDefault(); });
  }
  all('.video .pb').forEach(notYet);
  all('.xact a.btn, a.skip').forEach(notYet);

  /* ================= signup: show / hide the password ================= */
  var eye = document.getElementById('eye');
  var pass = document.querySelector('input[name="password"]');
  if (eye && pass) {
    eye.addEventListener('click', function () {
      var show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      eye.style.opacity = show ? '1' : '.6';
    });
  }

  /* ================= signup: step 1 stages, step 2 writes ================= */
  var SU_URL = 'https://kzuazeqnymafyphcdwnx.supabase.co';
  var SU_KEY = 'sb_publishable_RUAuQ3l5XVDOj0A6V8iO0w_ScvnsVJ5';
  var SU_STAGE_KEY = 'esam_signup_stage';
  var suNext = document.getElementById('next');
  var suCreate = document.getElementById('create');
  var suPhone = document.querySelector('input[name="phone"]');
  var suPass = pass;
  var suName = document.querySelector('input[name="name"]');

  function suNormalizePhone(v) {
    return (v || '').replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) {
      var c = d.charCodeAt(0);
      return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
    }).replace(/\D/g, '');
  }
  function suCanonicalPhone(country, value) {
    if (country === 'sa') {
      var raw = (value || '').trim();
      if (!/^\+?[0-9\u0660-\u0669\u06F0-\u06F9\s()\-]+$/.test(raw)) return '';
      var digits = suNormalizePhone(raw);
      if (raw.charAt(0) === '+') return /^9665[0-9]{8}$/.test(digits) ? digits : '';
      return /^05[0-9]{8}$/.test(digits) ? '966' + digits.slice(1) : '';
    }
    if (country === 'eg' && /^[0-9\u0660-\u0669\u06F0-\u06F9\s()\-]+$/.test(value || '')) {
      var local = suNormalizePhone(value);
      return /^01[0-9]{9}$/.test(local) ? local : '';
    }
    return '';
  }
  function suReadStage() {
    try { return JSON.parse(sessionStorage.getItem(SU_STAGE_KEY) || 'null'); } catch (err) { return null; }
  }
  function suIsStage(stage) {
    if (!stage || !/^[0-9a-f]{64}$/.test(stage.hash || '') || !/^[0-9a-f]{32}$/.test(stage.salt || '')) return false;
    return stage.country === 'eg' ? /^01[0-9]{9}$/.test(stage.phone) : stage.country === 'sa' && /^9665[0-9]{8}$/.test(stage.phone);
  }
  function suGradeGroups(country) {
    var grades = ['الأول','الثاني','الثالث','الرابع','الخامس','السادس'];
    return [
      ['primary','المرحلة الابتدائية','الابتدائي',grades,1],
      ['middle',country === 'sa' ? 'المرحلة المتوسطة' : 'المرحلة الإعدادية',country === 'sa' ? 'المتوسط' : 'الإعدادي',grades.slice(0,3),country === 'sa' ? 7 : 1],
      ['secondary','المرحلة الثانوية','الثانوي',grades.slice(0,3),country === 'sa' ? 10 : 1]
    ];
  }
  function suStoredGrade(country, grade) {
    if (country === 'sa') return grade.label + ' (المنهج السعودي)';
    return grade.stage === 'middle' && grade.year === 2 ? 'التاني الإعدادي' : grade.label;
  }
  function suGradeURL(country, grade) {
    var q = new URLSearchParams({track: country === 'sa' ? 'grades' : 'egypt', stage: grade.stage, grade: grade.year});
    if (country === 'eg' && (grade.stage === 'secondary' || (grade.stage === 'primary' && grade.year < 3))) q.set('section', 'books');
    else q.set('term', '1');
    return 'study.html?' + q;
  }
  function suHex(bytes) {
    return Array.prototype.map.call(new Uint8Array(bytes), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function suNewSalt() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return suHex(a);
  }
  function suHash(pw, saltHex) {
    var enc = new TextEncoder();
    var salt = new Uint8Array(saltHex.match(/../g).map(function (h) { return parseInt(h, 16); }));
    return crypto.subtle.importKey('raw', enc.encode(pw), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
      })
      .then(suHex);
  }
  function suHeaders() {
    return {
      'apikey': SU_KEY,
      'Authorization': 'Bearer ' + SU_KEY,
      'Content-Type': 'application/json'
    };
  }
  function suPhoneTaken(digits) {
    return fetch(SU_URL + '/rest/v1/rpc/phone_taken', {
      method: 'POST', headers: suHeaders(), body: JSON.stringify({ p_phone: digits })
    }).then(function (res) {
      if (!res.ok) throw new Error('check failed: ' + res.status);
      return res.json();
    }).then(function (v) {
      if (typeof v !== 'boolean') throw new Error('unexpected duplicate-check response');
      return v;
    });
  }
  function suMark(box, on) {
    if (!box) return;
    if (on) { box.classList.add('err'); } else { box.classList.remove('err'); }
  }
  function suStage(country, digits, pw) {
    var salt = suNewSalt();
    return suHash(pw, salt).then(function (hash) {
      sessionStorage.setItem(SU_STAGE_KEY, JSON.stringify({ country: country, phone: digits, hash: hash, salt: salt }));
      window.location.href = suNext.getAttribute('href');
    });
  }
  if (suNext && suPhone) {
    var suCountry = document.getElementById('signupCountry');
    var suPhoneBox = suPhone.closest('.box');
    var suPassBox = suPass ? suPass.closest('.box') : null;
    var suPhoneHint = document.getElementById('signupPhoneHint');
    var suPhoneError = document.getElementById('signupPhoneError');
    var suBusy1 = false;
    var suHintFor = function (country) { return country === 'sa' ? 'اكتب رقمًا يبدأ بـ 05، أو ابدأ بـ +966 ثم 9 أرقام تبدأ بـ 5.' : 'اكتب 11 رقمًا تبدأ بـ 01 من دون رمز البلد.'; };
    function suVerifyMessage(text) {
      suPhoneError.textContent = text;
      suPhone.setAttribute('aria-invalid', text ? 'true' : 'false');
      suMark(suPhoneBox, Boolean(text));
    }
    function suUpdateCountry() {
      suPhone.placeholder = suCountry.value === 'sa' ? '05xxxxxxxx' : '01xxxxxxxxx';
      suPhoneHint.textContent = suHintFor(suCountry.value);
      suVerifyMessage('');
    }
    if (suCountry) {
      var suPrevious = suReadStage();
      if (suIsStage(suPrevious)) {
        suCountry.value = suPrevious.country;
        suPhone.value = suPrevious.country === 'sa' ? '0' + suPrevious.phone.slice(3) : suPrevious.phone;
      }
      suUpdateCountry();
      window.addEventListener('pageshow', function (ev) {
        if (ev.persisted) {
          suBusy1 = false;
          suCountry.disabled = suPhone.disabled = suPass.disabled = false;
          suNext.removeAttribute('aria-disabled');
        }
      });
      suCountry.addEventListener('change', suUpdateCountry);
      suNext.addEventListener('click', function (e) {
        e.preventDefault();
        if (suBusy1) return;
        var country = suCountry.value;
        var digits = suCanonicalPhone(country, suPhone.value);
        var pw = suPass ? suPass.value : '';
        if (!digits) { suVerifyMessage(suHintFor(country)); suPhone.focus(); return; }
        suVerifyMessage('');
        if (pw.length < 6) { suMark(suPassBox, true); if (suPass) suPass.focus(); return; }
        suMark(suPassBox, false);
        suBusy1 = true;
        suCountry.disabled = suPhone.disabled = suPass.disabled = true;
        suNext.setAttribute('aria-disabled','true');
        function suUnlock() {
          suBusy1 = false;
          suCountry.disabled = suPhone.disabled = suPass.disabled = false;
          suNext.removeAttribute('aria-disabled');
        }
        suPhoneTaken(digits).then(function (taken) {
          if (taken) { suUnlock(); suVerifyMessage('هذا الرقم مسجّل بالفعل.'); suPhone.focus(); return; }
          return suStage(country, digits, pw);
        }).catch(function () {
          suUnlock(); suVerifyMessage('تعذّر التحقق من الرقم الآن. حاول مرة أخرى.'); suPhone.focus();
        });
      });
      suPhone.addEventListener('input', function () { suVerifyMessage(''); });
      if (suPass) suPass.addEventListener('input', function () { suMark(suPassBox, false); });
    }
  }

  if (suCreate) {
    var suInitial = suReadStage();
    var suGrade = null;
    var suGradeEl = document.getElementById('signupGradeGroups');
    var suGradeError = document.getElementById('signupGradeError');
    if (!suIsStage(suInitial) || !suGradeEl) { window.location.replace('signup.html'); return; }
    var suCurriculumLabel = document.getElementById('signupCurriculumText');
    if (suCurriculumLabel) suCurriculumLabel.textContent = suInitial.country === 'sa' ? 'المنهج السعودي · اختار صفك الحالي.' : 'المنهج المصري · اختار صفك الحالي.';
    // Proposed storage codes; release only after they and the nullable schema are confirmed.
    var trackOptions = suInitial.country === 'sa'
      ? [['general', 'عام'], ['computing-engineering', 'علوم الحاسب والهندسة']]
      : [['science', 'علمي'], ['literary', 'أدبي']];
    var trackFields = document.createElement('fieldset'), legend = document.createElement('legend');
    trackFields.className = 'su-tracks';
    trackFields.hidden = trackFields.disabled = true;
    legend.textContent = 'مسار الثاني الثانوي (اختياري)';
    trackFields.appendChild(legend);
    trackOptions.forEach(function (option) {
      var radio = document.createElement('input'), label = document.createElement('label');
      radio.type = 'radio'; radio.name = 'school-track'; radio.value = option[0];
      label.append(radio, document.createTextNode(option[1]));
      trackFields.appendChild(label);
    });
    function suShowSchoolTrack(show) {
      trackFields.hidden = trackFields.disabled = !show;
      if (!show) all('input', trackFields).forEach(function (radio) { radio.checked = false; });
    }
    suGradeGroups(suInitial.country).forEach(function (group) {
      var section = document.createElement('div'), title = document.createElement('h2'), chips = document.createElement('div');
      section.className = 'su-grade-group'; title.textContent = group[1]; chips.className = 'chips';
      group[3].forEach(function (ordinal, i) {
        var choice = {stage: group[0], year: group[4] + i, yearInStage: i + 1, label: ordinal + ' ' + group[2]};
        var chip = document.createElement('button');
        chip.type = 'button'; chip.textContent = choice.label; chip.setAttribute('aria-pressed', 'false');
        chip.addEventListener('click', function () {
          all('button', suGradeEl).forEach(function (el) { el.classList.toggle('on', el === chip); el.setAttribute('aria-pressed', el === chip ? 'true' : 'false'); });
          suGrade = choice;
          suShowSchoolTrack(choice.stage === 'secondary' && choice.yearInStage === 2);
          suGradeError.classList.remove('on');
        });
        chips.appendChild(chip);
      });
      section.appendChild(title); section.appendChild(chips);
      if (group[0] === 'secondary') section.appendChild(trackFields);
      suGradeEl.appendChild(section);
    });
    var suNameBox = suName ? suName.closest('.box') : null;
    var suBusy2 = false;
    var suErr = document.getElementById('saveErr');
    function suShowSaveError() {
      if (suErr) { suErr.classList.add('on'); }
      if (suCreate) { suCreate.setAttribute('aria-disabled', 'false'); }
    }
    function suClearSaveError() {
      if (suErr) { suErr.classList.remove('on'); }
    }
    if (suName) {
      suName.addEventListener('input', function () { suMark(suNameBox, false); suClearSaveError(); });
    }
    suCreate.addEventListener('click', function (e) {
      e.preventDefault();
      if (suBusy2) return;
      var nm = suName ? suName.value.trim() : '';
      if (!nm) {
        suMark(suNameBox, true);
        if (suName) suName.focus();
        return;
      }
      suMark(suNameBox, false);
      if (!suGrade) {
        suGradeError.classList.add('on');
        suGradeEl.querySelector('button').focus();
        return;
      }
      var stage = suReadStage();
      if (!suIsStage(stage) || stage.country !== suInitial.country || stage.phone !== suInitial.phone) {
        window.location.href = 'signup.html';
        return;
      }
      var selectedGrade = suGrade;
      var checkedTrack = trackFields.disabled ? null : trackFields.querySelector('input:checked');
      var selectedTrack = checkedTrack && trackOptions.some(function (option) {
        return option[0] === checkedTrack.value;
      }) ? checkedTrack.value : null;
      var done = suGradeURL(stage.country, selectedGrade);
      suBusy2 = true;
      var headers = suHeaders();
      headers['Prefer'] = 'return=minimal';
      fetch(SU_URL + '/rest/v1/students', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          phone: stage.phone,
          password_hash: stage.hash,
          password_salt: stage.salt,
          name: nm,
          grade: suStoredGrade(stage.country, selectedGrade),
          grade_id: [stage.country, selectedGrade.stage, selectedGrade.yearInStage].join(':'),
          school_track: selectedTrack
        })
      }).then(function (res) {
        suBusy2 = false;
        if (res.ok) {
          try { localStorage.setItem('esam_student', JSON.stringify({ grade: selectedGrade.label, name: nm, phone: stage.phone, curriculum: stage.country, schoolStage: selectedGrade.stage, schoolYear: selectedGrade.year })); } catch (err) {}
          try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
          /* a short welcome that greets the student by the name they just typed.
             it only ever runs on a real successful save. */
          var welc = document.getElementById('welc');
          if (welc) {
            var go = document.getElementById('welcGo');
            if (go) go.href = done;
            var wn = document.getElementById('welcName');
            if (wn) wn.textContent = nm;
            var frm = document.querySelector('section.form');
            if (frm) frm.style.display = 'none';
            var step = document.querySelector('.shero .step');
            if (step) step.style.display = 'none';
            welc.classList.add('on');
            try { window.scrollTo(0, 0); } catch (err) {}
            return;
          }
          window.location.href = done;
          return;
        }
        if (res.status === 409) {
          try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
          window.location.href = 'signup.html';
          return;
        }
        throw new Error('save failed: ' + res.status);
      }).catch(function () {
        suBusy2 = false;
        suShowSaveError();
      });
    });
  }
})();
