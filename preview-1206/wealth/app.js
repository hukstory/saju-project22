/* 정운 재물·사업·직업 적성 마스터
 * 재성·관성·식상 비중과 신강/신약으로 재물 그릇을 진단하고,
 * 오행·십성 적합도로 업종 TOP5와 3개년 타이밍을 계산한다. */
(function () {
  'use strict';
  const J = window.JW, E = J.E;
  const state = { r: null, status: 'biz' };

  const JEOL_BRANCH = { 입춘: 2, 경칩: 3, 청명: 4, 입하: 5, 망종: 6, 소서: 7, 입추: 8, 백로: 9, 한로: 10, 입동: 11, 대설: 0, 소한: 1 };
  const JEOL_ORDER = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];

  /* ================= 업종 사전 ================= */
  const INDUSTRIES = [
    { name: 'IT · 앱 · 플랫폼', oh: ['수', '금'], sip: ['식상', '재성'], watch: '기술은 빠르지만 경쟁도 빠릅니다. 처음부터 반복 매출(구독) 구조를 그려 두세요.' },
    { name: '콘텐츠 · 미디어 · 방송', oh: ['화'], sip: ['식상', '재성'], watch: '조회수에 흔들리지 않게 고정 스폰서·회원제를 한 축 만들어 두세요.' },
    { name: '교육 · 출판 · 기획', oh: ['목'], sip: ['인성', '식상'], watch: '강의는 사람이 곧 상품입니다. 몸이 상하지 않게 녹화·교재로 자산화하세요.' },
    { name: '금융 · 보험 · 투자', oh: ['금'], sip: ['재성', '관성'], watch: '내 돈과 고객 돈을 절대 섞지 말고, 손실 한도를 먼저 정하세요.' },
    { name: '부동산 · 중개 · 건설', oh: ['토'], sip: ['재성', '관성'], watch: '권리금·보증금·등기까지 서류로 남기세요. 말로 한 약속은 없는 것과 같습니다.' },
    { name: '요식 · 카페 · 프랜차이즈', oh: ['화', '토'], sip: ['식신', '재성'], watch: '맛보다 입지와 회전율입니다. 오픈 전 3개월 현금을 남겨 두세요.' },
    { name: '유통 · 무역 · 물류', oh: ['수'], sip: ['편재', '편관'], watch: '재고와 환율이 곧 리스크입니다. 한 번에 큰 물량을 잡지 마세요.' },
    { name: '제조 · 기계 · 자동차', oh: ['금'], sip: ['관성', '식상'], watch: '설비 투자는 길게 봅니다. 감가상각과 유지비를 함께 계산하세요.' },
    { name: '의료 · 바이오 · 헬스', oh: ['금', '수'], sip: ['인성', '관성'], watch: '자격과 규정이 수익을 지켜 줍니다. 홍보 문구는 법규를 먼저 확인하세요.' },
    { name: '인력 · 채용 · 컨설팅', oh: ['토', '목'], sip: ['인성', '재성'], watch: '사람을 중개하는 일은 신뢰가 자산입니다. 수수료 조건을 문서로 남기세요.' },
    { name: '법률 · 행정 · 공공', oh: ['금'], sip: ['관성', '인성'], watch: '안정적이지만 성장은 느립니다. 조직 밖 수입원을 하나 준비해 두면 좋습니다.' },
    { name: '뷰티 · 패션 · 라이프', oh: ['화', '목'], sip: ['식상'], watch: '트렌드가 빠릅니다. 재고를 얇게 돌리고 단골을 먼저 만드세요.' },
    { name: '마케팅 · 광고 · 영업', oh: ['화'], sip: ['편재', '식상'], watch: '성과급 구조라면 계약서에 지급 기준을 구체적으로 적으세요.' },
    { name: '연구 · 데이터 · 분석', oh: ['수', '금'], sip: ['편인', '정인'], watch: '연구가 돈이 되려면 문제 정의부터 고객 언어로 바꿔야 합니다.' },
    { name: '상담 · 심리 · 사주', oh: ['수', '토'], sip: ['인성', '식상'], watch: '경계가 무너지면 번아웃이 옵니다. 상담 시간과 휴무를 먼저 정하세요.' },
    { name: '게임 · 엔터 · IP', oh: ['화', '수'], sip: ['식상', '편재'], watch: '흥행은 복불복입니다. 한 작품에 전 재산을 걸지 마세요.' },
    { name: '여행 · 항공 · 호텔', oh: ['수'], sip: ['편재'], watch: '계절 변동이 큽니다. 비수기 고정비를 어떻게 줄일지 먼저 계산하세요.' },
    { name: '농림 · 식품 · 환경', oh: ['목', '토'], sip: ['식신'], watch: '날씨와 유통기한이 리스크입니다. 판로를 두 곳 이상 확보하세요.' },
  ];

  const MONEY_TYPE = {
    biz: { name: '사업형', tag: '판을 키워 버는 사람', flow: '사업형', rules: [
      '버는 힘은 있지만 남는 힘은 따로입니다. 매출의 10%는 손대지 않는 계좌로 먼저 옮기세요.',
      '동업은 지분·정산·퇴출 조건을 시작 전에 문서로 정합니다. 친할수록 문서가 사람을 지켜 줍니다.',
      '한 업종에 몰빵하기보다 잘 되는 하나에 집중하고, 나머지는 접는 결단을 빨리 하세요.',
    ] },
    org: { name: '조직 재무형', tag: '직책과 숫자로 버는 사람', flow: '월급형', rules: [
      '이직은 연봉보다 직책·권한을 보고 움직이세요. 같은 연봉이면 결정권이 있는 자리가 낫습니다.',
      '성과급·인센티브 조건은 입사 전에 문서로 받아 두세요. 말로 들은 숫자는 오래 남지 않습니다.',
      '월급의 일부를 자동이체로 떼어 투자 계좌에 넣으세요. 손으로 옮기면 반드시 씁니다.',
    ] },
    asset: { name: '자산관리형', tag: '모아서 굴리는 사람', flow: '투자형', rules: [
      '수익률보다 비중이 중요합니다. 한 자산이 전체의 30%를 넘지 않게 관리하세요.',
      '레버리지는 이자보다 ‘관리 가능한가’로 판단하세요. 밤에 잠이 오지 않으면 과한 것입니다.',
      '현금 6개월치는 투자 계좌 밖에 두세요. 그 돈이 있어야 급할 때 좋은 자산을 지킵니다.',
    ] },
    expert: { name: '전문직형', tag: '지식과 자격으로 버는 사람', flow: '월급형', rules: [
      '자격·경력이 곧 자산입니다. 매년 하나씩 ‘남에게 증명되는’ 자격이나 실적을 쌓으세요.',
      '전문성은 강하지만 판매가 약합니다. 글·강의로 내 이름을 알리는 일을 꾸준히 하세요.',
      '돈 관리는 단순하게: 자동 적립 + 저비용 지수형 + 현금 6개월치. 복잡하게 만들수록 새기 쉽습니다.',
    ] },
    solo: { name: '실력형', tag: '기술로 직접 버는 사람', flow: '사업형', rules: [
      '기술 하나로 먹고살 수 있지만, 몸이 곧 공장입니다. 단가를 올리거나 사람을 키우는 쪽으로 가야 합니다.',
      '외주·프로젝트는 계약금 30%를 먼저 받는 조건을 습관으로 만드세요.',
      '경쟁자와 비교하지 말고 대체하기 어려운 영역을 하나 정해 깊게 파세요.',
    ] },
    balance: { name: '균형형', tag: '여러 통로를 나눠 쓰는 사람', flow: '혼합형', rules: [
      '한 곳에서 크게 벌기보다 두세 개 수입원을 나눠 두면 흔들림이 적습니다.',
      '새 일을 벌일 때는 기존 일의 시간을 먼저 줄이세요. 시간은 늘지 않습니다.',
      '분기마다 수입원별 비중을 적어 보세요. 줄어드는 곳을 빨리 알아채는 것이 재물 관리의 핵심입니다.',
    ] },
  };

  /* ================= 초기화 ================= */
  function init() {
    const hourSel = J.$('#fHour');
    for (let h = 0; h < 24; h++) {
      const o = document.createElement('option');
      o.value = String(h); o.textContent = J.pad(h) + '시 무렵';
      hourSel.appendChild(o);
    }
    J.segInit(J.$('#inputPanel'), 'data-calendar', function (v) { J.$('#leapWrap').hidden = v !== 'lunar'; });
    J.segInit(J.$('#inputPanel'), 'data-gender');
    J.bindDate3(J.$('#inputPanel'));
    J.$$('.purpose-btn', J.$('#statusGrid')).forEach(function (b) {
      b.addEventListener('click', function () {
        state.status = b.dataset.status;
        J.$$('.purpose-btn', J.$('#statusGrid')).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        if (state.r) { renderInd(); renderGauges(); renderYears(); }
      });
    });
    J.$('#wealthForm').addEventListener('submit', function (e) { e.preventDefault(); analyze(); });
    J.$('#btnPrint').addEventListener('click', function () { window.print(); });
    J.$('#btnAgain').addEventListener('click', function () {
      J.$('#result').hidden = true; J.$('#inputPanel').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function analyze() {
    const err = J.$('#formErr');
    err.textContent = '';
    const dt = J.readDate3(J.$('#inputPanel'));
    if (!dt.ok) { err.textContent = dt.msg; return; }
    const calendar = J.segVal(J.$('#inputPanel'), 'data-calendar') || 'solar';
    const gender = J.segVal(J.$('#inputPanel'), 'data-gender') || '여';
    const hourRaw = J.$('#fHour').value;
    const hourKnown = hourRaw !== 'unknown';
    let r;
    try {
      r = E.calculate({
        name: J.$('#fName').value.trim() || '고객', gender: gender, calendar: calendar,
        lunarLeap: J.$('#fLeap').checked, y: dt.y, mo: dt.m, d: dt.d,
        h: hourKnown ? Number(hourRaw) : 12, mi: 0, hourKnown: hourKnown,
        yajaSeparated: true, standardTime: true,
      });
    } catch (e) {
      err.textContent = (e && e.message) ? e.message : '사주를 계산하지 못했습니다.';
      return;
    }
    state.r = r;
    r.__sip = J.sipIndex(r);
    r.__type = decideType(r);
    r.__vessel = vessel(r);
    J.$('#inputPanel').hidden = true;
    J.$('#result').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderHead(); renderTypeHanji(); renderStatusTabs(); renderType(); renderVessel(); renderInd(); renderRisks();
    renderGauges(); renderYears(); renderLuck();
  }

  /* ================= 진단 ================= */
  function decideType(r) {
    const g = r.__sip.groupPct;
    const Jae = g.재성, Gwan = g.관성, Sik = g.식상, In = g.인성, Bi = g.비겁;
    const p = r.__sip.pct;
    let key;
    if (Gwan >= 28 && Jae >= 17) key = 'org';
    else if (Jae >= 26 && Sik >= 12) key = 'biz';
    else if (Jae >= 20 && In >= 22) key = 'asset';
    else if (In >= 26 && Jae < 20) key = 'expert';
    else if (Jae < 15 && Bi >= 27) key = 'solo';
    else key = 'balance';

    const py = p.편재 || 0, jj = p.정재 || 0;
    const strong = r.eokbu.level === '신강';
    const sub = key === 'biz'
      ? (py > jj ? '유동적인 돈을 쫓는 편재(偏財) 중심 — 영업·제안·확장에 강합니다' : '단단한 돈을 쌓는 정재(正財) 중심 — 반복 매출을 만드는 데 강합니다')
      : key === 'org'
        ? '관성(官星)과 재성이 함께 있어 조직의 숫자로 인정받는 구조입니다'
        : key === 'asset'
          ? '인성(印星)이 재성을 받쳐 정보·자산을 관리하는 쪽에 강합니다'
          : key === 'expert'
            ? '인성(印星)이 두터워 자격·전문성으로 신뢰를 사는 구조입니다'
            : key === 'solo'
              ? '비겁(比劫)이 강해 내 손으로 직접 벌 때 힘이 나는 구조입니다'
              : '오행과 십성이 고르게 섞여 한 가지보다 배합에서 답을 찾는 구조입니다';
    return {
      key: key, name: MONEY_TYPE[key].name, tag: MONEY_TYPE[key].tag, flow: MONEY_TYPE[key].flow,
      rules: MONEY_TYPE[key].rules, sub: sub,
      strong: strong, jae: Jae, gwan: Gwan, sik: Sik, inn: In, bi: Bi, pyeonjae: py, jeongjae: jj,
    };
  }

  function vessel(r) {
    const t = r.__type;
    let score = 42 + t.jae * 0.75 + t.sik * 0.28 + t.inn * 0.16 - t.bi * 0.22 + (t.strong ? 9 : -3);
    score = Math.max(18, Math.min(96, Math.round(score)));
    let label, note;
    if (t.jae >= 28 && !t.strong) {
      label = '재다신약(財多身弱)';
      note = '돈은 크게 보이는데 혼자 지기에는 무거운 구조입니다. 지출을 시스템으로 막고, 큰 결정은 한 사람의 손에 몰지 마세요.';
    } else if (t.jae >= 24 && t.strong) {
      label = '신강재왕(身强財旺)';
      note = '벌 힘과 지킬 힘이 함께 있습니다. 직접 운영하는 사업·영업에서 그릇이 가장 크게 열립니다.';
    } else if (t.jae < 15 && t.strong) {
      label = '무재(無財) · 비겁 강';
      note = '재성보다 내 힘이 센 구조라, 돈은 ‘내가 만든 실력’에서 나옵니다. 투자 베팅보다 기술·전문성·단가 인상이 길입니다.';
    } else if (t.jae < 15 && !t.strong) {
      label = '재성 약 · 신약';
      note = '큰 판보다 안정된 소득이 맞습니다. 자동 적립·고정비 관리로 천천히 키우는 편이 마음이 편합니다.';
    } else if (t.inn >= 26 && t.jae >= 18) {
      label = '인재상생(印財相生)';
      note = '배운 것·자격·정보가 돈으로 바뀌는 구조입니다. 강의·컨설팅·콘텐츠처럼 지식을 파는 쪽이 잘 맞습니다.';
    } else {
      label = '중형 그릇';
      note = '한 번에 크게 벌기보다 통로를 두세 개로 나눌 때 안정적으로 커지는 그릇입니다.';
    }
    return { score: score, label: label, note: note };
  }

  function renderStatusTabs() {
    const box = J.$('#statusTabs');
    if (!box) return;
    const labels = { job: '💼 직장인 · 이직 고민', biz: '🚀 창업 · 자영업', invest: '📈 투자 · 자산관리' };
    box.innerHTML = Object.keys(labels).map(function (k) {
      return '<button type="button" class="cand-tab' + (k === state.status ? ' is-on' : '') + '" data-stab="' + k + '">' + labels[k] + '</button>';
    }).join('');
    J.$$('#statusTabs .cand-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        state.status = b.dataset.stab;
        renderStatusTabs(); renderInd(); renderGauges(); renderYears();
      });
    });
  }

  /* ================= 렌더 · 상단 ================= */
  function renderHead() {
    const r = state.r, t = r.__type, v = r.__vessel;
    const pillars = ['year', 'month', 'day', 'hour'].map(function (k) {
      const p = r.pillars.filter(function (x) { return x.key === k; })[0];
      if (!p) return '';
      const g = p.unknown ? null : p.ganji;
      return '<div class="pillar' + (k === 'day' ? ' is-day' : '') + '"><span class="pl-label">' + { year: '년주', month: '월주', day: '일주', hour: '시주' }[k] + '</span>' +
        '<span class="pl-glyph">' + (g ? E.tables.STEMS[g.stem].hanja + E.tables.BRANCHES[g.branch].hanja : '時?') + '</span>' +
        '<span class="pl-sip">' + (p.unknown ? '시각 모름' : (k === 'day' ? '나(我) · ' + J.SIP[p.branch.sip] : J.SIP[p.stem.sip] + ' · ' + J.SIP[p.branch.sip])) + '</span></div>';
    }).join('');
    J.$('#resultHead').innerHTML =
      '<div class="rh-left">' +
        '<p class="kicker">WEALTH CHART · 재물 적성</p>' +
        '<h2 class="rh-name">' + J.esc(r.input.name) + '<span> 님</span></h2>' +
        '<p class="rh-meta"><b>' + J.esc(r.birthLabel.solar) + '</b> · 일간 <b>' + r.dayMaster.hangul + '(' + r.dayMaster.hanja + ')</b> · ' + J.esc(r.eokbu.level) + ' · ' + J.esc(r.gyeokguk.name) + '</p>' +
        '<div class="rh-chips">' +
          '<span class="chip chip-gold">' + J.esc(t.name) + ' · 재물 그릇 ' + v.score + '점</span>' +
          '<span class="chip">재성 ' + Math.round(t.jae) + '%</span>' +
          '<span class="chip">식상 ' + Math.round(t.sik) + '%</span>' +
          '<span class="chip">관성 ' + Math.round(t.gwan) + '%</span>' +
          '<span class="chip chip-mid">' + v.label + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="rh-seal" aria-hidden="true"><b>財運</b><i>正運</i></div>' +
      '<div class="pillars" style="grid-column:1/-1">' + pillars + '</div>';
  }

  function renderType() {
    const r = state.r, t = r.__type;
    const yong = r.yongsin.yongKey;
    J.$('#typeMain').innerHTML =
      '<p class="type-kicker">MONEY TYPE · 돈 버는 방식</p>' +
      '<h3 class="type-name">' + J.esc(t.name) + '</h3>' +
      '<p class="type-sub">' + J.esc(t.tag) + ' · ' + J.esc(t.flow) + '</p>' +
      '<p class="type-body">' + J.esc(typeBody(r, t)) + '</p>' +
      '<p class="hj-quote" style="margin-top:12px;border-left:3px solid var(--gold);background:rgba(212,175,55,.07);padding:10px 12px;border-radius:0 8px 8px 0;font-size:12.5px;color:var(--ink-2)">' +
        '핵심 — ' + J.esc(oneLineMoney(r, t)) + '</p>';

    J.$('#mixList').innerHTML = [
      ['재성 (돈을 보는 눈)', t.jae, '정재 ' + (t.jeongjae || 0).toFixed(1) + '% · 편재 ' + (t.pyeonjae || 0).toFixed(1) + '%',
        t.jae >= 27 ? '돈의 흐름을 빨리 읽습니다. 기회가 보이면 잡는 힘이 있습니다.' : t.jae >= 18 ? '돈을 보는 눈은 평균 이상입니다. 고정 수입과 변동 수입을 나눠 두면 좋습니다.' : '재성은 약하지만 대신 실력·전문성으로 버는 쪽이 편합니다.'],
      ['식상 (만들어 내는 힘)', t.sik, '결과물·표현·기술',
        t.sik >= 20 ? '내가 만든 것을 팔 때 가장 잘 풀립니다. 콘텐츠·기술·요식 같은 ‘산출물’ 업종이 맞습니다.' : '아이디어보다 실행과 관리에서 강점이 나옵니다.'],
      ['관성 (지키는 규칙)', t.gwan, '정관·편관 · 직책·책임',
        t.gwan >= 25 ? '조직·자격·규정 안에서 인정받는 구조입니다. 대신 압박을 혼자 받지 않게 일정을 쪼개세요.' : '규칙에 묶이기보다 자율이 큰 자리에서 오래 갑니다.'],
    ].map(function (x) {
      return '<div class="mix-row"><div class="mr-top"><b>' + x[0] + '</b><em>' + x[1].toFixed(1) + '%</em></div>' +
        '<div class="score-bar"><i style="width:' + Math.max(3, Math.min(100, x[1] * 2.2)) + '%"></i></div>' +
        '<p>' + J.esc(x[2]) + ' — ' + J.esc(x[3]) + '</p></div>';
    }).join('') +
      '<div class="mix-row"><div class="mr-top"><b>인성 · 비겁</b><em>' + t.inn.toFixed(1) + '% · ' + t.bi.toFixed(1) + '%</em></div>' +
      '<p>인성은 배움·문서·정보, 비겁은 동료·경쟁·내 힘입니다. 비겁이 25%를 넘으면 동업·보증에서 한 번 더 확인하세요.</p></div>';
  }

  function typeBody(r, t) {
    const name = r.input.name;
    const yong = r.yongsin.yongKey;
    const base = {
      biz: name + ' 님은 돈이 ‘사람과 판’을 통해 들어오는 사주입니다. 재성이 ' + Math.round(t.jae) + '%로 두텁고 식상이 ' + Math.round(t.sik) + '% 받쳐 주어, 직접 만들고 직접 파는 구조에서 그릇이 열립니다. 월급에만 기대기보다 내 이름으로 남는 매출을 하나 만들어 두는 편이 훨씬 편합니다.',
      org: name + ' 님은 돈이 ‘조직과 직책’을 통해 들어오는 사주입니다. 관성 ' + Math.round(t.gwan) + '%와 재성 ' + Math.round(t.jae) + '%가 함께 있어, 숫자로 성과를 증명하고 책임을 지는 자리에서 인정받습니다. 혼자 뛰기보다 팀과 시스템을 쥐는 쪽이 유리합니다.',
      asset: name + ' 님은 돈이 ‘모으고 굴리는 힘’에서 커지는 사주입니다. 재성 ' + Math.round(t.jae) + '%에 인성 ' + Math.round(t.inn) + '%가 받쳐 주어, 정보와 자산을 관리하는 쪽에 강합니다. 다만 손으로 쓰는 지출을 자동이체로 막아 두어야 모은 돈이 남습니다.',
      expert: name + ' 님은 돈이 ‘자격과 신뢰’에서 나오는 사주입니다. 재성은 ' + Math.round(t.jae) + '%로 많지 않지만 인성 ' + Math.round(t.inn) + '%가 두터워, 배운 것을 증명하는 순간 단가가 올라갑니다. 영업보다 전문성으로 선택받는 구조입니다.',
      solo: name + ' 님은 돈이 ‘내 기술과 손’에서 나오는 사주입니다. 비겁 ' + Math.round(t.bi) + '%가 강해 남 밑에서보다 직접 할 때 힘이 나고, 재성은 ' + Math.round(t.jae) + '%로 얇아 ‘얼마나 버느냐’보다 ‘무엇으로 버느냐’가 중요합니다.',
      balance: name + ' 님은 한 가지 방식보다 ‘배합’에서 답을 찾는 사주입니다. 재성 ' + Math.round(t.jae) + '%, 식상 ' + Math.round(t.sik) + '%, 관성 ' + Math.round(t.gwan) + '%가 고르게 섞여 있어, 한 곳에 몰기보다 두세 통로를 나눌 때 안정적으로 커집니다.',
    }[t.key];
    return base + ' 사주가 필요로 하는 ' + yong + '(' + J.OH_HANJA[yong] + ') 기운을 업종·색·방향에서 채우면 같은 노력이 더 남습니다.';
  }

  function oneLineMoney(r, t) {
    const map = {
      biz: '버는 힘은 이미 있고, 남기는 장치가 승부처입니다.',
      org: '자리(직책)를 올릴수록 돈이 따라오는 구조입니다.',
      asset: '버는 것보다 굴리고 지키는 쪽에 재능이 있습니다.',
      expert: '단가를 올리는 유일한 방법은 대체 불가능해지는 것입니다.',
      solo: '손을 떼도 돌아가는 구조를 하나 만들어야 재물이 남습니다.',
      balance: '한 곳에 몰지 말고, 잘 되는 하나에 시간을 몰아주세요.',
    };
    return map[t.key] || '';
  }

  function renderVessel() {
    const r = state.r, v = r.__vessel, t = r.__type;
    const yong = r.yongsin.yongKey;
    J.$('#vesselCells').innerHTML =
      '<div class="luck-item"><span class="li-ico">🏺</span><b>재물 그릇</b><span>' + v.score + '점 · ' + J.esc(v.label) + '</span><em>' + J.esc(v.note) + '</em></div>' +
      '<div class="luck-item"><span class="li-ico">💧</span><b>돈이 새는 지점</b><span>' + J.esc(leakPoint(t)) + '</span><em>' + J.esc(leakFix(t)) + '</em></div>' +
      '<div class="luck-item"><span class="li-ico">🧭</span><b>맞는 수입 구조</b><span>' + J.esc(t.flow) + '</span><em>고정 수입 + 내가 만든 수입 1개를 기본으로 두세요</em></div>' +
      '<div class="luck-item"><span class="li-ico">🌱</span><b>재물을 키우는 기운</b><span>' + yong + '(' + J.OH_HANJA[yong] + ') · ' + J.OH_INFO[yong].color + '</span><em>' + J.OH_INFO[yong].place + ' 방향, ' + J.OH_INFO[yong].num + ' 숫자</em></div>';
  }

  function leakPoint(t) {
    if (t.bi >= 25) return '사람 · 동업 · 보증';
    if ((t.pyeonjae || 0) >= 12) return '큰 베팅 · 변동 지출';
    if (t.sik >= 22) return '취미 · 장비 · 자기투자';
    if (t.gwan >= 28) return '고정비 · 대출 이자';
    return '잦은 소액 결제';
  }
  function leakFix(t) {
    if (t.bi >= 25) return '지인 보증·공동명의를 정리하고, 동업은 지분을 문서로 남기세요';
    if ((t.pyeonjae || 0) >= 12) return '한 번에 잃어도 되는 금액의 상한을 정해 두세요';
    if (t.sik >= 22) return '장비·강의는 ‘이번 달에 쓸 것’만 사고 나머지는 3일 묵혀 결정하세요';
    if (t.gwan >= 28) return '구독·보험·통신을 분기마다 한 번씩 정리하세요';
    return '주 1회 결제 내역을 소리 내어 읽어 보세요';
  }

  /* ================= 업종 ================= */
  function renderInd() {
    const r = state.r, t = r.__type;
    const g = r.__sip.groupPct;
    const statusBoost = { job: ['관성', '인성'], biz: ['재성', '식상'], invest: ['재성', '인성'] }[state.status];
    const scored = INDUSTRIES.map(function (ind) {
      const roleAvg = ind.oh.reduce(function (a, o) { return a + J.roleScore(J.roleOf(r, o)); }, 0) / ind.oh.length;
      const sipSum = ind.sip.reduce(function (a, s) { return a + (g[s] || 0); }, 0);
      const sipFactor = Math.min(1, sipSum / 34);
      let statusFactor = 0;
      statusBoost.forEach(function (s) { if (ind.sip.indexOf(s) >= 0) statusFactor += 0.5; });
      if (state.status === 'invest' && ind.name.indexOf('금융') >= 0) statusFactor += 0.3;
      if (state.status === 'job' && (ind.name.indexOf('공공') >= 0 || ind.name.indexOf('제조') >= 0)) statusFactor += 0.1;
      statusFactor = Math.min(1, statusFactor);
      const extra = (t.pyeonjae >= 10 && ind.sip.indexOf('편재') >= 0) ? 1 : 0;
      const score = Math.round(34 * roleAvg + 36 * sipFactor + 20 * statusFactor + 10 * extra);
      return { ind: ind, score: Math.max(22, Math.min(98, score)), roleAvg: roleAvg, sipFactor: sipFactor };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 5);

    J.$('#indNote').textContent = { job: '직장·이직 기준으로 정렬', biz: '창업·자영업 기준으로 정렬', invest: '자산관리·투자 기준으로 정렬' }[state.status];
    J.$('#indList').innerHTML = scored.map(function (x, i) {
      const ind = x.ind;
      return '<div class="ind">' +
        '<span class="in-rank">' + ['壹', '貳', '參', '肆', '伍'][i] + '</span>' +
        '<h5>' + J.esc(ind.name) + '</h5>' +
        '<span class="in-fit">적합도 ' + x.score + '점 · ' + J.esc(ind.oh.join('·')) + ' 기운</span>' +
        '<p>' + J.esc(indReason(r, t, ind, x)) + '</p>' +
        '<span class="in-oh">주의 — ' + J.esc(ind.watch) + '</span>' +
      '</div>';
    }).join('');
  }

  function indReason(r, t, ind, x) {
    const yong = r.yongsin.yongKey;
    const matched = ind.sip.filter(function (s) { return (r.__sip.groupPct[s] || 0) >= 15; });
    let s = '';
    if (x.roleAvg >= 0.7) s += '업의 중심 기운(' + ind.oh.join('·') + ')이 ' + J.esc(r.input.name) + ' 님의 용신·희신과 맞습니다. ';
    else if (x.roleAvg >= 0.35) s += '업의 기운이 내 사주와 크게 부딪히지 않습니다. ';
    else s += '내 용신(' + yong + ')과는 결이 다르지만 다른 요소가 받쳐 줍니다. ';
    if (matched.length) s += '이미 가진 ' + matched.map(function (m) { return m + ' ' + Math.round(r.__sip.groupPct[m]) + '%'; }).join('·') + '가 이 업에서 그대로 쓰입니다.';
    else s += '십성 비중은 평범하지만, ' + (t.strong ? '신강한 힘으로 밀어붙일 수 있는' : '무리하지 않고 오래 할 수 있는') + ' 업입니다.';
    return s;
  }

  /* ================= 리스크 ================= */
  function renderRisks() {
    const r = state.r, t = r.__type;
    const p = r.__sip.pct;
    const out = [];
    function add(tag, title, body) { out.push({ tag: tag, title: title, body: body }); }

    if (t.bi >= 25) add('동업·인간관계', '동업과 보증에서 재물이 새기 쉽습니다', '비겁이 ' + Math.round(t.bi) + '%로 강합니다. 친한 사이라도 지분·정산·퇴출 조건을 문서로 남기고, 보증은 ‘이번 한 번만’을 만들지 마세요.');
    if ((p.겁재 || 0) >= 12) add('지출', '지인과의 금전 거래가 발목을 잡습니다', '겁재가 ' + p.겁재.toFixed(1) + '%입니다. 빌려주는 순간 잊어야 하는 금액만 빌려주고, 공동명의·공동계좌는 피하세요.');
    if ((p.상관 || 0) >= 12) add('계약·말', '말과 문서가 어긋나 분쟁이 생기기 쉽습니다', '상관이 ' + p.상관.toFixed(1) + '%입니다. 구두 약속은 그날 문자로 남기고, 계약서의 해지·위약 조항을 먼저 읽으세요.');
    if ((p.편관 || 0) >= 12) add('압박·레버리지', '압박이 커지면 무리한 차입으로 갑니다', '편관이 ' + p.편관.toFixed(1) + '%입니다. 대출은 월 상환액이 월 소득의 30%를 넘지 않게, 마감이 몰릴 때일수록 결제를 미루세요.');
    if ((p.편재 || 0) >= 12) add('투자', '큰 베팅에 마음이 흔들립니다', '편재가 ' + p.편재.toFixed(1) + '%입니다. 한 종목·한 사업에 전체 자산의 30% 이상을 넣지 말고, 손절 기준을 미리 적어 두세요.');
    if (t.jae >= 28 && !t.strong) add('현금흐름', '재다신약 — 벌어도 남지 않을 수 있습니다', '재성이 ' + Math.round(t.jae) + '%인데 일간이 신약합니다. 돈이 들어오면 먼저 떼어 두는 자동이체를 만들고, 지출은 카드보다 체크로 관리하세요.');
    if (t.inn >= 28) add('실행', '준비만 길어져 기회를 놓치기 쉽습니다', '인성이 ' + Math.round(t.inn) + '%입니다. 공부·자료 조사에 기한을 정해 두고, 70% 준비되면 먼저 시장에 내놓는 습관이 필요합니다.');

    const branchs = r.pillars.filter(function (x) { return !x.unknown; });
    let clashes = 0;
    branchs.forEach(function (a) { branchs.forEach(function (b2) { if (a.key < b2.key && J.relations(a.branch.idx, b2.branch.idx).indexOf('chung') >= 0) clashes++; }); });
    if (clashes >= 2) add('문서', '원국에 충이 겹쳐 문서·이사에서 변수가 생깁니다', '충이 ' + clashes + '쌍입니다. 부동산·계약은 잔금일과 등기 일정을 여유 있게 잡고, 구두 합의는 반드시 문서로 남기세요.');
    if (t.sik < 18) add('알리기', '만들 줄 알아도 알리는 힘이 약합니다', '식상이 ' + Math.round(t.sik) + '%로 낮습니다. 좋은 것을 만들어도 말하지 않으면 팔리지 않습니다. 후기·사례·전후 사진처럼 ‘보여 주는 자료’를 상시로 쌓아 두세요.');
    if (t.inn < 20) add('서류', '계약·세무 문서를 대충 넘기기 쉽습니다', '인성이 ' + Math.round(t.inn) + '%입니다. 계약서·정산서를 읽는 데 시간을 아끼지 말고, 금액이 큰 건은 세무사·변호사 검토를 한 번 거치세요.');
    if (t.gwan < 18) add('규칙', '절차를 건너뛰다 한 번 크게 다칠 수 있습니다', '관성이 ' + Math.round(t.gwan) + '%로 낮습니다. 자유로운 대신 안전장치가 약합니다. 신고·납부 기한과 보험은 달력에 미리 적어 두세요.');
    if (!out.length) add('기본', '큰 흠은 없지만 현금 흐름 점검은 필요합니다', '십성 분포가 고르게 잡혀 있습니다. 다만 수입이 늘어난 달에 지출도 같이 늘지 않도록, 매달 1일 고정비를 먼저 확인하세요.');
    add('공통', '사주는 확률이지 예언이 아닙니다', '같은 사주라도 준비와 타이밍에 따라 결과가 달라집니다. 큰 결정 전에 현금 흐름표를 한 장 쓰는 습관이 가장 강한 개운법입니다.');

    J.$('#riskList').innerHTML = out.map(function (x) {
      return '<div class="risk-item"><span class="rk-tag">' + J.esc(x.tag) + '</span><b>' + J.esc(x.title) + '</b><p>' + J.esc(x.body) + '</p></div>';
    }).join('');
  }

  /* ================= 세운 · 타이밍 ================= */
  function yearData(y) {
    const r = state.r;
    const g = E.internal.sewoonFor(y);
    const dayStem = r.dayMaster.stem;
    const dayBranch = r.pillars.filter(function (p) { return p.key === 'day'; })[0].branch.idx;
    const stemSip = J.SIP[E.internal.shipsinForStem(dayStem, g.stem)];
    const branchSip = J.SIP[E.internal.shipsinForBranch(dayStem, g.branch)];
    const rels = J.relations(dayBranch, g.branch);
    const uns = E.tables.UNSEONG[E.internal.unseongFor(dayStem, g.branch)];
    const stemRole = J.roleOf(r, J.OH[E.tables.STEMS[g.stem].oh]);
    const branchRole = J.roleOf(r, J.OH[E.tables.BRANCHES[g.branch].oh]);
    const roleAvg = (J.roleScore(stemRole) + J.roleScore(branchRole)) / 2;
    const relBonus = function () {
      let v = 0;
      if (rels.indexOf('yukhap') >= 0) v += 6;
      if (rels.indexOf('samhap') >= 0) v += 4;
      if (rels.indexOf('chung') >= 0) v -= 11;
      if (rels.indexOf('hyung') >= 0) v -= 7;
      if (rels.indexOf('wonjin') >= 0) v -= 5;
      return v;
    }();
    const unsB = (J.UNSEONG_SCORE[uns] || 0) * 1.2;

    function sc(weights) {
      let v = 50;
      v += (weights[stemSip] || 0);
      v += (weights[branchSip] || 0);
      v += roleAvg * 14 + relBonus + unsB;
      return Math.max(16, Math.min(97, Math.round(v)));
    }
    const job = sc({ 정관: 20, 편관: 11, 정인: 15, 편인: 9, 비견: 3, 겁재: -4, 상관: -3 });
    const biz = sc({ 편재: 20, 정재: 13, 식신: 14, 상관: 6, 겁재: -8, 편인: -4, 정인: -2 });
    const contract = sc({ 정관: 20, 정인: 14, 정재: 11, 상관: -6, 겁재: -5, 편재: -3 });
    return {
      year: y, ganji: E.tables.STEMS[g.stem].hanja + E.tables.BRANCHES[g.branch].hanja,
      ganjiKo: E.tables.STEMS[g.stem].hangul + E.tables.BRANCHES[g.branch].hangul,
      age: y - r.solar.y, stemSip: stemSip, branchSip: branchSip, uns: uns, rels: rels,
      stemRole: stemRole, branchRole: branchRole,
      job: job, biz: biz, contract: contract,
      months: monthList(y, g.stem),
    };
  }

  function monthList(y, yearStem) {
    const r = state.r;
    const dayBranch = r.pillars.filter(function (p) { return p.key === 'day'; })[0].branch.idx;
    const dayStem = r.dayMaster.stem;
    const rows = [];
    [y, y + 1].forEach(function (yy) {
      E.terms.termsForYear(yy).forEach(function (t) {
        if (!JEOL_BRANCH.hasOwnProperty(t.name)) return;
        rows.push({ ms: t.ms, name: t.name, branch: JEOL_BRANCH[t.name] });
      });
    });
    rows.sort(function (a, b) { return a.ms - b.ms; });
    const startIdx = rows.findIndex(function (x) { return x.name === '입춘' && new Date(x.ms).getUTCFullYear() === y; });
    const use = rows.slice(startIdx >= 0 ? startIdx : 0, (startIdx >= 0 ? startIdx : 0) + 12);
    return use.map(function (x) {
      const ordinal = ((x.branch - 2) + 12) % 12;
      const stem = (yearStem * 2 + ordinal + 2) % 10;
      const sRole = J.roleOf(r, J.OH[E.tables.STEMS[stem].oh]);
      const bRole = J.roleOf(r, J.OH[E.tables.BRANCHES[x.branch].oh]);
      const rel = J.relations(dayBranch, x.branch);
      let v = 50 + (J.roleScore(sRole) - 0.3) * 18 + (J.roleScore(bRole) - 0.3) * 26;
      if (rel.indexOf('yukhap') >= 0) v += 7;
      if (rel.indexOf('samhap') >= 0) v += 5;
      if (rel.indexOf('chung') >= 0) v -= 11;
      if (rel.indexOf('hyung') >= 0) v -= 6;
      if (rel.indexOf('wonjin') >= 0) v -= 4;
      const sip = J.SIP[E.internal.shipsinForStem(dayStem, stem)];
      v += ({ 정관: 5, 정재: 4, 식신: 4, 편재: 3 }[sip] || 0);
      v = Math.max(20, Math.min(95, Math.round(v)));
      const d = new Date(x.ms + 9 * 3600 * 1000);
      return { branch: x.branch, month: d.getUTCMonth() + 1, sip: sip, score: v };
    });
  }

  function renderGauges() {
    const r = state.r;
    const years = [2026, 2027, 2028].map(yearData);
    r.__years = years;
    const pick = function (d) { return state.status === 'job' ? d.job : state.status === 'invest' ? Math.round((d.contract + d.biz) / 2) : d.biz; };
    J.$('#gauges').innerHTML = years.map(function (d) {
      const v = pick(d);
      const circ = 2 * Math.PI * 38;
      const dash = Math.round(circ * v / 100);
      const col = v >= 72 ? '#d4af37' : v >= 55 ? '#8f9bb3' : '#c9685a';
      return '<div class="gauge">' +
        '<h5>' + d.year + '년 · ' + d.ganji + '</h5>' +
        '<div class="g-ring"><svg width="92" height="92" viewBox="0 0 92 92">' +
          '<circle cx="46" cy="46" r="38" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="7"/>' +
          '<circle cx="46" cy="46" r="38" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + dash + ' ' + (circ - dash) + '"/>' +
        '</svg><b style="color:' + col + '">' + v + '</b></div>' +
        '<p>' + J.esc(gaugeLine(d, v)) + '</p>' +
      '</div>';
    }).join('');
  }

  function gaugeLine(d, v) {
    const what = { job: '이직·이동', biz: '창업·확장', invest: '자산 이동' }[state.status];
    if (v >= 78) return what + '에 힘이 실리는 해입니다. 준비된 사람은 움직이세요.';
    if (v >= 62) return what + '을 검토할 만합니다. 상반기보다 하반기에 결실이 납니다.';
    if (v >= 46) return what + '은 서두르지 마세요. 조건을 다듬는 해입니다.';
    return what + '에는 힘이 빠집니다. 지키고 정리하는 쪽이 이득입니다.';
  }

  function renderYears() {
    const r = state.r;
    const years = r.__years || [2026, 2027, 2028].map(yearData);
    J.$('#yearGrid').innerHTML = years.map(function (d) {
      const relTxt = d.rels.length ? d.rels.map(function (x) { return J.REL_NAME[x]; }).join('·') : '특별한 합·충 없음';
      const best = d.months.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
      const worst = d.months.slice().sort(function (a, b) { return a.score - b.score; })[0];
      return '<div class="yr">' +
        '<div class="yr-head"><span class="yr-y">' + d.year + '년 <small style="font-size:11px;color:var(--muted)">만 ' + d.age + '세</small></span><span class="yr-g">' + d.ganji + '</span></div>' +
        '<div class="rh-chips" style="gap:4px"><span class="chip">천간 ' + d.stemSip + '</span><span class="chip">지지 ' + d.branchSip + '</span><span class="chip chip-mid">' + d.uns + '</span></div>' +
        '<p class="yr-line">' + J.esc(yearLine(d)) + '</p>' +
        '<div style="margin-top:8px">' +
          bar('이직', d.job) + bar('창업', d.biz) + bar('계약', d.contract) +
        '</div>' +
        '<div class="yr-months">좋은 달 <b>' + best.map(function (m) { return m.month + '월'; }).join(' · ') + '</b>' +
          (worst ? ' / 비켜 둘 달 <b>' + worst.month + '월</b>' : '') + '<br>내 일지와 ' + J.esc(relTxt) + '</div>' +
      '</div>';
    }).join('');
  }
  function bar(label, v) {
    const cls = v >= 72 ? 'hi' : v < 48 ? 'low' : '';
    return '<div class="score-row" style="margin:6px 0"><span class="score-lb" style="flex:0 0 42px">' + label + '</span>' +
      '<span class="score-bar ' + cls + '"><i style="width:' + v + '%"></i></span><span class="score-val">' + v + '</span></div>';
  }

  function yearLine(d) {
    const map = {
      정관: '직책·계약·평가처럼 서류로 남는 일이 열립니다. 승진·이직 면접에 유리한 해입니다.',
      편관: '압박과 책임이 몰립니다. 일정을 30% 여유 있게 잡고 몸을 먼저 챙기세요.',
      정재: '꾸준한 수입과 저축에 좋은 해입니다. 단가·조건을 다시 협상해 볼 만합니다.',
      편재: '판이 커지고 돈의 흐름이 빨라집니다. 영업·확장에 좋지만 베팅은 줄이세요.',
      식신: '만든 것이 팔리는 해입니다. 콘텐츠·제품·요식에 힘이 붙습니다.',
      상관: '재능이 드러나지만 말실수도 늘어납니다. 윗사람 앞에서 표현을 반 박자 줄이세요.',
      정인: '도움·문서·자격이 들어옵니다. 공부와 계약서 정리에 좋습니다.',
      편인: '아이디어와 직감이 살아납니다. 준비만 길어지지 않게 기한을 정하세요.',
      비견: '내 이름으로 결정할 일이 많아집니다. 동업·보증은 조건을 문서로 남기세요.',
      겁재: '경쟁과 지출이 늘어납니다. 큰 결제는 다음 해로 미루는 편이 안전합니다.',
    };
    return map[d.stemSip] || '평탄한 흐름입니다. 하던 일을 이어 가며 다음 해를 준비하세요.';
  }

  /* ================= 개운 ================= */
  function renderLuck() {
    const r = state.r, t = r.__type;
    const y = r.yongsin.yongKey, hee = r.yongsin.heeKey;
    const info = J.OH_INFO[y];
    J.$('#luckGrid').innerHTML =
      '<div class="luck-item"><span class="li-ico">🎨</span><b>재물 색</b><span>' + info.color + '</span><em>지갑·가방·통장 커버처럼 돈에 가까운 것부터</em></div>' +
      '<div class="luck-item"><span class="li-ico">🧭</span><b>재물 방향</b><span>' + info.place + '</span><em>책상·금고·출근 동선을 ' + info.place + '으로</em></div>' +
      '<div class="luck-item"><span class="li-ico">🔢</span><b>재물 숫자</b><span>' + info.num + '</span><em>계좌 비밀번호·금액 끝자리보다 ‘기억하기 쉬운 것’으로</em></div>' +
      '<div class="luck-item"><span class="li-ico">🍚</span><b>재물 음식</b><span>' + info.food.split(',')[0] + '</span><em>중요한 약속·계약 전날 식사로</em></div>' +
      '<div class="luck-item wide"><span class="li-ico">🌱</span><b>매일 루틴</b><span>' + J.esc(info.act) + '</span><em>' + hee + '(' + J.OH_HANJA[hee] + ') 기운도 함께 — 하나만 골라 3주 해 보세요</em></div>';

    const statusNote = (function () {
      const isSalary = t.flow === '월급형';
      if (state.status === 'biz' && isSalary) return '지금은 창업·자영업 자리지만 사주는 ' + t.name + '입니다. 혼자 다 짊어지기보다 직원·동료에게 역할을 나눠 주는 구조가 맞고, 대표는 숫자와 시스템을 쥐는 쪽이 편합니다.';
      if (state.status === 'job' && !isSalary) return '지금은 직장이지만 사주는 ' + t.name + '입니다. 회사 안에서도 내 이름으로 남는 성과(프로젝트·영업·콘텐츠)를 하나 만들어 두면 다음 자리가 달라집니다.';
      if (state.status === 'invest' && t.flow !== '투자형') return '지금은 투자 중심이지만 사주는 ' + t.name + '입니다. 수익률을 쫓기보다 ‘내가 통제할 수 있는 자산’ 비중을 높이는 쪽이 이 사주에 맞습니다.';
      return '';
    })();
    const rules = (statusNote ? [statusNote] : []).concat(t.rules).concat([
      r.input.name + ' 님의 재물 그릇은 ' + r.__vessel.score + '점입니다. 수입이 늘면 생활비를 먼저 올리지 말고, 늘어난 만큼의 절반만 쓰세요.',
    ]);
    J.$('#moneyRules').innerHTML = rules.map(function (x, i) {
      return '<li><span class="num">' + (i + 1) + '</span>' + J.esc(x) + '</li>';
    }).join('');
  }

  /* ================= 한지 요약 ================= */
  function renderTypeHanji() {
    const r = state.r, t = r.__type, v = r.__vessel;
    const y = r.yongsin.yongKey;
    J.$('#typeHanji').innerHTML =
      '<p class="hj-kicker">WEALTH SUMMARY · ' + r.input.name + '</p>' +
      '<div class="hj-seal" aria-hidden="true">財運</div>' +
      '<h3>' + J.esc(r.input.name) + ' 님은 ' + J.esc(t.name) + ' — ' + J.esc(t.tag) + '</h3>' +
      '<p style="margin:0">재성 ' + Math.round(t.jae) + '% · 식상 ' + Math.round(t.sik) + '% · 관성 ' + Math.round(t.gwan) + '%의 배합으로 보면, ' +
        J.esc({ biz: '돈이 사람과 판을 통해 들어오는 구조', org: '직책과 성과로 인정받는 구조', asset: '모아서 굴리는 힘이 있는 구조', expert: '자격과 신뢰가 돈이 되는 구조', solo: '기술로 직접 버는 구조', balance: '여러 통로를 나눠 쓰는 구조' }[t.key]) + '입니다.</p>' +
      '<div class="hj-grid">' +
        '<div class="hj-cell"><b>재물 그릇</b><span>' + v.score + '점</span><em>' + J.esc(v.label) + '</em></div>' +
        '<div class="hj-cell"><b>돈 버는 방식</b><span>' + J.esc(t.flow) + '</span><em>' + J.esc(leakPoint(t)) + '에서 새기 쉬움</em></div>' +
        '<div class="hj-cell"><b>맞는 수입 구조</b><span>' + (t.flow === '월급형' ? '고정급 + 성과급' : t.flow === '투자형' ? '적립 + 분산' : '내 매출 + 재투자') + '</span><em>' + J.esc(t.strong ? '신강 — 직접 밀어붙이는 힘' : '신약 — 시스템으로 지키는 힘') + '</em></div>' +
        '<div class="hj-cell"><b>키우는 기운</b><span>' + y + '(' + J.OH_HANJA[y] + ')</span><em>' + J.OH_INFO[y].color + ' · ' + J.OH_INFO[y].place + '</em></div>' +
      '</div>' +
      '<p class="hj-quote">' + J.esc(v.note) + ' 올해는 ' + J.esc(yearShort(2026)) + '</p>';
  }
  function yearShort(y) {
    const d = yearData(y);
    const best = d.months.slice().sort(function (a, b) { return b.score - a.score; })[0];
    return '세운 ' + d.ganji + '(' + d.stemSip + ')로, ' + (best ? best.month + '월' : '하반기') + '에 움직임이 가장 좋습니다.';
  }

  document.addEventListener('DOMContentLoaded', init);

  // 검수용 훅
  window.__JW_WEALTH = { state: state, yearData: yearData, decideType: decideType };
})();
