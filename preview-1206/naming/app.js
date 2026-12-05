/* 정운 성명학 · 작명·네이밍 분석기
 * 한글 음령오행(초성) + 한자 원획 4격(원·형·이·정) + 사주 용신 보완으로 이름을 채점한다. */
(function () {
  'use strict';
  const J = window.JW, E = J.E;

  const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const CHO_OH = {
    'ㄱ': '목', 'ㄲ': '목', 'ㅋ': '목',
    'ㄴ': '화', 'ㄷ': '화', 'ㄸ': '화', 'ㄹ': '화', 'ㅌ': '화',
    'ㅁ': '토', 'ㅂ': '토', 'ㅃ': '토', 'ㅍ': '토',
    'ㅅ': '금', 'ㅆ': '금', 'ㅈ': '금', 'ㅉ': '금', 'ㅊ': '금',
    'ㅇ': '수', 'ㅎ': '수',
  };
  const SAENG = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
  const GEUK = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };

  /* ---------- 81수리 ---------- */
  const SU = {
    1: ['태초격', '대길', '모든 것의 시작. 새 일을 열고 이름을 세우는 힘.'],
    2: ['분리격', '흉', '나뉘고 흩어지기 쉬워 끝맺음이 약함.'],
    3: ['명예격', '대길', '지혜와 명예. 사람을 이끄는 자리.'],
    4: ['부정격', '흉', '노력에 비해 결실이 적고 마음고생이 많음.'],
    5: ['성공격', '대길', '음양이 조화되어 하는 일마다 문이 열림.'],
    6: ['계승격', '길', '조상·부모의 덕을 이어받아 안정됨.'],
    7: ['독립격', '길', '강한 의지로 스스로 길을 엶.'],
    8: ['개물격', '길', '끈기와 인내로 뜻을 이룸.'],
    9: ['궁박격', '흉', '재주는 있으나 때를 만나지 못해 막힘.'],
    10: ['공허격', '흉', '채우기 어려운 빈 그릇. 큰 욕심은 해로움.'],
    11: ['신성격', '대길', '새로이 이루고 뻗어 나가는 힘.'],
    12: ['박약격', '흉', '의지가 약해 중도에 흔들리기 쉬움.'],
    13: ['지모격', '대길', '지혜와 재치로 난관을 푸는 두뇌.'],
    14: ['이산격', '흉', '가족·재물이 흩어지기 쉬움.'],
    15: ['통솔격', '대길', '덕과 함께 사람을 거느리는 힘.'],
    16: ['덕망격', '대길', '넓은 마음으로 신뢰를 얻음.'],
    17: ['건창격', '길', '굳은 의지로 어려움을 뚫음.'],
    18: ['발전격', '길', '뜻을 세우면 끝까지 밀고 나감.'],
    19: ['고난격', '흉', '재능이 있어도 장애가 많음.'],
    20: ['허망격', '흉', '기대가 어긋나기 쉬움. 안정을 먼저.'],
    21: ['두령격', '대길', '우두머리로 서는 기운. 독립·창업에 강함.'],
    22: ['중절격', '흉', '중간에 꺾이기 쉬워 마무리가 약함.'],
    23: ['융창격', '대길', '해가 떠오르듯 왕성해짐.'],
    24: ['축재격', '대길', '재물을 모으고 지키는 힘.'],
    25: ['안강격', '길', '재주가 뛰어나고 몸과 마음이 편안함.'],
    26: ['변괴격', '흉', '영웅도 시련을 겪는 파란의 수.'],
    27: ['대인격', '중', '중도에 꺾이는 수. 강한 자극은 역효과.'],
    28: ['파란격', '흉', '호걸의 기상이나 파란이 많음.'],
    29: ['성공격', '대길', '지혜와 재물이 함께 오름.'],
    30: ['부몽격', '중', '길흉이 반반. 마음가짐이 결과를 가름.'],
    31: ['융창격', '대길', '지혜와 용기가 함께하여 크게 이룸.'],
    32: ['순풍격', '대길', '귀인의 도움으로 순조롭게 풀림.'],
    33: ['승천격', '대길', '기운이 하늘에 오르듯 왕성함.'],
    34: ['파멸격', '흉', '재앙과 손실이 겹치기 쉬움.'],
    35: ['태평격', '길', '온화하고 평탄한 학자·예술의 수.'],
    36: ['영웅격', '중', '의협심은 강하나 파란이 따름.'],
    37: ['인덕격', '대길', '덕으로 사람을 얻고 일이 이루어짐.'],
    38: ['문예격', '길', '예술·학문에서 빛을 봄.'],
    39: ['장성격', '대길', '권위와 지혜로 큰 자리에 오름.'],
    40: ['무상격', '흉', '재주와 의지는 있으나 변화가 많음.'],
    41: ['대공격', '대길', '덕망과 능력을 겸비해 큰 공을 세움.'],
    42: ['고행격', '흉', '재주가 있어도 고생이 많음.'],
    43: ['산재격', '흉', '재물이 모였다 흩어지기 쉬움.'],
    44: ['마장격', '흉', '마음의 장애와 구설이 따름.'],
    45: ['대지격', '대길', '지혜와 순풍으로 뜻을 이룸.'],
    46: ['부지격', '흉', '어려움이 겹쳐 뜻을 펴기 어려움.'],
    47: ['출세격', '대길', '꽃이 피듯 이름을 떨침.'],
    48: ['유덕격', '대길', '덕과 지혜로 사람을 이끎.'],
    49: ['변화격', '흉', '길흉의 변화가 심해 마음이 편치 않음.'],
    50: ['불행격', '흉', '한 번 성했다가 쇠하기 쉬움.'],
    51: ['성쇠격', '중', '성함과 쇠함이 번갈아 옴.'],
    52: ['능직격', '대길', '앞을 내다보는 힘으로 큰일을 이룸.'],
    53: ['내허격', '흉', '겉은 화려하나 속이 비기 쉬움.'],
    54: ['신고격', '흉', '고생은 많으나 결실이 적음.'],
    55: ['미달격', '중', '겉은 좋으나 끝이 약함.'],
    56: ['한탄격', '흉', '뜻은 크나 힘이 모자람.'],
    57: ['노력격', '길', '한 번의 고비를 넘으면 크게 이름.'],
    58: ['후영격', '길', '먼저 고생하고 뒤에 영화를 봄.'],
    59: ['재화격', '흉', '의지가 약해 재앙에 흔들림.'],
    60: ['동요격', '흉', '중심이 흔들려 방향을 잃기 쉬움.'],
    61: ['영화격', '길', '명예와 재물이 함께 따름.'],
    62: ['고독격', '흉', '외롭고 신용을 잃기 쉬움.'],
    63: ['순성격', '대길', '만사가 순조롭게 이루어짐.'],
    64: ['침체격', '흉', '뜻이 있어도 막혀 펴지 못함.'],
    65: ['퇴성격', '흉', '한창때가 지나 기울기 쉬움.'],
    66: ['우매격', '흉', '진퇴가 어려워 고생함.'],
    67: ['천복격', '대길', '하늘의 복으로 하는 일이 통함.'],
    68: ['창업격', '대길', '새로 일으켜 크게 이룸.'],
    69: ['정지격', '흉', '움직이지 못해 답답함.'],
    70: ['공허격', '흉', '기운이 흩어져 이루기 어려움.'],
    71: ['무력격', '흉', '속뜻과 겉이 달라 힘이 없음.'],
    72: ['후곤격', '흉', '먼저는 좋으나 뒤에 어려움.'],
    73: ['평길격', '길', '평탄하고 복이 따르는 수.'],
    74: ['의매격', '흉', '지혜가 부족해 남에게 의지함.'],
    75: ['정수격', '길', '지키면 길하고 지나치면 흉.'],
    76: ['이산격', '흉', '가정·재물이 흩어짐.'],
    77: ['전후격', '중', '길흉이 함께 있어 마음이 갈림.'],
    78: ['선곤격', '중', '먼저 고생하고 뒤에 편안함.'],
    79: ['종극격', '흉', '끝에 기운이 다해 힘이 없음.'],
    80: ['은둔격', '흉', '물러나 지키면 오히려 편함.'],
    81: ['환원격', '대길', '다시 근원으로 돌아가 끝없이 왕성함.'],
  };
  const GRADE_SCORE = { '대길': 15, '길': 11, '중': 6, '흉': 1 };
  const GRADE_CLASS = { '대길': 'g-dae', '길': 'g-gil', '중': 'g-jung', '흉': 'g-hyung' };

  const state = { r: null, mode: 'self', surname: null, surnameText: '', cands: [], view: 0 };

  /* ================= 공통 ================= */
  function choOf(ch) {
    const code = ch.charCodeAt(0);
    if (code < 0xAC00 || code > 0xD7A3) return null;
    return CHO[Math.floor((code - 0xAC00) / 588)];
  }
  function ohOf(ch) { const c = choOf(ch); return c ? CHO_OH[c] : null; }

  const ENG_MAP = { b: 'ㅂ', c: 'ㅋ', d: 'ㄷ', f: 'ㅍ', g: 'ㄱ', h: 'ㅎ', j: 'ㅈ', k: 'ㄱ', l: 'ㄹ', m: 'ㅁ', n: 'ㄴ', p: 'ㅍ', q: 'ㅋ', r: 'ㄹ', s: 'ㅅ', t: 'ㅌ', v: 'ㅂ', w: 'ㅇ', x: 'ㅅ', z: 'ㅈ' };
  function engToChos(word) {
    const out = [];
    const w = word.toLowerCase();
    for (let i = 0; i < w.length; i++) {
      let c = w[i];
      if (c === 'c' && w[i + 1] === 'h') { out.push('ㅊ'); i++; continue; }
      if (c === 's' && w[i + 1] === 'h') { out.push('ㅅ'); i++; continue; }
      if (c === 't' && w[i + 1] === 'h') { out.push('ㅌ'); i++; continue; }
      if (ENG_MAP[c]) out.push(ENG_MAP[c]);
    }
    return out;
  }
  function isLatin(s) { return /^[A-Za-z0-9 &·\-]+$/.test(s); }

  function syncStrokes(t) {
    if (!t || !t.matches || !t.matches('select[data-syl]')) return;
    const input = document.querySelector('input[data-stroke="' + t.dataset.syl + '"]');
    if (!input) return;
    if (t.value && t.value !== 'none' && t.value !== 'man') input.value = t.value.split('|')[1];
    else input.value = '';
  }

  /* ================= 입력 UI ================= */
  function init() {
    const hourSel = J.$('#fHour');
    for (let h = 0; h < 24; h++) {
      const o = document.createElement('option');
      o.value = String(h);
      o.textContent = J.pad(h) + '시 무렵';
      hourSel.appendChild(o);
    }
    J.segInit(J.$('#inputPanel'), 'data-calendar', function (v) { J.$('#leapWrap').hidden = v !== 'lunar'; });
    J.segInit(J.$('#inputPanel'), 'data-gender');
    J.bindDate3(J.$('#inputPanel'));

    J.$$('.purpose-btn', J.$('#modeGrid')).forEach(function (b) {
      b.addEventListener('click', function () {
        state.mode = b.dataset.mode;
        J.$$('.purpose-btn', J.$('#modeGrid')).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        renderCandArea();
      });
    });

    renderCandArea();
    J.$('#nameForm').addEventListener('submit', function (e) { e.preventDefault(); analyze(); });
    J.$('#btnPrint').addEventListener('click', function () { window.print(); });
    J.$('#btnAgain').addEventListener('click', function () {
      J.$('#result').hidden = true; J.$('#inputPanel').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.addEventListener('change', function (e) { syncStrokes(e.target); });
    document.addEventListener('input', function (e) {
      const t = e.target;
      if (t.matches('[data-cand-name]')) {
        const i = Number(t.dataset.candName);
        state.cands[i].name = t.value.replace(/[^가-힣A-Za-z0-9 ]/g, '').slice(0, state.mode === 'brand' ? 12 : 3);
        renderSylEditor(i);
      }
      if (t.matches('[data-surname]')) {
        state.surnameText = t.value.replace(/[^가-힣]/g, '').slice(0, 2);
        renderSurnameEditor();
      }
    });
  }

  function candCount() { return state.mode === 'self' ? 1 : 3; }

  function renderCandArea() {
    const area = J.$('#candArea');
    const n = candCount();
    state.cands = Array.from({ length: n }, function (_, i) { return state.cands[i] || { name: '', syls: [] }; });
    let html = '';
    if (state.mode !== 'brand') {
      html += '<div class="field" style="margin-bottom:12px">' +
        '<label for="fSurname">성(姓) <span class="opt">— 4격 계산에 필요합니다 (없으면 음령만)</span></label>' +
        '<div style="display:grid;grid-template-columns:110px 1fr;gap:8px;align-items:start">' +
          '<input type="text" id="fSurname" data-surname placeholder="예) 이" maxlength="2" value="' + J.esc(state.surnameText || '') + '">' +
          '<div id="surnameEditor"></div>' +
        '</div></div>';
    }
    html += '<div class="field"><span class="label">' +
      (state.mode === 'brand' ? '상호·브랜드 후보 (최대 3개)' : state.mode === 'baby' ? '이름 후보 (최대 3개)' : '감정할 이름') +
      '</span><div id="candBlocks">';
    state.cands.forEach(function (c, i) {
      html += '<div class="cand-block" data-block="' + i + '">' +
        '<div class="cb-head"><span class="cb-no">' + (state.mode === 'brand' ? 'BRAND' : 'NAME') + ' ' + (i + 1) + '</span>' +
          (state.mode !== 'self' ? '<button type="button" class="btn-mini" data-add="' + i + '" hidden>+ 후보 추가</button>' : '') +
        '</div>' +
        '<input type="text" data-cand-name="' + i + '" value="' + J.esc(c.name) + '" placeholder="' +
          (state.mode === 'brand' ? '예) 정운, JUNGWOON, 운명사주' : '예) 민준') + '" maxlength="' + (state.mode === 'brand' ? 12 : 3) + '">' +
        '<div class="syl-edit" id="sylEdit' + i + '"></div>' +
        (state.mode === 'brand' ? '<input type="text" data-cand-read="' + i + '" value="' + J.esc(c.read || '') + '" placeholder="한글 발음 (선택) — 예) 정운" maxlength="12" style="margin-top:8px">' : '') +
      '</div>';
    });
    html += '</div></div>';
    area.innerHTML = html;
    renderSurnameEditor();
    state.cands.forEach(function (_, i) { renderSylEditor(i); });
    J.$$('[data-cand-read]', area).forEach(function (el) {
      el.addEventListener('input', function () {
        const i = Number(el.dataset.candRead);
        state.cands[i].read = el.value.slice(0, 12);
      });
    });
  }

  function renderSurnameEditor() {
    const box = J.$('#surnameEditor');
    if (!box) return;
    const s = state.surnameText || '';
    if (!s) { box.innerHTML = '<p class="form-note" style="margin:4px 0 0">성을 넣으면 원격·형격·이격·정격 4격까지 봅니다.</p>'; return; }
    const char = s[0];
    box.innerHTML = sylEditorHTML(char, null, 0, 'surname');
  }

  function renderSylEditor(i) {
    const box = J.$('#sylEdit' + i);
    if (!box) return;
    const c = state.cands[i];
    const name = c.name || '';
    let html = '';
    for (let k = 0; k < name.length; k++) html += sylEditorHTML(name[k], c.syls[k], k, 'cand', i);
    box.innerHTML = html || '<p class="form-note" style="margin:0">한글 이름을 넣으면 글자마다 한자와 획수를 고를 수 있습니다.</p>';
    // 복원
    J.$$('select[data-syl]', box).forEach(function (sel) {
      const idx = Number(sel.dataset.cand), pos = Number(sel.dataset.pos);
      const st = (idx >= 0 ? state.cands[idx] : null);
      const saved = st && st.syls ? st.syls[pos] : null;
      if (saved && saved.hanja) {
        const opt = Array.prototype.slice.call(sel.options).filter(function (o) { return o.value.indexOf(saved.hanja + '|') === 0; })[0];
        if (opt) sel.value = opt.value;
      }
      const inp = document.querySelector('input[data-stroke="' + sel.dataset.syl + '"]');
      if (inp && !inp.value && sel.value !== 'none' && sel.value !== 'man') inp.value = sel.value.split('|')[1];
    });
  }

  function sylEditorHTML(ch, saved, pos, kind, cand) {
    const opts = window.JW_HANJA[ch] || [];
    const el = ohOf(ch);
    const surnameHanja = (kind === 'surname' && window.JW_SURNAME) ? window.JW_SURNAME[ch] : null;
    if (!el) {
      return '<div class="se"><div class="se-head"><span class="se-syl">' + J.esc(ch) + '</span><span class="se-oh">한글 아님</span></div>' +
        '<p class="form-note" style="margin:0">한글 이름만 4격을 계산합니다.</p></div>';
    }
    const selId = kind === 'surname' ? 'su' : String(cand) + '_' + pos;
    let o = '';
    const ordered = opts.slice();
    if (surnameHanja) {
      ordered.sort(function (a, b) { return (a[0] === surnameHanja ? 0 : 1) - (b[0] === surnameHanja ? 0 : 1); });
    }
    ordered.forEach(function (h) {
      const v = h[0] + '|' + h[1] + '|' + h[2];
      o += '<option value="' + v + '">' + h[0] + ' · ' + h[1] + '획 · ' + h[2] + (surnameHanja === h[0] ? ' (성)' : '') + '</option>';
    });
    o += '<option value="none">한자 없음 (한글만)</option>';
    if (!opts.length) o = '<option value="man">직접 입력</option>' + o;
    const cur = saved && saved.hanja ? (saved.hanja + '|' + saved.strokes + '|' + (saved.meaning || '')) : '';
    return '<div class="se">' +
      '<div class="se-head"><span class="se-syl">' + J.esc(ch) + '</span>' +
        '<span class="se-oh">' + el + '(' + J.OH_HANJA[el] + ') 음령</span></div>' +
      '<select data-syl="' + selId + '" data-cand="' + (cand == null ? '' : cand) + '" data-pos="' + pos + '" data-kind="' + kind + '" data-char="' + J.esc(ch) + '">' + o + '</select>' +
      '<div class="se-stroke"><input type="number" min="1" max="60" data-stroke="' + selId + '" data-cand="' + (cand == null ? '' : cand) + '" data-pos="' + pos + '" data-kind="' + kind + '" value="' + (saved && saved.strokes ? saved.strokes : '') + '" placeholder="획수"><span>획 (직접 수정 가능)</span></div>' +
      (saved && saved.meaning ? '<span class="se-oh" style="display:block;margin-top:4px">' + J.esc(saved.meaning) + '</span>' : '') +
    '</div>';
  }

  function readSurname() {
    const s = (state.surnameText || '').trim();
    if (!s) return null;
    const sel = document.querySelector('select[data-kind="surname"]');
    const strokeInput = document.querySelector('input[data-kind="surname"]');
    const parsed = sel ? sel.value : 'none';
    let hanja = '', meaning = '';
    let strokes = strokeInput && strokeInput.value ? Number(strokeInput.value) : 0;
    if (parsed && parsed !== 'none' && parsed !== 'man') {
      const p = parsed.split('|'); hanja = p[0]; meaning = p[2] || '';
      if (!strokes) strokes = Number(p[1]);
    }
    return { syl: s[0], hanja: hanja, strokes: strokes, meaning: meaning, el: ohOf(s[0]) };
  }

  function readCands() {
    const list = [];
    J.$$('.cand-block').forEach(function (block, i) {
      const name = J.$('[data-cand-name]', block).value.trim();
      if (!name) return;
      const syls = [];
      for (let k = 0; k < name.length; k++) {
        const sel = J.$('select[data-cand="' + i + '"][data-pos="' + k + '"]', block);
        const strokeInput = J.$('input[data-cand="' + i + '"][data-pos="' + k + '"]', block);
        const ch = name[k];
        let hanja = '', meaning = '', strokes = strokeInput && strokeInput.value ? Number(strokeInput.value) : 0;
        if (sel && sel.value && sel.value !== 'none' && sel.value !== 'man') {
          const p = sel.value.split('|');
          hanja = p[0]; meaning = p[2] || '';
          if (!strokes) strokes = Number(p[1]);
        }
        syls.push({ syl: ch, hanja: hanja, strokes: strokes, meaning: meaning, el: ohOf(ch) });
      }
      const readEl = J.$('[data-cand-read="' + i + '"]', block);
      const read = readEl ? readEl.value.trim() : '';
      if (state.mode === 'brand') {
        const pron = read || (isLatin(name) ? '' : name);
        let chars;
        if (pron) {
          chars = Array.from(pron).map(function (ch) { return { syl: ch, el: ohOf(ch), hanja: '', strokes: 0, meaning: '' }; });
        } else {
          chars = engToChos(name).map(function (ch) { return { syl: ch, el: CHO_OH[ch], hanja: '', strokes: 0, meaning: '', fromLatin: true }; });
        }
        list.push({ name: name, syls: chars, read: read, brand: true });
        return;
      }
      list.push({ name: name, syls: syls, read: read });
    });
    return list;
  }

  /* ================= 분석 ================= */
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
        name: J.$('#fOwner').value.trim() || '고객', gender: gender, calendar: calendar,
        lunarLeap: J.$('#fLeap').checked, y: dt.y, mo: dt.m, d: dt.d,
        h: hourKnown ? Number(hourRaw) : 12, mi: 0, hourKnown: hourKnown,
        yajaSeparated: true, standardTime: true,
      });
    } catch (e) {
      err.textContent = (e && e.message) ? e.message : '사주를 계산하지 못했습니다.';
      return;
    }
    state.r = r;
    state.surname = readSurname();
    const cands = readCands();
    if (!cands.length) { err.textContent = '이름을 넣어 주세요.'; return; }
    if (state.mode !== 'brand') {
      const bad = cands.filter(function (c) { return c.name.length > 2; });
      if (bad.length) { err.textContent = '이름은 1~2글자로 넣어 주세요 (성은 위 성 칸에).'; return; }
    }
    state.cands = cands;
    state.view = 0;

    // 점수 계산
    state.cands.forEach(function (c) { c.score = scoreName(c, r, state.surname); });

    J.$('#inputPanel').hidden = true;
    J.$('#result').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderHead();
    renderTabs();
    renderPane();
    renderCompare();
    renderSaju();
    renderAdvice();
  }

  function flowBetween(a, b) {
    if (!a || !b) return { key: 'none', label: '', score: 4, note: '' };
    if (a === b) return { key: 'same', label: '같은 기운', score: 5, note: '기운이 겹쳐 힘이 모입니다. 다만 같은 색이 진해져 고집이 될 수 있어요.' };
    if (SAENG[a] === b) return { key: 'saeng', label: '상생', score: 10, note: a + '이 ' + b + '을 낳습니다 — 앞 글자가 뒷 글자를 밀어 줍니다.' };
    if (SAENG[b] === a) return { key: 'yeok', label: '역상생', score: 7, note: b + '이 ' + a + '을 낳습니다 — 뒤 글자가 앞을 받쳐 주는 힘입니다.' };
    if (GEUK[a] === b) return { key: 'geuk', label: '상극', score: 0, note: a + '이 ' + b + '을 누릅니다 — 부르는 힘이 다소 딱딱해집니다.' };
    if (GEUK[b] === a) return { key: 'yeokgeuk', label: '역상극', score: 1, note: b + '이 ' + a + '을 누릅니다 — 속과 겉이 부딪히기 쉬운 배열입니다.' };
    return { key: 'none', label: '무관', score: 4, note: '' };
  }

  function progress(n) {
    let v = n, notes = [];
    while (v > 81) { v -= 80; notes.push('81을 넘어 80을 뺐습니다'); }
    if (v < 1) v = 1;
    return { num: v, raw: n, note: notes.length ? notes[0] : '' };
  }

  function fourGrid(nameStrokes, surnameStrokes) {
    const n = nameStrokes;
    if (!n.length || n.some(function (x) { return !x; })) return null;
    const s = surnameStrokes || 0;
    const sumName = n.reduce(function (a, b) { return a + b; }, 0);
    let won, hyeong, i, jeong;
    if (n.length >= 2) {
      won = n[0] + n[1];
      hyeong = s + n[0];
      i = s + n[1];
      jeong = s + sumName;
    } else {
      won = n[0] + 1;
      hyeong = s + n[0];
      i = s + 1;
      jeong = s + n[0] + 1;
    }
    if (!s) return null;
    return [
      { key: '원격', hanja: '元格', num: won, life: '초년운 · 1~20대', of: '이름 첫자+둘째자' },
      { key: '형격', hanja: '亨格', num: hyeong, life: '청년운 · 20~40대', of: '성+이름 첫자' },
      { key: '이격', hanja: '利格', num: i, life: '장년운 · 40~60대', of: '성+이름 둘째자' },
      { key: '정격', hanja: '貞格', num: jeong, life: '말년운 · 총운', of: '성+이름 전체' },
    ].map(function (x) {
      const p = progress(x.num);
      const su = SU[p.num];
      x.shown = p.num; x.raw = x.num;
      x.title = su[0]; x.grade = su[1]; x.desc = su[2];
      x.gradeScore = GRADE_SCORE[su[1]];
      return x;
    });
  }

  function scoreName(c, r, surname) {
    const syls = c.syls;
    const nameEls = syls.map(function (s) { return s.el; }).filter(Boolean);
    // 음령 흐름
    let flowScore = 0, flowPairs = [];
    const seqEls = [];
    if (surname && surname.el) seqEls.push({ syl: surname.syl, el: surname.el, hanja: surname.hanja, strokes: surname.strokes });
    syls.forEach(function (s) { seqEls.push({ syl: s.syl, el: s.el, hanja: s.hanja, strokes: s.strokes }); });
    const seq = seqEls.filter(function (x) { return x.el; });
    for (let i = 0; i < seq.length - 1; i++) {
      const f = flowBetween(seq[i].el, seq[i + 1].el);
      flowPairs.push({ a: seq[i], b: seq[i + 1], f: f });
      flowScore += f.score;
    }
    const maxFlow = Math.max(1, (seq.length - 1) * 10);
    const flowNorm = Math.round((flowScore / Math.max(1, maxFlow)) * 30);

    // 4격
    const grid = fourGrid(syls.map(function (s) { return s.strokes; }), surname ? surname.strokes : 0);
    let suScore = 0;
    if (grid) {
      const sum = grid.reduce(function (a, g) { return a + g.gradeScore; }, 0);
      suScore = Math.round((sum / 60) * 40);
    }

    // 사주 보완
    const lack = J.ohIndex(r).lack;
    let yongScore = 0, bonus = [];
    nameEls.forEach(function (el) {
      const role = J.roleOf(r, el);
      if (role === '용신') { yongScore += 14; bonus.push({ el: el, t: '용신' }); }
      else if (role === '희신') { yongScore += 10; bonus.push({ el: el, t: '희신' }); }
      else if (lack.indexOf(el) >= 0) { yongScore += 7; bonus.push({ el: el, t: '부족' }); }
      else if (role === '기신') { yongScore -= 5; bonus.push({ el: el, t: '기신' }); }
    });
    yongScore = Math.max(0, Math.min(30, yongScore));

    const total = Math.max(12, Math.min(100, Math.round(flowNorm + suScore + yongScore)));
    return {
      total: total, flow: flowNorm, su: suScore, yong: yongScore,
      grid: grid, pairs: flowPairs, seq: seq, bonus: bonus, hasSu: !!grid,
    };
  }

  /* ================= 상단 ================= */
  function renderHead() {
    const r = state.r;
    const first = state.cands[0];
    const label = state.mode === 'brand' ? '상호 분석' : state.mode === 'baby' ? '작명·개명 후보 분석' : '이름 감정';
    J.$('#resultHead').innerHTML =
      '<div class="rh-left">' +
        '<p class="kicker">NAME READING · ' + label + '</p>' +
        '<h2 class="rh-name">' + J.esc(r.input.name) + '<span> 님의 사주로 본 이름</span></h2>' +
        '<p class="rh-meta"><b>' + J.esc(r.birthLabel.solar) + '</b> · 일간 <b>' + r.dayMaster.hangul + '(' + r.dayMaster.hanja + ')</b> · 용신 <b>' + r.yongsin.yongKey + '(' + J.OH_HANJA[r.yongsin.yongKey] + ')</b> · 부족 오행 <b>' + (J.ohIndex(r).lack.join('·') || '없음') + '</b></p>' +
        '<div class="rh-chips">' +
          '<span class="chip chip-gold">' + (state.mode === 'brand' ? '상호 ' + state.cands.length + '개' : '후보 ' + state.cands.length + '개') + '</span>' +
          '<span class="chip">' + J.esc(r.eokbu.level) + ' · ' + J.esc(r.gyeokguk.name) + '</span>' +
          '<span class="chip chip-mid">사주 보완 ' + first.score.yong + '/30</span>' +
        '</div>' +
      '</div>' +
      '<div class="rh-seal" aria-hidden="true"><b>姓名</b><i>正運</i></div>';
  }

  function renderTabs() {
    const tabs = J.$('#candTabs');
    if (state.cands.length < 2) { tabs.innerHTML = ''; return; }
    tabs.innerHTML = '<div class="cand-tabs">' + state.cands.map(function (c, i) {
      return '<button type="button" class="cand-tab' + (i === state.view ? ' is-on' : '') + '" data-view="' + i + '">' +
        J.esc(c.name) + ' <b style="color:inherit">' + c.score.total + '</b></button>';
    }).join('') + '</div>';
    J.$$('#candTabs .cand-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = Number(b.dataset.view);
        renderTabs(); renderPane();
      });
    });
  }

  function gradeOf(score) {
    if (score >= 85) return { t: '아주 좋은 이름', cls: 'g-dae' };
    if (score >= 72) return { t: '좋은 이름', cls: 'g-gil' };
    if (score >= 58) return { t: '무난한 이름', cls: 'g-jung' };
    return { t: '보완이 필요한 이름', cls: 'g-hyung' };
  }

  function renderPane() {
    const c = state.cands[state.view];
    const r = state.r;
    const sc = c.score;
    const g = gradeOf(sc.total);
    const isBrand = state.mode === 'brand';

    // 글자 카드
    const sylCards = c.syls.map(function (s) {
      const el = s.el;
      return '<div class="syl">' +
        '<div class="sy-h">' + (s.hanja || J.esc(s.syl)) + '</div>' +
        '<div class="sy-k">' + J.esc(s.syl) + '</div>' +
        '<span class="sy-e chip ' + (el ? J.OH_CHIP[el] : '') + '">' + (el ? el + '(' + J.OH_HANJA[el] + ')' : '-') + '</span>' +
        '<span class="sy-s">' + (isBrand ? (s.fromLatin ? '영문 첫소리' : '발음 첫소리') : (s.strokes ? s.strokes + '획' : '획수 미입력')) + (s.meaning ? ' · ' + J.esc(s.meaning) : '') + '</span>' +
      '</div>';
    }).join('');

    // 음령 흐름
    let flowHtml = '';
    if (sc.seq.length) {
      flowHtml = '<div class="flow">';
      sc.seq.forEach(function (s, i) {
        flowHtml += '<div class="fl-node"><b>' + (s.hanja || J.esc(s.syl)) + '</b><span>' + J.esc(s.syl) + ' · ' + s.el + '</span></div>';
        if (i < sc.pairs.length) {
          const f = sc.pairs[i].f;
          const bad = f.key === 'geuk' || f.key === 'yeokgeuk';
          flowHtml += '<div class="fl-arrow' + (bad ? ' bad' : '') + '">' + (bad ? '✕' : '→') + '<br><span style="font-size:9.5px">' + f.label + '</span></div>';
        }
      });
      flowHtml += '</div>';
    }

    // 4격
    let suHtml;
    if (sc.grid) {
      suHtml = '<div class="suseong">' + sc.grid.map(function (x) {
        return '<div class="su">' +
          '<div class="su-top"><span class="su-name">' + x.key + ' ' + x.hanja + ' · ' + x.life + '</span>' +
            '<span class="su-grade ' + GRADE_CLASS[x.grade] + '">' + x.grade + '</span></div>' +
          '<span class="su-num">' + x.shown + '</span>' +
          '<span class="su-title">' + x.title + (x.raw !== x.shown ? ' (' + x.raw + ')' : '') + '</span>' +
          '<span class="su-desc">' + x.desc + '<br><em style="color:var(--muted);font-style:normal">' + x.of + ' = ' + x.num + '획</em></span>' +
        '</div>';
      }).join('') + '</div>';
    } else {
      suHtml = '<p class="note" style="margin:0">4격을 보려면 <b>성(姓)과 글자별 한자 획수</b>가 필요합니다. 위 입력에서 성을 넣고 한자를 고르면 원격·형격·이격·정격이 계산됩니다. 한글 이름만으로는 음령오행과 사주 보완만 봅니다.</p>';
    }

    // 사주 보완
    const yong = r.yongsin.yongKey, hee = r.yongsin.heeKey, lack = J.ohIndex(r).lack;
    const seenEl = {};
    const bonusPos = sc.bonus.filter(function (b) { return b.t !== '기신'; });
    const bonusNeg = sc.bonus.filter(function (b) { return b.t === '기신'; });
    const bonusUnique = bonusPos.filter(function (b) { if (seenEl[b.el]) return false; seenEl[b.el] = 1; return true; });
    const bonusTxt = (bonusUnique.length
      ? bonusUnique.map(function (b) { return b.el + '(' + J.OH_HANJA[b.el] + ') ' + b.t; }).join(' · ')
      : '이름 글자의 오행이 사주에 특별히 보태는 기운이 없습니다') +
      (bonusNeg.length ? ' / 기신 ' + (function () { const l = Array.from(new Set(bonusNeg.map(function (b) { return b.el; }))); return l.join('·') + J.josaEun(l[l.length - 1]) + ' 부담'; })() : '');

    // 강점 · 보완
    const pros = [], cons = [];
    const goodPairs = sc.pairs.filter(function (p) { return p.f.score >= 7; });
    const badPairs = sc.pairs.filter(function (p) { return p.f.score <= 1; });
    if (goodPairs.length) pros.push('음령오행이 ' + goodPairs.map(function (p) { return p.a.syl + '→' + p.b.syl + ' ' + p.f.label; }).join(', ') + '으로 이어져 부를수록 기운이 부드럽게 흐릅니다.');
    if (badPairs.length) cons.push('음령오행에서 ' + badPairs.map(function (p) { return p.a.syl + '(' + p.a.el + ')→' + p.b.syl + '(' + p.b.el + ') ' + p.f.label; }).join(', ') + '이 보입니다. 소리 자체는 괜찮아도 기운의 방향이 부딪히는 배열이에요.');
    if (sc.grid) {
      const dae = sc.grid.filter(function (x) { return x.grade === '대길'; });
      const hyung = sc.grid.filter(function (x) { return x.grade === '흉'; });
      if (dae.length) pros.push(dae.map(function (x) { return x.key + ' ' + x.shown + '수 ‘' + x.title + '’'; }).join(', ') + '이 대길(大吉)이라 ' + dae[0].life.split(' · ')[0] + ' 구간이 든든합니다.');
      if (hyung.length) cons.push(hyung.map(function (x) { return x.key + ' ' + x.shown + '수 ‘' + x.title + '’'; }).join(', ') + '이 흉수라 ' + hyung[0].life.split(' · ')[0] + '에 흔들림이 생길 수 있어요.');
    }
    if (bonusNeg.length) cons.push('이름에 기신 ' + Array.from(new Set(bonusNeg.map(function (b) { return b.el; }))).join('·') + ' 기운이 들어갑니다. 나쁜 글자는 아니지만 사주가 이미 무거운 쪽이라, 같은 뜻의 다른 발음 글자로 바꾸면 점수가 올라갑니다.');
    if (sc.yong >= 18) pros.push('이름의 음령이 ' + yong + '(' + J.OH_HANJA[yong] + ') 기운을 채워 사주에서 부족한 부분을 정확히 받쳐 줍니다.');
    else if (sc.yong <= 6) cons.push('사주가 필요로 하는 ' + yong + '(' + J.OH_HANJA[yong] + ') 기운이 이름에 거의 없습니다. 개명·작명이라면 ' + yong + ' 음령(초성 ' + initialHint(yong) + ') 글자를 한 자 넣어 보세요.');
    if (!cons.length) cons.push('두드러진 흠은 없습니다. 다만 이름은 오래 부르는 것이니 받침과 발음을 소리 내어 확인해 보세요.');
    if (!pros.length) pros.push('무난한 배열입니다. 점수보다 뜻과 부르는 맛으로 다듬으면 좋아집니다.');

    // 총평
    const oneLine = totalLine(c, sc, r);

    let body =
      '<div class="cand-card">' +
        '<div class="cand-name">' +
          '<span class="cn-hangul">' + J.esc((state.surname && !isBrand ? state.surname.syl : '') + c.name) + '</span>' +
          (c.syls.some(function (s) { return s.hanja; }) ? '<span class="cn-hanja">' + c.syls.map(function (s) { return s.hanja || ''; }).join('') + '</span>' : '') +
          '<span class="cn-score">' + sc.total + '<small>/100</small></span>' +
        '</div>' +
        '<div class="rh-chips" style="margin-top:8px">' +
          '<span class="chip ' + g.cls + '">' + g.t + '</span>' +
          '<span class="chip">음령 흐름 ' + sc.flow + '/30</span>' +
          '<span class="chip">' + (sc.hasSu ? '4격 수리 ' + sc.su + '/40' : '4격 미계산') + '</span>' +
          '<span class="chip">사주 보완 ' + sc.yong + '/30</span>' +
        '</div>' +
        '<div class="syl-grid">' + sylCards + '</div>' +
        '<h5 class="dd-col" style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:0 0 6px">음령오행 흐름 — ' + (isBrand ? '발음의 첫소리' : '성 → 이름') + '</h5>' +
        flowHtml +
        '<p class="note" style="margin:6px 0 14px">' + J.esc(flowExplain(sc)) + '</p>' +
        '<h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:0 0 8px">사주가 필요로 하는 기운과 이름</h5>' +
        '<div class="stat-grid">' +
          '<div class="stat-cell"><b>용신 · 희신</b><span>' + yong + '(' + J.OH_HANJA[yong] + ') · ' + hee + '(' + J.OH_HANJA[hee] + ')</span><em>이 기운이 이름에 있으면 힘이 붙습니다</em></div>' +
          '<div class="stat-cell"><b>부족 오행</b><span>' + (lack.join('·') || '없음') + '</span><em>원국 8글자 기준</em></div>' +
          '<div class="stat-cell"><b>이름이 채우는 기운</b><span>' + (bonusUnique.length ? bonusUnique.map(function (b) { return b.el; }).join(' · ') : '없음') + '</span><em>' + J.esc(bonusTxt) + '</em></div>' +
        '</div>' +
        '<h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:18px 0 8px">' + (isBrand ? '상호는 4격(四格)을 보지 않습니다' : '4격(四格) 수리 — 원획 기준') + '</h5>' +
        suHtml +
        '<div class="two-col" style="margin-top:18px">' +
          '<div><h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:0 0 8px">이 이름의 강점</h5><ul class="advice-list">' +
            pros.map(function (t, i) { return '<li><span class="num">' + (i + 1) + '</span>' + J.esc(t) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h5 style="font-size:11.5px;letter-spacing:.14em;color:#d98b7a;margin:0 0 8px">보완하면 좋은 점</h5><ul class="advice-list">' +
            cons.map(function (t, i) { return '<li class="is-care"><span class="num">' + (i + 1) + '</span>' + J.esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="hanji" style="margin:20px 0 0">' +
          '<p class="hj-kicker">ONE LINE · ' + J.esc(r.input.name) + ' 님께</p>' +
          '<div class="hj-seal" aria-hidden="true">姓名</div>' +
          '<h3>' + J.esc(oneLine.title) + '</h3>' +
          '<p style="margin:0">' + J.esc(oneLine.body) + '</p>' +
        '</div>' +
      '</div>';

    if (isBrand) body += brandExtra(c, sc, r);

    J.$('#candPane').innerHTML = body;
  }

  function initialHint(el) {
    return { 목: 'ㄱ·ㅋ', 화: 'ㄴ·ㄷ·ㄹ·ㅌ', 토: 'ㅁ·ㅂ·ㅍ', 금: 'ㅅ·ㅈ·ㅊ', 수: 'ㅇ·ㅎ' }[el] || '';
  }

  function flowExplain(sc) {
    if (!sc.pairs.length) return '이름 글자의 첫소리로 오행을 봅니다. 한글 이름을 넣으면 흐름이 계산됩니다.';
    const best = sc.pairs.slice().sort(function (a, b) { return b.f.score - a.f.score; })[0];
    const worst = sc.pairs.slice().sort(function (a, b) { return a.f.score - b.f.score; })[0];
    if (sc.pairs.length === 1) return best.f.note;
    if (best.f.score >= 7) return best.f.note + ' ' + (worst.f.score <= 1 ? '다만 ' + worst.a.syl + '→' + worst.b.syl + ' 구간은 ' + worst.f.label + '이라, 이름을 부를 때 그 지점이 살짝 걸립니다.' : '전체로 보면 부르는 소리가 자연스럽게 이어집니다.');
    return '글자 사이 기운이 크게 부딪히지는 않지만 서로 밀어 주는 힘도 약합니다. 소리와 뜻으로 보완하면 좋습니다.';
  }

  function totalLine(c, sc, r) {
    const name = (state.surname && state.mode !== 'brand' ? state.surname.syl : '') + c.name;
    const yong = r.yongsin.yongKey;
    if (state.mode === 'brand') {
      return {
        title: name + ' — ' + gradeOf(sc.total).t,
        body: '상호는 손님이 하루에도 몇 번씩 부르는 이름입니다. ' + (sc.total >= 72 ? '이 상호는 ' + yong + ' 기운을 ' + (sc.yong >= 12 ? '잘 받쳐 주고' : '조금은 받쳐 주며') + ' 소리도 짧아 기억에 남습니다. 간판·로고에서는 ' + yong + ' 계열 색을 주색으로 쓰면 사주와 결이 맞습니다.' : '지금 상호는 사주가 원하는 ' + yong + ' 기운이 약합니다. 간판 색·로고·슬로건에서 ' + yong + ' 계열을 채우거나, 발음이 비슷한 다른 글자로 한 번 더 비교해 보세요.'),
      };
    }
    if (sc.total >= 85) return { title: name + ' — 정말 잘 지은 이름입니다', body: name + ' 님, 이 이름은 소리와 수리, 사주 보완이 함께 맞습니다. 이름을 부를 때마다 ' + yong + ' 기운이 채워지는 배열이에요. 지금 이름을 그대로 쓰시고, 아이 이름이라면 이 후보를 첫 번째로 두세요.' };
    if (sc.total >= 72) return { title: name + ' — 좋은 이름, 조금만 다듬으면 최상', body: name + ' 님, 이 이름은 기본이 좋습니다. ' + (sc.hasSu ? '4격에서 흉수가 나온 자리만 다른 획수의 한자로 바꾸면 점수가 크게 올라갑니다.' : '성과 한자를 넣어 4격까지 확인해 보면 더 정확해집니다.') + ' 소리는 그대로 두고 획수만 조정하는 방법이 가장 편해요.' };
    if (sc.total >= 58) return { title: name + ' — 무난하지만 사주와의 연결이 약합니다', body: name + ' 님, 이 이름은 나쁘지 않지만 사주가 필요로 하는 ' + yong + '(' + J.OH_HANJA[yong] + ') 기운이 부족합니다. 이름 한 글자를 ' + initialHint(yong) + ' 첫소리 글자로 바꾸면 훨씬 편안해집니다. 개명까지는 아니어도, 아이 이름이라면 후보를 한 번 더 비교해 보세요.' };
    return { title: name + ' — 지금은 보완이 필요한 배열', body: name + ' 님, 이 이름은 음령과 수리에서 부딪히는 자리가 있습니다. 이름을 바꾸지 않더라도 ' + yong + ' 기운을 생활에서 채우고(색·방향·숫자), 아이 이름이라면 다른 후보와 꼭 비교해 보세요. 이름은 평생 부르는 소리라 한 번 더 확인할 값이 있습니다.' };
  }

  /* ================= 비교표 ================= */
  function renderCompare() {
    const panel = J.$('#comparePanel');
    if (state.cands.length < 2) { panel.hidden = true; return; }
    panel.hidden = false;
    const best = state.cands.slice().sort(function (a, b) { return b.score.total - a.score.total; })[0];
    const rows = [
      ['총점', function (c) { return '<b style="font-size:17px;color:var(--gold-soft)">' + c.score.total + '</b> / 100'; }],
      ['평가', function (c) { const g = gradeOf(c.score.total); return '<span class="chip ' + g.cls + '">' + g.t + '</span>'; }],
      ['음령오행', function (c) {
        return c.score.pairs.length ? c.score.pairs.map(function (p) { return p.a.syl + p.f.label[0] + p.b.syl; }).join(' · ') + '<br><span class="note" style="margin:0">' + c.score.flow + '/30</span>' : '성 또는 이름 없음';
      }],
      ['4격 수리', function (c) {
        if (state.mode === 'brand') return '<span class="note" style="margin:0">상호는 4격 없이 음령·사주로</span>';
        return c.score.grid ? c.score.grid.map(function (x) { return '<span style="white-space:nowrap">' + x.key[0] + ' ' + x.shown + '<span class="su-grade ' + GRADE_CLASS[x.grade] + '" style="margin-left:4px;font-size:9.5px;padding:0 5px">' + x.grade + '</span></span>'; }).join(' ') + '<br><span class="note" style="margin:0">' + c.score.su + '/40</span>' : '한자·성 미입력';
      }],
      ['사주 보완', function (c) { const u = []; c.score.bonus.forEach(function (b) { if (u.indexOf(b.el) < 0) u.push(b.el); }); return (u.length ? u.join(' · ') : '없음') + '<br><span class="note" style="margin:0">' + c.score.yong + '/30</span>'; }],
      ['한 줄', function (c) { return J.esc(totalLine(c, c.score, state.r).title.split('—')[1] || ''); }],
    ];
    J.$('#compareTbl').innerHTML =
      '<table class="cmp"><thead><tr><th>기준</th>' +
        state.cands.map(function (c) { return '<th' + (c === best ? ' style="color:var(--gold-soft)"' : '') + '>' + J.esc((state.surname && state.mode !== 'brand' ? state.surname.syl : '') + c.name) + (c === best ? ' ★' : '') + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr><th>' + r[0] + '</th>' + state.cands.map(function (c) { return '<td>' + r[1](c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* ================= 사주 패널 ================= */
  function renderSaju() {
    const r = state.r;
    const oh = J.ohIndex(r);
    const bars = J.OH.map(function (k, i) {
      const pct = Math.round(oh.pct[i]);
      const role = J.roleOf(r, k);
      return '<div class="score-row"><span class="score-lb">' + k + '(' + J.OH_HANJA[k] + ')<em style="font-style:normal;color:var(--muted);font-size:10px;display:block">' + role + '</em></span>' +
        '<span class="score-bar' + (role === '용신' ? ' hi' : (role === '기신' || role === '구신') ? ' low' : '') + '"><i style="width:' + Math.max(3, pct) + '%"></i></span>' +
        '<span class="score-val">' + pct + '%</span></div>';
    }).join('');

    const sip = J.sipIndex(r);
    const groups = ['비겁', '식상', '재성', '관성', '인성'];
    const sipBars = groups.map(function (g) {
      return '<div class="score-row"><span class="score-lb">' + g + '</span><span class="score-bar"><i style="width:' + Math.max(3, Math.round(sip.groupPct[g])) + '%"></i></span><span class="score-val">' + Math.round(sip.groupPct[g]) + '%</span></div>';
    }).join('');

    const pillars = ['year', 'month', 'day', 'hour'].map(function (k) {
      const p = r.pillars.filter(function (x) { return x.key === k; })[0];
      if (!p) return '';
      const g = p.unknown ? null : p.ganji;
      return '<div class="pillar' + (k === 'day' ? ' is-day' : '') + '"><span class="pl-label">' + { year: '년주', month: '월주', day: '일주', hour: '시주' }[k] + '</span>' +
        '<span class="pl-glyph">' + (g ? E.tables.STEMS[g.stem].hanja + E.tables.BRANCHES[g.branch].hanja : '時?') + '</span>' +
        '<span class="pl-sip">' + (p.unknown ? '시각 모름' : J.SIP[p.stem.sip === null ? 0 : p.stem.sip] + ' · ' + J.SIP[p.branch.sip]) + '</span></div>';
    }).join('');

    J.$('#sajuPanel').innerHTML =
      '<h2 class="panel-title"><span class="dot"></span>이름을 고른 기준 — ' + J.esc(r.input.name) + ' 님의 사주 <span class="pt-sub">용신·부족 오행·십성 비중</span></h2>' +
      '<div class="two-col">' +
        '<div><div class="pillars" style="margin-top:0">' + pillars + '</div>' +
          '<p class="note" style="margin-top:10px">일간 <b>' + r.dayMaster.hangul + '(' + r.dayMaster.hanja + ')</b> · ' + J.esc(r.eokbu.level) + ' · ' + J.esc(r.gyeokguk.name) + '<br>' +
          '용신 <b>' + r.yongsin.yongKey + '(' + J.OH_HANJA[r.yongsin.yongKey] + ')</b>, 희신 <b>' + r.yongsin.heeKey + '(' + J.OH_HANJA[r.yongsin.heeKey] + ')</b> — ' + J.esc(r.yongsin.method) + ' 기준</p>' +
        '</div>' +
        '<div><h5 style="font-size:11px;letter-spacing:.14em;color:var(--gold);margin:0 0 6px">오행 비중 (지장간 가중)</h5>' + bars +
          '<h5 style="font-size:11px;letter-spacing:.14em;color:var(--gold);margin:12px 0 6px">십성 그룹 비중</h5>' + sipBars + '</div>' +
      '</div>';
  }

  /* ================= 조언 패널 ================= */
  function renderAdvice() {
    const r = state.r;
    const yong = r.yongsin.yongKey, hee = r.yongsin.heeKey;
    const lack = J.ohIndex(r).lack;
    const isBrand = state.mode === 'brand';

    // 추천 글자 (용신·부족 오행 음령)
    const wantEls = [yong];
    if (hee !== yong) wantEls.push(hee);
    lack.forEach(function (l) { if (wantEls.indexOf(l) < 0) wantEls.push(l); });
    const picks = [];
    Object.keys(window.JW_HANJA).forEach(function (syl) {
      const el = ohOf(syl);
      if (wantEls.indexOf(el) < 0) return;
      const list = window.JW_HANJA[syl];
      if (!list.length) return;
      picks.push({ syl: syl, el: el, hanja: list[0][0], mean: list[0][2] });
    });
    const pickHtml = wantEls.map(function (el) {
      const sel = picks.filter(function (p) { return p.el === el; }).slice(0, 10);
      return '<div class="stat-cell is-gold">' +
        '<b style="color:var(--gold)">' + el + '(' + J.OH_HANJA[el] + ') — 초성 ' + initialHint(el) + '</b>' +
        '<p style="margin:4px 0 0;font-size:11.5px;color:var(--ink-3);line-height:1.6">' + sel.map(function (p) { return p.syl + '(' + p.hanja + ')'; }).join(' · ') + '</p></div>';
    }).join('');

    const checks = [];
    const c = state.cands[0];
    c.syls.forEach(function (s) {
      if (!s.strokes) checks.push(s.syl + '의 한자 획수가 비어 있습니다. 한자를 고르거나 획수를 직접 넣으면 4격이 정확해집니다.');
    });
    if (c.name && /(.)\1/.test(c.name)) checks.push('같은 글자가 두 번 들어갑니다. 부를 때 리듬은 좋지만 수리에서는 힘이 겹칩니다.');
    if (c.name.length >= 2 && c.name[c.name.length - 1].match(/[ㄱ-ㅎ]/)) checks.push('받침이 있는 끝글자는 또렷하지만 세게 들립니다. 성이 한 글자면 소리 내어 세 번 불러 보세요.');
    if (!checks.length) checks.push('획수·발음에서 바로 걸리는 부분은 없습니다. 이름을 세 번 소리 내어 부르고, 성과 이어 붙였을 때 어색하지 않은지 확인하세요.');
    checks.push(isBrand ? '상호는 상표 등록 가능 여부를 특허청(kipris.go.kr)에서 먼저 확인하세요. 같은 이름이 있으면 간판을 바꾸는 비용이 큽니다.' : '개명은 가정법원 허가가 필요하고, 허가 결정 후 1개월 안에 주민센터에 신고합니다. 재학·재직 중이면 서류 제출 시 개명 사실을 함께 알려야 합니다.');

    J.$('#advicePanel').innerHTML =
      '<h2 class="panel-title"><span class="dot"></span>' + (isBrand ? '상호를 다듬는 기준' : '이름을 다듬는 기준') + ' <span class="pt-sub">기운 · 수리 · 발음</span></h2>' +
      '<h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:0 0 8px">' + J.esc(r.input.name) + ' 님께 이름으로 채워 주면 좋은 기운</h5>' +
      '<div class="stat-grid">' + pickHtml + '</div>' +
      '<p class="note">위 글자는 <b>' + J.esc(wantEls.join('·')) + '</b> 음령을 가진 인명용 한자 중 일부입니다. 뜻과 획수는 표에 따라 다르므로 최종 후보 2~3개를 위에서 다시 감정해 보세요.</p>' +
      '<h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:18px 0 8px">' + (isBrand ? '상호 점검' : '개명·작명 시 확인할 것') + '</h5>' +
      '<ul class="advice-list">' + checks.map(function (t, i) { return '<li><span class="num">' + (i + 1) + '</span>' + J.esc(t) + '</li>'; }).join('') + '</ul>';
  }

  /* ================= 브랜드 추가 패널 ================= */
  function brandExtra(c, sc, r) {
    const yong = r.yongsin.yongKey;
    const KW = {
      목: ['시작', '성장', '새로움', '배움', '초록', '한결같이'],
      화: ['열정', '빛', '무대', '따뜻함', '이야기', '눈에 띄는'],
      토: ['신뢰', '중심', '오래', '단단함', '손때', '우리 동네'],
      금: ['정확', '결단', '깔끔', '프리미엄', '원칙', '반듯한'],
      수: ['흐름', '지혜', '연결', '깊이', '유연함', '고요한'],
    };
    const PAL = {
      목: [['#2F7D4F', '진한 초록'], ['#7FB069', '풀잎'], ['#C8D5A3', '연둣빛'], ['#EAF0D8', '아이보리 그린']],
      화: [['#B93B2B', '적갈'], ['#E0603C', '주홍'], ['#F2A65A', '살구'], ['#F7D9C4', '복숭아빛']],
      토: [['#8A6642', '황토'], ['#C9A24A', '골드'], ['#EBD5B3', '모래'], ['#F5EBDC', '한지']],
      금: [['#6F7B8C', '청회'], ['#B6C0CE', '은빛'], ['#E3E7ED', '안개'], ['#F7F8FA', '설백']],
      수: [['#1D3A5F', '감청'], ['#3A6EA5', '물빛'], ['#7FA8D9', '하늘'], ['#D6E4F0', '옅은 물빛']],
    };
    const kw = KW[yong] || KW.토;
    const pal = PAL[yong] || PAL.토;
    const readTxt = c.read || '';
    const scoreLine = sc.total >= 72 ? '사주와 결이 잘 맞습니다' : sc.total >= 58 ? '무난하지만 한 글자 더 다듬을 만합니다' : '사주가 원하는 기운이 약해 색·문구로 보완하는 편이 좋습니다';

    return '<section class="panel" style="margin-top:16px">' +
      '<h2 class="panel-title"><span class="dot"></span>' + J.esc(c.name) + ' — 상호로 쓸 때 <span class="pt-sub">' + scoreLine + '</span></h2>' +
      '<div class="two-col">' +
        '<div>' +
          '<h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:0 0 8px">추천 키워드 (로그인 · 슬로건)</h5>' +
          '<div class="kw">' + kw.map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
          '<p class="note">' + J.esc(r.input.name) + ' 님의 용신이 ' + yong + '(' + J.OH_HANJA[yong] + ')이라, 상호·슬로건에 ' + yong + ' 결의 낱말을 쓰면 브랜드 인상이 사주와 같은 방향을 봅니다.' + (readTxt ? ' 한글 발음은 「' + J.esc(readTxt) + '」으로 읽어 음령을 계산했습니다.' : '') + '</p>' +
        '</div>' +
        '<div>' +
          '<h5 style="font-size:11.5px;letter-spacing:.14em;color:var(--gold);margin:0 0 8px">오행 색감 제안</h5>' +
          '<div class="palette">' + pal.map(function (p) { return '<div class="sw"><i style="background:' + p[0] + '"></i><span>' + p[1] + '<br>' + p[0] + '</span></div>'; }).join('') + '</div>' +
          '<p class="note">주색 1 + 보조색 1 + 바탕색 1로만 쓰면 로고가 멀리서도 읽힙니다. 골드(#D4AF37)는 포인트로만.</p>' +
        '</div>' +
      '</div>' +
      (state.mode === 'brand' ? '<p class="note" style="margin-top:14px">영문 상호는 발음의 첫소리를 한글 음령으로 옮겨 계산합니다. 한글 발음을 함께 넣으면 더 정확해집니다. 상표 출원 전 <b>kipris.go.kr</b>에서 동일·유사 상표를 확인하세요.</p>' : '') +
    '</section>';
  }

  document.addEventListener('DOMContentLoaded', init);

  window.__JW_NAMING = { state: state, scoreName: scoreName, fourGrid: fourGrid, choOf: choOf };
})();
