/* ==========================================================================
   정운 아이 진로·학습·적성 리포트 — kids/app.js
   ========================================================================== */
(function () {
  'use strict';
  const JW = window.JW;
  const OH = JW.OH;
  const E = window.SajuEngine;

  /* ------------------------------ 콘텐츠 사전 ------------------------------ */

  const DAY_KID = {
    0: { t: '먼저 나서서 시작하는 아이', body: '새로운 것을 먼저 해보려는 힘이 큽니다. 친구들 사이에서 자연스럽게 앞에 서고, “내가 해볼게”라는 말을 자주 합니다.', strong: '추진력, 리더십, 목표를 향해 곧게 가는 힘', caution: '자기 방식이 옳다고 믿는 힘이 강해, 다른 의견을 들을 때 머뭇거릴 수 있습니다.' },
    1: { t: '관계 속에서 자라는 아이', body: '사람과의 연결에서 에너지를 얻습니다. 분위기를 잘 읽고, 친구의 기분 변화를 먼저 알아채는 섬세함이 있어요.', strong: '공감력, 적응력, 사람을 잇는 힘', caution: '싫다는 말을 삼키다가 속으로 오래 앓습니다. 거절하는 연습이 필요합니다.' },
    2: { t: '무대 위에서 빛나는 아이', body: '에너지가 밖으로 크게 뻗습니다. 발표하고 보여 주는 자리에서 살아나고, 감정 표현이 시원합니다.', strong: '표현력, 열정, 사람을 웃게 하는 힘', caution: '관심이 여러 곳으로 흩어져 시작만 하고 끝내지 못할 수 있습니다.' },
    3: { t: '한 가지에 깊이 빠지는 아이', body: '겉은 차분한데 관심이 꽂히면 깊이 파고듭니다. 좋아하는 것에 대한 집중력이 놀라울 정도예요.', strong: '집중력, 직관, 섬세한 관찰', caution: '속마음을 잘 꺼내지 않아 힘든 것을 늦게 발견합니다.' },
    4: { t: '든든한 중심을 가진 아이', body: '쉽게 흔들리지 않는 안정감이 있습니다. 맡은 일을 끝까지 해내고, 친구들이 기대는 자리에 서요.', strong: '책임감, 인내, 신뢰를 쌓는 힘', caution: '변화가 필요한 순간에 몸이 무거워지고 새 시도를 미룹니다.' },
    5: { t: '챙기고 키우는 아이', body: '사람을 돌보고 살림을 꾸리는 데 재능이 있습니다. 현실을 잘 챙기고 실제로 도움이 되는 일을 좋아해요.', strong: '배려, 실용적 사고, 꾸준함', caution: '자기 주장을 크게 하지 않아 자기 몫을 놓칠 수 있습니다.' },
    6: { t: '결단이 빠른 아이', body: '옳고 그름이 분명하고 행동이 빠릅니다. 불필요한 것을 쳐내고 본질만 남기는 힘이 있어요.', strong: '판단력, 실행력, 의리', caution: '융통성이 부족해 친구와 부딪히면 관계 회복이 늦습니다.' },
    7: { t: '섬세하고 기준이 높은 아이', body: '작은 차이를 알아채고 완성도를 높입니다. 예민한 감각과 분석력이 또래보다 앞서는 편이에요.', strong: '분석력, 미적 감각, 정확성', caution: '완벽하지 않으면 시작을 미루고, 지적을 오래 기억합니다.' },
    8: { t: '생각이 넓은 아이', body: '시야가 넓고 새로운 정보를 좋아합니다. 여러 분야를 넘나들며 자기만의 세계를 만들어요.', strong: '지혜, 유연함, 큰 그림을 보는 힘', caution: '생각이 많아 결정을 미루고, 마무리가 느려질 수 있습니다.' },
    9: { t: '조용히 깊이 보는 아이', body: '감수성이 풍부하고 분위기를 읽습니다. 말하지 않아도 마음을 알아채는 조용한 관찰자예요.', strong: '직관, 공감, 섬세한 상상력', caution: '감정을 많이 흡수해 위축되거나 쉽게 지칩니다.' },
  };

  const BRAIN = {
    비견: { t: '스스로 해보는 실험형', best: '혼자 풀어 보고 자기 방식으로 정리할 때 가장 잘 흡수합니다.', weak: '옆에서 간섭하면 의욕이 뚝 떨어집니다.', tip: '“엄마 방식대로 해”보다 “네 방법으로 해보고 보여 줘”가 통합니다.' },
    겁재: { t: '경쟁 자극형', best: '친구와 시간을 재거나 문제 수를 겨루면 집중이 살아납니다.', weak: '지는 것을 견디지 못해 게임처럼 흥분하면 학습이 흐트러집니다.', tip: '경쟁은 ‘기록 갱신’으로 바꿔 주세요. 상대가 아니라 어제의 나와 겨루게 하세요.' },
    식신: { t: '체험·오감형', best: '만들고, 먹이고, 몸으로 움직이며 배울 때 오래 남습니다.', weak: '설명만 길게 들으면 금세 지루해합니다.', tip: '개념을 실험·요리·만들기로 한 번 꼭 연결해 주세요.' },
    상관: { t: '발상·표현형', best: '배운 것을 남에게 설명하거나 발표할 때 완전히 자기 것이 됩니다.', weak: '정해진 형식의 반복 문제에는 흥미를 잃습니다.', tip: '“오늘 배운 걸 나한테 5분만 가르쳐 줘”가 최고의 복습입니다.' },
    편재: { t: '현실 감각형', best: '실제 사례, 숫자, 돈, 시장 같은 현실 소재에 눈이 반짝입니다.', weak: '추상적인 이론만 이어지면 왜 배우는지부터 따집니다.', tip: '수학은 용돈·할인·시장 가격으로, 사회는 실제 뉴스로 연결해 주세요.' },
    정재: { t: '꾸준·반복형', best: '정해진 순서와 체크리스트로 매일 조금씩 할 때 가장 안정적입니다.', weak: '일정이 깨지면 하루를 통째로 포기합니다.', tip: '완벽한 계획보다 ‘최소 루틴’을 정해 주세요. 하루 15분도 성공입니다.' },
    편관: { t: '목표·압박형', best: '마감과 목표가 분명할 때 놀라운 집중력을 냅니다.', weak: '압박이 지나치면 긴장성 두통·복통으로 나타납니다.', tip: '마감은 주되 결과보다 과정을 먼저 칭찬해 주세요. 압박과 기대는 다릅니다.' },
    정관: { t: '체계·규칙형', best: '계획표, 순서, 규칙이 있으면 스스로 움직입니다.', weak: '규칙이 갑자기 바뀌면 불안해하고 저항합니다.', tip: '변경은 미리 예고해 주세요. “내일은 이렇게 바뀐다”가 안정감을 줍니다.' },
    편인: { t: '직관·독학형', best: '관심사 하나를 깊이 파고들 때 남다른 몰입을 보입니다.', weak: '학교 진도와 자기 관심사의 간격이 벌어지면 수업을 놓습니다.', tip: '관심사를 진도와 연결하는 다리를 놓아 주세요. 예: 게임→확률, 별→물리.' },
    정인: { t: '정독·이해형', best: '책과 개념을 차분히 정리하며 이해할 때 탄탄합니다.', weak: '이해가 안 되면 넘어가지 못하고 한 곳에서 멈춥니다.', tip: '모르는 부분은 표시만 하고 넘어가게 하세요. 나중에 돌아오는 힘을 길러 줍니다.' },
  };

  const TRACKS = [
    {
      key: 'humanities', name: '인문·사회', ico: '📖', color: '#6f9bd1',
      desc: '언어와 사람, 사회의 흐름을 읽는 힘',
      jobs: '국문·사학·철학·심리·사회·미디어·정치외교·행정',
      calc: function (d) { return 32 + d.g.inseong * 7 + d.oh[4] * 3 + d.oh[0] * 3 + d.sip[3] * 2; },
      why: function (d) { return '인성(印星) ' + d.g.inseong + '자리로 이해하고 정리하는 힘이 좋고, ' + (d.oh[4] >= 2 ? '수(水)의 사고력이 글과 언어로 잘 흐릅니다.' : '생각을 오래 붙드는 힘이 글쓰기로 이어집니다.'); },
    },
    {
      key: 'science', name: '이과·자연과학', ico: '🔬', color: '#7fb69a',
      desc: '원리와 논리로 세상을 뜯어보는 힘',
      jobs: '수학·물리·화학·생명·통계·데이터사이언스·연구',
      calc: function (d) { return 30 + d.oh[3] * 5 + d.oh[4] * 4 + d.sip[8] * 5 + d.sip[7] * 2; },
      why: function (d) { return '편인(偏印) ' + d.sip[8] + '자리의 탐구심과 ' + (d.oh[3] >= 2 ? '금(金)의 분석력' : '수(水)의 논리') + '이 맞물려, “왜 그런가”를 끝까지 파고듭니다.'; },
    },
    {
      key: 'art', name: '예체능·창작', ico: '🎨', color: '#d98c72',
      desc: '감각과 표현으로 사람을 움직이는 힘',
      jobs: '미술·디자인·음악·영상·연기·무용·체육·콘텐츠',
      calc: function (d) { return 30 + d.sip[2] * 6 + d.sip[3] * 6 + d.oh[1] * 5; },
      why: function (d) { return '식상(食傷) ' + d.g.siksang + '자리로 표현 욕구가 강하고, ' + (d.oh[1] >= 2 ? '화(火)의 열정이 무대에서 살아납니다.' : '섬세한 감각이 작품으로 나옵니다.'); },
    },
    {
      key: 'engineering', name: '공학·기술', ico: '⚙️', color: '#b9c4d2',
      desc: '구조를 이해하고 만들어 내는 힘',
      jobs: '기계·전자·컴퓨터·건축·로봇·항공·에너지',
      calc: function (d) { return 30 + d.oh[3] * 6 + d.oh[2] * 4 + d.sip[6] * 3 + d.sip[0] * 2; },
      why: function (d) { return '금(金) ' + d.oh[3] + '개와 토(土) ' + d.oh[2] + '개의 구조적 사고가 강점입니다. 만들고 고치는 일에서 성취를 느낍니다.'; },
    },
    {
      key: 'health', name: '보건·의료', ico: '🩺', color: '#8fc0d8',
      desc: '생명과 몸을 돌보는 힘',
      jobs: '의·치·약·간호·물리치료·임상심리·보건',
      calc: function (d) { return 30 + d.oh[4] * 5 + d.oh[3] * 4 + d.sip[9] * 5; },
      why: function (d) { return '정인(正印) ' + d.sip[9] + '자리의 돌봄 성향과 ' + (d.oh[4] >= 2 ? '수(水)의 생명 감각' : '금(金)의 정밀함') + '이 사람을 살피는 일에 맞습니다.'; },
    },
    {
      key: 'law', name: '법·행정·교육', ico: '⚖️', color: '#c9a24a',
      desc: '규칙과 신뢰로 사회를 세우는 힘',
      jobs: '법학·행정·공무원·교사·교수·감사·정책',
      calc: function (d) { return 30 + d.sip[7] * 6 + d.sip[9] * 5 + d.oh[2] * 3; },
      why: function (d) { return '정관(正官) ' + d.sip[7] + '자리로 책임과 규칙을 중시합니다. 맡은 자리를 지키는 신뢰가 가장 큰 무기예요.'; },
    },
    {
      key: 'business', name: '경영·사업', ico: '📈', color: '#d4af37',
      desc: '사람과 돈의 흐름을 읽는 힘',
      jobs: '경영·마케팅·영업·창업·유통·금융·부동산',
      calc: function (d) { return 30 + d.sip[4] * 6 + d.sip[5] * 5 + d.sip[1] * 2; },
      why: function (d) { return '재성(財星) ' + d.g.jaeseong + '자리로 현실 감각이 좋고, ' + (d.sip[4] >= 2 ? '편재(偏財)의 승부수' : '정재(正財)의 꾸준함') + '이 돈을 다루는 일에 맞습니다.'; },
    },
    {
      key: 'sports', name: '스포츠·신체활동', ico: '🏃', color: '#5fa97c',
      desc: '몸으로 배우고 이끄는 힘',
      jobs: '체육·스포츠과학·재활·코칭·레저·안전',
      calc: function (d) { return 28 + d.oh[0] * 4 + d.oh[1] * 3 + d.sip[1] * 4 + d.sip[6] * 3; },
      why: function (d) { return '비겁(比劫) ' + d.g.bigyeop + '자리의 몸을 쓰는 힘과 ' + (d.oh[1] >= 2 ? '화(火)의 폭발력' : '목(木)의 성장 에너지') + '이 운동에서 빛납니다.'; },
    },
  ];

  const ENV = {
    0: { dir: '동쪽', desk: '책상은 동쪽 벽에 붙이고, 아이가 앉았을 때 등 뒤가 벽이 되게 하세요.', color: '연두·청록', item: '작은 화분, 나무 소재 소품', sound: '창문을 열어 바람과 새소리가 들어오는 환경' },
    1: { dir: '남쪽', desk: '책상은 남쪽 창가, 자연광이 왼쪽에서 들어오게 두세요.', color: '아이보리·살구·주황', item: '밝은 스탠드, 따뜻한 조명', sound: '너무 조용한 방보다 생활 소리가 있는 편이 집중에 낫습니다.' },
    2: { dir: '중앙', desk: '책상은 방의 중심이나 남서쪽, 주변을 비우고 정리정돈을 잘 해 두세요.', color: '노랑·베이지·황토', item: '도자기 화분, 돌 소품, 정리함', sound: '너무 조용한 방보다 낮은 생활 소리가 오히려 안정적입니다.' },
    3: { dir: '서쪽', desk: '책상은 서쪽 벽, 서랍과 책장을 함께 두어 정리 습관을 도우세요.', color: '흰색·은색·회색', item: '금속 시계, 화이트보드, 정리 트레이', sound: '소음을 차단하는 이어폰이나 백색소음' },
    4: { dir: '북쪽', desk: '책상은 북쪽 벽, 물병과 조용한 조명을 곁에 두세요.', color: '파랑·남색·검정', item: '유리컵, 작은 어항, 물소리', sound: '잔잔한 물소리·음악, 늦은 밤보다 이른 아침' },
  };

  const TALK = {
    0: { good: ['“네가 먼저 해보고 알려 줄래?”', '“틀려도 괜찮아, 다시 해보자.”', '“네가 정한 순서대로 해도 좋아.”'], avoid: ['“그건 네 방식이 아니야.”', '“엄마 말 들었으면 좋겠어.”', '“왜 그렇게까지 고집해?”'] },
    1: { good: ['“오늘 어떤 기분이었어?”', '“싫으면 싫다고 말해도 괜찮아.”', '“친구가 어떻게 느꼈을까?”'], avoid: ['“네가 왜 그걸 참아?”', '“그냥 맞춰 줘.”', '“예민하게 굴지 마.”'] },
    2: { good: ['“오늘 재미있었던 걸 하나만 말해 줘.”', '“네가 설명하면 더 잘 이해돼.”', '“끝까지 해낸 것 하나만 세어 보자.”'], avoid: ['“조용히 좀 해.”', '“또 시작만 하고 끝냈네.”', '“너는 왜 이렇게 산만해?”'] },
    3: { good: ['“요즘 무엇에 제일 재미를 느껴?”', '“혼자 생각할 시간이 필요하면 말해.”', '“네가 알아챈 게 정말 정확해.”'], avoid: ['“왜 말을 안 해?”', '“그걸 그렇게 오래 생각해?”', '“친구들은 다 하는데.”'] },
    4: { good: ['“네가 해낼 거라고 믿어.”', '“이번엔 새로 해보면 어때?”', '“네가 있어서 든든해.”'], avoid: ['“너는 왜 이렇게 느려?”', '“그거 익숙한 것만 하지 마.”', '“빨리 결정해.”'] },
    5: { good: ['“네 생각은 어때?”', '“네가 챙겨 줘서 고마워.”', '“오늘 네 몫은 네가 정해.”'], avoid: ['“네가 왜 그걸 하고 있어?”', '“양보만 하지 마.”', '“너는 주장이 없어.”'] },
    6: { good: ['“네 판단이 맞았어.”', '“친구 입장도 한번 들어볼까?”', '“고맙다고 말해 줄래?”'], avoid: ['“네가 무조건 맞아?”', '“그걸 왜 그렇게 딱 자르니?”', '“너는 너무 세.”'] },
    7: { good: ['“충분히 잘했어.”', '“어디가 마음에 안 들었는지 말해 줄래?”', '“네 눈썰미가 정말 좋아.”'], avoid: ['“그 정도면 됐어.”', '“왜 그렇게 예민해?”', '“네 기준이 너무 높아.”'] },
    8: { good: ['“어떤 선택지가 있는지 같이 볼까?”', '“네가 생각한 큰 그림을 말해 줘.”', '“오늘 하나만 골라서 끝내 보자.”'], avoid: ['“생각만 하지 말고 해.”', '“너는 왜 이렇게 미루니?”', '“그건 나중에 생각해.”'] },
    9: { good: ['“네가 느낀 게 맞아.”', '“조용히 있고 싶으면 그렇게 해도 돼.”', '“네 상상력이 참 좋다.”'], avoid: ['“왜 이렇게 소심해?”', '“그걸 그렇게 받아들여?”', '“좀 더 씩씩하게 해 봐.”'] },
  };

  const SCHOOL = {
    child: {
      title: '🧸 유아 · 초등 — 습관이 재능을 이깁니다',
      lead: '이 시기의 목표는 성적이 아니라 <b>“공부는 내가 잘할 수 있는 것”</b>이라는 감각입니다. 하루 20분의 성공 경험이 평생의 학습 태도를 만듭니다.',
      acts: [
        ['하루 20분 ‘성공 루틴’', '아이가 가장 잘하는 과목 하나를 매일 20분. 끝나면 반드시 “오늘도 해냈다”를 말해 주세요. 루틴은 시간이 아니라 장소로 기억됩니다 — 같은 책상, 같은 순서.'],
        ['틀린 문제보다 ‘고친 문제’를 세기', '“몇 개 틀렸어?” 대신 “몇 개 고쳤어?”를 물으세요. 실패를 세는 습관은 회피를, 수정을 세는 습관은 도전을 만듭니다.'],
        ['놀이로 개념 한 번 더', '이 사주는 ' + '직접 해보는 경험' + '에서 오래 기억합니다. 수학은 요리·시장놀이로, 과학은 물놀이·자연 관찰로 한 번 연결해 주세요.'],
        ['잠들기 10분, 오늘의 이야기', '자기 전 아이가 오늘 배운 것을 하나 말하게 하세요. 설명하는 순간 기억이 고정됩니다. 부모는 질문만 하고 정답을 말하지 않습니다.'],
        ['비교 대신 ‘성장 기록’', '친구와 비교하면 이 기질은 쉽게 위축됩니다. 키와 마찬가지로 지난달의 나와 비교해 주세요.'],
      ],
    },
    teen: {
      title: '📚 중 · 고등 — 자기주도가 성적을 바꿉니다',
      lead: '이 시기는 <b>“내가 왜 공부하는가”</b>에 대한 답이 있어야 오래 갑니다. 통제보다 구조를, 잔소리보다 루틴을 주세요.',
      acts: [
        ['목표를 대학이 아니라 직무로', '“어느 대학”보다 “무엇을 하는 사람이 되고 싶은지”를 먼저 이야기하세요. 이 사주의 적성 상위권은 ' + '위의 TOP 4' + '와 연결될 때 동기가 오래갑니다.'],
        ['주간 계획은 아이가 직접', '부모는 계획을 대신 짜지 말고 검토만 하세요. 본인이 짠 계획만 지켜집니다. 주 1회 15분 회고면 충분합니다.'],
        ['오답은 ‘이유’로 분류', '틀린 문제를 개념·계산·독해·시간으로 나눠 표시하게 하세요. 같은 점수를 받아도 무엇을 고칠지가 보입니다.'],
        ['시험 전 루틴을 정해 두기', '시험 3일 전 무엇을 하는지 미리 정해 두면 당일 불안이 줄어듭니다. 새로운 교재는 시험 전에 시작하지 않습니다.'],
        ['하루 30분 ‘내 공부’', '취미·독서·프로젝트 등 성적과 무관한 공부를 허락하세요. 이 사주는 그것이 숨통이 되어 오히려 성적을 지탱합니다.'],
      ],
    },
    youth: {
      title: '🎓 대학생 · 청년 — 선택의 기준을 세웁니다',
      lead: '이제 필요한 것은 정답이 아니라 <b>“내가 오래 할 수 있는 것”</b>을 확인하는 경험입니다. 작은 시도를 여러 번, 빠르게.',
      acts: [
        ['전공보다 ‘직무’로 검증하기', '관심 분야의 실제 업무를 인턴·아르바이트·프로젝트로 4주라도 겪어 보세요. 적성은 머리로 고르는 것이 아니라 몸으로 확인하는 것입니다.'],
        ['포트폴리오 1개 만들기', '전공·직무와 무관해도 좋습니다. 결과물 하나가 면접에서 스무 줄의 자기소개보다 강합니다.'],
        ['돈과 시간을 분리해 관리', '이 사주는 ' + '현실 감각' + '이 강점입니다. 생활비·저축·투자 비율을 정해 두면 선택의 자유가 커집니다.'],
        ['관계는 넓이보다 깊이', '인맥을 늘리는 것보다 같은 방향의 사람 3명과 깊게 연결되세요. 그 셋이 기회를 데려옵니다.'],
        ['1년 뒤를 한 장으로', '지금부터 1년 뒤 어떤 경험 3개를 남길지 적어 보세요. 계획이 아니라 기록이 이 아이를 앞으로 데려갑니다.'],
      ],
    },
  };

  /* ------------------------------ 유틸 ------------------------------ */

  function hasBatchim(s) {
    if (!s) return false;
    const c = s.charCodeAt(s.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return false;
    return (c - 0xac00) % 28 !== 0;
  }
  function josa(word, pair) {
    const [withB, withoutB] = pair.split('/');
    return word + (hasBatchim(word) ? withB : withoutB);
  }

  function trackScore(t, d) { return JW.clamp(Math.round(t.calc(d)), 28, 97); }

  /* ------------------------------ 리포트 ------------------------------ */

  function build(chart, v) {
    const d = JW.derive(chart);
    const kid = d.name ? (hasBatchim(d.name) ? d.name + '이' : d.name) : '아이';
    const dayInfo = DAY_KID[d.dayStem];
    const dom = d.topSip[0].i, dom2 = d.topSip[1].i;
    const brain = BRAIN[d.sipNames[dom]];
    const brain2 = BRAIN[d.sipNames[dom2]];
    const env = ENV[d.yong];
    const school = SCHOOL[v.opt] || SCHOOL.child;
    const hourPillar = chart.pillars[0];
    const talentPillar = hourPillar && !hourPillar.unknown ? hourPillar : chart.pillars[2];
    const talentSip = chart.sipNames[talentPillar.branch.sip];

    const scores = TRACKS.map(function (t) { return { t: t, s: trackScore(t, d) }; });
    const rawMax = Math.max.apply(null, scores.map(function (x) { return x.s; }));
    const rawMin = Math.min.apply(null, scores.map(function (x) { return x.s; }));
    const span = Math.max(1, rawMax - rawMin);
    scores.forEach(function (x) { x.s = Math.round(56 + (x.s - rawMin) / span * 37); });
    scores.sort(function (a, b) { return b.s - a.s; });
    const top4 = scores.slice(0, 4);

    // 학습 지표
    const focus = JW.clamp(Math.round(38 + d.g.inseong * 6 + d.oh[2] * 3 + (d.level === '신강' ? 4 : 0)), 20, 96);
    const curiosity = JW.clamp(Math.round(40 + d.g.siksang * 5 + d.oh[0] * 4 + d.sip[8] * 2), 20, 96);
    const rule = JW.clamp(Math.round(38 + d.g.gwanseong * 6 + d.oh[3] * 3 + d.oh[2] * 2), 20, 96);
    const express = JW.clamp(Math.round(38 + d.g.siksang * 5 + d.oh[1] * 5 + (d.dayYang ? 4 : 0)), 20, 96);

    const oneLine = '<b>' + JW.esc(kid) + '</b>' + (hasBatchim(kid) ? '은' : '는') + ' ' + JW.esc(dayInfo.t) + '입니다. ' +
      '가장 잘 맞는 배움의 방식은 <b>' + JW.esc(brain.t) + '</b>이고, 적성의 첫 번째 문은 <b>' + top4[0].t.name + '</b>에서 열립니다.';

    /* ---- 01 기질 ---- */
    let ch1 = '<div class="grid2">' +
      JW.card('타고난 기질 — ' + dayInfo.t,
        '<p>' + JW.esc(dayInfo.body) + '</p>' +
        '<div class="stat-row">' + JW.stat('강점', dayInfo.strong.split(',')[0]) + JW.stat('기운의 세기', d.level) + '</div>' +
        '<p class="small" style="margin-top:8px">주의할 점: ' + JW.esc(dayInfo.caution) + '</p>', '🌱') +
      JW.card('오행(五行)으로 본 에너지 배분',
        JW.ohHTML(chart) +
        '<p class="small" style="margin-top:8px">' + (d.missing.length ? '부족한 ' + d.missing.map(function (i) { return OH[i].key; }).join('·') + '의 기운을 일상에서 채워 주면 집중과 안정이 좋아집니다.' : '다섯 기운이 모두 있어 균형이 좋습니다. 대신 무엇이든 조금씩 손대는 경향이 있어 마무리 습관이 중요합니다.') + '</p>', '🌿') +
      '</div>';

    ch1 += '<div class="grid2" style="margin-top:12px">' +
      JW.card('기운이 강한 아이인가, 섬세한 아이인가',
        '<p>' + (d.level === '신강' || d.level === '극신강' ?
          '일간(日干)의 힘이 강한 <b>신강(身强)</b> 구조입니다. 에너지가 넘치고 자기 주장이 분명한 대신, 시키는 일보다 스스로 정한 일에 폭발적으로 몰입합니다. <b>역할과 책임을 주는 것</b>이 최고의 동기부여입니다.' :
          d.level === '중화' ? '일간의 힘이 고른 <b>중화(中和)</b> 구조입니다. 상황에 따라 유연하게 적응하고, 여러 분야에서 무난히 성과를 냅니다. 다만 결정적인 순간에 밀어붙이는 힘을 길러 주면 좋습니다.' :
            '일간의 힘이 약한 <b>신약(身弱)</b> 구조입니다. 섬세하고 환경의 영향을 크게 받습니다. 칭찬과 안전감이 실력으로 직결되며, 혼자보다 <b>좋은 선생님·친구</b>를 만나는 것이 결정적입니다.') + '</p>' +
        '<p class="small">' + (d.g.bigyeop >= 3 ? '비겁(比劫)이 강해 또래와의 관계에서 에너지를 많이 씁니다. 친구 문제가 공부에 그대로 반영될 수 있어요.' : d.g.inseong >= 3 ? '인성(印星)이 강해 생각이 깊고 혼자 있는 시간을 좋아합니다. 설명보다 스스로 정리하는 시간을 주세요.' : d.g.siksang >= 3 ? '식상(食傷)이 강해 표현하고 움직이는 것을 좋아합니다. 가만히 앉아 듣는 수업은 길게 버티기 어려울 수 있어요.' : d.g.gwanseong >= 3 ? '관성(官星)이 강해 규칙과 책임을 잘 지킵니다. 다만 실수에 대한 두려움이 클 수 있어요.' : '재성(財星)이 강해 현실적이고 실용적입니다. 성과가 보이지 않으면 흥미를 잃기 쉬워요.') + '</p>', '⚖️') +
      JW.card('타고난 재능이 피어나는 자리',
        '<p><b>' + talentPillar.label + '(' + talentPillar.hanja + ')</b>에 <b>' + talentSip + '(' + chart.sipHanja[talentPillar.branch.sip] + ')</b>이 앉아 있습니다. ' + (hourPillar && !hourPillar.unknown ? '시주(時柱)는 아이의 재능과 말년을 보는 자리입니다.' : '출생 시각을 몰라 월주(月柱)로 대신 보았습니다.') + '</p>' +
        '<p>' + JW.esc(BRAIN[talentSip].best) + ' 이 자리에서 아이의 재능이 가장 자연스럽게 드러납니다.</p>' +
        '<p class="small">' + JW.esc(BRAIN[talentSip].tip) + '</p>', '✨') +
      '</div>';

    /* ---- 02 두뇌 ---- */
    let ch2 = JW.card('두뇌 스타일 — ' + brain.t,
      '<p>' + JW.esc(brain.best) + '</p>' +
      '<p><b>흔들리는 순간:</b> ' + JW.esc(brain.weak) + '</p>' +
      '<div class="callout"><span class="co-h">이 아이에게 통하는 한마디</span>' + JW.esc(brain.tip) + '</div>', '🧠');
    ch2 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🧩</span>두 번째 두뇌 — ' + brain2.t + '</h4>' +
      '<p>' + JW.esc(brain2.best) + '</p><p class="small">' + JW.esc(brain2.weak) + ' ' + JW.esc(brain2.tip) + '</p></div>';
    ch2 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">📊</span>학습 지표</h4>' +
      JW.meter('집중 지속력', focus, '<b>' + focus + '</b>') +
      JW.meter('호기심·탐구심', curiosity, '<b>' + curiosity + '</b>') +
      JW.meter('규칙·루틴 적응', rule, '<b>' + rule + '</b>') +
      JW.meter('표현·설명력', express, '<b>' + express + '</b>') +
      '<p class="small" style="margin-top:10px">' + (focus >= 65 ? '집중력이 좋은 편이라 긴 호흡의 공부에 유리합니다.' : '집중 시간이 짧은 편이라 20~25분 단위로 나누는 것이 효과적입니다.') + ' ' +
      (curiosity >= 65 ? '호기심이 강해 스스로 파고드는 힘이 큽니다.' : '호기심은 관계와 경험에서 살아납니다. 함께 해보는 시간이 약입니다.') + '</p></div>';

    /* ---- 03 학습법 ---- */
    const learn = [];
    learn.push(['시작은 5분, 끝은 25분', '이 사주는 ' + (d.oh[4] >= 2 ? '생각이 많아 시작이 느린 편' : '시작은 빠르지만 마무리가 약한 편') + '입니다. “5분만 해보자”로 시작해 25분 뒤 무조건 멈추세요. 짧고 확실한 성공이 다음 회차를 부릅니다.']);
    learn.push(['설명하게 하기', brain2.t.indexOf('발상') >= 0 || brain.t.indexOf('발상') >= 0 || brain.t.indexOf('실험') >= 0 ? '배운 것을 부모에게 5분 설명하게 하세요. 설명이 막히는 지점이 곧 복습 지점입니다.' : '배운 것을 소리 내어 요약하게 하세요. 말로 정리하면 기억이 두 배로 남습니다.']);
    learn.push(['책상 방향과 색 맞추기', env.desk + ' 색은 ' + env.color + ', 곁에 ' + env.item + '을 두면 집중이 오래갑니다.']);
    learn.push(['소리 환경 맞추기', env.sound + (d.oh[4] >= 3 ? '. 수(水)가 강해 조용한 환경에서 더 깊어집니다.' : '.')]);
    learn.push(['하루 한 번 ‘내가 고른 공부’', '스스로 고른 주제를 15분이라도 하게 하세요. 이 사주는 ' + (d.level === '신강' || d.level === '극신강' ? '자기 주도권이 있을 때 몰입이 폭발합니다.' : '작은 선택권이 자신감을 만듭니다.')]);

    let ch3 = JW.actions(learn);
    ch3 += '<div class="callout info" style="margin-top:12px"><span class="co-h">공부 환경 한 줄 처방</span>' +
      JW.esc(env.desk) + ' ' + (d.missing.length ? '특히 ' + d.missing.map(function (i) { return OH[i].key + '(' + OH[i].hanja + ')'; }).join('·') + '의 기운을 채우는 ' + env.color + ' 소품이 도움이 됩니다.' : '색과 소품은 ' + env.color + ' 계열로 통일하면 마음이 정돈됩니다.') + '</div>';

    // 과목별 처방
    const subjects = [
      ['국어·독해', d.g.inseong >= 2 ? '한 단락씩 읽고 내 말로 요약하기' : '읽기 전에 질문 3개를 먼저 만들기', d.g.inseong >= 2 ? '인성(印星)이 받쳐 주어 글이 머리에 남습니다. 요약이 곧 복습입니다.' : '질문이 있으면 읽는 목적이 생기고 집중이 오래 갑니다.'],
      ['수학', (d.sip[8] >= 2 || d.oh[3] >= 2) ? '공식이 왜 그런지 직접 유도해 보기' : '유형별 반복 + 오답 이유 분류', (d.sip[8] >= 2 || d.oh[3] >= 2) ? '원리를 파고드는 기질이라 응용 문제에서 강해집니다.' : '반복으로 감각을 쌓을 때 안정적으로 점수가 오릅니다.'],
      ['영어', d.oh[4] >= 2 ? '듣기·소리 내어 따라 말하기' : '단어 카드와 짧은 문장 쓰기', d.oh[4] >= 2 ? '수(水)의 기운이 소리와 언어 습득에 유리합니다.' : '눈으로 보고 손으로 쓰는 방식이 기억에 오래 남습니다.'],
      ['과학·탐구', (d.oh[0] >= 2 || d.sip[2] >= 2) ? '직접 실험하고 관찰 일지 쓰기' : '그림과 표로 개념 정리하기', (d.oh[0] >= 2 || d.sip[2] >= 2) ? '손으로 해보는 경험이 개념을 단단하게 만듭니다.' : '구조를 시각화할 때 이해가 빨라집니다.'],
      ['사회·역사', d.g.jaeseong >= 3 ? '실제 사례·인물 이야기로 접근' : '연표와 흐름도로 전체 잡기', d.g.jaeseong >= 3 ? '현실 감각이 좋아 사례가 들어오면 바로 이해합니다.' : '큰 흐름을 먼저 잡으면 세부가 저절로 붙습니다.'],
    ];
    let ch3b = '<div class="card"><h4 class="card-h"><span class="ico">📓</span>과목별 공부 처방</h4>' +
      '<table class="table"><thead><tr><th>과목</th><th>이 아이에게 맞는 방식</th><th>왜</th></tr></thead><tbody>' +
      subjects.map(function (s) { return '<tr><td><b>' + s[0] + '</b></td><td>' + s[1] + '</td><td class="small">' + s[2] + '</td></tr>'; }).join('') +
      '</tbody></table>' +
      '<p class="small" style="margin-top:10px">한 번에 다 바꾸지 마세요. 가장 자신 있는 과목부터 이 방식으로 바꾸고, 2주 뒤에 하나 더 추가하세요.</p></div>';

    /* ---- 04 적성 ---- */
    let ch4 = '<div class="card"><h4 class="card-h"><span class="ico">🎯</span>적성 TOP 4 — 사주가 가리키는 문</h4>' +
      '<p class="small">십성(十星)의 비중과 오행(五行)의 힘을 함께 계산했습니다. 점수는 절대 평가가 아니라 <b>이 아이 안에서 상대적으로 강한 결</b>입니다.</p></div>';
    ch4 += '<div class="grid2" style="margin-top:12px">' + top4.map(function (x, i) {
      return '<div class="card"><h4 class="card-h"><span class="ico">' + x.t.ico + '</span>' + (i + 1) + '위 · ' + x.t.name + '</h4>' +
        JW.meter('적성 지수', x.s, '<b>' + x.s + '</b> / 100') +
        '<p style="margin-top:8px">' + x.t.desc + '. ' + x.t.why(d) + '</p>' +
        '<p class="small"><b>추천 분야:</b> ' + x.t.jobs + '</p></div>';
    }).join('') + '</div>';
    const rest = scores.slice(4).map(function (x) { return x.t.name + ' ' + x.s; }).join(' · ');
    ch4 += '<p class="small" style="margin-top:10px;color:var(--muted)">그다음 가능성: ' + rest + '</p>';

    /* ---- 05 부모 소통 ---- */
    const talk = TALK[d.dayStem];
    let ch5 = '<div class="grid2">' +
      JW.card('이 아이에게 통하는 말', '<ul>' + talk.good.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>', '💬') +
      JW.card('조심해야 할 말', '<ul>' + talk.avoid.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>', '🚫') +
      '</div>';
    ch5 += '<div class="card" style="margin-top:12px"><h4 class="card-h"><span class="ico">🤝</span>말이 통하는 순서</h4>' +
      '<p>' + (d.g.inseong >= 3 ? '이 아이는 <b>이해한 뒤에 움직입니다.</b> 결론부터 말하면 방어부터 합니다. “왜 그런지”를 먼저 설명해 주세요.' :
        d.g.siksang >= 3 ? '이 아이는 <b>감정이 먼저입니다.</b> 옳은 말보다 공감이 먼저 와야 귀가 열립니다.' :
          d.g.gwanseong >= 3 ? '이 아이는 <b>기준이 분명할 때 안심합니다.</b> 규칙을 미리 정해 두고, 바뀔 때는 예고해 주세요.' :
            '이 아이는 <b>직접 해보아야 납득합니다.</b> 설명 대신 함께 한 번 해보는 것이 가장 빠릅니다.') + '</p>' +
      '<p class="small">그리고 잊지 마세요. 이 사주는 ' + (d.oh[2] <= 1 ? '칭찬이 적으면 중심이 흔들립니다. 잘한 것을 구체적으로 말해 주세요.' : '칭찬에 강해집니다. “네가 ~해서 좋았어”처럼 행동을 콕 집어 말해 주세요.') + '</p></div>';

    /* ---- 06 학년별 ---- */
    let ch6 = JW.card(school.title, '<p>' + school.lead + '</p>', '🧭') + '<div style="margin-top:12px">' + JW.actions(school.acts) + '</div>';

    const html = JW.heroHTML(chart, {
      kicker: 'JUNGWUN · CHILD POTENTIAL',
      title: '아이 진로·학습·적성 리포트',
      who: kid,
      subtitle: dayInfo.t + ' — 기질과 두뇌 스타일로 읽은 배움의 지도',
      chips: [
        { label: '일간', value: JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ')', gold: true },
        { label: '두뇌', value: brain.t },
        { label: '1순위 적성', value: top4[0].t.name, gold: true },
        { label: '기운', value: d.level },
      ],
      oneLine: oneLine,
    }) +
      JW.chapter('01', '타고난 기질', '일간(日干)과 오행(五行)으로 읽는 아이의 본바탕', ch1) +
      JW.chapter('02', '두뇌 스타일', '십성(十星)으로 찾는 가장 편한 배움의 통로', ch2) +
      JW.chapter('03', '추천 학습법과 집중 환경', '오늘부터 바꿀 수 있는 다섯 가지', ch3) +
      JW.chapter('04', '과목별 공부 처방', '같은 방법이 모든 과목에 통하지는 않습니다', ch3b) +
      JW.chapter('05', '적성 TOP 4', '문과·이과·예체능·공학을 사주로 가늠하기', ch4) +
      JW.chapter('06', '부모가 말을 걸 때', '이 아이의 귀를 여는 문장과 닫는 문장', ch5) +
      JW.chapter('07', '지금 학년에 맞는 로드맵', school.title.replace(/^[^\s]+\s/, ''), ch6) +
      '<div class="callout info" style="margin-top:26px"><span class="co-h">정운의 당부</span>' +
      '사주는 아이의 가능성을 좁히는 표가 아니라, <b>아이를 이해하는 언어</b>입니다. 점수보다 오늘 아이가 웃은 순간을 더 오래 기억해 주세요. ' +
      '재능은 좋아하는 것과 잘하는 것이 만나는 자리에서 자랍니다.</div>' +
      '<p style="text-align:center;color:var(--muted-2);font-size:11px;margin-top:16px">※ 본 리포트는 전통 명리학을 교육적으로 해석한 참고 자료이며, 아이의 적성을 규정하지 않습니다.</p>';

    return html;
  }

  /* ------------------------------ 실행 ------------------------------ */

  const form = JW.initForm(document, { gender: '남', optGroup: true, opt: 'child' });
  JW.setForm(form);
  document.getElementById('kidsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    JW.run(build);
  });
  document.getElementById('btnReset').addEventListener('click', function () { location.href = location.pathname; });

  if (/[?&]demo=1/.test(location.search)) {
    const p = new URLSearchParams(location.search);
    form.fill({
      name: p.get('name') || '지훈',
      y: +(p.get('y') || 2017), mo: +(p.get('mo') || 3), d: +(p.get('d') || 21),
      h: +(p.get('h') || 8), mi: +(p.get('mi') || 20),
      gender: p.get('g') || '남', opt: p.get('opt') || 'child',
    });
    JW.run(build);
  }
})();
