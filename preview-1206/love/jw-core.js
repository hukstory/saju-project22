/* ==========================================================================
   운명사주 정운 · 공통 코어 (폼 · 만세력 헬퍼 · 리포트 컴포넌트)
   - 계산은 saju-engine.js (korean-saju 0.3.0 이식) 를 그대로 사용한다.
   ========================================================================== */
(function (global) {
  'use strict';

  const OH = [
    { key: '목', hanja: '木', cls: 'wood', color: '#5fa97c', dir: '동쪽', dirH: '東', season: '봄', nums: '3·8', taste: '신맛', organ: '간·담·눈·근육' },
    { key: '화', hanja: '火', cls: 'fire', color: '#d2664b', dir: '남쪽', dirH: '南', season: '여름', nums: '2·7', taste: '쓴맛', organ: '심장·소장·혈액' },
    { key: '토', hanja: '土', cls: 'earth', color: '#c9a24a', dir: '중앙', dirH: '中', season: '환절기', nums: '5·0', taste: '단맛', organ: '비장·위·소화기' },
    { key: '금', hanja: '金', cls: 'metal', color: '#b9c4d2', dir: '서쪽', dirH: '西', season: '가을', nums: '4·9', taste: '매운맛', organ: '폐·대장·피부' },
    { key: '수', hanja: '水', cls: 'water', color: '#5b86c4', dir: '북쪽', dirH: '北', season: '겨울', nums: '1·6', taste: '짠맛', organ: '신장·방광·뼈' },
  ];

  const STEM_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const STEM_K = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  const BR_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const BR_K = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  const BR_ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  const SIBI = ['겁살', '재살', '천살', '지살', '연살', '월살', '망신살', '장성살', '반안살', '역마살', '육해살', '화개살'];

  const YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  const CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  const HYEONG3 = [[2, 5, 8], [1, 7, 10]];
  const HYEONG2 = [[0, 3]];
  const HYEONG_SELF = [4, 6, 9, 11];
  const PA = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
  const HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];

  const CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  const MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  const HONGYEOM = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8];
  const BAEKHO = [4, 7, 10, 1, 4, 7, 10, 1, 10, 1];
  const YANGIN = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };

  /* ------------------------------ 유틸 ------------------------------ */

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function han(ko, ha) { return esc(ko) + '(' + esc(ha) + ')'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function josa(word, pair) {
    const parts = pair.split('/');
    const c = String(word || '').charCodeAt(String(word || '').length - 1);
    const has = (c >= 0xac00 && c <= 0xd7a3) ? ((c - 0xac00) % 28 !== 0) : false;
    return word + (has ? parts[0] : parts[1]);
  }

  function seed(str) {
    let h = 2166136261;
    str = String(str || '');
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }
  function pick(arr, s) { return arr[Math.abs(s) % arr.length]; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function round(n, d) { const p = Math.pow(10, d || 0); return Math.round(n * p) / p; }

  function ohOf(i) { return OH[i] || OH[0]; }
  function stemName(i) { return STEM_H[i] + '(' + STEM_K[i] + ')'; }
  function branchName(i) { return BR_H[i] + '(' + BR_K[i] + ')'; }

  /* --------------------------- 만세력 헬퍼 --------------------------- */

  // 연주 간지 index (입춘 이후 기준 연도)
  function yearGanjiIndex(y) { return ((y - 4) % 60 + 60) % 60; }

  // 월주 간지 — y년 m월(양력) 기준, 1월은 전년도 연주를 쓴다(입춘 전).
  function monthGanji(y, m) {
    const yy = (m === 1) ? y - 1 : y;
    const ys = yearGanjiIndex(yy) % 10;
    const startStem = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 }[ys];
    const branch = m % 12; // 1월=축(1) … 12월=자(0)
    const off = (branch - 2 + 12) % 12;
    return { stem: (startStem + off) % 10, branch: branch };
  }

  // 2026~2028 처럼 여러 해의 월별 간지를 돌려준다.
  function monthList(y1, y2) {
    const out = [];
    for (let y = y1; y <= y2; y++) {
      for (let m = 1; m <= 12; m++) {
        if (y === 2026 && m < 12) continue; // 2026년 12월부터
        const g = monthGanji(y, m);
        out.push({ y: y, m: m, stem: g.stem, branch: g.branch, label: String(y).slice(2) + '.' + pad(m) });
      }
    }
    return out;
  }

  /* --------------------------- 지지 관계 --------------------------- */

  function rel(a, b) {
    const out = [];
    if (a == null || b == null) return out;
    if (a === b) { if (HYEONG_SELF.indexOf(a) >= 0) out.push({ t: '형', d: '같은 글자끼리 겹친 형(刑)' }); return out; }
    for (const p of YUKHAP) if ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)) out.push({ t: '육합', d: '육합(六合)' });
    for (const g of SAMHAP) if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) out.push({ t: '삼합', d: '삼합(三合)의 반합' });
    for (const p of CHUNG) if ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)) out.push({ t: '충', d: '충(沖)' });
    for (const g of HYEONG3) if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) out.push({ t: '형', d: '형(刑)' });
    for (const p of HYEONG2) if ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)) out.push({ t: '형', d: '형(刑)' });
    if (((a === 4 && b === 4) || (a === 6 && b === 6) || (a === 9 && b === 9) || (a === 11 && b === 11))) out.push({ t: '형', d: '자형(自刑)' });
    for (const p of PA) if ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)) out.push({ t: '파', d: '파(破)' });
    for (const p of HAE) if ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)) out.push({ t: '해', d: '해(害)' });
    return out;
  }

  function relScore(a, b) {
    const r = rel(a, b); let s = 0;
    for (const x of r) {
      if (x.t === '육합') s += 10;
      else if (x.t === '삼합') s += 7;
      else if (x.t === '충') s -= 8;
      else if (x.t === '형') s -= 5;
      else if (x.t === '파') s -= 3;
      else if (x.t === '해') s -= 3;
    }
    return { score: s, rel: r };
  }

  /* --------------------------- 사주 파생값 --------------------------- */

  function derive(chart) {
    if (!chart) return null;
    const d = {};
    d.chart = chart;
    d.name = (chart.input.name || '').trim();
    d.call = d.name ? d.name + '님' : '고객님';
    d.seed = seed(d.name + chart.saju.year + chart.saju.month + chart.saju.day + (chart.input.gender || ''));
    d.dayStem = chart.dayMaster.stem;
    d.dayOh = chart.dayMaster.oh;
    d.dayYang = chart.dayMaster.yang;
    d.dayBranch = chart.pillars[1] && chart.pillars[1].branch ? chart.pillars[1].branch.idx : null;
    d.monthBranch = chart.pillars[2] && chart.pillars[2].branch ? chart.pillars[2].branch.idx : null;
    d.yearBranch = chart.pillars[3] && chart.pillars[3].branch ? chart.pillars[3].branch.idx : null;
    d.hourBranch = chart.pillars[0] && chart.pillars[0].branch ? chart.pillars[0].branch.idx : null;
    d.oh = chart.ohCounts;
    d.sip = chart.sipCounts;
    d.sipNames = chart.sipNames;
    d.level = chart.eokbu ? chart.eokbu.level : '';
    d.yong = chart.yongsin ? chart.yongsin.yong : 0;
    d.hee = chart.yongsin ? chart.yongsin.hee : 1;
    d.gyeok = chart.gyeokguk ? (chart.gyeokguk.name || chart.gyeokguk.ko || '') : '';
    d.johu = chart.yongsin && chart.yongsin.johu ? chart.yongsin.johu.state : '';
    d.missing = [];
    d.over = [];
    d.oh.forEach(function (c, i) { if (c === 0) d.missing.push(i); });
    const max = Math.max.apply(null, d.oh);
    d.oh.forEach(function (c, i) { if (c === max && max >= 3) d.over.push(i); });
    // 십성 그룹 합계
    d.g = {
      bigyeop: d.sip[0] + d.sip[1],
      siksang: d.sip[2] + d.sip[3],
      jaeseong: d.sip[4] + d.sip[5],
      gwanseong: d.sip[6] + d.sip[7],
      inseong: d.sip[8] + d.sip[9],
    };
    d.topSip = d.sip.map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return b.v - a.v; });
    d.pillars = chart.pillars;
    d.daewoon = chart.daewoon;
    // 신살 (일지 기준) — 각 기둥의 sibisal.day
    d.sals = {};
    chart.pillars.forEach(function (p) { if (p.sibisal) { (d.sals[p.sibisal.day] = d.sals[p.sibisal.day] || []).push(p.label); } });
    return d;
  }

  // 특정 지지가 어느 기둥에 있는지
  function branchesIn(chart) {
    return chart.pillars.filter(function (p) { return p.branch; }).map(function (p) {
      return { label: p.label, idx: p.branch.idx, hangul: p.branch.hangul, hanja: p.branch.hanja, role: p.role, sip: p.branch.sip };
    });
  }

  function hasBranch(chart, idx) {
    return branchesIn(chart).some(function (b) { return b.idx === idx; });
  }

  /* ------------------------------ 폼 ------------------------------ */

  const HOUR_LABEL = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];

  function hourBranchOf(h) { return Math.floor(((h + 1) % 24) / 2); }

  function initForm(root, opts) {
    opts = opts || {};
    const st = { gender: opts.gender || '여', calendar: 'solar', opt: opts.opt || null };

    // 시·분 채우기
    const hourSel = $('#fHour', root), minSel = $('#fMinute', root);
    if (hourSel) {
      let h = '';
      for (let i = 0; i < 24; i++) h += '<option value="' + i + '">' + pad(i) + '시 ' + HOUR_LABEL[hourBranchOf(i)] + '</option>';
      hourSel.innerHTML = h;
      hourSel.value = '12';
    }
    if (minSel) {
      let m = '';
      for (let i = 0; i < 60; i++) m += '<option value="' + i + '">' + pad(i) + '분</option>';
      minSel.innerHTML = m;
      minSel.value = '0';
    }

    $$('.seg-btn[data-gender]', root).forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.gender === st.gender);
      b.addEventListener('click', function () {
        st.gender = b.dataset.gender;
        $$('.seg-btn[data-gender]', root).forEach(function (x) { x.classList.toggle('is-on', x === b); });
      });
    });
    $$('.seg-btn[data-calendar]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        st.calendar = b.dataset.calendar;
        $$('.seg-btn[data-calendar]', root).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        const lw = $('#leapWrap', root), lc = $('#fLeap', root);
        if (lw) lw.style.opacity = st.calendar === 'lunar' ? '1' : '.45';
        if (lc) { lc.disabled = st.calendar !== 'lunar'; if (lc.disabled) lc.checked = false; }
      });
    });

    // 옵션 카드 (프로그램별)
    const optGroup = opts.optGroup;
    if (optGroup) {
      const cards = $$('.opt-card[data-value]', root);
      st.opt = st.opt || (cards.find(function (c) { return c.classList.contains('is-on'); }) || cards[0] || {}).dataset?.value || null;
      cards.forEach(function (c) {
        c.classList.toggle('is-on', c.dataset.value === st.opt);
        c.setAttribute('aria-checked', c.dataset.value === st.opt ? 'true' : 'false');
        c.addEventListener('click', function () {
          st.opt = c.dataset.value;
          cards.forEach(function (x) { x.classList.toggle('is-on', x === c); x.setAttribute('aria-checked', x === c ? 'true' : 'false'); });
          if (opts.onOpt) opts.onOpt(st.opt);
        });
      });
    }

    // 숫자만
    $$('.date-part', root).forEach(function (inp) {
      inp.addEventListener('input', function () { inp.value = inp.value.replace(/[^0-9]/g, ''); });
    });

    function read() {
      const y = parseInt(($('#fYear', root) || {}).value, 10);
      const mo = parseInt(($('#fMonth', root) || {}).value, 10);
      const d = parseInt(($('#fDay', root) || {}).value, 10);
      const hourKnown = !($('#fNoHour', root) && $('#fNoHour', root).checked);
      const h = hourSel ? parseInt(hourSel.value, 10) : 12;
      const mi = minSel ? parseInt(minSel.value, 10) : 0;
      const name = (($('#fName', root) || {}).value || '').trim();
      return {
        name: name, gender: st.gender, calendar: st.calendar,
        lunarLeap: !!($('#fLeap', root) && $('#fLeap', root).checked),
        y: y, mo: mo, d: d, h: h, mi: mi, hourKnown: hourKnown,
        standardTime: !($('#fStdTime', root) && !$('#fStdTime', root).checked),
        opt: st.opt,
      };
    }

    function validate(v) {
      if (!v.y || !v.mo || !v.d) return '생년월일을 년·월·일 모두 입력해 주세요.';
      if (v.y < 1900 || v.y > 2050) return '1900년부터 2050년 사이의 생년월일을 입력해 주세요.';
      if (v.mo < 1 || v.mo > 12) return '태어난 달은 1~12 사이로 입력해 주세요.';
      if (v.d < 1 || v.d > 31) return '태어난 날은 1~31 사이로 입력해 주세요.';
      if (v.calendar === 'solar') {
        const dt = new Date(Date.UTC(v.y, v.mo - 1, v.d));
        if (dt.getUTCMonth() + 1 !== v.mo || dt.getUTCDate() !== v.d) return '그 달에 없는 날짜입니다. 생년월일을 다시 확인해 주세요.';
      }
      return null;
    }

    function fill(v) {
      $('#fName', root).value = v.name || '';
      $('#fYear', root).value = v.y;
      $('#fMonth', root).value = pad(v.mo);
      $('#fDay', root).value = pad(v.d);
      if (v.h != null && hourSel) hourSel.value = String(v.h);
      if (v.mi != null && minSel) minSel.value = String(v.mi);
      if (v.gender) { st.gender = v.gender; $$('.seg-btn[data-gender]', root).forEach(function (b) { b.classList.toggle('is-on', b.dataset.gender === v.gender); }); }
      if (v.opt) {
        st.opt = v.opt;
        $$('.opt-card[data-value]', root).forEach(function (c) { c.classList.toggle('is-on', c.dataset.value === v.opt); });
      }
    }

    return { read: read, validate: validate, fill: fill, state: st };
  }

  /* --------------------------- HTML 컴포넌트 --------------------------- */

  function pillarsHTML(chart) {
    const order = [0, 1, 2, 3]; // 시 일 월 년 (chart.pillars 순서와 동일)
    return '<div class="pillar-grid">' + order.map(function (i) {
      const p = chart.pillars[i];
      if (!p || p.unknown) {
        return '<div class="pillar"><span class="pl-label">' + (p ? p.label : '') + '</span>' +
          '<span class="pl-sip">시각 모름</span><span class="pl-char" style="color:#4a5160">?</span>' +
          '<span class="pl-read">—</span><span class="pl-foot">6글자로 계산</span></div>';
      }
      const sOh = OH[p.stem.oh], bOh = OH[p.branch.oh];
      return '<div class="pillar' + (p.key === 'day' ? ' is-day' : '') + '">' +
        '<span class="pl-label">' + p.label + '</span>' +
        '<span class="pl-sip">' + (p.key === 'day' ? '기준' : (chart.sipNames[p.stem.sip] || '')) + '</span>' +
        '<span class="pl-char oh-' + sOh.cls + '">' + p.stem.hanja + '</span>' +
        '<span class="pl-char oh-' + bOh.cls + '">' + p.branch.hanja + '</span>' +
        '<span class="pl-read">' + p.stem.hangul + p.branch.hangul + ' · ' + sOh.key + bOh.key + '</span>' +
        '<span class="pl-foot">' + (p.unseong ? p.unseong.name : '') + '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function ohHTML(chart, opts) {
    opts = opts || {};
    const total = chart.charTotal || 8;
    return OH.map(function (o, i) {
      const c = chart.ohCounts[i];
      const ratio = Math.round(c / total * 100);
      let tag = '';
      const max = Math.max.apply(null, chart.ohCounts);
      if (c === 0) tag = '<span class="oh-tag tag-lack">없음</span>';
      else if (c === max && max >= 3) tag = '<span class="oh-tag tag-over">과다</span>';
      return '<div class="oh-row">' +
        '<div class="oh-name"><span class="sw" style="background:' + o.color + '"></span><b class="oh-' + o.cls + '">' + o.key + '</b>' + o.hanja + '</div>' +
        '<div class="oh-track"><div class="oh-fill" style="width:' + Math.max(ratio, c ? 6 : 0) + '%;background:linear-gradient(90deg,' + o.color + '88,' + o.color + ')"></div></div>' +
        '<div class="oh-num"><b>' + c + '</b>개 ' + ratio + '%' + tag + '</div>' +
        '</div>';
    }).join('');
  }

  function sipHTML(chart) {
    const names = chart.sipNames, hanja = chart.sipHanja;
    const max = Math.max(1, Math.max.apply(null, chart.sipCounts));
    return '<div class="sip-grid">' + names.map(function (n, i) {
      const v = chart.sipCounts[i];
      return '<div class="sip-row"><span class="sip-label">' + n + '<small>' + hanja[i] + '</small></span>' +
        '<span class="sip-track"><span class="sip-fill" style="width:' + (v / max * 100) + '%"></span></span>' +
        '<span class="sip-num">' + v + '</span></div>';
    }).join('') + '</div>';
  }

  function heroHTML(chart, o) {
    o = o || {};
    const d = derive(chart);
    const chips = (o.chips || []).map(function (c) {
      return '<span class="chip' + (c.gold ? ' gold' : '') + '">' + c.label + (c.value ? ' <b>' + c.value + '</b>' : '') + '</span>';
    }).join('');
    const birth = [];
    birth.push('<span><i>陽曆</i>' + chart.birthLabel.solar + '</span>');
    if (chart.input.calendar === '음력') birth.push('<span><i>陰曆</i>' + (chart.birthLabel.lunar || '') + (chart.birthLabel.lunarLeap ? ' (윤달)' : '') + '</span>');
    birth.push('<span><i>時</i>' + (chart.birthLabel.time ? chart.birthLabel.time + (chart.birthLabel.offsetMinutes ? ' (보정 ' + chart.birthLabel.correctedTime + ')' : '') : '시각 모름') + '</span>');
    birth.push('<span><i>性</i>' + chart.input.gender + '성</span>');
    return '<section class="rpt-hero">' +
      '<p class="rpt-kicker">' + esc(o.kicker || 'JUNGWUN REPORT') + '</p>' +
      '<h2 class="rpt-name">' + (o.who ? '<b>' + esc(o.who) + '</b>의 ' : (d.name ? '<b>' + esc(d.name) + '</b>님의 ' : '')) + esc(o.title || '정운 리포트') + '</h2>' +
      '<p class="rpt-sub">' + esc(o.subtitle || '') + '</p>' +
      '<div class="rpt-birth">' + birth.join('') + '</div>' +
      (chips ? '<div class="chip-row">' + chips + '</div>' : '') +
      pillarsHTML(chart) +
      (o.oneLine ? '<div class="one-line">' + o.oneLine + '</div>' : '') +
      '</section>';
  }

  function chapter(no, title, sub, body) {
    return '<section class="chapter"><div class="ch-head"><span class="ch-num">' + no + '</span>' +
      '<div><h3 class="ch-title">' + title + '</h3>' + (sub ? '<p class="ch-sub">' + sub + '</p>' : '') + '</div></div>' +
      '<div class="ch-body">' + body + '</div></section>';
  }

  function card(title, body, ico) {
    return '<div class="card">' + (title ? '<h4 class="card-h">' + (ico ? '<span class="ico">' + ico + '</span>' : '') + title + '</h4>' : '') + body + '</div>';
  }

  function stat(k, v, sub) { return '<div class="stat"><span class="k">' + k + '</span><span class="v">' + v + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>'; }

  function meter(label, val, right, cls) {
    return '<div class="meter"><div class="meter-top"><span>' + label + '</span><span>' + (right || '<b>' + val + '</b>') + '</span></div>' +
      '<div class="meter-track"><div class="meter-fill ' + (cls || '') + '" style="width:' + clamp(val, 0, 100) + '%"></div></div></div>';
  }

  function callout(kind, title, body) {
    return '<div class="callout ' + (kind || '') + '">' + (title ? '<span class="co-h">' + title + '</span>' : '') + body + '</div>';
  }

  function actions(list) {
    return '<div class="actions">' + list.map(function (a) {
      return '<div class="act"><div><div class="a-b">' + a[0] + '</div><div class="a-d">' + a[1] + '</div></div></div>';
    }).join('') + '</div>';
  }

  /* --------------------------- SVG 차트 --------------------------- */

  function lineChart(cfg) {
    const W = 680, H = cfg.height || 210, pl = 34, pr = 14, pt = 16, pb = 30;
    const vals = cfg.values, n = vals.length;
    const max = Math.max.apply(null, vals), min = Math.min.apply(null, vals);
    const span = Math.max(1, max - min);
    const x = function (i) { return pl + (W - pl - pr) * (n === 1 ? 0.5 : i / (n - 1)); };
    const y = function (v) { return pt + (H - pt - pb) * (1 - (v - min) / span); };
    let path = '', area = '';
    vals.forEach(function (v, i) { path += (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); });
    area = path + 'L' + x(n - 1).toFixed(1) + ',' + (H - pb) + 'L' + x(0).toFixed(1) + ',' + (H - pb) + 'Z';
    let grid = '';
    for (let g = 0; g <= 3; g++) {
      const gy = pt + (H - pt - pb) * g / 3;
      const gv = max - span * g / 3;
      grid += '<line x1="' + pl + '" y1="' + gy + '" x2="' + (W - pr) + '" y2="' + gy + '" stroke="rgba(255,255,255,.06)" stroke-width="1"/>';
      grid += '<text x="' + (pl - 6) + '" y="' + (gy + 3) + '" fill="#6d7482" font-size="9" text-anchor="end">' + Math.round(gv) + '</text>';
    }
    let labels = '';
    const step = cfg.labelStep || Math.ceil(n / 9);
    (cfg.labels || []).forEach(function (l, i) {
      if (i % step !== 0 && i !== n - 1) return;
      labels += '<text x="' + x(i) + '" y="' + (H - 10) + '" fill="#8a919f" font-size="9.5" text-anchor="middle">' + l + '</text>';
    });
    let marks = '';
    (cfg.marks || []).forEach(function (m) {
      const i = m.i, cx = x(i), cy = y(vals[i]);
      marks += '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (H - pb) + '" stroke="rgba(212,175,55,.35)" stroke-width="1" stroke-dasharray="3 3"/>';
      marks += '<circle cx="' + cx + '" cy="' + cy + '" r="3.6" fill="#0d1526" stroke="#f1d98f" stroke-width="1.6"/>';
      if (m.label) marks += '<text x="' + cx + '" y="' + Math.max(10, cy - 10) + '" fill="#f1d98f" font-size="9.5" text-anchor="middle" font-weight="700">' + m.label + '</text>';
    });
    let band = '';
    if (cfg.band) {
      const by = y(cfg.band);
      band = '<line x1="' + pl + '" y1="' + by + '" x2="' + (W - pr) + '" y2="' + by + '" stroke="rgba(212,175,55,.5)" stroke-width="1" stroke-dasharray="5 4"/>' +
        '<text x="' + (W - pr) + '" y="' + (by - 5) + '" fill="#c9a24a" font-size="9" text-anchor="end">' + (cfg.bandLabel || '좋은 흐름') + '</text>';
    }
    return '<div class="tl-wrap"><svg class="tl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(cfg.aria || '월별 흐름 그래프') + '">' +
      '<defs><linearGradient id="' + (cfg.id || 'g') + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + (cfg.color || '#d4af37') + '" stop-opacity=".34"/>' +
      '<stop offset="100%" stop-color="' + (cfg.color || '#d4af37') + '" stop-opacity="0"/></linearGradient></defs>' +
      grid + band +
      '<path d="' + area + '" fill="url(#' + (cfg.id || 'g') + ')"/>' +
      '<path d="' + path + '" fill="none" stroke="' + (cfg.color || '#e7c568') + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
      marks + labels + '</svg></div>';
  }

  function barRows(items, opts) {
    opts = opts || {};
    const max = Math.max.apply(null, items.map(function (i) { return i.v; })) || 1;
    return items.map(function (i) {
      return '<div class="oh-row" style="grid-template-columns:96px 1fr 40px">' +
        '<div class="oh-name">' + (i.ico ? '<span class="sw" style="background:' + (i.color || '#d4af37') + '"></span>' : '') + '<span>' + i.k + '</span></div>' +
        '<div class="oh-track"><div class="oh-fill" style="width:' + (i.v / max * 100) + '%;background:linear-gradient(90deg,' + (i.color || '#d4af37') + 'aa,' + (i.color || '#d4af37') + ')"></div></div>' +
        '<div class="oh-num"><b>' + i.v + (opts.unit || '') + '</b></div></div>';
    }).join('');
  }

  /* --------------------------- 결과/스크롤 --------------------------- */

  function showResult(html) {
    const box = $('#result');
    box.innerHTML = html;
    box.hidden = false;
    const top = box.getBoundingClientRect().top + window.pageYOffset - 16;
    window.scrollTo({ top: top, behavior: 'smooth' });
    const tt = $('#toTop');
    if (tt) { tt.classList.add('show'); tt.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }; }
  }

  function fail(msg) {
    const e = $('#formError');
    if (e) { e.textContent = msg; e.hidden = false; }
  }

  function clearFail() { const e = $('#formError'); if (e) e.hidden = true; }

  function run(builder) {
    const v = window.__jwForm.read();
    const err = window.__jwForm.validate(v);
    if (err) { fail(err); return null; }
    clearFail();
    let chart;
    try {
      chart = global.SajuEngine.calculate(v);
    } catch (e) {
      fail(e && e.message ? e.message : '사주 계산 중 문제가 생겼습니다. 생년월일을 확인해 주세요.');
      return null;
    }
    const html = builder(chart, v);
    showResult(html);
    return chart;
  }

  global.JW = {
    OH: OH, STEM_H: STEM_H, STEM_K: STEM_K, BR_H: BR_H, BR_K: BR_K, BR_ANIMAL: BR_ANIMAL, SIBI: SIBI,
    CHEONEUL: CHEONEUL, MUNCHANG: MUNCHANG, HONGYEOM: HONGYEOM, BAEKHO: BAEKHO, YANGIN: YANGIN,
    $: $, $$: $$, esc: esc, han: han, pad: pad, josa: josa, seed: seed, pick: pick, clamp: clamp, round: round,
    ohOf: ohOf, stemName: stemName, branchName: branchName,
    yearGanjiIndex: yearGanjiIndex, monthGanji: monthGanji, monthList: monthList,
    rel: rel, relScore: relScore, derive: derive, branchesIn: branchesIn, hasBranch: hasBranch,
    initForm: initForm, deriveInit: derive,
    heroHTML: heroHTML, pillarsHTML: pillarsHTML, ohHTML: ohHTML, sipHTML: sipHTML,
    chapter: chapter, card: card, stat: stat, meter: meter, callout: callout, actions: actions,
    lineChart: lineChart, barRows: barRows,
    showResult: showResult, fail: fail, run: run,
    setForm: function (f) { window.__jwForm = f; },
  };
})(window);
