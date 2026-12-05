/* 운명사주 정운 · 3차 프로그램 공통 헬퍼
   — 만세력 엔진(SajuEngine) 위에 택일·성명·재물 계산에 공통으로 쓰는 표를 얹는다. */
(function (global) {
  'use strict';

  const E = global.SajuEngine;
  const OH = ['목', '화', '토', '금', '수'];
  const OH_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  const OH_COLOR = { 목: '#57a273', 화: '#c85a42', 토: '#c9a24a', 금: '#b6c0ce', 수: '#4a79b4' };
  const OH_CHIP = { 목: 'chip-wood', 화: 'chip-fire', 토: 'chip-earth', 금: 'chip-metal', 수: 'chip-water' };
  const OH_EASY = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
  const OH_ROLE = ['구신', '기신', '한신', '용신', '희신'];
  const SIP = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  const SIP_HANJA = ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '偏官', '正官', '偏印', '正印'];
  const SIP_GROUP = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };

  const OH_INFO = {
    목: { hanja: '木', keyword: '성장 · 기획 · 시작', color: '청록·초록', place: '동쪽', num: '3 · 8',
      act: '아침 산책, 숲·공원, 독서와 기획, 새로운 공부 시작', job: '교육·기획·출판·농림·성장 산업',
      food: '나물·새싹 채소, 신맛(레몬·식초), 견과 한 줌' },
    화: { hanja: '火', keyword: '표현 · 열정 · 명예', color: '붉은색·주황', place: '남쪽', num: '2 · 7',
      act: '햇빛 쬐기, 발표·모임, 운동으로 열 내기, 밝은 조명', job: '방송·마케팅·예술·요식·에너지',
      food: '따뜻한 국물, 붉은 과일(토마토·딸기), 구운 음식' },
    토: { hanja: '土', keyword: '안정 · 신뢰 · 중재', color: '노랑·황토색', place: '중앙·집', num: '5 · 10',
      act: '규칙적 생활, 흙·화분 가꾸기, 계약·문서 공부, 정리정돈', job: '부동산·중개·건설·농업·행정',
      food: '단호박·고구마·곡물밥, 대추·꿀, 뿌리채소' },
    금: { hanja: '金', keyword: '결단 · 정리 · 원칙', color: '흰색·은색', place: '서쪽', num: '4 · 9',
      act: '정리정돈·물건 비우기, 결단 내리기, 금융·계약 공부, 근력 운동', job: '금융·법률·기계·의료·유통관리',
      food: '무·배·도라지, 생강·마늘, 흰 음식(밥·두부)' },
    수: { hanja: '水', keyword: '지혜 · 유연 · 흐름', color: '파랑·검정', place: '북쪽', num: '1 · 6',
      act: '물가 산책, 충분한 수면과 수분, 여행·독서로 정보 넓히기', job: '무역·유통·IT·상담·연구',
      food: '검은콩·미역·김, 등푸른 생선, 물 충분히' },
  };

  /* ---------------- 지지 관계 ---------------- */
  const YUK_HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  const PA = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
  const HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  const WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
  const SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  const BANGHAP = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]];
  const HYUNG = [[2, 5, 8], [1, 7, 10], [0, 3], [4, 6, 9, 11]];

  const REL_NAME = {
    yukhap: '육합(六合)', samhap: '삼합(三合)', banghap: '방합(方合)', chung: '충(沖)',
    hyung: '형(刑)', pa: '파(破)', hae: '해(害)', wonjin: '원진(怨嗔)', same: '같은 지지',
  };
  const REL_HANJA = { yukhap: '六合', samhap: '三合', banghap: '方合', chung: '沖', hyung: '刑', pa: '破', hae: '害', wonjin: '怨嗔' };

  function pairIn(list, a, b) {
    return list.some(function (p) { return p.length === 2 && ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)); });
  }
  function trioIn(list, a, b) {
    return list.some(function (g) { return g.length >= 3 && g.indexOf(a) >= 0 && g.indexOf(b) >= 0; });
  }
  /** 두 지지의 모든 관계를 돌려준다 (복수 가능). */
  function relations(a, b) {
    const out = [];
    if (a === b) out.push('same');
    if (pairIn(YUK_HAP, a, b)) out.push('yukhap');
    if (trioIn(SAMHAP, a, b)) out.push('samhap');
    if (trioIn(BANGHAP, a, b)) out.push('banghap');
    if (pairIn(CHUNG, a, b)) out.push('chung');
    if (trioIn(HYUNG, a, b)) out.push('hyung');
    if (pairIn(PA, a, b)) out.push('pa');
    if (pairIn(HAE, a, b)) out.push('hae');
    if (pairIn(WONJIN, a, b)) out.push('wonjin');
    return out;
  }

  /* ---------------- 12직(建除十二神) ---------------- */
  const JIK = [
    { key: '建', ko: '건', mean: '세우는 날', note: '새로 시작하는 일에 힘이 붙습니다. 다만 파헤치고 옮기는 일은 피합니다.' },
    { key: '除', ko: '제', mean: '덜어내는 날', note: '정리·청소·치료에 좋고, 큰 계약이나 먼 길은 무리입니다.' },
    { key: '滿', ko: '만', mean: '가득 차는 날', note: '모임·축하·복을 비는 일에 좋지만, 약속을 늘리는 건 조심합니다.' },
    { key: '平', ko: '평', mean: '평탄한 날', note: '다투지 않고 무난히 흘러갑니다. 큰 결정보다 정리와 협의에 좋습니다.' },
    { key: '定', ko: '정', mean: '정해지는 날', note: '약속·계약·입주처럼 자리를 정하는 일에 가장 안정적입니다.' },
    { key: '執', ko: '집', mean: '붙잡는 날', note: '이미 벌인 일을 지키고 매듭짓기 좋습니다. 새 출발에는 무겁습니다.' },
    { key: '破', ko: '파', mean: '깨지는 날', note: '전통 택일에서 가장 꺼리는 날입니다. 큰 계약·이사·혼례는 피합니다.' },
    { key: '危', ko: '위', mean: '위태로운 날', note: '작은 일은 되지만 큰일은 미루는 편이 안전합니다.' },
    { key: '成', ko: '성', mean: '이루는 날', note: '일이 결실을 맺는 날입니다. 개업·입주·혼례·계약 모두 힘을 받습니다.' },
    { key: '收', ko: '수', mean: '거두는 날', note: '수금·정산·마무리에 좋고, 새로 문을 여는 일에는 약합니다.' },
    { key: '開', ko: '개', mean: '여는 날', note: '문을 열고 사람을 맞는 일에 좋습니다. 개업·이사·출발에 힘이 있습니다.' },
    { key: '閉', ko: '폐', mean: '닫는 날', note: '안으로 모으는 날입니다. 수리·마무리에는 좋지만 새 일은 피합니다.' },
  ];
  /* 목적별 12직 가중치 (0建 … 11閉) */
  const JIK_BY_PURPOSE = {
    move:    [ 4,  6,  2,  4,  8, -4, -14, -8, 10,  2,  8, -10],
    marry:   [ 4,  2,  6,  6, 10,  2, -16, -8, 10,  2,  8, -12],
    open:    [ 8,  2,  6,  2,  6, -2, -16, -8, 10,  4, 10, -10],
    contract:[ 4,  2,  4,  6, 10,  4, -16, -8,  8,  6,  4,  -8],
    exam:    [ 6,  4,  2,  6,  6,  4, -10, -6,  8,  4,  6,  -6],
    travel:  [ 8,  2,  2,  4,  2, -6, -12, -10, 6, -2,  8, -10],
  };
  const PURPOSE = {
    move:     { ico: '🏠', name: '이사', desc: '입주·이사·집들이', short: '이사' },
    marry:    { ico: '💍', name: '결혼·상견례', desc: '혼례·약혼·양가 인사', short: '결혼' },
    open:     { ico: '🏪', name: '개업·창업', desc: '가게·사업·사무실', short: '개업' },
    contract: { ico: '📝', name: '계약·부동산', desc: '매매·전세·서명', short: '계약' },
    exam:     { ico: '📚', name: '시험·면접', desc: '자격·입시·채용', short: '시험' },
    travel:   { ico: '✈️', name: '여행·이동', desc: '출장·이사 아닌 이동', short: '여행' },
  };

  function jikOf(dayBranch, monthBranch) {
    const idx = ((dayBranch - monthBranch) % 12 + 12) % 12;
    return Object.assign({ idx: idx }, JIK[idx]);
  }

  /* ---------------- 12운성 점수 ---------------- */
  const UNSEONG_SCORE = { 장생: 6, 목욕: 0, 관대: 5, 임관: 6, 제왕: 4, 쇠: 1, 병: -3, 사: -4, 묘: -2, 절: -3, 태: 0, 양: 2 };

  /* ---------------- 귀인·신살 ---------------- */
  // 천을귀인(天乙貴人) — 일간 기준
  const CHEONEUL = {
    0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7],
    5: [0, 8], 6: [1, 7], 7: [6, 2], 8: [6, 2], 9: [3, 5],
  };
  // 문창귀인(文昌貴人)
  const MUNCHANG = { 0: 5, 1: 6, 2: 8, 3: 9, 4: 8, 5: 9, 6: 11, 7: 0, 8: 2, 9: 3 };
  // 역마(驛馬) — 일지·년지 삼합국 기준
  function yeokmaOf(branch) {
    const group = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]].findIndex(function (g) { return g.indexOf(branch) >= 0; });
    return [2, 11, 8, 5][group];
  }
  // 도화(桃花)
  function dohwaOf(branch) {
    const group = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]].findIndex(function (g) { return g.indexOf(branch) >= 0; });
    return [9, 6, 3, 0][group];
  }

  /* ---------------- 시주 계산 ---------------- */
  const HOUR_RANGE = ['23:00~01:00', '01:00~03:00', '03:00~05:00', '05:00~07:00', '07:00~09:00', '09:00~11:00',
    '11:00~13:00', '13:00~15:00', '15:00~17:00', '17:00~19:00', '19:00~21:00', '21:00~23:00'];
  const HOUR_NAME = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];

  function hourPillar(dayStem, branch) {
    const stem = (dayStem * 2 + branch) % 10;
    return { stem: stem, branch: branch };
  }

  /* ---------------- 날짜 유틸 ---------------- */
  const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function kstNoonMs(y, m, d) { return Date.UTC(y, m - 1, d, 3, 0, 0); } // KST 12:00
  function weekdayOf(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  /* ---------------- 십성 가중 지수 ---------------- */
  const PILLAR_W = { year: 0.75, month: 1.35, day: 1.0, hour: 0.8 };
  const ROLE_W = { 본기: 0.95, 중기: 0.35, 여기: 0.2 };

  /** 원국 십성 가중치 — 지장간까지 반영한 비중(%) */
  function sipIndex(r) {
    const acc = {};
    SIP.forEach(function (s) { acc[s] = 0; });
    r.pillars.forEach(function (p) {
      if (p.unknown) return;
      const base = PILLAR_W[p.key] || 0.8;
      if (p.key !== 'day' && p.stem) acc[SIP[p.stem.sip]] += base;
      (p.jijanggan || []).forEach(function (j) {
        acc[SIP[j.sip]] += base * (ROLE_W[j.role] || 0.3);
      });
    });
    const total = Object.keys(acc).reduce(function (s, k) { return s + acc[k]; }, 0) || 1;
    const pct = {};
    Object.keys(acc).forEach(function (k) { pct[k] = Math.round(acc[k] / total * 1000) / 10; });
    const group = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    Object.keys(acc).forEach(function (k) { group[SIP_GROUP[k]] += acc[k]; });
    const gTotal = Object.keys(group).reduce(function (s, k) { return s + group[k]; }, 0) || 1;
    const gPct = {};
    Object.keys(group).forEach(function (k) { gPct[k] = Math.round(group[k] / gTotal * 1000) / 10; });
    return { raw: acc, pct: pct, group: group, groupPct: gPct };
  }

  /** 원국 오행 — 지장간 가중 포함 */
  function ohIndex(r) {
    const acc = [0, 0, 0, 0, 0];
    r.pillars.forEach(function (p) {
      if (p.unknown) return;
      const base = PILLAR_W[p.key] || 0.8;
      if (p.stem) acc[p.stem.oh] += base;
      (p.jijanggan || []).forEach(function (j) { acc[j.oh] += base * (ROLE_W[j.role] || 0.3); });
    });
    const total = acc.reduce(function (a, b) { return a + b; }, 0) || 1;
    return {
      acc: acc,
      pct: acc.map(function (v) { return Math.round(v / total * 1000) / 10; }),
      lack: (function () {
        const raw = r.ohCounts.slice();
        const min = Math.min.apply(null, raw);
        return OH.filter(function (k, i) { return raw[i] === min; });
      })(),
    };
  }

  /** 용신·희신 오행 목록 */
  function usefulOH(r) {
    const y = r.yongsin || {};
    const out = [];
    if (y.yongKey) out.push({ key: y.yongKey, role: '용신' });
    if (y.heeKey && y.heeKey !== y.yongKey) out.push({ key: y.heeKey, role: '희신' });
    return out;
  }
  function roleOf(r, ohKey) {
    const roles = (r.yongsin && r.yongsin.roles) || [];
    return roles[OH.indexOf(ohKey)] || '한신';
  }
  function roleScore(role) {
    return { 용신: 1, 희신: 0.72, 한신: 0.35, 기신: 0, 구신: 0.12 }[role] || 0.3;
  }

  /* ---------------- DOM 유틸 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function won(n) { return Number(n).toLocaleString('ko-KR'); }

  /* 받침에 맞는 조사 — '으로/로', '을/를' (한글 음절 기준) */
  function jongOf(word) {
    if (!word) return 0;
    const ch = String(word).slice(-1);
    const code = ch.charCodeAt(0);
    if (code < 0xAC00 || code > 0xD7A3) return 0;
    return (code - 0xAC00) % 28;
  }
  function josaRo(word) { const j = jongOf(word); return (j === 0 || j === 8) ? '로' : '으로'; }
  function josaEul(word) { return jongOf(word) ? '을' : '를'; }
  function josaIga(word) { return jongOf(word) ? '이' : '가'; }
  function josaEun(word) { return jongOf(word) ? '은' : '는'; }
  function josaWa(word) { return jongOf(word) ? '과' : '와'; }

  /* ---------------- 생년월일 입력 (년·월·일 3칸) ---------------- */
  function bindDate3(root, onDone) {
    const y = $('#fYear', root), m = $('#fMonth', root), d = $('#fDay', root);
    if (!y) return;
    [[y, 4], [m, 2], [d, 2]].forEach(function (pair) {
      const el = pair[0], len = pair[1], next = el === y ? m : el === m ? d : null;
      el.addEventListener('input', function () {
        el.value = el.value.replace(/[^0-9]/g, '');
        if (el.value.length >= len && next) next.focus();
        if (onDone) onDone();
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && el.value === '' && el !== y) {
          (el === m ? y : m).focus();
        }
      });
      el.addEventListener('paste', function (e) {
        const t = (e.clipboardData || window.clipboardData).getData('text');
        const nums = String(t).replace(/[^0-9]/g, '');
        if (nums.length === 8) {
          e.preventDefault();
          y.value = nums.slice(0, 4); m.value = nums.slice(4, 6); d.value = nums.slice(6, 8);
          if (onDone) onDone();
        }
      });
    });
  }

  function readDate3(root) {
    const y = Number(($('#fYear', root) || {}).value);
    const m = Number(($('#fMonth', root) || {}).value);
    const d = Number(($('#fDay', root) || {}).value);
    if (!y || !m || !d) return { ok: false, msg: '생년월일을 연도 4자리 · 월 · 일 모두 넣어 주세요.' };
    if (y < 1900 || y > 2050) return { ok: false, msg: '연도는 1900~2050년 사이로 넣어 주세요.' };
    if (m < 1 || m > 12) return { ok: false, msg: '월은 1~12 사이로 넣어 주세요.' };
    const max = daysInMonth(y, m);
    if (d < 1 || d > max) return { ok: false, msg: y + '년 ' + m + '월은 ' + max + '일까지 있어요.' };
    return { ok: true, y: y, m: m, d: d };
  }

  function segInit(root, attr, onPick) {
    $$('.seg-btn[' + attr + ']', root).forEach(function (b) {
      b.addEventListener('click', function () {
        const group = b.parentNode;
        $$('.seg-btn', group).forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        if (onPick) onPick(b.getAttribute(attr));
      });
    });
  }
  function segVal(root, attr) {
    const el = $('.seg-btn.is-on[' + attr + ']', root);
    return el ? el.getAttribute(attr) : null;
  }

  global.JW = {
    E: E, OH: OH, OH_HANJA: OH_HANJA, OH_COLOR: OH_COLOR, OH_CHIP: OH_CHIP, OH_EASY: OH_EASY,
    OH_ROLE: OH_ROLE, OH_INFO: OH_INFO, SIP: SIP, SIP_HANJA: SIP_HANJA, SIP_GROUP: SIP_GROUP,
    REL_NAME: REL_NAME, REL_HANJA: REL_HANJA, JIK: JIK, JIK_BY_PURPOSE: JIK_BY_PURPOSE, PURPOSE: PURPOSE,
    UNSEONG_SCORE: UNSEONG_SCORE, CHEONEUL: CHEONEUL, MUNCHANG: MUNCHANG,
    HOUR_RANGE: HOUR_RANGE, HOUR_NAME: HOUR_NAME, WEEK: WEEK,
    relations: relations, jikOf: jikOf, hourPillar: hourPillar, yeokmaOf: yeokmaOf, dohwaOf: dohwaOf,
    ymd: ymd, pad: pad, kstNoonMs: kstNoonMs, weekdayOf: weekdayOf, daysInMonth: daysInMonth,
    sipIndex: sipIndex, ohIndex: ohIndex, usefulOH: usefulOH, roleOf: roleOf, roleScore: roleScore,
    $: $, $$: $$, esc: esc, won: won, bindDate3: bindDate3, readDate3: readDate3, segInit: segInit, segVal: segVal,
    josaRo: josaRo, josaEul: josaEul, josaIga: josaIga, josaEun: josaEun, josaWa: josaWa,
  };
})(window);
