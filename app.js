(function () {
  'use strict';

  var STORAGE_KEY = 'hangulCards';

  var SEED = [
    { id: 1, word: 'ㅏ', meaning_en: 'a', meaning_zh: '啊', status: 0, type: 'letter' },
    { id: 2, word: 'ㅓ', meaning_en: 'eo', meaning_zh: '哦', status: 0, type: 'letter' },
    { id: 3, word: 'ㅗ', meaning_en: 'o', meaning_zh: '哦', status: 0, type: 'letter' },
    { id: 4, word: 'ㅜ', meaning_en: 'u', meaning_zh: '乌', status: 0, type: 'letter' },
    { id: 5, word: 'ㅡ', meaning_en: 'eu', meaning_zh: '呃', status: 0, type: 'letter' },
    { id: 6, word: 'ㅣ', meaning_en: 'i', meaning_zh: '衣', status: 0, type: 'letter' },
    { id: 7, word: 'ㄱ', meaning_en: 'g/k', meaning_zh: '哥', status: 0, type: 'letter' },
    { id: 8, word: 'ㄴ', meaning_en: 'n', meaning_zh: '呢', status: 0, type: 'letter' },
    { id: 9, word: 'ㅁ', meaning_en: 'm', meaning_zh: '么', status: 0, type: 'letter' },
    { id: 10, word: 'ㅅ', meaning_en: 's', meaning_zh: '思', status: 0, type: 'letter' },
    { id: 11, word: '사과', meaning_en: 'apple', meaning_zh: '苹果', status: 0, type: 'word' },
    { id: 12, word: '커피', meaning_en: 'coffee', meaning_zh: '咖啡', status: 0, type: 'word' },
    { id: 13, word: '물', meaning_en: 'water', meaning_zh: '水', status: 0, type: 'word' },
    { id: 14, word: '사람', meaning_en: 'person', meaning_zh: '人', status: 0, type: 'word' },
    { id: 15, word: '책', meaning_en: 'book', meaning_zh: '书', status: 0, type: 'word' },
    { id: 16, word: '안녕하세요', meaning_en: 'hello', meaning_zh: '你好', status: 0, type: 'word' }
  ];

  var cards = [];
  var session = [];
  var sessionIndex = 0;
  var isFlipped = false;
  var currentCard = null;
  var knownCount = 0;
  var unknownCount = 0;
  var sessionRated = {};
  var drag = null;
  var advanceTimer = null;
  var advancing = false;

  // ---- DOM ----
  var deck = document.getElementById('deck');
  var cardEl = document.getElementById('card');
  var wordFront = document.getElementById('wordFront');
  var meaningEn = document.getElementById('meaningEn');
  var meaningZh = document.getElementById('meaningZh');
  var speakerFront = document.getElementById('speakerFront');
  var speakerBack = document.getElementById('speakerBack');
  var actionsEl = document.getElementById('actions');
  var btnUnknown = document.getElementById('btnUnknown');
  var btnKnown = document.getElementById('btnKnown');
  var progressText = document.getElementById('progressText');
  var progressFill = document.getElementById('progressFill');
  var importTextarea = document.getElementById('importTextarea');
  var btnImport = document.getElementById('btnImport');
  var importMsg = document.getElementById('importMsg');
  var overlay = document.getElementById('overlay');
  var overlayTitle = document.getElementById('overlayTitle');
  var overlayStats = document.getElementById('overlayStats');
  var overlayBtn = document.getElementById('overlayBtn');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));

  // ---- 存储 ----
  function saveCards() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cards)); }
    catch (e) { /* ignore */ }
  }

  function loadCards() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        cards = JSON.parse(raw);
        if (!Array.isArray(cards)) throw new Error('bad data');
        var existing = {};
        var nextId = 0;
        cards.forEach(function (c) { existing[c.word] = true; if (c.id > nextId) nextId = c.id; });
        nextId += 1;
        var changed = false;
        SEED.forEach(function (s) {
          if (!existing[s.word]) {
            cards.push({ id: nextId++, word: s.word, meaning_en: s.meaning_en, meaning_zh: s.meaning_zh, status: s.status, type: s.type });
            existing[s.word] = true;
            changed = true;
          }
        });
        if (changed) saveCards();
      } else {
        cards = SEED.map(function (s) { return Object.assign({}, s); });
        saveCards();
      }
    } catch (e) {
      cards = SEED.map(function (s) { return Object.assign({}, s); });
      saveCards();
    }
  }

  // ---- 语音 ----
  function speakKorean(text) {
    if (!('speechSynthesis' in window)) {
      showToast('当前浏览器不支持语音朗读');
      return;
    }
    var synth = window.speechSynthesis;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    var voices = synth.getVoices();
    for (var i = 0; i < voices.length; i++) {
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ko') === 0) {
        u.voice = voices[i];
        break;
      }
    }
    synth.speak(u);
  }

  // ---- 会话 ----
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function buildSession() {
    var pool = cards.filter(function (c) { return c.status === 0 || c.status === 2; });
    shuffle(pool);
    session = pool.slice(0, 10);
    sessionIndex = 0;
    knownCount = 0;
    unknownCount = 0;
    sessionRated = {};
  }

  function setWordSize(word) {
    var len = word.length;
    var size;
    if (len <= 1) size = 'min(33vw, 36vh)';
    else if (len === 2) size = 'min(22vw, 24vh)';
    else if (len === 3) size = 'min(18vw, 20vh)';
    else if (len === 4) size = 'min(15vw, 16vh)';
    else size = 'min(13vw, 15vh)';
    wordFront.style.fontSize = size;
  }

  function renderCard() {
    currentCard = session[sessionIndex];
    if (!currentCard) { showComplete(); return; }
    // 瞬时复位为正面，避免播放“倒转回正面”的动画导致先露出背面
    cardEl.style.transition = 'none';
    isFlipped = false;
    cardEl.classList.remove('flipped');
    void cardEl.offsetWidth; // 强制回流，确保本帧内完成复位
    cardEl.style.transition = '';
    actionsEl.classList.add('hidden');
    wordFront.textContent = currentCard.word;
    meaningEn.textContent = currentCard.meaning_en || '—';
    meaningZh.textContent = currentCard.meaning_zh || '';
    setWordSize(currentCard.word);
    updateProgress();
  }

  function updateProgress() {
    var total = session.length;
    var done = sessionIndex;
    progressText.textContent = Math.min(done + 1, total) + ' / ' + total;
    progressFill.style.width = (total ? (done / total) * 100 : 0) + '%';
  }

  function flip() {
    if (!currentCard) return;
    isFlipped = !isFlipped;
    cardEl.classList.toggle('flipped', isFlipped);
    actionsEl.classList.toggle('hidden', !isFlipped);
    speakKorean(currentCard.word);
  }

  function answer(status) {
    if (!currentCard) return;
    var prev = sessionRated[currentCard.id];
    if (prev === 1) knownCount--;
    else if (prev === 2) unknownCount--;
    sessionRated[currentCard.id] = status;
    if (status === 1) knownCount++; else unknownCount++;
    currentCard.status = status;
    saveCards();
    animateAdvance(status);
  }

  function animateAdvance(status) {
    if (advancing) return;
    advancing = true;
    clearTimeout(advanceTimer);
    var dir = status === 1 ? 1 : -1;
    var off = window.innerWidth + 60;
    var outX = dir * off;
    var inX = -dir * off;

    // 1) 当前卡片按选择方向滑出屏幕（认识向右、不认识向左）
    deck.style.transition = 'transform .25s cubic-bezier(.4,0,.2,1)';
    deck.style.transform = 'translateX(' + outX + 'px)';

    setTimeout(function () {
      // 2) 完全出屏后：瞬时移到反方向屏外，并加载下一张（正面、无动画）
      deck.style.transition = 'none';
      deck.style.transform = 'translateX(' + inX + 'px)';
      goToCard(sessionIndex + 1);

      // 3) 从反方向平滑滑入归位
      void deck.offsetWidth;
      deck.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)';
      deck.style.transform = 'translateX(0)';

      setTimeout(function () {
        deck.style.transition = 'none';
        deck.style.transform = '';
        advancing = false;
      }, 320);
    }, 250);
  }

  function goToCard(idx) {
    if (idx >= session.length) { showComplete(); return; }
    if (idx < 0) idx = 0;
    sessionIndex = idx;
    renderCard();
  }

  function nextCard() { goToCard(sessionIndex + 1); }
  function prevCard() { goToCard(sessionIndex - 1); }

  function showComplete() {
    var remaining = cards.filter(function (c) { return c.status === 0 || c.status === 2; }).length;
    if (remaining === 0) {
      overlayTitle.textContent = '🎉 全部掌握';
      overlayStats.textContent = '';
      overlayBtn.textContent = '重新学习全部';
      overlayBtn.onclick = resetAll;
    } else {
      overlayTitle.textContent = '🎉 本组完成';
      overlayStats.textContent = '认识 ' + knownCount + ' · 不认识 ' + unknownCount;
      overlayBtn.textContent = '再来一组';
      overlayBtn.onclick = startSession;
    }
    overlay.classList.add('show');
  }

  function resetAll() {
    cards.forEach(function (c) { c.status = 0; });
    saveCards();
    startSession();
  }

  function startSession() {
    overlay.classList.remove('show');
    buildSession();
    if (session.length === 0) {
      showComplete();
      return;
    }
    renderCard();
  }

  // ---- 导入 ----
  function parseImport(text) {
    var out = [];
    text.split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      var parts = t.split(',').map(function (s) { return s.trim(); });
      var word = parts[0] || '';
      if (!word) return;
      out.push({ word: word, meaning_en: parts[1] || '', meaning_zh: parts[2] || '' });
    });
    return out;
  }

  function doImport() {
    var parsed = parseImport(importTextarea.value);
    if (parsed.length === 0) {
      importMsg.textContent = '未识别到有效行，格式：韩文,英文,中文';
      return;
    }
    var existing = {};
    var nextId = 0;
    cards.forEach(function (c) { existing[c.word] = true; if (c.id > nextId) nextId = c.id; });
    nextId += 1;
    var added = 0, skipped = 0;
    parsed.forEach(function (p) {
      if (existing[p.word]) { skipped++; return; }
      cards.push({ id: nextId++, word: p.word, meaning_en: p.meaning_en, meaning_zh: p.meaning_zh, status: 0, type: 'word' });
      existing[p.word] = true;
      added++;
    });
    saveCards();
    importMsg.textContent = '✅ 导入 ' + added + ' 张' + (skipped ? '，跳过重复 ' + skipped + ' 张' : '');
    importTextarea.value = '';
  }

  // ---- Tab ----
  function switchTab(name) {
    tabs.forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === name); });
    document.getElementById('view-learn').classList.toggle('active', name === 'learn');
    document.getElementById('view-import').classList.toggle('active', name === 'import');
  }

  // ---- 轻提示 ----
  var toastTimer = null;
  function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  // ---- 手势事件（左右滑动切换 / 点击翻转） ----
  deck.addEventListener('pointerdown', function (e) {
    clearTimeout(advanceTimer);
    if (e.target.closest('.speaker-btn')) { drag = null; return; }
    deck.style.transition = 'none';
    deck.style.transform = '';
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, active: false };
    if (deck.setPointerCapture) { try { deck.setPointerCapture(e.pointerId); } catch (err) {} }
  });

  deck.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;
    if (!drag.active && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
      drag.active = true;
    }
    if (drag.active) {
      deck.style.transform = 'translateX(' + dx + 'px)';
    }
  });

  deck.addEventListener('pointerup', function (e) {
    if (!drag || e.pointerId !== drag.id) { drag = null; return; }
    var d = drag;
    drag = null;
    var dx = e.clientX - d.x;
    var dy = e.clientY - d.y;

    if (!d.active && Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) {
      deck.style.transition = 'transform .2s ease';
      deck.style.transform = '';
      return;
    }

    deck.style.transition = 'transform .2s ease';
    if (d.active) {
      var w = deck.offsetWidth;
      if (Math.abs(dx) > w * 0.25) {
        deck.style.transform = 'translateX(' + (dx < 0 ? -w : w) + 'px)';
        var dir = dx < 0 ? 'next' : 'prev';
        advanceTimer = setTimeout(function () {
          deck.style.transition = 'none';
          deck.style.transform = '';
          if (dir === 'next') nextCard(); else prevCard();
        }, 200);
      } else {
        deck.style.transform = '';
      }
    } else {
      deck.style.transform = '';
      flip();
    }
  });

  deck.addEventListener('pointercancel', function () {
    drag = null;
    deck.style.transition = 'transform .2s ease';
    deck.style.transform = '';
  });

  speakerFront.addEventListener('click', function (e) {
    e.stopPropagation();
    if (currentCard) speakKorean(currentCard.word);
  });
  speakerBack.addEventListener('click', function (e) {
    e.stopPropagation();
    if (currentCard) speakKorean(currentCard.word);
  });
  btnUnknown.addEventListener('click', function () { answer(2); });
  btnKnown.addEventListener('click', function () { answer(1); });
  btnImport.addEventListener('click', doImport);
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { switchTab(t.getAttribute('data-tab')); });
  });

  // 预热语音列表（部分浏览器异步加载）
  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () { window.speechSynthesis.getVoices(); };
    }
  }

  // ---- 初始化 ----
  loadCards();
  switchTab('learn');
  startSession();
})();
