/* ==========================================================================
   정운 풍수·이사·공간 개운 가이드 — fengshui/app.js
   ========================================================================== */
(function () {
  'use strict';
  const JW = window.JW;
  const OH = window.JW.OH;

  /* ------------------------------ 방위 데이터 ------------------------------ */

  // 0=북, 시계방향 45도 간격
  const DIRS = [
    { ko: '북', h: '北', oh: 4, deg: '0°' },
    { ko: '북동', h: '東北', oh: 2, deg: '45°' },
    { ko: '동', h: '東', oh: 0, deg: '90°' },
    { ko: '남동', h: '東南', oh: 0, deg: '135°' },
    { ko: '남', h: '南', oh: 1, deg: '180°' },
    { ko: '남서', h: '西南', oh: 2, deg: '225°' },
    { ko: '서', h: '西', oh: 3, deg: '270°' },
    { ko: '북서', h: '西北', oh: 3, deg: '315°' },
  ];

  const PALETTE = {
    0: [{ n: '청록', hex: '#2f6b4f' }, { n: '연두', hex: '#a8c98a' }, { n: '아이보리', hex: '#efe6d2' }],
    1: [{ n: '테라코타', hex: '#b4553c' }, { n: '살구', hex: '#e8b59a' }, { n: '아이보리', hex: '#f2e9d8' }],
    2: [{ n: '황토', hex: '#b98f4e' }, { n: '베이지', hex: '#d8c7a2' }, { n: '크림', hex: '#f1e8d5' }],
    3: [{ n: '아이보리', hex: '#e9e4d8' }, { n: '실버그레이', hex: '#b9bcc0' }, { n: '차콜', hex: '#4b4e55' }],
    4: [{ n: '네이비', hex: '#243a5e' }, { n: '블루그레이', hex: '#7f97b5' }, { n: '화이트', hex: '#eef0f2' }],
  };

  const ITEMS = {
    0: { item: '화분·나무 소재 가구·초록 계열 그림', avoid: '날카로운 금속 조형물, 마른 화분', scent: '레몬·로즈마리·시트러스' },
    1: { item: '따뜻한 조명·향초·붉은 계열 쿠션', avoid: '어두운 조명, 지나친 거울', scent: '오렌지·시나몬·라벤더' },
    2: { item: '도자기·돌 소품·황토색 러그', avoid: '어수선한 잡동사니, 바닥에 쌓인 물건', scent: '샌들우드·머스크' },
    3: { item: '금속 시계·화이트보드·정리 트레이', avoid: '녹슨 금속, 부서진 물건 방치', scent: '페퍼민트·유칼립투스' },
    4: { item: '유리·수족관·물소리 오브제', avoid: '침실의 큰 어항, 물이 고인 화분 받침', scent: '바다·비·청량한 향' },
  };

  const PLACE = {
    0: { hall: '현관에는 키 큰 화분 하나와 초록 계열 그림을 두세요. 신발장 위를 비우면 들어오는 기운이 막히지 않습니다.', living: '거실 창가에 큰 화분, 소파는 동쪽을 바라보게. 나무 소재 가구가 기운을 살립니다.', bed: '침대 머리를 동쪽 벽에 두고, 침실에 화분은 작은 것 하나만.', desk: '책상을 동쪽에 두고 앉아서 동쪽을 바라보세요. 옆에 작은 화분 하나.' },
    1: { hall: '현관 조명을 밝게 하고, 붉은 계열 러그나 그림 한 점으로 온기를 더하세요.', living: '거실 조명을 두 단계로(밝은 간접등 + 따뜻한 스탠드). 소파는 남쪽 창가 쪽에.', bed: '침대 머리는 남쪽 벽. 침실 조명은 따뜻한 색온도(2700K)로.', desk: '책상을 남쪽 창가에 두고 자연광을 왼쪽에서 받게 하세요.' },
    2: { hall: '현관에 도자기 트레이와 황토색 러그를 두고, 바닥에 물건을 쌓지 마세요.', living: '거실 중앙을 비우고 소파를 벽에 붙이세요. 황토·베이지 계열 쿠션과 돌 소품.', bed: '침대 머리를 남서쪽 벽에. 침대 아래 수납은 정돈된 것만.', desk: '책상은 방의 중심이나 남서쪽, 서랍과 정리함을 곁에 두세요.' },
    3: { hall: '현관에 금속 소재 트레이와 정리함. 신발은 전부 수납하고 문 앞을 비우세요.', living: '거실은 흰색·회색 계열로 정돈, 금속 시계나 조형물 하나를 포인트로.', bed: '침대 머리를 서쪽 벽에. 침실에 금속·전자기기를 최소화하세요.', desk: '책상을 서쪽 벽에 붙이고, 서랍과 화이트보드로 정리 체계를 만드세요.' },
    4: { hall: '현관에 유리 소재 오브제나 작은 수반. 조명은 은은하게.', living: '거실에 유리 테이블, 물소리 오브제(작은 분수). 북쪽 창을 가리지 마세요.', bed: '침대 머리를 북쪽 벽에. 침실의 큰 어항은 피하세요.', desk: '책상을 북쪽 벽에, 물병과 조용한 스탠드를 곁에 두세요.' },
  };

  const HOME_TYPE = {
    studio: {
      title: '🚪 원룸 · 오피스텔 — 한 공간을 세 구역으로',
      lead: '넓이보다 <b>구역 분리</b>가 핵심입니다. 자는 곳, 일하는 곳, 먹는 곳이 눈으로 구분되면 기운이 섞이지 않습니다.',
      acts: [
        ['침대와 책상을 마주 보게 두기', '침대에서 책상이 정면으로 보이면 쉬는 공간에서도 긴장이 풀리지 않습니다. 최소한 러그나 낮은 수납으로 구역을 나누세요.'],
        ['현관 1㎡를 비우기', '문을 열면 바로 보이는 자리에 신발·택배·우산을 두지 마세요. 들어오는 기운이 막히는 가장 흔한 이유입니다.'],
        ['조명을 두 단계로', '천장등 하나만 쓰면 밤에도 낮처럼 됩니다. 스탠드나 간접등을 더해 저녁에는 낮은 조도로 바꾸세요.'],
        ['창문 쪽을 비우기', '창가에 수납장을 붙이면 채광과 환기가 막힙니다. 창문 앞 30cm는 비워 두세요.'],
        ['수납은 ‘눈에 안 보이게’', '이 사주는 ' + '공간의 혼잡에 민감합니다. 같은 물건도 보이면 기운을 빼앗습니다. 바구니·서랍에 넣어 시야에서 지우세요.'],
      ],
    },
    apt: {
      title: '🏢 아파트 — 향과 층, 그리고 안방',
      lead: '아파트는 <b>향(向)과 층</b>이 구조적으로 정해져 있습니다. 내 사주에 맞는 향과 층을 알고 고르면 훨씬 유리합니다.',
      acts: [
        ['현관이 향하는 방향 확인', '집을 고를 때 현관문이 열리는 방향이 중요합니다. 아래 ‘행운의 방향’과 같거나 이웃한 방향이면 좋습니다.'],
        ['층수 끝자리로 고르기', '아래에서 추천한 끝자리 층은 매물 선택의 우선순위가 됩니다. 같은 조건이면 그 층을 고르세요.'],
        ['안방 침대 머리 방향', '이사 후 가장 먼저 할 일은 침대 머리 방향을 정하는 것입니다. 벽에 붙이고 문이 정면으로 보이지 않게 하세요.'],
        ['베란다를 막지 않기', '베란다 확장 여부와 무관하게 창 앞을 비우세요. 채광이 곧 기운입니다.'],
        ['이웃 소음과 문 위치', '현관과 안방 문이 일직선이면 소리가 그대로 들어옵니다. 문 사이에 수납이나 커튼으로 완충하세요.'],
      ],
    },
    house: {
      title: '🏡 주택 · 매장 — 대문과 동선이 운을 만듭니다',
      lead: '단독주택과 매장은 <b>대문에서 안으로 들어오는 동선</b>이 핵심입니다. 대문·현관·마당·주방의 순서를 보세요.',
      acts: [
        ['대문에서 현관까지 밝게', '대문과 현관 사이가 어둡거나 막혀 있으면 기운이 들어오지 못합니다. 센서등과 정돈된 동선을 만드세요.'],
        ['마당은 ‘비움’이 우선', '나무와 화분이 많아도 동선을 막으면 역효과입니다. 길을 비우고, 마른 식물은 바로 치우세요.'],
        ['주방과 화장실 문 닫기', '화기(火氣)와 수기(水氣)가 마주치지 않게 문을 닫고, 환기를 자주 하세요.'],
        ['매장은 계산대 위치', '계산대는 입구 정면 대각선 안쪽이 좋습니다. 들어오는 사람을 등지지 않게 배치하세요.'],
        ['간판과 조명', '매장 간판은 밝고 명확하게. 조명이 어두우면 손님이 머무는 시간이 짧아집니다.'],
      ],
    },
  };

  /* ------------------------------ 유틸 ------------------------------ */

  function dirOf(oh) {
    return DIRS.filter(function (x) { return x.oh === oh; }).map(function (x) { return x.ko; });
  }

  function compassSVG(yong, hee, gi) {
    const W = 320, C = 160, R = 118, r0 = 46;
    const sectors = DIRS.map(function (d, i) {
      const a1 = (i * 45 - 22.5 - 90) * Math.PI / 180;
      const a2 = (i * 45 + 22.5 - 90) * Math.PI / 180;
      const p = function (a, r) { return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
      const s1 = p(a1, r0), s2 = p(a1, R), s3 = p(a2, R), s4 = p(a2, r0);
      const path = 'M' + s1[0].toFixed(1) + ',' + s1[1].toFixed(1) +
        'L' + s2[0].toFixed(1) + ',' + s2[1].toFixed(1) +
        'A' + R + ',' + R + ' 0 0 1 ' + s3[0].toFixed(1) + ',' + s3[1].toFixed(1) +
        'L' + s4[0].toFixed(1) + ',' + s4[1].toFixed(1) +
        'A' + r0 + ',' + r0 + ' 0 0 0 ' + s1[0].toFixed(1) + ',' + s1[1].toFixed(1) + 'Z';
      let fill = 'rgba(255,255,255,.025)';
      let stroke = 'rgba(255,255,255,.07)';
      if (d.oh === yong) { fill = 'rgba(212,175,55,.26)'; stroke = 'rgba(212,175,55,.55)'; }
      else if (d.oh === hee) { fill = 'rgba(212,175,55,.10)'; stroke = 'rgba(212,175,55,.26)'; }
      else if (d.oh === gi) { fill = 'rgba(210,102,75,.13)'; stroke = 'rgba(210,102,75,.30)'; }
      const mid = (i * 45 - 90) * Math.PI / 180;
      const tx = C + (R - 20) * Math.cos(mid);
      const ty = C + (R - 20) * Math.sin(mid);
      return '<path d="' + path + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>' +
        '<text x="' + tx.toFixed(1) + '" y="' + (ty - 2).toFixed(1) + '" fill="' + (d.oh === yong ? '#f1d98f' : d.oh === gi ? '#e0a08d' : '#9aa3b2') + '" font-size="11" font-weight="700" text-anchor="middle">' + d.ko + '</text>' +
        '<text x="' + tx.toFixed(1) + '" y="' + (ty + 10).toFixed(1) + '" fill="#6d7482" font-size="8.5" text-anchor="middle">' + OH[d.oh].key + ' ' + d.h + '</text>';
    }).join('');
    return '<svg class="compass" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="사주 용신 방위 나침반">' +
      '<circle cx="' + C + '" cy="' + C + '" r="' + (R + 8) + '" fill="none" stroke="rgba(212,175,55,.18)"/>' +
      '<circle cx="' + C + '" cy="' + C + '" r="' + r0 + '" fill="rgba(13,21,38,.9)" stroke="rgba(212,175,55,.30)"/>' +
      sectors +
      '<text x="' + C + '" y="' + (C - 6) + '" fill="#f1d98f" font-size="13" font-weight="700" text-anchor="middle" font-family="serif">' + OH[yong].key + '</text>' +
      '<text x="' + C + '" y="' + (C + 12) + '" fill="#8f95a4" font-size="10" text-anchor="middle">용신</text>' +
      '<circle cx="' + C + '" cy="' + (C - R - 13) + '" r="2.4" fill="#d4af37"/>' +
      '</svg>';
  }

  /* ------------------------------ 리포트 ------------------------------ */

  function build(chart, v) {
    const d = JW.derive(chart);
    const yong = OH[d.yong], hee = OH[d.hee];
    const yongDirs = dirOf(d.yong);
    const heeDirs = dirOf(d.hee);
    const giCand = d.oh.map(function (c, i) { return { c: c, i: i }; })
      .filter(function (x) { return x.i !== d.yong && x.i !== d.hee; })
      .sort(function (a, b) { return b.c - a.c; });
    const gi = giCand.length ? giCand[0].i : (d.yong + 2) % 5;
    const giDir = dirOf(gi)[0];
    const numY = yong.nums.split('·'), numH = hee.nums.split('·'), numG = OH[gi].nums.split('·');
    const floors = [numY[0], numY[1], numH[0]].filter(function (x, i, a) { return a.indexOf(x) === i; });
    const avoidFloors = numG.filter(function (n) { return floors.indexOf(n) < 0; });
    const place = PLACE[d.yong];
    const pal = PALETTE[d.yong];
    const item = ITEMS[d.yong];
    const type = HOME_TYPE[v.opt] || HOME_TYPE.studio;
    const missing = d.oh.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c === 0; }).map(function (x) { return x.i; });
    const over = d.oh.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c >= 3; }).map(function (x) { return x.i; });

    const oneLine = '<b>' + JW.esc(d.call) + '</b>의 용신은 <b>' + yong.key + '(' + yong.hanja + ')</b>입니다. ' +
      '집은 <b>' + yongDirs.join('·') + '</b> 방향이 열려 있고, <b>' + yongDirs[0] + '</b>을 바라보고 앉는 구조가 가장 좋습니다.';

    /* ---- 01 좌표 ---- */
    let ch1 = '<div class="card"><h4 class="card-h"><span class="ico">🧭</span>나의 방위 좌표 — ' + yong.key + '(' + yong.hanja + ')가 용신</h4>' +
      '<div class="compass-wrap">' + compassSVG(d.yong, d.hee, gi) +
      '<div style="flex:1;min-width:230px">' +
      JW.meter('용신 ' + yong.key + ' — 가장 필요한 기운', 92, '<b>' + yongDirs.join(' · ') + '</b>') +
      JW.meter('희신 ' + hee.key + ' — 함께 있으면 좋은 기운', 72, '<b>' + heeDirs.join(' · ') + '</b>') +
      JW.meter('기신 ' + OH[gi].key + ' — 과하면 피로한 기운', 34, '<b>' + giDir + '</b>', 'warm') +
      '<p class="small" style="margin-top:10px">' + d.call + '의 사주는 ' + (d.level || '중화') + ' 구조로, ' + yong.key + '의 기운이 들어올 때 마음이 안정되고 결정이 빨라집니다. ' + giDir + '의 기운이 강한 집은 처음엔 좋아도 오래 살면 지칩니다.</p>' +
      '</div></div></div>';

    ch1 += '<div class="grid3" style="margin-top:12px">' +
      JW.card('행운의 방향', '<p><b>' + yongDirs.join(' · ') + '</b></p><p class="small">현관이 이 방향을 향하거나, 집의 창이 이쪽으로 열려 있으면 좋습니다. ' + (d.yong === 2 ? '중앙은 집의 한가운데를 비우고 밝게 유지하는 것으로 봅니다.' : '') + '</p>', '🧭') +
      JW.card('행운의 층수 끝자리', '<p><b>' + floors.map(function (n) { return n + '층'; }).join(' · ') + '</b></p><p class="small">' + '용신과 희신의 오행에 배당된 숫자가 끝자리인 층입니다. 같은 조건이면 이 층을 고르세요.</p>', '🏢') +
      JW.card('피하면 좋은 층', '<p><b>' + avoidFloors.map(function (n) { return n + '층'; }).join(' · ') + '</b></p><p class="small">기신 ' + OH[gi].key + '의 수가 끝자리인 층입니다. 절대 나쁘다기보다, 같은 조건에서 후순위로 두면 좋습니다.</p>', '⬇️') +
      '</div>';

    /* ---- 02 집 고르기 ---- */
    let ch2 = JW.card('집을 고르는 다섯 가지 기준',
      '<ol>' +
      '<li><b>현관의 방향</b> — 현관문이 ' + yongDirs.join(' 또는 ') + '을 향하는 집. 문을 열었을 때 막힘없이 밝은 집이 좋습니다.</li>' +
      '<li><b>채광과 환기</b> — 풍수보다 먼저 보아야 할 실제 조건입니다. 오전 햇빛이 2시간 이상 들고, 창을 열면 공기가 통하는 집.</li>' +
      '<li><b>층과 호수</b> — 끝자리 ' + floors.join('·') + '층, 호수에 ' + yong.nums + '이 들어간 번지·동·호수를 우선하세요.</li>' +
      '<li><b>집의 형태</b> — 정사각형에 가깝고 모서리가 빠지지 않은 집. 복도가 길게 꺾여 어두운 집은 피하세요.</li>' +
      '<li><b>주변 환경</b> — 큰 병원·경찰서·송전탑이 정문 정면에 있는 집, 급경사 아래에 위치한 집은 후순위로.</li>' +
      '</ol>' +
      '<p class="small" style="margin-top:8px">' + (missing.length ? '특히 이 사주는 ' + missing.map(function (i) { return OH[i].key + '(' + OH[i].hanja + ')'; }).join('·') + '의 기운이 비어 있어, ' + yongDirs.concat(heeDirs).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return x + '쪽'; }).join('·') + '이 열린 집이 심리적 안정에 도움이 됩니다.' : '다섯 기운이 고르게 있어 방향보다 집의 밝기와 정돈이 더 중요합니다.') + '</p>', '🏠');
    ch2 += JW.callout('info', '이사 시기', '이사 날짜는 별도의 <b>택일(擇日)</b>로 정하는 것이 좋습니다. 이 리포트는 <b>어떤 집을 고르고 어떻게 배치할지</b>에 집중합니다. 계약 전에는 반드시 실제 방문해 채광·소음·결로를 확인하세요.');

    /* ---- 03 방별 배치 ---- */
    let ch3 = '<div class="grid2">' +
      JW.card('현관(玄關) — 기운이 들어오는 문', '<p>' + place.hall + '</p>' +
        '<p class="small">문을 열었을 때 거울이 정면으로 보이면 들어오는 기운이 되돌아간다고 봅니다. 거울은 옆벽으로 옮기세요.</p>', '🚪') +
      JW.card('거실 — 사람이 모이는 곳', '<p>' + place.living + '</p>' +
        '<p class="small">소파 등받이가 벽에 닿아야 안정됩니다. 창은 가리지 말고, 바닥에 물건을 쌓지 마세요.</p>', '🛋️') +
      JW.card('침실 — 기운을 회복하는 곳', '<p>' + place.bed + '</p>' +
        '<p class="small">침대 발이 문을 정면으로 향하지 않게, 머리 위에 무거운 선반을 두지 마세요. 거울이 침대를 비추지 않게 하세요.</p>', '🛏️') +
      JW.card('책상 — 집중과 결정의 자리', '<p>' + place.desk + '</p>' +
        '<p class="small">등 뒤가 벽이고 문이 시야에 들어오는 자리가 좋습니다. 창을 등지고 앉으면 집중이 흐트러집니다.</p>', '🪑') +
      '</div>';
    ch3 += '<div class="grid2" style="margin-top:12px">' +
      JW.card('주방 — 화기(火氣)의 자리', '<p>가스레인지와 싱크대를 너무 가까이 두지 말고, 조리할 때 환기팬을 꼭 켜세요. 주방 문은 평소 닫아 두면 기운이 흩어지지 않습니다.</p>', '🍳') +
      JW.card('욕실 — 수기(水氣)의 자리', '<p>문을 닫고 환기를 자주 하세요. 집의 한가운데에 욕실이 있으면 습기와 냄새가 퍼지지 않게 특히 신경 쓰세요. 배수구는 막지 말고 주기적으로 청소하세요.</p>', '🚿') +
      '</div>';

    /* ---- 04 색과 소품 ---- */
    let ch4 = '<div class="card"><h4 class="card-h"><span class="ico">🎨</span>집안 개운 컬러 — ' + yong.key + '의 색</h4>' +
      '<p class="small">벽지·커튼·러그처럼 넓은 면은 아이보리·베이지로 두고, 아래 색을 쿠션·러그·소품으로 포인트 주면 부담 없이 기운을 더할 수 있습니다.</p>' +
      '<div class="swatches">' + pal.map(function (c) {
        return '<div class="swatch"><div class="c" style="background:' + c.hex + '"></div><div class="t"><b>' + c.n + '</b>' + c.hex + '</div></div>';
      }).join('') + '</div>' +
      '<p style="margin-top:12px"><b>소품:</b> ' + item.item + '</p>' +
      '<p class="small"><b>향:</b> ' + item.scent + ' 계열이 잘 맞습니다. <b>피하면 좋은 것:</b> ' + item.avoid + '</p></div>';


    ch4 += '<div class="grid2" style="margin-top:12px">' +
      JW.card('빛과 향', '<p>거실은 밝게, 침실은 낮게. 같은 집에서도 시간대에 따라 조도를 바꾸면 몸의 리듬이 안정됩니다. ' + (d.johu === '난조' ? '열이 많은 사주라 밝은 조명과 향이 강한 디퓨저는 밤에 줄이세요.' : d.johu === '한습' ? '몸이 찬 사주라 저녁에는 따뜻한 색온도(2700K)의 조명이 좋습니다.' : '향은 은은하게, 하루 2시간 정도가 적당합니다.') + '</p>', '💡') +
      JW.card('식물과 물', '<p>' + (missing.indexOf(0) >= 0 ? '목(木)이 비어 있어 <b>큰 화분 하나</b>가 특히 도움이 됩니다. 잎이 넓은 관엽식물을 거실 창가에 두세요.' : over.indexOf(0) >= 0 ? '목(木)이 넘쳐 화분이 많으면 공간이 답답해집니다. 작은 것 1~2개로 줄이세요.' : '식물은 2~3개면 충분합니다. 마른 잎과 시든 화분은 바로 치우세요.') + ' ' + (missing.indexOf(4) >= 0 ? '물(水)이 비어 있어 작은 수반이나 물소리 오브제가 좋습니다.' : '큰 어항은 침실에 두지 마세요.') + '</p>', '🪴') +
      '</div>';

    /* ---- 05 피할 배치 ---- */
    let ch5 = '<div class="card"><h4 class="card-h"><span class="ico">🚫</span>피해야 할 배치 — 지금 바로 고칠 수 있는 것</h4><ul>' +
      '<li><b>침대 머리를 ' + giDir + ' 벽에 두는 것</b> — 기신의 방향입니다. 가능하면 ' + yongDirs[0] + ' 또는 ' + heeDirs[0] + ' 벽으로 옮기세요.</li>' +
      '<li><b>현관 정면의 거울</b> — 들어오는 기운을 되돌린다고 봅니다. 옆벽이나 신발장 안쪽으로 옮기세요.</li>' +
      '<li><b>침대 위의 무거운 선반·액자</b> — 머리 위 압박은 수면의 질을 떨어뜨립니다.</li>' +
      '<li><b>문과 문이 정면으로 마주치는 구조</b> — 현관↔화장실, 침실↔주방. 커튼이나 수납으로 시선을 막으세요.</li>' +
      '<li><b>창가를 막는 높은 수납장</b> — 채광과 환기가 막히면 기운도 막힙니다.</li>' +
      '<li><b>깨진 물건·시든 화분 방치</b> — 작은 것부터 치우는 것이 개운의 시작입니다.</li>' +
      (over.length ? '<li><b>' + OH[over[0]].key + '의 소품 과다</b> — ' + OH[over[0]].key + '의 기운이 이미 강합니다. ' + ITEMS[over[0]].avoid + ' 같은 자극은 줄이세요.</li>' : '') +
      '</ul></div>';

    /* ---- 06 주거형태별 ---- */
    let ch6 = JW.card(type.title, '<p>' + type.lead + '</p>', '🔑') + '<div style="margin-top:12px">' + JW.actions(type.acts) + '</div>';

    /* ---- 07 체크리스트 ---- */
    let ch7 = '<div class="card"><h4 class="card-h"><span class="ico">✅</span>이사 · 집 구할 때 체크리스트</h4>' +
      '<table class="table"><thead><tr><th>항목</th><th>확인할 것</th><th>내 기준</th></tr></thead><tbody>' +
      '<tr><td><b>방향</b></td><td>현관문이 향하는 방향, 창이 열린 방향</td><td class="gold">' + yongDirs.join(' · ') + '</td></tr>' +
      '<tr><td><b>층·호수</b></td><td>층 끝자리, 동·호수 숫자</td><td class="gold">' + floors.join('·') + ' / ' + yong.nums + '</td></tr>' +
      '<tr><td><b>채광</b></td><td>오전 햇빛 2시간 이상, 창 크기</td><td>필수</td></tr>' +
      '<tr><td><b>환기</b></td><td>맞통풍 여부, 곰팡이·결로 흔적</td><td>필수</td></tr>' +
      '<tr><td><b>소음</b></td><td>도로·층간소음·엘리베이터 위치</td><td>밤에 한 번 방문해 확인</td></tr>' +
      '<tr><td><b>동선</b></td><td>현관→거실→주방이 꺾이지 않는지</td><td>막힌 집은 후순위</td></tr>' +
      '<tr><td><b>주변</b></td><td>정문 정면의 큰 구조물, 급경사</td><td>피하면 좋음</td></tr>' +
      '</tbody></table></div>';

    /* ---- 08 액션 ---- */
    const acts = [
      ['오늘, 현관부터 15분', '신발을 전부 수납하고 문 앞 1㎡를 비우세요. 거울이 문 정면에 있으면 옆으로 옮깁니다. 이 하나로 집의 첫인상이 바뀝니다.'],
      ['침대 머리 방향 확인', '지금 머리가 ' + giDir + ' 쪽이면 ' + yongDirs[0] + ' 쪽으로 돌려 보세요. 구조상 어렵다면 머리맡에 ' + yong.key + '의 색(' + pal[0].n + ') 쿠션이나 담요를 두는 것으로 대신합니다.'],
      ['책상 위치 한 번 바꾸기', '등 뒤가 벽인지, 문이 보이는지 확인하세요. 창을 등지고 앉고 있다면 책상 방향만 돌려도 집중이 달라집니다.'],
      ['컬러 포인트 하나', pal[0].n + ' 계열 쿠션이나 러그 하나를 더하세요. 집 전체를 바꾸지 말고 한 곳만.'],
      ['일주일에 한 번, 10분 비우기', '바닥에 놓인 물건, 서랍 위의 잡동사니를 10분간 비우세요. 공간이 비면 결정이 빨라집니다.'],
    ];

    const html = JW.heroHTML(chart, {
      kicker: 'JUNGWUN · SPACE & FLOW',
      title: '풍수·이사·공간 개운 가이드',
      subtitle: yong.key + '(' + yong.hanja + ') 용신으로 찾은 나의 집 — 방향·층·배치·색',
      chips: [
        { label: '일간', value: JW.STEM_K[d.dayStem] + '(' + JW.STEM_H[d.dayStem] + ')', gold: true },
        { label: '용신', value: yong.key + '(' + yong.hanja + ')', gold: true },
        { label: '행운의 방향', value: yongDirs.join('·') },
        { label: '행운의 층', value: floors.join('·') },
      ],
      oneLine: oneLine,
    }) +
      JW.chapter('01', '나의 방위 좌표', '용신(用神)·희신(喜神)·기신(忌神)으로 읽는 방향', ch1) +
      JW.chapter('02', '집을 고르는 기준', '방향·층·형태·주변을 보는 순서', ch2) +
      JW.chapter('03', '방별 배치 가이드', '현관 · 거실 · 침실 · 책상 · 주방 · 욕실', ch3) +
      JW.chapter('04', '색과 소품', '기운을 더하는 컬러와 향, 피할 것', ch4) +
      JW.chapter('05', '피해야 할 배치', '지금 바로 고칠 수 있는 일곱 가지', ch5) +
      JW.chapter('06', '주거 형태별 실전', type.title.replace(/^[^\s]+\s/, ''), ch6) +
      JW.chapter('07', '이사 체크리스트', '계약 전에 확인할 것', ch7) +
      JW.chapter('08', '오늘부터 할 일 다섯 가지', '집은 한 번에 바뀌지 않습니다. 한 곳씩.', JW.actions(acts)) +
      '<div class="callout info" style="margin-top:26px"><span class="co-h">정운의 당부</span>' +
      '풍수의 핵심은 결국 <b>밝고, 비어 있고, 정돈된 공간</b>입니다. 방향과 색은 그 위에 얹는 힌트일 뿐, ' +
      '햇빛과 환기, 안전을 언제나 먼저 보세요. 좋은 집은 비싼 집이 아니라 <b>들어가면 숨이 편해지는 집</b>입니다.</div>' +
      '<p style="text-align:center;color:var(--muted-2);font-size:11px;margin-top:16px">※ 본 리포트는 전통 풍수·명리학을 현대 주거에 맞게 해석한 참고 자료입니다.</p>';

    return html;
  }

  /* ------------------------------ 실행 ------------------------------ */

  const form = JW.initForm(document, { gender: '여', optGroup: true, opt: 'studio' });
  JW.setForm(form);
  document.getElementById('fsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    JW.run(build);
  });
  document.getElementById('btnReset').addEventListener('click', function () { location.href = location.pathname; });

  if (/[?&]demo=1/.test(location.search)) {
    const p = new URLSearchParams(location.search);
    form.fill({
      name: p.get('name') || '김하늘',
      y: +(p.get('y') || 1979), mo: +(p.get('mo') || 11), d: +(p.get('d') || 8),
      h: +(p.get('h') || 10), mi: +(p.get('mi') || 15),
      gender: p.get('g') || '여', opt: p.get('opt') || 'studio',
    });
    JW.run(build);
  }
})();
