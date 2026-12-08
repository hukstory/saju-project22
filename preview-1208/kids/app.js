/* ==========================================================================
   정운 · 우리 아이 기질·학습법·진로 마스터 v2 — 12장 리포트 빌더
   - 사주: SajuEngine (KASI 만세력·60갑자·십성·오행·격국·세운)
   - 자미두수: ZiweiEngine (12궁·14주성·사화·대한)
   - 모든 문장은 위 두 계산값으로 조립된다.
   ========================================================================== */
(function () {
  'use strict';

  const JW = window.JW;
  const C = window.KIDS2_CONTENT;
  const E = window.SajuEngine;
  const OH = JW.OH;

  const SIP = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  const PALACE_DOMAIN = {
    명궁: '성격 · 중심', 형제궁: '형제 · 동료', 부부궁: '배우자 · 인연', 자녀궁: '자녀 · 창작',
    재백궁: '재물 · 소비', 질액궁: '건강 · 스트레스', 천이궁: '대외활동 · 이동', 노복궁: '친구 · 인맥',
    관록궁: '학업 · 직업', 전택궁: '집 · 안정', 복덕궁: '마음 · 복', 부모궁: '부모 · 윗사람'
  };
  const STAR_OH = { 紫微: 2, 天機: 0, 太陽: 1, 武曲: 3, 天同: 4, 廉貞: 1, 天府: 2, 太陰: 4, 貪狼: 0, 巨門: 4, 天相: 3, 天梁: 2, 七殺: 3, 破軍: 4 };
  const GEN = [1, 2, 3, 4, 0]; // 목→화→토→금→수→목

  const CURRENT_YEAR = 2026;

  /* ------------------------------ 유틸 ------------------------------ */

  function esc(s) { return JW.esc(s); }
  function josa(w, p) { return JW.josa(w, p); }
  function clamp(n, a, b) { return JW.clamp(n, a, b); }
  function pad(n) { return JW.pad(n); }

  function kidPlain(chart) {
    const n = (chart.input.name || '').trim();
    return n || '우리 아이';
  }
  function kidI(chart) { return josa(kidPlain(chart), '이/'); }
  function kidEun(chart) { return josa(kidPlain(chart), '은/는'); }
  function kidEul(chart) { return josa(kidPlain(chart), '을/를'); }
  function kidGa(chart) { return josa(kidPlain(chart), '이/가'); }
  function kidVoc(chart) {
    const n = (chart.input.name || '').trim();
    if (!n) return '우리 아이';
    return n + (JW.josa(n, '아/야').slice(n.length));
  }

  function gradeOfAge(age) {
    if (age < 0) return '태어나기 전';
    if (age < 7) return '유아';
    if (age <= 12) return '초등 ' + (age - 6) + '학년';
    if (age <= 15) return '중등 ' + (age - 12) + '학년';
    if (age <= 18) return '고등 ' + (age - 15) + '학년';
    return '대학·청년 ' + (age - 18) + '년 차';
  }

  function stageByAge(age) {
    if (age < 7) return 'baby';
    if (age <= 9) return 'child1';
    if (age <= 12) return 'child2';
    if (age <= 15) return 'teen1';
    return 'teen2';
  }

  function stageOf(v, age) {
    return (v && v.stage) || stageByAge(age);
  }

  /* ------------------------------ 기질 배지 ------------------------------ */

  function badgeOf(d) {
    const vals = [d.g.bigyeop, d.g.siksang, d.g.jaeseong, d.g.gwanseong, d.g.inseong];
    const sorted = vals.slice().sort(function (a, b) { return b - a; });
    const maxEl = Math.max.apply(null, d.oh);
    const elIdx = d.oh.indexOf(maxEl);
    const eExplorer = d.g.bigyeop * 0.9 + d.g.siksang * 0.9;
    const eDesigner = d.g.inseong + d.g.gwanseong;
    const eSteward = d.g.jaeseong * 1.6;

    let role;
    const top = Math.max(eExplorer, eDesigner, eSteward);
    const second = [eExplorer, eDesigner, eSteward].sort(function (a, b) { return b - a; })[1];
    if (top - second < 0.5 && maxEl <= 2) role = 'balance';
    else if (top === eExplorer) role = '탐험가';
    else if (top === eDesigner) role = '설계자';
    else role = '살림꾼';

    const secondEl = d.oh.slice().sort(function (a, b) { return b - a; })[1];
    const elem = (role === 'balance') ? null : (maxEl >= 4 && maxEl - secondEl >= 1 ? elIdx : d.dayOh);
    const adj = ['숲속', '불꽃', '대지', '보석', '바다'][elem];
    const key = role === 'balance' ? 'balance' : (['목', '화', '토', '금', '수'][elem] + '-' + role);
    const base = C.BADGES[key] || C.BADGES['balance'];

    return {
      key: key, role: role, elem: elem, adj: adj,
      badge: base,
      tone: base.tone,
      tie: sorted[0] - sorted[1] <= 1,
      label: base.name,
      appeal: second - top
    };
  }

  /* ------------------------------ 오행 레이더 ------------------------------ */

  function radarSVG(oh, total) {
    const cx = 160, cy = 152, R = 104;
    const names = ['목(木)', '화(火)', '토(土)', '금(金)', '수(水)'];
    const colors = ['#5fa97c', '#d2664b', '#c9a24a', '#b9c4d2', '#5b86c4'];
    const maxV = Math.max(3, Math.max.apply(null, oh));
    const ang = function (i) { return -Math.PI / 2 + i * (Math.PI * 2 / 5); };
    const pt = function (i, r) { return [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r]; };
    let rings = '';
    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      const p = [0, 1, 2, 3, 4].map(function (i) { const q = pt(i, R * k); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
      rings += '<polygon points="' + p + '" fill=" none" stroke="rgba(255,255,255,.08)" stroke-width="1"/>';
    });
    let axes = '', labels = '', dots = '';
    for (let i = 0; i < 5; i++) {
      const a = pt(i, R), b = pt(i, R * 1.0);
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + a[0].toFixed(1) + '" y2="' + a[1].toFixed(1) + '" stroke="rgba(255,255,255,.1)"/>';
      const lp = pt(i, R + 24);
      labels += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 3).toFixed(1) + '" font-size="11" fill="' + colors[i] + '" text-anchor="middle" font-weight="700">' + names[i] + '</text>';
      const vp = pt(i, R * clamp(oh[i] / maxV, 0.06, 1));
      dots += '<circle cx="' + vp[0].toFixed(1) + '" cy="' + vp[1].toFixed(1) + '" r="3.4" fill="' + colors[i] + '" stroke="#0b1220" stroke-width="1.2"/>';
    }
    const poly = [0, 1, 2, 3, 4].map(function (i) {
      const vp = pt(i, R * clamp(oh[i] / maxV, 0.06, 1));
      return vp[0].toFixed(1) + ',' + vp[1].toFixed(1);
    }).join(' ');
    return '<svg class="radar-svg" viewBox="0 0 320 300" role="img" aria-label="오행 에너지 분포 레이더 차트">' +
      rings + axes +
      '<polygon points="' + poly + '" fill="rgba(212,175,55,.20)" stroke="#e7c568" stroke-width="1.8"/>' +
      dots + labels +
      '</svg>';
  }

  /* ------------------------------ 세운(歲運) 5년 ------------------------------ */

  function sipKo(i) { return SIP[i]; }

  function sewoonReading(chart, d, y, stageKey) {
    const s = chart.sewoon.filter(function (x) { return x.year === y; })[0];
    if (!s) return null;
    const stemSip = E.internal.shipsinForStem(d.dayStem, s.stem);
    const branchSip = E.internal.shipsinForBranch(d.dayStem, s.branch);
    const stemOh = E.tables.STEMS[s.stem].oh;
    const branchOh = E.tables.BRANCHES[s.branch].oh;
    const relDay = JW.rel(d.dayBranch, s.branch);
    const relMonth = JW.rel(d.monthBranch, s.branch);

    let score = 52;
    if (stemOh === d.yong || branchOh === d.yong) score += 10;
    else if (stemOh === d.hee || branchOh === d.hee) score += 6;
    const sipBonus = { 비견: -2, 겁재: -4, 식신: 5, 상관: 4, 편재: 2, 정재: 3, 편관: 3, 정관: 4, 편인: 7, 정인: 8 };
    score += (sipBonus[sipKo(stemSip)] || 0) * 0.8;
    score += (sipBonus[sipKo(branchSip)] || 0) * 0.6;
    relDay.forEach(function (r) {
      if (r.t === '육합') score += 6;
      else if (r.t === '삼합') score += 4;
      else if (r.t === '충') score -= 8;
      else if (r.t === '형') score -= 5;
      else if (r.t === '파' || r.t === '해') score -= 3;
    });
    if (d.dayBranch === s.branch) score += 2;
    score = clamp(Math.round(score), 30, 96);

    const label = score >= 80 ? '도약' : score >= 70 ? '상승' : score >= 60 ? '안정' : score >= 50 ? '점검' : '주의';

    const sipText = {
      비견: '친구·동료의 영향이 커지는 해', 겁재: '경쟁이 심해지고 감정 소모가 있는 해',
      식신: '표현과 활동이 살아나는 해', 상관: '말과 재주가 빛나지만 규칙과 부딪히기 쉬운 해',
      편재: '현실 감각과 활동 반경이 넓어지는 해', 정재: '꾸준히 쌓이는 안정의 해',
      편관: '압박과 목표가 함께 오는 해', 정관: '평가와 규율이 분명해지는 해',
      편인: '탐구와 몰입이 깊어지는 해', 정인: '배움과 자격이 힘을 받는 해'
    };
    const branchText = {
      비견: '형제·친구와의 관계가 공부의 변수', 겁재: '경쟁 상대가 생겨 동기와 부담이 함께 옴',
      식신: '몸으로 배우는 활동이 성과로 이어짐', 상관: '발표·활동에서 두각을 보이지만 말조심',
      편재: '돈과 현실 문제가 관심사로 올라옴', 정재: '생활 리듬이 안정되고 성실함이 쌓임',
      편관: '시험이나 과제 압박이 커짐', 정관: '규칙과 평가 기준이 분명해져 유리함',
      편인: '혼자 깊이 파고드는 시기', 정인: '배우는 일에 도움과 귀인이 붙음'
    };
    let relText = '';
    relDay.forEach(function (r) {
      if (r.t === '충') relText += ' 환경이 바뀌는 충(沖)의 기운이 있어 전학·이사·반 변화에 마음이 흔들릴 수 있습니다.';
      if (r.t === '형') relText += ' 형(刑)의 기운으로 같은 실수가 반복되기 쉬우니 루틴 점검이 필요합니다.';
      if (r.t === '육합') relText += ' 일지와 육합(六合)해 마음이 편안해지고 사람의 도움이 따릅니다.';
      if (r.t === '삼합') relText += ' 삼합(三合)의 기운으로 또래·선생님과의 협력이 힘이 됩니다.';
      if (r.t === '파') relText += ' 파(破)의 기운으로 약속이 어긋나는 일이 생길 수 있습니다.';
      if (r.t === '해') relText += ' 해(害)의 기운으로 오해가 쌓이지 않게 말을 확인하는 습관이 필요합니다.';
    });

    const grade = gradeOfAge(y - chart.solar.y);
    const stageFocus = (function () {
      const age = y - chart.solar.y;
      if (age < 7) return '생활 리듬과 놀이';
      if (age <= 9) return ['학교 적응', '읽기와 쓰기', '공부 습관'][age - 7] || '공부 습관';
      if (age <= 12) return ['기초 실력', '자기주도', '중학 준비'][age - 10] || '자기주도';
      if (age <= 15) return ['내신 적응', '내신 안정', '고교 진학'][age - 13] || '내신';
      if (age <= 18) return ['내신 기반', '수능 실전', '지원 전략'][age - 16] || '입시';
      return '자립과 진로';
    })();

    const st = sipKo(stemSip), br = sipKo(branchSip);
    let tip;
    if (relDay.some(function (r) { return r.t === '충'; })) tip = '환경이 바뀌는 해입니다. 전학·반 변화·이사가 있다면 마음이 흔들릴 수 있으니, 새로운 환경에 적응할 시간을 먼저 주세요.';
    else if (stemSip === 8 || stemSip === 9) tip = '배움과 자격에 힘이 붙는 해입니다. 새로운 책·강의·대회 중 하나를 정해 두면 그해의 성과가 남습니다.';
    else if (stemSip === 6 || stemSip === 7) tip = '평가와 규칙이 분명해지는 해입니다. 시험 루틴을 지금 정해 두면 다음 해가 편해집니다.';
    else if (stemSip === 2 || stemSip === 3) tip = '표현과 활동이 살아나는 해입니다. 발표·동아리·작품 중 하나를 남기게 하세요.';
    else if (stemSip === 4 || stemSip === 5) tip = '현실 감각이 자라는 해입니다. 목표 물건과 용돈 계획을 함께 세워 보세요.';
    else tip = '친구와 경쟁이 변수가 되는 해입니다. 비교 대신 기록으로 겨루게 하세요.';
    if (score < 55) tip = '기운이 눌리는 해입니다. ' + tip;

    return {
      year: y, age: y - chart.solar.y, ganji: s.hanja, ganjiKo: s.hangul,
      stemSip: st, branchSip: br,
      score: score, label: label,
      grade: grade,
      text: y + '년은 ' + grade + ' 시기입니다. ' + sipText[st] + '이고, ' + sipText[br] + '. ' + stageFocus + '에 무게를 두면 좋습니다.' + relText,
      tip: tip
    };
  }

  /* ------------------------------ 진로 점수 ------------------------------ */

  function sinsalFlags(chart, d) {
    const counts = { munchang: 0, hongyeom: 0, dohwa: 0, yeokma: 0, hwagae: 0, jangseong: 0, baekho: 0, yangin: 0 };
    const branches = [];
    chart.pillars.forEach(function (p) { if (p.branch) branches.push(p.branch.idx); });
    const mb = JW.MUNCHANG[d.dayStem], hb = JW.HONGYEOM[d.dayStem], bb = JW.BAEKHO[d.dayStem];
    if (branches.indexOf(mb) >= 0) counts.munchang++;
    if (branches.indexOf(hb) >= 0) counts.hongyeom++;
    if (JW.YANGIN[d.dayStem] != null && branches.indexOf(JW.YANGIN[d.dayStem]) >= 0) counts.yangin++;
    if (branches.indexOf(bb) >= 0) counts.baekho++;
    chart.pillars.forEach(function (p) {
      if (!p.sibisal) return;
      if (p.sibisal.day === '연살') counts.dohwa++;
      if (p.sibisal.day === '역마살') counts.yeokma++;
      if (p.sibisal.day === '화개살') counts.hwagae++;
      if (p.sibisal.day === '장성살') counts.jangseong++;
    });
    return counts;
  }

  function trackScores(d, x) {
    const scores = C.TRACKS.map(function (t) {
      const raw = t.calc(d, x);
      return { t: t, raw: raw };
    });
    const vals = scores.map(function (s) { return s.raw; });
    const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    scores.forEach(function (s) {
      s.score = Math.round(54 + (s.raw - min) / Math.max(1, max - min) * 38);
    });
    scores.sort(function (a, b) { return b.score - a.score; });
    return scores;
  }

  /* ------------------------------ 자미두수 ------------------------------ */

  function ziweiOf(chart, v) {
    if (!window.ZiweiEngine) return null;
    const lunar = chart.lunar;
    if (!lunar) return null;
    const hour = v.hourKnown ? Math.floor(((v.h + 1) % 24) / 2) : 0;
    let z;
    try {
      z = window.ZiweiEngine.computeChart({
        lunarYear: lunar.year, lunarMonth: lunar.month, lunarDay: lunar.day,
        isLeap: !!lunar.leap, hour: hour, gender: v.gender, hourKnown: v.hourKnown,
        birthYear: chart.solar.y, currentYear: CURRENT_YEAR
      });
    } catch (e) { return null; }
    const byKo = {};
    z.palaceList.forEach(function (p) { byKo[p.palace.ko] = p; });
    return { raw: z, byKo: byKo, hourKnown: v.hourKnown };
  }

  function majorsOf(z, p) {
    if (!p) return [];
    if (p.majors && p.majors.length) return p.majors;
    const opp = z.raw.palaces[(p.branch + 6) % 12];
    return (opp && opp.majors) ? opp.majors : [];
  }

  function brightnessWord(b) {
    if (!b) return '';
    const map = { '廟': '묘(廟)', '旺': '왕(旺)', '得': '득(得)', '利': '리(利)', '平': '평(平)', '不': '불(不)', '陷': '함(陷)' };
    return map[b.hanja] || b.hanja;
  }

  function locateStar(z, name) {
    let hit = null;
    z.raw.palaceList.forEach(function (p) {
      p.minors.forEach(function (m) { if (m.name === name && !hit) hit = { palace: p, star: m }; });
      p.majors.forEach(function (m) { if (m.name === name && !hit) hit = { palace: p, star: m }; });
    });
    return hit;
  }

  function ziweiFacts(z) {
    const mingP = z.byKo['명궁'];
    const gwanP = z.byKo['관록궁'];
    const bokP = z.byKo['복덕궁'];
    const jaeP = z.byKo['재백궁'];
    const buP = z.byKo['부모궁'];
    const jeonP = z.byKo['전택궁'];
    const chilP = z.byKo['질액궁'];

    const starName = function (m) { return C.STAR[m.name] ? C.STAR[m.name].ko : (m.ko || m.name); };
    const majorText = function (p) {
      const ms = majorsOf(z, p);
      if (!ms.length) return '주성 없음(차성으로 읽음)';
      return ms.map(function (m) { return starName(m) + (m.brightness ? '·' + brightnessWord(m.brightness) : ''); }).join(' · ');
    };

    const wc = locateStar(z, '文昌');
    const wq = locateStar(z, '文曲');
    const ke = z.raw.mutagen.ke;
    const keP = z.raw.palaces[ke.branch];

    const mingStars = majorsOf(z, mingP);
    const mingRead = mingStars.map(function (m) { const b = C.STAR[m.name]; return b ? Object.assign({ name: m.name }, b) : null; }).filter(Boolean);

    return {
      mingP: mingP, gwanP: gwanP, bokP: bokP, jaeP: jaeP, buP: buP, jeonP: jeonP, chilP: chilP,
      mingText: majorText(mingP), gwanText: majorText(gwanP), bokText: majorText(bokP),
      jaeText: majorText(jaeP), buText: majorText(buP),
      mingRead: mingRead,
      wenchang: wc, wenqu: wq, kePalace: keP,
      keStar: ke,
      decadal: z.raw.decadal,
      ju: z.raw.ju,
      soul: z.raw.soul,
      body: z.raw.body
    };
  }

  function crossCheck(d, zf) {
    const rows = [];
    const lvl = function (s) { return s >= 4 ? '강함' : s >= 2 ? '보통' : '약함'; };
    const badge = function (a, b) {
      const la = lvl(a), lb = lvl(b);
      if (la === lb) return { same: true, label: '일치' };
      return { same: false, label: a > b ? '사주 우세' : '자미 우세' };
    };
    const brightMax = function (p) {
      let m = 0;
      (p.majors || []).forEach(function (x) { if (x.brightness && x.brightness.rank > m) m = x.brightness.rank; });
      return m;
    };

    /* 1) 학업 */
    const sajuA = (d.g.inseong >= 4 ? 3 : d.g.inseong) + (d.sip[8] >= 2 ? 1 : 0) + (d.sip[9] >= 2 ? 1 : 0);
    const keHit = zf.kePalace && ['명궁', '관록궁', '복덕궁'].indexOf(zf.kePalace.palace.ko) >= 0;
    const ziweiA = (zf.wenchang ? 2 : 0) + (zf.wenqu ? 1 : 0) + (keHit ? 2 : 0) + (brightMax(zf.gwanP) >= 5 ? 1 : 0);
    const bA = badge(sajuA, ziweiA);
    rows.push({
      label: '학업·배움의 재능',
      saju: '인성(印星) ' + d.g.inseong + '자리 · 편인 ' + d.sip[8] + '자리 — ' + (d.g.inseong >= 4 ? '이해하고 정리하는 힘이 매우 강합니다.' : d.g.inseong >= 2 ? '이해력이 무난하게 받쳐 줍니다.' : '경험과 설명이 함께할 때 힘이 붙습니다.'),
      ziwei: '문창(文昌) ' + (zf.wenchang ? zf.wenchang.palace.palace.ko : '없음') + ' · 문곡(文曲) ' + (zf.wenqu ? zf.wenqu.palace.palace.ko : '없음') + ' · 화과(化科) ' + (zf.kePalace ? zf.kePalace.palace.ko : '없음') + ' — ' + lvl(ziweiA),
      badge: bA.label, same: bA.same,
      verdict: bA.same ? '두 명식이 같은 방향을 가리킵니다. 배움의 재능을 믿고 밀어 주세요.'
        : ziweiA > sajuA ? '사주는 배움의 힘이 ' + lvl(sajuA) + '인데, 자미두수는 문창·문곡이 받쳐 학업의 빛이 ' + lvl(ziweiA) + '입니다. 시험·발표·글쓰기 기회를 늘리면 이 빛이 드러납니다.'
          : '사주는 이해하고 정리하는 힘이 ' + lvl(sajuA) + '으로 단단한데, 자미의 학업 별은 ' + lvl(ziweiA) + '입니다. 스스로 정리하는 시간을 충분히 주면 결과가 따라옵니다.'
    });

    /* 2) 성격 */
    const starOh = zf.mingRead.length ? STAR_OH[zf.mingRead[0].name] : null;
    const dayOhKo = ['목', '화', '토', '금', '수'][d.dayOh];
    let tone = 'different';
    if (starOh != null) {
      if (starOh === d.dayOh) tone = 'same';
      else if (GEN[d.dayOh] === starOh || GEN[starOh] === d.dayOh) tone = 'fill';
    }
    rows.push({
      label: '타고난 성격',
      saju: '일간 ' + JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ') — ' + C.STEM[d.dayStem].nat + '의 기질, ' + dayOhKo + '(五行)의 결.',
      ziwei: '명궁 ' + zf.mingP.ganjiKo + ' — ' + zf.mingText + (zf.mingRead.length ? ' (' + zf.mingRead[0].role + ')' : ''),
      badge: tone === 'different' ? '보완' : '일치', same: tone !== 'different',
      verdict: tone === 'same' ? '두 명식이 같은 성격을 말합니다. 이 기질을 고치려 하지 말고 잘 쓰는 법을 가르쳐 주세요.'
        : tone === 'fill' ? '사주와 자미가 서로 다른 얼굴을 비춥니다. 집에서는 차분한데 밖에서는 활발한, 두 얼굴의 아이일 수 있어요.'
          : '사주는 ' + C.STEM[d.dayStem].nat + ', 자미는 ' + (zf.mingRead[0] ? zf.mingRead[0].role : '다른 결') + ' — 상황에 따라 다른 모습이 나옵니다. 한쪽만 보고 판단하지 마세요.'
    });

    /* 3) 재물 */
    const loc = locateStar(zf._z, '祿存');
    const sajuW = d.g.jaeseong + (d.sip[5] >= 2 ? 1 : 0);
    const ziweiW = ((zf.jaeP.majors || []).length ? 2 : 0) + (brightMax(zf.jaeP) >= 5 ? 1 : 0) + (loc && loc.palace.palace.ko === '재백궁' ? 1 : 0);
    const bW = badge(sajuW, ziweiW);
    rows.push({
      label: '재물·경제 감각',
      saju: '재성(財星) ' + d.g.jaeseong + '자리 — ' + (d.g.jaeseong >= 4 ? '돈의 흐름을 타고난 감각으로 읽습니다.' : d.g.jaeseong >= 2 ? '현실 감각이 무난하며, 기준을 배우면 강해집니다.' : '돈 자체보다 사람과 경험에 가치를 둡니다.'),
      ziwei: '재백궁 ' + zf.jaeP.ganjiKo + ' — ' + zf.jaeText + ' · ' + lvl(ziweiW),
      badge: bW.label, same: bW.same,
      verdict: bW.same ? '두 명식 모두 재물의 감각이 비슷하게 흐릅니다. 어릴 때 용돈 관리 습관을 붙이면 오래갑니다.'
        : ziweiW > sajuW ? '사주는 재물의 결이 ' + lvl(sajuW) + '인데 자미의 재백궁은 ' + lvl(ziweiW) + '입니다. 돈을 쓰고 모으는 경험을 일찍 시키면 자미의 힘이 살아납니다.'
          : '사주는 재물의 감각이 ' + lvl(sajuW) + '인데 자미의 재백궁은 ' + lvl(ziweiW) + '입니다. 돈보다 사람에게 쓰는 경향이 크니, 저축의 기준을 함께 정해 주세요.'
    });

    /* 4) 직업 */
    const sajuC = d.g.gwanseong + (d.sip[7] >= 2 ? 1 : 0);
    const ziweiC = ((zf.gwanP.majors || []).length ? 2 : 0) + (brightMax(zf.gwanP) >= 5 ? 1 : 0);
    const bC = badge(sajuC, ziweiC);
    rows.push({
      label: '직업·사회적 자리',
      saju: '관성(官星) ' + d.g.gwanseong + '자리 — ' + (d.g.gwanseong >= 3 ? '책임과 규칙을 지키는 힘이 큽니다.' : '조직보다 자기 방식이 편한 결입니다.'),
      ziwei: '관록궁 ' + zf.gwanP.ganjiKo + ' — ' + zf.gwanText + ' · ' + lvl(ziweiC),
      badge: bC.label, same: bC.same,
      verdict: bC.same ? '직업에서 책임을 지는 자리가 어울린다는 결론이 두 명식에서 겹칩니다.'
        : ziweiC > sajuC ? '사주는 조직 적응력이 ' + lvl(sajuC) + '이지만, 자미의 관록궁은 ' + lvl(ziweiC) + '입니다. 맡은 역할이 분명한 자리에서 실력이 드러납니다.'
          : '사주는 책임을 지는 힘이 ' + lvl(sajuC) + '인데 자미의 관록궁은 ' + lvl(ziweiC) + '입니다. 한 곳에 고정하기보다 여러 경험으로 확인하게 해 주세요.'
    });

    return rows;
  }

  /* ------------------------------ 자미 해석 조립 ------------------------------ */

  function ziweiReading(zf, chart, v) {
    const parts = [];
    const first = zf.mingRead[0];
    if (first) {
      parts.push('명궁에 ' + first.ko + '이(가) 앉아 ' + first.nature + ' ' + first.study);
    } else {
      parts.push('명궁이 비어 차성(對宮)의 기운으로 읽습니다. 겉으로 드러난 성격보다 상황에 따라 달라지는 유연함이 있습니다.');
    }
    return parts.join(' ');
  }

  /* ------------------------------ 지표 ------------------------------ */

  function kpis(d) {
    return [
      { k: '집중 지속력', v: clamp(Math.round(38 + d.g.inseong * 6 + d.oh[2] * 3 + (d.level === '신강' ? 4 : 0)), 22, 96) },
      { k: '호기심·탐구심', v: clamp(Math.round(40 + d.g.siksang * 5 + d.oh[0] * 4 + d.sip[8] * 2), 22, 96) },
      { k: '규칙·루틴 적응', v: clamp(Math.round(36 + d.g.gwanseong * 6 + d.oh[3] * 3 + d.oh[2] * 2), 22, 96) },
      { k: '표현·설명력', v: clamp(Math.round(38 + d.g.siksang * 5 + d.oh[1] * 5 + (d.dayYang ? 4 : 0)), 22, 96) }
    ];
  }

  function envOf(d) { return C.ELEM[d.yong] || C.ELEM[d.dayOh]; }

  /* ------------------------------ 공통 HTML 조각 ------------------------------ */

  function meter(label, val, extra) {
    return JW.meter(label, val, '<b>' + val + '</b>' + (extra ? ' ' + extra : ''));
  }
  function card(title, body, ico) { return JW.card(title, body, ico); }
  function chapter(no, title, sub, body, id) {
    return '<section class="chapter" id="' + (id || ('ch' + no)) + '">' + '<div class="ch-head"><span class="ch-num">' + no + '</span>' +
      '<div><h3 class="ch-title">' + title + '</h3>' + (sub ? '<p class="ch-sub">' + sub + '</p>' : '') + '</div></div>' +
      '<div class="ch-body">' + body + '</div></section>';
  }
  function li(items) { return '<ul>' + items.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>'; }

  /* ------------------------------ 01장 ------------------------------ */

  function ch1(X) {
    const d = X.d, b = X.badge;
    const bd = b.badge;

    const summaryCard = '<div class="card">' +
      '<div class="type-summary"><span class="ts-emoji">' + bd.emoji + '\uFE0F</span>' +
      '<div><p class="ts-name">' + bd.name + '</p><p class="ts-sub">' + bd.tag + '</p></div></div>' +
      '<p style="margin-top:12px">' + bd.desc + '</p>' +
      '<div class="chip-row" style="margin-top:12px">' +
      bd.strong.map(function (s) { return '<span class="chip gold">' + s + '</span>'; }).join('') +
      '<span class="chip">' + (d.level === '신강' || d.level === '극신강' ? '강한 추진' : d.level === '중화' ? '유연한 균형' : '섬세한 감각') + '</span></div>' +
      '<div class="stat-row" style="margin-top:12px">' + JW.stat('일간', C.STEM[d.dayStem].nat) + JW.stat('기운의 세기', d.level) + '</div>' +
      '<p class="small" style="margin-top:10px"><b>강점</b> ' + bd.strong.join(' · ') + '</p>' +
      '<p class="small"><b>살짝 아쉬운 점</b> ' + bd.watch + '</p>' +
      '<p class="small"><b>공부로 이어지는 법</b> ' + bd.study + '</p>' +
      '<p class="small" style="margin-top:8px"><b>이 유형을 한 줄로:</b> “' + bd.share + '”</p>' +
      '</div>';

    const radarCard = card('오행(五行) 에너지 지도',
      '<div class="radar-wrap">' + radarSVG(d.oh, X.chart.charTotal) + '</div>' +
      '<p class="small" style="margin-top:6px">' + (d.missing.length
        ? '부족한 ' + d.missing.map(function (i) { return OH[i].key + '(' + OH[i].hanja + ')'; }).join('·') + '의 기운을 일상에서 채워 주면 집중과 안정이 좋아집니다.'
        : '다섯 기운이 모두 있어 균형이 좋습니다. 대신 무엇이든 조금씩 손대는 경향이 있어 마무리 습관이 중요합니다.') + '</p>', '🌿');

    const ohCard = '<div class="card"><h4 class="card-h"><span class="ico">🪵</span>오행(五行) 분포 — 어디에 힘이 실려 있나</h4>' +
      JW.ohHTML(X.chart) +
      '<p class="small" style="margin-top:10px">' +
      (d.over.length ? OH[d.over[0]].key + '(' + OH[d.over[0]].hanja + ') 기운이 가장 강합니다. 이 기운이 살아나는 활동에서 힘을 내지만, 지나치면 ' + C.ELEM[d.over[0]].stress : '다섯 기운이 고르게 퍼져 있습니다.') +
      ' ' + (d.missing.length ? '반대로 ' + d.missing.map(function (i) { return OH[i].key; }).join('·') + ' 기운은 비어 있어, ' + d.missing.map(function (i) { return C.ELEM[i].food; }).join(' / ') + ' 같은 음식과 생활 습관으로 채워 주면 좋습니다.' : '') + '</p>' +
      '<p class="small" style="margin-top:10px"><b>기운을 다루는 3가지</b></p>' +
      li([
        (d.over.length ? '<b>넘치는 ' + OH[d.over[0]].key + '</b> — ' + C.ELEM[d.over[0]].stress : '<b>균형</b> — 컨디션이 흔들리면 먼저 잠과 식사를 점검하세요.'),
        (d.missing.length ? '<b>비어 있는 ' + d.missing.map(function (i) { return OH[i].key; }).join('·') + '</b> — ' + d.missing.map(function (i) { return C.ELEM[i].food; }).join(' / ') + '로 채워 주세요.' : '<b>고른 분포</b> — 새 자극을 하나씩 더해도 좋습니다.'),
        '<b>용신 ' + OH[d.yong].key + '</b> — ' + C.ELEM[d.yong].env.color + ' 소품, ' + OH[d.yong].dir + ' 방향, ' + C.ELEM[d.yong].time.label + '의 집중.'
      ]) + '</div>';

    const strengthCard = card('기운의 강약 — ' + (d.level || '중화'),
      '<p>' + (d.level === '신강' || d.level === '극신강'
        ? '일간(日干)의 힘이 강한 <b>신강(身强)</b> 구조입니다. 에너지가 넘치고 자기 주장이 분명한 대신, 시키는 일보다 스스로 정한 일에 폭발적으로 몰입합니다. 역할과 책임을 주는 것이 최고의 동기부여입니다.'
        : d.level === '중화'
          ? '일간의 힘이 고른 <b>중화(中和)</b> 구조입니다. 상황에 따라 유연하게 적응하고 여러 분야에서 무난히 성과를 냅니다. 결정적인 순간에 밀어붙이는 힘을 길러 주면 좋습니다.'
          : '일간의 힘이 약한 <b>신약(身弱)</b> 구조입니다. 섬세하고 환경의 영향을 크게 받습니다. 칭찬과 안전감이 실력으로 직결되며, 혼자보다 좋은 선생님·친구를 만나는 것이 결정적입니다.') + '</p>' +
      '<p class="small">' + (d.g.bigyeop >= 3 ? '비겁(比劫)이 강해 또래와의 관계에서 에너지를 많이 씁니다. 친구 문제가 공부에 반영될 수 있어요.'
        : d.g.inseong >= 3 ? '인성(印星)이 강해 생각이 깊고 혼자 있는 시간을 좋아합니다. 설명보다 스스로 정리하는 시간을 주세요.'
          : d.g.siksang >= 3 ? '식상(食傷)이 강해 표현하고 움직이는 것을 좋아합니다. 가만히 앉아 듣는 수업은 길게 버티기 어려울 수 있어요.'
            : d.g.gwanseong >= 3 ? '관성(官星)이 강해 규칙과 책임을 잘 지킵니다. 다만 실수에 대한 두려움이 클 수 있어요.'
              : '재성(財星)이 강해 현실적이고 실용적입니다. 성과가 보이지 않으면 흥미를 잃기 쉬워요.') + '</p>', '⚖️');

    const gyeokCard = card('격국(格局) — ' + esc(d.gyeok || '중화격'),
      '<p>' + (d.gyeok ? '이 아이의 사주는 <b>' + esc(d.gyeok) + '</b>으로 짜여 있습니다. ' + X.gyeokMeaning : '격국이 한쪽으로 치우치지 않은 <b>중화(中和)</b> 구조입니다. 어떤 환경에도 무난히 적응하는 대신, 자기 색을 만드는 경험이 중요합니다.') + '</p>' +
      '<p class="small">용신(用神)은 ' + OH[d.yong].key + '(' + OH[d.yong].hanja + '), 희신(喜神)은 ' + OH[d.hee].key + '(' + OH[d.hee].hanja + ')입니다. 공부 환경과 습관을 이 기운에 맞추면 힘이 덜 듭니다.</p>', '🧭');

    const talentCard = card('재능이 피어나는 자리 — ' + X.talentPillar.label + '(' + X.talentPillar.hanja + ')',
      '<p><b>' + X.talentPillar.label + '</b>에 <b>' + X.talentSip + '(' + X.chart.sipHanja[X.talentPillar.branch.sip] + ')</b>이 앉아 있습니다. ' +
      (X.hasHour ? '시주(時柱)는 아이의 재능과 말년을 보는 자리입니다.' : '출생 시각을 몰라 월주(月柱)로 대신 보았습니다. 시각을 알면 재능의 결이 더 선명해집니다.') + '</p>' +
      '<p>' + C.BRAIN[X.talentSip].best + '</p>' +
      '<p class="small">' + C.BRAIN[X.talentSip].tip + '</p>', '✨');

    const kpiBlock = '<div class="kpi-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + X.kpi.map(function (k) {
      return '<div class="kpi"><span class="k">' + k.k + '</span><span class="v">' + k.v + '<small>/100</small></span><span class="d">' + kpiDesc(k.k, k.v) + '</span></div>';
    }).join('') + '</div>';

    let body = '<div class="split">' + summaryCard + radarCard + '</div>';
    body += '<div class="split" style="margin-top:12px">' + ohCard + '<div>' + strengthCard + kpiBlock + '</div>' + '</div>';
    body += '<div class="split" style="margin-top:12px">' + gyeokCard + talentCard + '</div>';

    return chapter('01', '아이 기질 캐릭터 배지 & 오행 에너지 지도',
      '일간(日干) · 격국(格局) · 오행(五行) 분포로 읽는 아이의 본바탕', body);
  }

  function kpiDesc(k, v) {
    const hi = v >= 70, lo = v <= 45;
    if (k === '집중 지속력') return hi ? '긴 호흡의 공부에 유리합니다.' : lo ? '20~25분 단위로 나누세요.' : '30분 블록이 적당합니다.';
    if (k === '호기심·탐구심') return hi ? '스스로 파고드는 힘이 큽니다.' : lo ? '경험과 질문으로 살아납니다.' : '관심사와 연결하면 깊어집니다.';
    if (k === '규칙·루틴 적응') return hi ? '계획표가 있으면 스스로 움직입니다.' : lo ? '루틴은 함께 만들고 작게 시작하세요.' : '정해진 순서에서 안정됩니다.';
    return hi ? '설명·발표에서 실력이 드러납니다.' : lo ? '말로 꺼내는 연습이 필요합니다.' : '한 문장 요약부터 연습하세요.';
  }

  /* ------------------------------ 02장 ------------------------------ */

  function ch2(X) {
    const d = X.d, b1 = C.BRAIN[X.domSip], b2 = C.BRAIN[X.dom2Sip];
    let body = card('1순위 두뇌 — ' + b1.t,
      '<p>' + b1.think + '</p>' +
      '<div class="callout"><span class="co-h">몰입 스위치 한마디</span>' + b1.switch + '</div>', '🧠');

    body += '<div class="split" style="margin-top:12px">' +
      card('집중이 켜지는 환경', li(b1.on), '🟢') +
      card('집중이 뚝 꺼지는 상황', li(b1.off), '🔴') +
      '</div>';

    body += card('2순위 두뇌 — ' + b2.t,
      '<p>' + b2.best + '</p>' +
      '<p class="small">' + b2.weak + ' ' + b2.tip + '</p>' +
      '<p class="small"><b>집중 리듬:</b> ' + b2.rhythm + '</p>', '🧩');

    body += '<div class="card"><h4 class="card-h"><span class="ico">📊</span>이 아이의 몰입 리듬</h4>' +
      '<p>' + (d.level === '신강' || d.level === '극신강'
        ? '기운이 강해 짧게 몰아치는 방식이 잘 맞습니다. 25~30분 집중 후 반드시 5분을 쉬게 하세요. 쉬는 시간을 빼면 다음 블록의 효율이 급격히 떨어집니다.'
        : d.level === '중화'
          ? '기복이 적어 30~40분 블록을 안정적으로 유지할 수 있습니다. 대신 하루의 총량을 정해 두지 않으면 늘어지기 쉬우니 “오늘 2블록”처럼 끝을 정해 주세요.'
          : '집중의 지속 시간이 짧고 환경에 민감합니다. 15~20분 블록을 여러 번 나누고, 블록 사이에 좋아하는 활동을 넣어 주세요. 억지로 앉혀 두면 효율이 급락합니다.') + '</p>' +
      '<p class="small"><b>이 아이에게 맞는 블록:</b> ' + b1.rhythm + '</p>' +
      '<div class="kpi-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">' +
      '<div class="kpi"><span class="k">몰입이 잘 되는 시간대</span><span class="v" style="font-size:16px">' + X.env.time.label + '</span><span class="d">' + X.env.time.hint + '</span></div>' +
      '<div class="kpi"><span class="k">집중을 깨는 가장 큰 적</span><span class="v" style="font-size:16px">' + (d.over.length ? OH[d.over[0]].key + '(' + OH[d.over[0]].hanja + ') 과다' : '주변 소음') + '</span><span class="d">' + (d.over.length ? '이 기운이 넘치면 ' + C.ELEM[d.over[0]].stress : '소리가 많은 환경에서는 짧게 나눠 공부하세요.') + '</span></div>' +
      '</div></div>';

    return chapter('02', '타고난 두뇌 타입 & 몰입 스위치',
      '십성(十星)으로 찾는 가장 편한 배움의 통로와 집중 ON/OFF 조건', body);
  }

  /* ------------------------------ 03장 ------------------------------ */

  function ch3(X) {
    const d = X.d;
    const self = clamp(Math.round(38 + d.g.bigyeop * 5 + d.g.inseong * 4 + (d.level === '신강' ? 5 : 0) + (d.g.gwanseong <= 1 ? 4 : 0)), 20, 96);
    const academy = clamp(Math.round(36 + d.g.gwanseong * 5 + d.g.jaeseong * 3 + (d.level === '신약' ? 6 : 0) + (d.g.inseong >= 3 ? 4 : 0)), 20, 96);
    const tutor = clamp(Math.round(34 + d.g.inseong * 5 + d.g.jaeseong * 2 + (d.sip[9] >= 2 ? 5 : 0) + (d.g.siksang >= 3 ? 3 : 0)), 20, 96);
    const best = [['혼자 공부', self], ['학원', academy], ['과외', tutor]].sort(function (a, b) { return b[1] - a[1]; })[0];
    const rec = {
      '혼자 공부': '혼자서 해내는 힘이 더 큰 아이입니다. 학원에 보내기 전에 “스스로 계획표를 짜고 지키는 것”을 먼저 연습시키세요. 학원은 부족한 한 과목만 보조로 쓰는 편이 좋습니다.',
      '학원': '여럿이 함께 배우고 규칙이 있을 때 집중이 잘 되는 아이입니다. 다만 학원 숙제에 치여 자기 복습 시간이 사라지지 않도록 주 2회 이하로 시작하세요.',
      '과외': '설명을 곱씹고 질문하는 1:1 방식이 잘 맞는 아이입니다. 선생님과의 신뢰가 성적을 바꾸므로, 바꾸지 말고 오래 가는 사람을 골라 주세요.'
    }[best[0]];

    let body = '<div class="card"><h4 class="card-h"><span class="ico">🏫</span>혼공 · 학원 · 과외 적합도</h4>' +
      '<p class="small">비겁(比劫)·인성(印星)·관성(官星)의 비중과 신강·신약을 함께 계산했습니다. 점수는 “이 아이가 힘을 덜 쓰고 성과를 내는 방식”의 상대값입니다.</p>' +
      meter('혼자 공부 (자기주도)', self, '/100') +
      meter('학원 (집단·규칙)', academy, '/100') +
      meter('과외 (1:1·설명)', tutor, '/100') +
      '<div class="callout" style="margin-top:12px"><span class="co-h">정운의 권장 — ' + best[0] + ' ' + best[1] + '점</span>' + rec + '</div>' +
      '<p class="small" style="margin-top:8px">' + (self >= 70 && academy >= 70 ? '다만 두 방식의 점수가 모두 높습니다. 학원은 한 과목, 나머지는 혼자 — 이렇게 나눠도 좋습니다.' : '중요한 것은 방식보다 “이번 주에 무엇을 끝낼지”를 아이가 말하게 하는 것입니다.') + '</p></div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">📓</span>과목별 공략법 — ' + X.stageInfo.name + ' 기준</h4>' +
      '<p class="small">' + X.stageInfo.subjectNote + '</p>' +
      '<table class="table"><thead><tr><th>과목</th><th>이 아이에게 맞는 방식</th><th>왜</th></tr></thead><tbody>' +
      C.SUBJECT[X.stageKey].map(function (s) {
        return '<tr><td><b>' + s.k + '</b></td><td>' + s.way + '</td><td class="small">' + s.why + '</td></tr>';
      }).join('') +
      '</tbody></table>' +
      '<p class="small" style="margin-top:10px"><b>이 사주에 맞춘 한 가지 더:</b> ' + subjectExtra(d) + '</p></div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🪴</span>집중이 오래가는 공부 환경</h4>' +
      '<table class="table"><tbody>' +
      '<tr><th>책상 방향</th><td>' + OH[X.d.yong].dir + '(' + OH[X.d.yong].dirH + ') 방향 — ' + X.env.env.place + '. ' + X.env.key + '(' + X.env.hanja + ') 기운이 머리를 맑게 합니다.</td></tr>' +
      '<tr><th>색</th><td>' + X.env.env.color + ' 계열로 통일하면 마음이 정돈됩니다.</td></tr>' +
      '<tr><th>소품</th><td>' + X.env.env.item + '</td></tr>' +
      '<tr><th>소리</th><td>' + (d.oh[4] >= 3 ? '조용한 환경에서 가장 깊어집니다. 백색소음이나 조용한 음악을 활용하세요.'
        : d.oh[1] >= 3 ? '너무 조용한 방보다 생활 소리가 있는 편이 집중에 낫습니다.'
          : d.oh[3] >= 3 ? '소음을 차단하는 이어폰이나 정리된 환경이 도움이 됩니다.'
            : '낮은 생활 소리가 오히려 안정적입니다.') + '</td></tr>' +
      '<tr><th>피할 것</th><td>' + (d.oh[2] >= 4 ? '책상 위 물건이 많으면 집중이 흐려집니다. 서랍에 넣고 눈앞은 비워 두세요.' : '침대와 책상을 붙여 두면 눕고 싶어집니다. 최소 한 뼘은 떼어 주세요.') + '</td></tr>' +
      '</tbody></table></div>';

    return chapter('03', '과목별 공략법 & 학습 환경 적합도',
      '국어·영어·수학·예체능을 이 아이의 결로 푸는 방법', body);
  }

  function subjectExtra(d) {
    if (d.g.inseong >= 3) return '설명을 들은 뒤 <b>빈 종이에 스스로 다시 그려 보는 시간</b>을 꼭 넣으세요. 인성(印星)이 강한 아이는 “정리한 만큼” 실력이 됩니다.';
    if (d.g.siksang >= 3) return '배운 것을 <b>부모에게 5분 설명하기</b>를 매일 하세요. 식상(食傷)이 강한 아이는 말로 꺼낼 때 이해가 완성됩니다.';
    if (d.g.gwanseong >= 3) return '과목마다 <b>“무엇을 외우고 무엇을 이해할지”를 구분해 표시</b>하세요. 관성(官星)이 강한 아이는 기준이 분명할 때 안심합니다.';
    if (d.g.jaeseong >= 3) return '실생활 숫자로 바꿔 보세요. 용돈·할인·거리 계산이 수학을 “쓸모 있는 것”으로 바꿉니다.';
    return '하루 한 번 <b>스스로 고른 문제 1개</b>를 풀게 하세요. 선택권이 생기면 집중이 붙습니다.';
  }

  /* ------------------------------ 04장 ------------------------------ */

  function ch4(X) {
    const d = X.d, g = X.stageInfo;
    const routine = g.routine;
    const noon = X.env.time;

    let body = '<div class="split">' +
      card('하루 골든타임 — ' + noon.label,
        '<p>' + noon.hint + '</p>' +
        '<p class="small">용신(用神) ' + X.env.key + '(' + X.env.hanja + ')의 기운이 살아나는 시간대입니다. 어려운 과목·새 단원은 이 시간에 두고, 쉬운 복습은 남는 시간에 배치하세요.</p>' +
        '<div class="callout info" style="margin-top:10px"><span class="co-h">피해야 할 시간</span>' + (d.oh[4] >= 3 ? '늦은 밤 11시 이후 — 수(水)가 강해 생각만 많아지고 잠이 얕아집니다.' : d.oh[1] >= 3 ? '식후 바로 — 몸이 나른해집니다. 10분 움직인 뒤 시작하세요.' : '저녁 늦은 시간 — 집중보다 습관으로 버티는 시간입니다. 30분을 넘기지 마세요.') + '</div>', '⏰') +
      card('이 시기의 공부 블록 — ' + g.block,
        '<p>' + g.lead + '</p>' +
        '<p class="small"><b>하루 권장:</b> ' + g.block + ' 집중 블록 ' + (X.stageKey === 'teen2' ? '3~4회' : X.stageKey === 'teen1' ? '2~3회' : '2회') + ', 블록 사이 ' + (X.stageKey === 'baby' ? '자유 놀이' : '5~10분 휴식') + '.</p>' +
        '<p class="small">' + (d.level === '신강' ? '기운이 강한 아이는 짧고 강한 블록이 맞습니다. 길게 늘어놓으면 후반부 효율이 뚝 떨어집니다.' : '한 번에 오래 앉기보다 나눠서 반복하는 편이 이 아이에게 유리합니다.') + '</p>', '📚') +
      '</div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🗓️</span>하루 루틴 설계 — ' + g.grade + '</h4>' +
      '<table class="table"><thead><tr><th>시간</th><th>할 일</th><th>포인트</th></tr></thead><tbody>' +
      routine.map(function (r) {
        return '<tr><td><b>' + r.t + '</b></td><td>' + r.w + '</td><td class="small">' + r.p + '</td></tr>';
      }).join('') +
      '</tbody></table></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('시험 대비 3단 루틴', '<ol>' +
        '<li><b>D-7:</b> 범위를 단원별로 나눠 “이번 주에 끝낼 것”만 정합니다. 새 교재는 시작하지 않습니다.</li>' +
        '<li><b>D-3:</b> 틀린 문제만 다시 풉니다. 맞힌 문제를 또 푸는 것은 시간 낭비입니다.</li>' +
        '<li><b>D-1:</b> 암기 카드와 오답 노트만 봅니다. 밤 12시 전에 잠자리에 듭니다.</li>' +
        '<li><b>당일:</b> 시험 전 10분은 새로운 내용 대신 “이미 아는 것”을 훑습니다.</li>' +
        '</ol>' +
        '<p class="small">' + (d.g.gwanseong >= 3 ? '이 아이는 평가 기준이 분명할 때 안심합니다. 채점 기준을 함께 읽어 주세요.' : '이 아이는 압박에 약하므로 “결과보다 과정”을 먼저 말해 주세요.') + '</p>', '📝') +
      card('암기와 복습의 기술', '<p><b>암기:</b> ' + memorizeBySip(d) + '</p>' +
        '<p><b>복습 주기:</b> 배운 날 → 1일 뒤 → 3일 뒤 → 7일 뒤 → 14일 뒤. 각 5분이면 충분합니다.</p>' +
        '<p class="small">' + (X.badge.badge.study) + '</p>', '🔁') +
      '</div>';

    body += '<div class="callout"><span class="co-h">집중을 살리는 3가지 장치</span>' +
      '① 시작을 5분으로 낮추기(타이머) ② 끝난 블록을 눈에 보이게 지우기 ③ 부모는 결과가 아니라 “시작한 것”을 먼저 알아주기. ' +
      (d.g.gwanseong <= 1 ? '특히 규칙을 강요하기보다 아이가 정한 규칙을 지켜 주는 경험이 필요합니다.' : '규칙은 아이와 함께 정할 때 오래갑니다.') + '</div>';

    return chapter('04', '하루 골든타임 & 시험·암기·복습 루틴',
      '언제, 얼마나, 어떻게 앉힐 것인가 — 시간 설계', body);
  }

  function memorizeBySip(d) {
    const top = d.topSip[0].i;
    if (top === 8 || top === 9) return '읽고 → 책을 덮고 → 내 말로 설명하기. 설명이 막히면 그 부분만 다시 읽습니다.';
    if (top === 2 || top === 3) return '노래·리듬·그림으로 바꿔 보세요. 말하고 움직이며 외우면 오래 남습니다.';
    if (top === 4 || top === 5) return '숫자·표·실생활 예로 묶어서 외우세요. “왜 필요한지”가 붙으면 기억이 오래갑니다.';
    if (top === 6 || top === 7) return '기준을 정해 표로 정리하세요. 시험에 나오는 형태로 바꿔 외우면 효율이 높습니다.';
    return '먼저 문제를 풀고 틀린 것만 외우세요. 직접 부딪힌 것이 가장 오래 남습니다.';
  }

  /* ------------------------------ 05장 자미두수 ------------------------------ */

  function ch5(X) {
    if (!X.ziwei) {
      return chapter('05', '자미두수(紫微斗數) 12궁 — 사주와 교차 검증',
        '음력 생일 기준 12궁 명반으로 아이의 복덕·관록·학업을 다시 봅니다',
        '<div class="lock-card"><div class="lk">🗺️</div><h4>자미두수 명반을 세울 수 없습니다</h4>' +
        '<p>음력 변환 데이터 범위(1900-01-31 이후)를 벗어난 날짜입니다. 사주 12장 중 5장만 생략되고 나머지 장은 그대로 열립니다.</p></div>');
    }
    const z = X.ziwei, zf = X.ziweiFacts;
    const d = X.d;
    const board = ziweiBoard(z, zf);

    let body = '<div class="card"><h4 class="card-h"><span class="ico">🗺️</span>12궁 명반 — ' + X.kid + '의 별자리</h4>' +
      '<p class="small">음력 ' + X.chart.lunar.year + '년 ' + X.chart.lunar.month + '월 ' + X.chart.lunar.day + '일' + (X.chart.lunar.leap ? ' (윤달)' : '') +
      ', ' + (X.hasHour ? '태어난 시각 기준' : '시각을 몰라 자시(子時) 기준으로 세운 참고 명반') + '. 명궁 ' + zf.mingP.ganjiKo + ' · ' + zf.ju.ko + ' · 신궁 ' + z.raw.shen.hanja + '. ' +
      (X.hasHour ? '' : '시각을 알면 명궁이 달라질 수 있습니다.') + '</p>' +
      board +
      '<div class="zw-legend"><span><i style="background:rgba(212,175,55,.5)"></i>명궁</span><span><i style="background:rgba(91,134,196,.6)"></i>관록·복덕·재백</span><span><i style="background:rgba(210,102,75,.6)"></i>화기(化忌)</span><span>묘(廟)·왕(旺)·득(得)·리(利)·평(平)·불(不)·함(陷) = 별의 밝기</span></div></div>';

    const first = zf.mingRead[0];
    let body2 = '<div class="split" style="margin-top:12px">' +
      card('명궁(命宮) — 타고난 성격과 중심',
        '<p class="star-line"><b>' + zf.mingText + '</b></p>' +
        (first ? '<p>' + first.nature + '</p><p class="small"><b>배움:</b> ' + first.study + '</p><p class="small"><b>마음:</b> ' + first.emotion + '</p>' : '<p>주성이 비어 있어 대궁(對宮)의 기운으로 읽습니다. 상황에 따라 모습이 달라지는 유연함이 있습니다.</p>') +
        (zf.mingRead[1] ? '<p class="small"><b>함께 앉은 별:</b> ' + zf.mingRead[1].ko + ' — ' + zf.mingRead[1].nature + '</p>' : ''), '🌟') +
      card('관록궁(官祿宮) — 학업과 장래의 자리',
        '<p class="star-line"><b>' + zf.gwanText + '</b></p>' +
        '<p>' + palaceStudyAdvice(z, zf) + '</p>' +
        '<p class="small">' + (zf.gwanP.decadal ? '이 궁의 대한은 ' + zf.gwanP.decadal.from + '~' + zf.gwanP.decadal.to + '세, ' + zf.gwanP.decadal.yearsFrom + '~' + zf.gwanP.decadal.yearsTo + '년입니다. 학업이 직업으로 이어지는 시기입니다.' : '') + '</p>', '🏛️') +
      '</div>';

    body2 += '<div class="split" style="margin-top:12px">' +
      card('복덕궁(福德宮) — 마음의 복과 정서',
        '<p class="star-line"><b>' + zf.bokText + '</b></p>' +
        '<p>' + palaceBokAdvice(z, zf) + '</p>' +
        '<p class="small">복덕궁은 “혼자 있을 때 이 아이가 편안한가”를 보는 자리입니다. 성적보다 이 자리가 먼저 무너지면 공부도 흔들립니다.</p>', '🍀') +
      card('문창(文昌)·문곡(文曲) — 학업의 빛',
        '<p>문창성은 <b>' + (zf.wenchang ? zf.wenchang.palace.palace.ko : '명반에 없음') + '</b>, 문곡성은 <b>' + (zf.wenqu ? zf.wenqu.palace.palace.ko : '명반에 없음') + '</b>에 있습니다. ' +
        (zf.kePalace ? '화과(化科)는 <b>' + zf.keStar.ko + '</b>에 붙어 <b>' + zf.kePalace.palace.ko + '</b>를 비춥니다.' : '') + '</p>' +
        '<p class="small">' + academicAdvice(zf) + '</p>' +
        '<p class="small">' + (X.hasHour ? '' : '※ 시각을 몰라 자시 기준으로 계산한 결과입니다. 실제 명궁은 달라질 수 있습니다.') + '</p>', '📜') +
      '</div>';

    const rows = X.cross;
    body2 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🔍</span>사주 ↔ 자미두수 교차 검증</h4>' +
      '<p class="small">같은 아이를 두 체계로 독립 계산해, 두 명식이 같은 결론을 내는지 확인했습니다. 이것이 이 리포트의 가장 중요한 근거입니다.</p>' +
      '<table class="table cross-table"><thead><tr><th>항목</th><th>사주(四柱)에서는</th><th>자미두수(紫微斗數)에서는</th><th>판정</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + r.label + '</td><td class="small">' + r.saju + '</td><td class="small">' + r.ziwei + '</td>' +
          '<td><span class="cross-badge ' + (r.same ? 'same' : 'diff') + '">' + r.badge + '</span><div class="small" style="margin-top:5px">' + r.verdict + '</div></td></tr>';
      }).join('') +
      '</tbody></table>' +
      '<p class="small" style="margin-top:10px">두 체계가 모두 강하게 말하는 항목은 아이의 확실한 강점입니다. 한쪽만 말하는 항목은 “환경에 따라 달라지는 가능성”으로 읽어 주세요.</p></div>';

    body2 += '<div class="card"><h4 class="card-h"><span class="ico">🧭</span>지금 시기의 대한(大限) — ' + (z.raw.decadal.curAge || '?') + '세</h4>' +
      '<p>' + decadalText(z, X) + '</p>' +
      '<p class="small">대한은 10년 단위의 큰 흐름입니다. 지금의 대한 궁이 아이의 관심사와 고민이 머무는 자리입니다.</p></div>';

    return chapter('05', '자미두수(紫微斗數) 12궁 — 복덕·관록·문창',
      '사주와 자미두수를 교차 검증해 아이의 재능을 두 번 확인합니다', body + body2);
  }

  function ziweiBoard(z, zf) {
    const cells = [];
    const keyPalaces = ['관록궁', '복덕궁', '재백궁'];
    z.raw.palaceList.forEach(function (p) {
      const pos = window.ZiweiEngine.GRID_POS[p.branch];
      const isKey = keyPalaces.indexOf(p.palace.ko) >= 0;
      const ji = p.majors.some(function (m) { return m.mutagen === '忌'; });
      const majors = p.majors.length
        ? p.majors.map(function (m) { return '<span>' + m.ko + (m.brightness ? '<em>' + m.brightness.hanja + '</em>' : '') + '</span>'; }).join('<i class="zc-sep">·</i>')
        : '<span class="zc-none">대궁(對宮) 별로 읽음</span>';
      const minors = p.minors.slice(0, 5).map(function (m) { return m.ko; }).join(' ');
      cells.push('<div class="zw-cell' + (p.isMing ? ' is-ming' : '') + (isKey ? ' is-key' : '') + (ji ? ' is-ji' : '') + '" style="grid-row:' + pos[0] + ';grid-column:' + pos[1] + '">' +
        '<div class="zc-top"><span class="zc-name">' + (p.isMing ? '<b class="zc-flag">★</b> ' : '') + p.palace.ko + '</span><span class="zc-gz">' + p.ganjiKo + '</span></div>' +
        '<div class="tc-body"><div class="zc-major">' + majors + '</div>' + (minors ? '<div class="zc-minor">' + minors + '</div>' : '') + '</div>' +
        '<div class="zc-dec">' + (p.decadal ? p.decadal.from + '~' + p.decadal.to + '세' : '') + '</div></div>');
    });
    const center = '<div class="zw-center"><span class="zc-title">' + z.raw.year.ko + '년 · ' + zf.ju.ko + '</span>' +
      '<span class="zc-info"><b>명궁</b> ' + zf.mingP.ganjiKo + ' · <b>신궁</b> ' + z.raw.shen.hanja + '<br>' +
      '<b>명주</b> ' + z.raw.soul.ko + ' · <b>신주</b> ' + z.raw.body.ko + '<br>' +
      '자미성 ' + z.raw.ziwei.ko + ' · 화록 ' + z.raw.mutagen.lu.ko + '<br>화권 ' + z.raw.mutagen.quan.ko + ' · 화과 ' + z.raw.mutagen.ke.ko + '</span></div>';
    return '<div class="zw-board">' + cells.join('') + center + '</div>';
  }

  function palaceStudyAdvice(z, zf) {
    const p = zf.gwanP;
    const m = (p.majors || [])[0];
    const base = m ? C.STAR[m.name] : null;
    if (!base) return '관록궁이 비어 있어 대궁의 기운을 받습니다. 정해진 진로보다 여러 경험으로 적성을 확인하는 편이 좋습니다.';
    return base.study + ' ' + (p.majors.some(function (x) { return x.mutagen === '忌'; }) ? '다만 화기(化忌)가 함께 있어 “잘해야 한다”는 부담이 생기면 힘들어합니다. 과정을 먼저 칭찬해 주세요.' : '');
  }
  function palaceBokAdvice(z, zf) {
    const p = zf.bokP;
    const m = (p.majors || [])[0];
    const base = m ? C.STAR[m.name] : null;
    if (!base) return '복덕궁이 비어 있어 감정 기복이 적고 담담한 편입니다. 혼자만의 취미를 하나 만들어 주면 마음이 단단해집니다.';
    return base.emotion + ' ' + base.caution;
  }
  function academicAdvice(zf) {
    const hits = [];
    if (zf.wenchang) hits.push('문창(文昌)이 ' + zf.wenchang.palace.palace.ko + '에 있어 ' + (zf.wenchang.palace.palace.ko === '관록궁' ? '학업이 직업으로 이어지는 힘이 좋습니다.' : '배운 것을 글로 정리하는 힘이 있습니다.'));
    if (zf.wenqu) hits.push('문곡(文曲)이 ' + zf.wenqu.palace.palace.ko + '에 있어 말과 글로 표현하는 재능이 있습니다.');
    if (zf.keStar) hits.push('화과(化科)가 ' + zf.keStar.ko + '에 붙어 ' + (zf.kePalace ? zf.kePalace.palace.ko : '') + '에서 명예와 평가가 따릅니다.');
    if (!hits.length) return '문창·문곡이 두드러지지 않아 시험형 재능보다 경험형 재능이 큽니다. 직접 해 보고 배우는 방식이 이 아이에게 맞습니다.';
    return hits.join(' ') + ' 시험·발표·글쓰기에서 이 힘을 쓰게 해 주세요.';
  }
  function decadalText(z, X) {
    const age = z.raw.decadal.curAge;
    if (!age) return '나이를 계산할 수 없어 대한을 읽지 못했습니다.';
    const p = z.raw.palaceList.filter(function (q) { return q.decadal && q.decadal.from <= age && age <= q.decadal.to; })[0];
    if (!p) return '대한 정보를 찾지 못했습니다.';
    const m = (p.majors || [])[0];
    const base = m ? C.STAR[m.name] : null;
    return '지금 ' + age + '세는 <b>' + p.palace.ko + '</b>(' + p.ganjiKo + ', ' + p.decadal.from + '~' + p.decadal.to + '세)의 대한에 있습니다. ' +
      (base ? base.role + '의 기운이 머무는 시기로, ' + base.nature : '주성이 없는 대한으로, 환경의 변화에 따라 결이 달라지는 시기입니다. ') +
      ' 이 시기 아이의 관심사는 ' + p.palace.ko + '의 주제(' + PALACE_DOMAIN[p.palace.ko] + ')로 향합니다. ' +
      (p.majors.some(function (x) { return x.mutagen === '忌'; }) ? '화기(化忌)가 있어 같은 자리에서 맴도는 느낌이 들 수 있습니다. 새로운 자극보다 익숙한 루틴을 지켜 주세요.' : '부모는 이 주제를 존중해 주면 아이가 훨씬 편안해집니다.');
  }

  /* ------------------------------ 06장 진로 ------------------------------ */

  function ch6(X) {
    const top5 = X.tracks.slice(0, 5);
    let body = '<div class="card"><h4 class="card-h"><span class="ico">🎯</span>적성 TOP 5 — 사주가 가리키는 문</h4>' +
      '<p class="small">십성(十星)의 비중과 오행(五行)의 힘, 문창(文昌)·화개(華蓋)·역마(驛馬) 같은 신살까지 함께 계산했습니다. 점수는 절대 평가가 아니라 <b>이 아이 안에서 상대적으로 강한 결</b>입니다.</p></div>';

    body += '<div class="split" style="margin-top:12px">' + top5.map(function (s, i) {
      return '<div class="card track-card' + (i === 0 ? ' top1' : '') + '">' +
        '<div class="track-head"><h4 class="card-h"><span class="ico">' + s.t.ico + '</span>' + s.t.name + '</h4><span class="track-rank">' + (i + 1) + '위</span></div>' +
        meter('적성 지수', s.score, '/100') +
        '<p style="margin-top:8px">' + s.t.desc + '. ' + s.t.why(X.d, X.x) + '</p>' +
        '<p class="small"><b>추천 직업:</b> ' + s.t.jobs + '</p>' +
        '<p class="small"><b>관련 학과:</b> ' + s.t.majors + '</p>' +
        '</div>';
    }).join('') + '</div>';

    body += '<p class="small" style="margin-top:10px;color:var(--muted)">그다음 가능성: ' +
      X.tracks.slice(5).map(function (s) { return s.t.name + ' ' + s.score; }).join(' · ') + '</p>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">⚠️</span>주의할 진로 함정 3가지</h4>' +
      '<ol class="rank-list">' + X.traps.map(function (t) {
        return '<li><b>' + t.name + '</b><br>' + t.desc + '<br><span class="small" style="color:var(--gold-light)">→ ' + t.fix + '</span></li>';
      }).join('') + '</ol></div>';

    body += '<div class="callout info"><span class="co-h">진로를 정할 때 부모가 할 일</span>' +
      '직업 이름을 정해 주는 것이 아니라 <b>“이 일을 4주만 겪어 보게”</b> 하는 것입니다. ' +
      X.tracks[0].t.name + ' 계열이라면 관련 도서 1권, 유튜브 3편, 현장 방문 1회면 충분합니다. ' +
      '적성은 머리로 고르는 것이 아니라 몸으로 확인하는 것입니다.</div>';

    return chapter('06', '전공·직업 적성 로드맵 TOP 5 & 진로 함정',
      '사주가 가리키는 다섯 개의 문과, 피해야 할 길', body);
  }

  /* ------------------------------ 07장 5년 ------------------------------ */

  function ch7(X) {
    const years = X.sewoon;
    const best = years.slice().sort(function (a, b) { return b.score - a.score; })[0];
    let body = '<div class="card"><h4 class="card-h"><span class="ico">📅</span>2027~2031 학업·입시 타이밍</h4>' +
      '<p class="small">세운(歲運)의 천간·지지가 아이의 일간(日干)과 맺는 십성, 일지(日支)와의 합·충, 그리고 용신(用神)의 힘을 함께 계산한 “학업 흐름 지수”입니다.</p>' +
      '<div class="year-strip">' + years.map(function (y) {
        return '<div class="year-cell' + (y === best ? ' best' : '') + (y.score < 55 ? ' quiet' : '') + '">' +
          '<span class="y">' + y.year + '</span><span class="g">' + y.ganji + '</span><span class="a">' + y.age + '세 · ' + y.grade + '</span>' +
          '<span class="b"><i style="width:' + y.score + '%"></i></span><span class="t">' + y.label + ' ' + y.score + '</span></div>';
      }).join('') + '</div>' +
      '<div class="chartbox" style="margin-top:14px">' + JW.lineChart({
        id: 'sewoonChart', values: years.map(function (y) { return y.score; }), labels: years.map(function (y) { return String(y.year).slice(2); }),
        height: 200, color: '#e7c568', labelStep: 1, aria: '2027년부터 2031년까지 학업 흐름 지수',
        marks: [{ i: years.findIndex(function (y) { return y.year === best.year; }), label: '최고점' }]
      }) + '<p class="chart-cap">세운 기반 학업 흐름 지수 (상대값)</p></div></div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🧭</span>한 해 한 해, 무엇을 준비할까</h4>' +
      '<table class="table"><thead><tr><th>해</th><th>간지·십성</th><th>학업 흐름</th><th>부모가 할 일</th></tr></thead><tbody>' +
      years.map(function (y) {
        return '<tr><td><b>' + y.year + '</b><br><span class="small">' + y.grade + '</span></td>' +
          '<td>' + y.ganji + '(' + y.ganjiKo + ')<br><span class="small">' + y.stemSip + '·' + y.branchSip + '</span></td>' +
          '<td class="small">' + y.text + '</td>' +
          '<td class="small">' + y.tip + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('가장 힘을 받는 해 — ' + best.year + '년 (' + best.age + '세)',
        '<p>' + best.year + '년은 ' + best.ganji + '(' + best.ganjiKo + ')의 기운으로 <b>' + best.label + '</b> 구간입니다. ' + best.text + '</p>' +
        '<p class="small">이 해에는 새로운 시도(대회·자격·동아리·유학 준비)를 하나 시작하기 좋습니다. 반대로 무리한 목표를 여러 개 두면 힘이 분산됩니다.</p>', '🌟') +
      card('입시 전환기 체크',
        '<p>' + transitionText(X) + '</p>' +
        '<p class="small">전환기(초→중, 중→고, 고→대)에는 새로운 환경에 적응하느라 성적이 흔들리는 것이 정상입니다. 이 시기의 하락을 실력 하락으로 해석하지 마세요.</p>', '🚪') +
      '</div>';

    return chapter('07', '2027~2031년 5년 학업·입시·전환기 캘린더',
      '세운(歲運)으로 읽는 5년의 흐름과 부모의 준비', body);
  }

  function transitionText(X) {
    const age = CURRENT_YEAR - X.chart.solar.y;
    if (age <= 6) return '아직 입학 전입니다. 2027~2031년 사이 초등 입학과 저학년 생활이 시작됩니다. 이 시기는 성적보다 <b>학교 가는 것을 즐거워하는 경험</b>이 가장 중요합니다.';
    if (age <= 9) return '초등 저학년입니다. 2027~2031년에 고학년으로 올라가며 공부의 양이 늘어납니다. 지금의 “매일 20분” 습관이 그때 큰 차이를 만듭니다.';
    if (age <= 12) return '초등 고학년입니다. 2027~2029년 사이 중학교에 진입합니다. 중학교 첫 학기는 환경 적응이 우선이므로, 성적보다 생활 리듬을 먼저 잡아 주세요.';
    if (age <= 15) return '중학생입니다. 2027~2031년에 고등학교 진학과 첫 모의고사를 지납니다. 고1 첫 학기의 내신이 3년을 좌우하므로, 전환기 루틴을 미리 만들어 두세요.';
    return '고등학생입니다. 2027~2031년에 수능과 대학 진학을 지납니다. 입시는 실력보다 <b>리듬과 멘탈</b>이 승부처입니다. 이 리포트의 9장(위기 신호)을 꼭 함께 보세요.';
  }

  /* ------------------------------ 08장 자존감 ------------------------------ */

  function ch8(X) {
    const d = X.d, st = C.STEM[d.dayStem];
    let body = '<div class="split">' +
      card('이 아이에게 힘이 되는 말 3가지', '<ol>' + st.praise.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        '<p class="small">' + josa(X.kid, '은/는') + ' ' + C.STEM[d.dayStem].line + josa(C.STEM[d.dayStem].line, '을/를') + ' 가진 아이입니다. 이 결을 알아봐 주는 말이 가장 깊이 닿습니다.</p>', '💬') +
      card('절대 피해야 할 말 3가지', '<ol>' + st.avoid.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        '<p class="small">같은 뜻이라도 말이 틀어지면 이 아이는 “내가 부족하다”로 받아들입니다. 문장을 바꾸는 것만으로도 관계가 달라집니다.</p>', '🚫') +
      '</div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🏅</span>칭찬의 공식 — 행동 · 영향 · 느낌</h4>' +
      '<ol>' + C.PRAISE_FORMULA.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<div class="callout"><span class="co-h">오늘 쓸 수 있는 예시</span>' +
      '“' + josa(X.kid, '이/가') + ' 오늘 숙제를 먼저 꺼냈구나. 그래서 저녁에 같이 놀 시간이 생겼어. 엄마는 네가 스스로 하는 모습이 참 좋았어.”</div>' +
      '<p class="small" style="margin-top:8px">' + X.stageInfo.praise + '</p></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('감정 케어 — 이 아이가 지칠 때',
        '<p>' + (d.over.length ? OH[d.over[0]].key + '(' + OH[d.over[0]].hanja + ') 기운이 넘쳐 ' + C.ELEM[d.over[0]].stress : (d.missing.length ? OH[d.missing[0]].key + '(' + OH[d.missing[0]].hanja + ') 기운이 부족해 ' + C.ELEM[d.missing[0]].stress : '기운이 고르게 퍼져 있어 큰 기복은 없지만, 조용한 회복 시간이 필요합니다.')) + '</p>' +
        '<p class="small"><b>회복 루틴:</b> ' + recoveryText(X) + '</p>' +
        '<p class="small"><b>몸의 신호:</b> ' + (d.over.length ? OH[d.over[0]].organ + ' 쪽으로 먼저 피로가 옵니다.' : '잠과 식사가 흐트러지면 마음이 먼저 흔들립니다.') + '</p>', '💗') +
      card('자존감을 지키는 3가지 약속',
        '<ol><li>결과가 아니라 <b>시도한 행동</b>을 먼저 말한다.</li>' +
        '<li>실수했을 때 “괜찮아”보다 <b>“다음엔 어떻게 할까?”</b>를 함께 찾는다.</li>' +
        '<li>하루에 한 번, 아이가 말한 것을 <b>끝까지 듣고 요약</b>해 준다.</li></ol>' +
        '<p class="small">이 세 가지는 성적보다 오래 남습니다. ' + josa(X.kid, '이/가') + ' 어른이 되어 기억하는 부모의 모습은 점수가 아니라 이 순간들입니다.</p>', '🤝') +
      '</div>';

    return chapter('08', '자존감·감정 케어 & 부모 칭찬 치트키',
      '힘이 되는 말 3문장, 절대 금지어 3문장, 회복 루틴', body);
  }

  function recoveryText(X) {
    const d = X.d;
    if (d.g.inseong >= 3) return '혼자 조용히 책을 읽거나 정리하는 30분을 주세요. 사람과 떨어져 있어야 회복됩니다.';
    if (d.g.siksang >= 3) return '몸을 움직이거나 말로 풀어내게 하세요. 그림·일기·노래도 좋습니다.';
    if (d.g.bigyeop >= 3) return '좋아하는 친구와 짧게 놀게 하세요. 혼자 두면 생각이 커집니다.';
    if (d.g.jaeseong >= 3) return '용돈 기입장이나 계획표를 함께 정리해 보세요. 통제감이 생기면 마음이 안정됩니다.';
    return '잠을 먼저 지켜 주세요. 이 아이는 잠이 부족하면 감정이 먼저 무너집니다.';
  }

  /* ------------------------------ 09장 사춘기 ------------------------------ */

  function ch9(X) {
    const g = X.stageInfo;
    const d = X.d;
    let body = '<div class="card"><h4 class="card-h"><span class="ico">🌪️</span>' + X.stageInfo.name + ' — 이 시기에 무엇이 일어나나</h4>' +
      '<p>' + g.puberty + '</p>' +
      '<p class="small">' + (X.stageKey === 'baby' || X.stageKey === 'child1' ? '아직 사춘기는 아니지만, 지금의 반응 방식이 사춘기의 문을 결정합니다.' : '사춘기는 반항이 아니라 “자기 것을 만들려는 과정”입니다. 부모의 말이 줄어드는 만큼 아이의 생각이 자랍니다.') + '</p></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('위기 신호 3가지 — 이 아이에게서 먼저 나타나는 것',
        '<ol>' +
        '<li>' + signalText(X, 0) + '</li>' +
        '<li>' + signalText(X, 1) + '</li>' +
        '<li>' + signalText(X, 2) + '</li>' +
        '</ol>' +
        '<p class="small">신호는 “말 안 듣는 것”이 아니라 <b>평소와 달라진 것</b>입니다. 잠·식사·말수·방 정리 중 하나가 갑자기 달라지면 살펴보세요.</p>', '🚨') +
      card('부모 대처 매뉴얼 — 5단계',
        '<ol>' +
        '<li><b>멈추기:</b> 화가 올라오면 6초 멈춥니다. 이 아이는 부모의 감정을 그대로 흡수합니다.</li>' +
        '<li><b>이름 붙이기:</b> “지금 속상한 거지?”라고 감정을 말해 줍니다.</li>' +
        '<li><b>질문 줄이기:</b> “왜”대신 “무슨 일이었어”로 바꿉니다.</li>' +
        '<li><b>선택 주기:</b> “지금 할래, 10분 뒤에 할래?”처럼 두 가지를 줍니다.</li>' +
        '<li><b>회복 약속:</b> 화가 난 뒤 반드시 “다시 이야기하자”로 끝냅니다.</li>' +
        '</ol>', '🧯') +
      '</div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('이 아이에게 절대 하지 말아야 할 두 가지',
        '<ul>' +
        '<li><b>사람들 앞에서 지적하기</b> — ' + (d.sip[6] + d.sip[7] >= 3 ? '관성(官星)이 강해 체면에 민감합니다. 창피를 주면 오래 닫힙니다.' : '자존심이 상하는 말은 오래 기억합니다.') + '</li>' +
        '<li><b>형제·친구와 비교하기</b> — ' + (d.g.bigyeop >= 3 ? '비겁(比劫)이 강해 비교에 민감하게 반응합니다.' : '비교는 동기가 아니라 상처로 남습니다.') + '</li>' +
        '</ul>', '🚧') +
      card('대화를 다시 여는 3단계',
        '<ol><li><b>먼저 사과:</b> 부모가 말을 높였다면 “그건 내가 심했어”를 먼저 말합니다.</li>' +
        '<li><b>같이 하기:</b> 눈을 마주 보는 대화 대신 함께 걷기·설거지·운전을 이용합니다.</li>' +
        '<li><b>짧게 끝내기:</b> 10분을 넘기지 않습니다. 다음 대화를 남겨 두는 것이 중요합니다.</li></ol>' +
        '<p class="small">' + (X.stageKey === 'teen2' ? '입시 시기에는 “공부 이야기”를 30분 중 5분으로 줄이세요. 나머지 25분이 관계를 살립니다.' : '이 시기의 대화는 내용보다 “옆에 있어 준 시간”이 기억에 남습니다.') + '</p>', '🚪') +
      '</div>';

    return chapter('09', '사춘기·반항기 · 슬럼프 위기 신호와 대처',
      X.stageInfo.name + ' 시기에 이 아이에게 나타나는 신호와 부모의 대응', body);
  }

  function signalText(X, i) {
    const d = X.d;
    const common = [
      '말수가 갑자기 줄고 방문을 닫아요.',
      '평소 좋아하던 것에 흥미를 잃어요.',
      '잠이 늦어지거나 아침에 일어나기 힘들어해요.',
      '성적보다 “나니까 안 돼”라는 말을 자주 해요.',
      '친구 이야기를 더 이상 하지 않아요.'
    ];
    if (i === 0) {
      if (d.g.inseong >= 3) return '혼자 있는 시간이 갑자기 늘고, 물어보면 “몰라”로 끝나요. 생각이 많아진 신호입니다.';
      if (d.g.siksang >= 3) return '말이 거칠어지고 반말·짜증이 늘어요. 감정이 앞서는 신호입니다.';
      if (d.g.gwanseong >= 3) return '“잘해야 하는데”를 반복하고 시험을 피하려 해요. 부담이 커진 신호입니다.';
      if (d.g.bigyeop >= 3) return '친구 문제로 기분이 급격히 흔들리고 학교 가기를 싫어해요.';
      return '갑자기 무기력해지고 하던 일을 미뤄요. 에너지가 바닥난 신호입니다.';
    }
    return common[(i + X.chart.dayMaster.stem) % common.length];
  }

  /* ------------------------------ 10장 친구·경제 ------------------------------ */

  function ch10(X) {
    const f = C.FRIEND[X.friendType], f2 = X.friendType2 ? C.FRIEND[X.friendType2] : null;
    const m = X.money;
    let body = '<div class="split">' +
      card('교우 관계 — ' + f.name + ' ' + f.emoji,
        '<p>' + f.desc + '</p>' +
        '<p class="small"><b>놀이:</b> ' + f.play + '</p>' +
        '<p class="small"><b>부모 팁:</b> ' + f.tip + '</p>' +
        (f2 ? '<p class="small"><b>두 번째 결:</b> ' + f2.name + ' — ' + f2.desc + '</p>' : ''), '👥') +
      card('친구 관계를 넓히는 3가지',
        '<ol>' + friendTips(X).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        '<p class="small">' + (X.x.yeokma ? '역마(驛馬)의 기운이 있어 새로운 곳에서 만나는 친구가 오래갑니다. 동네·학교 밖 활동을 하나 열어 주세요.' : '이 아이는 친구 수보다 깊이를 중요하게 여깁니다. 넓히라고 재촉하지 마세요.') + '</p>', '🌉') +
      '</div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🪙</span>경제·용돈 기질 — ' + m.name + '</h4>' +
      '<p>' + m.desc + '</p>' +
      '<p class="small"><b>주의:</b> ' + m.watch + '</p>' +
      '<p class="small"><b>정운의 처방:</b> ' + m.plan + '</p>' +
      '<p class="small">' + X.stageInfo.economy + '</p></div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">💳</span>이 시기의 용돈 설계</h4>' +
      '<table class="table"><thead><tr><th>구분</th><th>비율</th><th>이 아이에게 맞는 운용</th></tr></thead><tbody>' +
      '<tr><td><b>쓸 돈</b></td><td>50%</td><td class="small">한 달 예산 안에서 스스로 고르게 하세요. 초과하면 다음 달에서 빼는 규칙을 지켜 주세요.</td></tr>' +
      '<tr><td><b>모을 돈</b></td><td>30%</td><td class="small">' + (X.money.name.indexOf('편재') >= 0 ? '목표 물건을 정해 3개월 모으기. 중간에 확인하는 날을 정해 주세요.' : '통장에 넣고 잔액을 함께 확인하기. 눈에 보이는 숫자가 동기를 만듭니다.') + '</td></tr>' +
      '<tr><td><b>나눌 돈</b></td><td>20%</td><td class="small">' + (X.d.g.bigyeop >= 3 ? '친구·가족에게 쓰는 경험이 이 아이의 리더십을 단단하게 만듭니다.' : '작은 기부나 선물로 “쓰는 기쁨”을 경험하게 하세요.') + '</td></tr>' +
      '</tbody></table>' +
      '<p class="small" style="margin-top:9px">첫 용돈은 ' + (X.stageKey === 'baby' ? '6세 전후, 하루 500원부터' : X.stageKey === 'child1' ? '초등 1학년, 주 1,000~3,000원' : X.stageKey === 'child2' ? '초등 4학년, 월 1만 원 안팎' : X.stageKey === 'teen1' ? '중학생, 월 3만 원 안팎' : '고등학생, 월 5만 원 안팎') + '이 적당합니다. 금액보다 “정해진 날에 정해진 만큼”이 중요합니다.</p></div>';

    return chapter('10', '교우 관계 스타일 & 어릴 때 잡는 경제·용돈 습관',
      '리더형·참모형·독립형으로 보는 친구 관계, 재물 기질과 용돈 설계', body);
  }

  function friendTips(X) {
    const d = X.d;
    const base = [];
    if (X.friendType === 'leader') base.push('규칙을 정할 때 “왜 이 규칙이 필요할까”를 함께 이야기하면 리더십이 깊어집니다.');
    else if (X.friendType === 'advisor') base.push('친구 고민을 들을 때 “해결”보다 “그랬구나”를 먼저 말하게 하세요.');
    else base.push('관심사를 함께하는 친구가 한 명만 있어도 충분합니다. 넓히라고 재촉하지 마세요.');
    if (d.g.siksang >= 3) base.push('말이 앞서 친구를 다치게 할 수 있어요. “말하기 전에 한 번 숨 쉬기”를 놀이로 익히세요.');
    else base.push('속마음을 말로 꺼내는 연습이 필요해요. 저녁에 “오늘 고마웠던 사람”을 하나 말하게 하세요.');
    base.push('갈등이 생겼을 때 부모가 대신 해결하지 말고, “네가 먼저 뭐라고 말해 볼래?”로 한 문장만 연습시키세요.');
    return base;
  }

  /* ------------------------------ 11장 부모 궁합 ------------------------------ */

  function ch11(X) {
    if (!X.parent) {
      return chapter('11', '엄마·아빠와의 소통 궁합 (보너스)',
        '부모 명식과 아이 명식을 교차하면 이 장이 열립니다',
        '<div class="lock-card"><div class="lk">🔐</div><h4>부모 생년월일을 넣으면 열리는 보너스</h4>' +
        '<p>엄마 또는 아빠 한 분의 생년월일시를 입력하면, 두 사람의 명식을 교차해 <b>천간합·일지합충·오행 상생상극·용신 보완</b>을 계산합니다. 갈등 트리거와 맞춤 대화법, 엄마·아빠의 역할 분담까지 이 장에서만 볼 수 있습니다.</p>' +
        '<button type="button" class="lk-btn" id="openParent">부모 정보 입력하러 가기</button></div>');
    }
    const p = X.parent;
    const pc = p.chart;
    const pd = JW.derive(pc);
    const kd = X.d;
    const rel = p.analysis;

    let body = '<div class="card"><h4 class="card-h"><span class="ico">👪</span>' + esc(p.label) + '와 ' + esc(X.kid) + '의 명식</h4>' +
      '<div class="duo-chart">' +
      '<div class="duo-col"><h5><b>' + esc(p.label) + '</b> ' + (p.name ? esc(p.name) : '') + ' · ' + pc.birthLabel.solar + '</h5>' + miniPillars(pc, 'p') + '</div>' +
      '<div class="duo-col"><h5><b>' + esc(kidPlain(X.chart)) + '</b> · ' + X.chart.birthLabel.solar + '</h5>' + miniPillars(X.chart, 'k') + '</div>' +
      '</div>' +
      '<div class="rel-tag-row">' + rel.tags.map(function (t) { return '<span class="rel-tag ' + t.tone + '">' + t.label + '</span>'; }).join('') + '</div>' +
      '<div class="temp-meter"><div class="tm-top"><span>부모-자녀 소통 온도</span><b>' + rel.score + '점</b></div>' +
      '<div class="temp-track"><div class="temp-fill" style="width:' + rel.score + '%"></div></div>' +
      '<p class="small" style="margin-top:6px">' + rel.summary + '</p></div></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('두 사람 사이의 결 — ' + rel.headline,
        '<p>' + rel.elements + '</p>' +
        '<p class="small">' + rel.stems + '</p>' +
        '<p class="small">' + rel.branches + '</p>' +
        '<p class="small">' + rel.yong + '</p>', '🪢') +
      card('갈등 트리거 3가지',
        '<ol class="rank-list">' + rel.triggers.map(function (t) { return '<li><b>' + t.h + '</b><br>' + t.d + '</li>'; }).join('') + '</ol>', '⚡') +
      '</div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">💬</span>' + esc(p.label) + '가 ' + esc(X.kid) + '에게 쓰면 좋은 말</h4>' +
      '<div class="split">' +
      '<div><p class="small" style="color:var(--muted)">이 관계에서 특히 힘이 되는 문장</p><ol>' +
      rel.phrases.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></div>' +
      '<div><p class="small" style="color:var(--muted)">이 관계에서 특히 조심할 문장</p><ol>' +
      rel.avoid.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></div>' +
      '</div>' +
      '<div class="callout"><span class="co-h">대화 순서</span>' + rel.order + '</div></div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🧩</span>엄마·아빠 역할 분담 가이드</h4>' +
      '<table class="table"><thead><tr><th>역할</th><th>누가 잘할 수 있나</th><th>이유</th></tr></thead><tbody>' +
      '<tr><td><b>칭찬과 격려</b></td><td>' + rel.role.praise.who + '</td><td class="small">' + rel.role.praise.why + '</td></tr>' +
      '<tr><td><b>규칙과 한계</b></td><td>' + rel.role.rule.who + '</td><td class="small">' + rel.role.rule.why + '</td></tr>' +
      '<tr><td><b>공부 코칭</b></td><td>' + rel.role.study.who + '</td><td class="small">' + rel.role.study.why + '</td></tr>' +
      '<tr><td><b>놀이와 회복</b></td><td>' + rel.role.play.who + '</td><td class="small">' + rel.role.play.why + '</td></tr>' +
      '</tbody></table>' +
      '<p class="small" style="margin-top:9px">한 사람이 모든 역할을 하려 하면 반드시 한쪽이 무너집니다. 부모가 둘이라면 <b>역할을 나누고 서로의 방식을 존중</b>하는 것만으로 아이의 불안이 줄어듭니다.</p></div>';

    return chapter('11', '엄마·아빠와의 소통 궁합 (보너스)',
      esc(p.label) + ' 명식 × ' + esc(X.kid) + ' 명식 — 교차 계산', body);
  }

  function miniPillars(chart, pre) {
    return '<div class="mini-pillars">' + chart.pillars.map(function (p, i) {
      if (!p || p.unknown) return '<div class="mini-pillar"><small>' + (p ? p.label : '') + '</small><em style="color:#6d7482">?</em><span>모름</span></div>';
      const s = OH[p.stem.oh], b = OH[p.branch.oh];
      return '<div class="mini-pillar"><small>' + p.label + '</small>' +
        '<em class="oh-' + s.cls + '">' + p.stem.hanja + '</em><em class="oh-' + b.cls + '">' + p.branch.hanja + '</em>' +
        '<span>' + p.stem.hangul + p.branch.hangul + '</span></div>';
    }).join('') + '</div>';
  }

  /* ------------------------------ 12장 미션 + 요약 ------------------------------ */

  function ch12(X) {
    const missions = X.missions;
    let body = card('오늘부터 해볼 부모 실천 미션 5가지',
      '<ol class="mission-list">' + missions.map(function (m) {
        return '<li><div class="ms-h">' + m.h + '</div><div class="ms-d">' + m.d + '</div>' + (m.w ? '<div class="ms-w">✓ ' + m.w + '</div>' : '') + '</li>';
      }).join('') + '</ol>' +
      '<p class="small" style="margin-top:10px">한 번에 다 하지 마세요. <b>1번부터 2주간</b> 해 보고, 자연스러워지면 다음 미션을 더하세요.</p>', '🌱');

    body += '<div class="summary-card" style="margin-top:16px">' +
      '<div class="sc-head"><span class="sc-emoji">' + X.badge.badge.emoji + '</span>' +
      '<div><p class="sc-name">' + X.kid + ' — ' + X.badge.badge.name + '</p><p class="sc-sub">' + X.badge.badge.tag + '</p></div></div>' +
      '<div class="sc-grid">' +
      '<div class="sc-box"><span class="k">핵심 키워드</span><span class="v">' + X.badge.badge.strong.join(' · ') + '</span></div>' +
      '<div class="sc-box"><span class="k">1순위 적성</span><span class="v">' + X.tracks[0].t.name + ' · ' + X.tracks[1].t.name + '</span></div>' +
      '<div class="sc-box"><span class="k">골든타임</span><span class="v">' + X.env.time.label + '</span></div>' +
      '<div class="sc-box"><span class="k">공부 방식</span><span class="v">' + C.BRAIN[X.domSip].t + '</span></div>' +
      '<div class="sc-box"><span class="k">교우·경제</span><span class="v">' + C.FRIEND[X.friendType].name + ' · ' + X.money.name.split(' — ')[0] + '</span></div>' +
      '<div class="sc-box"><span class="k">5년의 문</span><span class="v">' + X.sewoonBest.year + '년 ' + X.sewoonBest.label + ' · ' + X.sewoonBest.ganji + '</span></div>' +
      '</div>' +
      '<p class="sc-line"><b>정운의 한 줄:</b> ' + X.oneLine.replace(/<[^>]+>/g, '') + '</p>' +
      '<div class="sc-sign"><span>운명사주 정운 · 아이 마스터 v2</span><span>' + X.dateStr + '</span></div>' +
      '</div>';

    body += '<p class="small" style="margin-top:14px;text-align:center;color:var(--muted-2)">※ 본 리포트는 전통 명리학·자미두수를 교육적으로 해석한 참고 자료이며, 아이의 적성을 규정하지 않습니다. 재능은 좋아하는 것과 잘하는 것이 만나는 자리에서 자랍니다.</p>';

    return chapter('12', '부모 실천 미션 5가지 & 한 장 요약 카드',
      '오늘부터 할 다섯 가지, 그리고 한 장으로 보는 요약', body);
  }

  /* ------------------------------ 미션 조립 ------------------------------ */

  function makeMissions(X) {
    const d = X.d;
    const seeds = X.stageInfo.missions.slice();
    const extra = [];
    if (d.g.inseong >= 3) extra.push({ h: '설명하게 하기', d: '오늘 배운 것을 아이가 부모에게 5분 설명하게 하세요. 막히는 지점이 곧 복습 지점입니다.', w: '하루 1회, 5분' });
    if (d.g.siksang >= 3) extra.push({ h: '말로 꺼내는 저녁', d: '잠들기 전 오늘 가장 재미있었던 일을 하나 말하게 하고, 부모는 질문만 하세요.', w: '매일 저녁 10분' });
    if (d.g.gwanseong >= 3) extra.push({ h: '예고의 습관', d: '일정이 바뀌는 날은 아침에 미리 알려 주세요. 예측 가능성이 이 아이의 안정감입니다.', w: '변경이 있는 날' });
    if (d.g.bigyeop >= 3) extra.push({ h: '기록으로 겨루기', d: '친구와 비교 대신 어제의 기록과 겨루게 하세요. 달성한 날은 종이에 색칠합니다.', w: '주 3회' });
    if (d.g.jaeseong >= 3) extra.push({ h: '용돈 3통장', d: '쓸 돈·모을 돈·나눌 돈으로 나눠 봉투에 넣고, 한 달 뒤 함께 셉니다.', w: '월 1회' });
    if (X.badge.role === '탐험가') extra.push({ h: '끝맺음 축하', d: '시작한 일을 끝낸 순간을 놓치지 말고 구체적으로 축하해 주세요. 이 아이의 숙제는 마무리입니다.', w: '끝낼 때마다' });
    if (X.badge.role === '설계자') extra.push({ h: '작게 시작하기', d: '“10분만 해 보자”로 문턱을 낮춰 주세요. 완벽하게 하려다 시작을 미루는 것이 함정입니다.', w: '시작이 어려운 날' });

    const out = [];
    for (let i = 0; i < 5; i++) {
      if (i < 2 && extra[i]) out.push(extra[i]);
      else out.push(seeds[i]);
    }
    return out;
  }

  /* ------------------------------ 부모 교차 분석 ------------------------------ */

  function parentAnalysis(pc, childChart, X, label) {
    const pd = JW.derive(pc), kd = JW.derive(childChart);
    const pStem = pd.dayStem, kStem = kd.dayStem;
    const pOh = pd.dayOh, kOh = kd.dayOh;
    const pBr = pd.dayBranch, kBr = kd.dayBranch;

    const tags = [];
    let score = 70;
    const HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
    const isHap = HAP.some(function (h) { return (h[0] === pStem && h[1] === kStem) || (h[1] === pStem && h[0] === kStem); });
    if (isHap) { score += 8; tags.push({ label: '일간 천간합 — 말이 통하는 사이', tone: 'good' }); }

    let elemKind = '';
    if (pOh === kOh) { score += 3; elemKind = 'same'; tags.push({ label: '같은 오행 — 닮아서 편하고, 닮아서 부딪힘', tone: 'neutral' }); }
    else if (GEN[pOh] === kOh) { score += 6; elemKind = 'pgen'; tags.push({ label: '부모가 아이를 키우는 상생', tone: 'good' }); }
    else if (GEN[kOh] === pOh) { score += 5; elemKind = 'kgen'; tags.push({ label: '아이가 부모를 살리는 상생', tone: 'good' }); }
    else if (GEN[pOh] === GEN[kOh] && false) { }
    else {
      const pCtrl = (pOh + 2) % 5 === kOh;
      if (pCtrl) { score -= 5; elemKind = 'pctrl'; tags.push({ label: '부모가 이끄는 힘이 강한 상극', tone: 'warn' }); }
      else { score -= 3; elemKind = 'kctrl'; tags.push({ label: '아이가 부모를 조율하려는 상극', tone: 'warn' }); }
    }

    const relDay = JW.rel(pBr, kBr);
    let branchText = '일지(日支)끼리는 특별한 합충이 없어, 각자의 생활 리듬을 존중하면 편안합니다.';
    relDay.forEach(function (r) {
      if (r.t === '육합') { score += 7; tags.push({ label: '일지 육합 — 함께 있으면 편안함', tone: 'good' }); branchText = '일지가 육합(六合)으로 묶여 있어, 함께 있는 시간이 자연스럽고 정서적 안정을 줍니다.'; }
      if (r.t === '삼합') { score += 5; tags.push({ label: '일지 삼합 — 목표가 같을 때 강함', tone: 'good' }); branchText = '일지가 삼합(三合)의 반합으로, 같은 목표를 향할 때 힘이 배가됩니다.'; }
      if (r.t === '충') { score -= 9; tags.push({ label: '일지 충 — 생활 리듬 충돌', tone: 'warn' }); branchText = '일지가 충(沖)으로 마주 보고 있어, 생활 방식(시간·정리·속도)에서 부딪히기 쉽습니다. 서로의 속도를 인정하는 것이 핵심입니다.'; }
      if (r.t === '형') { score -= 5; tags.push({ label: '일지 형 — 같은 실수 반복', tone: 'warn' }); branchText = '일지가 형(刑)의 관계로, 같은 실수가 반복되면 서로 지칩니다. 규칙을 글로 정해 두면 완화됩니다.'; }
      if (r.t === '파') { score -= 3; tags.push({ label: '일지 파 — 약속이 어긋나기 쉬움', tone: 'warn' }); }
      if (r.t === '해') { score -= 3; tags.push({ label: '일지 해 — 오해가 쌓이기 쉬움', tone: 'warn' }); }
    });

    const yongFill = kd.oh[pd.yong];
    if (yongFill >= 3) { score += 4; tags.push({ label: '아이가 부모의 용신을 채워 줌', tone: 'good' }); }
    if (pd.oh[kd.yong] >= 3) { score += 2; tags.push({ label: '부모가 아이의 용신을 채워 줌', tone: 'good' }); }
    score = clamp(score, 42, 96);

    const headline = isHap ? '천간합으로 이어진 관계' : elemKind === 'same' ? '닮은 결의 관계' : elemKind === 'pgen' ? '부모가 키우는 관계' : elemKind === 'kgen' ? '아이가 살리는 관계' : elemKind === 'pctrl' ? '이끄는 힘이 강한 관계' : elemKind === 'kctrl' ? '아이가 조율하는 관계' : '서로 다른 결의 관계';

    const elements = '부모의 일간은 ' + OH[pOh].key + '(' + OH[pOh].hanja + '), 아이의 일간은 ' + OH[kOh].key + '(' + OH[kOh].hanja + ')입니다. ' + (
      elemKind === 'same' ? '같은 기운이라 서로를 이해하기 쉽지만, 같은 약점을 함께 가지고 있어 동시에 무너질 수 있습니다.'
        : elemKind === 'pgen' ? '부모의 기운이 아이를 키우는 방향으로 흐릅니다. 부모의 말과 방식이 아이에게 자연스럽게 스며듭니다.'
          : elemKind === 'kgen' ? '아이의 기운이 부모를 살리는 방향입니다. 이 아이가 태어난 뒤 부모의 삶에 변화가 있었다면 우연이 아닙니다.'
            : elemKind === 'pctrl' ? '부모의 기운이 아이를 누르는 방향입니다. 좋은 뜻으로 이끌어도 아이는 “지시”로 느낄 수 있습니다.'
              : '아이의 기운이 부모를 조율하는 방향입니다. 아이가 부모의 생활을 바꾸려 하는 장면이 자주 나옵니다.');
    const stems = '천간은 ' + (isHap ? '합(合)으로 묶여 있어 설명하지 않아도 통하는 부분이 있습니다.' : '합도 충도 아니어서, 말로 확인하지 않으면 오해가 생길 수 있습니다.');
    const yong = '부모의 용신은 ' + OH[pd.yong].key + '(' + OH[pd.yong].hanja + ')이고, 아이 명식에 그 기운이 ' + kd.oh[pd.yong] + '개 있습니다. ' +
      (yongFill >= 3 ? '아이가 부모에게 부족한 기운을 채워 주는 존재입니다. 아이와 함께 있을 때 부모가 편안해지는 이유가 여기에 있습니다.' : yongFill >= 1 ? '아이가 부모의 기운을 조금씩 보태 줍니다.' : '아이보다 부모가 자기 용신을 스스로 채우는 노력이 필요합니다.');

    const triggers = [];
    if (relDay.some(function (r) { return r.t === '충'; })) triggers.push({ h: '시간과 속도의 충돌', d: '아침 준비·숙제 시작·외출 시간에서 매일 부딪힙니다. 부모는 10분 여유를 두고, 아이는 시계를 보게 하세요.' });
    if (elemKind === 'pctrl') triggers.push({ h: '지시가 잔소리로 들리는 순간', d: '부모가 옳은 말을 해도 아이는 “또 시킨다”로 받아들입니다. 한 번에 한 가지만 말하세요.' });
    if (elemKind === 'kctrl') triggers.push({ h: '아이가 부모를 말리는 순간', d: '아이가 “엄마는 왜 그래”라고 할 때 감정으로 받지 말고 “네가 보기엔 어때?”로 되돌려 주세요.' });
    if (kd.g.inseong >= 3 && pd.g.siksang >= 3) triggers.push({ h: '설명 vs 경험', d: '부모는 말로 설명하려 하고 아이는 직접 해 봐야 압니다. 설명을 줄이고 함께 한 번 해 보세요.' });
    if (kd.g.siksang >= 3 && pd.g.inseong >= 3) triggers.push({ h: '말이 많은 아이 vs 조용한 부모', d: '아이의 말이 길어질 때 끊지 말고 3분만 들어 주세요. 그 뒤에 핵심을 물으면 정리됩니다.' });
    if (relDay.some(function (r) { return r.t === '형'; })) triggers.push({ h: '같은 실수의 반복', d: '같은 지적으로 싸움이 반복됩니다. 규칙을 종이에 쓰고 서로 사인하는 방식이 효과적입니다.' });
    if (triggers.length < 3) triggers.push({ h: '피곤할 때의 말투', d: '부모가 지쳤을 때 나오는 짧은 말이 이 아이에게는 거절로 들립니다. “지금은 힘들어서 그랬어”를 꼭 덧붙이세요.' });
    if (triggers.length < 3) triggers.push({ h: '공부 이야기의 비중', d: '대화의 절반이 공부라면 아이는 부모를 “감시자”로 기억합니다. 하루 10분은 공부 아닌 이야기로 채우세요.' });
    while (triggers.length < 3) triggers.push({ h: '아이의 속도', d: '이 아이는 자기 속도가 있습니다. 재촉은 결과를 앞당기지 않고 불안만 남깁니다.' });

    const st = C.STEM[kd.dayStem];
    const phrases = st.praise.slice(0, 2).concat([
      '“네가 어떤 아이인지 엄마·아빠는 알 것 같아. ' + (X.badge.badge.tag) + '.”'
    ]);
    const avoid = st.avoid.slice(0, 2).concat([
      ifAvoid(elemKind, pd)
    ]);

    let order = '결론부터 말하지 마세요. ';
    if (kd.g.inseong >= 3) order += '이 아이는 이유를 이해해야 움직입니다. “왜 그런지”를 먼저 설명하고, 그다음에 부탁하세요.';
    else if (kd.g.siksang >= 3) order += '감정이 먼저입니다. 옳은 말보다 “그랬구나”가 먼저 와야 귀가 열립니다.';
    else if (kd.g.gwanseong >= 3) order += '기준이 분명해야 안심합니다. 무엇을 어떻게 할지 두 가지로 나눠 말하세요.';
    else order += '직접 해 봐야 납득합니다. 설명 대신 함께 한 번 해 보세요.';

    const ptype = topGroupName(pd), ktype = topGroupName(kd);
    const role = {
      praise: { who: pd.g.siksang >= 3 || pd.g.inseong >= 3 ? esc(label) : '지금 잘하고 있는 쪽', why: pd.g.siksang >= 3 ? '표현이 풍부해 칭찬이 자연스럽습니다.' : pd.g.inseong >= 3 ? '관찰이 깊어 아이의 작은 변화를 잘 알아챕니다.' : '감정 표현이 담백하니 문장을 정해 두고 하면 좋습니다.' },
      rule: { who: pd.g.gwanseong >= 3 ? esc(label) : (pd.g.gwanseong >= kd.g.gwanseong ? esc(label) : '다른 부모'), why: pd.g.gwanseong >= 3 ? '관성(官星)이 강해 기준을 세우는 데 능합니다.' : '규칙은 한 사람이 일관되게 맡아야 아이가 혼란스럽지 않습니다.' },
      study: { who: kd.g.inseong >= 3 ? '설명을 잘하는 쪽' : '조용히 옆에 있어 주는 쪽', why: kd.g.inseong >= 3 ? '이 아이는 설명보다 정리에 강합니다. 같이 정리해 주는 사람이 좋습니다.' : '이 아이는 감시받으면 멈춥니다. 같은 공간에 있되 간섭하지 않는 것이 코칭입니다.' },
      play: { who: pd.g.bigyeop >= 3 || pd.g.siksang >= 3 ? esc(label) : '몸으로 놀아 주는 쪽', why: '놀이는 관계의 안전판입니다. 공부 이야기가 많은 부모일수록 놀이 역할을 맡아 주세요.' }
    };

    return {
      tags: tags, score: score, summary: '두 명식의 관계는 <b>' + headline + '</b>입니다. ' + (score >= 80 ? '타고난 연결이 좋아, 작은 노력으로도 관계가 회복됩니다.' : score >= 65 ? '기본은 좋지만 서로의 속도를 맞추는 연습이 필요합니다.' : '부딪히는 지점이 분명합니다. 아래 트리거를 미리 알고 피하면 관계가 훨씬 편해집니다.'),
      headline: headline, elements: elements, stems: stems, branches: branchText, yong: yong,
      triggers: triggers.slice(0, 3), phrases: phrases, avoid: avoid, order: order, role: role,
      ptype: ptype, ktype: ktype
    };
  }

  function ifAvoid(elemKind, pd) {
    if (elemKind === 'pctrl') return '“엄마 말대로만 해.” — 이 관계에서 가장 크게 상처가 되는 말입니다.';
    if (elemKind === 'same') return '“너는 나랑 똑같아서 안 돼.” — 닮은 것을 결점으로 말하면 오래 기억합니다.';
    return '“너는 왜 이렇게 느려.” — 속도를 재촉하는 말은 이 아이에게는 “네가 틀렸다”로 들립니다.';
  }

  function topGroupName(d) {
    const arr = [['비겁', d.g.bigyeop], ['식상', d.g.siksang], ['재성', d.g.jaeseong], ['관성', d.g.gwanseong], ['인성', d.g.inseong]];
    arr.sort(function (a, b) { return b[1] - a[1]; });
    return arr[0][0];
  }

  /* ------------------------------ 격국 해설 ------------------------------ */

  const GYEOK_MEANING = {
    '건록격': '자기 힘으로 서는 <b>건록격(建祿格)</b>입니다. 부모에게 기대기보다 스스로 해내는 힘이 크고, 자기 이름으로 무언가를 이루는 데 어울립니다.',
    '양인격': '결단과 승부의 <b>양인격(羊刃格)</b>입니다. 밀어붙이는 힘이 세고 승부처에서 강합니다. 다만 감정 조절과 마무리 습관이 인생의 갈림길이 됩니다.',
    '정관격': '질서와 책임의 <b>정관격(正官格)</b>입니다. 규칙을 지키고 맡은 자리를 지키는 힘이 좋아 조직·공직·전문직에 어울립니다.',
    '편관격': '목표를 향해 돌파하는 <b>편관격(偏官格)</b>입니다. 압박을 이겨 내는 힘이 좋고, 어려운 일을 맡을수록 강해집니다.',
    '정재격': '현실을 챙기는 <b>정재격(正財格)</b>입니다. 꾸준함과 실속이 강점이며, 맡은 일을 안정적으로 키워 냅니다.',
    '편재격': '기회를 보는 <b>편재격(偏財格)</b>입니다. 사람과 돈의 흐름을 읽는 감각이 좋고, 새로운 판을 여는 데 어울립니다.',
    '정인격': '배움과 돌봄의 <b>정인격(正印格)</b>입니다. 이해하고 가르치는 힘이 좋아 교육·연구·상담에 어울립니다.',
    '편인격': '탐구와 몰입의 <b>편인격(偏印格)</b>입니다. 남다른 관심사에 깊이 들어가 자기만의 전문성을 만드는 힘이 있습니다.',
    '식신격': '표현과 체험의 <b>식신격(食神格)</b>입니다. 몸으로 익히고 즐겁게 전하는 힘이 좋아 예체능·교육·요리·콘텐츠에 어울립니다.',
    '상관격': '재능과 표현의 <b>상관격(傷官格)</b>입니다. 재주가 뛰어나고 자기 표현이 분명합니다. 규칙과 부딪히지 않도록 쓰는 법을 익히면 크게 빛납니다.'
  };

  /* ------------------------------ 13장 체력·수면·계절 ------------------------------ */

  function ch13(X) {
    const d = X.d;
    const johu = (X.chart.yongsin && X.chart.yongsin.johu) ? X.chart.yongsin.johu : { state: '평탄', label: '平坦' };
    const seasons = [['봄', 0], ['여름', 1], ['늦여름', 2], ['가을', 3], ['겨울', 4]];
    const nowMonth = (new Date().getMonth() + 1);
    const nowSeason = nowMonth >= 3 && nowMonth <= 5 ? '봄' : nowMonth >= 6 && nowMonth <= 8 ? '여름' : nowMonth >= 9 && nowMonth <= 11 ? '가을' : '겨울';

    let body = '<div class="split">' +
      card('체질의 바탕 — ' + (johu.state === '한습' ? '한습(寒濕)' : johu.state === '난조' ? '난조(暖燥)' : '평탄(平坦)') + ' · ' + OH[d.yong].key + '(' + OH[d.yong].hanja + ') 용신',
        '<p>' + (johu.state === '한습'
          ? '몸이 차고 습한 쪽으로 기우는 체질입니다. 겨울과 장마철에 기운이 떨어지고, 손발이 차거나 소화가 느려질 수 있습니다. <b>따뜻하게, 마르게</b>가 이 아이의 건강 원칙입니다.'
          : johu.state === '난조'
            ? '몸에 열이 많고 건조한 쪽으로 기우는 체질입니다. 여름과 건조한 계절에 예민해지고, 피부·목이 마르기 쉽습니다. <b>서늘하게, 촉촉하게</b>가 원칙입니다.'
            : '치우치지 않은 편안한 체질입니다. 계절의 영향을 크게 받지 않지만, 수면과 식사가 흐트러지면 누구보다 빨리 티가 납니다.') + '</p>' +
        '<p class="small">오행 분포: ' + d.oh.map(function (c, i) { return OH[i].key + ' ' + c; }).join(' · ') + '</p>' +
        '<p class="small">' + (d.over.length ? OH[d.over[0]].key + '(' + OH[d.over[0]].hanja + ') 기운이 넘쳐 ' + OH[d.over[0]].organ + ' 쪽이 먼저 피로해집니다. ' + C.ELEM[d.over[0]].stress : '기운이 고르게 퍼져 있어 큰 편차는 없습니다. 다만 ' + (d.missing.length ? OH[d.missing[0]].key + '(' + OH[d.missing[0]].hanja + ') 기운이 부족해 ' + OH[d.missing[0]].organ + ' 쪽을 챙겨 주세요.' : '잠과 식사를 규칙적으로 지키는 것이 가장 좋은 보약입니다.')) + '</p>', '🌡️') +
      card('지금 이 계절 — ' + nowSeason,
        '<p>' + seasonNowText(X, nowSeason, johu) + '</p>' +
        '<p class="small"><b>이번 주에 바꿀 것:</b> ' + (johu.state === '한습' ? '잠들기 전 따뜻한 물로 손발을 데우고, 방 온도를 1도 올려 주세요.' : johu.state === '난조' ? '방에 물그릇을 두고, 자기 전 미지근한 물 한 컵을 마시게 하세요.' : '취침 시간을 30분 앞당기고, 아침 햇빛을 10분 쬐게 하세요.') + '</p>', '🍂') +
      '</div>';

    const SEASON_DEFAULT = {
      '봄': '새 학기와 함께 기운이 살아납니다. 다만 환절기라 컨디션 변화가 큽니다.',
      '여름': '더위에 체력이 떨어지기 쉬운 시기입니다. 수분과 냉방 관리가 핵심입니다.',
      '늦여름': '장마와 더위가 겹쳐 소화가 약해지기 쉽습니다. 규칙적인 식사가 약입니다.',
      '가을': '집중이 가장 잘 되는 계절입니다. 새로운 것을 시작하기 좋습니다.',
      '겨울': '해가 짧아 무기력해지기 쉽습니다. 햇빛과 수면이 보약입니다.'
    };
    const SEASON_CARE = {
      '봄': '제철 채소와 가벼운 스트레칭, 아침 햇빛 10분.',
      '여름': '물을 자주 마시고, 땀 흘린 뒤 바로 씻기. 찬 음료는 줄이세요.',
      '늦여름': '따뜻한 밥과 국, 소화 잘 되는 음식. 늦은 밤 간식을 피하세요.',
      '가을': '건조해지니 물과 보습. 독서·학습량을 늘리기 좋은 때입니다.',
      '겨울': '따뜻한 국물과 실내 운동, 취침 시간을 30분 앞당기세요.'
    };
    body += '<div class="card"><h4 class="card-h"><span class="ico">🗓️</span>계절별 컨디션 지도</h4>' +
      '<table class="table"><thead><tr><th>계절</th><th>이 아이의 컨디션</th><th>이 계절에 챙길 것</th></tr></thead><tbody>' +
      seasons.map(function (s) {
        const oh = s[1];
        const c = d.oh[oh];
        let cond, care;
        if (johu.state === '한습' && (s[0] === '겨울' || s[0] === '봄')) { cond = '기운이 가장 처지는 때입니다. 몸이 무겁고 아침에 일어나기 힘들어합니다.'; care = '따뜻한 국물·생강차, 실내 운동, 아침 햇빛 10분.'; }
        else if (johu.state === '난조' && (s[0] === '여름' || s[0] === '늦여름')) { cond = '열이 올라 예민해지고 짜증이 늘 수 있습니다.'; care = '수분·과일, 서늘한 시간대 활동, 땀 흘린 뒤 바로 씻기.'; }
        else if (c >= 4) { cond = SEASON_DEFAULT[s[0]] + ' ' + OH[oh].key + ' 기운이 겹쳐 들떠서 잠이 늦어지거나 예민해집니다.'; care = C.ELEM[oh].stress + ' ' + C.ELEM[oh].food + '로 균형을 잡아 주세요.'; }
        else if (c === 0) { cond = SEASON_DEFAULT[s[0]] + ' ' + OH[oh].key + ' 기운이 비어 무기력하고 집중이 흐려집니다.'; care = C.ELEM[oh].food + '를 챙기고 ' + josa(OH[oh].organ, '을/를') + ' 따뜻하게 해 주세요.'; }
        else { cond = SEASON_DEFAULT[s[0]]; care = SEASON_CARE[s[0]]; }
        return '<tr class="season-row' + (s[0] === nowSeason ? ' now' : '') + '"><td><span class="season-dot" style="background:' + OH[oh].color + '"></span><b>' + s[0] + '</b><br><span class="small">' + OH[oh].key + '(' + OH[oh].hanja + ')</span></td><td class="small">' + cond + '</td><td class="small">' + care + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    const sleep = { baby: '11~13시간', child1: '10~11시간', child2: '9~10시간', teen1: '8~9시간', teen2: '7~8시간' }[X.stageKey];
    body += '<div class="split" style="margin-top:12px">' +
      card('수면 — 이 아이가 잠을 지켜야 하는 이유',
        '<p>또래 권장 수면은 <b>' + sleep + '</b>입니다. ' + (d.oh[4] >= 3 ? '수(水)가 강해 생각이 많은 아이입니다. 잠들기 전 화면을 보면 생각이 더 늘어 늦게 잠듭니다. 취침 1시간 전 전원 끄기를 지켜 주세요.' : d.oh[1] >= 3 ? '화(火)가 강해 에너지가 쉽게 달아오릅니다. 낮에 몸을 충분히 쓰지 않으면 밤에 잠이 늦어집니다.' : '잠이 부족하면 감정이 먼저 흔들리는 아이입니다. 주말에 몰아 자지 말고 매일 같은 시간에 재우세요.') + '</p>' +
        '<div class="cond-grid">' +
        '<div class="cond"><span class="k">잠드는 시간</span><span class="v">' + (X.stageKey === 'baby' ? '20:30' : X.stageKey === 'child1' ? '21:00' : X.stageKey === 'child2' ? '22:00' : X.stageKey === 'teen1' ? '23:00' : '24:00') + ' 전</span></div>' +
        '<div class="cond"><span class="k">자기 전 30분</span><span class="v">화면 끄고 ' + (d.oh[4] >= 3 ? '조용한 음악·독서' : '가벼운 대화·스트레칭') + '</span></div>' +
        '<div class="cond"><span class="k">낮잠</span><span class="v">' + (X.stageKey === 'baby' ? '1~2시간' : '20분 이내, 오후 3시 전') + '</span></div>' +
        '</div>', '😴') +
      card('식습관 — 오미(五味)로 채우는 법',
        '<p>부족한 기운은 <b>맛</b>으로 채울 수 있습니다. ' + (d.missing.length ? '이 아이에게 부족한 ' + d.missing.map(function (i) { return OH[i].key + '(' + OH[i].hanja + ')'; }).join('·') + ' 기운은 ' + d.missing.map(function (i) { return OH[i].taste + ' · ' + C.ELEM[i].food; }).join(' / ') + '입니다.' : '다섯 맛이 골고루 들어간 식탁이면 충분합니다. 편식이 심해지면 ' + C.ELEM[d.yong].food + '를 한 가지 더해 주세요.') + '</p>' +
        '<p class="small"><b>아침:</b> ' + (johu.state === '한습' ? '따뜻한 죽·국, 생강차' : johu.state === '난조' ? '과일·요거트, 미지근한 물' : '밥과 달걀, 우유 한 컵') + ' — 아침을 거르면 오전 집중이 무너집니다.</p>' +
        '<p class="small"><b>피할 것:</b> ' + (d.oh[2] >= 4 ? '단 음료·과자(토 기운 과다)' : d.oh[1] >= 4 ? '매운 음식·카페인(화 기운 과다)' : d.oh[4] >= 4 ? '짠 음식·야식(수 기운 과다)' : '늦은 밤 간식과 탄산음료') + '</p>', '🥗') +
      '</div>';

    body += '<div class="callout"><span class="co-h">체력 루틴 — 이 아이에게 맞는 운동</span>' +
      exerciseText(d) + ' 주 ' + (X.stageKey === 'baby' ? '매일 30분' : '3회, 회당 30~40분') + '이면 충분합니다. 운동은 공부의 반대말이 아니라 <b>공부를 지속하게 하는 장치</b>입니다.</div>';

    return chapter('13', '체력·수면·계절별 컨디션 지도',
      '오행 과다·부족과 조후(調候)로 읽는 몸의 리듬', body);
  }

  function seasonNowText(X, season, johu) {
    const idx = { '봄': 0, '여름': 1, '늦여름': 2, '가을': 3, '겨울': 4 }[season];
    const c = X.d.oh[idx];
    const base = johu.state === '한습' && (season === '겨울' || season === '봄') ? '몸이 차고 기운이 처지기 쉬운 때입니다. ' : johu.state === '난조' && (season === '여름' || season === '늦여름') ? '열이 오르고 예민해지기 쉬운 때입니다. ' : '';
    if (c >= 4) return base + season + '에는 ' + OH[idx].key + '(' + OH[idx].hanja + ') 기운이 겹쳐 들떠 있습니다. 잠이 늦어지고 짜증이 늘면 그것이 신호입니다. ' + C.ELEM[idx].stress;
    if (c === 0) return base + season + '에는 ' + OH[idx].key + ' 기운이 비어 무기력해지기 쉽습니다. ' + C.ELEM[idx].food + '로 채우고, ' + C.ELEM[idx].body + '을 따뜻하게 해 주세요.';
    return base + season + '의 기운이 무난하게 흐릅니다. ' + C.ELEM[idx].trait + '이 살아나므로 새로운 것을 시작하기 좋은 때입니다.';
  }

  function exerciseText(d) {
    const oh = d.dayOh;
    const base = ['스트레칭·줄넘기·달리기처럼 몸을 길게 늘여 주는 운동', '댄스·수영·자전거처럼 심장이 뛰는 유산소', '걷기·등산·맨몸 근력처럼 천천히 버티는 운동', '배드민턴·탁구·양궁처럼 집중과 정확성이 필요한 운동', '수영·요가·호흡 운동처럼 조용히 깊어지는 운동'][oh];
    return base + josa(base, '이/가').slice(base.length) + ' 잘 맞습니다. ' + (d.level === '신강' ? '기운이 강하니 땀이 날 정도로 해 보세요.' : '기운이 약한 편이라 무리한 고강도보다 꾸준한 중간 강도가 좋습니다.');
  }

  /* ------------------------------ 14장 치트키 ------------------------------ */

  function ch14(X) {
    const d = X.d;
    const yong = OH[d.yong], hee = OH[d.hee];
    const avoid = OH[(d.yong + 2) % 5];
    const dir = yong.dir, dirH = yong.dirH;

    let body = '<div class="split">' +
      card('공부 자리 — ' + dir + '(' + dirH + ') 방위',
        '<p>이 아이의 용신(用神)은 ' + yong.key + '(' + yong.hanja + ')입니다. 책상을 ' + dir + ' 방향에 두고 아이가 앉았을 때 등 뒤가 벽이 되게 하세요. 창문은 왼쪽이나 앞쪽이 좋습니다.</p>' +
        '<p class="small"><b>피할 방위:</b> ' + avoid.dir + '(' + avoid.dirH + ') — 기운이 눌리는 자리입니다. 책상·침대 머리를 이 방향 벽에 붙이지 마세요.</p>' +
        '<p class="small">' + (d.oh[2] >= 4 ? '토(土)가 강해 자리가 흔들리면 집중이 깨집니다. 책상 다리를 단단히 고정하고 자리를 자주 바꾸지 마세요.' : '자리를 자주 바꾸면 적응에 에너지를 씁니다. 한 학기 동안은 같은 자리를 유지해 주세요.') + '</p>', '🧭') +
      card('행운 컬러 · 숫자',
        '<div class="charm-grid">' +
        '<div class="charm"><span class="k">주 색</span><span class="v">' + yong.key + '</span><span class="sw" style="background:' + yong.color + '"></span></div>' +
        '<div class="charm"><span class="k">보조 색</span><span class="v">' + hee.key + '</span><span class="sw" style="background:' + hee.color + '"></span></div>' +
        '<div class="charm"><span class="k">행운 숫자</span><span class="v">' + yong.nums + '</span><span class="sw" style="background:linear-gradient(90deg,' + yong.color + '44,' + yong.color + ')"></span></div>' +
        '<div class="charm"><span class="k">피할 색</span><span class="v">' + avoid.key + '</span><span class="sw" style="background:' + avoid.color + '"></span></div>' +
        '</div>' +
        '<p class="small" style="margin-top:9px">' + yong.key + ' 계열(' + C.ELEM[d.yong].env.color + ') 소품을 쓰면 마음이 정돈됩니다. 시험 당일 옷·필통·물병을 이 색으로 맞춰 보세요. 아이가 “나를 도와주는 색”이라고 믿는 것만으로도 효과가 있습니다.</p>', '🎨') +
      '</div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🏁</span>큰 시험·발표 전날 컨디션 루틴</h4>' +
      '<div class="day-plan">' +
      '<div class="day-step"><span class="d">D-3</span><span class="t">범위를 단원별로 나눠 <b>끝낼 것만</b> 정합니다. 이 아이는 ' + (d.g.inseong >= 3 ? '이해가 안 되면 멈추는 편이니, 모르는 부분은 표시만 하고 넘어가게 하세요.' : d.g.siksang >= 3 ? '말로 설명하며 복습하면 오래 남습니다. 부모에게 5분 가르치게 하세요.' : '반복이 약점을 메웁니다. 틀린 문제만 세 번 풀게 하세요.') + '</span></div>' +
      '<div class="day-step"><span class="d">D-1</span><span class="t">새 내용은 보지 않습니다. 오답 노트와 암기 카드만 확인하고, ' + (d.oh[4] >= 3 ? '잠들기 전 30분은 화면을 끄고 조용히 지내게 하세요.' : '가방·준비물을 아이가 직접 싸게 하세요.') + ' 취침은 평소보다 30분 이르게.</span></div>' +
      '<div class="day-step"><span class="d">당일</span><span class="t">아침은 평소와 같은 메뉴로. 시험 10분 전에는 새 문제를 풀지 말고 “이미 아는 것”을 훑습니다. ' + (d.g.gwanseong >= 3 ? '이 아이는 기준이 분명할 때 안심하니, 채점 기준을 함께 읽어 주세요.' : '들어가기 전 “너는 준비됐어” 한마디면 충분합니다.') + '</span></div>' +
      '<div class="day-step"><span class="d">발표 전</span><span class="t">3분 루틴 — ① 4초 들이쉬고 7초 멈추고 8초 내쉬기 3회 ② 첫 문장만 소리 내어 말하기 ③ 손바닥을 10초 눌렀다 놓기. ' + (d.g.bigyeop >= 3 ? '이 아이는 몸으로 긴장을 푸는 방식이 잘 맞습니다.' : '이 아이는 조용히 호흡을 고르는 방식이 잘 맞습니다.') + '</span></div>' +
      '</div></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('새 학기 첫 주 치트키',
        '<ol>' +
        '<li><b>첫날은 인사 한마디:</b> ' + (X.friendType === 'leader' ? '먼저 다가가 이름을 묻는 연습을 시키세요. 이 아이는 앞에 서는 힘이 있습니다.' : X.friendType === 'advisor' ? '옆자리 친구에게 “같이 해볼래?”라고 한 번 말해 보게 하세요.' : '한 명에게만 집중해도 괜찮습니다. “네가 편한 친구 한 명이면 충분해”를 말해 주세요.') + '</li>' +
        '<li><b>자리 잡기:</b> ' + dir + ' 방향, 문이 정면에 보이는 자리가 좋습니다. ' + (d.oh[3] >= 3 ? '소음이 적은 자리를 선생님께 미리 부탁해 두세요.' : '친구들이 많이 지나다니는 자리는 피하게 해 주세요.') + '</li>' +
        '<li><b>첫 주 숙제:</b> 선생님께 “이 아이가 어느 방식으로 배울 때 편한지” 한 줄을 전달하세요. ' + C.BRAIN[X.domSip].t + ' — ' + C.BRAIN[X.domSip].switch + '</li>' +
        '</ol>', '🎒') +
      card('이 아이의 “운을 부르는” 생활 습관',
        '<p>' + (d.yong === 0 ? '아침 햇빛을 10분 쬐고 시작하면 하루가 다릅니다. 식물을 하나 키워 보게 하세요.' : d.yong === 1 ? '낮에 몸을 충분히 움직이게 하세요. 햇빛을 보는 시간이 이 아이의 집중을 만듭니다.' : d.yong === 2 ? '식사 시간을 일정하게 지키세요. 규칙적인 리듬이 이 아이의 중심을 잡아 줍니다.' : d.yong === 3 ? '정리된 공간에서 시작하게 하세요. 책상 위를 비우는 것만으로 집중이 달라집니다.' : '잠을 충분히 자게 하세요. 물을 가까이 두고, 조용한 시간을 하루 20분 만들어 주세요.') + '</p>' +
        '<p class="small">행운의 숫자 <b>' + yong.nums + '</b> — 시험 좌석·번호·목표 점수에 재미로 붙여 보세요. 아이가 웃으면 그것으로 이미 절반은 된 것입니다.</p>', '🍀') +
      '</div>';

    return chapter('14', '시험·대회·새 학기 치트키',
      '용신(用神) 기반 책상 방위·행운 컬러·전날 컨디션 루틴', body);
  }

  /* ------------------------------ 15장 학교 적응 ------------------------------ */

  function ch15(X) {
    const d = X.d;
    const pos = schoolPosition(X);
    let body = '<div class="split">' +
      card('단체 생활에서 이 아이가 맡는 포지션 — ' + pos.name,
        '<p>' + pos.desc + '</p>' +
        '<p class="small"><b>강점이 드러나는 순간:</b> ' + pos.good + '</p>' +
        '<p class="small"><b>힘들어지는 순간:</b> ' + pos.hard + '</p>' +
        '<p class="small"><b>부모가 해줄 한마디:</b> “' + pos.line + '”</p>', '🏫') +
      card('선생님께 미리 전하면 좋은 한 줄',
        '<p>“' + esc(josa(X.kid, '은/는')) + ' ' + C.BRAIN[X.domSip].t + ' 아이입니다. ' + C.BRAIN[X.domSip].best + ' ' + C.BRAIN[X.domSip].weak + '”</p>' +
        '<p class="small">이 한 줄이 학기 초의 오해를 크게 줄입니다. 교사는 아이를 “말 안 듣는 아이”가 아니라 “방식이 다른 아이”로 보게 됩니다.</p>' +
        '<p class="small">' + (d.g.gwanseong >= 3 ? '특히 이 아이는 규칙과 공정함에 민감합니다. 규칙이 바뀔 때 미리 알려 달라고 부탁해 두세요.' : '지적보다 인정에 반응하는 아이입니다. 잘한 순간을 한 번씩 말해 달라고 부탁해 보세요.') + '</p>', '✉️') +
      '</div>';

    body += '<div class="card"><h4 class="card-h"><span class="ico">🤝</span>또래 트러블 시나리오별 대처법</h4>' +
      '<table class="table"><thead><tr><th>상황</th><th>이 아이에게 일어나는 일</th><th>부모 코칭</th></tr></thead><tbody>' +
      scenarios(X).map(function (s) {
        return '<tr><td><b>' + s.h + '</b></td><td class="small">' + s.d + '</td><td class="small">' + s.fix + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    body += '<div class="split" style="margin-top:12px">' +
      card('위축 신호 — 이 아이가 조용히 힘들 때',
        '<ol>' +
        '<li>' + (d.g.inseong >= 3 ? '말수가 줄고 혼자 있는 시간이 갑자기 늘어납니다.' : '평소 하던 이야기를 갑자기 멈춥니다.') + '</li>' +
        '<li>' + (d.g.siksang >= 3 ? '짜증과 반말이 늘고, 사소한 일에 화를 냅니다.' : '표정이 굳고 “괜찮아”만 반복합니다.') + '</li>' +
        '<li>' + (d.g.bigyeop >= 3 ? '친구 이름을 더 이상 말하지 않고, 단체 활동을 피합니다.' : '학교 가기 전 배가 아프다거나 머리가 아프다 말합니다.') + '</li>' +
        '</ol>' +
        '<p class="small">세 가지가 2주 이상 이어지면 담임 선생님과 한 번 이야기해 보세요. 아이를 캐묻기 전에 “요즘 어떤 일이 있었는지 궁금해”로 문을 여세요.</p>', '🚩') +
      card('부모 코칭 5원칙',
        '<ol><li><b>바로 해결하지 않기:</b> 부모가 개입하면 아이는 다음 갈등을 혼자 못 다룹니다.</li>' +
        '<li><b>편을 들지 않기:</b> “네가 맞아”보다 “어떻게 하고 싶어?”를 먼저 묻습니다.</li>' +
        '<li><b>문장 연습:</b> “그렇게 말하면 속상해”를 아이 입으로 세 번 연습시킵니다.</li>' +
        '<li><b>상황 재구성:</b> “그때 친구는 어떤 마음이었을까?”를 한 번만 묻습니다.</li>' +
        '<li><b>회복 경험:</b> 갈등 뒤 화해한 경험이 자존감을 만듭니다. 결과보다 과정을 칭찬하세요.</li>' +
        '</ol>', '🧑‍🏫') +
      '</div>';

    return chapter('15', '학교 적응 & 또래 트러블 대처 가이드',
      '단체 생활의 포지션과 갈등·위축 상황의 부모 코칭법', body);
  }

  function schoolPosition(X) {
    const d = X.d;
    if (X.friendType === 'leader') return {
      name: '판을 만드는 리더',
      desc: '놀이와 활동의 시작을 이 아이가 엽니다. 규칙을 정하고 친구를 모으는 힘이 있어, 선생님도 자연스럽게 반장·모둠장 역할을 맡기게 됩니다.',
      good: '모둠 활동에서 역할을 나누고 마무리까지 끌고 갈 때',
      hard: '자기 뜻대로 되지 않거나, 리더 역할이 과하게 몰릴 때',
      line: '네가 이끌어도 되지만, 친구가 하고 싶은 것을 한 번씩 물어보자.'
    };
    if (X.friendType === 'advisor') return {
      name: '조용한 중재자',
      desc: '앞에 서기보다 사이를 잇는 역할을 맡습니다. 갈등이 생기면 양쪽 이야기를 듣고 조용히 정리하며, 선생님이 신뢰하는 자리에 섭니다.',
      good: '친구 사이가 어긋났을 때 양쪽 말을 전달하고 정리할 때',
      hard: '자기 의견을 말할 차례를 놓치고, 남의 부탁을 다 들어줄 때',
      line: '이번엔 네가 하고 싶은 것을 먼저 말해도 괜찮아.'
    };
    return {
      name: '자기 세계가 뚜렷한 관찰자',
      desc: '무리에 섞이기보다 관심 있는 친구 한두 명과 깊게 지냅니다. 겉으로는 조용해도 속으로 상황을 정확히 읽고 있습니다.',
      good: '관심사가 맞는 친구와 오래 깊게 지낼 때',
      hard: '어울리라고 재촉받거나, 무리에 끼지 못했다고 느낄 때',
      line: '친구가 몇 명이든 괜찮아. 네가 편한 사람과 오래 지내면 돼.'
    };
  }

  function scenarios(X) {
    const d = X.d;
    const out = [];
    if (d.g.siksang >= 3) out.push({ h: '말이 앞서 다툼', d: '농담이 지나쳐 친구가 상처를 받고, 아이는 “농담이었는데”라고 합니다.', fix: '“말하기 전에 한 번 숨 쉬기”를 놀이로 익히세요. 웃음이 상대의 표정을 보고 멈추는 연습이 필요합니다.' });
    else out.push({ h: '말다툼', d: '속으로 삭이다가 한 번에 터져 관계가 어색해집니다.', fix: '“그때 기분이 어땠어?”를 먼저 묻고, “다음엔 뭐라고 말할래?”로 한 문장을 연습시키세요.' });
    if (X.friendType === 'independent') out.push({ h: '무리에 못 끼는 느낌', d: '쉬는 시간에 혼자 있는 모습이 보이고, 부모는 걱정이 됩니다.', fix: '혼자 있는 것이 문제가 아닙니다. “혼자 있고 싶었어, 같이 놀고 싶었어?”를 물어 아이의 의도를 확인하세요.' });
    else out.push({ h: '친구에게 맞추기', d: '좋아하지 않는 놀이도 따라 하다가 속으로 지칩니다.', fix: '“싫으면 싫다고 말해도 돼”를 허락해 주세요. 거절 문장을 세 번 연습시키면 실제 상황에서 나옵니다.' });
    if (d.g.bigyeop >= 3) out.push({ h: '서열 다툼', d: '누가 먼저인지, 누가 잘하는지로 자존심 싸움이 생깁니다.', fix: '경쟁은 “기록 갱신”으로 바꿔 주세요. 상대를 이기는 것이 아니라 어제의 나를 넘는 경험으로요.' });
    else out.push({ h: '따돌림 목격', d: '친구가 따돌림을 당할 때 어떻게 해야 할지 몰라 가만히 있게 됩니다.', fix: '“같이 놀자” 한마디를 연습시키고, 어려우면 선생님께 말하는 것도 용기라고 알려 주세요.' });
    if (d.g.inseong >= 3) out.push({ h: '오해와 소문', d: '말수가 적어 오해가 쌓이고, 해명하지 않아 관계가 멀어집니다.', fix: '“네 입으로 한 번 말해 보자”로 짧은 해명 문장을 함께 만들어 주세요.' });
    else out.push({ h: '친구 의존', d: '한 친구에게 모든 것을 기대다 그 친구가 없으면 하루가 무너집니다.', fix: '놀이 상대를 두 명 이상으로 넓혀 주세요. “오늘은 A, 내일은 B”를 부모가 도와주세요.' });
    return out.slice(0, 4);
  }

  /* ------------------------------ 16장 Q&A ------------------------------ */

  function ch16(X) {
    const qa = buildQA(X);
    let body = '<div class="card"><h4 class="card-h"><span class="ico">❓</span>부모가 가장 많이 묻는 6가지 — 이 아이 명식 맞춤 답변</h4>' +
      '<p class="small">같은 질문이라도 아이의 일간(日干)·십성(十星)·오행(五行)에 따라 답이 달라집니다. 아래 답은 ' + esc(X.kid) + '의 실제 계산값에 근거합니다.</p></div>' +
      '<div class="qa-list" style="margin-top:12px">' + qa.map(function (q, i) {
        return '<div class="qa-item"><div class="qa-q"><i>Q' + (i + 1) + '</i><span>' + q.q + '</span></div>' +
          '<div class="qa-a">' + q.a + '<span class="basis">근거: ' + q.basis + '</span></div></div>';
      }).join('') + '</div>';

    body += '<div class="callout info" style="margin-top:12px"><span class="co-h">이 여섯 질문에 공통된 답</span>' +
      '아이마다 맞는 속도와 방식이 다릅니다. ' + esc(X.kid) + '에게 맞는 방식은 <b>위의 여섯 답</b>에 담았지만, 가장 중요한 것은 <b>아이가 스스로 “내가 잘하고 있다”고 느끼는 순간</b>을 부모가 알아봐 주는 것입니다.</div>';

    return chapter('16', '부모 단골 질문 Q&A 6선',
      '선행·학원·예체능·휴대폰·비교·사교육비 — 이 아이 명식 맞춤 답변', body);
  }

  function buildQA(X) {
    const d = X.d;
    const qa = [];

    // Q1 선행학습
    const fast = d.g.inseong >= 3 && (d.level === '신강' || d.level === '중화');
    qa.push({
      q: '선행학습 시켜도 될까요?',
      a: fast
        ? '지금은 <b>선행보다 깊이</b>가 맞습니다. 이 아이는 인성(印星)이 받쳐 주어 이해의 힘이 좋지만, 완벽하게 이해하지 못하면 다음으로 넘어가지 못합니다. 선행을 하면 “아는 척”만 늘고 구멍이 남을 수 있습니다. 대신 <b>한 단원을 남에게 설명할 수 있을 만큼</b> 끝내는 경험이 성적을 더 크게 올립니다. 선행은 6개월 앞까지만, 그것도 아이가 원할 때만 하세요.'
        : '지금은 선행보다 <b>기본기와 습관</b>이 먼저입니다. 이 아이의 사주는 ' + (d.g.siksang >= 3 ? '경험과 활동에서 배우는 힘이 강해, 앉아서 미리 배우는 방식은 효율이 낮습니다.' : d.level === '신약' || d.level === '극신약' ? '기운이 약해 환경의 영향을 크게 받습니다. 앞서 나가기보다 지금 배운 것을 확실히 붙드는 편이 낫습니다.' : '현실 감각이 앞서 “왜 배우는지”가 보여야 움직입니다.') + ' 선행은 아이가 “재미있다”고 먼저 말할 때 시작하세요.',
      basis: '인성(印星) ' + d.g.inseong + '자리 · 일간의 세기 ' + (d.level || '중화') + ' · ' + C.STEM[d.dayStem].nat
    });

    // Q2 학원
    const self = clamp(Math.round(38 + d.g.bigyeop * 5 + d.g.inseong * 4 + (d.level === '신강' ? 5 : 0) + (d.g.gwanseong <= 1 ? 4 : 0)), 20, 96);
    const academy = clamp(Math.round(36 + d.g.gwanseong * 5 + d.g.jaeseong * 3 + (d.level === '신약' ? 6 : 0) + (d.g.inseong >= 3 ? 4 : 0)), 20, 96);
    qa.push({
      q: '학원을 바꿔야 할까요?',
      a: (academy > self + 8)
        ? '이 아이는 학원 적합도(' + academy + ')가 혼공 적합도(' + self + ')보다 높습니다. 학원이 맞는 아이입니다. 다만 지금 학원이 <b>숙제만 늘리고 복습 시간을 빼앗고 있다면</b> 바꾸는 것이 맞습니다. 새 학원을 고를 때는 선생님의 설명 방식과 숙제량을 먼저 확인하세요. 주 2회 이하로 시작하는 것이 안전합니다.'
        : (self > academy + 8)
          ? '이 아이는 혼공 적합도(' + self + ')가 학원(' + academy + ')보다 높습니다. 학원을 늘리면 오히려 주도성이 꺾일 수 있습니다. 학원을 바꾸기보다 <b>집에서의 루틴을 먼저 점검</b>하세요. 부족한 한 과목만 학원으로 보조하는 방식이 가장 효율적입니다.'
          : '혼공(' + self + ')과 학원(' + academy + ')의 적합도가 비슷합니다. 이럴 때는 <b>아이의 기분</b>이 기준입니다. 학원에 가는 날 표정이 밝으면 유지하고, 숙제 앞에서 우는 날이 잦으면 바꾸세요. 시스템보다 관계가 중요합니다.',
      basis: '혼공 지수 ' + self + ' · 학원 지수 ' + academy + ' (비겁·인성·관성 비중 계산)'
    });

    // Q3 예체능
    const artScore = X.tracks.filter(function (t) { return t.t.key === 'art' || t.t.key === 'content' || t.t.key === 'sports'; })[0];
    qa.push({
      q: '예체능·창작 재능을 살릴까요?',
      a: artScore.score >= 75
        ? '살리세요. 이 아이는 ' + artScore.t.name + ' 적성 점수 ' + artScore.score + '로 상위권입니다. ' + (d.g.siksang >= 3 ? '식상(食傷)이 강해 표현 욕구가 크고, 만들고 보여 주는 일에서 성취를 느낍니다.' : '섬세한 감각이 결과물로 나오는 아이입니다.') + ' 다만 예체능을 “공부 대신”이 아니라 <b>공부와 나란히</b> 두세요. 하나가 다른 하나의 숨통이 되어 줍니다.'
        : artScore.score >= 62
          ? '가능성은 있지만 1순위는 아닙니다(적성 점수 ' + artScore.score + '). 취미로 오래 유지하게 하고, 진로로 결정하기 전에 <b>6개월 이상 꾸준히</b> 해 보게 하세요. 흥미와 재능은 다를 수 있습니다.'
          : '지금은 진로보다 <b>회복의 통로</b>로 두는 편이 좋습니다(적성 점수 ' + artScore.score + '). 이 아이의 강점은 ' + X.tracks[0].t.name + ' 쪽에 있습니다. 예체능은 성적과 무관하게 즐길 수 있게 남겨 두세요. 그것이 입시 시기의 버팀목이 됩니다.',
      basis: '식상(食傷) ' + d.g.siksang + '자리 · ' + artScore.t.name + ' ' + artScore.score + '점 · 1순위 ' + X.tracks[0].t.name + ' ' + X.tracks[0].score + '점'
    });

    // Q4 휴대폰
    qa.push({
      q: '휴대폰·게임 시간은 어떻게 정할까요?',
      a: (d.g.gwanseong >= 3)
        ? '이 아이는 규칙이 분명하면 스스로 지킵니다. “하루 1시간, 숙제 끝나면”처럼 <b>시간과 조건을 함께</b> 정하고, 아이가 직접 서명하게 하세요. 규칙을 어겼을 때 감정적으로 뺏으면 신뢰가 깨집니다. 예고된 규칙만 적용하세요.'
        : (d.g.siksang >= 3 || d.g.bigyeop >= 3)
          ? '이 아이는 재미에 빠지면 멈추기 어렵습니다. 시간을 정하는 것보다 <b>끝나는 신호</b>를 정하는 것이 중요합니다. “한 판 끝나면”처럼 게임 안의 규칙으로 멈추게 하고, 대신 대체 활동(운동·친구)을 반드시 준비해 두세요. 뺏기만 하면 몰래 하게 됩니다.'
          : '이 아이는 혼자 있는 시간에 게임으로 마음을 달래는 편입니다. 시간 제한보다 <b>왜 하는지</b>를 물어보세요. 친구 관계 때문인지, 스트레스 때문인지에 따라 답이 달라집니다. 하루 20분은 부모와 함께 쓰는 시간으로 정해 보세요.',
      basis: '관성(官星) ' + d.g.gwanseong + '자리 · 식상(食傷) ' + d.g.siksang + '자리 · 비겁(比劫) ' + d.g.bigyeop + '자리'
    });

    // Q5 비교
    qa.push({
      q: '형제·친구와 비교하지 않으려면 어떻게 해야 할까요?',
      a: (d.g.bigyeop >= 3)
        ? '이 아이는 비교에 특히 민감합니다. 비겁(比劫)이 강해 “누가 더 잘하나”에 에너지를 쓰기 때문입니다. 비교 대상을 <b>지난달의 나</b>로 고정하고, 기록을 종이에 남기세요. 형제와 비교하는 말은 농담이라도 오래 기억합니다.'
        : (d.g.inseong >= 3)
          ? '이 아이는 비교보다 <b>기준</b>에 민감합니다. “너는 왜 이렇지”보다 “이번엔 어디까지 해 볼까”로 목표를 세워 주세요. 자기 기준이 생기면 비교에 흔들리지 않습니다.'
          : '이 아이는 비교를 들으면 의욕이 꺾이는 편입니다. 칭찬할 때도 “누구보다”를 붙이지 마세요. “네가 어제보다 나아졌다”가 오래 갑니다. 형제가 있다면 각자의 잘하는 것을 따로 말해 주세요.',
      basis: '비겁(比劫) ' + d.g.bigyeop + '자리 · 인성(印星) ' + d.g.inseong + '자리 · ' + X.badge.badge.name
    });

    // Q6 사교육비
    qa.push({
      q: '사교육비는 어디에 쓰는 게 효과가 클까요?',
      a: '이 아이의 1순위 적성은 <b>' + X.tracks[0].t.name + '</b>(' + X.tracks[0].score + '점)입니다. 사교육비는 여기에 집중하세요. ' +
        (X.tracks[0].t.key === 'art' || X.tracks[0].t.key === 'content' ? '작품·포트폴리오·현장 경험이 교재보다 효과적입니다.' : X.tracks[0].t.key === 'sports' ? '정식 코칭과 체력 관리가 우선입니다.' : '독서·탐구·글쓰기 같은 기초에 쓰는 돈이 오래갑니다.') +
        ' 반면 ' + X.tracks[X.tracks.length - 1].t.name + '(' + X.tracks[X.tracks.length - 1].score + '점)은 상대적으로 우선순위가 낮으니, 지금 큰돈을 쓰기보다 흥미가 생기는지 먼저 지켜보세요. ' + (d.g.inseong >= 3 ? '이 아이는 설명과 정리가 되는 수업에서 성과가 크니, 강사의 “설명력”을 기준으로 고르세요.' : '이 아이는 경험과 활동이 있는 수업에서 성과가 크니, 체험·프로젝트형을 고르세요.') + ' 사교육비의 20%는 아이가 스스로 고르는 활동에 남겨 두면 동기가 살아납니다.',
      basis: '적성 TOP5 점수 · 식상 ' + d.g.siksang + ' · 인성 ' + d.g.inseong + ' · ' + X.stageInfo.name + ' 기준'
    });

    return qa;
  }

  /* ------------------------------ 18장 공부방 풍수 도면 ------------------------------ */

  function ch19(X) {
    if (window.KIDS2_TENMIN) return window.KIDS2_TENMIN.chapter(X);
    return '';
  }


  function ch18(X) {
    if (window.KIDS2_STUDYROOM) return window.KIDS2_STUDYROOM.chapter(X);
    return '';
  }

  /* ------------------------------ 17장 타임캡슐 편지 ------------------------------ */

  function ch17(X) {
    const d = X.d, st = C.STEM[d.dayStem], bd = X.badge.badge;
    const talent = X.talentSip;
    const letter =
      '<p>' + esc(X.kid) + '에게,</p>' +
      '<p>스무 살의 네가 이 편지를 읽을 때쯤이면, 엄마·아빠는 네 키보다 마음이 더 자란 모습을 보고 있을 거야. ' +
      '네가 태어난 날의 여덟 글자는 <b>' + st.nat + '</b>의 기운으로 시작했어. ' + st.body + '</p>' +
      '<p>우리는 네가 <b>' + bd.name + '</b>라는 걸 알게 되었어. ' + bd.tag + '. ' + bd.desc + ' ' +
      '네 강점은 ' + bd.strong.join(', ') + '이야. 이 힘은 어른이 되어서도 너를 지켜 줄 거야.</p>' +
      '<p>네가 힘들어할 때 기억해 줘. ' + st.shadow + ' 그럴 때는 <b>' + C.BRAIN[talent].t + '</b> 방식으로 돌아오면 돼. ' + C.BRAIN[talent].switch + '</p>' +
      (X.parent
        ? '<p>그리고 ' + esc(X.parent.label) + '와 네 사이에 흐르는 ' + X.parent.analysis.headline + '의 결도 잊지 마. ' + (X.parent.analysis.score >= 75 ? '우리는 네가 어떤 아이인지 알고 있었어. 그래서 가끔 부딪혀도 다시 손을 잡을 수 있었지.' : '우리는 가끔 부딪혔어. 하지만 그때마다 너를 더 알게 되었어. 그것도 사랑이었어.') + '</p>'
        : '') +
      '<p>스무 살의 너에게 바라는 것은 하나야. 남들보다 잘하는 사람이 아니라, <b>자기가 좋아하는 것을 오래 하는 사람</b>이 되었으면 해. ' +
      '네 적성의 첫 문은 <b>' + X.tracks[0].t.name + '</b>' + josa(X.tracks[0].t.name, '이었어/였어').slice(X.tracks[0].t.name.length) + '. 그 문을 꼭 열지 않아도 괜찮아. 다만 네가 무언가에 오래 마음을 두는 사람이 되었으면 좋겠어.</p>' +
      '<p>마지막으로, 우리가 미처 못 해 준 말을 여기에 적어 둘게. <b>' + (st.praise[0] || '“네가 있어서 고마워.”').replace(/[“”"]/g, '') + '</b> ' +
      '네가 어떤 선택을 하든, 우리는 네 편이야.</p>' +
      '<p>사랑하는 엄마·아빠가</p>';

    const body = '<div class="letter-card">' +
      '<div class="l-seal">正運</div>' +
      '<p class="l-kick">TIME CAPSULE · TO THE TWENTY-YEAR-OLD YOU</p>' +
      '<h3 class="l-title">스무 살의 <b>' + esc(X.kid) + '</b>에게</h3>' +
      '<div class="l-body">' + letter + '</div>' +
      '<div class="l-sign"><div class="who">' + X.dateStr + ' · ' + esc(X.kid) + '의 지금 모습을 담아<br>부모가 직접 서명해 보관하세요.</div><span class="line"></span></div>' +
      '<p class="l-foot">운명사주 정운 · 아이 마스터 v2</p>' +
      '</div>' +
      '<p class="small" style="margin-top:12px;text-align:center;color:var(--muted-2)">이 카드는 인쇄하거나 PDF로 저장해 두세요. 아이가 스무 살이 되는 날, 함께 읽으면 좋습니다.</p>';

    return chapter('17', '아이에게 남기는 ‘스무 살 타임캡슐’ 편지',
      '부모가 저장·인쇄해 간직하는 마지막 카드', body);
  }

  /* ------------------------------ 리포트 조립 ------------------------------ */

  function build(chart, v) {
    const d = JW.derive(chart);
    const age = CURRENT_YEAR - chart.solar.y;
    const stageKey = stageOf(v, age);
    const stageInfo = C.STAGE_GUIDE[stageKey] || C.STAGE_GUIDE.child1;
    const badge = badgeOf(d);
    const x = sinsalFlags(chart, d);
    const zi = ziweiOf(chart, v);
    let zf = null, cross = [];
    if (zi) {
      zf = ziweiFacts(zi);
      zf._z = zi;
      cross = crossCheck(d, zf);
    }
    const tracks = trackScores(d, x);
    const kpi = kpis(d);
    const env = envOf(d);
    const domSip = SIP[d.topSip[0].i];
    const dom2Sip = SIP[d.topSip[1].i];
    const talent = (chart.pillars[0] && !chart.pillars[0].unknown) ? chart.pillars[0] : chart.pillars[2];
    const talentSip = SIP[talent.branch.sip];
    const sewoon = [2027, 2028, 2029, 2030, 2031].map(function (y) { return sewoonReading(chart, d, y, stageKey); }).filter(Boolean);
    const sewoonBest = sewoon.slice().sort(function (a, b) { return b.score - a.score; })[0];
    const kid = kidEun(chart).replace(/은$|는$/, '');
    const kdName = kidPlain(chart);

    const X = {
      chart: chart, d: d, v: v, age: age, stageKey: stageKey, stageInfo: stageInfo, gradeNow: gradeOfAge(age),
      badge: badge, kpi: kpi, env: env, x: x, ziwei: zi, ziweiFacts: zf, cross: cross,
      tracks: tracks, traps: pickTraps(d), domSip: domSip, dom2Sip: dom2Sip,
      friendType: friendTypeOf(d).type, friendType2: friendTypeOf(d).second,
      money: moneyOf(d), missions: [], sewoon: sewoon, sewoonBest: sewoonBest,
      hasHour: !!(chart.pillars[0] && !chart.pillars[0].unknown),
      talentPillar: talent, talentSip: talentSip, kid: kdName,
      gyeokMeaning: GYEOK_MEANING[d.gyeok] || '',
      oneLine: '',
      dateStr: '2026-12-08'
    };
    X.missions = makeMissions(X);
    window.__k2tokens = [kdName, badge.badge.name, X.tracks[0].t.name, X.tracks[1].t.name, X.stageInfo.name, X.env.key];

    const parent = readParent();
    if (parent && parent.chart) {
      X.parent = {
        label: parent.label, name: parent.name, chart: parent.chart,
        analysis: parentAnalysis(parent.chart, chart, X, parent.label)
      };
    }

    const kidI2 = kidGa(chart);
    X.oneLine = '<b>' + esc(kdName) + '</b>' + (JW.josa(kdName, '은/는').slice(kdName.length)) + ' <b>' + badge.badge.name + '</b> — ' + badge.badge.tag + '. ' +
      '가장 잘 맞는 배움의 방식은 <b>' + C.BRAIN[domSip].t + '</b>이고, 재능의 첫 번째 문은 <b>' + tracks[0].t.name + '</b>에서 열립니다.' +
      (zf && zf.mingRead[0] ? ' 자미두수로 보면 명궁의 <b>' + zf.mingRead[0].ko + '</b>이 같은 결을 받쳐 줍니다.' : '');

    window.__KIDS2_X = X;

    const html = printHead(X) + heroHTML(X) + toolbarHTML() +
      ch1(X) + ch2(X) + ch3(X) + ch4(X) + ch5(X) + ch6(X) + ch7(X) + ch8(X) + ch9(X) + ch10(X) + ch11(X) + ch12(X) +
      ch13(X) + ch14(X) + ch15(X) + ch16(X) + ch17(X) + ch18(X) + ch19(X) +
      '<div class="end-cta">' +
      '<h3>한 번 읽고 끝내지 마세요</h3>' +
      '<p>아이는 6개월마다 달라집니다. 이 리포트를 <b>PDF로 저장</b>해 두고, 학기 초마다 다시 펼쳐 보세요. ' +
      '특히 7장의 5년 캘린더는 해마다 다시 확인하면 그해에 무엇을 준비할지가 보입니다.</p>' +
      '<div class="cta-row"><button type="button" class="tb-btn" onclick="window.print()">전체 리포트 인쇄 · PDF 저장</button>' +
      '<button type="button" class="tb-btn" id="copyShare">아이 유형 카드 문구 복사</button></div>' +
      '</div>' +
      '<div class="sig"><span>운명사주 정운</span><b>正運</b><span>·</span><span>정운타임즈</span></div>';

    return html;
  }

  function pickTraps(d) {
    const hits = C.TRAPS.filter(function (t) { return t.when(d); });
    const fallback = [
      { name: '한 곳에만 기대는 함정', desc: '한 과목·한 친구·한 선생님에게만 의지하면 그 관계가 흔들릴 때 전체가 무너집니다.', fix: '작은 성공 경험을 여러 곳에 흩어 두세요. “잘하는 것”이 하나가 아니라 셋이 되게 해 주세요.' },
      { name: '완벽주의의 함정', desc: '완벽하게 준비되지 않으면 시작하지 않으려 합니다.', fix: '“80점으로 먼저 내고 고치기”를 연습시키세요. 제출이 완성보다 먼저입니다.' },
      { name: '비교의 함정', desc: '또래와 비교당하면 의욕이 꺾입니다.', fix: '비교 대상은 친구가 아니라 지난달의 나로 고정하세요.' }
    ];
    const out = hits.slice(0, 3);
    let i = 0;
    while (out.length < 3 && i < fallback.length) { out.push(fallback[i++]); }
    return out;
  }

  function friendTypeOf(d) {
    const arr = [['leader', d.g.bigyeop], ['advisor', d.g.inseong + d.g.jaeseong * 0.8], ['independent', d.g.siksang + d.g.gwanseong * 0.6]];
    arr.sort(function (a, b) { return b[1] - a[1]; });
    return { type: arr[0][0], second: arr[1][1] > 2 && arr[0][1] - arr[1][1] <= 2 ? arr[1][0] : null };
  }

  function moneyOf(d) {
    if (d.g.jaeseong >= 4 && (d.level === '신약' || d.level === '극신약')) return C.MONEY.weak;
    if (d.sip[5] >= 2 || (d.sip[5] >= 1 && d.sip[5] >= d.sip[4])) return C.MONEY.jeongjae;
    if (d.sip[4] >= 1) return C.MONEY.pyeonjae;
    return C.MONEY.mujae;
  }

  /* ------------------------------ 히어로 · 툴바 ------------------------------ */

  function heroHTML(X) {
    const chart = X.chart, bd = X.badge.badge;
    const birth = [];
    birth.push('<span><i>陽曆</i>' + chart.birthLabel.solar + '</span>');
    if (chart.input.calendar === '음력') birth.push('<span><i>陰曆</i>' + (chart.birthLabel.lunar || '') + (chart.birthLabel.leap ? ' (윤달)' : '') + '</span>');
    birth.push('<span><i>時</i>' + (chart.birthLabel.time ? chart.birthLabel.time + (chart.birthLabel.offsetMinutes ? ' (보정 ' + chart.birthLabel.correctedTime + ')' : '') : '시각 모름') + '</span>');
    birth.push('<span><i>性</i>' + chart.input.gender + '성</span>');
    birth.push('<span><i>年</i>' + X.age + '세 · ' + X.gradeNow + '</span>');

    const chips = [
      { label: '일간', value: JW.STEM_K[X.d.dayStem] + '(' + JW.STEM_H[X.d.dayStem] + ')', gold: true },
      { label: '기질 배지', value: bd.name, gold: true },
      { label: '두뇌', value: C.BRAIN[X.domSip].t },
      { label: '1순위 적성', value: X.tracks[0].t.name },
      { label: '기운', value: X.d.level || '중화' }
    ];

    return '<section class="rpt-hero">' +
      '<p class="rpt-kicker">JUNGWUN · CHILD MASTER v2</p>' +
      '<div class="hero-top">' +
      '<div class="hero-main">' +
      '<h2 class="rpt-name"><b>' + esc(X.kid) + '</b>의 기질·학습·진로 마스터</h2>' +
      '<p class="rpt-sub">' + bd.name + ' — ' + bd.tag + '. 사주와 자미두수, 두 명식으로 읽은 배움의 지도.</p>' +
      '<div class="rpt-birth">' + birth.join('') + '</div>' +
      '<div class="chip-row">' + chips.map(function (c) { return '<span class="chip' + (c.gold ? ' gold' : '') + '">' + c.label + ' <b>' + esc(c.value) + '</b></span>'; }).join('') + '</div>' +
      '<div class="one-line">' + X.oneLine + '</div>' +
      '<p class="hero-note">' + esc(josa(X.kid, '은/는')) + ' 지금 ' + X.gradeNow + '입니다. 이 리포트는 <b>' + X.stageInfo.name + ' 시기에 맞춘 언어</b>로 쓰였습니다. 19개 장은 서로 이어지므로, 1장에서 유형을 확인하고 17장 편지로 마음을 정리한 뒤 18장에서 공부방을 잡고, 19장 「기적의 10분」으로 오늘을 시작하세요.</p>' +
      '</div>' +
      '<div class="hero-side">' + badgeHTML(X) + '</div>' +
      '</div>' +
      JW.pillarsHTML(chart) +
      '</section>';
  }

  function badgeHTML(X) {
    const bd = X.badge.badge;
    return '<div class="badge-card elem-' + bd.tone + '">' +
      '<div class="b-art">' + bd.emoji + '\uFE0F</div>' +
      '<p class="b-kick">' + esc(X.kid) + '의 기질 배지</p>' +
      '<h3 class="b-name">' + bd.name + '</h3>' +
      '<p class="b-tag">' + bd.tag + '</p>' +
      '<div class="b-keys"><span>' + bd.strong[0] + '</span><span>' + bd.strong[1] + '</span></div>' +
      '<p class="b-hash">#' + bd.name.replace(/ /g, '') + ' #정운아이리포트</p>' +
      '</div>';
  }

  function toolbarHTML() {
    const items = [
      ['01', '기질 배지'], ['02', '두뇌·몰입'], ['03', '과목·환경'], ['04', '골든타임'], ['05', '자미두수'], ['06', '진로 TOP5'],
      ['07', '5년 캘린더'], ['08', '자존감'], ['09', '사춘기'], ['10', '친구·경제'], ['11', '부모 궁합'], ['12', '미션·요약'],
      ['13', '체력·수면'], ['14', '시험 치트키'], ['15', '학교 적응'], ['16', '부모 Q&A'], ['17', '타임캡슐'],
      ['18', '공부방 풍수'], ['19', '기적의 10분']
    ];
    return '<div class="report-toolbar"><span class="tb-label">19 CHAPTERS</span>' +
      '<nav class="tb-nav">' + items.map(function (it) { return '<a href="#ch' + it[0] + '"><b>' + it[0] + '</b>' + it[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="tb-actions"><button type="button" class="tb-btn" onclick="window.print()">인쇄·PDF</button>' +
      '<button type="button" class="tb-btn" id="copyShare">공유 문구</button></div></div>';
  }

  function printHead(X) {
    return '<div class="print-only print-head"><span>운명사주 정운 · 우리 아이 기질·학습법·진로 마스터 v2</span>' +
      '<span>' + esc(X.kid) + ' · ' + X.chart.birthLabel.solar + ' · ' + X.dateStr + '</span></div>';
  }

  /* ------------------------------ 부모 입력 ------------------------------ */

  const pState = { rel: '엄마', cal: 'solar' };

  function fillHour(sel, def) {
    if (!sel) return;
    let h = '';
    for (let i = 0; i < 24; i++) h += '<option value="' + i + '">' + pad(i) + '시 ' + ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'][Math.floor(((i + 1) % 24) / 2)] + '</option>';
    sel.innerHTML = h;
    sel.value = String(def == null ? 12 : def);
  }
  function fillMin(sel, def) {
    if (!sel) return;
    let m = '';
    for (let i = 0; i < 60; i++) m += '<option value="' + i + '">' + pad(i) + '분</option>';
    sel.innerHTML = m;
    sel.value = String(def == null ? 0 : def);
  }

  function initParent() {
    const box = document.getElementById('parentBox');
    const fields = document.getElementById('parentFields');
    const use = document.getElementById('fUseParent');
    if (!box || !use) return;

    use.addEventListener('change', function () {
      fields.hidden = !use.checked;
      box.classList.toggle('is-on', use.checked);
    });

    JW.$$('.seg-btn[data-prel]', document).forEach(function (b) {
      b.addEventListener('click', function () {
        pState.rel = b.dataset.prel;
        JW.$$('.seg-btn[data-prel]', document).forEach(function (x) { x.classList.toggle('is-on', x === b); });
      });
    });
    JW.$$('.seg-btn[data-pcal]', document).forEach(function (b) {
      b.addEventListener('click', function () {
        pState.cal = b.dataset.pcal;
        JW.$$('.seg-btn[data-pcal]', document).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        const lw = document.getElementById('pLeapWrap'), lc = document.getElementById('pLeap');
        if (lw) lw.style.opacity = pState.cal === 'lunar' ? '1' : '.45';
        if (lc) { lc.disabled = pState.cal !== 'lunar'; if (lc.disabled) lc.checked = false; }
      });
    });
    fillHour(document.getElementById('pHour'), 12);
    fillMin(document.getElementById('pMinute'), 0);
  }

  function readParent() {
    const use = document.getElementById('fUseParent');
    if (!use || !use.checked) return null;
    const y = parseInt((document.getElementById('pYear') || {}).value, 10);
    const mo = parseInt((document.getElementById('pMonth') || {}).value, 10);
    const d = parseInt((document.getElementById('pDay') || {}).value, 10);
    if (!y || !mo || !d) return null;
    const hourSel = document.getElementById('pHour'), minSel = document.getElementById('pMinute');
    const noHour = document.getElementById('pNoHour');
    const v = {
      name: ((document.getElementById('pName') || {}).value || '').trim(),
      gender: pState.rel === '엄마' ? '여' : '남',
      calendar: pState.cal, lunarLeap: !!(document.getElementById('pLeap') || {}).checked,
      y: y, mo: mo, d: d,
      h: hourSel ? parseInt(hourSel.value, 10) : 12,
      mi: minSel ? parseInt(minSel.value, 10) : 0,
      hourKnown: !(noHour && noHour.checked),
      standardTime: !(document.getElementById('pStdTime') && !document.getElementById('pStdTime').checked)
    };
    let chart = null;
    try { chart = E.calculate(v); } catch (e) { return null; }
    return { chart: chart, label: pState.rel, name: v.name };
  }

  /* ------------------------------ 연령 선택 ------------------------------ */

  function initStage() {
    const cards = JW.$$('.opt-card[data-stage]', document);
    cards.forEach(function (c) {
      c.addEventListener('click', function () {
        const on = c.getAttribute('aria-checked') === 'true';
        cards.forEach(function (x) { x.setAttribute('aria-checked', 'false'); x.classList.remove('is-on'); });
        if (!on) { c.setAttribute('aria-checked', 'true'); c.classList.add('is-on'); }
        updateStageHint();
      });
    });
    ['fYear', 'fMonth', 'fDay'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('blur', updateStageHint);
    });
  }

  function selectedStage() {
    const c = JW.$$('.opt-card[data-stage]', document).filter(function (x) { return x.getAttribute('aria-checked') === 'true'; })[0];
    return c ? c.dataset.stage : null;
  }

  function updateStageHint() {
    const hint = document.getElementById('stageHint');
    if (!hint) return;
    const y = parseInt((document.getElementById('fYear') || {}).value, 10);
    if (!y) { hint.innerHTML = '아이 생년월일을 넣으면 지금 시기를 자동으로 골라 드립니다.'; return; }
    const auto = stageByAge(CURRENT_YEAR - y);
    const sel = selectedStage();
    hint.innerHTML = '출생연도 기준 자동 선택: <b>' + C.STAGE_GUIDE[auto].name + '</b>' + (sel ? ' · 직접 선택: <b>' + C.STAGE_GUIDE[sel].name + '</b>' : ' (직접 고르지 않으면 자동 적용)');
  }

  /* ------------------------------ 초기화 ------------------------------ */

  const form = JW.initForm(document, { gender: '여', optGroup: false });
  JW.setForm(form);
  initParent();
  initStage();

  document.getElementById('kidsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const v = form.read();
    v.stage = selectedStage();
    const err = form.validate(v);
    if (err) { JW.fail(err); return; }
    const useParent = document.getElementById('fUseParent');
    if (useParent && useParent.checked) {
      const py = parseInt((document.getElementById('pYear') || {}).value, 10);
      const pm = parseInt((document.getElementById('pMonth') || {}).value, 10);
      const pd = parseInt((document.getElementById('pDay') || {}).value, 10);
      if (!py || !pm || !pd) {
        JW.fail('부모 정보를 함께 넣으려면 부모의 생년월일을 입력해 주세요. (비우려면 체크를 해제하세요)');
        return;
      }
    }
    let chart;
    try { chart = E.calculate(v); }
    catch (ex) { JW.fail(ex && ex.message ? ex.message : '사주 계산 중 문제가 생겼습니다.'); return; }
    const fe = document.getElementById('formError'); if (fe) fe.hidden = true;
    const html = build(chart, v);
    JW.showResult(html);
    bindResult();
  });

  document.getElementById('btnReset').addEventListener('click', function () { location.href = location.pathname; });

  function bindResult() {
    const btn = document.getElementById('copyShare');
    if (btn) {
      btn.addEventListener('click', function () {
        const t = btn.getAttribute('data-share') || (document.querySelector('.summary-card .sc-line') ? document.querySelector('.rpt-name').innerText : '');
        const nm = document.querySelector('.rpt-name') ? document.querySelector('.rpt-name').innerText.trim() : '';
        const bd = document.querySelector('.badge-card .b-name');
        const text = nm + ' — ' + (bd ? bd.innerText : '') + ' | 운명사주 정운 아이 리포트';
        const done = function () { btn.textContent = '복사됨 ✓'; btn.classList.add('is-ok'); setTimeout(function () { btn.textContent = '공유 문구'; btn.classList.remove('is-ok'); }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) { }
          document.body.removeChild(ta); done();
        }
      });
    }
    const op = document.getElementById('openParent');
    if (op) {
      op.addEventListener('click', function () {
        const useP = document.getElementById('fUseParent');
        const box = document.getElementById('parentBox');
        const fields = document.getElementById('parentFields');
        if (useP) { useP.checked = true; fields.hidden = false; box.classList.add('is-on'); }
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    if (window.KIDS2_STUDYROOM) window.KIDS2_STUDYROOM.mount(document.getElementById('ch18'));
    if (window.KIDS2_TENMIN) window.KIDS2_TENMIN.mount(document.getElementById('ch19'));
    const tt = document.getElementById('toTop');
    if (tt) { tt.classList.add('show'); tt.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }; }
  }

  /* ------------------------------ 데모 · QA ------------------------------ */

  if (/[?&]demo=1/.test(location.search)) {
    const p = new URLSearchParams(location.search);
    const stage = p.get('stage');
    form.fill({
      name: p.get('name') || '지훈',
      y: +(p.get('y') || 2017), mo: +(p.get('mo') || 3), d: +(p.get('d') || 21),
      h: +(p.get('h') || 8), mi: +(p.get('mi') || 20),
      gender: p.get('g') || '남'
    });
    if (p.get('nohour') === '1') { const c = document.getElementById('fNoHour'); if (c) c.checked = true; }
    if (p.get('lunar') === '1') { const b = document.querySelector('.seg-btn[data-calendar="lunar"]'); if (b) b.click(); }
    if (stage) {
      const c = document.querySelector('.opt-card[data-stage="' + stage + '"]');
      if (c) c.click();
    }
    if (p.get('parent') === '1') {
      const useP = document.getElementById('fUseParent'); if (useP) { useP.checked = true; useP.dispatchEvent(new Event('change')); }
      const set = function (id, val) { const el = document.getElementById(id); if (el) el.value = val; };
      set('pName', p.get('pname') || '');
      set('pYear', p.get('py') || '1981');
      set('pMonth', pad(+(p.get('pmo') || 5)));
      set('pDay', pad(+(p.get('pd') || 14)));
      const ph = document.getElementById('pHour'); if (ph) ph.value = p.get('ph') || '9';
      const pm = document.getElementById('pMinute'); if (pm) pm.value = p.get('pmi') || '30';
      if (p.get('prel') === '아빠') { const b = document.querySelector('.seg-btn[data-prel="아빠"]'); if (b) b.click(); }
    }
    updateStageHint();
    document.getElementById('kidsForm').dispatchEvent(new Event('submit'));
  }

  window.__KIDS2_QA = function () {
    const box = document.getElementById('result');
    if (!box || box.hidden) return { ok: false, reason: 'no result' };
    const txt = box.innerText;
    const bad = [];
    ['undefined', 'NaN', 'null', '[object', '{{', '}}'].forEach(function (t) { if (txt.indexOf(t) >= 0) bad.push(t); });

    // 동적 삽입 단어 뒤의 조사 검증 (이름·배지·진로명 등)
    const tokens = (window.__k2tokens || []).filter(function (t) { return t && t.length > 1; });
    const hasB = function (w) {
      const c = w.charCodeAt(w.length - 1);
      if (c < 0xac00 || c > 0xd7a3) return null;
      return (c - 0xac00) % 28 !== 0;
    };
    const josaBad = [];
    tokens.forEach(function (t) {
      const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(은|는|이|가|을|를|과|와|으로|로)', 'g');
      let m;
      while ((m = re.exec(txt)) !== null) {
        const p = m[1], b = hasB(t);
        if (b === null) continue;
        const ok = (p === '은' && b) || (p === '는' && !b) || (p === '이' && b) || (p === '가' && !b) ||
          (p === '을' && b) || (p === '를' && !b) || (p === '과' && b) || (p === '와' && !b) ||
          (p === '으로' && b) || (p === '로' && !b);
        if (!ok) josaBad.push(t + ' + ' + p);
      }
    });
    ['을를', '는는', '님가', '님는', '이(가)'].forEach(function (t) { if (txt.indexOf(t) >= 0) josaBad.push(t); });

    return {
      ok: bad.length === 0 && josaBad.length === 0,
      chapters: box.querySelectorAll('.chapter').length,
      cards: box.querySelectorAll('.card').length,
      chars: txt.length,
      bad: bad, josaBad: josaBad.slice(0, 8),
      height: Math.round(box.getBoundingClientRect().height)
    };
  };

  window.KIDS2 = { build: build };
})();
