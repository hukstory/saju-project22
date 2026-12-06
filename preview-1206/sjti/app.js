/* ==========================================================================
   SJTI · 사주22 성격유형 — app.js
   만세력 엔진(korean-saju 0.3.0 이식)으로 사주를 계산하고,
   22간지 원형 중 가장 또렷한 하나를 골라 성격 리포트로 보여 준다.
   ========================================================================== */
(function () {
  'use strict';

  const JW = window.JW;
  const E = window.SajuEngine;
  const T = window.SJTI_TYPES || [];
  const byId = {};
  T.forEach(function (t) { byId[t.id] = t; });

  const ELNAME = ['목', '화', '토', '금', '수'];
  const ELCH = ['木', '火', '土', '金', '水'];
  const LINK = 'https://news.22jutimes.com/preview-1206/sjti/';

  let CURRENT = 0; // 지금 결과로 나온 유형 id

  /* ─────────────────────────── 유틸 ─────────────────────────── */

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return JW.esc(s); }
  function yangOf(t) {
    const idx = t.kind === 'stem' ? t.id - 1 : t.id - 11;
    return idx % 2 === 0 ? '陽' : '陰';
  }
  function typeName(t) { return t.ch + '(' + t.ko + ')'; }
  function typeMeta(t) {
    return (t.kind === 'stem' ? '천간' : '지지') + ' · ' + yangOf(t) + ELCH[t.el] + ' · ' + t.name + (t.animal ? ' · ' + t.animal + '띠' : '');
  }
  function mine(t) { return t.id === CURRENT; }

  /* ─────────────────── 4축 코드 계산 (모든 유형 판정의 기초) ─────────────────── */

  function computeCode(chart) {
    const oh = chart.ohCounts, sip = chart.sipCounts;
    const W = oh[0] + oh[1];          // 목 + 화 : 따뜻한 기운
    const B = oh[2];                  // 토 : 중심·균형
    const C = oh[3] + oh[4];          // 금 + 수 : 차분한 기운
    const Ev = sip[2] + sip[3] + sip[4] + sip[5];   // 식상 + 재성 : 발산
    const Iv = sip[0] + sip[1] + sip[8] + sip[9];   // 비겁 + 인성 : 응축
    const Rv = sip[5] + sip[7];       // 정재 + 정관 : 현실
    const Nv = sip[8] + sip[3];       // 편인 + 상관 : 직관
    const Fv = sip[6] + sip[1];       // 편관 + 겁재 : 돌파
    const Sv = sip[9] + sip[2];       // 정인 + 식신 : 안정

    let temp;
    if (B >= W && B >= C) temp = "B";
    else temp = W >= C ? 'W' : 'C';
    const energy = Ev > Iv ? 'E' : (Iv > Ev ? 'I' : 'E');
    const judge = Rv >= Nv ? 'R' : 'N';
    const act = Fv > Sv ? 'F' : 'S';

    const str = temp + energy + judge + act;
    return {
      str: str, temp: temp, energy: energy, judge: judge, act: act,
      W: W, B: B, C: C, Ev: Ev, Iv: Iv, Rv: Rv, Nv: Nv, Fv: Fv, Sv: Sv
    };
  }

  const BY_CODE = {};
  T.forEach(function (t) { BY_CODE[t.code] = t; });

  /* ─────────────────── 22유형 분류 (결정적) ─────────────────── */

  function pickType(chart) {
    const code = computeCode(chart);
    const level = (chart.eokbu && chart.eokbu.level) || '중화';
    let t = BY_CODE[code.str];
    let fallback = false;

    // 24조합 중 22가 유형. 남은 두 조합은 온도(B) 중립이 가장 강할 때만 나오므로,
    // 실제 W/C 중 우세한 쪽으로 한 글자만 정리한다.
    if (!t) {
      const alt = code.str.split('');
      alt[0] = code.W >= code.C ? 'W' : 'C';
      t = BY_CODE[alt.join('')] || BY_CODE.WENS;
      fallback = true;
    }

    // 2순위 : 한 축만 다른 코드 중, 그 축의 차이가 가장 작은 유형
    const margins = {
      0: Math.abs(code.W - code.C) + (code.temp === 'B' ? 0.5 : 0),
      1: Math.abs(code.Ev - code.Iv),
      2: Math.abs(code.Rv - code.Nv),
      3: Math.abs(code.Fv - code.Sv)
    };
    const order = [0, 1, 2, 3].sort(function (a, b) { return margins[a] - margins[b] || a - b; });
    const alt1 = { 0: ['W', 'B', 'C'], 1: ['E', 'I'], 2: ['R', 'N'], 3: ['F', 'S'] };
    let second = null;
    order.forEach(function (ax) {
      if (second) return;
      const opts = alt1[ax];
      opts.forEach(function (L) {
        if (second) return;
        if (L === code.str[ax]) return;
        const s = code.str.split(''); s[ax] = L;
        const x = BY_CODE[s.join('')];
        if (x && x.id !== t.id) second = x;
      });
    });
    if (!second) second = BY_CODE.CINS;

    return { best: { t: t }, second: { t: second }, code: code, level: level, fallback: fallback };
  }

  /* ─────────────────────── 4축 선호 강도 ─────────────────────── */

  function buildAxes(chart, type) {
    const c = computeCode(chart);
    const code = type.code.split('');
    const pct = function (a, b) { const t = Math.max(1, a + b); return Math.round(a / t * 100); };
    const out = [];

    /* 1. 마음의 온도 — W 공감 / B 균형 / C 논리 */
    const tot = Math.max(1, c.W + c.B + c.C);
    if (code[0] === 'B') {
      out.push({
        key: 'temp', title: '마음의 온도', eq: 'W·B·C',
        three: [
          { v: Math.round(c.W / tot * 100), cls: 'seg-a', label: '공감 W' },
          { v: Math.round(c.B / tot * 100), cls: 'seg-m', label: '균형 B', pick: true },
          { v: Math.round(c.C / tot * 100), cls: 'seg-b', label: '논리 C' }
        ],
        note: '토(土)의 중심이 가장 큰 균형형 — 한쪽으로 치우치지 않고 상황에 맞춰 온도를 바꿉니다.'
      });
    } else {
      const isW = code[0] === 'W';
      const p = pct(isW ? c.W : c.C, isW ? c.C : c.W);
      out.push({
        key: 'temp', title: '마음의 온도',
        left: { label: '공감형', letter: 'W', pct: isW ? p : 100 - p, pick: isW },
        right: { label: '논리형', letter: 'C', pct: isW ? 100 - p : p, pick: !isW },
        note: isW ? '사람의 기분이 먼저 보이고, 결정에도 마음이 들어갑니다.' : '감정보다 근거를 먼저 봅니다. 차갑다기보다 정확한 쪽입니다.'
      });
    }

    /* 2. 에너지 방향 — E 발산 / I 응축 */
    const p2 = pct(code[1] === 'E' ? c.Ev : c.Iv, code[1] === 'E' ? c.Iv : c.Ev);
    out.push({
      key: 'energy', title: '에너지 방향',
      left: { label: '발산형', letter: 'E', pct: code[1] === 'E' ? p2 : 100 - p2, pick: code[1] === 'E' },
      right: { label: '응축형', letter: 'I', pct: code[1] === 'I' ? p2 : 100 - p2, pick: code[1] === 'I' },
      note: code[1] === 'E' ? '표현하고 벌리고 움직이며 에너지가 채워집니다.' : '혼자 정리하고 안으로 모을 때 에너지가 채워집니다.'
    });

    /* 3. 판단 방식 — R 현실 / N 직관 */
    const p3 = pct(code[2] === 'R' ? c.Rv : c.Nv, code[2] === 'R' ? c.Nv : c.Rv);
    out.push({
      key: 'judge', title: '판단 방식',
      left: { label: '현실형', letter: 'R', pct: code[2] === 'R' ? p3 : 100 - p3, pick: code[2] === 'R' },
      right: { label: '직관형', letter: 'N', pct: code[2] === 'N' ? p3 : 100 - p3, pick: code[2] === 'N' },
      note: code[2] === 'R' ? '숫자·사실·규칙으로 확인하고 움직입니다.' : '느낌과 아이디어가 먼저 오고, 근거는 나중에 붙습니다.'
    });

    /* 4. 행동 태도 — F 돌파 / S 안정 */
    const p4 = pct(code[3] === 'F' ? c.Fv : c.Sv, code[3] === 'F' ? c.Sv : c.Fv);
    out.push({
      key: 'act', title: '행동 태도',
      left: { label: '돌파형', letter: 'F', pct: code[3] === 'F' ? p4 : 100 - p4, pick: code[3] === 'F' },
      right: { label: '안정형', letter: 'S', pct: code[3] === 'S' ? p4 : 100 - p4, pick: code[3] === 'S' },
      note: code[3] === 'F' ? '부딪혀서 뚫어야 직성이 풀립니다.' : '지키면서 쌓아 올라가야 오래 갑니다.'
    });

    return out;
  }

  function axesHTML(axes) {
    return '<div class="axes">' + axes.map(function (a) {
      if (a.three) {
        const segs = a.three.map(function (x) {
          return '<i class="' + x.cls + '" style="width:' + Math.max(x.v, 3) + '%"></i>';
        }).join('');
        const ends = a.three.map(function (x) {
          return '<span class="' + (x.pick ? 'is-pick' : '') + '">' + x.label + ' <b>' + x.v + '%</b></span>';
        }).join('');
        return '<div class="axis"><div class="axis-h"><b>' + a.title + '</b><em>' + a.eq + '</em></div>' +
          '<div class="axis-bar">' + segs + '</div><div class="axis-ends">' + ends + '</div>' +
          '<p class="axis-note">' + a.note + '</p></div>';
      }
      const l = a.left, r = a.right;
      const segs = '<i class="seg-a" style="width:' + l.pct + '%"></i><i class="seg-b" style="width:' + r.pct + '%"></i>';
      return '<div class="axis"><div class="axis-h"><b>' + a.title + '</b><em>' + l.letter + ' · ' + r.letter + '</em></div>' +
        '<div class="axis-bar">' + segs + '</div>' +
        '<div class="axis-ends"><span class="' + (l.pick ? 'is-pick' : '') + '">' + l.label + ' <b>' + l.pct + '%</b></span>' +
        '<span class="' + (r.pick ? 'is-pick' : '') + '">' + r.label + ' <b>' + r.pct + '%</b></span></div>' +
        '<p class="axis-note">' + ((l.pick ? l.pct : r.pct) <= 55 ? '양쪽이 거의 같아 두 성향을 다 씁니다. ' : '') + a.note + '</p></div>';
    }).join('') + '</div>';
  }

  /* ─────────────────────── HTML 조각 ─────────────────────── */

  function typeHeroHTML(t) {
    return '<div class="type-hero el-' + t.el + '">' +
      '<div class="th-top"><span class="th-no">SJTI ' + pad2(t.id) + '</span><span class="th-code">' + t.code + '</span></div>' +
      '<div class="th-arch"><b>' + t.ch + '</b><span>' + t.ko + (t.animal ? '(' + t.animal + ')' : '') + '</span><em>' + typeMeta(t) + '</em></div>' +
      '<h3 class="th-nick">' + esc(t.nick) + '</h3>' +
      '<p class="th-tag">“' + esc(t.tag) + '”</p>' +
      '<div class="th-kw">' + t.kw.map(function (k) { return '<span>#' + esc(k) + '</span>'; }).join('') + '</div>' +
      '</div>';
  }

  function typeBodyHTML(t) {
    let h = '';

    h += JW.chapter('01', '성격 핵심 3줄', '이 유형의 뼈대', '<ul class="sum3">' +
      t.sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>');

    h += JW.chapter('02', '강점과 주의할 점', '무기로 쓰면 강점, 방치하면 약점',
      '<div class="grid2">' +
      JW.card('이게 무기예요', '<ul class="duo-list">' + t.strong.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>', '✦') +
      JW.card('이건 조심', '<ul class="duo-list warn">' + t.caution.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>', '△') +
      '</div>' +
      '<div class="callout" style="margin-top:12px"><span class="co-h">빛나는 순간 / 무너지는 순간</span>' +
      '빛날 때 — ' + esc(t.peak) + '<br>흔들릴 때 — ' + esc(t.collapse) + '</div>');

    h += JW.chapter('03', '연애와 일', '같은 성격도 관계에서 다르게 작동합니다',
      '<div class="grid2">' +
      JW.card('연애 스타일', '<p>' + esc(t.love) + '</p>', '♥') +
      JW.card('일 스타일', '<p>' + esc(t.work) + '</p>' +
        '<p class="small" style="margin-top:9px">어울리는 자리 — ' + t.jobs.map(esc).join(' · ') + '</p>', '◆') +
      '</div>');

    h += JW.chapter('04', '궁합', '잘 맞는 유형과 부딪히는 유형',
      '<div class="fit-row">' +
      t.good.map(function (id) {
        const x = byId[id];
        return '<button type="button" class="fit-card" data-type="' + x.id + '">' +
          '<span class="fit-k"><b>환상의 짝꿍</b><span class="fit-code">' + x.code + ' · ' + pad2(x.id) + '</span></span>' +
          '<span class="fit-nick">' + esc(x.nick) + '</span>' +
          '<span class="fit-why">' + esc(fitWhy(t, x, true)) + '</span></button>';
      }).join('') +
      t.bad.map(function (id) {
        const x = byId[id];
        return '<button type="button" class="fit-card bad" data-type="' + x.id + '">' +
          '<span class="fit-k"><b>환장의 짝꿍</b><span class="fit-code">' + x.code + ' · ' + pad2(x.id) + '</span></span>' +
          '<span class="fit-nick">' + esc(x.nick) + '</span>' +
          '<span class="fit-why">' + esc(fitWhy(t, x, false)) + '</span></button>';
      }).join('') +
      '</div>' +
      '<p class="small" style="margin-top:11px;color:var(--muted-2)">카드를 누르면 그 유형의 설명으로 바로 이동합니다. 궁합은 오행의 상생·상극과 성향의 보완 관계로 본 것입니다.</p>');

    h += '<div class="callout info" style="margin-top:18px"><span class="co-h">이 유형의 개운 처방</span>' +
      esc(t.cure) + ' — 몸이 기억하는 환경을 바꾸면 성격의 장점이 더 또렷해집니다.</div>';

    return h;
  }

  function fitWhy(a, b, good) {
    if (good) {
      const pair = a.el + b.el;
      if ((a.el === 0 && b.el === 1) || (a.el === 1 && b.el === 0)) return '목생화 — 서로의 불을 지피는 사이. 같이 있으면 일이 커집니다.';
      if ((a.el === 1 && b.el === 2) || (a.el === 2 && b.el === 1)) return '화생토 — 열정을 현실로 바꿔 주는 조합. 말이 통합니다.';
      if ((a.el === 2 && b.el === 3) || (a.el === 3 && b.el === 2)) return '토생금 — 든든함 위에 결단이 얹히는 조합. 서로를 정리해 줍니다.';
      if ((a.el === 3 && b.el === 4) || (a.el === 4 && b.el === 3)) return '금생수 — 막힌 흐름을 뚫고 지혜를 채우는 사이.';
      if ((a.el === 4 && b.el === 0) || (a.el === 0 && b.el === 4)) return '수생목 — 상대의 가능성에 물을 주는 사이. 함께 크는 조합.';
      if (a.el === b.el) return '같은 기운이지만 역할이 달라, 말없이도 통하는 사이.';
      return '기운이 맞물려 서로의 빈 곳을 채워 주는 조합입니다.';
    }
    if ((a.el === 3 && b.el === 0) || (a.el === 0 && b.el === 3)) return '금극목 — 상대의 밀어붙임이 내 성장을 자꾸 자릅니다.';
    if ((a.el === 0 && b.el === 2) || (a.el === 2 && b.el === 0)) return '목극토 — 내 중심을 흔드는 속도에 자꾸 지칩니다.';
    if ((a.el === 2 && b.el === 4) || (a.el === 4 && b.el === 2)) return '토극수 — 상대의 즉흥에 내 리듬이 무너집니다.';
    if ((a.el === 4 && b.el === 1) || (a.el === 1 && b.el === 4)) return '수극화 — 상대의 텐션에 내 열기가 꺼집니다.';
    if ((a.el === 1 && b.el === 3) || (a.el === 3 && b.el === 1)) return '화극금 — 상대의 날카로움에 내 열정이 상처를 입습니다.';
    return '같은 자리를 두고 자존심이 부딪히는 조합. 거리를 두면 오히려 편합니다.';
  }

  /* ─────────────────────── 공유 ─────────────────────── */

  function shareText(t, name) {
    return '[나의 SJTI는 「' + t.nick + '」 · ' + t.code + ' ' + pad2(t.id) + ']' + (name ? ' — ' + name : '') + '\n' +
      '“' + t.tag + '”\n' +
      '· ' + t.sum[0] + '\n' +
      '· ' + t.sum[1] + '\n' +
      '너는 뭐야? 22가지 사주 성격유형 → ' + LINK;
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text, btn, doneLabel) {
    const done = function () {
      if (btn) {
        btn.classList.add('done');
        const old = btn.textContent;
        btn.textContent = doneLabel || '복사됨';
        setTimeout(function () { btn.classList.remove('done'); btn.textContent = old; }, 2400);
      }
      toast('복사했어요 · 붙여넣기 해 보세요');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (fallbackCopy(text)) done(); else toast('복사가 막혔어요 · 문구를 길게 눌러 선택해 주세요');
      });
    } else if (fallbackCopy(text)) {
      done();
    } else {
      toast('복사가 막혔어요 · 문구를 길게 눌러 선택해 주세요');
    }
  }

  function shareAxesHTML(axes) {
    return '<div class="sc-axes">' + axes.map(function (a) {
      if (a.three) {
        const t = a.three.map(function (x) { return x.label.split(' ')[0] + ' ' + x.v + '%'; }).join(' · ');
        return '<div class="sc-axis"><span>온도</span><span class="sc-axis-v" style="grid-column: span 2">' + t + '</span></div>';
      }
      const win = a.left.pick ? a.left : a.right;
      const p = win.pct;
      return '<div class="sc-axis"><span>' + a.title.replace(' 방식', '').replace(' 방향', '').replace(' 태도', '').replace('마음의 ', '') + '</span>' +
        '<span class="sc-axis-b"><i style="width:' + p + '%"></i></span>' +
        '<span class="sc-axis-v">' + p + '% ' + win.letter + '</span></div>';
    }).join('') + '</div>';
  }

  /* ─────────────────────── 결과 리포트 ─────────────────────── */

  function build(chart) {
    const d = JW.derive(chart);
    const pick = pickType(chart);
    const t = pick.best.t, t2 = pick.second.t;
    CURRENT = t.id;
    const name = d.name || '';

    const axes = buildAxes(chart, t);

    /* 왜 이 유형인가 */
    const why = [];
    const c = pick.code;
    if (c.temp === 'B') {
      why.push('여덟 글자에서 <b>토(土)가 ' + c.B + '개</b>로 가장 많아 <b>B · 균형형</b>. 어느 쪽으로도 치우치지 않는 중심을 가졌습니다.');
    } else if (c.temp === 'W') {
      why.push('따뜻한 기운(<b>목·화 ' + c.W + '개</b>)이 차분한 기운(금·수 ' + c.C + '개)보다 많아 <b>W · 공감형</b>입니다.');
    } else {
      why.push('차분한 기운(<b>금·수 ' + c.C + '개</b>)이 따뜻한 기운(목·화 ' + c.W + '개)보다 많아 <b>C · 논리형</b>입니다.');
    }
    why.push('십성은 <b>식상·재성 ' + c.Ev + ' : 비겁·인성 ' + c.Iv + '</b> — ' + (c.energy === 'E' ? '<b>E · 발산형</b>' : '<b>I · 응축형</b>') + '입니다.');
    why.push('판단은 <b>정재·정관 ' + c.Rv + ' : 편인·상관 ' + c.Nv + '</b> — ' + (c.judge === 'R' ? '<b>R · 현실형</b>' : '<b>N · 직관형</b>') + '입니다.');
    why.push('행동은 <b>편관·겁재 ' + c.Fv + ' : 정인·식신 ' + c.Sv + '</b> — ' + (c.act === 'F' ? '<b>F · 돌파형</b>' : '<b>S · 안정형</b>') + '입니다.');
    why.push('그래서 코드는 <b>' + t.code + '</b> — 22원형 중 <b>' + typeName(t) + ' ' + t.name + '</b>가 당신의 유형입니다.');
    why.push('일간은 <b>' + JW.STEM_H[chart.dayMaster.stem] + '(' + JW.STEM_K[chart.dayMaster.stem] + ')</b>, 기운은 <b>' + pick.level + '</b> — 십성은 이 일간을 기준으로 계산되니, 일간의 성질도 네 글자에 그대로 반영됩니다.');
    if (pick.fallback) {
      why.push('온도 축이 경계에 걸려, W·C 중 실제로 더 강한 쪽으로 한 글자를 정리했습니다.');
    }
    const gName = [['비겁', 'bigyeop'], ['식상', 'siksang'], ['재성', 'jaeseong'], ['관성', 'gwanseong'], ['인성', 'inseong']]
      .map(function (p) { return { k: p[0], v: d.g[p[1]] }; })
      .sort(function (a, b) { return b.v - a.v; })[0];
    why.push('그중 <b>' + gName.k + '(' + gName.v + '자리)</b>이 가장 두드러져, 이 성향이 행동으로 나오는 방식까지 정해 줍니다.');
    if (chart.yongsin && chart.yongsin.yong === t.el) {
      why.push('게다가 이 사주의 용신(用神)이 <b>' + ELNAME[t.el] + '</b> — 이 원형은 당신에게 가장 이로운 방향이기도 합니다.');
    }

    /* 공유 카드 */
    const card =
      '<div class="share-card el-' + t.el + '">' +
      '<div class="sc-brand"><span>SJTI · 사주22 성격유형</span><b>運命四柱 正運</b></div>' +
      '<div class="sc-mark" aria-hidden="true">' + t.ch + '</div>' +
      '<div class="sc-code">' + t.code + '</div>' +
      '<div class="sc-no">SJTI ' + pad2(t.id) + ' · ' + t.ch + ' ' + ELNAME[t.el] + '</div>' +
      '<div class="sc-nick">' + esc(t.nick) + '</div>' +
      '<div class="sc-tag">“' + esc(t.tag) + '”</div>' +
      '<div class="sc-kw">' + t.kw.map(function (k) { return '<span>#' + esc(k) + '</span>'; }).join('') + '</div>' +
      shareAxesHTML(axes) +
      '<div class="sc-foot"><span>' + esc(name ? name + '님의 유형' : '나의 유형') + '</span><b>너는 뭐야?</b></div>' +
      '</div>';

    const oneLine = '<b>' + esc(name ? name + '님' : '당신') + '</b>은 22유형 중 <b>' + esc(t.nick) + '</b> — ' +
      esc(t.tag) + '. 다음으로 강한 원형은 <b>' + esc(t2.nick) + '</b>입니다.';

    let html = JW.heroHTML(chart, {
      kicker: 'SJTI · SAJU TYPE INDICATOR',
      title: '사주22 성격유형',
      subtitle: t.code + ' · ' + pad2(t.id) + ' — ' + t.name + ' 「' + t.nick + '」',
      chips: [
        { label: 'SJTI', value: t.code + ' · ' + pad2(t.id), gold: true },
        { label: '원형', value: t.ch + ' ' + ELNAME[t.el] },
        { label: '일간', value: JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ')' },
        { label: '기운', value: d.level || '-' }
      ],
      oneLine: oneLine
    });

    // 히어로 바로 아래 유형 카드
    html += typeHeroHTML(t);

    html += JW.chapter('01', '왜 이 유형인가', '사주에서 이 원형이 뽑힌 이유',
      '<ul class="why-list">' + why.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>' +
      '<div class="callout" style="margin-top:14px"><span class="co-h">2순위 원형</span>' +
      '<b>' + typeName(t2) + '</b> · SJTI ' + pad2(t2.id) + ' 「' + esc(t2.nick) + '」 — ' +
      esc(t2.tag) + '. 이 기운이 함께 있어, 상황에 따라 ' + esc(t2.nick) + '의 얼굴이 나옵니다.</div>' +
      '<div class="callout info" style="margin-top:10px"><span class="co-h">22유형은 어떻게 정해지나</span>' +
      '사주 여덟 글자의 <b>오행 비율</b>과 <b>십성 비율</b>로 네 글자 코드를 만들고, 그 코드가 곧 22원형 중 하나입니다. ' +
      '앞자리(W·B·C)는 오행 온도, 나머지 세 자리는 일간 기준 십성으로 정해집니다. 천간 10 + 지지 12 = <b>22가지</b>, 그것이 SJTI입니다.</div>');

    html += JW.chapter('02', '4축 선호 & 오행 밸런스', '내 사주의 실제 오행·십성 비율로 계산',
      axesHTML(axes) +
      '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">◍</span>오행 에너지 밸런스</h4>' +
      JW.ohHTML(chart) +
      '<p class="small" style="margin-top:8px">' +
      (d.missing.length ? '비어 있는 ' + d.missing.map(function (i) { return ELNAME[i] + '(' + ELCH[i] + ')'; }).join('·') + ' 기운은 이 유형의 약한 축입니다. 일상에서 그 색·계절·활동을 채우면 균형이 잡힙니다.' :
        '다섯 기운이 모두 있습니다. 대신 무엇이든 조금씩 손대는 경향이 있어 마무리 습관이 중요합니다.') +
      '</p></div>' +
      '<p class="small" style="margin-top:10px;color:var(--muted-2)">막대는 내 사주의 실제 오행·십성 비율입니다. 양쪽이 50%에 가깝다면 그 축은 두 성향을 다 쓰는 사람입니다.</p>');

    html += JW.chapter('03', '성격 핵심 3줄', '말로 설명하기 어려운 나를 세 문장으로',
      '<ul class="sum3">' + t.sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>');

    html += JW.chapter('04', '강점과 주의할 점', '무기로 쓰면 강점, 방치하면 약점',
      '<div class="grid2">' +
      JW.card('이게 무기예요', '<ul class="duo-list">' + t.strong.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>', '✦') +
      JW.card('이건 조심', '<ul class="duo-list warn">' + t.caution.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>', '△') +
      '</div>' +
      '<div class="callout" style="margin-top:12px"><span class="co-h">빛나는 순간 / 무너지는 순간</span>' +
      '빛날 때 — ' + esc(t.peak) + '<br>흔들릴 때 — ' + esc(t.collapse) + '</div>');

    html += JW.chapter('05', '연애와 일', '같은 성격도 관계에서 다르게 작동합니다',
      '<div class="grid2">' +
      JW.card('연애 스타일', '<p>' + esc(t.love) + '</p>', '♥') +
      JW.card('일 스타일', '<p>' + esc(t.work) + '</p>' +
        '<p class="small" style="margin-top:9px">어울리는 자리 — ' + t.jobs.map(esc).join(' · ') + '</p>', '◆') +
      '</div>' +
      '<div class="callout info" style="margin-top:12px"><span class="co-h">개운 처방</span>' + esc(t.cure) + '</div>');

    html += JW.chapter('06', '궁합 — 환상의 짝꿍 / 환장의 짝꿍', '카드를 누르면 그 유형 설명으로 이동합니다',
      '<div class="fit-row">' +
      t.good.map(function (id) {
        const x = byId[id];
        return '<button type="button" class="fit-card" data-type="' + x.id + '">' +
          '<span class="fit-k"><b>환상의 짝꿍</b><span class="fit-code">' + x.code + ' · ' + pad2(x.id) + '</span></span>' +
          '<span class="fit-nick">' + esc(x.nick) + '</span>' +
          '<span class="fit-why">' + esc(fitWhy(t, x, true)) + '</span></button>';
      }).join('') +
      t.bad.map(function (id) {
        const x = byId[id];
        return '<button type="button" class="fit-card bad" data-type="' + x.id + '">' +
          '<span class="fit-k"><b>환장의 짝꿍</b><span class="fit-code">' + x.code + ' · ' + pad2(x.id) + '</span></span>' +
          '<span class="fit-nick">' + esc(x.nick) + '</span>' +
          '<span class="fit-why">' + esc(fitWhy(t, x, false)) + '</span></button>';
      }).join('') +
      '</div>');

    html += JW.chapter('07', '공유 카드', '한 장으로 보여 주고 싶을 때',
      '<div class="share-wrap">' + card +
      '<div class="share-side">' +
      '<p>이 카드는 화면 그대로 캡처하면 한 장 짜리 결과 카드가 됩니다. 폰에서는 <b>길게 눌러 이미지 저장</b>하거나 캡처해 주세요.</p>' +
      '<div class="share-btns">' +
      '<button type="button" class="btn-copy" id="btnCopy">결과 문구 복사</button>' +
      '<button type="button" class="btn-ghost" id="btnDeckFromResult">22유형 도감 보기</button>' +
      '</div>' +
      '<p class="share-tip">복사 문구에는 “너는 뭐야?” 링크가 함께 들어갑니다.</p>' +
      '</div></div>');

    html += '<div class="res-tools">' +
      '<button type="button" class="btn-ghost" id="btnAgain">다른 생년월일로 다시</button>' +
      '<button type="button" class="btn-ghost" id="btnShareTop">공유 문구 복사</button>' +
      '</div>' +
      '<p style="text-align:center;color:var(--muted-2);font-size:11px;margin-top:16px">※ 본 진단은 전통 명리학을 성격 유형으로 재해석한 참고 자료이며, 사람을 규정하지 않습니다.</p>';

    // 이벤트는 렌더 후에 붙인다
    setTimeout(function () {
      const c1 = document.getElementById('btnCopy');
      if (c1) c1.addEventListener('click', function () { copyText(shareText(t, name), c1); });
      const c2 = document.getElementById('btnShareTop');
      if (c2) c2.addEventListener('click', function () { copyText(shareText(t, name), c2); });
      const b1 = document.getElementById('btnDeckFromResult');
      if (b1) b1.addEventListener('click', function () { showTab('deck'); });
      const b2 = document.getElementById('btnAgain');
      if (b2) b2.addEventListener('click', function () {
        document.getElementById('result').hidden = true;
        document.getElementById('result').innerHTML = '';
        CURRENT = 0;
        document.getElementById('inputPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }, 0);

    return html;
  }

  /* ─────────────────────── 도감 ─────────────────────── */

  function deckCardHTML(t) {
    return '<button type="button" class="deck-card el-' + t.el + (mine(t) ? ' mine' : '') + '" data-type="' + t.id + '">' +
      '<span class="dc-top"><span class="dc-no">' + pad2(t.id) + '</span><span class="dc-code">' + t.code + '</span></span>' +
      '<span class="dc-nick">' + esc(t.nick) + '</span>' +
      '<span class="dc-hanja">' + t.ch + ' ' + t.ko + (t.animal ? ' · ' + t.animal : '') + ' · ' + ELNAME[t.el] + '</span>' +
      '<span class="dc-tag">“' + esc(t.tag) + '”</span>' +
      '</button>';
  }

  function renderDeck() {
    const stem = T.filter(function (t) { return t.kind === 'stem'; });
    const branch = T.filter(function (t) { return t.kind === 'branch'; });
    document.getElementById('deckStem').innerHTML = stem.map(deckCardHTML).join('');
    document.getElementById('deckBranch').innerHTML = branch.map(deckCardHTML).join('');
    // 스트립 칩
    const chips = document.getElementById('stripChips');
    if (chips) {
      chips.innerHTML = T.map(function (t) {
        return '<button type="button" class="sj-chip" data-type="' + t.id + '"><b>' + pad2(t.id) + '</b>' + esc(t.nick) + '</button>';
      }).join('');
    }
  }

  /* ─────────────────────── 시트(유형 상세) ─────────────────────── */

  function openSheet(id) {
    const t = byId[id];
    if (!t) return;
    const sheet = document.getElementById('sheet');
    const body = document.getElementById('sheetBody');
    body.innerHTML = typeHeroHTML(t) + typeBodyHTML(t) +
      '<button type="button" class="btn-gold sheet-close2" id="sheetClose2">닫기</button>';
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    sheet.querySelector('.sheet-panel').scrollTop = 0;
    const c = document.getElementById('sheetClose2');
    if (c) c.addEventListener('click', closeSheet);
  }

  function closeSheet() {
    const sheet = document.getElementById('sheet');
    sheet.hidden = true;
    document.body.style.overflow = '';
  }

  /* ─────────────────────── 탭 ─────────────────────── */

  function showTab(which) {
    const me = which !== 'deck';
    document.getElementById('viewMe').hidden = !me;
    document.getElementById('viewDeck').hidden = me;
    const tabMe = document.getElementById('tabMe'), tabDeck = document.getElementById('tabDeck');
    tabMe.classList.toggle('is-on', me);
    tabDeck.classList.toggle('is-on', !me);
    tabMe.setAttribute('aria-selected', me ? 'true' : 'false');
    tabDeck.setAttribute('aria-selected', me ? 'false' : 'true');
    if (!me) {
      renderDeck();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ─────────────────────── 이벤트 ─────────────────────── */

  document.addEventListener('click', function (e) {
    const tgt = e.target.closest ? e.target.closest('[data-type]') : null;
    if (tgt) {
      const id = parseInt(tgt.getAttribute('data-type'), 10);
      if (id) { openSheet(id); return; }
    }
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-close')) closeSheet();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
  });

  const form = JW.initForm(document, { gender: '여' });
  JW.setForm(form);

  function runAndShow() {
    const chart = JW.run(build);
    if (!chart) return null;
    const res = document.getElementById('result');
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    renderDeck();
    const tt = document.getElementById('toTop');
    if (tt) tt.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
    return chart;
  }

  document.getElementById('sjForm').addEventListener('submit', function (e) {
    e.preventDefault();
    runAndShow();
  });

  document.getElementById('tabMe').addEventListener('click', function () { showTab('me'); });
  document.getElementById('tabDeck').addEventListener('click', function () { showTab('deck'); });
  ['btnDeck2', 'btnDeck3'].forEach(function (id) {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { showTab('deck'); });
  });
  const sc = document.getElementById('sheetClose');
  if (sc) sc.addEventListener('click', closeSheet);

  renderDeck();

  /* 검증용 훅(화면에는 영향 없음) */
  window.SJTI_DEBUG = {
    pickType: pickType, buildAxes: buildAxes, types: T,
    current: function () { return CURRENT; }
  };

  /* 데모(허브에서 ?demo=1 로 열 때) */
  const q = new URLSearchParams(location.search);
  if (q.get('demo') === '1') {
    form.fill({
      name: q.get('name') || '김하늘',
      y: +(q.get('y') || 1993), mo: +(q.get('mo') || 5), d: +(q.get('d') || 15),
      h: q.get('h') != null ? +q.get('h') : 8, mi: q.get('mi') != null ? +q.get('mi') : 30,
      gender: q.get('g') || '여'
    });
    JW.run(build);
    document.getElementById('result').scrollIntoView({ behavior: 'auto', block: 'start' });
    renderDeck();
  }
})();
