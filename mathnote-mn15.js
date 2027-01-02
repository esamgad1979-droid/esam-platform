/* mathnote.js — the one renderer for Arabic math notation on منصة الشهد.
 *
 * Rules (Saudi/Egyptian textbook form, judged by rendered pixels):
 *   1. A number is one atom. Its digits are never split, never reordered.
 *   2. An exponent is small, raised, and sits to the LEFT of the whole base
 *      (multi-digit number, decimal, bracket group, fraction) in Arabic flow,
 *      and to the right of the base in Latin (LTR) formulas.
 *   3. A minus that belongs to a number sits on the number's right in Arabic
 *      flow (السالب أما العدد), and before the digits inside a Latin formula.
 *   4. A square-root sign opens from the right: hook on the right, bar running
 *      left, joined, covering the whole radicand. A cube (or higher) index is
 *      mirrored to the same side.
 *   5. Fractions are stacked, numerator above denominator, never flipped.
 *   6. Brackets follow the reading direction (mirrored in Arabic flow).
 *
 * Data shapes understood (the token vocabulary already used by the banks):
 *   ["ltr",[...]] ["rtlm",[...]] ["frac",[["top",..],["bot",..]]] ["sup",..]
 *   ["sub",..] ["rpow",[base,["sup",..]]] ["rneg",["−",..]] ["rad",["√",["radicand",..]]]
 *   ["rsqrt",[["sqrtn",..]]] ["root",body,index] ["fraction",top,bot] ["matrix",rows]
 *   ["det",rows] ["abs",..] ["number-power",base,["fraction",..]] ["frmath",parts,aria]
 *   ["srformula",parts,aria] ["simbr"] ["sqrtn",..] ["radicand",..] ["top",..] ["bot",..]
 * Strings may carry <sup>/<sub> markup, √ ∛ ∜, unicode superscripts, a/b fractions
 * and ٪ percentages.
 */
(function () {
  if (window.MN && window.MN.version === 'mn-15') return;

  var AR = /[\u0660-\u0669\u06F0-\u06F9]/;
  var AR_LETTER = /[\u0621-\u064A]/;
  var D = '[0-9\u0660-\u0669\u06F0-\u06F9]';
  var NUM = D + '+(?:[.\u066B,\u066C]' + D + '+)*';
  var numRe = new RegExp('^' + NUM, 'u');
  var RAISED = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u02E3';
  var RAISED_PLAIN = '0123456789+\u2212x';

  /* ---------- tiny DOM helpers ---------- */
  function el(tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    for (var i = 2; i < arguments.length; i++) push(n, arguments[i]);
    return n;
  }
  function push(n, kid) {
    if (kid == null || kid === '') return;
    if (Array.isArray(kid)) { for (var i = 0; i < kid.length; i++) push(n, kid[i]); return; }
    n.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  function span(cls, attrs) {
    var a = attrs || {};
    a['class'] = cls + (a['class'] ? ' ' + a['class'] : '');
    var args = [].slice.call(arguments, 2);
    return el.apply(null, ['span', a].concat(args));
  }
  function num(text) { return el('bdi', { dir: 'ltr', 'class': 'mn-num' }, text); }
  function isNum(s) { return typeof s === 'string' && numRe.test(s) && s.length > 0; }

  /* ---------- style (injected once) ---------- */
  var CSS = [
    '.mn-eq{display:inline-flex;align-items:center;unicode-bidi:isolate;white-space:nowrap;vertical-align:middle;max-width:100%}',
    '.mn-eq[dir=rtl]{direction:rtl;flex-direction:row}',
    '.mn-eq[dir=ltr]{direction:ltr;flex-direction:row}',
    /* a lone operator stays in the text flow: an inline-flex box is an atomic
       inline, and a line may break beside it even without a space, which drops
       the operator onto the next line away from its operands */
    '.mn-eq.mn-op{display:inline;white-space:nowrap;vertical-align:baseline}',
    '.mn-num{unicode-bidi:isolate;direction:ltr;font-variant-numeric:lining-nums}',
    /* power: base then exponent; the row direction decides which side the exponent lands on */
    '.mn-pow{display:inline-flex;align-items:baseline;unicode-bidi:isolate;white-space:nowrap;vertical-align:middle}',
    '.mn-pow[dir=rtl]{direction:rtl}',
    '.mn-pow[dir=ltr]{direction:ltr}',
    '.mn-pow-frac{align-items:flex-start}',
    '.mn-pow-frac>sup{top:-.10em}',
    '.mn-pow>sup{font-size:.62em;line-height:1;position:relative;top:-.72em;margin-inline:.03em}',
    '.mn-pow>sup .mn-frac{font-size:.92em;margin-block:.05em}',
    '.mn-sub{display:inline-flex;align-items:baseline;unicode-bidi:isolate;white-space:nowrap}',
    '.mn-sub[dir=rtl]{direction:rtl}.mn-sub[dir=ltr]{direction:ltr}',
    '.mn-sub>sub{font-size:.62em;line-height:1;position:relative;bottom:-.22em;margin-inline:.03em}',
    /* stacked fraction */
    '.mn-frac{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;vertical-align:middle;unicode-bidi:isolate;margin-inline:.14em;line-height:1.15}',
    '.mn-frac>.mn-top{border-bottom:.07em solid currentColor;padding:0 .16em .06em;display:block;text-align:center}',
    '.mn-frac>.mn-bot{padding:.06em .16em 0;display:block;text-align:center}',
    /* root: hook on the reading side, bar joined over the whole radicand */
    '.mn-root{display:inline-flex;align-items:stretch;unicode-bidi:isolate;white-space:nowrap;vertical-align:middle;margin-inline:.11em;position:relative}',
    '.mn-root[dir=rtl]{direction:rtl}.mn-root[dir=ltr]{direction:ltr}',
    '.mn-hook{position:relative;flex:none;width:.52em;min-height:1em;align-self:stretch}',
    '.mn-hook>svg{display:block;overflow:visible}',
    '.mn-hook>.mn-stem{position:absolute;inset:0;width:100%;height:100%}',
    '.mn-hook>svg path{fill:none;stroke:currentColor;stroke-width:.055em;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}',
    '.mn-root[dir=rtl] .mn-hook>svg{transform:scaleX(-1)}',
    '.mn-idx{position:absolute;top:-.02em;inset-inline-start:-.02em;font-size:.52em;line-height:1;font-weight:700}',
    '.mn-rad{display:block;border-top:.07em solid currentColor;padding:.13em 0 0 0;padding-inline-end:.08em;margin-inline-start:-.06em;line-height:1;align-self:stretch;white-space:nowrap}',,
    '.mn-rad .mn-pow>sup{top:-.46em!important}',
    '.mn-rad:has(sup){padding-inline-end:.24em}',
    /* signed fraction: the sign is drawn level with the fraction bar */
    '.mn-signfrac{position:relative;display:inline-flex;align-items:center;vertical-align:middle;margin-inline:.20em}',
    '.mn-signfrac>.mn-signbar{position:absolute;top:50%;margin-top:-.035em;width:.38em;height:.07em;background:currentColor}',
    '.mn-grp{display:inline-flex;align-items:center;unicode-bidi:isolate;white-space:nowrap}',
    '.mn-pct{display:inline-flex;align-items:center;unicode-bidi:isolate;white-space:nowrap}',
    '.mn-pct[dir=rtl]{direction:rtl}.mn-pct[dir=ltr]{direction:ltr}',
    '.mn-matrix{display:inline-grid;align-items:center;justify-items:center;gap:.1em .42em;padding:.08em .22em;border-inline:.075em solid currentColor;unicode-bidi:isolate;vertical-align:middle;margin-inline:.1em}',
    '.mn-matrix.mn-det{border-inline:0}',
    '.mn-matrix.mn-det::before,.mn-matrix.mn-det::after{content:"";position:absolute;inset-block:0;width:.16em;border-block:.075em solid currentColor}',
    '.mn-det-wrap{position:relative;display:inline-block;vertical-align:middle}',
    '.mn-det-wrap>.mn-matrix.mn-det::before{left:0}.mn-det-wrap>.mn-matrix.mn-det::after{right:0}',
    '.mn-abs{unicode-bidi:isolate;white-space:nowrap}',
    'html.force-mobile .mn-rad{border-top-width:.11em}'
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById('mn-style')) return;
    var s = document.createElement('style');
    s.id = 'mn-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }


  // A bracket pair stored in visual order (")" first, "(" last) must open from the
  // right in Arabic flow, so swap the two bracket characters back.
  function swapPair(nodes, dir) {
    if (dir !== 'rtl' || nodes.length < 2) return nodes;
    var a = nodes[0], b = nodes[nodes.length - 1];
    var txt = function (x) { return typeof x === 'string' ? x.trim() : (x && x.nodeType === 3 ? x.textContent.trim() : ''); };
    var ta = txt(a), tb = txt(b);
    if ((ta === ')' && tb === '(') || (ta === ']' && tb === '[')) {
      nodes[0] = ta === ')' ? '(' : '[';
      nodes[nodes.length - 1] = ta === ')' ? ')' : ']';
    }
    return nodes;
  }

  /* ---------- atoms ---------- */
  function power(base, exp, dir) {
    var sup = el('sup', null, exp);
    var cls = (base && base.nodeType === 1 && base.classList && base.classList.contains('mn-frac')) ? 'mn-pow mn-pow-frac' : 'mn-pow';
    return span(cls, { dir: dir }, base, sup);
  }
  function subbed(base, s, dir) {
    return span('mn-sub', { dir: dir }, base, el('sub', null, s));
  }
  function frac(top, bot, dir) {
    return span('mn-frac', { dir: dir }, span('mn-top', null, top), span('mn-bot', null, bot));
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function root(mark, inside, dir, index) {
    var hook = span('mn-hook', null);
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'mn-stem');
    svg.setAttribute('viewBox', '0 0 40 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(SVGNS, 'path');
    path.setAttribute('d', 'M40 0 L8 100 L1 44 L-4 36');
    svg.appendChild(path);
    hook.appendChild(svg);
    if (index != null && index !== '' && index !== '2') hook.appendChild(span('mn-idx', null, index));
    return span('mn-root', { dir: dir }, hook, span('mn-rad', null, inside));
  }
  function group(inside, dir) {
    return span('mn-grp', { dir: dir }, '(', inside, ')');
  }

  /* ---------- sequences ---------- */
  function seq(tokens, dir) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) out.push(tokens[i]);
    return build(out, dir);
  }

  // Build a node list from a token array, attaching sup/sub to the previous atom.
  function build(tokens, dir) {
    var nodes = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (typeof t === 'string' || typeof t === 'number') {
        var made = text(String(t), dir);
        for (var k = 0; k < made.length; k++) nodes.push(made[k]);
        continue;
      }
      if (!Array.isArray(t) || typeof t[0] !== 'string') continue;
      var tag = t[0];
      if (tag === 'sup' || tag === 'sub') {
        var exp = build(asTokenList(t[1]), dir);
        if (!nodes.length) { for (var e = 0; e < exp.length; e++) nodes.push(exp[e]); continue; }
        var base = nodes.pop();
        var baseDir = dir;
        if (base.nodeType === 1 && base.classList.contains('mn-eq') && base.getAttribute('dir')) baseDir = base.getAttribute('dir');
        nodes.push(tag === 'sup' ? power(base, exp, baseDir) : subbed(base, exp, baseDir));
        continue;
      }
      var node = atom(t, dir);
      if (node) nodes.push(node);
    }
    // Some banks store a bracket pair in visual order (")" first, "(" last).
    // In right-to-left flow the opening bracket must come first, so swap them back.
    if (dir === 'rtl' && nodes.length > 1) {
      var a0 = nodes[0], aN = nodes[nodes.length - 1];
      var t0 = a0 && a0.nodeType === 3 ? a0.textContent.trim() : '';
      var tN = aN && aN.nodeType === 3 ? aN.textContent.trim() : '';
      if ((t0 === ')' && tN === '(') || (t0 === ']' && tN === '[')) {
        nodes[0] = document.createTextNode(tN === '(' ? '(' : '[');
        nodes[nodes.length - 1] = document.createTextNode(t0);
      }
    }
    return nodes;
  }
  var TAGS = /^(ltr|rtlm|frac|sup|sub|rpow|rneg|rad|radicand|rsqrt|sqrtn|root|fraction|matrix|det|abs|number-power|frmath|srformula|simbr|top|bot|ratom|rpar|sqrtmark|tahmath|tahwide|stdmath|stdsigned|stdpct|stdgroup|mgv|log|lim|sin|cos|tan|cot|sec|csc)$/;
  function asSeq(v) {
    if (Array.isArray(v)) return v;
    return [v];
  }
  // A payload that is itself one token (["frac", ...]) must stay one token.
  function asTokenList(v) {
    if (Array.isArray(v) && typeof v[0] === 'string' && TAGS.test(v[0])) return [v];
    if (Array.isArray(v)) return v;
    return [v];
  }

  function atom(t, dir) {
    var tag = t[0], p = t[1], q = t[2];
    switch (tag) {
      case 'ltr': return span('mn-eq', { dir: 'ltr', 'class': 'mn-eq' }, build(asSeq(p), 'ltr'));
      case 'rtlm': return span('mn-eq', { dir: 'rtl' }, build(asSeq(p), 'rtl'));
      case 'frmath': return span('mn-eq', { dir: 'ltr' }, build(asSeq(p), 'ltr'));
      case 'srformula': return span('mn-eq', { dir: 'ltr' }, build(asSeq(p), 'ltr'));
      case 'frac': {
        var top = null, bot = null;
        var parts = asSeq(p);
        for (var i = 0; i < parts.length; i++) {
          var pt = parts[i];
          if (Array.isArray(pt) && pt[0] === 'top') top = pt[1];
          else if (Array.isArray(pt) && pt[0] === 'bot') bot = pt[1];
        }
        return frac(build(asTokenList(top), dir), build(asTokenList(bot), dir), dir);
      }
      case 'top': return frac(build(asSeq(p), dir), [], dir);
      case 'bot': return frac([], build(asSeq(p), dir), dir);
      case 'fraction': return frac(build(asTokenList(p), 'ltr'), build(asTokenList(q), 'ltr'), 'ltr');
      case 'rneg': {
        var parts2 = asTokenList(p);
        var sign = parts2[0], body = parts2.slice(1);
        var bodyNodes = build(body, dir);
        // A numeric body must be isolated, or the RTL flow reorders a decimal separator.
        if (bodyNodes.length === 1 && bodyNodes[0].nodeType === 3 && /[0-9\u0660-\u0669]/.test(bodyNodes[0].textContent)) {
          bodyNodes = [num(bodyNodes[0].textContent)];
        }
        // A signed fraction: draw the sign level with the fraction bar instead of
        // letting font metrics decide where the glyph lands.
        if (bodyNodes.length === 1 && bodyNodes[0].nodeType === 1 && bodyNodes[0].classList && bodyNodes[0].classList.contains('mn-frac')) {
          var signWrap = span('mn-eq mn-signfrac', { dir: dir }, bodyNodes[0], span('mn-signbar', null));
          var bar = signWrap.lastChild;
          if (dir === 'rtl') { bar.style.left = '100%'; bar.style.marginLeft = '.12em'; signWrap.style.marginInlineStart = '.58em'; }
          else { bar.style.right = '100%'; bar.style.marginRight = '.12em'; signWrap.style.marginInlineEnd = '.58em'; }
          signWrap.style.marginInlineEnd = dir === 'rtl' ? '.20em' : signWrap.style.marginInlineEnd || '.20em';
          return signWrap;
        }
        // Arabic flow: the sign sits on the value's right, so it comes first.
        return span('mn-eq', { dir: dir }, String(sign), bodyNodes);
      }
      case 'rpow': {
        var pp = asTokenList(p);
        var baseTok = pp[0], expTok = pp[1];
        var exp = Array.isArray(expTok) && expTok[0] === 'sup' ? asTokenList(expTok[1]) : asTokenList(expTok);
        var baseNodes = build(asTokenList(baseTok), dir);
        return power(baseNodes.length === 1 ? baseNodes[0] : span('mn-eq', { dir: dir }, baseNodes), build(exp, dir), dir);
      }
      case 'rad': {
        var mark = '\u221A', payload = p;
        if (Array.isArray(payload) && typeof payload[0] === 'string' && /[\u221A\u221B\u221C]/.test(payload[0])) {
          mark = payload[0]; payload = payload[1];
        }
        var inside;
        if (Array.isArray(payload) && payload[0] === 'radicand') inside = asTokenList(payload[1]);
        else if (Array.isArray(payload)) inside = payload;
        else inside = [payload];
        var idx = mark === '\u221B' ? '3' : mark === '\u221C' ? '4' : null;
        return root(mark, build(inside, dir), dir, idx);
      }
      case 'radicand': return span('mn-eq', { dir: dir }, build(asTokenList(p), dir));
      case 'rsqrt': {
        var inner = asSeq(p);
        var idx = null;
        if (Array.isArray(inner[0]) && inner[0][0] === 'sqrtn') { inner = asTokenList(inner[0][1]); }
        return root('\u221A', build(inner, dir), dir, idx);
      }
      case 'sqrtn': return span('mn-eq', { dir: dir }, build(asTokenList(p), dir));
      case 'root': {
        var index = q != null ? String(q) : '';
        return root('\u221A', build(asTokenList(p), dir), dir, index);
      }
      case 'abs': return span('mn-abs', { dir: dir }, '|', build(asTokenList(p), dir), '|');
      case 'number-power': {
        var base3 = build(asTokenList(p), dir);
        var ex = asTokenList(q);
        return power(base3.length === 1 ? base3[0] : span('mn-eq', { dir: dir }, base3), build(asSeq(ex), dir), dir);
      }
      case 'matrix':
      case 'det': {
        var rows = Array.isArray(p) ? p : [];
        var grid = span('mn-matrix' + (tag === 'det' ? ' mn-det' : ''), { dir: 'ltr', style: 'grid-template-columns:repeat(' + Math.max(1, (rows[0] || []).length) + ',auto)' });
        for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) grid.appendChild(span(null, null, build(asSeq(rows[r][c]), 'ltr')));
        return tag === 'det' ? span('mn-det-wrap', null, grid) : grid;
      }
      case 'simbr': return el('br');
      default: {
        // wrapper token (ratom, rpar, tahmath, ...): render its payload, never its name
        var kids = [];
        for (var j = 1; j < t.length; j++) kids = kids.concat(asTokenList(t[j]));
        var built = build(kids, dir);
        return span('mn-eq', { dir: dir }, swapPair(built, dir));
      }
    }
  }

  /* ---------- plain text ---------- */
  function supToPlain(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var k = RAISED.indexOf(s[i]);
      out += k < 0 ? s[i] : RAISED_PLAIN[k];
    }
    return out;
  }

  // Decide the flow direction of a formula run inside Arabic prose.
  function runDir(s) {
    if (AR.test(s) || AR_LETTER.test(s)) return 'rtl';
    return 'ltr';
  }

  // Parse one formula run into atoms.
  function parseMath(s, dir) {
    var nodes = [];
    var i = 0;
    function prev() { return nodes.length ? nodes[nodes.length - 1] : null; }
    function setPrev(n) { nodes[nodes.length - 1] = n; }

    while (i < s.length) {
      var ch = s[i];

      // <sup>..</sup> / <sub>..</sub> markup
      if (s.startsWith('<sup>', i)) {
        var e1 = s.indexOf('</sup>', i);
        if (e1 > 0) {
          var inner = s.slice(i + 5, e1);
          var b1 = prev();
          if (b1) setPrev(power(b1, parseMath(inner, dir), dir));
          else nodes.push(parseMath(inner, dir));
          i = e1 + 6; continue;
        }
      }
      if (s.startsWith('<sub>', i)) {
        var e2 = s.indexOf('</sub>', i);
        if (e2 > 0) {
          var inner2 = s.slice(i + 5, e2);
          var b2 = prev();
          if (b2) setPrev(subbed(b2, parseMath(inner2, dir), dir));
          i = e2 + 6; continue;
        }
      }

      // root
      if (ch === '\u221A' || ch === '\u221B' || ch === '\u221C') {
        var r = readRoot(s, i, dir);
        if (r) { nodes.push(r.node); i = r.end; continue; }
      }

      // number (with optional leading sign in Latin flow)
      var sign = '';
      if ((ch === '\u2212' || ch === '-') && dir === 'ltr' && new RegExp('^' + NUM, 'u').test(s.slice(i + 1))) {
        sign = '\u2212'; i++;
        var m0 = s.slice(i).match(numRe);
        nodes.push(num(sign + m0[0])); i += m0[0].length; continue;
      }
      var m = s.slice(i).match(numRe);
      if (m) {
        var value = m[0];
        // an Arabic negative: "−٥" written before the digits is shown on their right
        var back = '';
        if ((ch === '\u2212' || ch === '-')) back = '\u2212';
        nodes.push(num((dir === 'rtl' && back ? value + back : value)));
        i += value.length;
        continue;
      }

      // unicode superscript run -> exponent on the previous atom
      if (RAISED.indexOf(ch) >= 0) {
        var j = i;
        while (j < s.length && RAISED.indexOf(s[j]) >= 0) j++;
        var expTxt = supToPlain(s.slice(i, j));
        var b3 = prev();
        // the exponent is written in the same numerals as the base: an Arabic-Indic
        // base takes an Arabic-Indic exponent, a Latin base keeps Latin digits
        // prev() is a plain string for a letter run, an element otherwise
        var baseTxt = b3 == null ? '' : (typeof b3 === 'string' ? b3 : (b3.textContent || ''));
        var arabicBase = /[\u0621-\u064A\u0660-\u0669]/.test(baseTxt) && !/[A-Za-z0-9]/.test(baseTxt);
        if (arabicBase) {
          expTxt = expTxt.replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); });
        }
        if (b3) setPrev(power(b3, num(expTxt), dir));
        i = j; continue;
      }

      // percent: Arabic writes it after the number, i.e. on its left in RTL flow
      if (ch === '%' || ch === '\u066A') {
        var b4 = prev();
        if (b4) setPrev(span('mn-pct', { dir: dir }, b4, span(null, null, '\u066A')));
        else nodes.push('\u066A');
        i++; continue;
      }

      // bracket group: keep the pair together so it mirrors as one unit
      if (ch === '(' || ch === '[') {
        var close = matchBracket(s, i);
        if (close > 0) {
          var innerG = s.slice(i + 1, close);
          nodes.push(group(parseMath(innerG, dir), dir));
          i = close + 1; continue;
        }
      }

      // ^ exponent: base^exp, base^(exp), base^x
      if (ch === '^') {
        var b7 = prev();
        if (b7) {
          var ex = null, adv = 1;
          if (s[i + 1] === '(' || s[i + 1] === '[') {
            var cl7 = matchBracket(s, i + 1);
            if (cl7 > 0) { ex = s.slice(i + 2, cl7); adv = cl7 - i + 1; }
          } else {
            var me7 = s.slice(i + 1).match(numRe);
            if (me7) { ex = me7[0]; adv = 1 + me7[0].length; }
            else {
              var mm7 = s.slice(i + 1).match(/^[A-Za-z\u0621-\u064A]/u);
              if (mm7) { ex = mm7[0]; adv = 1 + mm7[0].length; }
            }
          }
          if (ex != null) { setPrev(power(b7, parseMath(ex, dir), dir)); i += adv; continue; }
        }
      }

      // binary operators: isolate each one so RTL flow cannot swallow it as a sign
      if ('+\u2212-\u00D7\u00F7=\u003C\u003E\u2264\u2265\u2260\u2248'.indexOf(ch) >= 0) {
        nodes.push(span('mn-eq mn-op', { dir: 'ltr' }, ch === '-' ? '\u2212' : ch));
        i++; continue;
      }

      // a/b fraction
      if (ch === '/' || ch === '\u2044' || ch === '\u2215') {
        var b5 = prev();
        var right = s.slice(i + 1).match(numRe);
        if (b5 && right) {
          setPrev(frac([b5], [num(right[0])], dir));
          i += 1 + right[0].length; continue;
        }
        var ml5 = s.slice(i + 1).match(/^[A-Za-z\u0621-\u064A](?![A-Za-z\u0621-\u064A])/u);
        if (b5 && ml5) {
          setPrev(frac([b5], [ml5[0]], dir));
          i += 1 + ml5[0].length; continue;
        }
        // a root as the denominator: 1/√3 stacks instead of printing a bare slash
        if (b5 && /[\u221A\u221B\u221C]/.test(s[i + 1] || '')) {
          var rr5 = readRoot(s, i + 1, dir);
          if (rr5 && rr5.node) { setPrev(frac([b5], [rr5.node], dir)); i = rr5.end; continue; }
        }
      }

      // Arabic word fraction: "٤ على ٧"
      if (s.startsWith(' على ', i)) {
        var b6 = prev();
        var r6 = s.slice(i + 5).match(numRe);
        if (b6 && r6) { setPrev(frac([b6], [num(r6[0])], dir)); i += 5 + r6[0].length; continue; }
      }

      // anything else: plain character run
      var j2 = i + 1;
      while (j2 < s.length && !/[\u221A\u221B\u221C0-9\u0660-\u0669\u06F0-\u06F9(<\[%\u066A\/\u2044\u2215+\u2212\-\u00D7\u00F7=\u003C\u003E\u2264\u2265\u2260\u2248^]/.test(s[j2]) && RAISED.indexOf(s[j2]) < 0) j2++;
      nodes.push(s.slice(i, j2));
      i = j2;
    }
    return nodes;
  }

  function matchBracket(s, start) {
    var open = s[start], close = open === '(' ? ')' : ']';
    var depth = 0;
    for (var i = start; i < s.length; i++) {
      if (s[i] === open) depth++;
      else if (s[i] === close) { depth--; if (!depth) return i; }
    }
    return -1;
  }

  function readRoot(s, start, dir) {
    var mark = s[start];
    var index = mark === '\u221B' ? '3' : mark === '\u221C' ? '4' : null;
    var i = start + 1;
    if (i >= s.length) return null;
    var inside = null, end = i;
    if (s[i] === '(' || s[i] === '[') {
      var close = matchBracket(s, i);
      if (close > 0) { inside = s.slice(i + 1, close); end = close + 1; }
    }
    if (inside == null) {
      var m = s.slice(i).match(numRe);
      if (m) { inside = m[0]; end = i + m[0].length; }
      else {
        var ml = s.slice(i).match(/^[A-Za-z\u0621-\u064A](?![A-Za-z\u0621-\u064A])/u);
        if (ml) { inside = ml[0]; end = i + ml[0].length; }
      }
    }
    if (inside == null) return null;
    return { node: root(mark, parseMath(inside, dir), dir, index), end: end };
  }

  // A plain string may mix Arabic prose with formula runs. It returns atoms, so a
  // following <sup>/<sub> token can attach to the last atom (the base itself).
  var MATH_CH = /[0-9\u0660-\u0669\u06F0-\u06F9\u221A\u221B\u221C\u00D7\u00F7+\u2212=<>%\u066A\u066B\u066C\/\u2044\u2215^(),.[\]A-Za-z|]/;
  var BINOP_GLUE = / ([\u002B\u2212\u00D7\u00F7=<>\u2264\u2265\u2260\u2248-]) /gu;
  function text(s, dir) {
    s = String(s == null ? '' : s);
    // A spaced binary operator holds its equation together. With a plain space on
    // each side a line break falls between the operator and its operand, so the
    // "=" or "+" lands at the start of the next line beside the previous
    // equation's comma. A no-break space on both sides keeps the equation whole.
    s = s.replace(BINOP_GLUE, '\u00A0$1\u00A0');
    if (!/[0-9\u0660-\u0669\u06F0-\u06F9\u221A\u221B\u221C<\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u207A\u207B]/.test(s)) return [s];
    // A string with no Arabic letters is one formula: Latin letters mean LTR flow.
    if (!AR_LETTER.test(s)) {
      var bare = s.replace(/<\/?(?:sup|sub)>/g, '');
      var d0 = /[A-Za-z]/.test(bare) ? 'ltr' : dir;
      var atoms0 = parseMath(s, d0);
      return d0 === 'ltr' ? [span('mn-eq', { dir: 'ltr' }, atoms0)] : atoms0;
    }
    var out = [];
    var i = 0;
    while (i < s.length) {
      var ch = s[i];
      var mathish = MATH_CH.test(ch) || RAISED.indexOf(ch) >= 0 || s.startsWith('<sup>', i);
      // a letter that is the base of a power or a fraction starts the formula:
      // "س^٣" and "س/٢" are one run, not a word followed by a stray caret
      if (!mathish && /[\u0621-\u064A]/.test(ch) && /[\^\/\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u207A\u207B]/.test(s[i + 1] || '')) mathish = true;
      if (ch === '(' || ch === '[') {
        // a bracket group counts as math only when a formula starts inside it
        mathish = /[0-9\u0660-\u0669\u221A\u221B\u221C\u2212+-]/.test(s[i + 1] || '');
        // ...or when the group is Arabic words and an exponent follows the closing
        // bracket: (نصف القطر)² and (س)²⁰١٦ are bases. Prose parentheses never have
        // an exponent after them, so they stay prose.
        if (!mathish) {
          var cb0 = matchBracket(s, i);
          var inner0 = cb0 > 0 ? s.slice(i + 1, cb0) : '';
          if (cb0 > 0 && /[\u0621-\u064A]/.test(inner0) && !/[A-Za-z0-9]/.test(inner0) &&
              /^\s*(?:\^|[\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u207A\u207B]|<sup>)/u.test(s.slice(cb0 + 1))) mathish = true;
        }
      }
      if (!mathish) {
        var j0 = i + 1;
        while (j0 < s.length) {
          var c0 = s[j0];
          if (MATH_CH.test(c0) || RAISED.indexOf(c0) >= 0 || s.startsWith('<sup>', j0)) break;
          // a letter that starts a power or a fraction belongs to the formula
          if (/[\u0621-\u064A]/.test(c0) && /[\^\/\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u207A\u207B]/.test(s[j0 + 1] || '')) break;
          j0++;
        }
        out.push(s.slice(i, j0));
        i = j0; continue;
      }
      var j = i, depth = 0, run = '';
      while (j < s.length) {
        var c = s[j];
        if (c === '(' || c === '[') depth++;
        if (c === ')' || c === ']') depth = Math.max(0, depth - 1);
        var ok = MATH_CH.test(c) || RAISED.indexOf(c) >= 0 || (depth > 0 && (c === ' ' || c === '\u00A0')) || (depth > 0 && /[\u0621-\u064A]/.test(c));
        // the first character of a run may be the Arabic letter base of "س^٣" or "س/٢"
        if (!ok && run === '' && /[\u0621-\u064A]/.test(c) && /[\^\/\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u207A\u207B]/.test(s[j + 1] || '')) ok = true;
        // a letter directly after / or ^ belongs to the formula (denominator, exponent)
        if (!ok && /[\/^]\s*$/.test(run) && /[\u0621-\u064A]/.test(c)) ok = true;
        // a space inside a non-Arabic formula run does not end the run
        if (!ok && (c === ' ' || c === '\u00A0') && !/[\u0621-\u064A]/.test(run)) {
          var k9 = j;
          while (k9 < s.length && s[k9] === ' ') k9++;
          if (k9 < s.length && (MATH_CH.test(s[k9]) || RAISED.indexOf(s[k9]) >= 0)) ok = true;
        }
        if (s.startsWith('<sup>', j)) { var se = s.indexOf('</sup>', j); if (se < 0) break; run += s.slice(j, se + 6); j = se + 6; continue; }
        if (!ok) break;
        run += c; j++;
      }
      if (!run) { out.push(s[i]); i++; continue; }
      var d = runDir(run);
      var atoms = parseMath(run, d === 'ltr' ? 'ltr' : dir);
      if (d === 'ltr') {
        var only = atoms.length === 1 && atoms[0] && atoms[0].nodeType === 1 && atoms[0].classList && atoms[0].classList.contains('mn-eq');
        if (only) out.push(atoms[0]); else out.push(span('mn-eq', { dir: 'ltr' }, atoms));
      }
      else for (var k = 0; k < atoms.length; k++) out.push(atoms[k]);
      i = j;
    }
    return out;
  }

  function toNodes(list) {
    var out = [];
    (function walk(v) {
      if (v == null || v === '') return;
      if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) walk(v[i]); return; }
      out.push(typeof v === 'string' || typeof v === 'number' ? document.createTextNode(String(v)) : v);
    })(list);
    return out;
  }

  function render(value, opts) {
    ensureStyle();
    if (value == null) return [];
    if (typeof value === 'string' || typeof value === 'number') {
      return toNodes(text(String(value), (opts && opts.dir) || 'rtl'));
    }
    if (Array.isArray(value)) return toNodes(build(value, (opts && opts.dir) || 'rtl'));
    return [];
  }

  window.MN = { version: 'mn-15', render: render, text: text, parseMath: parseMath, root: root, power: power, frac: frac };
})();

/* ---------- hook: make the site's math renderers use this one ---------- */
(function () {
  function apply() {
    if (!window.MN) return;
    var names = ['rich', 'egyptMath', 'sim1Math', 'saSchoolMath', 'saSchoolPlain', 'pilotRich',
                 'qudReadable', 'quantBlendMath', 'sa11FinalText', 'central8Math', 'decemberQuantMath'];
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      try {
        if (typeof window[n] === 'function' || window[n] === undefined) {
          window[n] = function (v) { return window.MN.render(v); };
        }
      } catch (e) {}
    }
    try { window.__MN_HOOKED = names.filter(function (n) { return typeof window[n] === 'function'; }).length; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.addEventListener('load', apply);
})();

