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
  var overlayBtn2 = document.getElementById('overlayBtn2');
  var statTotal = document.getElementById('statTotal');
  var statKnown = document.getElementById('statKnown');
  var statUnknown = document.getElementById('statUnknown');
  var libraryList = document.getElementById('libraryList');
  var btnLibraryMenu = document.getElementById('btnLibraryMenu');
  var confirmOverlay = document.getElementById('confirmOverlay');
  var confirmTitle = document.getElementById('confirmTitle');
  var confirmMsg = document.getElementById('confirmMsg');
  var btnConfirmCancel = document.getElementById('btnConfirmCancel');
  var btnConfirmOk = document.getElementById('btnConfirmOk');
  var menuOverlay = document.getElementById('menuOverlay');
  var btnMenuExport = document.getElementById('btnMenuExport');
  var btnMenuImport = document.getElementById('btnMenuImport');
  var btnMenuClose = document.getElementById('btnMenuClose');
  var backupOverlay = document.getElementById('backupOverlay');
  var backupTitle = document.getElementById('backupTitle');
  var backupHint = document.getElementById('backupHint');
  var backupTextarea = document.getElementById('backupTextarea');
  var btnBackupCancel = document.getElementById('btnBackupCancel');
  var btnBackupAction = document.getElementById('btnBackupAction');
  var apiKeyInput = document.getElementById('apiKeyInput');
  var btnSaveKey = document.getElementById('btnSaveKey');
  var settingsMsg = document.getElementById('settingsMsg');
  var btnOpenQuiz = document.getElementById('btnOpenQuiz');
  var quizView = document.getElementById('quizView');
  var btnQuizBack = document.getElementById('btnQuizBack');
  var quizBody = document.getElementById('quizBody');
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
      overlayStats.textContent = '已掌握全部 ' + cards.length + ' 个单词';
      overlayBtn.textContent = '查看词库';
      overlayBtn.onclick = viewLibrary;
      overlayBtn2.style.display = 'block';
      overlayBtn2.textContent = '重新学习全部';
      overlayBtn2.onclick = resetAll;
    } else {
      overlayTitle.textContent = '🎉 本组完成';
      overlayStats.textContent = '认识 ' + knownCount + ' · 不认识 ' + unknownCount;
      overlayBtn.textContent = '再来一组';
      overlayBtn.onclick = startSession;
      overlayBtn2.style.display = 'none';
    }
    overlay.classList.add('show');
  }

  function viewLibrary() {
    overlay.classList.remove('show');
    switchTab('library');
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

  // ---- 词库 ----
  var confirmCallback = null;

  function renderLibrary() {
    var total = cards.length;
    var known = 0, unknown = 0;
    cards.forEach(function (c) {
      if (c.status === 1) known++;
      else if (c.status === 2) unknown++;
    });
    statTotal.textContent = total;
    statKnown.textContent = known;
    statUnknown.textContent = unknown;

    libraryList.innerHTML = '';

    if (cards.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'flex flex-1 flex-col items-center justify-center py-16 text-center';
      var emoji = document.createElement('div');
      emoji.className = 'text-3xl';
      emoji.textContent = '🍃';
      var label = document.createElement('div');
      label.className = 'mt-2 text-[14px] text-[#B8B8B8]';
      label.textContent = '暂无单词，去导入页添加吧';
      empty.appendChild(emoji);
      empty.appendChild(label);
      libraryList.appendChild(empty);
      return;
    }

    cards.forEach(function (c) {
      libraryList.appendChild(buildLibraryRow(c));
    });
  }

  function buildLibraryRow(card) {
    var row = document.createElement('div');
    row.className = 'flex shrink-0 items-center gap-3 rounded-[20px] bg-white p-4 shadow-[0_2px_12px_rgb(0,0,0,0.03)]';

    var info = document.createElement('div');
    info.className = 'min-w-0 flex-1';

    var word = document.createElement('div');
    word.className = 'truncate text-[22px] font-semibold leading-tight text-[#2C2C2C]';
    word.textContent = card.word;

    var meaning = document.createElement('div');
    meaning.className = 'mt-1 truncate text-[13px] text-[#8E8E8E]';
    meaning.textContent = [card.meaning_en, card.meaning_zh].filter(Boolean).join(' · ') || '—';

    info.appendChild(word);
    info.appendChild(meaning);

    var badge = document.createElement('button');
    badge.className = 'shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium transition-transform active:scale-95 ' + statusBadgeClass(card.status);
    badge.textContent = statusLabel(card.status);
    badge.setAttribute('aria-label', '切换掌握状态');
    badge.addEventListener('click', function () { toggleStatus(card.id); });

    var btnDelete = document.createElement('button');
    btnDelete.className = 'shrink-0 flex h-9 w-9 items-center justify-center rounded-full text-[#C9B9B9] transition-colors active:bg-[#F7EBEB] active:text-[#8B5A5A]';
    btnDelete.setAttribute('aria-label', '删除');
    btnDelete.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>';
    btnDelete.addEventListener('click', function () { deleteCard(card.id); });

    row.appendChild(info);
    row.appendChild(badge);
    row.appendChild(btnDelete);
    return row;
  }

  function findCard(id) {
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].id === id) return cards[i];
    }
    return null;
  }

  function toggleStatus(id) {
    var card = findCard(id);
    if (!card) return;
    card.status = (card.status === 1) ? 2 : 1;
    saveCards();
    renderLibrary();
  }

  function statusLabel(status) {
    if (status === 1) return '认识';
    if (status === 2) return '不认识';
    return '未学';
  }

  function statusBadgeClass(status) {
    if (status === 1) return 'bg-[#E8F0EA] text-[#4A6B53]';
    if (status === 2) return 'bg-[#F7EBEB] text-[#8B5A5A]';
    return 'bg-[#F1F0EE] text-[#8E8E8E]';
  }

  function deleteCard(id) {
    var card = findCard(id);
    if (!card) return;
    confirmAction('删除卡片', '确定删除「' + card.word + '」吗？删除后不可恢复。', function () {
      cards = cards.filter(function (c) { return c.id !== id; });
      saveCards();
      renderLibrary();
      showToast('已删除');
    }, true);
  }

  function confirmAction(title, msg, onConfirm, danger) {
    confirmTitle.textContent = title;
    confirmMsg.textContent = msg;
    confirmCallback = onConfirm;
    btnConfirmOk.className = danger
      ? 'h-12 flex-1 rounded-full bg-[#8B5A5A] text-[15px] font-medium text-white transition-transform active:scale-[0.98]'
      : 'h-12 flex-1 rounded-full bg-[#A3B1C6] text-[15px] font-medium text-white transition-transform active:scale-[0.98]';
    confirmOverlay.classList.add('show');
  }

  function closeConfirm() {
    confirmOverlay.classList.remove('show');
    confirmCallback = null;
  }

  // ---- 备份与恢复 ----
  var backupMode = 'export';

  function openBackupExport() {
    backupMode = 'export';
    backupTitle.textContent = '导出备份';
    backupHint.textContent = '复制下面的数据，粘贴保存到备忘录或文件中';
    backupTextarea.value = JSON.stringify(cards, null, 2);
    btnBackupAction.textContent = '复制';
    backupOverlay.classList.add('show');
  }

  function openBackupImport() {
    backupMode = 'import';
    backupTitle.textContent = '恢复备份';
    backupHint.textContent = '粘贴之前导出的备份数据，然后点「恢复」';
    backupTextarea.value = '';
    btnBackupAction.textContent = '恢复';
    backupOverlay.classList.add('show');
  }

  function closeBackup() {
    backupOverlay.classList.remove('show');
  }

  function openMenu() {
    menuOverlay.classList.add('show');
  }

  function closeMenu() {
    menuOverlay.classList.remove('show');
  }

  function backupAction() {
    if (backupMode === 'export') copyBackupText();
    else restoreBackupText();
  }

  function copyBackupText() {
    var text = backupTextarea.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('✅ 已复制备份数据');
      }, function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    backupTextarea.focus();
    backupTextarea.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    showToast(ok ? '✅ 已复制备份数据' : '复制失败，请长按文本手动复制');
  }

  function restoreBackupText() {
    var text = backupTextarea.value.trim();
    if (!text) { showToast('请先粘贴备份数据'); return; }
    try {
      var data = JSON.parse(text);
      if (!Array.isArray(data) || data.length === 0) throw new Error('bad');
      for (var i = 0; i < data.length; i++) {
        if (!data[i] || typeof data[i].word !== 'string' || !data[i].word) throw new Error('bad card');
      }
      cards = data;
      saveCards();
      closeBackup();
      renderLibrary();
      showToast('✅ 已恢复 ' + cards.length + ' 张卡片');
    } catch (e) {
      showToast('备份数据无效，无法恢复');
    }
  }

  // ---- 设置（API Key） ----
  var API_KEY_STORAGE = 'hangulCardsApiKey';
  var settingsMsgTimer = null;

  function getApiKey() {
    try { return localStorage.getItem(API_KEY_STORAGE) || ''; }
    catch (e) { return ''; }
  }

  function saveApiKey() {
    var key = apiKeyInput.value.trim();
    try { localStorage.setItem(API_KEY_STORAGE, key); } catch (e) {}
    settingsMsg.textContent = key ? '✅ 已保存' : '已清空 API Key';
    clearTimeout(settingsMsgTimer);
    settingsMsgTimer = setTimeout(function () { settingsMsg.textContent = ''; }, 2200);
  }

  // ---- AI 测验 ----
  var QUIZ_API_URL = 'https://api.deepseek.com/chat/completions';
  var QUIZ_MODEL = 'deepseek-chat';
  var QUIZ_SYSTEM_PROMPT = '你是一位韩语老师。根据用户给出的单词，编写一段韩语短文（不超过3句话）和对应的填空测验题。严格只返回一个 JSON 对象，不要使用 markdown 代码块，不要输出任何额外文字。JSON 结构：{"text":"韩语短文","translation":"中文翻译","questions":[{"question":"填空题（韩文，空位用 ____ 表示）","answer":"答案（韩文）"}]}';

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildQuizUserPrompt(words) {
    var list = words.map(function (w) {
      return w.word + (w.meaning_zh ? '（' + w.meaning_zh + '）' : '');
    }).join('、');
    return '请根据以下单词生成一篇短文和填空题：\n' + list +
      '\n\n要求：短文不超过3句话，尽量自然用上这些单词；出 2~4 道填空题，每道针对其中一个单词。';
  }

  function sampleQuizWords() {
    var pool = cards.slice();
    shuffle(pool);
    return pool.slice(0, 5);
  }

  function friendlyHttpError(status) {
    if (status === 401) return 'API Key 无效，请到设置页检查';
    if (status === 402) return '账户余额不足';
    if (status === 429) return '请求过于频繁，请稍后再试';
    if (status >= 500) return '服务暂时不可用，请稍后再试';
    return '服务返回错误（状态码 ' + status + '）';
  }

  function parseQuiz(text) {
    var s = String(text || '').trim();
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
    try {
      var obj = JSON.parse(s);
      if (obj && typeof obj.text === 'string' && Array.isArray(obj.questions)) {
        return { ok: true, data: obj };
      }
      throw new Error('bad shape');
    } catch (e) {
      return { ok: false, raw: s || String(text) };
    }
  }

  function callQuizAPI(apiKey, words, onSuccess, onError) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 60000);

    fetch(QUIZ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: QUIZ_MODEL,
        messages: [
          { role: 'system', content: QUIZ_SYSTEM_PROMPT },
          { role: 'user', content: buildQuizUserPrompt(words) }
        ],
        temperature: 0.7,
        stream: false,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        onError(friendlyHttpError(res.status));
        return null;
      }
      return res.json();
    }).then(function (data) {
      if (!data) return;
      var content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!content) { onError('AI 返回内容为空，请重试'); return; }
      onSuccess(String(content));
    }).catch(function (e) {
      clearTimeout(timer);
      if (e && e.name === 'AbortError') onError('请求超时，请稍后再试');
      else onError('网络异常，请检查网络连接');
    });
  }

  function openQuiz() {
    quizView.classList.add('show');
    if (!getApiKey()) renderQuizNoKey();
    else renderQuizReady();
  }

  function closeQuiz() {
    quizView.classList.remove('show');
  }

  function renderQuizNoKey() {
    quizBody.innerHTML =
      '<div class="quiz-empty">' +
        '<div style="font-size:32px">🔑</div>' +
        '<p style="margin:12px 0 4px;font-size:15px;color:#2C2C2C">还没有配置 API Key</p>' +
        '<p style="font-size:12px;color:#B8B8B8">请先到「设置」页填写 DeepSeek API Key</p>' +
      '</div>' +
      '<button data-action="go-settings" class="h-12 w-full rounded-full bg-[#A3B1C6] text-[15px] font-medium text-white transition-transform active:scale-[0.98]">去设置</button>';
  }

  function renderQuizReady() {
    quizBody.innerHTML =
      '<div class="quiz-empty">' +
        '<div style="font-size:32px">✨</div>' +
        '<p style="margin:12px 0 4px;font-size:15px;color:#2C2C2C">让 AI 根据你的单词本出题</p>' +
        '<p style="font-size:12px;color:#B8B8B8">会从单词本随机抽几个单词，生成韩语短文和填空题</p>' +
      '</div>' +
      '<button data-action="generate" class="h-12 w-full rounded-full bg-[#A3B1C6] text-[15px] font-medium text-white transition-transform active:scale-[0.98]">生成 AI 测验</button>';
  }

  function renderQuizLoading() {
    quizBody.innerHTML =
      '<div class="quiz-loading">' +
        '<div class="quiz-spinner"></div>' +
        '<div>AI 老师正在备课...</div>' +
      '</div>';
  }

  function renderQuizError(msg) {
    quizBody.innerHTML =
      '<div class="quiz-error">⚠️ ' + escapeHtml(msg) + '</div>' +
      '<button data-action="generate" class="h-12 w-full rounded-full bg-[#A3B1C6] text-[15px] font-medium text-white transition-transform active:scale-[0.98]">重试</button>';
  }

  function renderQuizResult(content) {
    var parsed = parseQuiz(content);
    var html = '';

    if (parsed.ok) {
      var d = parsed.data;
      html += '<div class="quiz-card">' +
        '<div class="quiz-label">韩语短文</div>' +
        '<div class="quiz-text">' + escapeHtml(d.text || '') + '</div>' +
        (d.translation ? '<div class="quiz-trans">' + escapeHtml(d.translation) + '</div>' : '') +
      '</div>';

      var qs = d.questions || [];
      html += '<div class="quiz-card">' +
        '<div class="quiz-label">小测验（' + qs.length + ' 题）</div>';
      qs.forEach(function (q, i) {
        html += '<div class="quiz-q">' +
          '<div class="quiz-q-head"><span class="quiz-q-num">' + (i + 1) + '</span>' +
          '<span class="quiz-q-text">' + escapeHtml(q.question || '') + '</span></div>' +
          '<button class="quiz-q-answer" data-action="toggle-answer" data-answer="' + escapeHtml(q.answer || '') + '">查看答案</button>' +
        '</div>';
      });
      html += '</div>';
    } else {
      html += '<div class="quiz-card">' +
        '<div class="quiz-label">AI 返回内容（未解析为结构化题目，已原样展示）</div>' +
        '<div class="quiz-raw-text">' + escapeHtml(parsed.raw) + '</div>' +
      '</div>';
    }

    html += '<button data-action="regen" class="h-12 w-full rounded-full bg-[#A3B1C6] text-[15px] font-medium text-white transition-transform active:scale-[0.98]">重新生成一组</button>';
    quizBody.innerHTML = html;
  }

  function generateQuiz() {
    var key = getApiKey();
    if (!key) { renderQuizNoKey(); return; }
    if (cards.length < 2) {
      renderQuizError('单词太少，请先在词库里导入或积累几个单词');
      return;
    }
    var words = sampleQuizWords();
    renderQuizLoading();
    callQuizAPI(key, words, function (content) {
      renderQuizResult(content);
    }, function (errMsg) {
      renderQuizError(errMsg);
    });
  }

  function toggleAnswer(el) {
    if (el.classList.contains('revealed')) {
      el.classList.remove('revealed');
      el.textContent = '查看答案';
    } else {
      el.classList.add('revealed');
      el.textContent = el.getAttribute('data-answer') || '（无答案）';
    }
  }

  // ---- Tab ----
  function switchTab(name) {
    tabs.forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === name); });
    document.getElementById('view-learn').classList.toggle('active', name === 'learn');
    document.getElementById('view-import').classList.toggle('active', name === 'import');
    document.getElementById('view-library').classList.toggle('active', name === 'library');
    document.getElementById('view-settings').classList.toggle('active', name === 'settings');
    if (name === 'library') {
      renderLibrary();
    } else if (name === 'learn') {
      startSession();
    } else if (name === 'settings') {
      apiKeyInput.value = getApiKey();
    }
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
  btnConfirmCancel.addEventListener('click', closeConfirm);
  btnConfirmOk.addEventListener('click', function () {
    var cb = confirmCallback;
    closeConfirm();
    if (cb) cb();
  });
  btnLibraryMenu.addEventListener('click', openMenu);
  btnMenuExport.addEventListener('click', function () { closeMenu(); openBackupExport(); });
  btnMenuImport.addEventListener('click', function () { closeMenu(); openBackupImport(); });
  btnMenuClose.addEventListener('click', closeMenu);
  btnBackupCancel.addEventListener('click', closeBackup);
  btnBackupAction.addEventListener('click', backupAction);
  btnSaveKey.addEventListener('click', saveApiKey);
  btnOpenQuiz.addEventListener('click', openQuiz);
  btnQuizBack.addEventListener('click', closeQuiz);
  quizBody.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action === 'go-settings') { closeQuiz(); switchTab('settings'); }
    else if (action === 'generate' || action === 'regen') { generateQuiz(); }
    else if (action === 'toggle-answer') { toggleAnswer(el); }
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
  apiKeyInput.value = getApiKey();
  switchTab('learn');

  // 注册 Service Worker，让「添加到主屏幕」的 App 自动更新
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* ignore */ });
    });
  }
})();
