/* ==========================================================================
   정운 · 우리 아이 기질·학습법·진로 마스터 v2 — 18장
   「우리 아이 사주 맞춤 공부방 풍수·책상 방위 배치도」 (studyroom.js)

   - 사주 용신(用神)·희신(喜神)·기신(忌神) → 책상 방위·침대 머리·럭키 컬러
   - 방문·창문 위치를 클릭하면 SVG 평면도가 실시간으로 다시 그려진다.
   - 모든 수치는 같은 폴더의 사주 엔진(JW.derive) 결과에서만 나온다.
   ========================================================================== */
(function () {
  'use strict';

  const JW = window.JW;
  const OH = JW.OH;

  /* ------------------------------ 방위 정의 ------------------------------ */

  // 평면도 기준: 위=북(N), 오른쪽=동(E), 아래=남(S), 왼쪽=서(W)
  const WALLS = ['N', 'E', 'S', 'W'];
  const WD = {
    N: { ko: '북쪽', short: '북', h: '北', oh: 4 },
    E: { ko: '동쪽', short: '동', h: '東', oh: 0 },
    S: { ko: '남쪽', short: '남', h: '南', oh: 1 },
    W: { ko: '서쪽', short: '서', h: '西', oh: 3 }
  };
  const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };

  // 오행별 색 팔레트(풍수 가이드와 같은 값)
  const PAL = [
    { names: ['청록', '연두', '올리브'], hex: ['#2f6b4f', '#8fbf6a', '#6b7f3a'] },
    { names: ['테라코타', '살구', '코럴'], hex: ['#b4553c', '#e8b59a', '#d97a63'] },
    { names: ['황토', '베이지', '크림'], hex: ['#b98f4e', '#d8c7a2', '#f1e8d5'] },
    { names: ['아이보리', '실버그레이', '차콜'], hex: ['#e9e4d8', '#b9bcc0', '#4b4e55'] },
    { names: ['네이비', '블루그레이', '화이트'], hex: ['#243a5e', '#7f97b5', '#eef0f2'] }
  ];

  // 오행별 소품 배색 — "무엇을 무슨 색으로"
  const ITEMS = [
    { lamp: '나무 스탠드나 연두빛 갓, 전구는 4000K(자연광)', curtain: '린넨 소재 청록·연두, 빛을 부드럽게 거르는 두께', chair: '등을 받쳐 주는 나무 등받이 의자', prop: '작은 화분 하나, 나뭇결 필통·트레이', rug: '연두·아이보리 러그로 공부 구역 표시' },
    { lamp: '따뜻한 2700K 스탠드, 붉은 기가 도는 갓', curtain: '살구·테라코타 톤, 햇빛을 따뜻하게 바꾸는 색', chair: '패브릭 소재, 앉았을 때 포근한 촉감', prop: '붉은 계열 달력·필통, 작은 무드등', rug: '살구·아이보리 러그로 공부 구역 표시' },
    { lamp: '도자기 받침 스탠드, 노란 기운의 은은한 빛', curtain: '베이지·크림, 무늬보다 단색', chair: '원목 의자, 다리가 흔들리지 않는 것', prop: '황토 도자기 트레이, 돌 소품 하나', rug: '베이지·황토 러그로 공부 구역 표시' },
    { lamp: '화이트·실버 메탈 스탠드, 5000K 또렷한 빛', curtain: '화이트 시어 커튼으로 눈부심만 걸러 내기', chair: '메쉬 의자, 허리를 세워 주는 형태', prop: '금속 시계·화이트보드·정리 트레이', rug: '그레이·아이보리 러그로 공부 구역 표시' },
    { lamp: '네이비·차콜 스탠드, 조용한 간접 조명', curtain: '블루그레이 암막 + 화이트 시어 이중 커튼', chair: '패브릭 의자, 팔걸이 없이 몸을 감싸는 형태', prop: '유리 물병, 물소리 오브제, 파란 필통', rug: '차콜·블루그레이 러그로 공부 구역 표시' }
  ];

  const DIR_TEXT = [
    '동(東)쪽은 해가 처음 닿는 자리입니다. 목(木)의 기운은 뻗어 나가는 힘이라, 아침 햇빛을 정면으로 받으며 앉으면 “시작하는 힘”이 붙습니다.',
    '남(南)쪽은 하루 해가 가장 오래 머무는 자리입니다. 화(火)의 기운은 드러내고 밝히는 힘이라, 앉은 자리에서 표정과 말이 밝아집니다.',
    '토(土)는 방의 중심을 잡는 기운입니다. 한쪽 벽에 붙어 흔들리지 않는 자리가 중요하고, 책상이 방 한가운데 떠 있으면 마음도 같이 떠 버립니다.',
    '서(西)쪽은 해가 기우는 자리입니다. 금(金)의 기운은 매듭짓고 정리하는 힘이라, 앉으면 “끝내는 힘”이 붙습니다.',
    '북(北)쪽은 가장 조용한 자리입니다. 수(水)의 기운은 가라앉아 깊어지는 힘이라, 생각을 오래 붙잡는 공부에 유리합니다.'
  ];

  /* ------------------------------ 도면 좌표 ------------------------------ */

  const RX0 = 52, RY0 = 60, RX1 = 420, RY1 = 364;
  const CX = (RX0 + RX1) / 2, CY = (RY0 + RY1) / 2;   // 236, 212
  const PXM = 92;                 // 1m = 92px (방 4.0m × 3.3m)
  const DESK_L = 120, DESK_T = 55, CHAIR = 41, GAP = 6;
  const BED_L = 184, BED_W = 92;  // 2.0m × 1.0m

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function mOf(px) { return (px / PXM).toFixed(1) + 'm'; }

  // 책상을 어느 벽에 붙일지 → 아이가 바라보는 방향(F)
  function deskUnit(F) {
    if (F === 'N') {
      const chair = { x: CX - CHAIR / 2, y: RY1 - 4 - CHAIR, w: CHAIR, h: CHAIR };
      return { F: F, chair: chair, desk: { x: CX - DESK_L / 2, y: chair.y - GAP - DESK_T, w: DESK_L, h: DESK_T } };
    }
    if (F === 'S') {
      const chair = { x: CX - CHAIR / 2, y: RY0 + 4, w: CHAIR, h: CHAIR };
      return { F: F, chair: chair, desk: { x: CX - DESK_L / 2, y: chair.y + CHAIR + GAP, w: DESK_L, h: DESK_T } };
    }
    if (F === 'E') {
      const chair = { x: RX0 + 4, y: CY - CHAIR / 2, w: CHAIR, h: CHAIR };
      return { F: F, chair: chair, desk: { x: chair.x + CHAIR + GAP, y: CY - DESK_L / 2, w: DESK_T, h: DESK_L } };
    }
    const chair = { x: RX1 - 4 - CHAIR, y: CY - CHAIR / 2, w: CHAIR, h: CHAIR };
    return { F: F, chair: chair, desk: { x: chair.x - GAP - DESK_T, y: CY - DESK_L / 2, w: DESK_T, h: DESK_L } };
  }

  // 침대 후보 8곳(벽 4 × 모서리 2). 머리는 벽 쪽.
  function bedCands() {
    return [
      { id: 'Nl', wall: 'N', x: RX0, y: RY0, w: BED_W, h: BED_L },
      { id: 'Nr', wall: 'N', x: RX1 - BED_W, y: RY0, w: BED_W, h: BED_L },
      { id: 'Sl', wall: 'S', x: RX0, y: RY1 - BED_L, w: BED_W, h: BED_L },
      { id: 'Sr', wall: 'S', x: RX1 - BED_W, y: RY1 - BED_L, w: BED_W, h: BED_L },
      { id: 'Wt', wall: 'W', x: RX0, y: RY0, w: BED_L, h: BED_W },
      { id: 'Wb', wall: 'W', x: RX0, y: RY1 - BED_W, w: BED_L, h: BED_W },
      { id: 'Et', wall: 'E', x: RX1 - BED_L, y: RY0, w: BED_L, h: BED_W },
      { id: 'Eb', wall: 'E', x: RX1 - BED_L, y: RY1 - BED_W, w: BED_L, h: BED_W }
    ];
  }

  function doorGeom(wall) {
    const d = 76, off = 12;
    if (wall === 'N') return { gap: { x: RX0 + off, y: RY0 - 3, w: d, h: 6 }, rect: { x: RX0 + off, y: RY0, w: d, h: d }, hinge: [RX0 + off + d, RY0], a1: 180, a2: 90, sweep: 0, label: '문' };
    if (wall === 'S') return { gap: { x: RX0 + off, y: RY1 - 3, w: d, h: 6 }, rect: { x: RX0 + off, y: RY1 - d, w: d, h: d }, hinge: [RX0 + off + d, RY1], a1: 180, a2: 270, sweep: 1, label: '문' };
    if (wall === 'W') return { gap: { x: RX0 - 3, y: RY0 + off, w: 6, h: d }, rect: { x: RX0, y: RY0 + off, w: d, h: d }, hinge: [RX0, RY0 + off + d], a1: 270, a2: 360, sweep: 1, label: '문' };
    return { gap: { x: RX1 - 3, y: RY0 + off, w: 6, h: d }, rect: { x: RX1 - d, y: RY0 + off, w: d, h: d }, hinge: [RX1, RY0 + off + d], a1: 270, a2: 180, sweep: 0, label: '문' };
  }

  function winGeom(wall, doorWall) {
    const L = 140;
    let c;
    if (wall === 'N' || wall === 'S') {
      c = (wall === doorWall) ? RX1 - L / 2 - 26 : CX;
      return { x: c - L / 2, y: wall === 'N' ? RY0 - 3 : RY1 - 3, w: L, h: 6, horiz: true };
    }
    c = (wall === doorWall) ? RY1 - L / 2 - 26 : CY;
    return { x: wall === 'W' ? RX0 - 3 : RX1 - 3, y: c - L / 2, w: 6, h: L, horiz: false };
  }

  function hit(a, b, pad) {
    pad = pad || 0;
    return a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
  }

  /* ------------------------------ 사주 → 방위 판정 ------------------------------ */

  function sajuOf(X) {
    const d = X.d;
    // 기신(忌神)은 14장 치트키의 '피할 색·방위'와 같은 값으로 맞춘다.
    // (용신이 극(剋)하는 오행 = 그 기운을 나눠 쓰게 하는 자리)
    return { yong: d.yong, hee: d.hee, gi: (d.yong + 2) % 5, oh: d.oh };
  }

  function facingScore(F, cfg, s) {
    const el = WD[F].oh, back = OPP[F];
    let sc = 40;
    if (el === s.yong) sc += 42;
    else if (el === s.hee) sc += 22;
    if (el === s.gi) sc -= 40;
    // 문: 등지면 크게 감점, 정면도 조금 감점, 사선이 가장 좋다
    if (cfg.door === back) sc -= 34;
    else if (cfg.door === F) sc -= 14;
    else sc += 10;
    // 창문: 등 뒤 창문 > 정면 직사광선 순으로 나쁘다
    if (cfg.window === back) sc -= 26;
    else if (cfg.window === F) sc -= 14;
    else if (cfg.window) sc += 6;
    return sc;
  }

  function bedScore(c, cfg, s, deskRect) {
    const el = WD[c.wall].oh;
    let sc = 30;
    if (el === s.yong) sc += 26;
    else if (el === s.hee) sc += 16;
    if (el === s.gi) sc -= 22;
    if (cfg.window === c.wall) sc -= 22;   // 머리 아래 창문
    if (cfg.door === c.wall) sc -= 26;     // 문 바로 옆
    const dg = doorGeom(cfg.door);
    const dc = { x: dg.rect.x + dg.rect.w / 2, y: dg.rect.y + dg.rect.h / 2 };
    const bc = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
    sc += Math.round(Math.hypot(dc.x - bc.x, dc.y - bc.y) / 70); // 문에서 먼 쪽 선호
    if (deskRect && hit(c, deskRect, 4)) sc -= 60;
    return sc;
  }

  // 책상 앞이 얼마나 트였는지(px)
  function clearance(u) {
    const F = u.F, dk = u.desk;
    let free = F === 'N' ? dk.y - RY0 : F === 'S' ? RY1 - (dk.y + dk.h) : F === 'E' ? RX1 - (dk.x + dk.w) : dk.x - RX0;
    const band = F === 'N' || F === 'S'
      ? { x: dk.x, w: dk.w }
      : { y: dk.y, h: dk.h };
    return { free: free, band: band, F: F };
  }

  function analyze(cfg, s) {
    const cand = WALLS.map(function (F) {
      const u = deskUnit(F);
      return { F: F, unit: u, score: facingScore(F, cfg, s) };
    }).sort(function (a, b) { return b.score - a.score; });
    const dg = doorGeom(cfg.door);
    const free = cand.filter(function (c) {
      return !hit(c.unit.desk, dg.rect, 2) && !hit(c.unit.chair, dg.rect, 2);
    });
    const pick = free[0] || cand[0];
    const u = pick.unit;

    const beds = bedCands().map(function (b) {
      return { c: b, score: bedScore(b, cfg, s, u.desk) };
    }).sort(function (a, b) { return b.score - a.score; });
    const bedOK = beds.filter(function (b) {
      return !hit(b.c, u.desk, 4) && !hit(b.c, u.chair, 4) && !hit(b.c, dg.rect, 2);
    });
    const bed = (bedOK[0] || beds[0]).c;

    // 앞 트임 — 시선 밴드 안에 침대가 있으면 그만큼 줄어든다
    const cl = clearance(u);
    let freePx = cl.free;
    if (bed) {
      const band = cl.band;
      const overlapX = band.x != null ? (bed.x < band.x + band.w && band.x < bed.x + bed.w)
        : (bed.y < band.y + band.h && band.y < bed.y + bed.h);
      if (overlapX) {
        const near = u.F === 'N' ? u.desk.y - (bed.y + bed.h)
          : u.F === 'S' ? bed.y - (u.desk.y + u.desk.h)
            : u.F === 'E' ? bed.x - (u.desk.x + u.desk.w)
              : (u.desk.x) - (bed.x + bed.w);
        if (near > 0 && near < freePx) freePx = near;
      }
    }

    /* --- 체크 5종 --- */
    const back = OPP[u.F];
    const c1 = cfg.door === back ? { st: 'bad', t: '문을 등지고 앉았습니다' }
      : cfg.door === u.F ? { st: 'warn', t: '문이 정면이라 시선이 분산됩니다' }
        : { st: 'good', t: '문이 사선으로 보이는 자리입니다' };
    const c2 = cfg.window === back ? { st: 'bad', t: '등 뒤가 창문입니다' }
      : cfg.window === u.F ? { st: 'warn', t: '정면 창문이라 직사광선이 듭니다' }
        : cfg.window ? { st: 'good', t: '빛이 옆에서 들어옵니다' } : { st: 'warn', t: '창문이 없어 환기가 아쉽습니다' };
    const freeM = freePx / PXM;
    const c3 = freeM >= 1.2 ? { st: 'good', t: '앞이 ' + freeM.toFixed(1) + 'm 트였습니다' }
      : freeM >= 0.9 ? { st: 'warn', t: '앞이 ' + freeM.toFixed(1) + 'm로 조금 답답합니다' }
        : { st: 'bad', t: '앞이 ' + freeM.toFixed(1) + 'm뿐입니다' };
    const bedEl = WD[bed.wall].oh;
    const c4 = (cfg.window === bed.wall) ? { st: 'bad', t: '침대 머리가 창문 아래입니다' }
      : (cfg.door === bed.wall) ? { st: 'warn', t: '침대 머리가 문 벽에 붙었습니다' }
        : (bedEl === s.yong || bedEl === s.hee) ? { st: 'good', t: '침대 머리가 ' + WD[bed.wall].ko + ' 길방위입니다' }
          : { st: 'warn', t: '침대 머리가 길방위(용신·희신)가 아닙니다' };

    const sc = (c1.st === 'good' ? 20 : c1.st === 'warn' ? 12 : 0)
      + (c2.st === 'good' ? 18 : c2.st === 'warn' ? 9 : 0)
      + (freeM >= 1.2 ? 16 : freeM >= 0.9 ? 10 : 4)
      + (c4.st === 'good' ? 18 : c4.st === 'warn' ? 9 : 0)
      + (WD[u.F].oh === s.yong ? 28 : WD[u.F].oh === s.hee ? 22 : WD[u.F].oh === s.gi ? 4 : 13);

    return { facing: u.F, unit: u, bed: bed, freePx: freePx, freeM: freeM, checks: [c1, c2, c3, c4], score: clamp(Math.round(sc), 30, 99), door: cfg.door, window: cfg.window };
  }

  /* ------------------------------ SVG 도면 ------------------------------ */

  function planSVG(A, cfg, s, X) {
    const F = A.facing, u = A.unit, dk = u.desk, ch = u.chair, bed = A.bed;
    const yHex = OH[s.yong].color, hHex = OH[s.hee].color;
    const dg = doorGeom(cfg.door);
    const wg = cfg.window && cfg.window !== 'none' ? winGeom(cfg.window, cfg.door) : null;
    const kid = X && X.kid ? X.kid : '우리 아이';
    const out = [];

    /* --- 벽 4면(문 자리는 비운다) --- */
    const walls = {
      N: { x: RX0 - 3, y: RY0 - 3, w: (RX1 - RX0) + 6, h: 6 },
      S: { x: RX0 - 3, y: RY1 - 3, w: (RX1 - RX0) + 6, h: 6 },
      W: { x: RX0 - 3, y: RY0 - 3, w: 6, h: (RY1 - RY0) + 6 },
      E: { x: RX1 - 3, y: RY0 - 3, w: 6, h: (RY1 - RY0) + 6 }
    };

    function wallSegs(key) {
      const w = walls[key];
      if (cfg.door !== key) return [w];
      const g = dg.gap;
      if (key === 'N' || key === 'S') {
        return [{ x: w.x, y: w.y, w: g.x - w.x, h: w.h }, { x: g.x + g.w, y: w.y, w: (w.x + w.w) - (g.x + g.w), h: w.h }];
      }
      return [{ x: w.x, y: w.y, w: w.w, h: g.y - w.y }, { x: w.x, y: g.y + g.h, w: w.w, h: (w.y + w.h) - (g.y + g.h) }];
    }

    out.push('<svg class="fs-plan is-fresh" viewBox="0 0 450 400" role="img" aria-label="' + josa(kid, '') + ' 공부방 풍수 배치도 — 책상은 ' + WD[F].ko + '을 바라보고, 침대 머리는 ' + WD[bed.wall].ko + '입니다">');

    /* defs */
    out.push('<defs>' +
      '<pattern id="fsGrid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" fill="none" stroke="rgba(255,255,255,.055)" stroke-width="1"/></pattern>' +
      '<linearGradient id="fsDeskG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7c568" stop-opacity=".30"/><stop offset="1" stop-color="#d4af37" stop-opacity=".14"/></linearGradient>' +
      '<linearGradient id="fsBedG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f9dc9" stop-opacity=".28"/><stop offset="1" stop-color="#5b86c4" stop-opacity=".12"/></linearGradient>' +
      '<radialGradient id="fsLampG"><stop offset="0" stop-color="' + yHex + '" stop-opacity=".55"/><stop offset="1" stop-color="' + yHex + '" stop-opacity="0"/></radialGradient>' +
      '<marker id="fsArrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#f1d98f"/></marker>' +
      '</defs>');

    /* 바닥 */
    out.push('<rect x="' + RX0 + '" y="' + RY0 + '" width="' + (RX1 - RX0) + '" height="' + (RY1 - RY0) + '" fill="url(#fsGrid)"/>');
    out.push('<rect x="' + RX0 + '" y="' + RY0 + '" width="' + (RX1 - RX0) + '" height="' + (RY1 - RY0) + '" fill="none" stroke="rgba(212,175,55,.10)"/>');

    /* 용신 방위 벽 표시(아이가 바라보는 벽) */
    const glow = {
      N: { x: RX0, y: RY0, w: RX1 - RX0, h: 4 },
      S: { x: RX0, y: RY1 - 4, w: RX1 - RX0, h: 4 },
      W: { x: RX0, y: RY0, w: 4, h: RY1 - RY0 },
      E: { x: RX1 - 4, y: RY0, w: 4, h: RY1 - RY0 }
    }[F];
    out.push('<rect class="fs-glow" x="' + glow.x + '" y="' + glow.y + '" width="' + glow.w + '" height="' + glow.h + '" fill="#e7c568" opacity=".7"/>');

    /* 기신(忌神) 방향 벽 */
    const giWall = WALLS.filter(function (w) { return WD[w].oh === s.gi; })[0];
    if (s.gi === 2) {
      out.push('<circle cx="' + CX + '" cy="' + CY + '" r="34" fill="none" stroke="#c07a68" stroke-opacity=".38" stroke-dasharray="4 5"/>');
    }

    /* 벽 */
    ['N', 'E', 'S', 'W'].forEach(function (k) {
      const gi = (k === giWall && giWall !== F);
      wallSegs(k).forEach(function (r) {
        out.push('<rect class="fs-wall' + (gi ? ' fs-wall-gi' : '') + '" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="' + (gi ? '#b06a58' : '#b9b2a0') + '" opacity="' + (gi ? '.85' : '.72') + '"/>');
      });
    });

    /* 창문 */
    if (wg) {
      out.push('<rect x="' + wg.x + '" y="' + wg.y + '" width="' + wg.w + '" height="' + wg.h + '" fill="#9fc6e2" opacity=".9"/>');
      if (wg.horiz) {
        out.push('<line x1="' + wg.x + '" y1="' + (wg.y + 2) + '" x2="' + (wg.x + wg.w) + '" y2="' + (wg.y + 2) + '" stroke="#eef6fb" stroke-width="1"/>');
        out.push('<line x1="' + wg.x + '" y1="' + (wg.y + 4) + '" x2="' + (wg.x + wg.w) + '" y2="' + (wg.y + 4) + '" stroke="#eef6fb" stroke-width="1"/>');
      } else {
        out.push('<line x1="' + (wg.x + 2) + '" y1="' + wg.y + '" x2="' + (wg.x + 2) + '" y2="' + (wg.y + wg.h) + '" stroke="#eef6fb" stroke-width="1"/>');
        out.push('<line x1="' + (wg.x + 4) + '" y1="' + wg.y + '" x2="' + (wg.x + 4) + '" y2="' + (wg.y + wg.h) + '" stroke="#eef6fb" stroke-width="1"/>');
      }
    }

    /* 문(문짝 + 회전 호) */
    const hg = dg.hinge, a1 = dg.a1 * Math.PI / 180, a2 = dg.a2 * Math.PI / 180;
    const lx = hg[0] + 76 * Math.cos(a2), ly = hg[1] + 76 * Math.sin(a2);
    out.push('<line x1="' + hg[0] + '" y1="' + hg[1] + '" x2="' + lx.toFixed(1) + '" y2="' + ly.toFixed(1) + '" stroke="#cfc9ba" stroke-width="2.4" stroke-linecap="round"/>');
    out.push('<path d="M' + (hg[0] + 76 * Math.cos(a1)).toFixed(1) + ',' + (hg[1] + 76 * Math.sin(a1)).toFixed(1) +
      ' A76,76 0 0 ' + dg.sweep + ' ' + lx.toFixed(1) + ',' + ly.toFixed(1) + '" fill="none" stroke="#9aa3b2" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>');

    /* 침대 */
    out.push('<g class="fs-bed-g">' +
      '<rect x="' + bed.x + '" y="' + bed.y + '" width="' + bed.w + '" height="' + bed.h + '" rx="7" fill="url(#fsBedG)" stroke="#7f9dc9" stroke-width="1.3"/>');
    // 머리판
    if (bed.wall === 'N') out.push('<rect x="' + bed.x + '" y="' + bed.y + '" width="' + bed.w + '" height="7" rx="3" fill="#7f9dc9" opacity=".8"/>');
    if (bed.wall === 'S') out.push('<rect x="' + bed.x + '" y="' + (bed.y + bed.h - 7) + '" width="' + bed.w + '" height="7" rx="3" fill="#7f9dc9" opacity=".8"/>');
    if (bed.wall === 'W') out.push('<rect x="' + bed.x + '" y="' + bed.y + '" width="7" height="' + bed.h + '" rx="3" fill="#7f9dc9" opacity=".8"/>');
    if (bed.wall === 'E') out.push('<rect x="' + (bed.x + bed.w - 7) + '" y="' + bed.y + '" width="7" height="' + bed.h + '" rx="3" fill="#7f9dc9" opacity=".8"/>');
    // 베개
    if (bed.wall === 'N' || bed.wall === 'S') {
      const py = bed.wall === 'N' ? bed.y + 14 : bed.y + bed.h - 44;
      out.push('<rect x="' + (bed.x + 10) + '" y="' + py + '" width="' + (bed.w - 20) + '" height="30" rx="8" fill="#dbe6f4" opacity=".35"/>');
    } else {
      const px = bed.wall === 'W' ? bed.x + 14 : bed.x + bed.w - 44;
      out.push('<rect x="' + px + '" y="' + (bed.y + 10) + '" width="30" height="' + (bed.h - 20) + '" rx="8" fill="#dbe6f4" opacity=".35"/>');
    }
    // 이불(희신 색)
    out.push('<rect x="' + (bed.x + 6) + '" y="' + (bed.y + (bed.h > bed.w ? bed.h * 0.42 : 6)) + '" width="' + (bed.w - 12) + '" height="' + (bed.h > bed.w ? bed.h * 0.52 : bed.h - 12) + '" rx="6" fill="' + hHex + '" opacity=".14"/>');
    out.push('</g>');

    /* 러그(용신 색) */
    out.push('<rect x="' + (dk.x - 12) + '" y="' + (dk.y - 12) + '" width="' + (dk.w + 24) + '" height="' + (dk.h + 24) + '" rx="14" fill="' + yHex + '" opacity=".10"/>');

    /* 책상 · 의자 */
    out.push('<g class="fs-desk-g">');
    out.push('<rect x="' + dk.x + '" y="' + dk.y + '" width="' + dk.w + '" height="' + dk.h + '" rx="5" fill="url(#fsDeskG)" stroke="#e7c568" stroke-width="1.6"/>');
    // 상판 결
    if (dk.w > dk.h) {
      out.push('<line x1="' + (dk.x + 8) + '" y1="' + (dk.y + dk.h - 12) + '" x2="' + (dk.x + dk.w - 8) + '" y2="' + (dk.y + dk.h - 12) + '" stroke="#e7c568" stroke-opacity=".35"/>');
    } else {
      out.push('<line x1="' + (dk.x + dk.w - 12) + '" y1="' + (dk.y + 8) + '" x2="' + (dk.x + dk.w - 12) + '" y2="' + (dk.y + dk.h - 8) + '" stroke="#e7c568" stroke-opacity=".35"/>');
    }
    // 스탠드(용신 색 빛)
    const lampX = dk.w > dk.h ? dk.x + 20 : dk.x + dk.w / 2;
    const lampY = dk.w > dk.h ? dk.y + 18 : dk.y + 20;
    out.push('<circle cx="' + lampX + '" cy="' + lampY + '" r="19" fill="url(#fsLampG)"/>');
    out.push('<circle cx="' + lampX + '" cy="' + lampY + '" r="5" fill="' + yHex + '" stroke="#0d1526" stroke-width=".8"/>');
    // 의자
    out.push('<rect x="' + ch.x + '" y="' + ch.y + '" width="' + ch.w + '" height="' + ch.h + '" rx="9" fill="rgba(212,175,55,.13)" stroke="#c9b06a" stroke-width="1.2" stroke-dasharray="2 2"/>');
    out.push('</g>');

    /* 시선 화살표 */
    let ax1, ay1, ax2, ay2;
    if (F === 'N') { ax1 = CX; ay1 = dk.y - 4; ax2 = CX; ay2 = dk.y - 46; }
    else if (F === 'S') { ax1 = CX; ay1 = dk.y + dk.h + 4; ax2 = CX; ay2 = dk.y + dk.h + 46; }
    else if (F === 'E') { ax1 = dk.x + dk.w + 4; ay1 = CY; ax2 = dk.x + dk.w + 46; ay2 = CY; }
    else { ax1 = dk.x - 4; ay1 = CY; ax2 = dk.x - 46; ay2 = CY; }
    out.push('<line x1="' + ax1 + '" y1="' + ay1 + '" x2="' + ax2 + '" y2="' + ay2 + '" stroke="#f1d98f" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#fsArrow)"/>');

    /* 라벨 */
    const lbl = function (x, y, t, cls, size, anchor) {
      return '<text x="' + x + '" y="' + y + '" class="' + (cls || 'fs-lb') + '" font-size="' + (size || 11) + '" text-anchor="' + (anchor || 'middle') + '">' + t + '</text>';
    };
    out.push(lbl(dk.w > dk.h ? dk.x + dk.w / 2 : dk.x + dk.w / 2, dk.w > dk.h ? dk.y + dk.h / 2 + 4 : dk.y + dk.h / 2 + 4, '책상', 'fs-lb fs-lb-desk', 12));
    out.push(lbl(bed.x + bed.w / 2, bed.y + bed.h / 2 + 4, '침대', 'fs-lb fs-lb-bed', 12));

    // 시선 방향 라벨
    const dirLabel = WD[F].short + '(' + WD[F].h + ') 바라봄';
    if (F === 'N') out.push(lbl(CX + 4, ay2 - 6, dirLabel, 'fs-lb fs-lb-dir', 10.5, 'start'));
    else if (F === 'S') out.push(lbl(CX + 4, ay2 + 12, dirLabel, 'fs-lb fs-lb-dir', 10.5, 'start'));
    else if (F === 'E') out.push(lbl(ax2 + 4, CY - 6, dirLabel, 'fs-lb fs-lb-dir', 10.5, 'start'));
    else out.push(lbl(ax2 - 4, CY - 6, dirLabel, 'fs-lb fs-lb-dir', 10.5, 'end'));

    // 창문 · 문 라벨
    if (wg) {
      if (wg.horiz) out.push(lbl(wg.x + 22, wg.y < CY ? RY0 - 10 : RY1 + 18, '창문', 'fs-lb fs-lb-win', 9.5));
      else out.push(lbl(wg.x < CX ? RX0 - 16 : RX1 + 16, wg.y + 4, '창문', 'fs-lb fs-lb-win', 9.5));
    }
    const dl = { N: [hg[0] - 12, RY0 + 18, 'end'], S: [hg[0] - 12, RY1 - 10, 'end'], W: [RX0 + 12, RY0 + 30, 'start'], E: [RX1 - 12, RY0 + 30, 'end'] }[cfg.door];
    out.push(lbl(dl[0], dl[1], '문', 'fs-lb fs-lb-door', 10, dl[2]));

    /* 방위 라벨 */
    out.push(lbl(CX, RY0 - 12, '北', 'fs-cmp', 11));
    out.push(lbl(CX, RY1 + 20, '南', 'fs-cmp', 11));
    out.push(lbl(RX0 - 15, CY + 4, '西', 'fs-cmp', 11));
    out.push(lbl(RX1 + 15, CY + 4, '東', 'fs-cmp', 11));

    /* 축척 */
    out.push('<line x1="' + RX0 + '" y1="' + (RY1 + 22) + '" x2="' + (RX0 + PXM) + '" y2="' + (RY1 + 22) + '" stroke="rgba(255,255,255,.3)" stroke-width="2"/>');
    out.push('<line x1="' + RX0 + '" y1="' + (RY1 + 18) + '" x2="' + RX0 + '" y2="' + (RY1 + 26) + '" stroke="rgba(255,255,255,.3)" stroke-width="1"/>');
    out.push('<line x1="' + (RX0 + PXM) + '" y1="' + (RY1 + 18) + '" x2="' + (RX0 + PXM) + '" y2="' + (RY1 + 26) + '" stroke="rgba(255,255,255,.3)" stroke-width="1"/>');
    out.push(lbl(RX0 + PXM + 14, RY1 + 26, '1m', 'fs-dim', 8.5, 'start'));

    /* 북쪽 화살표 */
    out.push('<g opacity=".5"><circle cx="' + (RX1 + 14) + '" cy="' + (RY0 - 26) + '" r="12" fill="none" stroke="rgba(255,255,255,.25)"/>' +
      '<path d="M' + (RX1 + 14) + ' ' + (RY0 - 35) + ' L' + (RX1 + 18.5) + ' ' + (RY0 - 18) + ' L' + (RX1 + 14) + ' ' + (RY0 - 22) + ' L' + (RX1 + 9.5) + ' ' + (RY0 - 18) + ' Z" fill="#ece5d6"/></g>');

    out.push('</svg>');
    return out.join('');
  }

  function josa(w, pair) { return pair ? JW.josa(w, pair) : w; }

  /* ------------------------------ HTML 조각 ------------------------------ */

  function statRow(label, value, sub) {
    return '<div class="fs-stat"><span class="k">' + label + '</span><span class="v">' + value + '</span>' + (sub ? '<span class="d">' + sub + '</span>' : '') + '</div>';
  }

  function summaryHTML(A, s) {
    return '<div class="fs-stat-row">' +
      statRow('책상 자리', WD[A.facing].ko + ' 바라보기', WD[OPP[A.facing]].ko + ' 벽에 붙임') +
      statRow('침대 머리', WD[A.bed.wall].ko, OH[WD[A.bed.wall].oh].key + '(' + OH[WD[A.bed.wall].oh].hanja + ') 기운') +
      statRow('앞 트임', A.freeM.toFixed(1) + 'm', A.freeM >= 1.2 ? '시원하게 트임' : '조금 답답함') +
      '</div>' +
      '<p class="fs-note">' + noteText(A, s) + '</p>';
  }

  function noteText(A, s) {
    const F = A.facing, back = OPP[F];
    const parts = [];
    const fel = WD[F].oh;
    const fname = fel === s.yong ? '용신' : fel === s.hee ? '희신' : '기운';
    parts.push('책상을 <b>' + WD[back].ko + ' 벽</b>에 붙이고 아이가 <b>' + WD[F].ko + '(' + WD[F].h + ')</b>을 바라보게 하세요.');
    parts.push('등 뒤가 벽이라 안정되고, 시선은 ' + (fel === s.gi ? '' : fname + '인 ') + OH[fel].key + '(' + OH[fel].hanja + ') 방향으로 열립니다.');
    if (A.door === back) parts.push('다만 지금은 <b>문이 등 뒤</b>라 문을 사선으로 볼 수 있는 벽이 더 좋습니다.');
    else if (A.door === F) parts.push('문이 정면에 있어 시선이 분산될 수 있으니, 책상 앞에 낮은 수납이나 화분으로 한 겹 가려 주세요.');
    else parts.push('문이 사선으로 보이는 자리라 들어오는 사람을 눈으로 확인할 수 있습니다.');
    return parts.join(' ');
  }

  function scoreHTML(A) {
    const v = A.score;
    const cls = v >= 85 ? 'good' : v >= 70 ? 'fair' : 'warn';
    return '<div class="fs-score ' + cls + '">' +
      '<div class="fs-score-top"><span>지금 도면 풍수 점수</span><b>' + v + '<small>/100</small></b></div>' +
      '<div class="fs-score-bar"><i style="width:' + v + '%"></i></div>' +
      '<p>' + (v >= 85 ? '아주 좋은 배치입니다. 이대로 자리를 잡아 주세요.' : v >= 70 ? '충분히 좋습니다. 아래 체크리스트에서 한 가지만 더 다듬으면 완성됩니다.' : '지금은 아이에게 아쉬운 배치입니다. 다른 벽으로 한 번만 바꿔 보세요.') + '</p></div>';
  }

  function rxHTML(A, s, X) {
    const kid = X.kid || '우리 아이';
    const F = A.facing, back = OPP[F];
    const row = function (k, v) { return '<div class="fs-rx-row"><span class="k">' + k + '</span><span class="v">' + v + '</span></div>'; };
    return '<div class="fs-rx">' +
      '<div class="fs-rx-head"><span class="seal">正運</span><div><p class="k">STUDY ROOM PRESCRIPTION</p>' +
      '<h4>' + kid + '의 공부방 처방전</h4>' +
      '<p class="s">문 = ' + WD[A.door].ko + ' · 창문 = ' + (A.window === 'none' ? '없음' : WD[A.window].ko) + ' 기준 · 인쇄해 책상 앞에 붙여 두세요</p></div></div>' +
      '<div class="fs-rx-grid">' +
      row('책상', '<b>' + WD[back].ko + ' 벽</b>에 붙이고 <b>' + WD[F].ko + '(' + WD[F].h + ')</b>을 바라보게') +
      row('의자·조명', '등 뒤는 벽, 스탠드는 ' + PAL[s.yong].names[0] + ' 계열 · 빛은 옆에서') +
      row('침대', '머리를 <b>' + WD[A.bed.wall].ko + '(' + WD[A.bed.wall].h + ')</b> 벽에, 창문 아래는 피하기') +
      row('색', '커튼 ' + PAL[s.yong].names[1] + ' · 소품 ' + PAL[s.hee].names[0] + ' · ' + OH[s.gi].key + '(' + OH[s.gi].hanja + ') 계열은 넓게 칠하지 않기') +
      row('피할 것', (WALLS.filter(function (w) { return WD[w].oh === s.gi; })[0] ? WD[WALLS.filter(function (w) { return WD[w].oh === s.gi; })[0]].ko : '방 한가운데') + '을 향해 앉기 · 문을 등지기 · 창문 아래 책상') +
      '</div></div>';
  }

  /* ------------------------------ 방위 나침반 ------------------------------ */

  const DIRS8 = [
    { ko: '북', h: '北', oh: 4 }, { ko: '북동', h: '東北', oh: 2 }, { ko: '동', h: '東', oh: 0 }, { ko: '남동', h: '東南', oh: 0 },
    { ko: '남', h: '南', oh: 1 }, { ko: '남서', h: '西南', oh: 2 }, { ko: '서', h: '西', oh: 3 }, { ko: '북서', h: '西北', oh: 3 }
  ];

  function compassSVG(s, A) {
    const C = 100, R = 74, r0 = 30;
    const out = [];
    DIRS8.forEach(function (d, i) {
      const a1 = (i * 45 - 22.5 - 90) * Math.PI / 180;
      const a2 = (i * 45 + 22.5 - 90) * Math.PI / 180;
      const pt = function (a, r) { return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
      const s1 = pt(a1, r0), s2 = pt(a1, R), s3 = pt(a2, R), s4 = pt(a2, r0);
      const path = 'M' + s1.map(function (n) { return n.toFixed(1); }).join(',') +
        'L' + s2.map(function (n) { return n.toFixed(1); }).join(',') +
        'A' + R + ',' + R + ' 0 0 1 ' + s3.map(function (n) { return n.toFixed(1); }).join(',') +
        'L' + s4.map(function (n) { return n.toFixed(1); }).join(',') +
        'A' + r0 + ',' + r0 + ' 0 0 0 ' + s1.map(function (n) { return n.toFixed(1); }).join(',') + 'Z';
      let fill = 'rgba(255,255,255,.025)', stroke = 'rgba(255,255,255,.08)', cls = '';
      if (d.oh === s.yong) { fill = 'rgba(212,175,55,.24)'; stroke = 'rgba(231,197,104,.62)'; cls = 'is-yong'; }
      else if (d.oh === s.hee) { fill = 'rgba(212,175,55,.09)'; stroke = 'rgba(212,175,55,.26)'; cls = 'is-hee'; }
      else if (d.oh === s.gi) { fill = 'rgba(176,106,88,.16)'; stroke = 'rgba(176,106,88,.42)'; cls = 'is-gi'; }
      const mid = (i * 45 - 90) * Math.PI / 180;
      const tx = C + (R - 18) * Math.cos(mid), ty = C + (R - 18) * Math.sin(mid);
      out.push('<path class="fs-cmp-seg ' + cls + '" d="' + path + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>');
      out.push('<text x="' + tx.toFixed(1) + '" y="' + (ty - 1).toFixed(1) + '" class="fs-cmp-t' + (d.oh === s.yong ? ' on' : '') + '" font-size="9.5" text-anchor="middle">' + d.ko + '</text>');
      out.push('<text x="' + tx.toFixed(1) + '" y="' + (ty + 9).toFixed(1) + '" class="fs-cmp-s" font-size="7.5" text-anchor="middle">' + OH[d.oh].key + '</text>');
    });
    // 아이가 바라보는 방향 표시
    const fi = { N: 0, E: 2, S: 4, W: 6 }[A.facing];
    const fa = (fi * 45 - 90) * Math.PI / 180;
    const fx = C + (R + 8) * Math.cos(fa), fy = C + (R + 8) * Math.sin(fa);
    const f2x = C + (R - 2) * Math.cos(fa), f2y = C + (R - 2) * Math.sin(fa);
    out.push('<line x1="' + fx.toFixed(1) + '" y1="' + fy.toFixed(1) + '" x2="' + f2x.toFixed(1) + '" y2="' + f2y.toFixed(1) + '" stroke="#f1d98f" stroke-width="2.6" stroke-linecap="round"/>');
    out.push('<circle cx="' + C + '" cy="' + C + '" r="' + r0 + '" fill="rgba(9,14,24,.92)" stroke="rgba(212,175,55,.34)"/>');
    out.push('<text x="' + C + '" y="' + (C - 3) + '" class="fs-cmp-c" font-size="12" text-anchor="middle">' + OH[s.yong].key + '(' + OH[s.yong].hanja + ')</text>');
    out.push('<text x="' + C + '" y="' + (C + 11) + '" class="fs-cmp-c2" font-size="8" text-anchor="middle">용신</text>');
    return '<svg class="fs-compass" viewBox="0 0 200 200" role="img" aria-label="사주 용신 방위 나침반">' + out.join('') + '</svg>';
  }

  function whyHTML(A, s) {
    const fEl = WD[A.facing].oh;
    const bEl = WD[A.bed.wall].oh;
    const giW = WALLS.filter(function (w) { return WD[w].oh === s.gi; })[0];
    return '<p class="small"><b>책상</b> — ' + WD[OPP[A.facing]].ko + ' 벽에 붙이고 ' + WD[A.facing].ko + '을 바라보게 한 이유는, 등 뒤를 벽으로 받치면서 시선은 ' +
      (fEl === s.yong ? '용신 ' : fEl === s.hee ? '희신 ' : '') + OH[fEl].key + '(' + OH[fEl].hanja + ')의 방향으로 열기 위해서입니다.' +
      (fEl === s.yong ? '' : s.yong === 2
        ? ' ' + OH[s.yong].key + '(' + OH[s.yong].hanja + ')' + JW.josa(OH[s.yong].key, '은/는').slice(1) + ' 방향보다 중심이 중요해, 책상을 방 한가운데 띄우지 않고 벽에 붙여 그 기운을 받칩니다.'
        : ' 용신 ' + OH[s.yong].key + '(' + OH[s.yong].hanja + ')의 ' + WD[WALLS.filter(function (w) { return WD[w].oh === s.yong; })[0]].ko + '은 문·창문 자리와 부딪혀, 이번 배치는 희신 방향으로 틀었습니다.') + '</p>' +
      '<p class="small"><b>침대</b> — 머리를 ' + WD[A.bed.wall].ko + '에 두면 잠드는 동안 ' + OH[bEl].key + '(' + OH[bEl].hanja + ') 기운을 머리로 받습니다. ' +
      (giW ? WD[giW].ko + '은 기신(忌神)의 방향이라, 그쪽을 바라보거나 머리를 두는 것은 피하는 게 좋습니다.' : '방 한가운데는 기신(忌神)의 자리라 책상을 떠 있게 두지 말고 벽에 붙이는 것이 좋습니다.') + '</p>';
  }

  function checksHTML(A, s, X) {
    const kid = X.kid || '우리 아이';
    const d = X.d || {};
    const g = d.g || { inseong: 0, siksang: 0, gwanseong: 0 };
    const oh = d.oh || [0, 0, 0, 0, 0];
    const sip1 = g.inseong >= 3 ? '인성(印星)이 강해 혼자 깊이 생각하는 시간이 긴 아이입니다. 등 뒤에서 나는 작은 소리에 특히 예민합니다.'
      : g.siksang >= 3 ? '식상(食傷)이 강해 몸이 먼저 반응하는 아이입니다. 문이 등 뒤에 있으면 공부하다 계속 돌아보게 됩니다.' : '';
    const sip2 = oh[1] >= 3 ? '화(火)가 강한 아이는 햇빛에 쉽게 달아올라 오후에 짜증이 늘어납니다.'
      : oh[4] >= 3 ? '수(水)가 강한 아이는 찬 기운에 몸이 먼저 굳습니다.' : '';
    const sip3 = g.gwanseong >= 3 ? '관성(官星)이 강해 정돈된 공간에서 마음이 잡힙니다.' : '가구가 시야를 가로지르면 집중이 자주 끊기는 아이입니다.';
    const items = [
      { n: 1, t: '문(門)을 등지지 않았나', v: A.checks[0], d: (A.checks[0].st === 'good' ? '아이가 앉아서 고개만 돌리면 문이 보입니다. 누가 들어와도 놀라지 않아 집중이 끊기지 않아요.' : '등 뒤로 문이 있으면 아이는 무의식적으로 계속 신경을 씁니다. 문이 사선으로 보이는 벽으로 책상을 옮겨 주세요.') + (sip1 ? ' ' + sip1 : '') },
      { n: 2, t: '창문(窓) — 직사광선·등 뒤 창문', v: A.checks[1], d: (A.checks[1].st === 'good' ? '빛이 옆에서 들어와 그림자가 책상 위를 가로지르지 않습니다. 눈이 편하면 집중이 오래 갑니다.' : A.checks[1].st === 'bad' ? '등 뒤 창문은 “뒤가 허하다”는 느낌을 줍니다. 커튼을 두껍게 하거나 책상만 옆 벽으로 돌려 주세요.' : '정면 창문은 오후에 눈이 부십니다. 시어 커튼으로 빛만 부드럽게 걸러 주세요.') + (sip2 ? ' ' + sip2 : '') },
      { n: 3, t: '책상 앞이 트였나 · 방 한가운데는 피했나', v: A.checks[2], d: (A.checks[2].st === 'good' ? '앞이 ' + A.freeM.toFixed(1) + 'm 열려 있어 시야가 막히지 않습니다. 책상을 벽에서 20~30cm 띄우면 더 좋습니다.' : '앞을 가로막는 가구가 있으면 답답함이 쌓입니다. 침대나 수납장을 옆으로 조금만 밀어 주세요.') + ' ' + sip3 },
      { n: 4, t: '침대 머리 — 길방위(吉方位)인가', v: A.checks[3], d: A.checks[3].st === 'good' ? '머리가 ' + WD[A.bed.wall].ko + ' 벽이라 ' + OH[s.yong].key + '(' + OH[s.yong].hanja + ') 기운을 머리로 받습니다. 잠드는 시간이 곧 회복입니다.' : A.checks[3].st === 'bad' ? '머리 아래 창문은 찬기와 소음이 그대로 들어옵니다. 창문 벽을 피해 머리를 돌려 주세요.' : '머리를 ' + WD[A.bed.wall].ko + ' 벽에 두었습니다. 구조상 옮기기 어렵다면 머리맡 쿠션을 ' + OH[s.yong].key + '(' + OH[s.yong].hanja + ') 계열로 바꿔 주세요.' },
      { n: 5, t: '대들보·거울·전자기기 — 집 구조 확인', v: { st: 'info', t: '눈으로 한 번 확인' }, d: '천장 대들보·에어컨 실외기 아래에 책상이나 베개를 두지 마세요. 거울이 책상이나 침대를 비추면 ' + kid + '의 집중이 흩어집니다. 책상 위 공기청정기·모니터는 옆으로 비켜 두세요.' }
    ];
    const icon = { good: '✓', warn: '!', bad: '!', info: 'i' };
    return '<div class="fs-check-list">' + items.map(function (it) {
      return '<div class="fs-check is-' + it.v.st + '">' +
        '<span class="fs-ck-ico">' + icon[it.v.st] + '</span>' +
        '<div class="fs-ck-body"><p class="fs-ck-t">' + it.n + '. ' + it.t + '<span class="fs-ck-v">' + it.v.t + '</span></p>' +
        '<p class="fs-ck-d">' + it.d + '</p></div></div>';
    }).join('') + '</div>';
  }

  function actionsHTML(A, s, X) {
    const kid = X.kid || '우리 아이';
    const st = X.stageKey || 'child1';
    const deskLine = st === 'baby' ? '놀이 책상과 수납을 ' + WD[OPP[A.facing]].ko + ' 벽으로' : '책상을 ' + WD[OPP[A.facing]].ko + ' 벽으로 옮기고 아이가 ' + WD[A.facing].ko + '을 보게';
    return '<div class="fs-acts">' +
      '<div class="fs-act"><span class="n">1</span><div><b>10분 — 자리 옮기기</b>' + deskLine + ' 앉혀 보세요. 책상 등받이 쪽은 벽에서 20cm만 띄웁니다.</div></div>' +
      '<div class="fs-act"><span class="n">2</span><div><b>10분 — 빛과 색 맞추기</b>스탠드는 ' + PAL[s.yong].names[0] + ' 계열, 커튼은 ' + PAL[s.hee].names[0] + ' 계열로. ' + ITEMS[s.yong].prop.split(',')[0] + ' 하나면 충분합니다.</div></div>' +
      '<div class="fs-act"><span class="n">3</span><div><b>10분 — 비우기</b>책상 위를 비우고, 아이가 좋아하는 것 하나만 남깁니다. ' + josa(kid, '이/가') + ' 스스로 고르게 하면 그 자리가 진짜 ' + (kid + '의') + ' 자리가 됩니다.</div></div>' +
      '</div>';
  }

  /* ------------------------------ 18장 ------------------------------ */

  function chapter(X) {
    const d = X.d, s = sajuOf(X), kid = X.kid || '우리 아이';
    const cfg = { door: 'W', window: 'N' };
    const A = analyze(cfg, s);
    const yongK = OH[s.yong].key, yongH = OH[s.yong].hanja;
    const yongDirW = WALLS.filter(function (w) { return WD[w].oh === s.yong; })[0];
    const giDirW = WALLS.filter(function (w) { return WD[w].oh === s.gi; })[0];

    const head =
      '<div class="ch-head"><span class="ch-num">18</span><div>' +
      '<h3 class="ch-title">우리 아이 사주 맞춤 공부방 — 풍수 배치도</h3>' +
      '<p class="ch-sub">용신(用神) 방위로 그리는 책상·침대 평면도 · 문과 창문을 눌러 바로 확인하세요</p></div></div>';

    /* 인트로 */
    const intro = '<div class="fs-intro">' +
      '<div class="fs-intro-txt">' +
      '<p class="fs-lead"><b>' + kid + '</b>의 용신(用神)은 <b>' + yongK + '(' + yongH + ')</b>입니다. ' +
      '같은 책상이라도 어느 벽에 붙이고 어느 쪽을 바라보게 하느냐에 따라 아이가 쓰는 힘이 달라집니다. ' +
      '이 장은 ' + kid + '의 사주 숫자로 <b>책상 방위·침대 머리·컬러</b>를 계산해, 실제 방 도면 위에 그려 드립니다.</p>' +
      '<div class="fs-chips">' +
      '<span class="fs-chip gold">용신 ' + yongK + '(' + yongH + ') → ' + (yongDirW ? WD[yongDirW].ko : '방의 중심') + '</span>' +
      '<span class="fs-chip">희신 ' + OH[s.hee].key + '(' + OH[s.hee].hanja + ') → ' + WD[WALLS.filter(function (w) { return WD[w].oh === s.hee; })[0] || 'S'].ko + '</span>' +
      '<span class="fs-chip dim">기신(忌神) ' + OH[s.gi].key + '(' + OH[s.gi].hanja + ') → ' + (giDirW ? WD[giDirW].ko : '방 한가운데') + '</span>' +
      '</div></div></div>';

    /* 도면 + 컨트롤 */
    const stage =
      '<div class="fs-stage">' +
      '<div class="fs-plan-card">' +
      '<div class="fs-plan-head"><span class="fs-plan-k">FLOOR PLAN</span><span class="fs-plan-t">' + kid + '의 방 · 4.0m × 3.3m 기준</span></div>' +
      '<div id="fsPlanWrap">' + planSVG(A, cfg, s, X) + '</div>' +
      '<div class="fs-legend"><span><i class="lg-yong"></i>아이가 바라보는 벽</span><span><i class="lg-gi"></i>기신(忌神) 방향</span><span><i class="lg-desk"></i>책상·의자</span><span><i class="lg-bed"></i>침대</span><span><i class="lg-win"></i>창문</span><span><i class="lg-door"></i>문 여닫이</span></div>' +
      '<div id="fsSummary">' + summaryHTML(A, s) + '</div>' +
      '</div>' +
      '<div class="fs-side">' +
      '<div class="fs-ctrl">' +
      '<div class="fs-ctrl-block"><span class="fs-ctrl-k">문(門)은 어느 쪽에 있나요</span>' +
      '<div class="fs-seg" role="group" aria-label="문 위치">' +
      '<button type="button" data-fs-door="N">위 · 북</button>' +
      '<button type="button" data-fs-door="E">오른쪽 · 동</button>' +
      '<button type="button" data-fs-door="S">아래 · 남</button>' +
      '<button type="button" data-fs-door="W" class="is-on">왼쪽 · 서</button>' +
      '</div></div>' +
      '<div class="fs-ctrl-block"><span class="fs-ctrl-k">창문(窓)은 어느 쪽에 있나요</span>' +
      '<div class="fs-seg" role="group" aria-label="창문 위치">' +
      '<button type="button" data-fs-win="N" class="is-on">위 · 북</button>' +
      '<button type="button" data-fs-win="E">오른쪽 · 동</button>' +
      '<button type="button" data-fs-win="S">아래 · 남</button>' +
      '<button type="button" data-fs-win="W">왼쪽 · 서</button>' +
      '<button type="button" data-fs-win="none">없음</button>' +
      '</div></div>' +
      '<p class="fs-ctrl-hint">버튼을 누르면 도면이 <b>바로</b> 다시 그려집니다. 지금 집 구조에 맞춰 골라 보세요.</p>' +
      '</div>' +
      '<div id="fsScore">' + scoreHTML(A) + '</div>' +
      '<div class="fs-compass-card"><span class="fs-ctrl-k">방위(方位) 나침반</span><div id="fsCompass">' + compassSVG(s, A) + '</div>' +
      '<p class="fs-cmp-note">금색 = 용신(用神) · 연한 색 = 희신(喜神) · 붉은색 = 기신(忌神)</p></div>' +
      '</div>' +
      '</div>';

    /* 사주 근거 */
    const bars = d.oh.map(function (c, i) {
      const max = Math.max(1, Math.max.apply(null, d.oh));
      return '<div class="fs-oh-row"><span class="k">' + OH[i].key + '(' + OH[i].hanja + ')</span>' +
        '<span class="bar"><i style="width:' + Math.round(c / max * 100) + '%;background:' + OH[i].color + '"></i></span>' +
        '<span class="n">' + c + '</span></div>';
    }).join('');

    const basis = '<div class="card"><h4 class="card-h"><span class="ico">🧭</span>왜 이 방위인가 — ' + kid + '의 사주로 계산한 근거</h4>' +
      '<div class="fs-basis">' +
      '<div class="fs-basis-l">' + bars +
      '<p class="small" style="margin-top:8px">' + (d.over.length ? OH[d.over[0]].key + '(' + OH[d.over[0]].hanja + ') 기운이 ' + d.oh[d.over[0]] + '개로 가장 두껍고, ' : '') +
      (d.missing.length ? OH[d.missing[0]].key + '(' + OH[d.missing[0]].hanja + ') 기운이 비어 있습니다.' : '다섯 기운이 비교적 고르게 퍼져 있습니다.') + '</p></div>' +
      '<div class="fs-basis-r">' +
      '<p>' + DIR_TEXT[s.yong] + '</p>' +
      '<div id="fsWhy">' + whyHTML(A, s) + '</div>' +
      '</div></div></div>';

    /* 럭키 컬러 */
    const pal = PAL[s.yong], palH = PAL[s.hee], palG = PAL[s.gi];
    const color = '<div class="card"><h4 class="card-h"><span class="ico">🎨</span>집중력 럭키 컬러 — 무엇을 무슨 색으로</h4>' +
      '<div class="fs-color-top">' +
      '<div class="fs-sw-group"><span class="fs-sw-k">주 색 · ' + yongK + '(' + yongH + ')</span><div class="fs-sw-row">' +
      pal.names.map(function (n, i) { return '<span class="fs-sw"><i style="background:' + pal.hex[i] + '"></i>' + n + '</span>'; }).join('') + '</div></div>' +
      '<div class="fs-sw-group"><span class="fs-sw-k">보조 · ' + OH[s.hee].key + '(' + OH[s.hee].hanja + ')</span><div class="fs-sw-row">' +
      palH.names.slice(0, 2).map(function (n, i) { return '<span class="fs-sw"><i style="background:' + palH.hex[i] + '"></i>' + n + '</span>'; }).join('') + '</div></div>' +
      '<div class="fs-sw-group"><span class="fs-sw-k">피할 색 · ' + OH[s.gi].key + '(' + OH[s.gi].hanja + ')</span><div class="fs-sw-row">' +
      palG.names.slice(0, 2).map(function (n, i) { return '<span class="fs-sw"><i style="background:' + palG.hex[i] + '"></i>' + n + '</span>'; }).join('') + '</div></div>' +
      '</div>' +
      '<table class="table fs-color-table"><thead><tr><th>자리</th><th>' + kid + '에게 맞는 색·소재</th></tr></thead><tbody>' +
      '<tr><td><b>스탠드</b></td><td>' + ITEMS[s.yong].lamp + '</td></tr>' +
      '<tr><td><b>커튼</b></td><td>' + ITEMS[s.yong].curtain + '</td></tr>' +
      '<tr><td><b>의자</b></td><td>' + ITEMS[s.yong].chair + '</td></tr>' +
      '<tr><td><b>소품</b></td><td>' + ITEMS[s.yong].prop + '</td></tr>' +
      '<tr><td><b>러그</b></td><td>' + ITEMS[s.yong].rug + '</td></tr>' +
      '</tbody></table>' +
      '<p class="small" style="margin-top:8px">' + OH[s.gi].key + '(' + OH[s.gi].hanja + ') 계열은 <b>벽지·커튼처럼 넓은 면</b>에 깔지 마세요. 소품 하나 정도는 괜찮습니다. ' +
      '색은 아이가 “나를 도와주는 색”이라고 느끼게 하는 장치입니다. ' + josa(kid, '이/가') + ' 직접 고른 소품 하나를 더하면 효과가 배가 됩니다.</p></div>';

    /* 체크리스트 */
    const checks = '<div class="card" id="fsChecksCard"><h4 class="card-h"><span class="ico">✅</span>풍수 체크리스트 5 — ' + kid + '의 사주와 함께</h4>' +
      '<p class="small">도면에서 문·창문을 바꾸면 체크 결과도 함께 바뀝니다.</p>' +
      '<div id="fsChecks">' + checksHTML(A, s, X) + '</div>' +
      '<div id="fsActions">' + actionsHTML(A, s, X) + '</div></div>';

    /* 피할 배치 */
    const avoid = '<div class="callout warn"><span class="co-h">절대 피할 배치 — ' + kid + '에게 특히 나쁜 3가지</span>' +
      '<ol class="fs-avoid">' +
      '<li><b>' + (giDirW ? WD[giDirW].ko + '을 바라보고 앉기 / 머리 두기' : '책상을 방 한가운데 띄우기') + '</b> — 기신(忌神) ' + OH[s.gi].key + '(' + OH[s.gi].hanja + ')의 방향입니다. 이쪽을 향하면 이유 없이 몸이 무겁고 집중이 짧아집니다.</li>' +
      '<li><b>문을 등지고 앉기 / 문 바로 앞에 책상</b> — 등지면 계속 뒤를 신경 쓰고, 정면에 두면 시선이 문에 붙잡힙니다. 사선이 정답입니다.</li>' +
      '<li><b>창문 아래 책상·침대 머리</b> — 찬기와 직사광선, 소음이 그대로 들어옵니다. 커튼을 두껍게 하거나 자리를 옮기세요.</li>' +
      '</ol></div>';

    const body = intro + stage + avoid + checks +
      '<div id="fsRx">' + rxHTML(A, s, X) + '</div>' +
      '<div class="fs-after">' + basis + color + '</div>' +
      '<p class="fs-foot">※ 이 배치도는 전통 풍수와 ' + kid + '의 사주 용신을 함께 읽은 제안입니다. 집 구조상 옮길 수 없는 자리가 있다면, 색·조명·소품으로 보완하는 것으로 충분합니다. 아이가 그 자리에서 편안함을 느끼는지가 가장 좋은 기준입니다.</p>';

    if (window.__k2tokens) {
      ['책상', '침대', '공부방', WD[A.facing].ko, WD[A.bed.wall].ko].forEach(function (t) { window.__k2tokens.push(t); });
    }

    return '<section class="chapter" id="ch18">' + head + '<div class="ch-body">' + body + '</div></section>';
  }

  /* ------------------------------ 마운트 ------------------------------ */

  function mount(root) {
    if (!root) return;
    const X = window.__KIDS2_X;   // build()가 넘겨 준 컨텍스트
    if (!X) return;
    const s = sajuOf(X);
    const st = { door: 'W', window: 'N' };

    function render() {
      const A = analyze(st, s);
      const pw = root.querySelector('#fsPlanWrap');
      if (pw) pw.innerHTML = planSVG(A, st, s, X);
      const sm = root.querySelector('#fsSummary');
      if (sm) sm.innerHTML = summaryHTML(A, s);
      const sc = root.querySelector('#fsScore');
      if (sc) sc.innerHTML = scoreHTML(A);
      const cp = root.querySelector('#fsCompass');
      if (cp) cp.innerHTML = compassSVG(s, A);
      const wh = root.querySelector('#fsWhy');
      if (wh) wh.innerHTML = whyHTML(A, s);
      const ck = root.querySelector('#fsChecks');
      if (ck) ck.innerHTML = checksHTML(A, s, X);
      const ac = root.querySelector('#fsActions');
      if (ac) ac.innerHTML = actionsHTML(A, s, X);
      const rx = root.querySelector('#fsRx');
      if (rx) rx.innerHTML = rxHTML(A, s, X);
    }

    root.querySelectorAll('[data-fs-door]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.door = b.dataset.fsDoor;
        root.querySelectorAll('[data-fs-door]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        render();
      });
    });
    root.querySelectorAll('[data-fs-win]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.window = b.dataset.fsWin;
        root.querySelectorAll('[data-fs-win]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        render();
      });
    });
  }

  window.KIDS2_STUDYROOM = { chapter: chapter, mount: mount, analyze: analyze, sajuOf: sajuOf, planSVG: planSVG };
})();
