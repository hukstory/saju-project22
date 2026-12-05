/* ==========================================================================
   정운 오행 건강·체질·멘탈 케어 — health/app.js
   ========================================================================== */
(function () {
  'use strict';
  const JW = window.JW;
  const OH = JW.OH;

  /* ------------------------------ 콘텐츠 사전 ------------------------------ */

  const BODY = {
    0: {
      over: '간(肝)·담(膽)의 기운이 과하게 올라와 있습니다. 눈의 피로, 목·어깨의 뭉침, 이유 없이 치미는 짜증이 신호입니다. 잠들기 전 스트레칭과 눈을 감는 5분이 가장 효과적입니다.',
      lack: '간(肝)·담(膽)의 기운이 얕습니다. 의욕이 잘 붙지 않고 눈이 건조하며, 손발이 저리거나 근육이 쉽게 굳습니다. 아침 스트레칭과 신맛의 식재료(레몬·식초·녹색 채소)가 도움이 됩니다.',
      symptoms: '눈 피로 · 어깨 결림 · 짜증 · 수면 얕음',
    },
    1: {
      over: '심장(心)·소장(小腸)의 기운이 뜨겁습니다. 얼굴이 붉어지고 가슴이 두근거리며, 밤에 잠이 얕고 입 안이 헐기 쉽습니다. 카페인과 늦은 밤 화면을 줄이는 것이 우선입니다.',
      lack: '심장(心)·소장(小腸)의 기운이 약합니다. 손발이 차고 추위를 타며, 조금만 움직여도 맥이 빠집니다. 따뜻한 음식과 가벼운 유산소가 기운을 올려 줍니다.',
      symptoms: '두근거림 · 불면 · 손발 냉증 · 무기력',
    },
    2: {
      over: '비장(脾臟)·위(胃)의 기운이 무겁습니다. 먹은 것이 오래 머물고 배가 더부룩하며, 몸이 무겁고 잘 붓습니다. 저녁 과식과 야식을 줄이는 것만으로 절반이 좋아집니다.',
      lack: '비장(脾臟)·위(胃)가 약해 소화의 힘이 떨어집니다. 식욕이 들쭉날쭉하고 붓기가 잘 생기며, 조금만 피곤해도 속이 불편합니다. 규칙적인 식사 시간이 가장 좋은 약입니다.',
      symptoms: '소화불량 · 복부 팽만 · 붓기 · 식욕 변동',
    },
    3: {
      over: '폐(肺)·대장(大腸)의 기운이 강해 건조함이 앞섭니다. 피부가 당기고 코가 막히며, 기침이 오래가거나 변비가 생깁니다. 물과 보습, 심호흡이 핵심입니다.',
      lack: '폐(肺)·대장(大腸)의 기운이 얕습니다. 호흡이 짧고 감기에 자주 걸리며, 피부 트러블이 잦습니다. 아침 심호흡과 흰색 식재료(무·배·도라지)가 도움이 됩니다.',
      symptoms: '비염 · 기침 · 피부 건조 · 변비',
    },
    4: {
      over: '신장(腎臟)·방광(膀胱)의 기운이 차갑게 가라앉아 있습니다. 몸이 잘 붓고 허리가 시리며, 자도 자도 피곤합니다. 하복부를 따뜻하게 하고 밤참을 줄이세요.',
      lack: '신장(腎臟)·방광(膀胱)의 기운이 부족합니다. 잠이 얕고 건망이 잦으며, 허리·무릎이 약하고 머리카락이 가늘어집니다. 충분한 수면과 검은콩·견과가 좋습니다.',
      symptoms: '부종 · 냉증 · 요통 · 얕은 잠',
    },
  };

  const STRESS = {
    비겁: { t: '비교와 자존심에서 오는 소진', body: '또래·동료와 나를 자꾸 견주며 에너지를 씁니다. 어깨와 목이 먼저 굳고, 밤에 남의 말이 떠올라 잠을 설치죠.', fix: '하루에 한 번 ‘내 기록’만 확인하는 시간을 가지세요. 남의 속도가 아니라 지난달의 나와 비교하는 연습이 긴장을 풉니다.' },
    겁재: { t: '경쟁과 승부에서 오는 과열', body: '이기고 싶은 마음이 강해 몸이 쉬어야 할 때도 브레이크를 밟지 못합니다. 가슴이 두근거리고 잠들기 어려워집니다.', fix: '운동은 좋지만 ‘끝나는 시간’을 정해 두세요. 승부의 장을 일상에서 분리하는 것이 회복의 시작입니다.' },
    식신: { t: '편안함 속에 쌓이는 게으른 피로', body: '겉으로는 괜찮아 보이는데 몸이 무겁고 나른합니다. 먹는 것으로 스트레스를 달래면서 소화가 느려지죠.', fix: '식사 후 10분 걷기. 이 하나가 식곤증과 체중, 기분을 동시에 잡습니다.' },
    상관: { t: '말과 감정으로 타는 에너지', body: '하고 싶은 말을 참는 과정에서 긴장이 쌓입니다. 목이 잠기고 턱이 굳으며, 밤에 말이 정리되지 않아 잠이 얕습니다.', fix: '잠들기 전 3줄 메모. 오늘 화난 일을 종이에 쏟아내고 덮으세요. 머릿속에서 반복되던 말이 멈춥니다.' },
    편재: { t: '성과와 기회를 놓칠까 하는 조바심', body: '쉬는 시간에도 ‘더 해야 한다’는 생각이 떠납니다. 소화가 급해지고 가슴이 조이며, 집중이 끊깁니다.', fix: '하루의 ‘끝’을 정하세요. 일을 닫는 의식(책상 정리, 내일 할 일 3개 적기)이 조바심을 줄입니다.' },
    정재: { t: '꾸준함 뒤에 숨은 긴장', body: '책임을 놓지 못해 몸이 늘 조금씩 긴장해 있습니다. 어금니를 물고 자거나, 아침에 개운하지 않은 날이 많습니다.', fix: '‘완벽하지 않아도 끝내기’를 연습하세요. 80%에서 멈추는 연습이 몸의 긴장을 풉니다.' },
    편관: { t: '압박과 책임이 만드는 긴장성 피로', body: '마감과 기대가 몸을 조입니다. 두통, 어깨 통증, 위가 쓰리는 증상이 먼저 나타나죠. 버티는 힘이 강해 더 위험합니다.', fix: '하루 세 번, 4초 들이쉬고 6초 내쉬는 호흡을 1분. 압박을 느끼는 순간에 바로 쓰세요.' },
    정관: { t: '규칙과 역할에서 오는 피로', body: '맡은 자리를 지키느라 감정을 눌러 둡니다. 목이 잠기고 소화가 더부룩하며, 쉬는 날에도 죄책감이 듭니다.', fix: '‘아무것도 하지 않는 2시간’을 일정에 먼저 넣으세요. 허락된 휴식만이 실제 휴식이 됩니다.' },
    편인: { t: '생각이 멈추지 않아 생기는 소진', body: '머릿속에서 시뮬레이션이 계속 돌아갑니다. 잠들기 어렵고 어지럽거나 식은땀이 나며, 소화가 정체됩니다.', fix: '몸을 쓰는 취미를 하나 정하세요. 생각을 끄는 것이 아니라 몸으로 옮기는 것이 답입니다.' },
    정인: { t: '돌봄과 걱정이 만드는 조용한 피로', body: '다른 사람을 챙기느라 내 몸의 신호를 늦게 알아챕니다. 피곤한데도 ‘괜찮다’고 말하고, 어느 순간 갑자기 쓰러집니다.', fix: '하루 한 번, 나에게 ‘지금 어디가 불편해?’라고 물어보세요. 그 질문 하나가 예방입니다.' },
  };

  const SEASON = [
    { key: 0, name: '봄', months: '2~4월', organ: '간·담·눈·근육', color: '#5fa97c', do: '아침 스트레칭 10분, 산책, 눈을 자주 감아 주기, 신맛의 채소', avoid: '화를 참았다가 터뜨리기, 늦은 밤 과로' },
    { key: 1, name: '여름', months: '5~7월', organ: '심장·소장·혈액', color: '#d2664b', do: '수분 보충, 가벼운 유산소, 낮잠 20분, 붉은 과일', avoid: '과도한 카페인, 한낮 야외 운동, 늦은 밤 화면' },
    { key: 2, name: '환절기', months: '3·6·9·12월', organ: '비장·위·소화기', color: '#c9a24a', do: '규칙적인 식사 시간, 따뜻한 죽, 복부 온기, 짧은 낮잠', avoid: '야식, 찬 음료, 불규칙한 끼니' },
    { key: 3, name: '가을', months: '8~10월', organ: '폐·대장·피부', color: '#b9c4d2', do: '아침 심호흡, 보습, 배·무·도라지, 미지근한 물', avoid: '건조한 실내, 흡연, 늦은 시간의 격한 운동' },
    { key: 4, name: '겨울', months: '11~1월', organ: '신장·방광·뼈', color: '#5b86c4', do: '충분한 수면, 하복부 온열, 검은콩·견과, 족욕', avoid: '밤참, 과음, 무리한 다이어트' },
  ];

  const TASTE = {
    0: { taste: '신맛', food: '레몬·식초·녹색 채소·콩·키위', tip: '기운을 살짝 조여 주는 신맛이 좋습니다.' },
    1: { taste: '쓴맛', food: '쓴 나물·녹차·붉은 과일·고추의 은은한 매운맛', tip: '열을 내려 주는 쓴맛이 균형을 잡아 줍니다.' },
    2: { taste: '단맛', food: '현미·고구마·호박·대추·밤', tip: '정제당이 아닌 자연의 단맛으로 기운을 채우세요.' },
    3: { taste: '매운맛', food: '무·배·도라지·마늘·흰색 채소', tip: '기가 위로 올라가지 않게 은은한 매운맛이 좋습니다.' },
    4: { taste: '짠맛', food: '미역·다시마·검은콩·견과·검은깨', tip: '짜게 먹는 것이 아니라 바다의 기운을 조금 더하는 정도가 좋습니다.' },
  };

  const TASTE_REDUCE = {
    0: '신맛(식초·레몬)과 과도한 산미를 줄이고, 기름진 음식보다 담백하게 드세요.',
    1: '매운 음식·술·카페인처럼 열을 올리는 것을 먼저 줄이세요.',
    2: '단 음식과 야식을 줄이고, 저녁 식사량을 조금 가볍게 하세요.',
    3: '매운맛·건조한 과자·탄 음식을 줄이고, 물과 보습을 늘리세요.',
    4: '짠 음식·국물·가공식품을 줄이고, 밤참을 피하세요.',
  };

  const CLOCK = [
    { h: '23~01', organ: '담(膽)', oh: 0, tip: '이 시간에 잠들면 다음 날 눈이 편합니다.' },
    { h: '01~03', organ: '간(肝)', oh: 0, tip: '간이 회복하는 시간 — 술과 야식을 피하세요.' },
    { h: '03~05', organ: '폐(肺)', oh: 3, tip: '호흡이 얕은 사람은 이 시간에 자주 깹니다.' },
    { h: '05~07', organ: '대장(大腸)', oh: 3, tip: '기상 후 미지근한 물 한 잔이 도움이 됩니다.' },
    { h: '07~09', organ: '위(胃)', oh: 2, tip: '아침을 이 시간에 먹으면 소화가 가장 좋습니다.' },
    { h: '09~11', organ: '비(脾)', oh: 2, tip: '머리가 가장 맑은 시간 — 집중 작업을 배치하세요.' },
    { h: '11~13', organ: '심(心)', oh: 1, tip: '점심 후 10분 걷기, 짧은 낮잠이 심장을 돕습니다.' },
    { h: '13~15', organ: '소장(小腸)', oh: 1, tip: '소화가 느린 시간 — 찬 음료를 피하세요.' },
    { h: '15~17', organ: '방광(膀胱)', oh: 4, tip: '수분을 나눠 마시고 소변을 참지 마세요.' },
    { h: '17~19', organ: '신(腎)', oh: 4, tip: '허리와 발을 따뜻하게, 가벼운 스트레칭.' },
    { h: '19~21', organ: '심포(心包)', oh: 1, tip: '감정을 정리하는 시간 — 대화나 산책이 좋습니다.' },
    { h: '21~23', organ: '삼초(三焦)', oh: 4, tip: '몸을 식히고 화면을 끄면 잠이 깊어집니다.' },
  ];

  /* ------------------------------ 유틸 ------------------------------ */

  function seasonFor(m) {
    if (m >= 2 && m <= 4) return 0;
    if (m >= 5 && m <= 7) return 1;
    if (m === 8 || m === 9 || m === 10) return 3;
    return 4;
  }

  /* ------------------------------ 리포트 ------------------------------ */

  function build(chart, v) {
    const d = JW.derive(chart);
    const dayOh = OH[d.dayOh];
    const hot = d.johu === '난조';
    const cold = d.johu === '한습';
    const damp = d.oh[4] >= 3;
    const dry = d.oh[4] <= 1;

    const maxOh = Math.max.apply(null, d.oh);
    const over = d.oh.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c === maxOh && maxOh >= 3; }).map(function (x) { return x.i; });
    const missing = d.oh.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c === 0; }).map(function (x) { return x.i; });
    missing.sort(function (a, b) { return (a === d.yong ? -1 : 0) - (b === d.yong ? -1 : 0); });
    const weak = missing.length ? missing : d.oh.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { return a.c - b.c; }).slice(0, 1).map(function (x) { return x.i; });
    const focusOh = weak[0];

    const domSip = d.topSip[0].i;
    const stress = STRESS[d.sipNames[domSip]] || STRESS['정인'];

    const constitution = cold ? '한랭(寒涼) 체질' : hot ? '열(熱) 체질' : '중화(中和) 체질';
    const constDesc = cold
      ? '몸이 차고 순환이 느린 편입니다. 같은 음식도 따뜻하게 먹고, 하복부와 발을 늘 덥혀 두세요. 찬 음료와 생채소 위주의 식사는 기운을 더 가라앉힙니다.'
      : hot
        ? '몸에 열이 많은 편입니다. 수분을 자주 보충하고, 매운 음식·술·늦은 밤을 줄이세요. 열은 대개 감정의 조급함과 함께 올라옵니다.'
        : '한열의 균형이 좋은 편입니다. 다만 계절 변화와 과로에 따라 흔들리니, 수면 시간을 일정하게 지키는 것이 핵심입니다.';

    const oneLine = '<b>' + JW.esc(d.call) + '</b>의 사주는 ' + dayOh.key + '(' + dayOh.hanja + ')의 기운이 중심이고, ' +
      (over.length ? OH[over[0]].key + '(' + OH[over[0]].hanja + ')의 기운이 넘칩니다' : '오행이 비교적 고르게 퍼져 있습니다') +
      '. ' + (missing.length ? OH[focusOh].key + '(' + OH[focusOh].hanja + ')의 기운이 비어 있어 ' : '') + '가장 먼저 챙길 곳은 <b>' + OH[focusOh].organ + '</b>입니다.';

    /* ---- 01 오행 밸런스 ---- */
    let ch1 = '<div class="grid2">' +
      JW.card('오행(五行) 밸런스', JW.ohHTML(chart) +
        '<p class="small" style="margin-top:8px">' + (over.length ? OH[over[0]].key + '의 기운이 ' + maxOh + '개로 두드러집니다. 넘치는 기운은 그 자체로 병이 아니라, <b>비어 있는 곳을 압박하는 힘</b>으로 봅니다.' : '다섯 기운이 고르게 퍼져 있습니다. 대신 어느 하나도 강하게 밀어주지 못해, 체력의 기복이 생길 수 있습니다.') + '</p>', '🌿') +
      JW.card('체질 — ' + constitution,
        '<p>' + constDesc + '</p>' +
        '<div class="stat-row">' + JW.stat('한열(寒熱)', cold ? '寒' : hot ? '熱' : '平') + JW.stat('건습(乾濕)', damp ? '濕' : dry ? '燥' : '平') + JW.stat('기운', d.level) + '</div>', '🌡️') +
      '</div>';

    ch1 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🧬</span>일간(日干)으로 본 몸의 바탕 — ' + JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ') ' + dayOh.key +
      '</h4><p>' + (d.dayStem === 0 ? '큰 나무의 기운 — 위로 뻗는 힘이 좋지만, 한번 굳으면 풀기 어렵습니다. 목·어깨를 늘 풀어 주세요.' :
        d.dayStem === 1 ? '덩굴의 기운 — 유연하지만 속으로 참는 힘이 큽니다. 참는 대신 흘려보내는 연습이 필요합니다.' :
          d.dayStem === 2 ? '태양의 기운 — 열이 많고 활동량이 큽니다. 수분과 휴식이 곧 연료입니다.' :
            d.dayStem === 3 ? '등불의 기운 — 섬세하고 예민합니다. 잠이 얕아지면 모든 것이 무너지니 수면을 최우선으로 두세요.' :
              d.dayStem === 4 ? '큰 산의 기운 — 듬직하지만 순환이 느립니다. 오래 앉아 있지 말고 자주 일어나세요.' :
                d.dayStem === 5 ? '논밭의 기운 — 소화와 돌봄의 기운입니다. 남을 챙기다 내 식사를 거르지 마세요.' :
                  d.dayStem === 6 ? '무쇠의 기운 — 단단하지만 건조합니다. 관절과 피부 보습, 유연성 운동이 필요합니다.' :
                    d.dayStem === 7 ? '보석의 기운 — 예민하고 정밀합니다. 자극을 줄이고 조용한 회복 시간을 확보하세요.' :
                      d.dayStem === 8 ? '큰 강의 기운 — 흐름이 좋지만 밤이 되면 생각이 많아집니다. 취침 전 루틴이 약입니다.' :
                        '이슬비의 기운 — 감수성이 높아 남의 감정을 흡수합니다. 혼자 있는 시간이 충전입니다.') + '</p></div>';

    /* ---- 02 신경 쓸 부위 ---- */
    let ch2 = '';
    if (over.length) {
      ch2 += JW.card('넘치는 기운 — ' + over.map(function (i) { return OH[i].key + '(' + OH[i].hanja + ')'; }).join('·'),
        '<p>' + JW.esc(BODY[over[0]].over) + '</p>' +
        '<p class="small">자주 나타나는 신호: ' + BODY[over[0]].symptoms + '</p>' +
        '<p class="small"><b>줄이는 방법:</b> ' + JW.esc(TASTE_REDUCE[over[0]]) + ' 늦은 밤·과식·과로도 이 기운을 키웁니다.</p>', '🔺');
    }
    ch2 += '<div class="card" style="margin-top:' + (over.length ? '12px' : '0') + '"><h4 class="card-h"><span class="ico">🔻</span>비어 있는 기운 — ' + OH[focusOh].key + '(' + OH[focusOh].hanja + ')</h4>' +
      '<p>' + JW.esc(BODY[focusOh].lack) + '</p>' +
      '<p class="small">자주 나타나는 신호: ' + BODY[focusOh].symptoms + '</p>' +
      '<p class="small"><b>채우는 방법:</b> ' + JW.esc(TASTE[focusOh].food) + ' — ' + JW.esc(TASTE[focusOh].tip) + '</p></div>';

    if (weak.length > 1) {
      ch2 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🩹</span>함께 살펴볼 곳</h4><p>' +
        weak.slice(1).map(function (i) { return '<b>' + OH[i].key + '(' + OH[i].hanja + ')</b> — ' + BODY[i].lack.split('.')[0] + '.'; }).join('<br>') + '</p></div>';
    }
    ch2 += JW.callout('warn', '꼭 읽어 주세요', '위 내용은 사주 오행을 한의학의 상징 체계로 옮긴 <b>생활 관리 참고</b>입니다. 통증·출혈·고열·급격한 체중 변화 등 실제 증상이 있으면 자가 판단하지 말고 <b>의료기관 진료</b>를 먼저 받으세요.');

    /* ---- 03 스트레스 ---- */
    let ch3 = JW.card('스트레스·번아웃 패턴 — ' + stress.t,
      '<p>' + JW.esc(stress.body) + '</p>' +
      '<div class="callout"><span class="co-h">회복의 열쇠</span>' + JW.esc(stress.fix) + '</div>', '🌀');
    ch3 += '<div class="grid2" style="margin-top:12px">' +
      JW.card('번아웃 경고 신호 3', '<ul>' +
        '<li><b>아침에 개운하지 않은 날이 3일 이상</b> — 수면의 양이 아니라 질이 무너진 신호입니다.</li>' +
        '<li><b>좋아하던 일이 귀찮아짐</b> — 의지가 아니라 에너지가 바닥난 것입니다.</li>' +
        '<li><b>사소한 일에 울컥하거나 목이 잠김</b> — 감정을 오래 눌러 왔다는 몸의 항의입니다.</li></ul>', '🚨') +
      JW.card('내 기운의 사용법',
        '<p>' + (d.level === '신강' || d.level === '극신강' ? '기운이 강한 편이라 <b>버티는 힘이 오히려 독</b>이 됩니다. 한계를 느끼기 전에 멈추는 연습이 필요합니다. 운동은 강도보다 규칙성이 중요합니다.' : d.level === '중화' ? '기운이 고른 편이라 무리 없이 오래 갑니다. 다만 <b>휴식을 미루는 습관</b>이 쌓이면 한 번에 무너집니다. 주 1회 완전한 휴식을 지키세요.' : '기운이 섬세한 편이라 <b>환경의 영향이 큽니다</b>. 사람·소음·일정이 과하면 빠르게 소진됩니다. 회복 시간을 일정에 먼저 넣는 것이 핵심입니다.') + '</p>', '🔋') +
      '</div>';

    /* ---- 04 멘탈 루틴 ---- */
    let ch4 = JW.actions([
      ['아침 3분 — 몸부터 깨우기', '일어나자마자 물 한 잔, 창문 열고 심호흡 10회, 어깨 돌리기 20회. 생각보다 몸을 먼저 깨우면 하루의 불안이 줄어듭니다.'],
      ['낮 1분 — 4초·6초 호흡', '들이쉬기 4초, 내쉬기 6초를 10번. 압박을 느끼는 순간에 바로 쓰세요. 호흡이 길어지면 심박이 내려가고 판단이 차분해집니다.'],
      ['저녁 10분 — 걷기', '식사 후 10분 걷기는 소화·혈당·기분을 동시에 잡습니다. 이 사주는 ' + (d.oh[2] <= 1 ? '소화기가 약한 편이라 특히 효과가 큽니다' : '머리가 많은 편이라 걸을 때 생각이 정리됩니다') + '.'],
      ['밤 15분 — 화면 끄기', '잠들기 30분 전 화면을 끄고, 내일 할 일 3개만 적으세요. 적어 두면 머리가 일을 놓아 줍니다.'],
      ['주 1회 — 완전한 휴식 2시간', '아무것도 하지 않는 시간을 일정에 먼저 넣으세요. 이 사주는 ' + (d.g.gwanseong >= 3 ? '책임감이 강해 스스로 쉬지 못합니다.' : d.g.inseong >= 3 ? '생각이 많아 쉬어도 쉬는 것 같지 않습니다.' : '일정이 비면 불안해합니다.') + ' ‘허락된 휴식’이 필요합니다.'],
    ]);

    /* ---- 05 계절 ---- */
    const nowSeason = seasonFor(new Date().getMonth() + 1);
    let ch5 = '<div class="card"><h4 class="card-h"><span class="ico">🍃</span>계절별 개운 루틴 — 내 사주에 맞춘 순서</h4>' +
      '<p class="small">' + OH[focusOh].key + '의 기운이 약한 사주라 <b>' + OH[focusOh].season + '</b>에 특히 신경 쓰면 좋습니다. 표의 ‘지금’ 표시는 이번 달 기준입니다.</p>' +
      '<table class="table"><thead><tr><th>계절</th><th>장기</th><th>하면 좋은 것</th><th>피할 것</th></tr></thead><tbody>' +
      SEASON.map(function (s) {
        const isNow = s.key === nowSeason;
        return '<tr' + (isNow ? ' style="background:rgba(212,175,55,.06)"' : '') + '><td><b>' + s.name + (isNow ? ' <span class="gold">· 지금</span>' : '') + '</b><br><span class="small">' + s.months + '</span></td>' +
          '<td>' + s.organ + '</td><td>' + s.do + '</td><td class="small">' + s.avoid + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    /* ---- 06 식습관 ---- */
    const taste = TASTE[focusOh];
    let ch6 = '<div class="grid2">' +
      JW.card('내 몸에 맞는 맛 — ' + taste.taste, '<p>' + JW.esc(taste.tip) + '</p>' +
        '<p><b>추천 식재료:</b> ' + JW.esc(taste.food) + '</p>' +
        (over.length ? '<p class="small">넘치는 ' + OH[over[0]].key + '의 맛(' + TASTE[over[0]].taste + ')은 <b>줄이는 쪽</b>으로 조절하세요. 금지가 아니라 ‘덜 자주’입니다.</p>' : ''), '🍚') +
      JW.card('식사 습관 3원칙',
        '<ul>' +
        '<li><b>같은 시간에 먹기</b> — 이 사주는 ' + (d.oh[2] <= 1 ? '소화의 리듬이 약해 식사 시간이 가장 중요합니다.' : '규칙이 몸의 안정을 만듭니다.') + '</li>' +
        '<li><b>저녁은 가볍게</b> — 잠들기 3시간 전에는 먹지 않습니다. ' + (hot ? '열이 많은 체질이라 특히 늦은 야식이 잠을 망칩니다.' : cold ? '찬 음식은 데워서, 저녁은 따뜻하게 드세요.' : '과식만 피하면 충분합니다.') + '</li>' +
        '<li><b>물은 한 번에 많이보다 나눠서</b> — 하루 6~8잔을 오전에 집중하면 붓기가 줄어듭니다.</li></ul>', '🥢') +
      '</div>';

    /* ---- 07 몸의 시간표 ---- */
    let ch7 = '<div class="card"><h4 class="card-h"><span class="ico">🕰️</span>내 몸의 24시간 — 약한 장기의 시간을 지켜 주세요</h4>' +
      '<p class="small">한의학의 경락 시간(經絡時間)을 사주 오행에 맞춰 정리했습니다. ' + OH[focusOh].organ.split('·')[0] + '의 시간을 특히 의식하면 좋습니다.</p>' +
      '<table class="table"><thead><tr><th>시간</th><th>장기</th><th>한 줄 처방</th></tr></thead><tbody>' +
      CLOCK.map(function (c) {
        const hi = c.oh === focusOh;
        return '<tr' + (hi ? ' style="background:rgba(212,175,55,.06)"' : '') + '><td>' + c.h + '</td><td>' + (hi ? '<b class="gold">' + c.organ + '</b>' : c.organ) + '</td><td class="small">' + c.tip + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    /* ---- 08 액션 ---- */
    const acts = [
      ['이번 주 안에 잠드는 시간 고정', '기상 시간은 그대로 두고 잠드는 시간만 30분 앞당겨 보세요. ' + (cold ? '잘 때 양말과 따뜻한 물주머니를 곁에 두면 깊은 잠에 도움이 됩니다.' : hot ? '잘 때 방 온도를 낮추고 얇은 이불을 쓰세요.' : '잠들기 전 30분 화면을 끄는 것만으로도 효과가 있습니다.')],
      [JW.josa(OH[focusOh].organ.split('·')[0], '을/를') + ' 위한 5분', (focusOh === 0 ? '눈을 감고 5분, 어깨를 천천히 돌리세요. 눈은 간의 창문입니다.' : focusOh === 1 ? '손바닥으로 가슴을 덮고 5분간 천천히 호흡하세요.' : focusOh === 2 ? '배꼽 주위를 시계 방향으로 30회 문지르세요.' : focusOh === 3 ? '4초 들이쉬고 6초 내쉬는 심호흡 10회.' : '허리에 손을 대고 발뒤꿈치를 천천히 20회 들어 올리세요.')],
      ['카페인 마지막 시간 정하기', '오후 2시 이후 커피·에너지드링크는 잠의 질을 떨어뜨립니다. ' + (hot ? '열 체질은 특히 민감하니 오후 1시로 앞당기세요.' : '늦은 오후의 커피는 반드시 디카페인으로 바꾸세요.')],
      ['한 끼는 ‘내 몸’ 기준으로', '누가 시켜서가 아니라 내가 소화하기 편한 음식으로 한 끼를 고르세요. ' + JW.josa(taste.food.split('·')[0], '을/를') + ' 한 가지 더하면 좋습니다.'],
      ['이번 달 병원 체크 1개', '증상이 없어도 ' + OH[focusOh].organ.split('·').slice(0, 1)[0] + ' 관련 기본 검진을 한 번 예약해 두세요. 예방은 검사에서 시작됩니다.'],
    ];

    const html = JW.heroHTML(chart, {
      kicker: 'JUNGWUN · WELLNESS',
      title: '오행 건강·체질·멘탈 케어',
      subtitle: constitution + ' — 넘치고 비어 있는 기운으로 읽은 내 몸의 균형',
      chips: [
        { label: '일간', value: JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ')', gold: true },
        { label: '체질', value: constitution },
        { label: '먼저 챙길 곳', value: OH[focusOh].organ.split('·')[0], gold: true },
        { label: '용신', value: OH[d.yong].key + '(' + OH[d.yong].hanja + ')' },
      ],
      oneLine: oneLine,
    }) +
      JW.chapter('01', '오행 밸런스와 체질', '다섯 기운의 분포로 읽는 몸의 바탕', ch1) +
      JW.chapter('02', '신경 써야 할 부위', '넘치는 곳과 비어 있는 곳 — 참고용 안내', ch2) +
      JW.chapter('03', '스트레스와 번아웃 패턴', '십성(十星)으로 읽는 소진의 방식과 회복의 열쇠', ch3) +
      JW.chapter('04', '멘탈 케어 루틴', '하루에 5분, 일주일에 2시간', ch4) +
      JW.chapter('05', '계절별 개운 루틴', '내 사주가 약한 계절을 먼저 챙깁니다', ch5) +
      JW.chapter('06', '식습관 처방', '오미(五味)로 채우고 줄이는 법', ch6) +
      JW.chapter('07', '내 몸의 24시간', '장기의 시간표에 맞춘 생활', ch7) +
      JW.chapter('08', '오늘부터 할 일 다섯 가지', '몸은 결심이 아니라 반복으로 바뀝니다', JW.actions(acts)) +
      JW.callout('warn', '건강 고지', '이 리포트는 사주 오행과 전통 한의학의 상징 체계를 현대적으로 해석한 <b>생활 참고 자료</b>입니다. 질병의 진단·치료·약물 복용에 대한 의학적 조언이 아니며, 실제 증상이 있을 때는 반드시 의료기관의 진료를 받으세요.') +
      '<p style="text-align:center;color:var(--muted-2);font-size:11px;margin-top:16px">※ 본 리포트는 전통 명리학을 현대적으로 해석한 참고 자료이며, 의학적 진단·처방이 아닙니다.</p>';

    return html;
  }

  /* ------------------------------ 실행 ------------------------------ */

  const form = JW.initForm(document, { gender: '여' });
  JW.setForm(form);
  document.getElementById('healthForm').addEventListener('submit', function (e) {
    e.preventDefault();
    JW.run(build);
  });
  document.getElementById('btnReset').addEventListener('click', function () { location.href = location.pathname; });

  if (/[?&]demo=1/.test(location.search)) {
    const p = new URLSearchParams(location.search);
    form.fill({
      name: p.get('name') || '김하늘',
      y: +(p.get('y') || 1988), mo: +(p.get('mo') || 9), d: +(p.get('d') || 2),
      h: +(p.get('h') || 6), mi: +(p.get('mi') || 40),
      gender: p.get('g') || '여',
    });
    JW.run(build);
  }
})();
