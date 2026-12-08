/* 운명사주 정운 자미두수(紫微斗數) 12궁 명반 엔진
 * ------------------------------------------------------------------
 * 삼합파(三合派) 전통 안성법을 그대로 구현한 순수 JS.
 *  - 음력 생년 간지(생년월 기준) · 오호둔월법(五虎遁) 궁 천간
 *  - 명궁(命宮)·신궁(身宮), 12궁 배치(명궁에서 역행)
 *  - 오행국(五行局) — 명궁 간지의 납음(納音) 오행
 *  - 자미성 기법으로 14주성 배치, 천부성 계열 8성
 *  - 좌보·우필·문창·문곡·천괴·천월·녹존·경양·타라·화성·영성·지공·지겁 등 보조성
 *  - 생년 천간 사화(化祿·化權·化科·化忌)
 *  - 묘왕리함(廟旺利陷) 밝기, 10년 대한(大限), 명주(命主)·신주(身主)
 * 외부 의존성 없음. 브라우저 file:// 에서 그대로 동작한다.
 *
 * 입력은 모두 '음력' 기준이다. 양력→음력 변환은 engine.js(SajuEngine.lunar)가
 * KASI 음양력 데이터로 처리하고, 이 모듈은 음력 연·월·일·시지만 받는다.
 * (음력 윤달은 윤달을 그 달로 본다 — 三合派 통용. 윤달 15일 이후를 다음 달로
 *  보는 派도 있어 화면에 안내 문구를 함께 표기한다.)
 */
(function (global) {
  'use strict';

  /* ============================ 기본 상수 ============================ */

  const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const STEMS_K = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  const STEM_OH = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  const STEM_YANG = [true, false, true, false, true, false, true, false, true, false];

  const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const BRANCHES_K = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  const BRANCH_OH = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];

  const OH = ['목', '화', '토', '금', '수'];

  // 12궁 — 명궁에서 逆行 순서
  const PALACE_ORDER = [
    { key: 'myeong', ko: '명궁', hanja: '命宮', tag: '命' },
    { key: 'hyeongje', ko: '형제궁', hanja: '兄弟宮', tag: '兄' },
    { key: 'bubu', ko: '부부궁', hanja: '夫妻宮', tag: '夫' },
    { key: 'janyeo', ko: '자녀궁', hanja: '子女宮', tag: '子' },
    { key: 'jaebaek', ko: '재백궁', hanja: '財帛宮', tag: '財' },
    { key: 'jilaek', ko: '질액궁', hanja: '疾厄宮', tag: '疾' },
    { key: 'cheoni', ko: '천이궁', hanja: '遷移宮', tag: '遷' },
    { key: 'nobok', ko: '노복궁', hanja: '奴僕宮', tag: '奴' },
    { key: 'gwanrok', ko: '관록궁', hanja: '官祿宮', tag: '官' },
    { key: 'jeontaek', ko: '전택궁', hanja: '田宅宮', tag: '田' },
    { key: 'bokdeok', ko: '복덕궁', hanja: '福德宮', tag: '福' },
    { key: 'bumo', ko: '부모궁', hanja: '父母宮', tag: '父' },
  ];

  /* 14주성 */
  const MAJOR_STARS = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞',
    '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍'];

  const STAR_KO = {
    紫微: '자미', 天機: '천기', 太陽: '태양', 武曲: '무곡', 天同: '천동', 廉貞: '염정',
    天府: '천부', 太陰: '태음', 貪狼: '탐랑', 巨門: '거문', 天相: '천상', 天梁: '천량',
    七殺: '칠살', 破軍: '파군',
    左輔: '좌보', 右弼: '우필', 文昌: '문창', 文曲: '문곡', 天魁: '천괴', 天鉞: '천월',
    祿存: '녹존', 擎羊: '경양', 陀羅: '타라', 火星: '화성', 鈴星: '영성',
    地空: '지공', 地劫: '지겁', 天馬: '천마',
    紅鸞: '홍란', 天喜: '천희', 天刑: '천형', 天姚: '천요', 咸池: '함지', 華蓋: '화개',
    孤辰: '고진', 寡宿: '과숙', 天德: '천덕', 月德: '월덕', 三台: '삼대', 八座: '팔좌',
    恩光: '은광', 天貴: '천귀', 台輔: '태보', 封誥: '봉각', 龍池: '용지', 鳳閣: '봉각2',
    天哭: '천곡', 天虛: '천허', 破碎: '쇄쇄', 蜚廉: '비렴', 天官: '천관', 天福: '천복',
    天廚: '천주', 天壽: '천수', 天才: '천재', 解神: '해신', 天空: '천공', 陰煞: '음살',
    天傷: '천상', 天使: '천사', 天巫: '천오', 天月: '천월2', 旬空: '순공', 截空: '절공',
    年解: '년해', 空亡: '공망',
  };

  /* 밝기: 子丑寅卯辰巳午未申酉戌亥 순서. '-' 는 밝기 표기 없음 */
  const BRIGHTNESS = {
    紫微: '平廟旺旺得旺廟廟旺旺得旺',
    天機: '廟陷得旺利平廟陷得旺利平',
    太陽: '陷不旺廟旺旺旺得得平不陷',
    武曲: '旺廟得利廟平旺廟得利廟平',
    天同: '旺不利平平廟陷不旺平平廟',
    廉貞: '平利廟平利陷平利廟平利陷',
    天府: '廟廟廟得廟得旺廟得旺廟得',
    太陰: '廟廟旺陷陷陷不不利旺旺廟',
    貪狼: '旺廟平利廟陷旺廟平利廟陷',
    巨門: '旺不廟廟陷旺旺不廟廟陷旺',
    天相: '廟廟廟陷得得廟得廟陷得得',
    天梁: '廟旺廟廟廟陷廟旺陷得廟陷',
    七殺: '旺廟廟旺廟平旺廟廟旺廟平',
    破軍: '廟旺得陷旺平廟旺得陷旺平',
    擎羊: '陷廟-陷廟-陷廟-陷廟-',
    陀羅: '-廟陷-廟陷-廟陷-廟陷-',
    火星: '陷得廟利陷得廟利陷得廟利',
    鈴星: '陷得-利陷-廟利-得廟-',
    文昌: '-廟--得--利--陷-',
    文曲: '-廟--得--旺--陷-',
  };

  // 밝기 한자 → 등급(강도)
  const BRIGHTNESS_RANK = { 廟: 6, 旺: 5, 得: 4, 利: 3, 平: 2, 不: 1, 陷: 0 };

  /* 사화 — 생년 천간별 [祿, 權, 科, 忌] */
  const MUTAGEN = [
    ['廉貞', '破軍', '武曲', '太陽'], // 甲
    ['天機', '天梁', '紫微', '太陰'], // 乙
    ['天同', '天機', '文昌', '廉貞'], // 丙
    ['太陰', '天同', '天機', '巨門'], // 丁
    ['貪狼', '太陰', '右弼', '天機'], // 戊
    ['武曲', '貪狼', '天梁', '文曲'], // 己
    ['太陽', '武曲', '太陰', '天同'], // 庚
    ['巨門', '太陽', '文曲', '文昌'], // 辛
    ['天梁', '紫微', '左輔', '武曲'], // 壬
    ['破軍', '巨門', '太陰', '貪狼'], // 癸
  ];
  const MUTAGEN_KEYS = ['祿', '權', '科', '忌'];

  /* 납음오행 — 60갑자 순 30쌍 (갑자·을축부터) */
  const NAYIN_OH = [
    '금', '화', '목', '토', '금', '화', '수', '토', '금', '목',
    '수', '토', '화', '목', '수', '금', '화', '목', '토', '금',
    '화', '수', '토', '금', '목', '수', '토', '화', '목', '수',
  ];

  /* 오행 → 국 */
  const JU_INFO = {
    수: { num: 2, hanja: '水二局', ko: '수2국' },
    목: { num: 3, hanja: '木三局', ko: '목3국' },
    금: { num: 4, hanja: '金四局', ko: '금4국' },
    토: { num: 5, hanja: '土五局', ko: '토5국' },
    화: { num: 6, hanja: '火六局', ko: '화6국' },
  };

  /* 명주 · 신주 */
  const SOUL_BY_MING = ['貪狼', '巨門', '祿存', '文曲', '廉貞', '武曲',
    '破軍', '武曲', '廉貞', '文曲', '祿存', '巨門'];
  const BODY_BY_YEAR = ['火星', '天相', '天梁', '天同', '文昌', '天機',
    '火星', '天相', '天梁', '天同', '文昌', '天機'];

  /* ============================ 유틸 ============================ */

  function mod(n, m) { return ((n % m) + m) % m; }

  function branchGanji(idx) { return BRANCHES[idx]; }

  /** 五虎遁 — 생년 천간으로 寅宮 천간을 정하고 12궁 천간을 채운다 */
  function palaceStems(yearStem) {
    const tiger = mod((yearStem % 5) * 2 + 2, 10); // 甲己→丙, 乙庚→戊, 丙辛→庚, 丁壬→壬, 戊癸→甲
    const out = new Array(12);
    for (let b = 0; b < 12; b++) out[b] = mod(tiger + mod(b - 2, 12), 10);
    return out;
  }

  /** 60갑자 index (stem, branch) */
  function ganjiIndex(stem, branch) {
    for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
    return -1;
  }

  /** 납음 오행 (목화토금수) */
  function nayinOhOf(stem, branch) {
    const gi = ganjiIndex(stem, branch);
    if (gi < 0) return null;
    return NAYIN_OH[Math.floor(gi / 2)];
  }

  /** 자미성 위치: 오행국수와 음력 생일 */
  function ziweiPos(juNum, day) {
    const q = Math.ceil(day / juNum);      // 몫(보정)
    let r = juNum * q - day;               // 여(餘)
    let pos = mod(2 + (q - 1), 12);        // 寅宮에서 (몫-1)칸 순행
    if (r > 0) {
      if (r % 2 === 1) pos = mod(pos - r, 12); // 홀수면 역행
      else pos = mod(pos + r, 12);             // 짝수면 순행
    }
    return pos;
  }

  /* ============================ 보조성 배치 ============================ */

  const SAMHAP_GROUP = (function () {
    // 연지 삼합국: 0=신자진(수), 1=인오술(화), 2=사유축(금), 3=해묘미(목)
    const g = new Array(12);
    [8, 0, 4].forEach(function (b) { g[b] = 0; });
    [2, 6, 10].forEach(function (b) { g[b] = 1; });
    [5, 9, 1].forEach(function (b) { g[b] = 2; });
    [11, 3, 7].forEach(function (b) { g[b] = 3; });
    return g;
  })();

  // 화성·영성 시작 위치 (연지 삼합국별, 子時 기준)
  const HUOXING_START = [2, 1, 3, 9];  // 신자진→寅, 인오술→丑, 사유축→卯, 해묘미→酉
  const LINGXING_START = [10, 3, 10, 10]; // 신자진·사유축·해묘미→戌, 인오술→卯

  // 녹존 (생년 천간별)
  const LUCUN = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0]; // 갑인 을묘 병사 정오 무사 기오 경신 신유 임해 계자

  // 천괴·천월 (생년 천간별)
  const TIANKUI = [1, 0, 11, 11, 1, 0, 1, 6, 3, 3]; // 갑축 을자 병해 정해 무축 기자 경축 신오 임묘 계묘
  const TIANYUE = [7, 8, 9, 9, 7, 8, 7, 2, 5, 5];   // 갑미 을신 병유 정유 무미 기신 경미 신인 임사 계사

  // 천마 (연지 삼합국별)
  const TIANMA = [2, 8, 11, 5]; // 신자진→寅, 인오술→申, 사유축→亥, 해묘미→巳

  function placeStars(ctx) {
    const st = {}; // 이름 → 궁 index
    const hour = ctx.hour;
    const month = ctx.month;
    const day = ctx.day;
    const yBranch = ctx.yearBranch;
    const yStem = ctx.yearStem;

    st['左輔'] = mod(4 + (month - 1), 12);
    st['右弼'] = mod(10 - (month - 1), 12);
    st['文昌'] = mod(10 - hour, 12);
    st['文曲'] = mod(4 + hour, 12);
    st['天魁'] = TIANKUI[yStem];
    st['天鉞'] = TIANYUE[yStem];
    st['祿存'] = LUCUN[yStem];
    st['擎羊'] = mod(st['祿存'] + 1, 12);
    st['陀羅'] = mod(st['祿存'] - 1, 12);
    st['火星'] = mod(HUOXING_START[SAMHAP_GROUP[yBranch]] + hour, 12);
    st['鈴星'] = mod(LINGXING_START[SAMHAP_GROUP[yBranch]] + hour, 12);
    st['地空'] = mod(11 - hour, 12);
    st['地劫'] = mod(11 + hour, 12);
    st['天馬'] = TIANMA[SAMHAP_GROUP[yBranch]];

    st['紅鸞'] = mod(3 - yBranch, 12);
    st['天喜'] = mod(st['紅鸞'] + 6, 12);
    st['天刑'] = mod(9 + (month - 1), 12);
    st['天姚'] = mod(1 + (month - 1), 12);

    // 연지 삼합 기준 화개(華蓋)·함지(咸池)
    st['華蓋'] = [4, 10, 1, 7][SAMHAP_GROUP[yBranch]];
    st['咸池'] = [9, 3, 6, 0][SAMHAP_GROUP[yBranch]];

    // 고진·과숙 (연지 방위)
    const quad = Math.floor(mod(yBranch + 1, 12) / 3); // 0=해자축 1=인묘진 2=사오미 3=신유술
    st['孤辰'] = [2, 5, 8, 11][quad];
    st['寡宿'] = [10, 1, 4, 7][quad];

    st['天德'] = mod(9 + yBranch, 12);
    st['月德'] = mod(5 + yBranch, 12);

    st['三台'] = mod(st['左輔'] + day - 1, 12);
    st['八座'] = mod(st['右弼'] - (day - 1), 12);
    st['恩光'] = mod(st['文昌'] + day - 2, 12);
    st['天貴'] = mod(st['文曲'] + day - 2, 12);
    st['台輔'] = mod(6 + hour, 12);        // 午宮 起 子時 順行
    st['封誥'] = mod(2 + hour, 12);        // 寅宮 起 子時 順行
    st['龍池'] = mod(4 + yBranch, 12);     // 辰宮 起 子年 順行
    st['鳳閣'] = mod(10 - yBranch, 12);    // 戌宮 起 子年 逆行
    st['天哭'] = mod(6 - yBranch, 12);
    st['天虛'] = mod(6 + yBranch, 12);

    const POSHU = { 子: 5, 午: 5, 卯: 5, 酉: 5, 寅: 9, 申: 9, 巳: 9, 亥: 9, 辰: 1, 戌: 1, 丑: 1, 未: 1 };
    st['破碎'] = POSHU[BRANCHES[yBranch]];

    // 천관·천복 (생년 천간)
    const TG = [7, 4, 5, 2, 3, 9, 11, 9, 10, 6];
    const TF = [9, 8, 0, 11, 3, 2, 6, 5, 6, 5]; // 갑유 을신 병자 정해 무묘 기인 경오 신사 임오 계사
    st['天官'] = TG[yStem];
    st['天福'] = TF[yStem];

    // 천주(天廚)·천수(天壽)·천재(天才)
    const TC = [5, 6, 0, 5, 6, 8, 2, 6, 9, 11]; // 갑사 을오 병자 정사 무오 기신 경인 신오 임유 계해
    st['天廚'] = TC[yStem];
    st['天壽'] = mod(2 + yBranch + (month - 1) + hour, 12); // 寅起子年 順 → 生月 → 生時
    st['天才'] = mod(ctx.ming + yBranch, 12);   // 命宮에서 生年支까지 順行

    // 천오(天巫)·해신(解神)·음살(陰煞) — 생월 기준
    st['天巫'] = [5, 8, 2, 11][(month - 1) % 4];
    st['解神'] = mod(8 + 2 * Math.floor((month - 1) / 2), 12);
    st['陰煞'] = mod(2 - 2 * (month - 1), 12);

    // 천상은 노복궁, 천사는 질액궁 (命宮 기준 +5 / +7)
    st['天傷'] = mod(ctx.ming + 5, 12);
    st['天使'] = mod(ctx.ming + 7, 12);

    return st;
  }

  /* ============================ 명반 계산 ============================ */

  /**
   * @param {object} o
   *  lunarYear, lunarMonth(1~12), lunarDay(1~30), isLeap(bool),
   *  hour(0~11 지지 index), gender('남'|'여'), hourKnown(bool), birthYear(양력 연도)
   */
  function computeChart(o) {
    const lunarYear = o.lunarYear;
    const month = o.lunarMonth;
    const day = o.lunarDay;
    const hour = o.hour;

    // 윤달 보정 — 三合派 전통: 윤달 15일까지는 그 달, 16일부터는 다음 달로 본다.
    const leapSplit = o.leapSplit !== false;
    let effMonth = month;
    let leapAdjusted = false;
    if (o.isLeap && leapSplit && day > 15) {
      effMonth = month === 12 ? 1 : month + 1;
      leapAdjusted = true;
    }

    const yGanji = mod(lunarYear - 4, 60);
    const yearStem = yGanji % 10;
    const yearBranch = yGanji % 12;

    // 명궁·신궁 — 寅宮 起 正月, 생월까지 순행 후 생시까지 역행(명)/순행(신)
    const ming = mod(2 + (effMonth - 1) - hour, 12);
    const shen = mod(2 + (effMonth - 1) + hour, 12);

    const stems = palaceStems(yearStem);
    const mingStem = stems[ming];

    // 오행국 — 명궁 간지의 납음
    const mingOh = nayinOhOf(mingStem, ming);
    const ju = JU_INFO[mingOh];

    // 자미성 → 14주성
    const zw = ziweiPos(ju.num, day);
    const starPos = {};
    starPos['紫微'] = zw;
    starPos['天機'] = mod(zw - 1, 12);
    starPos['太陽'] = mod(zw - 3, 12);
    starPos['武曲'] = mod(zw - 4, 12);
    starPos['天同'] = mod(zw - 5, 12);
    starPos['廉貞'] = mod(zw - 8, 12);
    const tianfu = mod(4 - zw, 12);
    starPos['天府'] = tianfu;
    starPos['太陰'] = mod(tianfu + 1, 12);
    starPos['貪狼'] = mod(tianfu + 2, 12);
    starPos['巨門'] = mod(tianfu + 3, 12);
    starPos['天相'] = mod(tianfu + 4, 12);
    starPos['天梁'] = mod(tianfu + 5, 12);
    starPos['七殺'] = mod(tianfu + 6, 12);
    starPos['破軍'] = mod(tianfu + 10, 12);

    // 보조성
    const auxPos = placeStars({ hour: hour, month: effMonth, day: day, yearStem: yearStem, yearBranch: yearBranch, ming: ming });

    // 사화
    const mut = MUTAGEN[yearStem];
    const mutagenByStar = {};
    mut.forEach(function (star, i) { mutagenByStar[star] = MUTAGEN_KEYS[i]; });

    // 12궁
    const palacesByBranch = [];
    for (let b = 0; b < 12; b++) palacesByBranch.push(null);

    const forward = (STEM_YANG[yearStem] && o.gender !== '여') || (!STEM_YANG[yearStem] && o.gender === '여');
    const bigStart = ju.num;

    PALACE_ORDER.forEach(function (p, k) {
      const b = mod(ming - k, 12);
      const majors = [];
      const minors = [];
      const adverbs = [];

      MAJOR_STARS.forEach(function (s) {
        if (starPos[s] !== b) return;
        majors.push({
          name: s, ko: STAR_KO[s],
          brightness: brightnessOf(s, b),
          mutagen: mutagenByStar[s] || null,
        });
      });

      // 보조성 분류 — 주성과 함께 표시하는 주요 보조성 / 잔성
      const MAIN_AUX = ['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞', '祿存', '擎羊', '陀羅', '火星', '鈴星', '地空', '地劫', '天馬'];
      const ADV_AUX = ['紅鸞', '天喜', '天刑', '天姚', '咸池', '華蓋', '孤辰', '寡宿', '天德', '月德',
        '三台', '八座', '恩光', '天貴', '台輔', '封誥', '龍池', '鳳閣', '天哭', '天虛',
        '破碎', '天官', '天福', '天廚', '天壽', '天才', '解神', '陰煞', '天巫', '天傷', '天使'];

      MAIN_AUX.forEach(function (s) {
        if (auxPos[s] !== b) return;
        minors.push({
          name: s, ko: STAR_KO[s], mutagen: mutagenByStar[s] || null,
          brightness: brightnessOf(s, b),
        });
      });
      ADV_AUX.forEach(function (s) {
        if (auxPos[s] !== b) return;
        adverbs.push({ name: s, ko: STAR_KO[s], mutagen: mutagenByStar[s] || null });
      });

      palacesByBranch[b] = {
        branch: b,
        branchHanja: BRANCHES[b],
        branchKo: BRANCHES_K[b],
        stem: stems[b],
        stemHanja: STEMS[stems[b]],
        stemKo: STEMS_K[stems[b]],
        ganji: STEMS[stems[b]] + BRANCHES[b],
        ganjiKo: STEMS_K[stems[b]] + BRANCHES_K[b],
        palace: p,
        order: k,
        isMing: k === 0,
        isShen: b === shen,
        majors: majors,
        minors: minors,
        adverbs: adverbs,
        decadal: {
          from: bigStart + 10 * k,
          to: bigStart + 10 * k + 9,
          yearsFrom: (o.birthYear || 0) + bigStart + 10 * k - 1,
          yearsTo: (o.birthYear || 0) + bigStart + 10 * k + 8,
        },
      };
    });

    // 대한 진행 순서 (명궁 → 형제(역)/부모(순))
    const decadalOrder = [];
    for (let k = 0; k < 12; k++) {
      // 순행(陽男陰女)은 父母宮 방향(지지 +1), 역행은 兄弟宮 방향(지지 -1)
      const b = forward ? mod(ming + k, 12) : mod(ming - k, 12);
      decadalOrder.push(b);
    }
    // 각 궁의 대한 순번 재계산 (진행 방향에 맞춰)
    decadalOrder.forEach(function (b, i) {
      palacesByBranch[b].decadal = {
        from: bigStart + 10 * i,
        to: bigStart + 10 * i + 9,
        yearsFrom: (o.birthYear || 0) + bigStart + 10 * i - 1,
        yearsTo: (o.birthYear || 0) + bigStart + 10 * i + 8,
      };
      palacesByBranch[b].decadalIndex = i;
    });

    const curAge = o.currentYear && o.birthYear ? (o.currentYear - o.birthYear + 1) : null;

    return {
      input: {
        lunarYear: lunarYear, lunarMonth: month, lunarDay: day, isLeap: !!o.isLeap,
        effMonth: effMonth, leapAdjusted: leapAdjusted,
        hour: hour, hourKnown: o.hourKnown !== false, gender: o.gender,
        birthYear: o.birthYear || null,
      },
      year: {
        stem: yearStem, branch: yearBranch,
        hanja: STEMS[yearStem] + BRANCHES[yearBranch],
        ko: STEMS_K[yearStem] + BRANCHES_K[yearBranch],
        yang: STEM_YANG[yearStem],
      },
      ming: {
        branch: ming, hanja: BRANCHES[ming], ko: BRANCHES_K[ming],
        stem: mingStem, ganji: STEMS[mingStem] + BRANCHES[ming], ganjiKo: STEMS_K[mingStem] + BRANCHES_K[ming],
      },
      shen: { branch: shen, hanja: BRANCHES[shen], ko: BRANCHES_K[shen], sameAsMing: shen === ming },
      ju: { oh: mingOh, num: ju.num, hanja: ju.hanja, ko: ju.ko },
      soul: { name: SOUL_BY_MING[ming], ko: STAR_KO[SOUL_BY_MING[ming]] },
      body: { name: BODY_BY_YEAR[yearBranch], ko: STAR_KO[BODY_BY_YEAR[yearBranch]] },
      ziwei: { branch: zw, hanja: BRANCHES[zw], ko: BRANCHES_K[zw] },
      mutagen: {
        lu: { star: mut[0], ko: STAR_KO[mut[0]], branch: starPos[mut[0]] !== undefined ? starPos[mut[0]] : auxPos[mut[0]] },
        quan: { star: mut[1], ko: STAR_KO[mut[1]], branch: starPos[mut[1]] !== undefined ? starPos[mut[1]] : auxPos[mut[1]] },
        ke: { star: mut[2], ko: STAR_KO[mut[2]], branch: starPos[mut[2]] !== undefined ? starPos[mut[2]] : auxPos[mut[2]] },
        ji: { star: mut[3], ko: STAR_KO[mut[3]], branch: starPos[mut[3]] !== undefined ? starPos[mut[3]] : auxPos[mut[3]] },
      },
      decadal: { start: bigStart, forward: forward, curAge: curAge },
      palaces: palacesByBranch,     // branch index 순 (0=子 … 11=亥)
      palaceList: PALACE_ORDER.map(function (p, k) { return palacesByBranch[mod(ming - k, 12)]; }),
      stars: { major: starPos, aux: auxPos },
    };
  }

  function brightnessOf(star, branch) {
    const row = BRIGHTNESS[star];
    if (!row) return null;
    const ch = row.charAt(branch);
    if (!ch || ch === '-') return null;
    return { hanja: ch, rank: BRIGHTNESS_RANK[ch] };
  }

  /* ============================ 화면 배치 좌표 ============================ */

  // 전통 명반: 사·오·미·신 상단 / 진·유 좌우 / 인·술 좌우 / 축·자·해 하단
  const GRID_POS = {
    5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4],
    9: [2, 4], 10: [3, 4],
    11: [4, 4], 0: [4, 3], 1: [4, 2], 2: [4, 1],
    3: [3, 1], 4: [2, 1],
  };

  global.ZiweiEngine = {
    computeChart: computeChart,
    brightnessOf: brightnessOf,
    ziweiPos: ziweiPos,
    palaceStems: palaceStems,
    nayinOhOf: nayinOhOf,
    GRID_POS: GRID_POS,
    tables: {
      STEMS: STEMS, STEMS_K: STEMS_K, BRANCHES: BRANCHES, BRANCHES_K: BRANCHES_K,
      PALACE_ORDER: PALACE_ORDER, MAJOR_STARS: MAJOR_STARS, STAR_KO: STAR_KO,
      BRIGHTNESS: BRIGHTNESS, MUTAGEN: MUTAGEN, JU_INFO: JU_INFO,
      SOUL_BY_MING: SOUL_BY_MING, BODY_BY_YEAR: BODY_BY_YEAR,
    },
  };
})(window);
