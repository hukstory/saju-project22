/* ==========================================================================
   정운 12신살·귀인·인간관계 처세술 — sinsal/app.js
   ========================================================================== */
(function () {
  'use strict';
  const JW = window.JW;
  const OH = window.JW.OH;

  /* ------------------------------ 12신살 사전 ------------------------------ */

  const SALS = {
    겁살: {
      t: '빼앗기는 자리, 그러나 경쟁의 힘',
      body: '경쟁과 손실이 겹치기 쉬운 자리입니다. 돈을 빌려주거나 보증을 서는 일, 지분이 섞이는 동업에서 특히 조심해야 합니다.',
      good: '경쟁이 붙는 환경에서 오히려 강해집니다. 영업·스포츠·입찰처럼 겨루는 일에서 힘을 냅니다.',
      caution: '급한 계약, 지인과의 금전 거래, 보증. 이 세 가지는 반드시 하루를 두고 결정하세요.',
    },
    재살: {
      t: '막히고 부딪히는 자리',
      body: '관재(官災)와 구설, 예기치 않은 사고를 상징합니다. 일이 매끄럽게 풀리지 않는 구간이 반복해서 찾아옵니다.',
      good: '위기 감지가 빠릅니다. 법·보험·안전·감사처럼 ‘막는 일’을 하는 분야에서 능력이 드러납니다.',
      caution: '말로 인한 다툼, 문서 없는 약속. 중요한 일은 반드시 문자·계약서로 남기세요.',
    },
    천살: {
      t: '하늘의 시험, 큰 흐름에 맡기는 자리',
      body: '내 의지로 어쩔 수 없는 변수를 자주 만납니다. 윗사람·부모·조직의 영향이 크게 작용합니다.',
      good: '큰 흐름을 읽는 감각이 좋습니다. 철학·종교·연구·기획처럼 긴 호흡의 일에 강합니다.',
      caution: '모든 것을 통제하려는 마음을 내려놓으세요. 준비만 하고 결과는 맡길 때 풀립니다.',
    },
    지살: {
      t: '땅을 밟고 자리를 잡는 힘',
      body: '이동·이사·부동산과 인연이 깊습니다. 한곳에 오래 머물기보다 자리를 옮기며 성장합니다.',
      good: '공간과 지역을 읽는 감각이 뛰어납니다. 부동산·유통·지역 사업·물류에 잘 맞습니다.',
      caution: '이사와 이동이 잦으면 관계가 얕아집니다. 한두 사람은 일부러 오래 만나세요.',
    },
    연살: {
      t: '사람을 끄는 도화(桃花)의 힘',
      body: '시선을 끄는 매력이 있습니다. 인기가 많고 이성이 따르지만, 그만큼 오해와 구설도 따릅니다.',
      good: '영업·방송·서비스·마케팅처럼 사람을 대하는 일에서 강합니다. 첫인상이 곧 무기입니다.',
      caution: '호의와 애정을 구분해 표현하세요. 애매한 태도가 가장 큰 구설을 만듭니다.',
    },
    월살: {
      t: '달빛 아래 멈추는 자리',
      body: '일이 정체되고 마음이 가라앉는 구간이 있습니다. 사람들 속에서도 혼자인 것 같은 외로움을 느낍니다.',
      good: '혼자 하는 작업의 집중력이 뛰어납니다. 연구·집필·분석처럼 고요함이 필요한 일에 적합합니다.',
      caution: '기분이 가라앉을 때 큰 결정을 내리지 마세요. 3일 뒤 다시 보면 답이 달라집니다.',
    },
    망신살: {
      t: '소문과 체면의 자리',
      body: '말과 행동이 빠르게 퍼지는 자리입니다. 실수 하나가 오래 회자되고, 체면이 상하는 일이 생깁니다.',
      good: '언변과 존재감이 강합니다. 방송·콘텐츠·강의처럼 드러나는 일에서 유리합니다.',
      caution: '술자리와 SNS가 가장 위험합니다. 화가 난 상태의 메시지는 절대 보내지 마세요.',
    },
    장성살: {
      t: '장수의 별, 리더의 자리',
      body: '앞에 서고 판을 이끄는 힘이 있습니다. 책임을 맡으면 강해지고, 무시당하면 크게 반발합니다.',
      good: '조직의 중심, 팀장·대표·책임자 자리에서 능력이 폭발합니다. 위기에서 사람을 모읍니다.',
      caution: '권위로 사람을 누르면 반드시 반발이 옵니다. 지시보다 이유를 설명하세요.',
    },
    반안살: {
      t: '말에 올라 출세하는 자리',
      body: '안정과 승진, 명예를 상징합니다. 조직 안에서 차근차근 자리를 올리는 힘이 있습니다.',
      good: '공직·대기업·전문직처럼 단계가 있는 조직에서 특히 좋습니다. 신뢰를 오래 쌓습니다.',
      caution: '안정에 머물다 변화의 때를 놓치지 마세요. 편안함이 곧 정체가 될 수 있습니다.',
    },
    역마살: {
      t: '끊임없이 움직이는 자리',
      body: '이동·여행·해외·직업 변동이 잦습니다. 한자리에 묶이면 답답해하고, 움직이면 기회가 열립니다.',
      good: '무역·유통·관광·콘텐츠·영업처럼 이동이 많은 일에서 크게 성장합니다.',
      caution: '움직임 자체를 목적으로 삼지 마세요. 목적지 없는 이동은 에너지만 씁니다.',
    },
    육해살: {
      t: '걸림돌과 인간관계의 시험',
      body: '배신과 방해, 건강의 걸림을 상징합니다. 가까운 사람에게서 실망할 일이 생기기 쉬운 자리입니다.',
      good: '위험을 미리 감지하는 감각이 좋습니다. 계약·보안·의료·감정처럼 세심함이 필요한 일에 강합니다.',
      caution: '사람을 지나치게 믿거나 지나치게 의심하지 마세요. 중간의 선을 지키는 것이 핵심입니다.',
    },
    화개살: {
      t: '덮개 아래 피어나는 재능',
      body: '예술·종교·철학에 끌리고, 사람들과 조금 거리를 두는 자리입니다. 혼자만의 세계가 깊습니다.',
      good: '창작·연구·전문 기술처럼 몰입이 필요한 분야에서 남다른 성과를 냅니다.',
      caution: '혼자가 편해 관계를 놓치기 쉽습니다. 한 달에 한 번은 먼저 연락하는 사람이 되세요.',
    },
  };

  const ANIMAL_TRAIT = {
    0: '영리하고 순발력이 좋은 사람', 1: '묵묵히 맡은 일을 해내는 사람',
    2: '기운이 크고 앞장서는 사람', 3: '온화하고 섬세하며 배려가 깊은 사람',
    4: '스케일이 크고 의리가 있는 사람', 5: '지혜롭고 신중하며 통찰이 있는 사람',
    6: '활동적이고 밝으며 추진력이 좋은 사람', 7: '부드럽고 정이 많으며 감수성이 풍부한 사람',
    8: '재치 있고 임기응변이 빠른 사람', 9: '반듯하고 세련되며 기준이 분명한 사람',
    10: '의리와 책임감이 강한 사람', 11: '포용력이 크고 생각이 깊은 사람',
  };

  const BR_DIR = { 0: '북쪽', 1: '북동쪽', 2: '동쪽', 3: '동쪽', 4: '남동쪽', 5: '남쪽', 6: '남쪽', 7: '남서쪽', 8: '서쪽', 9: '서쪽', 10: '북서쪽', 11: '북쪽' };

  const SIP_PATTERN = {
    비견: { t: '주도권 다툼', body: '나와 비슷한 사람이 늘 곁에 있습니다. 친구·동료와 주도권을 다투거나, 비슷한 처지의 사람과 은근히 견주게 됩니다.', fix: '역할을 미리 나누세요. 같은 일을 둘이 하면 반드시 감정이 섞입니다.' },
    겁재: { t: '돈과 의리의 경계', body: '의리가 강해 돈을 빌려주고, 보증을 서고, 함께 벌이려다 관계가 상합니다. 정이 많을수록 선을 못 긋습니다.', fix: '“돈이 오가는 순간 관계는 달라진다”를 규칙으로 두세요. 금액과 관계없이 문서를 남기세요.' },
    식신: { t: '편안함이 만드는 느슨한 관계', body: '사람을 편하게 만들지만, 관계를 끌고 가는 힘은 약합니다. 좋은 인연도 그냥 흘러가 버릴 수 있습니다.', fix: '한 달에 한 번은 먼저 연락하세요. 관계는 유지가 아니라 관리입니다.' },
    상관: { t: '말이 만드는 마찰', body: '옳은 말을 해도 방식 때문에 상처를 줍니다. 특히 윗사람·어른과의 관계에서 마찰이 생깁니다.', fix: '결론 전에 한 문장 “혹시 내가 잘못 이해했을 수 있어”를 붙이세요. 같은 말이 다르게 들립니다.' },
    편재: { t: '넓고 얕은 인맥', body: '사람을 많이 만나지만 깊어지기 어렵습니다. 이해관계가 끊기면 관계도 끊깁니다.', fix: '인맥의 수보다 세 사람의 깊이를 택하세요. 그 셋이 진짜 기회를 데려옵니다.' },
    정재: { t: '이해관계를 앞세우는 관계', body: '신뢰를 중시하지만 손해 보는 관계를 오래 견디지 못합니다. 계산이 앞서면 정이 식습니다.', fix: '돈과 정을 분리해 말하세요. “이건 내가 부담할게”처럼 먼저 정리하면 관계가 오래 갑니다.' },
    편관: { t: '권위와의 긴장', body: '강한 사람·조직의 압박에 민감합니다. 상사나 윗사람과의 관계에서 긴장이 반복됩니다.', fix: '맞서기보다 기준을 확인하세요. “제가 이해한 게 맞는지 확인하고 싶습니다”가 갈등을 줄입니다.' },
    정관: { t: '책임이 만드는 거리', body: '맡은 역할을 지키느라 정작 가까운 사람에게 소홀해집니다. 예의는 지키지만 서운함을 쌓습니다.', fix: '일과 관계의 경계를 시간으로 나누세요. 퇴근 후 30분은 역할을 내려놓는 연습이 필요합니다.' },
    편인: { t: '의심과 거리두기', body: '사람을 오래 관찰하고 쉽게 마음을 열지 않습니다. 한 번 실망하면 관계를 조용히 끊습니다.', fix: '의심이 들 때 결론 대신 질문을 하세요. 대부분의 오해는 확인 한 번으로 풀립니다.' },
    정인: { t: '정이 많아 손해 보는 관계', body: '돌보고 이해해 주다가 이용당하는 경우가 있습니다. 거절을 못 해 감당하지 못할 일을 떠안습니다.', fix: '“내가 지금 도울 수 있는 건 여기까지야”를 말하는 연습이 필요합니다.' },
  };

  /* ------------------------------ 유틸 ------------------------------ */

  function findSibi(ref, idx) {
    let g;
    if ([2, 6, 10].indexOf(ref) >= 0) g = 2;
    else if ([8, 0, 4].indexOf(ref) >= 0) g = 8;
    else if ([5, 9, 1].indexOf(ref) >= 0) g = 5;
    else g = 11;
    const geop = (g - 3 + 12) % 12;
    return (geop + idx) % 12;
  }

  function positionsOf(chart, branch) {
    return JW.branchesIn(chart).filter(function (b) { return b.idx === branch; }).map(function (b) { return b.label; });
  }

  /* ------------------------------ 리포트 ------------------------------ */

  function build(chart, v) {
    const d = JW.derive(chart);
    const dayBranch = d.dayBranch;
    const active = Object.keys(d.sals);
    const animal = JW.BR_ANIMAL;

    const dohwa = findSibi(dayBranch, 4);

    const nobleHits = JW.CHEONEUL[d.dayStem].map(function (b) {
      const pos = positionsOf(chart, b);
      return pos.length ? { b: b, pos: pos } : null;
    }).filter(Boolean);
    const munHits = positionsOf(chart, JW.MUNCHANG[d.dayStem]);
    const hongHits = positionsOf(chart, JW.HONGYEOM[d.dayStem]);
    const dohwaPos = positionsOf(chart, dohwa);
    const baekhoHits = chart.pillars.filter(function (p) { return p.branch && JW.BAEKHO[p.stem.idx] === p.branch.idx; }).map(function (p) { return p.label; });
    const goegangHits = chart.pillars.filter(function (p) {
      if (!p.branch) return false;
      const s = p.stem.idx, b = p.branch.idx;
      return (s === 6 || s === 8) && (b === 4 || b === 10) || (s === 4 && b === 10);
    }).map(function (p) { return p.label; });
    const yanginHits = JW.YANGIN[d.dayStem] != null ? positionsOf(chart, JW.YANGIN[d.dayStem]) : [];
    const kongHits = chart.pillars.filter(function (p) { return p.kongmang && p.kongmang.length; }).map(function (p) { return p.label; });

    const domSip = d.topSip[0].i;
    const pattern = SIP_PATTERN[d.sipNames[domSip]] || SIP_PATTERN['정인'];

    const charity = JW.clamp(Math.round(30 + (nobleHits.length ? 24 : 0) + d.g.inseong * 6 + d.g.siksang * 3), 20, 96);
    const guard = JW.clamp(Math.round(30 + d.sip[8] * 7 + d.sip[6] * 5 + (active.indexOf('육해살') >= 0 ? 8 : 0)), 20, 96);
    const social = JW.clamp(Math.round(35 + d.g.siksang * 6 + d.oh[1] * 4 + (dohwaPos.length ? 8 : 0)), 20, 96);
    const lead = JW.clamp(Math.round(30 + d.g.bigyeop * 6 + (active.indexOf('장성살') >= 0 ? 14 : 0) + (active.indexOf('반안살') >= 0 ? 6 : 0)), 20, 96);

    const strongest = active.filter(function (n) { return n !== '연살'; }).slice(0, 3);
    const oneLine = '<b>' + JW.esc(d.call) + '</b>의 사주에는 <b>' + (active.length ? active.join('·') : '두드러진 신살 없이 고른 기운') + '</b>이 있습니다. ' +
      (nobleHits.length ? '특히 <b>천을귀인(天乙貴人)</b>이 ' + nobleHits[0].pos.join('·') + '에 있어, 어려울 때 도와주는 사람이 나타납니다.' : '귀인은 신살보다 <b>인성(印星)과 관계의 습관</b>에서 만들어집니다.') +
      ' 조심할 패턴은 <b>' + pattern.t + '</b>입니다.';

    /* ---- 01 12신살 지도 ---- */
    let ch1 = '<div class="card"><h4 class="card-h"><span class="ico">🗺️</span>12신살(十二神殺) 지도 — 일지(日支) ' + JW.BR_K[dayBranch] + '(' + JW.BR_H[dayBranch] + ') 기준</h4>' +
      '<p class="small">12신살은 일지를 기준으로 열두 자리를 돌며 붙습니다. 켜진 자리가 내 사주에서 실제로 작동하는 신살입니다.</p>' +
      '<div class="sal-grid" style="margin-top:12px">' + JW.SIBI.map(function (n) {
        const on = active.indexOf(n) >= 0;
        return '<div class="sal' + (on ? ' on' : '') + '"><b>' + n + '</b><em>' + (on ? (d.sals[n] || []).join('·') : '—') + '</em></div>';
      }).join('') + '</div>' +
      '<p class="small" style="margin-top:10px">' + (active.length >= 5 ? '신살이 여러 자리에 걸쳐 있습니다. 하나하나가 사건이 아니라 <b>성격의 여러 면</b>으로 나타난다고 보세요.' : active.length >= 3 ? '서너 자리에 신살이 걸쳐 있습니다. 특정 사건보다 <b>관계와 이동의 성향</b>으로 읽으면 정확합니다.' : '신살의 수가 많지 않아, 원국의 십성(十星)과 오행(五行)이 삶의 결을 더 크게 결정합니다.') + '</p></div>';

    ch1 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🔎</span>내게 뚜렷한 신살</h4>' +
      (strongest.length ? '<div class="grid2" style="margin-top:4px">' + strongest.map(function (n) {
        const s = SALS[n];
        return '<div class="card" style="margin-top:0;background:rgba(212,175,55,.04)"><h4 class="card-h"><span class="ico">✦</span>' + n + ' — ' + s.t + '</h4>' +
          '<p>' + s.body + '</p><p class="small"><b>이렇게 쓰세요:</b> ' + s.good + '</p>' +
          '<p class="small"><b>조심:</b> ' + s.caution + '</p>' +
          '<p class="small" style="color:var(--gold)">자리: ' + (d.sals[n] || []).join(' · ') + '</p></div>';
      }).join('') + '</div>' : '<p>두드러진 신살이 없습니다. 이는 좋고 나쁨이 아니라, 사주가 <b>신살보다 오행과 십성의 힘으로 움직인다</b>는 뜻입니다.</p>') +
      '</div>';

    /* ---- 02 특수 신살 ---- */
    const specials = [
      { name: '천을귀인', hanja: '天乙貴人', hits: nobleHits.map(function (x) { return x.pos.join('·'); }), good: true,
        desc: '가장 큰 길신(吉神)입니다. 어려울 때 결정적인 도움을 주는 사람이 나타나고, 위기에서 길이 열립니다.',
        use: '도움을 청하는 것을 두려워하지 마세요. 이 사주는 <b>부탁할수록 좋아지는</b> 구조입니다.' },
      { name: '문창귀인', hanja: '文昌貴人', hits: munHits, good: true,
        desc: '학문과 글, 문서의 재능입니다. 시험·자격·계약·글쓰기에서 머리가 잘 돌아갑니다.',
        use: '중요한 시험이나 계약은 이 재능을 믿고 직접 쓰세요. 대신 말로만 하지 말고 꼭 문서로 남기세요.' },
      { name: '도화', hanja: '桃花', hits: dohwaPos, good: true,
        desc: '사람을 끄는 매력입니다. 첫인상이 좋고 인기가 따르며, 영업·서비스·콘텐츠에서 강점이 됩니다.',
        use: '매력을 숨기지 마세요. 다만 호의와 애정의 경계를 분명히 해야 구설을 피합니다.' },
      { name: '홍염', hanja: '紅艶', hits: hongHits, good: true,
        desc: '은근한 색기와 분위기입니다. 말투와 눈빛에 사람이 끌리고, 가까운 사이에서 먼저 마음을 엽니다.',
        use: '가까운 사람과의 관계에서 신뢰를 쌓는 데 쓰세요. 가벼운 자리에서 쓰면 오해를 부릅니다.' },
      { name: '역마', hanja: '驛馬', hits: d.sals['역마살'] || [], good: true,
        desc: '이동과 변화의 별입니다. 여행·해외·이사·직업 변동이 많고, 움직일 때 기회가 열립니다.',
        use: '한자리에 묶여 있다고 느껴지면 짧은 여행이라도 다녀오세요. 이 사주는 움직임이 곧 운입니다.' },
      { name: '화개', hanja: '華蓋', hits: d.sals['화개살'] || [], good: true,
        desc: '예술·종교·철학의 별입니다. 혼자 몰입하는 힘이 크고, 전문성이 깊어집니다.',
        use: '혼자 하는 작업에 시간을 배정하세요. 다만 그 시간이 관계를 밀어내지 않도록 균형을 잡으세요.' },
      { name: '장성', hanja: '將星', hits: d.sals['장성살'] || [], good: true,
        desc: '리더의 별입니다. 사람을 모으고 판을 이끄는 힘이 있으며, 책임을 맡을수록 강해집니다.',
        use: '앞에 나서는 자리를 피하지 마세요. 대신 지시보다 설명으로 사람을 움직이세요.' },
      { name: '백호', hanja: '白虎', hits: baekhoHits, good: false,
        desc: '강렬한 에너지와 돌발성입니다. 결단이 빠르고 위기 대응이 강하지만, 급한 성미와 사고 위험이 함께 옵니다.',
        use: '운동·의료·법·안전처럼 강한 에너지를 쓰는 분야가 좋습니다. 운전과 급한 결정은 특히 조심하세요.' },
      { name: '괴강', hanja: '魁罡', hits: goegangHits, good: false,
        desc: '카리스마와 고집입니다. 큰일을 해내는 힘이 있지만, 자기 뜻을 꺾지 않아 관계가 끊기기도 합니다.',
        use: '내 판단이 옳더라도 절차를 밟으세요. 혼자 결정한 일은 반드시 기록으로 남기세요.' },
      { name: '양인', hanja: '羊刃', hits: yanginHits, good: false,
        desc: '날카로운 추진력입니다. 승부처에서 강하지만, 날이 서면 사람을 베기도 합니다.',
        use: '경쟁·수술·법·군경처럼 칼을 쓰는 일에 어울립니다. 말의 날을 세우지 않는 연습이 필요합니다.' },
      { name: '공망', hanja: '空亡', hits: kongHits, good: null,
        desc: '비어 있는 자리입니다. 그 자리의 인연·재물이 늦게 오거나, 종교·철학·연구로 채워집니다.',
        use: '비어 있다고 나쁜 것이 아닙니다. 그 자리는 <b>기대를 내려놓고 다른 방식으로 채우는</b> 곳입니다.' },
    ];

    let ch2 = '<div class="grid2">' + specials.filter(function (s) { return s.hits.length || s.name === '천을귀인'; }).map(function (s) {
      const hit = s.hits.length > 0;
      return '<div class="card"><h4 class="card-h"><span class="ico">' + (hit ? (s.good === false ? '⚔️' : '🌟') : '◻️') + '</span>' + s.name + '(' + s.hanja + ') ' +
        (hit ? '<span class="chip gold" style="margin-left:4px">있음</span>' : '<span class="chip">없음</span>') + '</h4>' +
        '<p>' + s.desc + '</p>' +
        (hit ? '<p class="small" style="color:var(--gold)">자리: ' + s.hits.join(' · ') + '</p><p class="small"><b>활용법:</b> ' + s.use + '</p>' :
          '<p class="small">이 사주에는 뚜렷하게 앉지 않았습니다. 다른 신살과 십성으로 그 역할을 대신합니다.</p>') +
        '</div>';
    }).join('') + '</div>';

    /* ---- 03 귀인 ---- */
    let ch3 = '';
    if (nobleHits.length) {
      ch3 += '<div class="card"><h4 class="card-h"><span class="ico">🤝</span>나를 돕는 귀인(貴人) — 천을귀인 ' + nobleHits.map(function (x) { return JW.BR_K[x.b] + '(' + JW.BR_H[x.b] + ')'; }).join('·') + '</h4>' +
        '<p class="small">천을귀인은 ‘하늘의 도움을 받는 사람’입니다. 사주에 이 글자가 있으면 어려울 때 예상치 못한 사람이 손을 내밉니다.</p>' +
        '<table class="table"><thead><tr><th>귀인의 띠</th><th>성격과 만나는 방식</th><th>만나는 곳</th></tr></thead><tbody>' +
        nobleHits.map(function (x) {
          const b = x.b;
          return '<tr><td><b>' + animal[b] + '띠</b> <span class="small">(' + JW.BR_H[b] + '·' + JW.BR_K[b] + ')</span></td>' +
            '<td>' + ANIMAL_TRAIT[b] + '. ' + (x.pos.indexOf('년주') >= 0 ? '나보다 윗사람·스승의 자리에서 옵니다.' : x.pos.indexOf('월주') >= 0 ? '직장·모임의 동료나 상사의 자리에서 옵니다.' : x.pos.indexOf('일주') >= 0 ? '배우자·가까운 친구처럼 가장 가까운 자리에 있습니다.' : '후배·자녀·젊은 사람의 자리에서 옵니다.') + '</td>' +
            '<td>' + BR_DIR[b] + '의 공간 — ' + (b === 0 || b === 11 ? '물가·도서관·조용한 모임' : b === 2 || b === 3 ? '공원·교육 공간·산책로' : b === 5 || b === 6 ? '카페·공연장·사람 많은 자리' : b === 8 || b === 9 ? '전시·정갈한 식당·업무 공간' : '동네 모임·단골 가게') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      ch3 += '<div class="card"><h4 class="card-h"><span class="ico">🤝</span>귀인은 어디에 있나</h4>' +
        '<p>천을귀인이 원국에 뚜렷하지 않습니다. 이 경우 귀인은 타고나는 것이 아니라 <b>관계를 맺는 방식</b>에서 만들어집니다.</p>' +
        '<p class="small">' + (d.g.inseong >= 3 ? '인성(印星)이 강해 배우고 가르치는 관계에서 귀인이 옵니다. 스승·선배를 가까이하세요.' : '작은 부탁을 먼저 하는 사람에게 귀인이 붙습니다. 도움을 청하는 연습이 곧 귀인을 부르는 법입니다.') + '</p></div>';
    }
    ch3 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🕯️</span>귀인을 부르는 세 가지 습관</h4>' +
      '<ul><li><b>먼저 인사하고, 먼저 기억하기</b> — 이름과 최근 이야기를 기억해 한 번 더 언급하는 사람이 오래 남습니다.</li>' +
      '<li><b>받은 도움을 구체적으로 말하기</b> — “덕분에 ~가 해결됐어요”라는 문장은 다음 도움을 부릅니다.</li>' +
      '<li><b>내가 먼저 작은 도움 주기</b> — 큰 호의보다 작은 호의가 귀인 관계를 만듭니다.</li></ul></div>';

    /* ---- 04 조심할 패턴 ---- */
    let ch4 = JW.card('가장 조심할 인간관계 패턴 — ' + pattern.t,
      '<p>' + JW.esc(pattern.body) + '</p>' +
      '<div class="callout"><span class="co-h">처방</span>' + JW.esc(pattern.fix) + '</div>', '⚠️');

    const riskList = [];
    if (active.indexOf('망신살') >= 0) riskList.push(['말과 SNS', '망신살이 있어 말이 빠르게 퍼집니다. 술자리 발언, 감정적인 문자, SNS 댓글이 가장 위험합니다. 화가 나면 하루를 두고 보내세요.']);
    if (active.indexOf('겁살') >= 0 || active.indexOf('재살') >= 0) riskList.push(['돈과 계약', '겁살·재살이 닿아 있습니다. 보증·동업·지인 대출은 관계와 돈을 동시에 잃는 지름길입니다. 문서 없는 약속은 하지 마세요.']);
    if (active.indexOf('육해살') >= 0) riskList.push(['가까운 사람의 배신', '육해살은 가까운 사이에서 실망할 일을 상징합니다. 사람을 미워하기보다, 기대의 크기를 조절하세요.']);
    if (active.indexOf('화개살') >= 0) riskList.push(['혼자가 편한 함정', '화개살이 있어 혼자 있는 시간이 편합니다. 그 편안함이 관계를 끊는 핑계가 되지 않게, 먼저 연락하는 날을 정하세요.']);
    if (d.g.gwanseong >= 3) riskList.push(['윗사람과의 긴장', '관성(官星)이 강해 권위에 민감합니다. 맞서기보다 기준과 역할을 확인하는 대화가 효과적입니다.']);
    if (d.g.bigyeop >= 3) riskList.push(['친구와의 경쟁', '비겁(比劫)이 강해 비슷한 사람과 은근히 견줍니다. 같은 목표를 가진 친구일수록 역할을 나누세요.']);

    if (riskList.length) {
      ch4 += '<div class="grid2" style="margin-top:12px">' + riskList.slice(0, 4).map(function (r) {
        return JW.card(r[0], '<p>' + r[1] + '</p>', '🚧');
      }).join('') + '</div>';
    }

    /* ---- 05 관계 지도 ---- */
    let ch5 = '<div class="card"><h4 class="card-h"><span class="ico">🧭</span>나의 관계 온도</h4>' +
      JW.meter('인덕(人德) — 도움을 받는 힘', charity, '<b>' + charity + '</b>') +
      JW.meter('경계심 — 사람을 살피는 힘', guard, '<b>' + guard + '</b>') +
      JW.meter('친화력 — 먼저 다가가는 힘', social, '<b>' + social + '</b>') +
      JW.meter('주도권 — 관계를 이끄는 힘', lead, '<b>' + lead + '</b>') +
      '<p class="small" style="margin-top:10px">' + (charity >= 65 ? '인덕이 좋아 어려울 때 도움이 들어옵니다. 부탁을 미루지 마세요.' : '인덕은 관계의 반복에서 자랍니다. 먼저 작은 부탁을 해보세요.') + ' ' +
      (guard >= 65 ? '경계심이 강해 상처는 적지만, 마음을 열기까지 오래 걸립니다.' : '사람을 잘 믿는 편이라 선을 정해 두면 좋습니다.') + '</p></div>';

    ch5 += '<div class="grid3" style="margin-top:12px">' +
      JW.card('나를 살리는 사람', '<p>' + (nobleHits.length ? '<b>' + animal[nobleHits[0].b] + '띠</b>와 ' + animal[JW.CHEONEUL[d.dayStem][1]] + '띠. ' + ANIMAL_TRAIT[nobleHits[0].b] + '입니다.' : '<b>' + animal[findSibi(dayBranch, 10)] + '띠</b>와 <b>' + animal[findSibi(dayBranch, 2)] + '띠</b> — 장성(將星)과 지살(地殺)의 기운으로 나를 안정시켜 주는 사람입니다.') + '</p>' +
        '<p class="small">' + (d.g.inseong >= 3 ? '특히 나보다 경험이 많은 사람, 배울 점이 있는 사람과 깊게 지내세요.' : '나와 결이 다른 사람일수록 오히려 도움이 됩니다.') + '</p>', '💚') +
      JW.card('에너지를 빼는 사람', '<p>말이 많고 약속을 자주 바꾸는 사람, 감정을 자주 쏟아내는 사람.</p>' +
        '<p class="small">' + (d.sip[8] >= 2 ? '편인(偏印)이 강해 이런 사람의 말을 오래 곱씹습니다. 만난 뒤 30분은 혼자 회복하는 시간을 두세요.' : '만나고 나면 유난히 피곤한 사람이 있다면, 그 사람과의 시간을 절반으로 줄이세요.') + '</p>', '🩶') +
      JW.card('오래 가는 관계', '<p>' + (d.dayBranch === 4 || d.dayBranch === 10 ? '약속을 지키는 사람, 말보다 행동이 있는 사람과 오래 갑니다.' : d.dayBranch === 3 || d.dayBranch === 7 ? '감정을 존중해 주는 사람, 재촉하지 않는 사람과 오래 갑니다.' : d.dayBranch === 0 || d.dayBranch === 11 ? '지적인 대화가 통하는 사람과 깊어집니다.' : '생활의 리듬이 비슷한 사람과 편안하게 오래 갑니다.') + '</p>' +
        '<p class="small">관계의 길이는 열정이 아니라 <b>대화의 방식</b>이 결정합니다.</p>', '🌳') +
      '</div>';

    /* ---- 06 관계별 거리 두기 ---- */
    const dist = [
      ['상사·윗사람', d.g.gwanseong >= 3 ? '기준과 기대를 먼저 확인합니다. 보고는 짧게, 결론부터.' : '가까이하되 사적인 이야기는 천천히. 신뢰가 쌓이면 오래 갑니다.', d.sip[7] >= 2 ? '관성(官星)이 강해 권위에 예민합니다.' : ''],
      ['동료', d.g.bigyeop >= 3 ? '역할을 미리 나누고, 성과는 함께 공유하세요.' : '한두 명과 깊게 지내면 충분합니다. 모두와 친해지려 하면 지칩니다.', d.g.bigyeop >= 3 ? '비겁(比劫)이 강해 주도권 다툼이 생깁니다.' : ''],
      ['후배·아랫사람', active.indexOf('장성살') >= 0 ? '설명하고 가르치는 방식이 통합니다. 지시만 하면 반발을 삽니다.' : '부탁의 형태로 말하세요. “해줄 수 있어?”가 “해”보다 오래 갑니다.', active.indexOf('장성살') >= 0 ? '장성(將星)의 기운이 강합니다.' : ''],
      ['가족', d.g.inseong >= 3 ? '잔소리보다 인내가 필요한 자리입니다. 대신 내 감정도 말하세요.' : '역할을 정해 두면 갈등이 줄어듭니다. 돈과 시간을 명확히 하세요.', d.g.inseong >= 3 ? '인성(印星)이 강해 돌보는 역할이 됩니다.' : ''],
      ['친구', d.sip[1] >= 2 ? '돈거래와 동업은 피하세요. 관계가 먼저 상합니다.' : '한 달에 한 번 먼저 연락하는 것으로 충분합니다.', d.sip[1] >= 2 ? '겁재(劫財)가 강합니다.' : ''],
      ['거래처·비즈니스', '친분보다 조건을 먼저 문서로. 이 사주는 정이 앞서면 손해를 봅니다.', d.g.jaeseong >= 3 ? '재성(財星)이 강해 이해관계가 명확해야 편합니다.' : ''],
    ];
    let ch5b = '<div class="card"><h4 class="card-h"><span class="ico">📐</span>관계별 거리 두기</h4>' +
      '<table class="table"><thead><tr><th>관계</th><th>거리와 방식</th><th>내 사주 근거</th></tr></thead><tbody>' +
      dist.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td class="small">' + (r[2] || '—') + '</td></tr>'; }).join('') +
      '</tbody></table><p class="small" style="margin-top:10px">거리 두기는 미워서가 아니라 오래 가기 위해서입니다. 가까운 사람에게 가장 좋은 예의는 기대를 정확히 말하는 것입니다.</p></div>';

    /* ---- 07 처세 전략 ---- */
    const acts = [
      ['첫 만남 3분의 법칙', '이름, 소속, 최근 관심사 하나. 이 세 가지만 기억해 두었다가 다음 만남에서 꺼내면 관계의 온도가 달라집니다.'],
      ['거절은 3단계로', '① 고맙다고 말하기 ② 지금 못 하는 이유 한 줄 ③ 대신 할 수 있는 것 하나. “안 돼요”보다 훨씬 관계가 남습니다.'],
      ['말의 속도를 반 박자 늦추기', (d.sip[7] >= 2 || d.sip[6] >= 2) ? '관성(官星)이 강해 단정적으로 말하기 쉽습니다. 결론 전에 “제 생각은”을 붙이세요.' : d.sip[3] >= 1 ? '상관(傷官)의 기운이 있어 옳은 말도 세게 들립니다. 한 문장을 줄이면 관계가 살아납니다.' : '생각이 빨라 말이 직선적입니다. 결론을 말하기 전에 한 번만 더 물어보세요.'],
      ['돈 거래의 선을 문서로', '이 사주는 ' + (d.sip[4] + d.sip[5] >= 3 ? '재성(財星)이 강해 돈과 사람이 자주 얽힙니다.' : '의리로 돈을 다루기 쉽습니다.') + ' 금액과 관계없이 메모라도 남기세요. 관계를 지키는 가장 확실한 방법입니다.'],
      ['감정의 24시간 규칙', '화가 난 상태에서 보내는 메시지는 반드시 후회합니다. 하루가 지나도 같은 말을 하고 싶다면, 그때 말하세요.'],
      ['한 달에 한 번, 먼저 연락', '관계는 유지가 아니라 관리입니다. 연락이 끊긴 소중한 사람 세 명을 정해 두고 돌아가며 안부를 물으세요.'],
      ['나를 낮추는 자리를 피하기', '이 사주는 ' + (d.g.gwanseong >= 3 ? '권위 앞에서 움츠러들 수 있습니다.' : '분위기에 휩쓸리기 쉽습니다.') + ' 나를 존중하지 않는 자리는 오래 머물지 마세요.'],
    ];

    const html = JW.heroHTML(chart, {
      kicker: 'JUNGWUN · PEOPLE & POWER',
      title: '12신살·귀인·인간관계 처세술',
      subtitle: (active.length ? active.slice(0, 3).join('·') : '고른 기운') + ' — 신살로 읽는 관계의 지도',
      chips: [
        { label: '일간', value: JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ')', gold: true },
        { label: '일지', value: JW.BR_K[dayBranch] + '(' + JW.BR_H[dayBranch] + ')' },
        { label: '천을귀인', value: nobleHits.length ? '있음' : '없음', gold: nobleHits.length > 0 },
        { label: '조심할 패턴', value: pattern.t },
      ],
      oneLine: oneLine,
    }) +
      JW.chapter('01', '12신살 지도', '태어난 날의 지지(地支)가 정하는 열두 별', ch1) +
      JW.chapter('02', '특수 신살', '천을·문창·도화·역마·화개·백호·괴강·양인·공망', ch2) +
      JW.chapter('03', '나를 돕는 귀인', '띠·성격·만나는 곳으로 찾는 사람', ch3) +
      JW.chapter('04', '조심해야 할 관계 패턴', '십성(十星)과 신살이 겹치는 지점', ch4) +
      JW.chapter('05', '관계 지도', '살리는 사람, 빼는 사람, 오래 가는 사람', ch5) +
      JW.chapter('06', '관계별 거리 두기', '상사·동료·후배·가족·친구·거래처', ch5b) +
      JW.chapter('07', '처세 전략 일곱 가지', '사람을 잃지 않고 나를 지키는 기술', JW.actions(acts)) +
      '<div class="callout info" style="margin-top:26px"><span class="co-h">정운의 당부</span>' +
      '신살은 사람을 규정하는 낙인이 아닙니다. 같은 신살도 <b>어떻게 쓰느냐</b>에 따라 재능이 되고 시험이 됩니다. ' +
      '이 리포트는 사람을 피하기 위한 목록이 아니라, <b>좋은 사람을 알아보고 오래 지내기 위한 지도</b>로 써 주세요.</div>' +
      '<p style="text-align:center;color:var(--muted-2);font-size:11px;margin-top:16px">※ 본 리포트는 전통 명리학의 신살론을 현대적으로 해석한 참고 자료입니다.</p>';

    return html;
  }

  /* ------------------------------ 실행 ------------------------------ */

  const form = JW.initForm(document, { gender: '여' });
  JW.setForm(form);
  document.getElementById('ssForm').addEventListener('submit', function (e) {
    e.preventDefault();
    JW.run(build);
  });
  document.getElementById('btnReset').addEventListener('click', function () { location.href = location.pathname; });

  if (/[?&]demo=1/.test(location.search)) {
    const p = new URLSearchParams(location.search);
    form.fill({
      name: p.get('name') || '김하늘',
      y: +(p.get('y') || 1985), mo: +(p.get('mo') || 6), d: +(p.get('d') || 14),
      h: +(p.get('h') || 21), mi: +(p.get('mi') || 10),
      gender: p.get('g') || '여',
    });
    JW.run(build);
  }
})();
