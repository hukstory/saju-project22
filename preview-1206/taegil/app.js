/* 정운 택일 · 개운 캘린더
 * 만세력 엔진으로 일진(60갑자)·월건·12직을 계산하고,
 * 내 일간·용신·일지 관계로 날짜마다 길/평/주의를 매긴다. */
(function () {
  'use strict';
  const J = window.JW, E = J.E;
  const STEMS = E.tables.STEMS, BRANCHES = E.tables.BRANCHES;
  const NAME = { };

  const JEOL_BRANCH = {
    입춘: 2, 경칩: 3, 청명: 4, 입하: 5, 망종: 6, 소서: 7,
    입추: 8, 백로: 9, 한로: 10, 입동: 11, 대설: 0, 소한: 1,
  };

  const state = { r: null, purpose: 'move', year: 2026, month: 2, picked: null, days: [] };

  /* ================= 초기화 ================= */
  function init() {
    // 목적 버튼
    const pg = J.$('#purposeGrid');
    pg.innerHTML = Object.keys(J.PURPOSE).map(function (k) {
      const p = J.PURPOSE[k];
      return '<button type="button" class="purpose-btn' + (k === state.purpose ? ' is-on' : '') + '" data-purpose="' + k + '">' +
          '<span class="pb-ico" aria-hidden="true">' + p.ico + '</span>' +
          '<span class="pb-name">' + p.name + '</span>' +
          '<span class="pb-desc">' + p.desc + '</span>' +
        '</button>';
    }).join('');
    J.$$('.purpose-btn', pg).forEach(function (b) {
      b.addEventListener('click', function () {
        state.purpose = b.dataset.purpose;
        J.$$('.purpose-btn', pg).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        if (state.r) { state.picked = null; renderCalendar(); renderHanji(); renderDetail(null); }
      });
    });

    // 시각 옵션
    const hourSel = J.$('#fHour');
    const now = new Date().getFullYear();
    for (let h = 0; h < 24; h++) {
      const o = document.createElement('option');
      o.value = String(h);
      o.textContent = J.pad(h) + '시 무렵 (' + J.HOUR_NAME[Math.floor(((h + 1) % 24) / 2)] + '경)';
      hourSel.appendChild(o);
    }

    // 조회 월
    const ySel = J.$('#fYear2'), mSel = J.$('#fMonth2');
    [2026, 2027].forEach(function (y) {
      const o = document.createElement('option'); o.value = y; o.textContent = y + '년'; ySel.appendChild(o);
    });
    for (let m = 1; m <= 12; m++) {
      const o = document.createElement('option'); o.value = m; o.textContent = m + '월'; mSel.appendChild(o);
    }
    const nowD = new Date();
    state.year = Math.max(2026, Math.min(2027, nowD.getFullYear()));
    state.month = (nowD.getFullYear() < 2026) ? 1 : (nowD.getFullYear() > 2027) ? 12 : nowD.getMonth() + 1;
    ySel.value = String(state.year); mSel.value = String(state.month);
    ySel.addEventListener('change', function () { state.year = Number(ySel.value); if (state.r) { state.picked = null; renderCalendar(); renderHanji(); renderDetail(null); } });
    mSel.addEventListener('change', function () { state.month = Number(mSel.value); if (state.r) { state.picked = null; renderCalendar(); renderHanji(); renderDetail(null); } });

    // 양/음력 + 윤달
    J.segInit(J.$('#inputPanel'), 'data-calendar', function (v) {
      J.$('#leapWrap').hidden = v !== 'lunar';
    });
    J.segInit(J.$('#inputPanel'), 'data-gender');
    J.bindDate3(J.$('#inputPanel'));

    J.$('#sajuForm').addEventListener('submit', function (e) {
      e.preventDefault();
      analyze();
    });
    J.$('#prevMonth').addEventListener('click', function () { shiftMonth(-1); });
    J.$('#nextMonth').addEventListener('click', function () { shiftMonth(1); });
    J.$('#btnPrint').addEventListener('click', function () { window.print(); });
    J.$('#btnAgain').addEventListener('click', function () {
      J.$('#result').hidden = true;
      J.$('#inputPanel').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function shiftMonth(delta) {
    let y = state.year, m = state.month + delta;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    if (y < 2026 || y > 2027) return;
    state.year = y; state.month = m;
    state.picked = null;
    J.$('#fYear2').value = String(y); J.$('#fMonth2').value = String(m);
    renderCalendar(); renderHanji(); renderDetail(null);
  }

  /* ================= 입력 → 사주 ================= */
  function analyze() {
    const err = J.$('#formErr');
    err.textContent = '';
    const dt = J.readDate3(J.$('#inputPanel'));
    if (!dt.ok) { err.textContent = dt.msg; markInvalid(); return; }
    const calendar = J.segVal(J.$('#inputPanel'), 'data-calendar') || 'solar';
    const gender = J.segVal(J.$('#inputPanel'), 'data-gender') || '여';
    const hourRaw = J.$('#fHour').value;
    const hourKnown = hourRaw !== 'unknown';
    const h = hourKnown ? Number(hourRaw) : 12;
    let r;
    try {
      r = E.calculate({
        name: J.$('#fName').value.trim() || '고객',
        gender: gender,
        calendar: calendar,
        lunarLeap: J.$('#fLeap').checked,
        y: dt.y, mo: dt.m, d: dt.d,
        h: h, mi: 0,
        hourKnown: hourKnown,
        yajaSeparated: true,
        standardTime: true,
      });
    } catch (e) {
      err.textContent = (e && e.message) ? e.message : '사주를 계산하지 못했습니다. 생년월일을 확인해 주세요.';
      return;
    }
    state.r = r;
    state.purpose = state.purpose || 'move';
    const mSel = J.$('#fMonth2');
    state.year = Number(J.$('#fYear2').value); state.month = Number(mSel.value);
    state.picked = null;

    // 조회 월은 입력 화면에서 고른 값 그대로 (없으면 이번 달)
    state.year = Number(J.$('#fYear2').value) || 2026;
    state.month = Number(mSel.value) || 1;
    J.$('#inputPanel').hidden = true;
    J.$('#result').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderHead(); renderToday(); renderPurposeTabs(); renderCalendar(); renderHanji(); renderDetail(null); renderLuck();
  }

  function markInvalid() {
    ['fYear', 'fMonth', 'fDay'].forEach(function (id) { J.$('#' + id).classList.add('invalid'); });
    setTimeout(function () { ['fYear', 'fMonth', 'fDay'].forEach(function (id) { J.$('#' + id).classList.remove('invalid'); }); }, 2200);
  }

  /* ================= 상단 명식 카드 ================= */
  function renderHead() {
    const r = state.r;
    const d = r.birthLabel;
    const dow = J.WEEK[new Date(d.solar + 'T12:00:00+09:00').getDay()];
    const timeTxt = d.time ? d.time + (d.offsetMinutes ? ' · 보정 ' + d.correctedTime : '') : '시각 모름';
    const y = r.yongsin || {};
    const pillars = ['year', 'month', 'day', 'hour'].map(function (k) {
      const p = r.pillars.filter(function (x) { return x.key === k; })[0];
      if (!p) return '';
      const g = p.unknown ? null : p.ganji;
      const label = { year: '년주', month: '월주', day: '일주', hour: '시주' }[k];
      return '<div class="pillar' + (k === 'day' ? ' is-day' : '') + (p.unknown ? ' is-unknown' : '') + '">' +
          '<span class="pl-label">' + label + '</span>' +
          '<span class="pl-glyph">' + (g ? STEMS[g.stem].hanja + BRANCHES[g.branch].hanja : '時?') + '</span>' +
          '<span class="pl-sip">' + (p.unknown ? '시각 모름' : (k === 'day' ? '나(我) · ' + J.SIP[p.branch.sip] : J.SIP[p.stem.sip] + ' · ' + J.SIP[p.branch.sip])) + '</span>' +
        '</div>';
    }).join('');

    J.$('#resultHead').innerHTML =
      '<div class="rh-left">' +
        '<p class="kicker">MY CHART · 택일 기준 사주</p>' +
        '<h2 class="rh-name">' + J.esc(r.input.name) + '<span> 님</span></h2>' +
        '<p class="rh-meta"><b>' + J.esc(d.solar) + ' (' + dow + ')</b> · ' + (r.input.calendar === 'lunar' ? '음력 ' + J.esc(d.lunar || '') : '양력') + ' · ' + J.esc(timeTxt) + ' · ' + (r.input.gender === '여' ? '여성' : '남성') + '</p>' +
        '<div class="rh-chips">' +
          '<span class="chip chip-gold">일간 ' + r.dayMaster.hangul + '(' + r.dayMaster.hanja + ') · ' + y.yongKey + '(' + J.OH_HANJA[y.yongKey] + ') 보완</span>' +
          '<span class="chip">용신 ' + y.yongKey + '(' + J.OH_HANJA[y.yongKey] + ')</span>' +
          '<span class="chip">희신 ' + (y.heeKey || '-') + (y.heeKey ? '(' + J.OH_HANJA[y.heeKey] + ')' : '') + '</span>' +
          '<span class="chip chip-mid">' + J.esc(r.eokbu.level) + ' · ' + J.esc(r.gyeokguk.name) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="rh-seal" aria-hidden="true"><b>擇日</b><i>正運</i></div>' +
      '<div class="pillars" style="grid-column:1/-1">' + pillars + '</div>';
  }

  /* ================= 날짜 계산 ================= */
  function dayPillar(y, m, d) { return E.internal.dayPillarForDate(y, m, d); }

  function monthBranchAt(y, m, d) {
    const t = E.terms.termAtOrBefore(J.kstNoonMs(y, m, d), true);
    return t ? JEOL_BRANCH[t.name] : 2;
  }

  function natalBranches() {
    const out = [];
    state.r.pillars.forEach(function (p) {
      if (p.unknown) return;
      out.push({ key: p.key, idx: p.branch.idx, label: { year: '년지', month: '월지', day: '일지', hour: '시지' }[p.key] });
    });
    return out;
  }

  function natalKongmang() {
    const day = state.r.pillars.filter(function (p) { return p.key === 'day'; })[0];
    if (!day || !day.ganji) return [];
    return E.internal.kongmangFor(day.ganji) || [];
  }

  /* --- 하루 점수 --- */
  function scoreDay(y, m, d) {
    const r = state.r;
    const purpose = state.purpose;
    const gp = dayPillar(y, m, d);
    const stem = STEMS[gp.stem], branch = BRANCHES[gp.branch];
    const mb = monthBranchAt(y, m, d);
    const jik = J.jikOf(gp.branch, mb);
    const dayDM = r.dayMaster.stem;
    const natal = natalBranches();
    const dayNatal = natal.filter(function (x) { return x.key === 'day'; })[0] || { idx: 2 };
    const kong = natalKongmang();
    const yong = r.yongsin || {};

    const stemOh = J.OH[stem.oh], branchOh = J.OH[branch.oh];
    const stemRole = J.roleOf(r, stemOh), branchRole = J.roleOf(r, branchOh);
    const stemSip = E.internal.shipsinForStem(dayDM, gp.stem);
    const branchSip = E.internal.shipsinForBranch(dayDM, gp.branch);
    const uns = E.tables.UNSEONG[E.internal.unseongFor(dayDM, gp.branch)];

    let score = 64;
    const reasons = [], cautions = [];
    const chips = [];

    /* 1) 오행 작용 */
    const R_STEM = { 용신: 11, 희신: 7, 한신: 2, 기신: -8, 구신: -3 };
    const R_BRANCH = { 용신: 16, 희신: 11, 한신: 3, 기신: -12, 구신: -5 };
    score += R_STEM[stemRole] || 0;
    score += R_BRANCH[branchRole] || 0;
    if (stemRole === '용신' || stemRole === '희신') {
      reasons.push('그날 천간은 ' + stem.hangul + '(' + stem.hanja + '), ' + stemOh + '(' + J.OH_HANJA[stemOh] + ') 기운이라 내게 ' + stemRole + J.josaRo(stemRole) + ' 들어옵니다. ' + J.OH_EASY[stemOh] + '의 ' + OH_WORD[stemOh] + J.josaIga(OH_WORD[stemOh]) + ' 살아나는 날이에요.');
    }
    if (branchRole === '용신' || branchRole === '희신') {
      reasons.push('일진의 뿌리인 ' + branch.hangul + '(' + branch.hanja + ') 지지가 ' + branchRole + ' 자리입니다. 하루의 바탕 기운이 내 사주와 같은 방향을 봅니다.');
    }
    if (branchRole === '기신') {
      cautions.push('지지가 ' + branchOh + '(' + J.OH_HANJA[branchOh] + ') 기신이라 몸이 무겁고 지출이 새기 쉬운 날입니다. 큰 결제·보증은 다음 날로 미루세요.');
    }

    /* 2) 12운성 */
    const unsScore = J.UNSEONG_SCORE[uns] || 0;
    score += unsScore;
    if (unsScore >= 5) reasons.push('일진의 12운성(十二運星)이 ' + uns + J.josaRo(uns) + ' 힘이 차오르는 자리입니다. 미뤄 둔 신청·연락을 이날 꺼내면 반응이 빠릅니다.');
    else if (unsScore <= -3) cautions.push('12운성이 ' + uns + J.josaRo(uns) + ' 기운이 빠지는 날입니다. 무리한 일정을 몰아넣지 말고, 준비와 점검에 쓰세요.');

    /* 3) 원국 지지와의 관계 */
    const REL_DAY = { chung: -13, hyung: -7, pa: -4, hae: -4, wonjin: -6, yukhap: 8, samhap: 5, banghap: 4, same: 2 };
    const REL_ETC = { chung: -3, hyung: -2, wonjin: -2, yukhap: 2, samhap: 2, banghap: 1 };
    natal.forEach(function (n) {
      const rels = J.relations(n.idx, gp.branch);
      if (!rels.length) return;
      const isDay = n.key === 'day';
      rels.forEach(function (rel) {
        if (isDay) {
          score += REL_DAY[rel] || 0;
          if (rel === 'yukhap') reasons.push('내 일지 ' + BRANCHES[n.idx].hangul + '(' + BRANCHES[n.idx].hanja + ')' + J.josaWa(BRANCHES[n.idx].hangul) + ' 육합(六合)이 맞물립니다. 사람과 일이 부드럽게 연결되고, 약속이 자연스럽게 성사되는 날이에요.');
          if (rel === 'samhap') reasons.push('내 일지와 삼합(三合)을 이뤄 여럿이 모이는 자리에서 힘이 실립니다. 상견례·모임·공동 작업에 유리합니다.');
          if (rel === 'banghap') reasons.push('내 일지와 방합(方合)이 되어 같은 편끼리 힘이 모입니다. 가족·동료와 방향을 맞추기 좋습니다.');
          if (rel === 'same') reasons.push('내 일지와 같은 지지가 겹쳐 내 색이 진해지는 날입니다. 내 이름을 걸고 결정하기에 힘이 붙습니다.');
          if (rel === 'chung') cautions.push('내 일지와 충(沖)이 걸립니다. 이동·일정 변경·말이 엇갈리는 일이 생기기 쉬우니 약속 시간을 20분 여유 있게 잡으세요.');
          if (rel === 'hyung') cautions.push('내 일지와 형(刑)이 들어 서류·관계에서 사소한 마찰이 생기기 쉽습니다. 서명 전 문구를 한 번 더 읽으세요.');
          if (rel === 'wonjin') cautions.push('내 일지와 원진(怨嗔)이 걸려 가까운 사람과 서운한 말이 오가기 쉽습니다. 말투를 반 박자 낮추세요.');
          if (rel === 'pa' || rel === 'hae') cautions.push('내 일지와 ' + J.REL_NAME[rel] + '이 들어 계획이 중간에 어긋나기 쉽습니다. 예비 동선·예비 예산을 남겨 두세요.');
        } else {
          score += REL_ETC[rel] || 0;
        }
      });
    });
    const dayRels = J.relations(dayNatal.idx, gp.branch);

    /* 4) 귀인·신살·공망 */
    const cheoneul = (J.CHEONEUL[dayDM] || []).indexOf(gp.branch) >= 0;
    const munchang = J.MUNCHANG[dayDM] === gp.branch;
    if (cheoneul) { score += 5; reasons.push('천을귀인(天乙貴人)이 들어 막힌 일에 도움의 손길이 생깁니다. 부탁할 일이 있으면 이날 꺼내 보세요.'); }
    if (munchang) { score += 3; reasons.push('문창귀인(文昌貴人)이 자리해 문서·시험·발표가 매끄럽게 풀립니다.'); }
    if (kong.indexOf(gp.branch) >= 0) { score -= 4; cautions.push('내 일주의 공망(空亡) 지지가 드는 날입니다. 서류·연락이 한 번 헛돌 수 있어 확인 전화를 한 번 더 하세요.'); }

    /* 5) 12직 */
    const jikScore = (J.JIK_BY_PURPOSE[purpose] || [])[jik.idx] || 0;
    score += jikScore;
    if (jikScore >= 6) reasons.push('전통 택일의 ' + jik.key + '일(' + jik.mean + ')입니다. ' + jik.note);
    else if (jikScore <= -8) cautions.push(jik.key + '일(' + jik.mean + ')이라 ' + PURPOSE.avoid(purpose) + '에는 힘이 덜 붙습니다. ' + jik.note);

    /* 6) 목적별 십성 */
    const stemSipN = J.SIP[stemSip], branchSipN = J.SIP[branchSip];
    const pScore = purposeScore(purpose, stemSipN, branchSipN, stemOh, branchOh, gp.branch, r);
    score += pScore.delta;
    pScore.reasons.forEach(function (t) { reasons.push(t); });
    pScore.cautions.forEach(function (t) { cautions.push(t); });

    score = Math.max(8, Math.min(97, Math.round(score)));
    const verdict = score >= 84 ? '길일' : score >= 63 ? '평일' : '주의일';
    const tone = score >= 84 ? 'good' : score >= 63 ? 'mid' : 'care';

    chips.push({ t: '일진 ' + stem.hanja + branch.hanja + '(' + stem.hangul + branch.hangul + ')', cls: 'chip-gold' });
    chips.push({ t: '천간 ' + stemSipN, cls: '' });
    chips.push({ t: '지지 ' + branchSipN, cls: '' });
    chips.push({ t: '12운성 ' + uns, cls: 'chip-mid' });
    if (dayRels.length) chips.push({ t: '일지 ' + dayRels.map(function (x) { return J.REL_NAME[x]; }).join('·'), cls: dayRels.indexOf('chung') >= 0 ? 'chip-care' : '' });
    if (cheoneul) chips.push({ t: '천을귀인', cls: '' });

    const slots = scoreHours(gp, dayNatal.idx, r);

    return {
      y: y, m: m, d: d, dow: J.weekdayOf(y, m, d),
      gp: gp, stem: stem, branch: branch, jik: jik, uns: uns,
      score: score, verdict: verdict, tone: tone,
      reasons: dedupe(reasons), cautions: dedupe(cautions), chips: chips, slots: slots,
      stemSip: stemSipN, branchSip: branchSipN, jikScore: jikScore,
    };
  }

  const OH_WORD = { 목: '기획력과 성장욕', 화: '표현력과 열정', 토: '안정과 신뢰', 금: '결단과 정리', 수: '지혜와 흐름' };

  const PURPOSE = {
    avoid: function (p) {
      return { move: '이사·입주', marry: '혼례·상견례', open: '개업·창업', contract: '계약·서명', exam: '시험·면접', travel: '먼 길·출장' }[p] || '큰일';
    },
  };

  /* 목적별 십성·오행 보정 */
  function purposeScore(purpose, sSip, bSip, stemOh, branchOh, dayBranch, r) {
    const out = { delta: 0, reasons: [], cautions: [] };
    function add(sip, w, goodTxt, badTxt) {
      const hits = [];
      if (sSip === sip) hits.push('천간');
      if (bSip === sip) hits.push('지지');
      if (!hits.length) return;
      out.delta += w * (hits.length > 1 ? 1.4 : 1);
      if (w > 0 && goodTxt) out.reasons.push(goodTxt);
      if (w < 0 && badTxt) out.cautions.push(badTxt);
    }

    if (purpose === 'move') {
      if (branchOh === '토') { out.delta += 4; out.reasons.push('일진 지지가 토(土) 기운이라 터를 잡는 일에 안정감이 붙습니다. 계약서·등기 서류를 이날 정리하면 좋아요.'); }
      add('정재', 3, '정재(正財)가 들어 살림의 기반을 다지는 날입니다. 이사 비용·견적을 확정하기 좋습니다.', null);
      add('정관', 3, '정관(正官)이 들어 집주인·중개사와의 약속이 정식으로 매듭지어지기 좋습니다.', null);
      add('겁재', -4, null, '겁재(劫財)가 겹쳐 이사 비용이 예상보다 새기 쉽습니다. 견적을 두 곳 비교하고 예비비를 남기세요.');
      add('상관', -2, null, '상관(傷官)이 들어 말이 앞서기 쉽습니다. 중개사·이웃과의 대화는 문자로 남기세요.');
      add('편관', -2, null, '편관(偏官)이 들어 일정을 조이는 일이 생깁니다. 이사 날짜를 하루 앞당겨 두는 편이 안전합니다.');
    }
    if (purpose === 'marry') {
      add('정관', 3, '정관(正官)이 들어 양가 어른 앞에서 예의와 형식이 갖춰지는 날입니다.', null);
      add('정재', 3, '정재(正財)가 들어 예물·식장 비용 이야기가 차분히 정리됩니다.', null);
      add('상관', -4, null, '상관(傷官)이 들어 가까운 사이에도 말이 세게 나갈 수 있습니다. 서운한 말은 하루 묵혔다 전하세요.');
      add('겁재', -3, null, '겁재(劫財)가 들어 축의·비용에서 비교가 생기기 쉽습니다. 금액은 미리 합의해 두세요.');
      add('편관', -2, null, '편관(偏官)이 들어 긴장이 커지기 쉬우니 예식 순서를 종이에 적어 두세요.');
    }
    if (purpose === 'open') {
      add('편재', 5, '편재(偏財)가 들어 판이 커지고 손님이 늘어나는 날입니다. 개업·첫 영업에 좋습니다.', null);
      add('정재', 4, '정재(正財)가 들어 매출이 꾸준히 쌓이는 구조를 만들기 좋은 날입니다.', null);
      add('식신', 4, '식신(食神)이 들어 손님에게 내놓는 상품·서비스가 자연스럽게 알려집니다.', null);
      add('상관', 2, '상관(傷官)의 재능이 살아나 홍보 문구·첫인상이 눈에 띄는 날입니다.', null);
      add('겁재', -5, null, '겁재(劫財)가 겹친 날은 첫 매출보다 경쟁·분쟁이 먼저 보일 수 있습니다. 오픈은 하루 뒤로 미루는 편이 낫습니다.');
      add('편인', -2, null, '편인(偏印)이 들어 준비만 길어지기 쉽습니다. 문을 여는 시각을 정해 두세요.');
    }
    if (purpose === 'contract') {
      add('정관', 5, '정관(正官)이 들어 계약이 문서로 단단히 남습니다. 서명·도장 찍기에 가장 어울리는 기운입니다.', null);
      add('정인', 4, '정인(正印)이 들어 증명서·등기·인감 같은 서류가 매끄럽게 처리됩니다.', null);
      add('정재', 3, '정재(正財)가 들어 매매가·보증금 조건을 차분히 맞추기 좋습니다.', null);
      add('상관', -4, null, '상관(傷官)이 들어 조건을 말로 바꾸고 싶어지기 쉽습니다. 구두 약속은 반드시 문자로 남기세요.');
      add('겁재', -4, null, '겁재(劫財)가 들어 권리·금액 다툼이 생길 수 있습니다. 특약 사항을 한 줄 더 넣으세요.');
      add('편재', -2, null, '편재(偏財)가 들어 큰 금액에 마음이 급해지기 쉽습니다. 하루 묵혀 다시 읽으세요.');
    }
    if (purpose === 'exam') {
      add('정인', 5, '정인(正印)이 들어 배운 것이 문서·답안으로 잘 나옵니다. 시험·면접에 힘이 붙는 날입니다.', null);
      add('편인', 3, '편인(偏印)이 들어 직관과 요령이 살아납니다. 낯선 문제를 푸는 데 유리합니다.', null);
      add('정관', 3, '정관(正官)이 들어 면접관 앞에서 태도가 단정하게 보입니다.', null);
      add('편재', -3, null, '편재(偏財)가 들어 마음이 밖으로 쏠리기 쉽습니다. 휴대폰을 잠시 내려놓으세요.');
      add('상관', -2, null, '상관(傷官)이 들어 답을 서두르다 실수하기 쉽습니다. 검토 시간을 10분 남기세요.');
      add('겁재', -2, null, '겁재(劫財)가 들어 경쟁심이 앞서기 쉽습니다. 내 속도대로 푸세요.');
    }
    if (purpose === 'travel') {
      const isYeokma = J.yeokmaOf(dayBranch || 0) === dayBranch;
      if (isYeokma) { out.delta += 6; out.reasons.push('그날 지지가 역마(驛馬) 자리입니다. 이동·출장·먼 길에 기운이 실리는 날이에요.'); }
      add('편재', 3, '편재(偏財)가 들어 낯선 곳에서 뜻밖의 이득·인연이 생기기 좋습니다.', null);
      add('정인', 2, '정인(正印)이 들어 길잡이·안내를 잘 만납니다.', null);
      add('겁재', -3, null, '겁재(劫財)가 들어 짐·지갑을 잃기 쉽습니다. 소지품을 한 번 더 확인하세요.');
      add('편관', -2, null, '편관(偏官)이 들어 교통 통제·지연이 생길 수 있습니다. 출발을 30분 앞당기세요.');
    }
    return out;
  }

  function dedupe(arr) {
    const seen = {};
    return arr.filter(function (t) { if (!t || seen[t]) return false; seen[t] = 1; return true; }).slice(0, 6);
  }

  /* --- 길시 --- */
  function scoreHours(gp, natalDayBranch, r) {
    const dayDM = r.dayMaster.stem;
    const out = [];
    for (let b = 0; b < 12; b++) {
      const hp = J.hourPillar(gp.stem, b);
      const hs = STEMS[hp.stem], hb = BRANCHES[b];
      const sRole = J.roleOf(r, J.OH[hs.oh]), bRole = J.roleOf(r, J.OH[hb.oh]);
      let sc = 52;
      sc += { 용신: 9, 희신: 6, 한신: 2, 기신: -6, 구신: -2 }[sRole] || 0;
      sc += { 용신: 12, 희신: 8, 한신: 2, 기신: -9, 구신: -3 }[bRole] || 0;
      const rel = J.relations(natalDayBranch, b);
      if (rel.indexOf('chung') >= 0) sc -= 9;
      if (rel.indexOf('hyung') >= 0) sc -= 4;
      if (rel.indexOf('yukhap') >= 0) sc += 5;
      if (rel.indexOf('samhap') >= 0) sc += 4;
      const relDay = J.relations(gp.branch, b);
      if (relDay.indexOf('chung') >= 0) sc -= 4;
      if (relDay.indexOf('same') >= 0) sc += 2;
      sc += (J.UNSEONG_SCORE[E.tables.UNSEONG[E.internal.unseongFor(dayDM, b)]] || 0) * 0.6;
      sc = Math.max(10, Math.min(96, Math.round(sc)));
      out.push({
        branch: b, name: J.HOUR_NAME[b], range: J.HOUR_RANGE[b], score: sc,
        chung: rel.indexOf('chung') >= 0 || relDay.indexOf('chung') >= 0,
        note: hourNote(b, sRole, bRole, rel, sc),
      });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    const safe = out.filter(function (x) { return x.chung !== true; });
    return (safe.length >= 3 ? safe : out).slice(0, 3);
  }

  function hourNote(b, sRole, bRole, rel, sc) {
    const good = (sRole === '용신' || sRole === '희신') && (bRole === '용신' || bRole === '희신');
    if (rel.indexOf('yukhap') >= 0) return '내 일지와 합이 들어 협의·서명에 좋은 시간';
    if (good) return '용신·희신 기운이 겹쳐 밀어붙이기 좋은 시간';
    if (sc >= 78) return '기운이 실리는 시간 — 중요한 통화·서명을 여기로';
    if (bRole === '용신' || bRole === '희신') return '내게 힘을 주는 기운이 도는 시간';
    if (rel.indexOf('chung') >= 0) return '부딪힘이 있어 중요한 통화는 피하세요';
    if (sc >= 64) return '무난히 진행되는 시간 — 미뤄 둔 연락에';
    return '짧은 확인·정리에 쓰기 좋은 시간';
  }

  /* ================= 달력 ================= */
  function renderPurposeTabs() {
    const box = J.$('#purposeTabs');
    if (!box) return;
    box.innerHTML = Object.keys(J.PURPOSE).map(function (k) {
      const p = J.PURPOSE[k];
      return '<button type="button" class="cand-tab' + (k === state.purpose ? ' is-on' : '') + '" data-ptab="' + k + '">' + p.ico + ' ' + p.name + '</button>';
    }).join('');
    J.$$('#purposeTabs .cand-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        state.purpose = b.dataset.ptab;
        state.picked = null;
        renderPurposeTabs(); renderToday(); renderCalendar(); renderHanji(); renderDetail(null);
      });
    });
  }

  function renderCalendar() {
    const y = state.year, m = state.month;
    const days = [];
    for (let d = 1; d <= J.daysInMonth(y, m); d++) days.push(scoreDay(y, m, d));
    state.days = days;
    const startDow = J.weekdayOf(y, m, 1);
    const today = new Date();
    const tY = today.getFullYear(), tM = today.getMonth() + 1, tD = today.getDate();

    J.$('#calMonth').innerHTML = y + '년 ' + m + '월<em>' + purposeName() + ' 길일</em>';
    J.$('#calPurpose').innerHTML = '기준 · <b style="color:var(--gold-soft)">' + J.PURPOSE[state.purpose].ico + ' ' + J.PURPOSE[state.purpose].name + '</b>';

    const best = days.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
    J.$('#bestStrip').innerHTML = best.map(function (x) {
      return '<button type="button" class="best-pill" data-day="' + x.d + '">' +
        '★ ' + m + '/' + x.d + ' (' + J.WEEK[x.dow] + ') <small>' + x.score + '점 · ' + x.jik.key + '일</small></button>';
    }).join('');

    let html = ['일', '월', '화', '수', '목', '금', '토'].map(function (w, i) {
      return '<div class="cal-dow' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</div>';
    }).join('');
    for (let i = 0; i < startDow; i++) html += '<div class="day is-empty" aria-hidden="true"></div>';
    days.forEach(function (x) {
      const isToday = (y === tY && m === tM && x.d === tD);
      const cls = ['day', 'd-' + x.tone];
      if (x.dow === 0) cls.push('sun');
      if (x.dow === 6) cls.push('sat');
      if (isToday) cls.push('is-today');
      if (state.picked === x.d) cls.push('is-picked');
      html += '<button type="button" class="' + cls.join(' ') + '" data-day="' + x.d + '" title="' + m + '월 ' + x.d + '일 · ' + x.stem.hanja + x.branch.hanja + '일 · ' + x.jik.key + '일 · ' + x.score + '점" aria-label="' + m + '월 ' + x.d + '일 ' + x.stem.hangul + x.branch.hangul + '일 ' + x.verdict + '">' +
          '<span class="d-num">' + x.d + '<small>' + x.stem.hangul + x.branch.hangul + '</small></span>' +
          '<span class="d-ganji">' + x.stem.hanja + x.branch.hanja + '</span>' +
          '<span class="d-jik">' + x.jik.key + '일 · ' + x.uns + '</span>' +
          '<span class="d-score"><i class="bar"><i style="width:' + Math.round(x.score) + '%"></i></i>' + x.score + '</span>' +
          (x.tone === 'care' ? '<span class="d-care-tag">주의</span>' : '') +
        '</button>';
    });
    J.$('#calGrid').innerHTML = html;
    J.$$('#calGrid .day[data-day], .best-pill').forEach(function (b) {
      b.addEventListener('click', function () {
        state.picked = Number(b.dataset.day);
        J.$$('#calGrid .day').forEach(function (x) { x.classList.toggle('is-picked', Number(x.dataset.day) === state.picked); });
        renderDetail(state.picked);
        const box = J.$('#dayDetail');
        if (box) {
          const top = box.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
  }

  function purposeName() { return J.PURPOSE[state.purpose].name; }

  function renderDetail(d) {
    const box = J.$('#dayDetail');
    if (!d) { box.innerHTML = '<p class="note" style="margin-top:14px">달력에서 날짜를 누르면 <b>그날이 왜 좋은지 · 조심할 점 · 추천 시간대</b>가 여기에 펼쳐집니다.</p>'; return; }
    const x = state.days.filter(function (v) { return v.d === d; })[0];
    if (!x) return;
    const r = state.r;
    const name = r.input.name;
    const verdictCls = x.tone === 'good' ? 'chip-gold' : x.tone === 'care' ? 'chip-care' : 'chip-mid';

    const slotHtml = x.slots.map(function (s, i) {
      return '<div class="time-slot' + (i === 0 ? ' best' : '') + '"><b>' + s.name + ' ' + s.range + '</b><span>' + s.score + '점 · ' + J.esc(s.note) + '</span></div>';
    }).join('');

    const goodList = x.reasons.length ? x.reasons : ['이날은 크게 밀어 주는 기운도, 크게 막는 기운도 없습니다. 하던 일을 이어 가기 좋은 평탄한 날이에요.'];
    const careList = x.cautions.length ? x.cautions : ['두드러진 흉(凶)은 없습니다. 그래도 서류·금액은 그날 한 번 더 확인하는 습관을 지키세요.'];

    J.$('#dayDetail').innerHTML =
      '<div class="day-detail">' +
        '<div class="dd-head">' +
          '<div>' +
            '<div class="dd-date">' + x.y + '년 ' + x.m + '월 ' + x.d + '일 (' + J.WEEK[x.dow] + ')' +
              '<em>' + x.stem.hanja + x.branch.hanja + '일 · ' + x.stem.hangul + x.branch.hangul + '일 · ' + x.jik.key + '일(' + x.jik.mean + ') · 12운성 ' + x.uns + '</em>' +
            '</div>' +
            '<div class="rh-chips" style="margin-top:10px">' + x.chips.map(function (c) { return '<span class="chip ' + c.cls + '">' + J.esc(c.t) + '</span>'; }).join('') + '</div>' +
          '</div>' +
          '<div class="dd-verdict"><div style="text-align:right"><div class="dd-score">' + x.score + '<small>/100</small></div>' +
            '<span class="chip ' + verdictCls + '">' + purposeName() + ' ' + x.verdict + '</span></div></div>' +
        '</div>' +
        '<div class="dd-body">' +
          '<div class="dd-col"><h5>이날이 좋은 이유</h5><ul>' + goodList.map(function (t) { return '<li>' + J.esc(t) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="dd-col care"><h5 class="care">조심할 점</h5><ul>' + careList.map(function (t) { return '<li>' + J.esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="dd-body g3" style="margin-top:18px">' +
          '<div class="dd-col" style="grid-column:span 2"><h5>추천 시간대 (길시)</h5><div class="time-slots">' + slotHtml + '</div>' +
            '<p class="note">시간은 한국 표준시 기준이고, 진태양시 보정(서울 -32분)은 반영하지 않은 벽시계 시각입니다. 예식·계약 시각을 정할 때 참고하세요.</p></div>' +
          '<div class="dd-col"><h5>' + J.esc(name) + ' 님께 한마디</h5><p style="font-size:12.8px;color:var(--ink-2);line-height:1.66;margin:0">' + J.esc(oneLine(x, name)) + '</p></div>' +
        '</div>' +
      '</div>';
  }

  function oneLine(x, name) {
    if (x.tone === 'good') {
      return name + ' 님, 이날은 ' + purposeName() + '에 힘이 실리는 날이에요. 미뤄 둔 연락·예약·서명을 오전 ' + x.slots[0].range.split('~')[0] + ' 이후로 잡아 보세요. 결정은 하루 전에 미리 정해 두면 마음이 덜 급해집니다.';
    }
    if (x.tone === 'care') {
      return name + ' 님, 이날은 ' + purposeName() + J.josaEul(purposeName()) + ' 꼭 해야 한다면 서류와 시간 여유를 넉넉히 두세요. 가능하면 달력의 길일로 하루만 옮겨도 훨씬 편안해집니다. 같은 달 안에서 점수가 높은 날을 함께 표시해 두었어요.';
    }
    return name + ' 님, 이날은 무난한 편이에요. 큰 결정보다 준비·점검·연락에 쓰면 좋습니다. 이미 정한 날이라면 오전에 서류를 먼저 챙기고, 오후에는 여유를 두세요.';
  }

  /* ================= 이 달 한지 요약 ================= */
  function renderHanji() {
    if (!state.days.length) return;
    const y = state.year, m = state.month, r = state.r;
    const goods = state.days.filter(function (x) { return x.tone === 'good'; });
    const cares = state.days.filter(function (x) { return x.tone === 'care'; });
    const best = state.days.slice().sort(function (a, b) { return b.score - a.score; })[0];
    const p = J.PURPOSE[state.purpose];
    const yong = r.yongsin.yongKey, hee = r.yongsin.heeKey;

    J.$('#monthHanji').innerHTML =
      '<p class="hj-kicker">MONTHLY GUIDE · ' + y + '.' + J.pad(m) + '</p>' +
      '<div class="hj-seal" aria-hidden="true">擇吉</div>' +
      '<h3>' + J.esc(r.input.name) + ' 님의 ' + m + '월 ' + p.name + ' — 길일 ' + goods.length + '일, 주의일 ' + cares.length + '일</h3>' +
      '<p style="margin:0">' + J.esc(summaryLine(r, goods, cares, best)) + '</p>' +
      '<div class="hj-grid">' +
        '<div class="hj-cell"><b>가장 좋은 날</b><span>' + (best ? m + '월 ' + best.d + '일 (' + J.WEEK[best.dow] + ') · ' + best.score + '점' : '-') + '</span><em>' + (best ? best.jik.key + '일 · ' + best.uns : '') + '</em></div>' +
        '<div class="hj-cell"><b>길일 모음</b><span>' + (goods.length ? goods.slice(0, 6).map(function (x) { return x.d + '일'; }).join(' · ') : '이 달은 없음') + '</span><em>' + (goods.length > 6 ? '외 ' + (goods.length - 6) + '일' : '달력의 금색 칸') + '</em></div>' +
        '<div class="hj-cell"><b>피하면 좋은 날</b><span>' + (cares.length ? cares.slice(0, 4).map(function (x) { return x.d + '일'; }).join(' · ') : '없음') + '</span><em>' + (cares.length > 4 ? '외 ' + (cares.length - 4) + '일' : '달력의 붉은 칸') + '</em></div>' +
        '<div class="hj-cell"><b>나를 돕는 기운</b><span>' + yong + '(' + J.OH_HANJA[yong] + ') · ' + hee + '(' + J.OH_HANJA[hee] + ')</span><em>' + J.OH_INFO[yong].color + ' · ' + J.OH_INFO[yong].place + ' 방향</em></div>' +
      '</div>' +
      '<p class="hj-quote">' + J.esc(hanjiQuote(r, p)) + '</p>';
  }

  function summaryLine(r, goods, cares, best) {
    const p = J.PURPOSE[state.purpose];
    if (!goods.length) {
      return '이 달은 ' + p.name + '에 크게 밀어 주는 날이 드물어요. 급하지 않다면 다음 달 길일로 넘기고, 이번 달은 준비와 서류 정리에 쓰는 편이 좋습니다.';
    }
    const gap = goods.length >= 6 ? '고르기 넉넉한' : goods.length >= 3 ? '고를 만한' : '손에 꼽히는';
    return '이 달은 ' + p.name + '에 쓸 수 있는 날이 ' + gap + ' 달이에요. 그중 ' + best.d + '일이 가장 힘이 실리고, ' +
      (cares.length ? cares[0].d + '일 무렵은 ' + (cares[0].jik.key === '破' ? '파일(破日)' : '기운이 무거운 날') + '이라 한 칸 비켜 두면 좋습니다.' : '크게 피할 날은 없습니다.');
  }

  function hanjiQuote(r, p) {
    const y = r.yongsin;
    const map = {
      move: '이사는 서두르는 마음보다 하루 더 두는 여유가 집의 기운을 바꿉니다. 짐을 들이는 시각은 오전이 좋고, 첫 식사는 ' + J.OH_INFO[y.yongKey].food.split(',')[0] + '로 차려 보세요.',
      marry: '혼례 날은 두 사람의 사주를 함께 봐야 완성됩니다. 이 달력으로 양가 일정의 후보를 세 개 추리고, 최종 날짜는 두 분 명식으로 한 번 더 확인하세요.',
      open: '개업은 문을 여는 시각이 절반입니다. 첫 손님을 맞는 시간을 오전 ' + (r.dayMaster ? '10시' : '10시') + ' 전후로 잡고, 간판·현수막은 전날 밤에 걸어 두세요.',
      contract: '계약은 좋은 날 서명보다 나쁜 조항을 지우는 일이 먼저입니다. 이 달 길일에 서명하되, 특약과 해지 조건은 하루 전에 소리 내어 읽어 보세요.',
      exam: '시험은 날의 기운보다 준비의 양이 크게 작용합니다. 길일에 모의고사를 한 번 치르고, 전날은 22시 전에 잠드는 쪽이 점수를 지킵니다.',
      travel: '먼 길은 출발 시각이 반입니다. 길시에 출발표를 잡고, 짐은 전날 밤에 차에 싣지 말고 당일 아침에 옮기면 잊는 것이 줄어요.',
    };
    return map[state.purpose] || '';
  }

  /* ================= 오늘 대시보드 ================= */
  function renderToday() {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    if (y < 2026 || y > 2027) {
      J.$('#todayCard').innerHTML = '<p class="note">오늘(' + y + '.' + m + '.' + d + ')은 캘린더 계산 범위(2026~2027) 밖이라 오늘의 일진은 달력에서 날짜를 눌러 확인해 주세요.</p>';
      return;
    }
    const saved = state.purpose;
    const x = scoreDay(y, m, d); // 목적은 현재 선택 그대로
    state.purpose = saved;
    const r = state.r;
    const yong = r.yongsin.yongKey, gi = J.OH.filter(function (k) { return J.roleOf(r, k) === '기신'; })[0] || J.OH.filter(function (k) { return k !== yong; })[0];
    const info = J.OH_INFO[yong];
    J.$('#todayLabel').textContent = y + '.' + J.pad(m) + '.' + J.pad(d) + ' ' + J.WEEK[J.weekdayOf(y, m, d)] + '요일 기준';

    const verdictCls = x.tone === 'good' ? 'chip-gold' : x.tone === 'care' ? 'chip-care' : 'chip-mid';
    J.$('#todayCard').innerHTML =
      '<div class="today-main">' +
        '<div class="today-date">' + m + '월 ' + d + '일 · ' + J.WEEK[J.weekdayOf(y, m, d)] + '요일</div>' +
        '<div class="today-ganji">' + x.stem.hanja + x.branch.hanja + '<small>' + x.stem.hangul + x.branch.hangul + '일 · ' + x.jik.key + '일</small></div>' +
        '<div class="rh-chips"><span class="chip ' + verdictCls + '">오늘은 ' + x.verdict + '</span>' +
          '<span class="chip">' + x.stemSip + ' · ' + x.branchSip + '</span>' +
          '<span class="chip chip-mid">12운성 ' + x.uns + '</span></div>' +
        '<p class="today-line" style="margin:10px 0 0">' + J.esc(todayLine(x, r.input.name)) + '</p>' +
      '</div>' +
      '<div class="rh-chips" style="align-content:flex-start">' +
        '<div class="stat-grid" style="grid-template-columns:1fr 1fr;width:100%;margin-top:0">' +
          '<div class="stat-cell is-gold"><b>행운 색</b><span>' + info.color + '</span><em>가방·지갑처럼 몸에 가까운 것부터</em></div>' +
          '<div class="stat-cell is-gold"><b>행운 숫자</b><span>' + info.num + '</span><em>비밀번호·좌석·날짜 고를 때</em></div>' +
          '<div class="stat-cell is-gold"><b>행운 방향</b><span>' + info.place + '</span><em>책상·산책·외출 방향</em></div>' +
          '<div class="stat-cell is-gold"><b>오늘 피할 일</b><span>' + gi + '(' + J.OH_HANJA[gi] + ') 기운 과다</span><em>' + J.esc(avoidLine(gi)) + '</em></div>' +
        '</div>' +
        '<div class="time-slots" style="width:100%">' + x.slots.map(function (s, i) { return '<div class="time-slot' + (i === 0 ? ' best' : '') + '"><b>' + s.name + ' ' + s.range + '</b><span>오늘의 길시 ' + (i + 1) + '순</span></div>'; }).join('') + '</div>' +
      '</div>';
  }

  function todayLine(x, name) {
    if (x.tone === 'good') return name + ' 님, 오늘은 ' + x.jik.key + '일(' + x.jik.mean + ')로 기운이 앞으로 나아갑니다. 미뤄 둔 연락·신청·약속을 오늘 안에 하나만 끝내 보세요.';
    if (x.tone === 'care') return name + ' 님, 오늘은 ' + x.jik.key + '일이라 밀어붙이기보다 지키는 날이에요. 큰 결제·서명은 내일로 넘기고, 몸을 따뜻하게 하세요.';
    return name + ' 님, 오늘은 평탄한 흐름입니다. 새 일을 벌이기보다 정리·점검에 쓰면 내일이 가벼워집니다.';
  }
  function avoidLine(oh) {
    return {
      목: '새 일을 동시에 벌리기, 충동적인 지출',
      화: '과음·말다툼, 밤늦은 야외 일정',
      토: '미루기·과식, 큰 결정을 하루에 몰기',
      금: '날카로운 말, 무리한 계약·서명',
      수: '밤샘·과도한 음주, 결정 미루기',
    }[oh] || '큰 지출과 충동적인 결정';
  }

  /* ================= 개운 ================= */
  function renderLuck() {
    const r = state.r;
    const y = r.yongsin;
    const info = J.OH_INFO[y.yongKey], hee = J.OH_INFO[y.heeKey] || info;
    const p = J.PURPOSE[state.purpose];
    J.$('#luckGrid').innerHTML =
      '<div class="luck-item"><span class="li-ico">🎨</span><b>행운 색</b><span>' + info.color + '</span><em>' + J.OH_EASY[y.yongKey] + '(' + y.yongKey + ') 기운을 채우는 색 — ' + p.name + ' 당일 소품으로</em></div>' +
      '<div class="luck-item"><span class="li-ico">🧭</span><b>행운 방향</b><span>' + info.place + '</span><em>집을 구할 때·책상을 놓을 때 ' + info.place + '을 등지지 않게</em></div>' +
      '<div class="luck-item"><span class="li-ico">🔢</span><b>행운 숫자</b><span>' + info.num + '</span><em>날짜·호수·좌석을 고를 때 참고</em></div>' +
      '<div class="luck-item wide"><span class="li-ico">🌱</span><b>3주 루틴</b><span>' + J.esc(info.act) + '</span><em>' + J.esc(hee.act) + '도 함께 — 전부 하지 말고 하나만 골라 3주 해 보세요</em></div>';
    J.$('#luckNote').innerHTML = '※ 개운법은 전통 오행 배속을 참고한 생활 습관입니다. ' + J.esc(r.input.name) + ' 님의 부족 오행은 <b>' + (J.ohIndex(r).lack.join('·') || '없음') + '</b>, 용신은 <b>' + y.yongKey + '(' + J.OH_HANJA[y.yongKey] + ')</b>이에요. 집들이·개업 첫 손님 맞이는 ' + info.place + ' 방향을 바라보는 자리가 좋습니다.';
  }

  document.addEventListener('DOMContentLoaded', init);

  // 검수용 훅 (화면에는 영향 없음)
  window.__JW_TAEGIL = { scoreDay: scoreDay, state: state };
})();
