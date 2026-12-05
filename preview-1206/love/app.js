/* ==========================================================================
   정운 연애·결혼·인연 타이밍 마스터 — love/app.js
   ========================================================================== */
(function () {
  'use strict';
  const JW = window.JW;
  const OH = JW.OH;
  const E = window.SajuEngine;
  const BR_OH = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  /* ------------------------------ 콘텐츠 사전 ------------------------------ */

  const DAY = {
    0: { t: '큰 나무처럼 곧은 사랑', love: '한번 마음을 정하면 오래 곁을 지키는 사람입니다. 시작은 느려도, 시작한 뒤에는 쉽게 흔들리지 않아요.', express: '좋아하는 마음을 숨기지 않고 직진합니다. 고백도, 약속도 분명하게 말하는 편이에요.', trap: '내 방식이 옳다고 믿는 힘이 강해, 상대의 속도가 다를 때 서운함이 쌓입니다.' },
    1: { t: '덩굴처럼 스며드는 사랑', love: '상대의 결에 맞춰 부드럽게 스며듭니다. 겉은 순해 보여도, 마음속엔 놀라운 끈기가 있어요.', express: '말보다 섬세한 배려로 표현합니다. 챙겨 주고, 기억해 주고, 조용히 곁을 지키는 방식이에요.', trap: '속마음을 늦게 꺼내 혼자 서운해하다가, 상대는 영문을 모르는 일이 생깁니다.' },
    2: { t: '태양처럼 환한 사랑', love: '좋아하면 온 세상이 알게 되는 사람입니다. 사랑할 때 에너지가 가장 크게 뻗어 나가요.', express: '시원한 고백, 이벤트, 함께하는 자리를 즐깁니다. 숨기기보다 드러내는 쪽이 편합니다.', trap: '뜨거웠다가 식는 온도차가 큽니다. 시작의 불꽃만큼 유지의 온도를 챙겨야 해요.' },
    3: { t: '등불처럼 깊은 사랑', love: '한 사람에게 깊게, 오래 마음을 씁니다. 사람이 많아도 결국 한 사람이 눈에 들어오는 타입이에요.', express: '조용히 관찰하고, 필요한 순간에 정확한 말을 건넵니다. 말수는 적어도 기억은 오래 합니다.', trap: '혼자 확인하고 혼자 상처받습니다. 물어보지 않고 결론을 내리는 습관을 조심하세요.' },
    4: { t: '큰 산처럼 든든한 사랑', love: '흔들리지 않는 안정감이 가장 큰 매력입니다. 곁에 있으면 사람이 편안해지는 타입이에요.', express: '말보다 행동과 책임으로 보여 줍니다. 약속을 지키고, 생활을 지탱하는 방식이 사랑이에요.', trap: '변화를 요구받을 때 몸이 무거워집니다. 관계의 새로운 시도에 조금만 더 열려 보세요.' },
    5: { t: '논밭처럼 키우는 사랑', love: '상대를 돌보고 자라게 하는 사랑을 합니다. 함께 살림을 꾸리고, 일상을 챙기는 데 재능이 있어요.', express: '살뜰하게 챙기고 먹이고 정리해 줍니다. 작은 것들을 기억하는 것이 당신의 애정 표현이에요.', trap: '참고 참다가 한 번에 터집니다. 불편함은 그날그날 작게 말하는 연습이 필요합니다.' },
    6: { t: '무쇠처럼 단단한 사랑', love: '맺으면 끝까지 의리를 지킵니다. 좋아하는 사람을 향한 마음이 곧고, 흐지부지한 관계를 싫어해요.', express: '솔직하고 단호하게 말합니다. 돌려 말하기보다 정면으로 확인하는 쪽이 편합니다.', trap: '옳고 그름을 먼저 따지다 감정을 놓칩니다. 결론보다 상대의 마음을 먼저 물어보세요.' },
    7: { t: '보석처럼 섬세한 사랑', love: '섬세하고 완성도 높은 사랑을 합니다. 상대의 작은 변화와 표정을 알아채는 관찰력이 뛰어나요.', express: '감각적인 배려와 정확한 타이밍의 말로 마음을 전합니다. 선물과 분위기에 재능이 있어요.', trap: '기준이 높아 상대를 긴장시킵니다. 완벽하지 않아도 괜찮다는 여유를 함께 건네 주세요.' },
    8: { t: '큰 강처럼 넓은 사랑', love: '넓게 흐르며 깊이 연결됩니다. 사람을 가두지 않고, 서로의 세계를 존중하는 사랑을 해요.', express: '유연하고 쿨한 척하지만, 속으로는 상대를 크게 품고 있습니다. 말보다 함께하는 경험이 표현이에요.', trap: '속을 다 보여주지 않아 오해를 삽니다. 괜찮다는 말 뒤에 있는 마음을 꺼내 보세요.' },
    9: { t: '이슬비처럼 스며드는 사랑', love: '조용히 스며들어 오래 남습니다. 말하지 않아도 분위기를 읽고, 상대의 감정을 먼저 알아채요.', express: '눈빛, 문자, 작은 타이밍으로 마음을 전합니다. 직접적인 고백보다 분위기를 만드는 편이에요.', trap: '감정을 많이 흡수해 쉽게 지칩니다. 나를 지키는 시간을 사랑 안에서도 확보하세요.' },
  };

  const SIP_LOVE = {
    비견: '친구처럼 편한 사이가 연애로 번집니다. 서로 대등하고 솔직할 때 가장 설레요.',
    겁재: '긴장과 경쟁이 설렘으로 바뀝니다. 밀당에 강하지만 소유욕이 앞서지 않게 조절하세요.',
    식신: '맛집, 산책, 일상의 행복으로 사랑을 키웁니다. 표현이 따뜻하고 느긋해 상대가 편안해해요.',
    상관: '재능과 말솜씨로 시선을 끕니다. 직진하는 매력이 있지만, 상대의 일에 참견은 금물이에요.',
    편재: '설렘과 새로운 자극에 끌립니다. 가벼운 인연이 아니라 깊은 인연으로 키우려면 책임이 필요해요.',
    정재: '현실적이고 안정 지향입니다. 결혼을 전제로 만나는 편이고, 약속과 생활을 중요하게 여겨요.',
    편관: '강한 사람, 끌리는 사람에게 긴장감이 애정으로 변합니다. 통제하려는 마음을 내려놓으면 오래 갑니다.',
    정관: '예의와 신뢰를 중시합니다. 소개, 공식적인 자리, 일을 통해 인연이 들어오는 경우가 많아요.',
    편인: '혼자만의 세계와 특이한 취향이 매력입니다. 상대를 오래 관찰한 뒤 마음을 여는 신중한 타입이에요.',
    정인: '돌봄과 이해, 깊은 포용의 사랑을 합니다. 다만 상대를 너무 감싸 스스로를 잃지 않도록 주의하세요.',
  };

  const BR_SPOUSE = {
    0: '물처럼 유연하고 지적인 사람입니다. 말보다 분위기로 통하고, 늦은 밤의 대화가 깊어요. 감정을 잘 드러내지 않으니 먼저 물어봐 주는 사람이 잘 맞습니다.',
    1: '한결같고 성실한 사람입니다. 화려한 이벤트보다 매일 챙겨 주는 밥과 일정이 사랑의 언어예요. 결정은 느려도 한번 정하면 오래 갑니다.',
    2: '기운이 크고 앞장서는 사람입니다. 새로운 곳으로 데려가고 삶의 판을 키워 주는 인연이에요. 자기 페이스가 분명하니 존중해 줄 여유가 필요합니다.',
    3: '부드럽고 감각적인 사람입니다. 집과 공간을 예쁘게 꾸미고 섬세한 정서를 나눠요. 갈등을 피하려 속마음을 미루니 먼저 꺼내게 해 주세요.',
    4: '든든하고 책임감 있는 사람입니다. 살림과 재정을 맡아 현실을 챙겨요. 표현이 무뚝뚝해 서운할 수 있으니 말보다 행동을 읽어 주세요.',
    5: '열정적이고 분위기 메이커인 사람입니다. 대화가 즐겁고 함께 있으면 지루할 틈이 없어요. 화가 빨리 오르고 빨리 식하니 감정의 파도를 다독여 주세요.',
    6: '밝고 화려한 사람입니다. 사람들 앞에서 빛나고 당신을 자랑스러워해요. 바쁜 일정 속에서도 둘만의 시간을 정해 두는 것이 오래 가는 비결입니다.',
    7: '포근하고 돌봄이 많은 사람입니다. 집·가족·음식으로 사랑을 표현해요. 정이 많아 거절을 어려워하니 경계를 함께 세워 주세요.',
    8: '영리하고 결단력 있는 사람입니다. 일하는 모습이 매력이고 문제를 시원하게 해결해요. 말이 직설적이라 상처받지 않도록 대화 규칙을 정해 두면 좋습니다.',
    9: '세련되고 기준이 분명한 사람입니다. 깔끔한 생활과 예의를 중시해요. 완벽을 요구할 수 있으니 “충분히 좋다”는 말을 자주 건네 주세요.',
    10: '의리와 신뢰가 두터운 사람입니다. 약속을 지키고 책임을 집니다. 속마음을 잘 꺼내지 않으니 조용한 시간에 천천히 물어봐 주세요.',
    11: '생각이 깊고 포용력 있는 사람입니다. 당신의 이야기를 끝까지 듣고 지친 마음을 눅여 줘요. 혼자 삭이는 시간이 필요하니 그 침묵을 사랑으로 읽어 주세요.',
  };

  const DOHWA_POS = {
    년주: '첫인상과 사회적 매력에서 빛납니다. 처음 만나는 자리에서 시선을 끄는 힘이 있어요.',
    월주: '직장·모임·취미 공간에서 인기가 많습니다. 같은 일을 하는 사람과 인연이 붙는 자리예요.',
    일주: '배우자궁(配偶者宮)에 도화가 앉았습니다. 이성이 끊이지 않지만, 경계를 분명히 하지 않으면 관계가 꼬일 수 있어요.',
    시주: '은밀하고 깊은 매력이 있습니다. 늦게 피는 매력, 또는 나이 차이가 있는 인연으로 나타나기도 해요.',
  };

  const OH_PLACE = {
    0: '공원·산책로·서점·식물이 많은 카페',
    1: '공연장·전시·밝은 테라스 카페',
    2: '동네 모임·마트·단골 식당·재개발 현장 같은 생활 공간',
    3: '전시회·와인바·정갈한 다이닝·도심의 조용한 라운지',
    4: '도서관·물가·강변·조용한 서재형 카페',
  };

  const OH_JOB = {
    0: '교육·기획·출판·콘텐츠·농림·성장 산업',
    1: '방송·마케팅·예술·요식·에너지·서비스',
    2: '부동산·건설·유통·행정·농업·중개',
    3: '금융·법률·의료·기계·IT 하드웨어·관리',
    4: '무역·유통·IT·상담·연구·물류',
  };

  const STATUS = {
    solo: {
      title: '🌱 솔로 — 인연을 만드는 사람',
      lead: '기다리는 것보다 <b>동선을 바꾸는 것</b>이 빠릅니다. 당신에게 인연이 붙는 자리는 이미 사주에 적혀 있어요.',
      acts: [
        ['주 1회, 새로운 동선 만들기', '매주 같은 요일, 평소 가지 않던 장소를 하나씩 정해 보세요. 사주가 가리키는 장소일 필요는 없습니다. 새 동선 자체가 새 인연의 입구입니다.'],
        ['‘소개’를 부탁할 사람 2명 정하기', '결혼한 친구, 동료 중 한 명에게 구체적으로 말하세요. “좋은 사람 있으면 소개해 줘”가 아니라 “연애할 사람 찾고 있어, 한 명만 연결해 줘”가 실제로 움직입니다.'],
        ['프로필 문장 3줄 준비', '취미·주말·요즘 빠진 것. 조건이 아니라 생활이 보이게 쓰세요. 첫 대화는 조건표보다 생활감에서 열립니다.'],
        ['첫 만남은 짧게, 두 번째는 길게', '첫 약속은 90분 안으로. 두 번째에서 걷거나 밥을 먹으며 시간을 늘리세요. 당신의 장점은 시간이 지나야 보입니다.'],
        ['한 달에 한 번, 마음 점검', '설렘과 불안을 구분해서 적어 보세요. 불안으로 시작한 관계는 대개 오래 가지 않습니다.'],
      ],
    },
    crush: {
      title: '💌 짝사랑 — 마음을 확인하는 사람',
      lead: '짝사랑의 답은 상대의 반응이 아니라 <b>당신이 물어본 뒤</b>에 나옵니다. 다만 시기와 방식이 중요해요.',
      acts: [
        ['호의와 애정을 구분해서 보기', '먼저 연락하는 쪽이 늘 당신이라면, 한 번은 멈춰 보세요. 상대가 먼저 움직이는지가 답의 절반입니다.'],
        ['“우리”가 들어간 약속 만들기', '단체가 아닌 둘의 약속을 한 번 제안하세요. 가벼운 명분(전시·맛집·산책)이 좋습니다. 거절의 이유가 사람이 아니라 일정이면 아직 여지가 있어요.'],
        ['고백은 감정이 아니라 사실로', '“좋아해요”보다 “요즘 너와 있는 시간이 제일 편해. 다음 주에도 같이 있고 싶어”가 상대를 덜 압박합니다.'],
        ['답이 애매하면 기한을 정하기', '두 번의 제안 후에도 반응이 같다면, 3주를 기한으로 두고 마음을 정리하세요. 매달리는 시간이 길어질수록 당신의 매력이 줄어듭니다.'],
        ['기록해 두기', '상대의 말과 행동이 일치하는지 노트에 적어 보세요. 설렘은 기억을 좋게 편집합니다.'],
      ],
    },
    dating: {
      title: '💞 연애 중 — 사랑을 깊게 만드는 사람',
      lead: '지금은 온도를 올릴 때입니다. <b>함께하는 일상의 밀도</b>가 관계의 수명을 결정해요.',
      acts: [
        ['주 1회 ‘둘만의 의식’ 만들기', '같은 요일, 같은 방식의 짧은 시간(산책·요리·영화). 큰 이벤트보다 반복되는 의식이 관계를 단단하게 합니다.'],
        ['불만은 24시간 안에, 한 가지씩', '쌓아 두면 한 번에 터집니다. “어제 그 말이 서운했어”처럼 짧게, 한 가지만 말하세요.'],
        ['돈 이야기를 미루지 않기', '지금의 소비 습관과 결혼 후 계획을 한 번은 꺼내세요. 재정 대화는 헤어지는 이유가 아니라 오래 가는 준비입니다.'],
        ['상대의 가족·친구에 한 발씩', '관계는 두 사람만의 것이 아니지만, 속도는 두 사람이 정합니다. 한 번에 다 들어가지 말고 한 발씩 가까워지세요.'],
        ['6개월 뒤의 그림을 함께 그리기', '여행이든 이사든, 구체적인 계획 하나를 같이 세우면 관계가 ‘지금’에서 ‘앞으로’로 넘어갑니다.'],
      ],
    },
    reunion: {
      title: '🔄 재회 고민 — 마음을 정리하는 사람',
      lead: '재회는 감정이 아니라 <b>달라진 조건</b>이 있을 때 성립합니다. 그 조건이 있는지 먼저 확인하세요.',
      acts: [
        ['헤어진 이유를 한 문장으로', '“성격 차이”가 아니라 구체적으로. 그 문장이 지금도 유효하면 재회는 같은 결말을 반복합니다.'],
        ['연락 전에 3주 비우기', '감정이 가라앉기 전의 연락은 상대에게 압박으로 닿습니다. 3주 뒤에도 마음이 같으면 그때 움직이세요.'],
        ['첫 연락은 가볍게, 용건 있게', '“잘 지내?”보다 구체적인 안부나 용건이 좋습니다. 답이 오면 감정이 아니라 근황으로 대화를 이어가세요.'],
        ['바뀐 점을 말이 아니라 행동으로', '재회 제안에는 “내가 이렇게 달라졌어”가 아니라 실제로 달라진 생활의 증거가 따라야 합니다.'],
        ['재회가 아니어도 괜찮다는 결론 허용', '상대의 답이 아니어도 당신의 정리가 끝나면 충분합니다. 그 여유가 오히려 관계를 다시 열기도 합니다.'],
      ],
    },
  };

  /* ------------------------------ 유틸 ------------------------------ */

  function sipName(i) { return ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'][i]; }
  function stemOh(s) { return Math.floor(s / 2); }
  function sibi(ref, target) {
    let g;
    if ([2, 6, 10].indexOf(ref) >= 0) g = 2;
    else if ([8, 0, 4].indexOf(ref) >= 0) g = 8;
    else if ([5, 9, 1].indexOf(ref) >= 0) g = 5;
    else g = 11;
    const geop = (g - 3 + 12) % 12;
    return (target - geop + 12) % 12;
  }
  function findSibi(ref, idx) {
    let g;
    if ([2, 6, 10].indexOf(ref) >= 0) g = 2;
    else if ([8, 0, 4].indexOf(ref) >= 0) g = 8;
    else if ([5, 9, 1].indexOf(ref) >= 0) g = 5;
    else g = 11;
    const geop = (g - 3 + 12) % 12;
    return (geop + idx) % 12;
  }
  function stemHap(a, b) {
    const pairs = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
    return pairs.some(function (p) { return (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b); });
  }

  /* ------------------------------ 월별 인연 지수 ------------------------------ */

  function monthScore(d, y, m) {
    const g = JW.monthGanji(y, m);
    const spouse = d.female ? [6, 7] : [4, 5];
    const stSip = E.internal.shipsinForStem(d.dayStem, g.stem);
    const brSip = E.internal.shipsinForBranch(d.dayStem, g.branch);
    let s = 40;
    const plus = [], minus = [];

    if (spouse.indexOf(stSip) >= 0) { s += 13; plus.push('배우자성(配偶者星)이 천간(天干)에 드는 달'); }
    if (spouse.indexOf(brSip) >= 0) { s += 11; plus.push('배우자성이 지지(地支)에 자리한 달'); }
    if (g.branch === d.dohwa) { s += 12; plus.push('도화(桃花)의 기운이 살아나는 달'); }
    if (g.branch === d.hongyeom) { s += 7; plus.push('홍염(紅艶)의 매력이 오르는 달'); }
    if (stemHap(d.dayStem, g.stem)) { s += 9; plus.push('일간(日干)과 천간합(天干合)을 이루는 달'); }
    if (g.branch === d.dayBranch) { s += 3; plus.push('배우자궁과 같은 글자가 겹치는 달'); }

    const r = JW.relScore(d.dayBranch, g.branch);
    if (r.score >= 10) { s += 12; plus.push('배우자궁과 육합(六合)을 이루는 달'); }
    else if (r.score >= 7) { s += 8; plus.push('배우자궁과 삼합(三合)을 이루는 달'); }
    else if (r.score <= -8) { s += -13; minus.push('배우자궁과 충(沖)이 생기는 달 — 감정 기복과 일정 충돌'); }
    else if (r.score < 0) { s += -6; minus.push('배우자궁과 형(刑)·해(害)가 닿는 달 — 말이 앞서기 쉬움'); }

    if (stemOh(g.stem) === d.yong || BR_OH[g.branch] === d.yong) { s += 5; plus.push('용신(用神)의 기운이 들어오는 달'); }
    if (BR_OH[g.branch] === d.gi && d.oh[BR_OH[g.branch]] >= 3) { s -= 5; minus.push('기운이 지나친 오행이 더해지는 달 — 서두르지 마세요'); }

    return { y: y, m: m, g: g, score: JW.clamp(Math.round(s), 18, 96), plus: plus, minus: minus };
  }

  /* ------------------------------ 리포트 ------------------------------ */

  function build(chart, v) {
    const d = JW.derive(chart);
    d.female = chart.input.gender === '여';
    d.dohwa = findSibi(d.dayBranch, 4);
    d.hongyeom = JW.HONGYEOM[d.dayStem];
    d.spouse = d.female ? [6, 7] : [4, 5];
    d.spouseCount = d.sip[d.spouse[0]] + d.sip[d.spouse[1]];
    const giCandidates = d.oh.map(function (c, i) { return { c: c, i: i }; })
      .filter(function (x) { return x.i !== d.yong && x.i !== d.hee; })
      .sort(function (a, b) { return b.c - a.c; });
    d.gi = giCandidates.length ? giCandidates[0].i : (d.yong + 2) % 5;

    const months = JW.monthList(2026, 2028).map(function (mo) {
      const r = monthScore(d, mo.y, mo.m);
      return r;
    });
    const ranked = months.slice().sort(function (a, b) { return b.score - a.score; });
    const best = ranked[0];
    const second = ranked[1];
    const top5 = [];
    ranked.forEach(function (r) {
      if (top5.length >= 5) return;
      if (top5.some(function (x) { return Math.abs(x.y * 12 + x.m - (r.y * 12 + r.m)) < 3; })) return;
      top5.push(r);
    });

    const dayInfo = DAY[d.dayStem];
    const domSip = d.topSip[0].i;
    const domSip2 = d.topSip[1].i;
    const spousePalaceSip = chart.pillars[1].branch.sip;

    // 관계 변수
    const dayRels = [];
    chart.pillars.forEach(function (p) {
      if (!p.branch || p.key === 'day') return;
      const r = JW.rel(d.dayBranch, p.branch.idx);
      r.forEach(function (x) { dayRels.push({ pos: p.label, t: x.t, d: x.d }); });
    });

    const temp = JW.clamp(Math.round(50 + (d.oh[1] - d.oh[4]) * 5 + d.g.siksang * 4), 20, 96);
    const exp = JW.clamp(Math.round(45 + d.g.siksang * 7 + (d.dayYang ? 6 : 0) - d.g.inseong * 3), 20, 96);
    const gate = JW.clamp(Math.round(50 + d.g.bigyeop * 4 + d.g.siksang * 3 - d.g.gwanseong * 4 - d.g.inseong * 2), 20, 96);

    const oneLine = '<b>' + JW.esc(d.call) + '</b>은 ' + JW.esc(dayInfo.t) + '을 하는 분입니다. ' +
      '지금부터 2028년까지 가장 인연이 밝은 달은 <b>' + best.y + '년 ' + best.m + '월</b>이고, ' +
      '그다음 문이 <b>' + second.y + '년 ' + second.m + '월</b>에 열립니다.';

    /* ---- 1장 ---- */
    let ch1 = '<div class="grid3">' +
      JW.card('사랑의 온도', '<p>' + JW.esc(dayInfo.love) + '</p>', '🌡️') +
      JW.card('표현 방식', '<p>' + JW.esc(dayInfo.express) + '</p>', '💬') +
      JW.card('반복하는 실수', '<p>' + JW.esc(dayInfo.trap) + '</p>', '🌀') +
      '</div>';
    ch1 += '<div class="grid2" style="margin-top:12px">' +
      JW.card('내 안의 연애 지표', 
        JW.meter('마음의 온도', temp, '<b>' + temp + '</b> / 100') +
        JW.meter('표현의 크기', exp, '<b>' + exp + '</b> / 100') +
        JW.meter('마음의 문턱', gate, '<b>' + gate + '</b> / 100'), '🎚️') +
      JW.card('십성(十星)으로 본 연애 스타일',
        '<p><b>' + sipName(domSip) + '(' + chart.sipHanja[domSip] + ')</b>' + JW.josa(sipName(domSip), '이/가') + ' 가장 강합니다. ' + JW.esc(SIP_LOVE[sipName(domSip)]) + '</p>' +
        '<p><b>' + sipName(domSip2) + '(' + chart.sipHanja[domSip2] + ')</b>' + JW.josa(sipName(domSip2), '이/가') + ' 뒤를 받칩니다. ' + JW.esc(SIP_LOVE[sipName(domSip2)]) + '</p>', '🧭') +
      '</div>';

    if (d.sals['연살'] || d.hongyeom !== null) {
      const dwPos = (d.sals['연살'] || [])[0];
      const hyPos = JW.branchesIn(chart).filter(function (b) { return b.idx === d.hongyeom; }).map(function (b) { return b.label; });
      let salBody = '';
      if (dwPos) {
        salBody += '<p><b>도화(桃花) — ' + JW.han('연살', '年殺') + '이 ' + dwPos + '에 있습니다.</b> ' + JW.esc(DOHWA_POS[dwPos] || '') + '</p>' +
          '<p>도화는 사람을 끄는 힘이지만, 관리하지 않으면 구설(口舌)로 바뀝니다. 호감을 주는 자리와 선을 넘는 자리를 스스로 구분해 두세요.</p>';
      } else {
        salBody += '<p>원국에 도화(桃花)가 뚜렷하게 앉지는 않았습니다. 대신 <b>한 사람에게 깊어지는 응축형 매력</b>이 강합니다. 첫인상보다 세 번째 만남에서 평가가 올라가는 타입이에요.</p>';
      }
      if (hyPos.length) {
        salBody += '<p><b>홍염(紅艶)이 ' + hyPos.join('·') + '에 있습니다.</b> 말투와 눈빛에 은근한 색기가 있어, 가까이 지내는 사람이 먼저 마음을 열곤 합니다. 다만 호의와 애정을 헷갈리게 하지 않도록 표현을 분명히 하세요.</p>';
      }
      ch1 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🌸</span>타고난 매력의 결 — 도화(桃花)와 홍염(紅艶)</h4>' + salBody + '</div>';
    }

    /* ---- 2장 배우자궁 ---- */
    const pal = chart.pillars[1];
    let ch2 = JW.card('배우자궁(配偶者宮) — 일지(日支) ' + pal.branch.hanja + '(' + pal.branch.hangul + ')',
      '<p>' + JW.esc(BR_SPOUSE[d.dayBranch]) + '</p>' +
      '<p class="small">배우자궁의 본기(本氣) 십성은 <b>' + sipName(spousePalaceSip) + '(' + chart.sipHanja[spousePalaceSip] + ')</b>입니다. ' +
      '이 기운이 배우자와의 생활에서 가장 자주 드러납니다 — ' + JW.esc(SIP_LOVE[sipName(spousePalaceSip)]) + '</p>', '🏮');

    if (dayRels.length) {
      const grouped = [];
      dayRels.forEach(function (r) {
        let g = grouped.filter(function (x) { return x.pos === r.pos; })[0];
        if (!g) { g = { pos: r.pos, items: [] }; grouped.push(g); }
        g.items.push(r);
      });
      let relBody = '<table class="table"><thead><tr><th>자리</th><th>관계</th><th>관계에 미치는 영향</th></tr></thead><tbody>';
      grouped.forEach(function (g) {
        const effects = g.items.map(function (r) {
          let effect = '';
          if (r.t === '육합') effect = '정이 깊고 손이 잘 맞습니다. 다만 서로에게 맞추다 지칠 수 있어 각자의 시간을 꼭 남기세요.';
          else if (r.t === '삼합') effect = '함께 있을 때 시너지가 큽니다. 공동의 목표(집·사업·여행)가 관계를 오래 끌고 갑니다.';
          else if (r.t === '충') effect = '가까울수록 말이 세지고 생활 리듬이 부딪힙니다. 규칙(연락·시간·돈)을 문서처럼 정해 두면 크게 줄어듭니다.';
          else if (r.t === '형') effect = '같은 실수가 반복되는 지점입니다. 다툼의 패턴을 알아채고 한 사람이 먼저 멈추는 연습이 필요합니다.';
          else if (r.t === '파') effect = '작은 오해가 쌓여 관계가 금이 갑니다. 서운함을 그날 안에 말하는 것이 가장 좋은 처방입니다.';
          else if (r.t === '해') effect = '겉으로는 괜찮지만 속으로 삭는 일이 생깁니다. 정기적으로 마음을 꺼내는 자리를 만드세요.';
          return '<b>' + r.d + '</b> — ' + effect;
        });
        relBody += '<tr><td>' + g.pos + '</td><td class="gold">' + g.items.map(function (r) { return r.t; }).join(' · ') + '</td><td>' + effects.join('<br>') + '</td></tr>';
      });
      relBody += '</tbody></table>';
      ch2 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🔗</span>배우자궁이 다른 자리와 맺는 관계</h4>' +
        '<p class="small">일지(日支)는 배우자와의 생활을 보는 자리입니다. 여기에 합(合)·충(沖)·형(刑)이 닿으면 관계의 결이 그만큼 달라집니다.</p>' + relBody + '</div>';
    }

    if (d.spouseCount === 0) {
      ch2 += JW.callout('info', '배우자성이 원국에 없습니다',
        '배우자성(配偶者星)이 여덟 글자에 드러나지 않았습니다. 이는 인연이 없다는 뜻이 아니라, <b>인연을 스스로 만들고 늦게 완성하는 힘이 크다</b>는 뜻으로 읽습니다. 소개·모임·일을 통한 만남이 특히 잘 맞고, 결혼이 늦을수록 안정됩니다.');
    } else {
      ch2 += '<div class="callout"><span class="co-h">배우자성이 ' + d.spouseCount + '자리</span>' +
        '배우자성(配偶者星)이 ' + d.spouseCount + '자리 있습니다. ' + (d.spouseCount >= 3 ? '인연의 문이 넓어 만남이 잦은 대신, <b>선택의 기준</b>을 세우지 않으면 관계가 얕게 흩어질 수 있습니다.' : '인연이 필요한 때에 들어오는 편입니다. 지나치게 서두르지 않아도 됩니다.') + '</div>';
    }

    /* ---- 3장 끌리는 상대 ---- */
    const yongOh = OH[d.yong], heeOh = OH[d.hee];
    const yongStems = [d.yong * 2, d.yong * 2 + 1];
    const nobleBranches = JW.CHEONEUL[d.dayStem];
    const comfortBranches = [];
    for (let b = 0; b < 12; b++) { if (JW.relScore(d.dayBranch, b).score >= 10) comfortBranches.push(b); }
    const mateBranches = [];
    [nobleBranches[0], nobleBranches[1], d.dohwa, comfortBranches[0]].forEach(function (b) {
      if (b != null && mateBranches.indexOf(b) < 0) mateBranches.push(b);
    });

    let ch3 = '<div class="grid2">' +
      JW.card('나를 채워 주는 상대 — 일간(日干) ' + yongOh.key + '·' + heeOh.key,
        '<p>당신의 용신(用神)은 <b>' + yongOh.key + '(' + yongOh.hanja + ')</b>, 희신(喜神)은 <b>' + heeOh.key + '(' + heeOh.hanja + ')</b>입니다. ' +
        '사주에 부족하거나 막힌 기운을 채워 주는 사람, 즉 <b>일간이 ' + yongOh.key + '·' + heeOh.key + '인 사람</b>에게 특히 끌리고, 함께 있으면 마음이 놓입니다.</p>' +
        '<p class="small">일간 후보: ' + yongStems.map(function (s) { return JW.stemName(s); }).join(', ') + ' — ' + (d.yong === 4 ? '지적이고 유연하며 감정을 깊게 읽는 사람' : d.yong === 0 ? '성장 지향적이고 계획을 세우는 사람' : d.yong === 1 ? '표현이 밝고 열정적인 사람' : d.yong === 2 ? '현실적이고 중심을 잡아 주는 사람' : '결단이 빠르고 정리해 주는 사람') + '입니다.</p>', '🧲') +
      JW.card('인연이 붙는 띠와 자리',
        '<p><b>귀인(貴人)의 띠:</b> ' + nobleBranches.map(function (b) { return JW.BR_ANIMAL[b] + '띠(' + JW.BR_H[b] + '·' + JW.BR_K[b] + ')'; }).join(', ') + '. 이 띠의 사람은 처음부터 말이 통하고, 어려울 때 손을 내밀어 줍니다.</p>' +
        '<p><b>끌림의 띠:</b> ' + JW.BR_ANIMAL[d.dohwa] + '띠(' + JW.BR_H[d.dohwa] + '·' + JW.BR_K[d.dohwa] + ') — 도화의 기운이 닿아 첫눈에 시선이 가는 상대입니다.' + (nobleBranches.indexOf(d.dohwa) >= 0 ? ' 귀인의 띠와 겹쳐, 끌림과 도움이 함께 오는 인연입니다.' : '') + '</p>' +
        (comfortBranches.length ? '<p><b>편안한 띠:</b> ' + comfortBranches.slice(0, 2).map(function (b) { return JW.BR_ANIMAL[b] + '띠(' + JW.BR_H[b] + '·' + JW.BR_K[b] + ')'; }).join(', ') + ' — 배우자궁과 합(合)을 이뤄 오래 편안한 인연입니다.</p>' : ''), '🐾') +
      '</div>';

    ch3 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">📍</span>어디서 만나나 — 장소와 계기</h4>' +
      '<p>' + JW.esc(d.call) + '에게 인연이 붙는 자리는 <b>' + yongOh.dir + '의 기운이 있는 공간</b>입니다. ' + JW.josa(yongOh.dir, '은/는') + ' ' + yongOh.key + '(' + yongOh.hanja + ')의 방위로, ' + yongOh.season + '에 기운이 가장 왕성합니다.</p>' +
      '<p><b>추천 장소:</b> ' + OH_PLACE[d.yong] + '. 같은 공간을 반복해서 찾으면 얼굴이 익고, 익숙함이 대화를 엽니다.</p>' +
      '<p><b>직업군:</b> ' + OH_JOB[d.yong] + ' 쪽 사람과 인연이 잘 닿습니다. 일이 곧 만남의 접점이 되는 경우가 많아요.</p>' +
      '<p><b>계기:</b> ' + (d.g.siksang >= 3 ? '모임·취미·맛집처럼 즐거움이 있는 자리' : d.g.inseong >= 3 ? '공부·강의·독서 모임처럼 생각을 나누는 자리' : d.g.gwanseong >= 3 ? '일·소개·공식적인 자리' : '친구의 소개나 오래된 인맥이 이어 주는 자리') + '에서 자연스럽게 이어집니다.</p></div>';

    ch3 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">⚠️</span>조심해야 할 상대 — 끌리지만 힘든 사람</h4>' +
      '<p>당신의 기신(忌神)은 <b>' + OH[d.gi].key + '(' + OH[d.gi].hanja + ')</b>입니다. 이 기운이 강한 사람은 처음엔 강하게 끌리지만, 함께 있으면 에너지가 새어 나갑니다.</p>' +
      '<p><b>피하면 좋은 일간:</b> ' + JW.stemName(d.gi * 2) + ', ' + JW.stemName(d.gi * 2 + 1) + ' — ' + (d.gi === 3 ? '원칙과 결단을 앞세워 당신을 조이기 쉬운 사람' : d.gi === 1 ? '감정 기복이 크고 속도를 요구하는 사람' : d.gi === 2 ? '변화를 싫어하고 무겁게 붙드는 사람' : d.gi === 4 ? '생각이 많아 결정을 미루고 당신을 지치게 하는 사람' : '자기 성장만 앞세워 당신의 속도를 무시하는 사람') + '입니다.</p>' +
      (function () {
        const clash = [];
        for (let b = 0; b < 12; b++) { if (JW.relScore(d.dayBranch, b).score <= -8) clash.push(b); }
        return clash.length ? '<p><b>충(沖)이 되는 띠:</b> ' + clash.map(function (b) { return JW.BR_ANIMAL[b] + '띠(' + JW.BR_H[b] + ')'; }).join(', ') + ' — 배우자궁과 정면으로 부딪히는 띠입니다. 나쁜 사람이라는 뜻은 아니고, 생활 리듬이 크게 다르다는 뜻이에요.</p>' : '';
      })() + '</div>';

    /* ---- 4장 타이밍 ---- */
    const values = months.map(function (x) { return x.score; });
    const labels = months.map(function (x) { return String(x.y).slice(2) + '.' + x.m; });
    const marks = top5.slice(0, 3).map(function (x) {
      const i = months.findIndex(function (m) { return m.y === x.y && m.m === x.m; });
      return { i: i, label: x.m + '월' };
    });
    let ch4 = '<div class="card"><h4 class="card-h"><span class="ico">📈</span>2026년 12월 ~ 2028년 12월, 인연이 들어오는 달</h4>' +
      JW.lineChart({ id: 'loveChart', labels: labels, values: values, marks: marks, band: 70, bandLabel: '인연의 문턱', aria: '월별 인연 지수 그래프', labelStep: 3 }) +
      '<p class="chart-cap">점선 위로 올라가는 달이 인연의 문이 열리는 시기입니다. 값은 배우자성·도화·배우자궁 합충·용신을 합산한 상대 지수예요.</p>' +
      '<div class="tl-legend"><span><i style="background:#e7c568"></i>인연 지수</span><span><i style="background:rgba(212,175,55,.5)"></i>문턱(70)</span></div></div>';

    ch4 += '<div class="grid2" style="margin-top:12px">' + top5.slice(0, 4).map(function (x, idx) {
      const why = x.plus.slice(0, 2).join(' · ') || '기운이 고르게 흐르는 달';
      return JW.card((idx + 1) + '순위 · ' + x.y + '년 ' + x.m + '월',
        '<div class="stat-row">' + JW.stat('인연 지수', x.score) + JW.stat('월건(月建)', JW.STEM_H[x.g.stem] + JW.BR_H[x.g.branch]) + '</div>' +
        '<p style="margin-top:10px">' + JW.esc(why) + '.</p>' +
        (x.minus.length ? '<p class="small">주의: ' + JW.esc(x.minus[0]) + '</p>' : '<p class="small">이 달은 특별히 조심할 충돌이 없습니다. 먼저 다가가세요.</p>'), '✨');
    }).join('') + '</div>';

    ch4 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🗓️</span>2027 · 2028년, 해마다의 결혼운</h4>' +
      '<table class="table"><thead><tr><th>해</th><th>세운(歲運)</th><th>인연의 결</th></tr></thead><tbody>' +
      [2027, 2028].map(function (y) {
        const gi = JW.yearGanjiIndex(y);
        const st = gi % 10, br = gi % 12;
        const stSip = E.internal.shipsinForStem(d.dayStem, st);
        const brSip = E.internal.shipsinForBranch(d.dayStem, br);
        const isSpouse = d.spouse.indexOf(stSip) >= 0 || d.spouse.indexOf(brSip) >= 0;
        const r = JW.relScore(d.dayBranch, br);
        const flavor = d.spouse.indexOf(stSip) >= 0 ? '' :
          stSip === 2 || stSip === 3 ? ' 표현과 만남이 늘어나는 해라, 말과 행동이 인연을 데려옵니다.' :
            stSip === 4 || stSip === 5 ? ' 현실적인 만남과 경제적 변화가 함께 오는 해입니다.' :
              stSip === 8 || stSip === 9 ? ' 배움과 정리의 해라, 소개와 연결이 자연스럽게 들어옵니다.' :
                stSip === 0 || stSip === 1 ? ' 인맥이 넓어지는 해라, 새로운 사람을 만날 자리가 많습니다.' :
                  ' 책임과 역할이 커지는 해라, 안정된 관계를 원하게 됩니다.';
        let txt = '';
        if (isSpouse) txt = '배우자성이 세운에 들어오는 해입니다. 만남·약속·결혼을 논의하기에 가장 현실적인 흐름이에요.';
        else if (r.score >= 10) txt = '배우자궁과 합을 이루는 해입니다. 관계가 깊어지고 주변의 인정도 따라옵니다.';
        else if (r.score <= -8) txt = '배우자궁과 충이 닿는 해입니다. 관계의 시험대가 오지만, 정리해야 할 것을 정리하는 해이기도 합니다.';
        else txt = '큰 사건보다 관계의 결을 다지는 해입니다. 급하게 밀기보다 신뢰를 쌓으세요.';
        txt += flavor;
        return '<tr><td><b>' + y + '년</b></td><td>' + JW.STEM_H[st] + JW.BR_H[br] + '(' + JW.STEM_K[st] + JW.BR_K[br] + ')</td><td>' + txt + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    // 대운으로 보는 긴 흐름
    const age = 2026 - chart.solar.y;
    const dws = chart.daewoon.entries.filter(function (e) { return e.startAge + 10 > age; }).slice(0, 3);
    if (dws.length) {
      ch4 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🌊</span>인생 전체의 인연 흐름 — 대운(大運)</h4>' +
        '<p class="small">10년마다 바뀌는 큰 계절입니다. 결혼·이별 같은 큰 사건은 대운의 결 위에서 일어납니다.</p>' +
        '<table class="table"><thead><tr><th>나이</th><th>대운</th><th>인연의 결</th></tr></thead><tbody>' +
        dws.map(function (e) {
          const stSip = E.internal.shipsinForStem(d.dayStem, e.stem);
          const brSip = E.internal.shipsinForBranch(d.dayStem, e.branch);
          const isSp = d.spouse.indexOf(stSip) >= 0 || d.spouse.indexOf(brSip) >= 0;
          const rr = JW.relScore(d.dayBranch, e.branch);
          let txt;
          if (isSp) txt = '배우자성이 들어오는 대운입니다. 만남·결혼·가족의 변화가 이 10년 안에 집중됩니다.';
          else if (rr.score >= 10) txt = '배우자궁과 합을 이루는 대운입니다. 관계가 안정되고 주변의 인정이 따릅니다.';
          else if (rr.score <= -8) txt = '배우자궁과 충이 닿는 대운입니다. 관계의 시험이 오지만, 정리해야 할 인연을 정리하는 시기가 됩니다.';
          else txt = '관계의 결을 다지는 대운입니다. 서두르기보다 한 사람과 깊어지는 데 집중하세요.';
          return '<tr><td>' + (e.startAge + 1) + '세~</td><td><b>' + e.hanja + '</b> <span class="small">(' + e.hangul + ')</span></td><td>' + txt + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    /* ---- 5장 상태별 가이드 ---- */
    const st = STATUS[v.opt] || STATUS.solo;
    let ch5 = JW.card(st.title, '<p>' + st.lead + '</p>', '🎯') + '<div style="margin-top:12px">' + JW.actions(st.acts) + '</div>';

    /* ---- 6장 오래 가는 처방 ---- */
    const hasChung = dayRels.some(function (r) { return r.t === '충'; });
    const hasHyeong = dayRels.some(function (r) { return r.t === '형'; });
    let ch6 = '<div class="grid2">' +
      JW.card('갈등이 생기는 지점', '<p>' +
        (hasChung ? '배우자궁에 충(沖)이 닿아 있습니다. 가까워질수록 말이 세지고, 사소한 일정 차이가 크게 느껴집니다. <b>다툼의 90%는 감정이 아니라 피로와 시간표에서 옵니다.</b> 싸우기 전에 “지금 배고픈가, 피곤한가”를 먼저 확인해 보세요.' :
          hasHyeong ? '배우자궁에 형(刑)이 닿아 있습니다. 같은 패턴의 다툼이 반복됩니다. 원인은 대개 <b>말의 순서</b>입니다. 결론을 먼저 말하지 말고, 상황→감정→부탁 순서로 말해 보세요.' :
            '배우자궁이 비교적 안정되어 있습니다. 갈등이 적은 대신, 서로가 참아 온 것을 늦게 알아채는 것이 문제입니다. <b>한 달에 한 번은 불편함을 먼저 꺼내는 자리</b>를 만드세요.') + '</p>', '⚡') +
      JW.card('돈과 생활의 합', '<p>' +
        (d.g.jaeseong >= 4 ? '재성(財星)이 강해 현실 감각이 좋습니다. 다만 상대의 소비 기준을 자기 기준으로 재단하면 다툼이 됩니다. <b>공동 통장과 각자 통장을 나누는 방식</b>이 잘 맞습니다.' :
          d.g.jaeseong <= 1 ? '재성이 적어 돈 이야기를 미루기 쉽습니다. 미루면 나중에 더 크게 터집니다. 결혼 전 <b>수입·지출·부채를 한 장에 적어 보는 것</b>만으로도 관계가 안정됩니다.' :
            '재성이 균형을 이룹니다. 생활비 비율을 정해 두면 갈등이 거의 없습니다. 큰 지출은 <b>48시간 숙고 규칙</b>을 함께 쓰세요.') + '</p>', '💰') +
      '</div>';
    ch6 += JW.card('상대의 사랑을 알아채는 법', '<p>' + JW.esc(d.call) + '은 ' + (d.g.siksang >= 3 ? '말과 표현으로 사랑을 확인하는 편' : d.g.inseong >= 3 ? '깊은 대화와 이해로 사랑을 확인하는 편' : d.g.jaeseong >= 3 ? '함께하는 시간과 실질적인 도움으로 사랑을 확인하는 편' : '곁에 있어 주는 것으로 사랑을 확인하는 편') +
      '입니다. 반면 상대는 다른 언어로 사랑을 말할 수 있어요. <b>“네가 나를 좋아한다는 걸 어떻게 알 수 있어?”</b>라고 한 번 물어보면, 두 사람의 언어가 맞춰집니다.</p>', '💗');

    /* ---- 7장 액션 ---- */
    const acts = [
      ['이번 주, 문턱이 낮은 약속 하나', best.y + '년 ' + best.m + '월이 가장 밝지만, 그때를 기다리기만 하면 안 됩니다. 이번 주에 <b>' + OH_PLACE[d.yong] + '</b> 중 한 곳을 정해 1시간 머물러 보세요.'],
      ['연락 템포 정하기', '당신은 ' + (gate < 45 ? '마음의 문턱이 높은 편' : '마음의 문턱이 낮은 편') + '입니다. 답장은 하루 안에, 먼저 연락은 세 번에 한 번. 이 리듬이 상대를 편하게 합니다.'],
      ['호감 신호 3종 관찰', '상대가 (1) 먼저 질문하는가 (2) 시간을 다시 잡는가 (3) 사적인 이야기를 꺼내는가. 세 가지가 2주 안에 두 번 이상 나오면 진전입니다.'],
      ['말투 하나 바꾸기', '“왜 연락 안 했어?” → “연락 오니까 좋더라.” 같은 사실을 불평 대신 반가움으로 바꾸면 관계의 온도가 달라집니다.'],
      ['나를 채우는 시간 확보', '용신 ' + yongOh.key + '의 기운을 매일 20분: ' + (d.yong === 0 ? '산책과 독서' : d.yong === 1 ? '햇빛과 운동' : d.yong === 2 ? '정리정돈과 규칙적인 식사' : d.yong === 3 ? '공간 정리와 결단' : '수분·수면·물가 산책') + '. 내가 채워진 사람이 좋은 인연을 알아봅니다.'],
    ];

    const html = JW.heroHTML(chart, {
      kicker: 'JUNGWUN · LOVE & MARRIAGE',
      title: '연애·결혼·인연 타이밍 리포트',
      subtitle: dayInfo.t + ' — 배우자궁과 도화로 읽은 인연의 지도',
      chips: [
        { label: '일간', value: JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ')', gold: true },
        { label: '용신', value: yongOh.key + '(' + yongOh.hanja + ')' },
        { label: '배우자궁', value: JW.BR_K[d.dayBranch] + '(' + JW.BR_H[d.dayBranch] + ')' },
        { label: '인연 최고조', value: best.y + '.' + best.m, gold: true },
      ],
      oneLine: oneLine,
    }) +
      JW.chapter('01', '나의 사랑은 어떤 결인가', '일간(日干)과 십성(十星)으로 읽는 연애의 온도와 표현 방식', ch1) +
      JW.chapter('02', '배우자궁(配偶者宮) 읽기', '일지(日支)에 앉은 배우자의 얼굴과 생활의 리듬', ch2) +
      JW.chapter('03', '나에게 끌리는 상대의 사주', '용신(用神)·귀인(貴人)·도화로 찾는 인연의 좌표', ch3) +
      JW.chapter('04', '2026~2028 인연 타이밍', '월별 인연 지수와 해마다의 결혼운', ch4) +
      JW.chapter('05', '지금 상태별 실전 가이드', st.title.replace(/^[^\s]+\s/, ''), ch5) +
      JW.chapter('06', '오래 가는 관계의 처방', '갈등·돈·사랑의 언어를 맞추는 법', ch6) +
      JW.chapter('07', '오늘부터 할 일 다섯 가지', '읽고 끝내지 않도록, 바로 움직이는 순서', JW.actions(acts)) +
      '<div class="callout info" style="margin-top:26px"><span class="co-h">정운의 당부</span>' +
      '사주는 상대를 고르는 심사표가 아닙니다. <b>나의 결을 알고, 좋은 사람을 알아보는 안목</b>을 만드는 지도입니다. ' +
      '같은 사주라도 누구를 만나고 어떻게 말하는지에 따라 인연의 모양은 얼마든지 달라집니다.</div>' +
      '<p class="foot-note-tiny" style="text-align:center;color:var(--muted-2);font-size:11px;margin-top:16px">※ 본 리포트는 전통 명리학을 현대적으로 해석한 참고 자료이며, 의료·법률·재무적 판단의 근거가 아닙니다.</p>';

    return html;
  }

  /* ------------------------------ 실행 ------------------------------ */

  const form = JW.initForm(document, { gender: '여', optGroup: true, opt: 'solo' });
  JW.setForm(form);
  document.getElementById('loveForm').addEventListener('submit', function (e) {
    e.preventDefault();
    JW.run(build);
  });
  document.getElementById('btnReset').addEventListener('click', function () {
    location.href = location.pathname;
  });

  if (/[?&]demo=1/.test(location.search)) {
    const params = new URLSearchParams(location.search);
    form.fill({
      name: params.get('name') || '김하늘',
      y: +(params.get('y') || 1993), mo: +(params.get('mo') || 5), d: +(params.get('d') || 15),
      h: +(params.get('h') || 14), mi: +(params.get('mi') || 30),
      gender: params.get('g') || '여', opt: params.get('opt') || 'solo',
    });
    JW.run(build);
  }
})();
