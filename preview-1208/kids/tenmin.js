/* ==========================================================================
   정운 · 우리 아이 기질·학습법·진로 마스터 v3 — 19장
   「기적의 10분 — 등교 전·취침 전 맞춤 루틴」 (tenmin.js)

   - 아이의 사주(일간 오행 · 십성 두뇌 · 용신 · 신강/신약)와 학년 단계로
     아침 10분 / 저녁 10분 루틴의 문장과 순서를 바꿔 조립한다.
   - 등교·취침 시각을 고르면 하루 시간표가 다시 계산된다.
   - 30일 스탬프 · 10분 타이머 · 인쇄용 카드까지 한 장에서 끝난다.
   ========================================================================== */
(function () {
  'use strict';

  const JW = window.JW;
  const C = window.KIDS2_CONTENT;
  const OH = JW.OH;

  function esc(s) { return JW.esc(s); }
  function josa(w, p) { return JW.josa(w, p); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ------------------------------ 시각 계산 ------------------------------ */

  const SCHOOL = [460, 480, 500];      // 7:40 · 8:00 · 8:20
  const BED = [1290, 1320, 1350, 1380]; // 21:30 · 22:00 · 22:30 · 23:00
  const SLEEP_NEED = { baby: 10.5, child1: 10, child2: 9.5, teen1: 9, teen2: 8.5 };

  const SCHOOL_LABEL = { 460: '7:40', 480: '8:00', 500: '8:20' };
  const BED_LABEL = { 1290: '21:30', 1320: '22:00', 1350: '22:30', 1380: '23:00' };

  function clock(m) {
    m = ((m % 1440) + 1440) % 1440;
    return Math.floor(m / 60) + ':' + pad2(m % 60);
  }
  function hmText(m) {
    const h = Math.floor(m / 60), mi = m % 60;
    return h + '시간' + (mi ? ' ' + mi + '분' : '');
  }

  /* ------------------------------ 사주 → 문장 사전 ------------------------------ */

  // 일간 오행별 — 아침에 몸을 깨우는 2분
  const WAKE = [
    { t: '창문을 열고 기지개 세 번', d: '숨을 크게 들이마시고 두 팔을 위로 뻗습니다. 나무가 자라듯 몸을 먼저 펴 두면 앉는 자세가 달라집니다.' },
    { t: '세수하고 거울 보며 한마디', d: '“오늘은 이거 하나.” 표정을 먼저 밝히면 하루의 온도가 올라갑니다. 이 아이는 기분이 곧 성적입니다.' },
    { t: '물 한 잔, 발바닥 두드리기', d: '미지근한 물을 천천히 마시고 발바닥을 열 번 두드립니다. 몸의 중심이 잡히면 앉아 있는 시간이 길어집니다.' },
    { t: '이불·베개 정리하기', d: '손끝으로 정돈하는 2분이 머리의 서랍도 같이 정리합니다. “끝냈다”는 감각이 하루의 첫 성공입니다.' },
    { t: '불을 낮추고 숨 다섯 번', d: '조용한 빛 아래에서 숨을 다섯 번 셉니다. 시끄럽게 시작하지 않는 것이 이 아이의 집중을 지켜 줍니다.' }
  ];

  // 일간 오행별 — 저녁에 하루를 닫는 2분
  const NIGHT = [
    { t: '내일 아침 할 일 하나 적어 두기', d: '종이에 한 줄 적어 책상 위에 둡니다. 자라날 방향을 미리 정해 두면 아침이 가볍습니다.' },
    { t: '오늘 고마웠던 일 하나 말하기', d: '표현으로 하루를 닫으면 잠이 얕아지지 않습니다. 이 아이는 말로 풀어야 마음이 정리됩니다.' },
    { t: '가방과 준비물 제자리에 두기', d: '정돈된 자리가 마음을 눅여 줍니다. 물건이 제자리에 있으면 내일의 걱정도 줄어듭니다.' },
    { t: '내일 입을 옷·준비물 세팅', d: '아침에 결정할 일을 미리 줄여 둡니다. 기준이 서 있으면 이 아이는 스스로 움직입니다.' },
    { t: '오늘 배운 것 하나 말로 설명하기', d: '조용히 생각을 정리하는 시간을 줍니다. 말로 꺼내면 잠들기 전 머리가 깔끔해집니다.' }
  ];

  // 십성 두뇌별 — 10분 학습 한 블록 + 운영 주의
  const STUDY = {
    비견: {
      focus: '국어 — 낱말 3개를 골라 내 문장으로 바꿔 말하기',
      mathShort: '시간을 재고 혼자 끝까지 푸는 문제 하나',
      guk: '모르는 낱말 3개만 골라 사전을 찾고, 내 문장으로 바꿔 말하기',
      eng: '짧은 문장 3개를 소리 내어 3번씩 읽고, 마지막엔 책을 덮고 말하기',
      math: '한 문제를 시간을 재고 혼자 끝까지 풀기 (틀려도 정답은 나중에)',
      note: '옆에서 방법을 하나씩 지시하면 3일을 못 갑니다. “네 방식으로 먼저 해 봐”를 먼저 말해 주세요.'
    },
    겁재: {
      focus: '국어 — 1분 동안 아는 낱말 최대한 쓰기',
      mathShort: '어제 기록과 겨루는 같은 유형 3문제',
      guk: '1분 동안 아는 낱말 최대한 쓰기 — 어제 기록을 이기는지 세어 보기',
      eng: '단어 10개를 30초 외우고 20초 쪽지시험 — 맞힌 개수를 기록으로 남기기',
      math: '어제 푼 것과 같은 유형 3문제를 시간 재고 겨루기 (상대는 어제의 나)',
      note: '지는 경험을 되새기면 흥분합니다. 비교 대상은 친구가 아니라 어제 기록으로 고정하세요.'
    },
    식신: {
      focus: '수학 — 손으로 도형을 그려 넓이 확인하기',
      mathShort: '직접 그려 보는 도형 문제 하나',
      guk: '읽은 장면 하나를 그림이나 몸짓으로 표현하고, 왜 그렇게 그렸는지 말하기',
      eng: '좋아하는 문장 하나를 따라 말하고 녹음해서 스스로 들어 보기',
      math: '손으로 도형을 그려 넓이·둘레를 직접 확인하기 (머리로만 하지 않기)',
      note: '배고프거나 몸이 불편하면 10분이 안 됩니다. 루틴 전에 물과 간식을 먼저 챙기세요.'
    },
    상관: {
      focus: '국어 — 읽은 내용을 3문장으로 설명하기',
      mathShort: '왜 그렇게 푸는지 말하며 푸는 문제 하나',
      guk: '읽은 내용을 3문장으로 친구에게 설명하듯 말하기 (가르치기)',
      eng: '오늘 배운 문장으로 가족에게 한마디 만들어 말해 보기',
      math: '문제 하나를 골라 “왜 이렇게 푸는지” 말하면서 풀기',
      note: '정답만 반복하면 흥미가 끊깁니다. 하루 한 번은 아이가 선생님이 되어 보게 하세요.'
    },
    편재: {
      focus: '수학 — 용돈·할인 계산으로 바꾼 문제',
      mathShort: '오늘 쓸 돈으로 계산하는 문제 하나',
      guk: '기사 제목 3개를 읽고 한 줄로 요약하기 (실제 글·실제 사건)',
      eng: '가격·숫자가 나오는 짧은 문장을 읽고 뜻을 연결하기',
      math: '용돈·할인 계산을 실제 문제로 바꿔 풀기 (오늘 쓸 돈으로 계산)',
      note: '“이게 어디에 쓰이는데?”가 나오면 정상입니다. 쓸모를 먼저 설명하고 시작하세요.'
    },
    정재: {
      focus: '영어 — 단어 5개와 문장 1개 반복하기',
      mathShort: '어제 틀린 문제 하나 다시 풀기',
      guk: '어제 읽은 지문 한 단락을 다시 읽고, 체크리스트로 확인하기',
      eng: '단어 5개와 문장 1개를 정해진 순서대로 반복하기',
      math: '오답 1문제의 이유를 한 줄 적고, 다음 날 같은 문제 다시 풀기',
      note: '계획이 깨지면 하루를 통째로 포기합니다. “최소 3분”을 정해 두면 끊기지 않습니다.'
    },
    편관: {
      focus: '수학 — 시간을 재고 끝까지 붙잡는 문제 하나',
      mathShort: '시간을 정해 두고 붙잡는 어려운 문제 하나',
      guk: '시험처럼 시간을 재고 1지문 풀기 — 끝나면 반드시 쉬기',
      eng: '듣기 1문제를 집중해서 3번 반복하고, 들린 단어만 적기',
      math: '한 문제를 10분 동안 붙잡기 (막혀도 정답을 보지 않기)',
      note: '압박이 세면 3일 만에 그만둡니다. 마감 뒤에는 반드시 ‘노는 시간’을 붙여 주세요.'
    },
    정관: {
      focus: '영어 — 문장 하나 구조 분석하고 3번 읽기',
      mathShort: '유형을 표시하며 푸는 같은 유형 3문제',
      guk: '교과서 한 단락을 소리 내어 읽고, 순서대로 다시 정리하기',
      eng: '문장 하나를 구조 표시하며 분석하고 소리 내어 3번 읽기',
      math: '유형을 표시하며 3문제를 순서대로 풀기 (건너뛰지 않기)',
      note: '규칙이 갑자기 바뀌면 불안해합니다. 여행·학원 일정이 바뀌는 날은 미리 예고하세요.'
    },
    편인: {
      focus: '수학 — 원리 하나를 그림으로 설명하기',
      mathShort: '원리가 궁금해지는 문제 하나',
      guk: '궁금한 낱말 하나를 파고들어 3문장으로 정리하기',
      eng: '좋아하는 주제의 1분 영상을 보고 들린 표현 2개 적기',
      math: '원리 하나를 그림으로 설명해 보기 (왜 그런지부터)',
      note: '관심사와 진도가 벌어지면 문이 닫힙니다. 게임→확률처럼 다리를 놓아 주세요.'
    },
    정인: {
      focus: '국어 — 한 단락 읽고 3문장 요약하기',
      mathShort: '개념을 읽고 푸는 예제 하나',
      guk: '한 단락을 읽고 3문장으로 요약, 모르는 것은 표시만 하고 넘기기',
      eng: '문장 2개의 구조를 분석하고 소리 내어 5번 읽기',
      math: '개념 설명을 읽고 예제 하나만 풀기 (많이 말고 정확히)',
      note: '이해가 안 되면 그 자리에서 멈춥니다. “표시만 하고 넘어와”를 규칙으로 정해 주세요.'
    }
  };

  const LEVEL_NOTE = {
    '신강': '기운이 강한 아이입니다. 10분 안의 순서를 아이가 직접 고르게 하세요(두 가지 중 하나). 스스로 정한 루틴이어야 오래갑니다.',
    '극신강': '기운이 아주 강한 아이입니다. 순서를 아이가 고르고, 부모는 시간만 알려 주세요. 지시가 늘면 루틴이 아니라 숙제가 됩니다.',
    '중화': '기운이 고른 아이입니다. 3주에 한 번, 아이가 루틴을 한 칸 바꿔 보게 하세요. 스스로 조정하는 힘이 붙습니다.',
    '신약': '기운이 섬세한 아이입니다. 첫 3일은 부모가 옆에서 같이 앉아 주세요. 결과보다 “앉았네”를 먼저 말해 주세요.',
    '극신약': '기운이 매우 섬세한 아이입니다. 10분을 5분으로 줄여도 괜찮습니다. 성공 경험이 쌓이면 스스로 늘어납니다.'
  };

  /* ------------------------------ 조립 ------------------------------ */

  function stateOf(X) {
    const d = X.d;
    return {
      yong: d.yong,
      dayOh: (typeof d.dayOh === 'number' ? d.dayOh : d.yong),
      sip: X.domSip || '정인',
      level: d.level || '중화',
      stageKey: X.stageKey || 'child1',
      need: SLEEP_NEED[X.stageKey] || 9.5
    };
  }

  function timelineHTML(school, bed, st) {
    const wake = school - 50;
    const m = [
      { t: wake, k: '기상', d: '알람 소리 대신 이름을 부르고, 물 한 잔' },
      { t: school - 38, k: '세수·옷', d: '얼굴을 차갑게 씻고 옷은 아이가 고르기' },
      { t: school - 28, k: '아침 10분', d: '아래 3단계 — 오늘의 한 문제' },
      { t: school - 14, k: '소리 내어 확인', d: '한 줄 말하기 + 준비물 체크' },
      { t: school, k: '등교', d: '문 앞에서 “오늘 네 10분은 네가 정했어”' }
    ];
    const e = [
      { t: bed - 60, k: '화면 끄기', d: '충전은 거실에서 — 잠들기 1시간 전' },
      { t: bed - 45, k: '씻기', d: '조명을 낮추고 말수를 줄이기' },
      { t: bed - 30, k: '저녁 10분', d: '아래 3단계 — 오늘 1문장' },
      { t: bed - 15, k: '내일 준비', d: '가방·준비물, 내일 첫 문제 펼쳐 두기' },
      { t: bed, k: '취침', d: '불 끄고 칭찬 한마디' }
    ];
    const row = function (x, i, tone) {
      return '<li class="tn-tl-row ' + tone + '">' +
        '<span class="tn-tl-time">' + clock(x.t) + '</span>' +
        '<span class="tn-tl-dot" aria-hidden="true"></span>' +
        '<span class="tn-tl-body"><b>' + x.k + '</b><em>' + x.d + '</em></span></li>';
    };
    return '<div class="tn-tl-cols">' +
      '<div class="tn-tl-card"><h5 class="tn-tl-h"><span class="ico">🌅</span>등교 전 — ' + clock(wake) + ' 기상</h5>' +
      '<ol class="tn-tl">' + m.map(function (x, i) { return row(x, i, 'am'); }).join('') + '</ol></div>' +
      '<div class="tn-tl-card"><h5 class="tn-tl-h"><span class="ico">🌙</span>취침 전 — ' + clock(bed) + ' 취침</h5>' +
      '<ol class="tn-tl">' + e.map(function (x, i) { return row(x, i, 'pm'); }).join('') + '</ol>' +
      '<p class="tn-sleep">이 시각이면 잠자는 시간은 <b>' + hmText(1440 - bed + (school - 50) + (bed >= 1200 ? 0 : 1440)) + '</b> · ' +
      st.stageLabel + '에게 권하는 수면은 <b>' + hmText(Math.round(st.need * 60)) + '</b>입니다.</p></div>' +
      '</div>';
  }

  function stampHTML() {
    let cells = '';
    for (let i = 1; i <= 30; i++) {
      cells += '<div class="tn-stamp"><span class="tn-stamp-d">' + i + '</span>' +
        '<button type="button" class="tn-dot" data-tn-dot="am' + i + '" aria-label="' + i + '일차 아침"></button>' +
        '<button type="button" class="tn-dot" data-tn-dot="pm' + i + '" aria-label="' + i + '일차 저녁"></button></div>';
    }
    return '<div class="tn-stamps">' + cells + '</div>' +
      '<p class="tn-stamp-legend"><span><i class="tn-lg am"></i>아침 10분</span><span><i class="tn-lg pm"></i>저녁 10분</span>' +
      '<span class="tn-stamp-count" id="tnCount">0 / 60</span></p>';
  }

  /* ------------------------------ 본문 ------------------------------ */

  function chapter(X) {
    const C2 = window.KIDS2_CONTENT;
    const st = stateOf(X);
    const kid = X.kid || '우리 아이';
    const brain = (C2.BRAIN && C2.BRAIN[st.sip]) || { t: '자기 방식으로 익히는 두뇌', rhythm: '10분 집중 → 2분 정리' };
    const gukTxt = STUDY[st.sip] || STUDY['정인'];
    const yongEl = OH[st.yong] || OH[0];
    const dayEl = OH[st.dayOh] || OH[0];
    const yongTime = (C2.ELEM && C2.ELEM[st.yong] && C2.ELEM[st.yong].time) ? C2.ELEM[st.yong].time : { label: '아침 7~10시', hint: '' };
    const stage = X.stageInfo || { name: '초등 저학년', subjectNote: '' };
    const subject = (C2.SUBJECT && X.stageKey && C2.SUBJECT[X.stageKey]) ? C2.SUBJECT[X.stageKey] : C2.SUBJECT.child1;
    const levelNote = LEVEL_NOTE[st.level] || LEVEL_NOTE['중화'];
    const wake = WAKE[st.dayOh] || WAKE[0];
    const night = NIGHT[st.dayOh] || NIGHT[0];
    const badgeName = X.badge && X.badge.badge ? X.badge.badge.name : '';

    st.stageLabel = stage.name;

    /* 인트로 */
    const intro = '<div class="tn-hero">' +
      '<p class="tn-kicker">CHAPTER 19 · 기적의 10분</p>' +
      '<h4 class="tn-title">하루 <b>10분</b>이 아이의 공부 습관을 바꿉니다</h4>' +
      '<p class="tn-lead">40분 계획표는 3일을 못 갑니다. 10분은 매일 할 수 있습니다. ' +
      '대신 <b>같은 10분</b>이 아니라 ' + esc(josa(kid, '에게/에게')) + ' 맞는 10분이어야 합니다. ' +
      '이 장은 ' + esc(josa(kid, '이/가')) + ' 타고난 기질에 맞춰 <b>등교 전 10분</b>과 <b>취침 전 10분</b>을 짜 줍니다.</p>' +
      '<div class="tn-why">' +
      '<div class="tn-why-c"><span class="n">01</span><b>시작이 하루를 정합니다</b><em>아침 첫 10분에 뇌가 “오늘은 이렇게 시작하는구나”를 정합니다. 대충 시작하면 하루가 대충 흘러갑니다.</em></div>' +
      '<div class="tn-why-c"><span class="n">02</span><b>짧아야 매일 합니다</b><em>부모가 옆에 서서 시키는 40분보다, 아이가 스스로 여는 10분이 30일을 갑니다.</em></div>' +
      '<div class="tn-why-c"><span class="n">03</span><b>기질에 맞아야 합니다</b><em>같은 10분도 어떤 아이는 풀어 보기, 어떤 아이는 말로 설명하기, 어떤 아이는 정리하기가 됩니다.</em></div>' +
      '</div></div>';

    /* 컨트롤 */
    const ctrl = '<div class="card tn-ctrl-card"><h4 class="card-h"><span class="ico">⏰</span>우리 집 시각으로 맞춰 보기</h4>' +
      '<p class="small">등교·취침 시각을 고르면 아래 시간표가 <b>바로</b> 다시 계산됩니다.</p>' +
      '<div class="tn-ctrl">' +
      '<div class="tn-ctrl-block"><span class="tn-ctrl-k">등교 시각</span><div class="tn-seg" role="group" aria-label="등교 시각">' +
      SCHOOL.map(function (m, i) { return '<button type="button" data-tn-school="' + m + '"' + (i === 1 ? ' class="is-on"' : '') + '>' + SCHOOL_LABEL[m] + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="tn-ctrl-block"><span class="tn-ctrl-k">취침 시각</span><div class="tn-seg" role="group" aria-label="취침 시각">' +
      BED.map(function (m, i) { return '<button type="button" data-tn-bed="' + m + '"' + (i === 1 ? ' class="is-on"' : '') + '>' + BED_LABEL[m] + '</button>'; }).join('') +
      '</div></div>' +
      '</div>' +
      '<div id="tnTimeline">' + timelineHTML(480, 1320, st) + '</div>' +
      '</div>';

    /* 아침·저녁 10분 */
    const morning = '<div class="tn-block am">' +
      '<div class="tn-block-h"><span class="tn-block-n">등교 전 10분</span><h4>눈을 뜨고 <b>몸 → 머리 → 마음</b> 순서로</h4>' +
      '<p class="tn-block-sub">' + esc(kid) + '의 일간은 <b>' + dayEl.key + '(' + dayEl.hanja + ')</b>, 두뇌는 <b>' + brain.t + '</b>입니다. 그래서 이 순서가 맞습니다.</p></div>' +
      '<ol class="tn-steps">' +
      '<li><span class="tn-min">0~2분</span><div><b>몸 깨우기 — ' + wake.t + '</b><p>' + wake.d + '</p></div></li>' +
      '<li><span class="tn-min">2~8분</span><div><b>머리 깨우기 — ' + brain.t + ' 6분 블록</b><p>' +
      '오늘 아침 6분은 <b>' + gukTxt.focus + '</b>. ' +
      '부모가 옆에서 방법을 하나씩 알려 주지 말고, 이 한마디만 먼저 해 주세요 — “' + brain.switch + '”</p></div></li>' +
      '<li><span class="tn-min">8~10분</span><div><b>마음 열기 — 오늘의 한 문장</b><p>' +
      '“오늘 내가 해 볼 한 가지는 ___이야.”를 아이 입으로 말하게 합니다. 부모는 받아 적어 냉장고에 붙여 주세요. ' +
      '말한 것은 지키려는 힘이 생기고, 대신 말해 준 것은 남의 일이 됩니다.</p></div></li>' +
      '</ol></div>';

    const evening = '<div class="tn-block pm">' +
      '<div class="tn-block-h"><span class="tn-block-n">취침 전 10분</span><h4>오늘 → 내일 → 칭찬, 세 문장으로 닫기</h4>' +
      '<p class="tn-block-sub">잠들기 전 10분은 오늘을 정리하고 내일의 불안을 낮추는 시간입니다. ' +
      (st.level === '신약' || st.level === '극신약' ? '특히 이 아이는 잠자리에서 걱정이 커지기 쉬워, 내일을 미리 꺼내 두는 것이 약이 됩니다.' : '내일 할 일을 미리 꺼내 두면 아침의 저항이 줄어듭니다.') + '</p></div>' +
      '<ol class="tn-steps">' +
      '<li><span class="tn-min">0~3분</span><div><b>오늘 1문장 — 오늘 배운 것 하나</b><p>' +
      '“오늘 수업에서 제일 기억나는 거 하나만 말해 줄래?” 아이가 말하면 부모는 고치지 말고 그대로 받아 적습니다. ' +
      '설명하게 하는 것이 이 아이에게는 최고의 복습입니다.</p></div></li>' +
      '<li><span class="tn-min">3~8분</span><div><b>내일 1문제 — 내일 첫 10분을 미리 펼치기</b><p>' +
      '내일 아침에 풀 문제 하나를 책상에 펼쳐 둡니다. ' + gukTxt.mathShort + ' 정도면 충분합니다. ' +
      '“내일 아침엔 이거 하나만 하면 돼.” 이 한마디가 아침의 마찰을 없앱니다.</p></div></li>' +
      '<li><span class="tn-min">8~10분</span><div><b>칭찬 1문장 — ' + night.t + '</b><p>' + night.d + ' ' +
      '칭찬은 결과가 아니라 행동을 콕 집어 말합니다 — “네가 가방을 먼저 챙겼구나. 그래서 아침이 편했어.”</p></div></li>' +
      '</ol></div>';

    /* 타이머 */
    const timer = '<div class="card tn-timer-card"><div class="tn-timer-flex">' +
      '<div class="tn-timer">' +
      '<svg class="tn-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52"></circle>' +
      '<circle class="fg" id="tnRing" cx="60" cy="60" r="52" stroke-dasharray="326.7" stroke-dashoffset="0"></circle></svg>' +
      '<div class="tn-timer-c"><span id="tnClock">10:00</span><em>10 MIN</em></div></div>' +
      '<div class="tn-timer-side"><h4 class="card-h"><span class="ico">⏱️</span>지금 바로 10분 — 타이머</h4>' +
      '<p class="tn-timer-lead">시작을 누르면 10분이 줄어듭니다. 아이가 끝까지 앉아 있지 않아도 괜찮습니다. ' +
      '타이머가 울리면 <b>그 자리에서 멈추는 것</b>이 규칙입니다 — 끝을 아는 아이가 다시 앉습니다.</p>' +
      '<div class="tn-timer-btns"><button type="button" id="tnStart" class="tn-btn">시작</button>' +
      '<button type="button" id="tnReset" class="tn-btn ghost">되돌리기</button></div></div></div></div>';

    /* 기질별 국영수 */
    const subjRow = function (k, way, why, sipWay) {
      return '<tr><th>' + k + '</th><td><b>' + sipWay + '</b><span class="tn-subj-base">' + way + '</span></td><td>' + why + '</td></tr>';
    };
    const s0 = subject[0] || { k: '국어', way: '', why: '' };
    const s1 = subject[1] || { k: '영어', way: '', why: '' };
    const s2 = subject[2] || { k: '수학', way: '', why: '' };
    const table = '<div class="card"><h4 class="card-h"><span class="ico">📚</span>기질별 10분 — 국어·영어·수학</h4>' +
      '<p class="small">' + esc(stage.name) + ' 기준입니다. 왼쪽이 ' + esc(josa(kid, '에게/에게')) + ' 맞는 10분, 오른쪽은 왜 그런지입니다.</p>' +
      '<div class="tn-table-wrap"><table class="table tn-subj"><thead><tr><th>과목</th><th>' + esc(kid) + '의 10분</th><th>왜 이렇게 하나</th></tr></thead><tbody>' +
      subjRow('국어', s0.way || '', s0.why || '', gukTxt.guk) +
      subjRow('영어', s1.way || '', s1.why || '', gukTxt.eng) +
      subjRow('수학', s2.way || '', s2.why || '', gukTxt.math) +
      '</tbody></table></div>' +
      '<p class="small" style="margin-top:8px">두뇌 리듬은 <b>' + brain.rhythm + '</b>입니다. 10분 루틴은 이 리듬을 하루 두 번, 짧게 가져가는 방식입니다.</p></div>';

    /* 골든타임 */
    const gold = '<div class="callout gold"><span class="co-h">' + esc(josa(kid, '에게/에게')) + ' 맞는 골든타임 — ' + yongEl.key + '(' + yongEl.hanja + ') ' + yongTime.label + '</span>' +
      '<p>' + yongTime.hint + ' 10분 루틴은 이 시간과 겹칠 때 가장 잘 붙습니다. ' +
      (st.yong === 0 ? '아침 등교 전 루틴이 곧 골든타임이라 좋습니다. 대신 저녁 루틴은 10분을 넘기지 마세요.'
        : st.yong === 4 ? '이 아이의 골든타임은 저녁입니다. 아침 10분은 가볍게, 저녁 10분에 오늘의 핵심을 두세요.'
          : '아침 10분은 몸을 깨우는 데 쓰고, 골든타임에는 가장 어려운 한 문제를 두세요.') + '</p>' +
      '<p class="small">' + levelNote + '</p></div>';

    /* 30일 */
    const stamp = '<div class="card"><h4 class="card-h"><span class="ico">🗓️</span>30일 스탬프 — 하루 두 칸</h4>' +
      '<p class="small">아침·저녁 한 칸씩. 60칸을 다 채우는 것이 목표가 아니라, <b>3일 끊기지 않는 것</b>이 목표입니다. 화면에서 눌러도 되고, 인쇄해서 붙여도 됩니다.</p>' +
      stampHTML() + '</div>';

    /* 무너졌을 때 */
    const repair = '<div class="tn-repair">' +
      '<div class="card"><h4 class="card-h"><span class="ico">🩹</span>3일 놓쳤을 때 — 다시 시작하는 법</h4>' +
      '<ol class="tn-num"><li><b>사과 대신 재개</b> — “우리 다시 해 볼까?”만 말합니다. 못한 날을 세면 아이는 루틴을 벌로 기억합니다.</li>' +
      '<li><b>10분을 3분으로</b> — 물 한 잔과 “오늘 한 문장”만. 3분으로도 끊긴 것은 이어집니다.</li>' +
      '<li><b>시각을 바꿔 보기</b> — 아침이 안 되면 저녁으로, 저녁이 안 되면 아침으로. 같은 10분이라도 붙는 자리가 다릅니다.</li></ol></div>' +
      '<div class="card"><h4 class="card-h"><span class="ico">🤝</span>부모가 지킬 3가지</h4>' +
      '<ol class="tn-num"><li><b>10분을 늘리지 않기</b> — 잘한다고 20분으로 늘리면 그날로 끝납니다. 늘리고 싶으면 아이가 먼저 말하게 하세요.</li>' +
      '<li><b>결과를 묻지 않기</b> — “몇 개 맞았어?” 대신 “오늘 뭐 했어?”. 이 아이는 채점보다 궁금함에 움직입니다.</li>' +
      '<li><b>부모도 옆에서 10분</b> — 아이가 하는 동안 부모는 휴대폰을 내려놓습니다. 그 10분이 루틴의 절반입니다.</li></ol></div>' +
      '</div>';

    /* 인쇄 카드 */
    const printCard = '<div class="tn-printcard">' +
      '<div class="tn-pc-h"><span class="tn-pc-seal">10</span><div><b>기적의 10분 카드</b><em>' + esc(kid) + ' · ' + esc(badgeName) + ' 맞춤</em></div></div>' +
      '<div class="tn-pc-body">' +
      '<div class="tn-pc-col"><span class="tn-pc-k">등교 전</span>' +
      '<p><b>' + wake.t + '</b></p><p>' + gukTxt.guk.split(' — ')[0] + '</p><p>오늘의 한 문장 말하기</p></div>' +
      '<div class="tn-pc-col"><span class="tn-pc-k">취침 전</span>' +
      '<p><b>' + night.t + '</b></p><p>오늘 배운 것 1문장</p><p>내일 첫 문제 펼쳐 두기</p></div>' +
      '</div>' +
      '<p class="tn-pc-foot">10분이 지나면 멈춥니다 · 냉장고에 붙여 두세요</p></div>';

    const foot = '<p class="tn-foot">※ 이 루틴은 ' + esc(josa(kid, '의/의')) + ' 사주 기질과 학년 단계를 참고해 짠 제안입니다. ' +
      '집안 형편과 아이 컨디션에 따라 3분으로 줄여도 충분합니다. 아이가 그 10분을 싫어하지 않는지가 가장 좋은 기준입니다.</p>';

    if (window.__k2tokens) {
      window.__k2tokens.push(kid, brain.t, badgeName);
    }

    const head = '<div class="ch-head"><span class="ch-num">19</span>' +
      '<div><h3 class="ch-title">기적의 10분 — 등교 전·취침 전 맞춤 루틴</h3>' +
      '<p class="ch-sub">10분 × 2회 × 30일 — 아이의 기질에 맞춰야 3일을 넘깁니다</p></div></div>';

    const body = intro + ctrl + '<div class="tn-two">' + morning + evening + '</div>' +
      timer + table + gold + '<div class="tn-two">' + stamp + repair + '</div>' + printCard + foot;

    return '<section class="chapter" id="ch19">' + head + '<div class="ch-body">' + body + '</div></section>';
  }

  /* ------------------------------ 마운트 ------------------------------ */

  function mount(root) {
    if (!root) return;
    const X = window.__KIDS2_X;
    if (!X) return;
    const st = stateOf(X);
    st.stageLabel = (X.stageInfo && X.stageInfo.name) || '초등 저학년';
    let school = 480, bed = 1320;

    const tl = root.querySelector('#tnTimeline');
    root.querySelectorAll('[data-tn-school]').forEach(function (b) {
      b.addEventListener('click', function () {
        school = +b.dataset.tnSchool;
        root.querySelectorAll('[data-tn-school]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        if (tl) tl.innerHTML = timelineHTML(school, bed, st);
      });
    });
    root.querySelectorAll('[data-tn-bed]').forEach(function (b) {
      b.addEventListener('click', function () {
        bed = +b.dataset.tnBed;
        root.querySelectorAll('[data-tn-bed]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        if (tl) tl.innerHTML = timelineHTML(school, bed, st);
      });
    });

    /* 스탬프 */
    function refreshCount() {
      const n = root.querySelectorAll('.tn-dot.is-on').length;
      const c = root.querySelector('#tnCount');
      if (c) c.textContent = n + ' / 60';
    }
    root.querySelectorAll('[data-tn-dot]').forEach(function (d) {
      d.addEventListener('click', function () {
        d.classList.toggle('is-on');
        refreshCount();
      });
    });

    /* 타이머 */
    const TEN = 600;
    let left = TEN, tick = null;
    const face = root.querySelector('#tnClock');
    const ring = root.querySelector('#tnRing');
    const startBtn = root.querySelector('#tnStart');
    function paint() {
      if (face) face.textContent = Math.floor(left / 60) + ':' + pad2(left % 60);
      if (ring) ring.setAttribute('stroke-dashoffset', String(326.7 * (1 - left / TEN)));
    }
    function stop() {
      if (tick) { clearInterval(tick); tick = null; }
      if (startBtn) startBtn.textContent = '시작';
    }
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        if (tick) { stop(); return; }
        startBtn.textContent = '멈춤';
        tick = setInterval(function () {
          left -= 1;
          if (left <= 0) { left = 0; paint(); stop(); if (startBtn) startBtn.textContent = '다시'; return; }
          paint();
        }, 1000);
      });
    }
    const resetBtn = root.querySelector('#tnReset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stop(); left = TEN; paint();
      });
    }
    paint();
  }

  window.KIDS2_TENMIN = { chapter: chapter, mount: mount, timelineHTML: timelineHTML, stateOf: stateOf };
})();
