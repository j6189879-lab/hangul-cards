(function () {
  'use strict';

  var STORAGE_KEY = 'hangulCards';

  var SEED = [
    { id: 1, word: '월요일', meaning_en: 'Monday', meaning_zh: '星期一', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 2, word: '화요일', meaning_en: 'Tuesday', meaning_zh: '星期二', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 3, word: '수요일', meaning_en: 'Wednesday', meaning_zh: '星期三', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 4, word: '목요일', meaning_en: 'Thursday', meaning_zh: '星期四', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 5, word: '금요일', meaning_en: 'Friday', meaning_zh: '星期五', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 6, word: '토요일', meaning_en: 'Saturday', meaning_zh: '星期六', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 7, word: '일요일', meaning_en: 'Sunday', meaning_zh: '星期日', status: 0, type: 'word', category: 'nature', subcategory: 'time' },
    { id: 8, word: '선생님', meaning_en: 'teacher', meaning_zh: '老师', status: 0, type: 'word', category: 'health', subcategory: 'occupation' },
    { id: 9, word: '의사', meaning_en: 'doctor', meaning_zh: '医生', status: 0, type: 'word', category: 'health', subcategory: 'occupation' },
    { id: 10, word: '간호사', meaning_en: 'nurse', meaning_zh: '护士', status: 0, type: 'word', category: 'health', subcategory: 'occupation' },
    { id: 11, word: '경찰관', meaning_en: 'police officer', meaning_zh: '警察', status: 0, type: 'word', category: 'health', subcategory: 'occupation' },
    { id: 12, word: '요리사', meaning_en: 'cook', meaning_zh: '厨师', status: 0, type: 'word', category: 'health', subcategory: 'occupation' },
    { id: 13, word: '회사원', meaning_en: 'office worker', meaning_zh: '上班族', status: 0, type: 'word', category: 'society', subcategory: 'work' },
    { id: 14, word: '학생', meaning_en: 'student', meaning_zh: '学生', status: 0, type: 'word', category: 'society', subcategory: 'school' },
    { id: 15, word: '밥', meaning_en: 'rice / meal', meaning_zh: '米饭', status: 0, type: 'word', category: 'life', subcategory: 'diet' },
    { id: 16, word: '빵', meaning_en: 'bread', meaning_zh: '面包', status: 0, type: 'word', category: 'life', subcategory: 'diet' },
    { id: 17, word: '우유', meaning_en: 'milk', meaning_zh: '牛奶', status: 0, type: 'word', category: 'life', subcategory: 'diet' },
    { id: 18, word: '김치', meaning_en: 'kimchi', meaning_zh: '泡菜', status: 0, type: 'word', category: 'life', subcategory: 'diet' },
    { id: 19, word: '고기', meaning_en: 'meat', meaning_zh: '肉', status: 0, type: 'word', category: 'life', subcategory: 'diet' },
    { id: 20, word: '물', meaning_en: 'water', meaning_zh: '水', status: 0, type: 'word', category: 'life', subcategory: 'diet' },
    { id: 21, word: '커피', meaning_en: 'coffee', meaning_zh: '咖啡', status: 0, type: 'word', category: 'life', subcategory: 'diet' }
  ];

  // 旧版内置的「四十音」字母，迁移时从本地数据中移除
  var OLD_LETTER_WORDS = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ', 'ㄱ', 'ㄴ', 'ㅁ', 'ㅅ'];

  // 语义分类（6 主类 + 待整理，含子类）
  var CATEGORIES = {
    health: '👤 人与健康',
    life: '🏠 生活场景',
    society: '🎓 学习工作与社会',
    nature: '🌿 时间数量与自然',
    action: '🏃 动作行为',
    function: '🧩 性质与功能词',
    inbox: '📥 待整理'
  };
  var CATEGORY_ORDER = ['health', 'life', 'society', 'nature', 'action', 'function', 'inbox'];

  var SUB_LABELS = {
    family: '👨‍👩‍👧 家庭', occupation: '💼 职业', body: '🦵 身体', hospital: '🏥 医院', emotion: '😊 情绪',
    daily: '👕 衣食住行', shopping: '🛒 购物', transport: '🚇 交通', diet: '🍜 饮食',
    school: '🏫 学校', work: '💻 职场', exam: '📝 考试', culture: '🏛️ 社会文化',
    time: '🕐 时间', number: '🔢 数字', measure: '⚖️ 量词', weather: '🌦️ 天气', animal_plant: '🐾 动植物',
    daily_action: '🛏️ 日常动作', move: '🚶 移动', give_take: '🤝 给予取得', think_express: '💭 思考表达',
    adjective: '🎨 形容词', adverb: '💫 副词', pronoun: '🙋 代词', particle: '🔗 助词', conjunction: '🔀 连接词', idiom: '💬 惯用语'
  };

  var SUB_ORDER = {
    health: ['family', 'occupation', 'body', 'hospital', 'emotion'],
    life: ['daily', 'shopping', 'transport', 'diet'],
    society: ['school', 'work', 'exam', 'culture'],
    nature: ['time', 'number', 'measure', 'weather', 'animal_plant'],
    action: ['daily_action', 'move', 'give_take', 'think_express'],
    function: ['adjective', 'adverb', 'pronoun', 'particle', 'conjunction', 'idiom'],
    inbox: []
  };

  function classifyCard(word, en, zh) {
    var z = String(zh || '');
    var e = String(en || '').toLowerCase();
    if (/老师|医生|护士|警察|厨师|职员|司机|工人|老板/.test(z) || /teacher|doctor|nurse|police|cook|worker/.test(e)) return { category: 'health', subcategory: 'occupation' };
    if (/家人|父母|爸爸|妈妈|孩子|朋友|兄弟|姐妹|人/.test(z) || /father|mother|family|friend|person/.test(e)) return { category: 'health', subcategory: 'family' };
    if (/身体|头|手|脚|眼|鼻|嘴|耳朵|腿|头发|脸/.test(z) || /head|hand|foot|eye|nose|mouth|body|hair|face/.test(e)) return { category: 'health', subcategory: 'body' };
    if (/医院|药|生病|感冒|发烧|疼痛/.test(z) || /hospital|medicine|sick/.test(e)) return { category: 'health', subcategory: 'hospital' };
    if (/高兴|难过|生气|害怕|开心|伤心|情绪|幸福|喜欢|爱/.test(z) || /happy|sad|angry|afraid|emotion|love/.test(e)) return { category: 'health', subcategory: 'emotion' };
    if (/饭|米|面|肉|菜|水果|苹果|蛋|泡菜|水|牛奶|咖啡|茶|酒|饮料|果汁/.test(z) || /rice|bread|meat|food|fruit|apple|egg|kimchi|water|milk|coffee|tea|juice/.test(e)) return { category: 'life', subcategory: 'diet' };
    if (/衣服|鞋|裤|帽|裙|穿|住/.test(z) || /clothes|shoe|hat|dress/.test(e)) return { category: 'life', subcategory: 'daily' };
    if (/车|公交|地铁|火车|飞机|交通|路|站/.test(z) || /car|bus|train|plane|subway/.test(e)) return { category: 'life', subcategory: 'transport' };
    if (/商店|钱|价格|贵|便宜|购物|买|卖/.test(z) || /shop|money|price|buy|sell/.test(e)) return { category: 'life', subcategory: 'shopping' };
    if (/家|房子|门|窗|桌|椅|床|房间/.test(z) || /house|door|window|table|chair|bed|room/.test(e)) return { category: 'life', subcategory: 'daily' };
    if (/学校|学生|书|作业|课|教室/.test(z) || /school|student|book|homework|class/.test(e)) return { category: 'society', subcategory: 'school' };
    if (/公司|上班|会议|职场|工作/.test(z) || /office|work|meeting/.test(e)) return { category: 'society', subcategory: 'work' };
    if (/考试|测验|题目|成绩|分数/.test(z) || /exam|test|score/.test(e)) return { category: 'society', subcategory: 'exam' };
    if (/文化|历史|国家|社会|节日|法律/.test(z) || /culture|history|country|society/.test(e)) return { category: 'society', subcategory: 'culture' };
    if (/星期|周|今天|明天|昨天|时间|小时|分钟|年|日|月/.test(z) || /day|week|time|year|month|hour|minute/.test(e)) return { category: 'nature', subcategory: 'time' };
    if (/[一二三四五六七八九十百千零]/.test(z)) return { category: 'nature', subcategory: 'number' };
    if (/天气|晴|雨|雪|风|冷|热|气温/.test(z) || /weather|rain|snow|wind/.test(e)) return { category: 'nature', subcategory: 'weather' };
    if (/动物|植物|猫|狗|鸟|花|树|鱼|马/.test(z) || /animal|plant|cat|dog|bird|flower|tree|fish/.test(e)) return { category: 'nature', subcategory: 'animal_plant' };
    if (/个|只|张|件|本|名|位|台/.test(z)) return { category: 'nature', subcategory: 'measure' };
    if (/吃|喝|做|看|听|说|写|读|学|睡|起床|洗|穿/.test(z) || /eat|drink|do|see|listen|speak|write|read|sleep/.test(e)) return { category: 'action', subcategory: 'daily_action' };
    if (/去|来|走|跑|回|出发|到达|移动/.test(z) || /go|come|walk|run|return|move/.test(e)) return { category: 'action', subcategory: 'move' };
    if (/给|拿|得到|收到|送|借|还给/.test(z) || /give|take|get|receive|send|borrow/.test(e)) return { category: 'action', subcategory: 'give_take' };
    if (/想|思考|知道|觉得|认为|表达|相信|记得/.test(z) || /think|know|feel|express|believe/.test(e)) return { category: 'action', subcategory: 'think_express' };
    if (/大|小|好|坏|新|旧|快|慢|多|少|美|红|蓝|黑|白|绿|黄|颜色/.test(z) || /big|small|good|bad|new|old|fast|slow|color|red|blue|black|white|green|yellow/.test(e)) return { category: 'function', subcategory: 'adjective' };
    if (/很|非常|常常|有时候|已经|还|也|最/.test(z) || /very|often|sometimes|already|also/.test(e)) return { category: 'function', subcategory: 'adverb' };
    if (/我|你|他|她|我们|这|那|谁/.test(z) || /you|he|she|we|this|that|who/.test(e)) return { category: 'function', subcategory: 'pronoun' };
    if (/和|但是|因为|所以|然后|或者|可是/.test(z) || /and|but|because|so|then|or/.test(e)) return { category: 'function', subcategory: 'conjunction' };
    return { category: 'inbox', subcategory: '' };
  }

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
  var editOverlay = document.getElementById('editOverlay');
  var editWord = document.getElementById('editWord');
  var editEn = document.getElementById('editEn');
  var editZh = document.getElementById('editZh');
  var editCategory = document.getElementById('editCategory');
  var editSubcategory = document.getElementById('editSubcategory');
  var categoryView = document.getElementById('categoryView');
  var categoryTitle = document.getElementById('categoryTitle');
  var categoryChips = document.getElementById('categoryChips');
  var categoryList = document.getElementById('categoryList');
  var btnCategoryBack = document.getElementById('btnCategoryBack');
  var btnEditCancel = document.getElementById('btnEditCancel');
  var btnEditSave = document.getElementById('btnEditSave');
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
        // 迁移：移除旧版内置的「四十音」字母卡，并给旧卡补齐语义分类
        var dirty = false;
        cards = cards.filter(function (c) {
          if (OLD_LETTER_WORDS.indexOf(c.word) !== -1) { dirty = true; return false; }
          return true;
        });
        cards.forEach(function (c) {
          if (c.subcategory === undefined) {
            var cls = classifyCard(c.word, c.meaning_en, c.meaning_zh);
            c.category = cls.category;
            c.subcategory = cls.subcategory;
            dirty = true;
          }
        });
        var existing = {};
        var nextId = 0;
        cards.forEach(function (c) { existing[c.word] = true; if (c.id > nextId) nextId = c.id; });
        nextId += 1;
        var changed = dirty;
        SEED.forEach(function (s) {
          if (!existing[s.word]) {
            cards.push({ id: nextId++, word: s.word, meaning_en: s.meaning_en, meaning_zh: s.meaning_zh, status: s.status, type: s.type, category: s.category, subcategory: s.subcategory });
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
      var cls = classifyCard(p.word, p.meaning_en, p.meaning_zh);
      cards.push({ id: nextId++, word: p.word, meaning_en: p.meaning_en, meaning_zh: p.meaning_zh, status: 0, type: 'word', category: cls.category, subcategory: cls.subcategory });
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

    CATEGORY_ORDER.forEach(function (key) {
      var count = cards.filter(function (c) { return (c.category || 'inbox') === key; }).length;
      var item = document.createElement('button');
      item.className = 'lib-cat-item';
      item.innerHTML =
        '<span class="lib-cat-label">' + CATEGORIES[key] + '</span>' +
        '<span class="lib-cat-count">' + count + ' 词</span>' +
        '<span class="lib-cat-chevron">›</span>';
      item.addEventListener('click', function () { openCategory(key); });
      libraryList.appendChild(item);
    });
  }

  var currentCategory = 'health';
  var currentSub = 'all';

  function openCategory(key) {
    currentCategory = key;
    currentSub = 'all';
    categoryView.classList.add('show');
    renderCategory();
  }

  function closeCategory() {
    categoryView.classList.remove('show');
  }

  function renderCategory() {
    categoryTitle.textContent = CATEGORIES[currentCategory] || '分类';
    var subs = SUB_ORDER[currentCategory] || [];

    categoryChips.innerHTML = '';
    categoryChips.style.display = subs.length > 0 ? 'flex' : 'none';
    if (subs.length > 0) {
      categoryChips.appendChild(buildChip('all', '全部'));
      subs.forEach(function (s) {
        categoryChips.appendChild(buildChip(s, SUB_LABELS[s] || s));
      });
    }

    var list = cards.filter(function (c) {
      return (c.category || 'inbox') === currentCategory &&
        (currentSub === 'all' || c.subcategory === currentSub);
    });

    categoryList.innerHTML = '';
    if (list.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'text-center text-[14px] text-[#B8B8B8] py-16';
      empty.textContent = '这个分类下还没有单词';
      categoryList.appendChild(empty);
    } else {
      list.forEach(function (c) { categoryList.appendChild(buildLibraryRow(c)); });
    }
  }

  function buildChip(key, label) {
    var btn = document.createElement('button');
    btn.className = 'sub-chip' + (currentSub === key ? ' active' : '');
    btn.textContent = label;
    btn.addEventListener('click', function () {
      currentSub = key;
      renderCategory();
    });
    return btn;
  }

  function refreshViews() {
    renderLibrary();
    if (categoryView.classList.contains('show')) renderCategory();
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

    var btnEdit = document.createElement('button');
    btnEdit.className = 'shrink-0 flex h-9 w-9 items-center justify-center rounded-full text-[#C9B9B9] transition-colors active:bg-[#F1F0EE] active:text-[#8E8E8E]';
    btnEdit.setAttribute('aria-label', '编辑');
    btnEdit.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>';
    btnEdit.addEventListener('click', function () { editCard(card.id); });

    row.appendChild(info);
    row.appendChild(badge);
    row.appendChild(btnEdit);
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
    refreshViews();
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

  var editingId = null;

  function editCard(id) {
    var card = findCard(id);
    if (!card) return;
    editingId = id;
    editWord.value = card.word;
    editEn.value = card.meaning_en || '';
    editZh.value = card.meaning_zh || '';
    editCategory.value = card.category || 'inbox';
    populateSubcategorySelect();
    editSubcategory.value = card.subcategory || '';
    editOverlay.classList.add('show');
  }

  function closeEdit() {
    editOverlay.classList.remove('show');
    editingId = null;
  }

  function saveEdit() {
    var card = findCard(editingId);
    if (!card) { closeEdit(); return; }
    var w = editWord.value.trim();
    if (!w) { showToast('韩文不能为空'); return; }
    card.word = w;
    card.meaning_en = editEn.value.trim();
    card.meaning_zh = editZh.value.trim();
    card.category = editCategory.value;
    card.subcategory = editSubcategory.value || '';
    saveCards();
    closeEdit();
    refreshViews();
    showToast('已保存');
  }

  function populateCategorySelect() {
    editCategory.innerHTML = '';
    CATEGORY_ORDER.forEach(function (key) {
      var opt = document.createElement('option');
      opt.value = key;
      opt.textContent = CATEGORIES[key];
      editCategory.appendChild(opt);
    });
  }

  function populateSubcategorySelect() {
    editSubcategory.innerHTML = '';
    var subs = SUB_ORDER[editCategory.value] || [];
    if (subs.length === 0) {
      editSubcategory.style.display = 'none';
    } else {
      editSubcategory.style.display = '';
      subs.forEach(function (s) {
        var opt = document.createElement('option');
        opt.value = s;
        opt.textContent = SUB_LABELS[s];
        editSubcategory.appendChild(opt);
      });
    }
  }

  function deleteCard(id) {
    var card = findCard(id);
    if (!card) return;
    confirmAction('删除卡片', '确定删除「' + card.word + '」吗？删除后不可恢复。', function () {
      cards = cards.filter(function (c) { return c.id !== id; });
      saveCards();
      refreshViews();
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
  var QUIZ_TYPES = ['dialogue', 'error_correction', 'reorder', 'translation'];
  var QUIZ_TYPE_META = {
    dialogue: { label: '💬 场景对话' },
    error_correction: { label: '🔍 病句找茬' },
    reorder: { label: '🧩 连词成句' },
    translation: { label: '✍️ 翻译演练' }
  };
  var QUIZ_SYSTEM_PROMPT = [
    '你是一位韩语老师，也是一位「盲盒出题老师」。根据用户给出的韩语单词，生成一道练习题。',
    '严格只返回一个 JSON 对象，不要使用 markdown 代码块，不要输出任何额外文字。',
    'JSON 结构（8 个字段）：',
    '{"type":"dialogue|error_correction|reorder|translation","context":"背景文本","question":"问题描述","options":["A","B","C","D"],"answer":"正确答案","explanation":"中文解析","word_insights":[{"word":"韩语单词","scenario":"真实使用场景","example_kr":"地道韩语例句","example_zh":"例句中文翻译"}]}',
    '出题铁律：',
    '1. 选择题必须有强烈逻辑排他性：只有一个正确答案，其余干扰项要「像是对的」但存在明显语用/语法/搭配错误，绝不能模棱两可、选哪个都对。',
    '2. 翻译题的 options 必须返回空数组 []。',
    '3. word_insights 必须为本次抽中的每个韩语单词各生成一条：scenario 是真实使用场景（如「在咖啡店点单时」），example_kr 是一句包含该词的高频地道韩语，example_zh 是其翻译。',
    '4. 所有韩语要地道自然，符合真实使用习惯。',
    '5. explanation（解析）必须用中文书写：解释答案、语法、搭配、语用时全部用中文，只在引用具体的韩语单词、例句或选项内容时才保留韩语；question（问题描述）同样用中文，让中文用户能看懂题目要求。'
  ].join('\n');

  function randomQuizType() {
    return QUIZ_TYPES[Math.floor(Math.random() * QUIZ_TYPES.length)];
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildQuizUserPrompt(type, words) {
    var list = words.map(function (w) {
      return w.word + (w.meaning_zh ? '（' + w.meaning_zh + '）' : '');
    }).join('、');

    var inst = '';
    if (type === 'dialogue') {
      inst = '题型：场景对话（dialogue）。用这些单词写一段极简韩语对话（2~4 句），把关键句的后半句挖掉（用 ____ 表示），让用户选出最自然、最地道的回答。\n' +
        '- context：放完整对话背景，问题句用 ____ 表示空位\n' +
        '- question：如「选出最合适的回答」\n' +
        '- options：4 个韩语回答（1 个正确 + 3 个地道但语用/语气/敬语不搭的干扰项）\n' +
        '- answer：正确的那个回答\n' +
        '- explanation：中文说明为什么这个回答最自然（结合语境、敬语、语气）';
    } else if (type === 'error_correction') {
      inst = '题型：病句找茬（error_correction）。用这些单词造 4 个韩语句子，其中 1 句存在搭配或语法错误（病句），其余 3 句正确且地道，让用户找出病句。\n' +
        '- context：留空字符串 ""\n' +
        '- question：如「以下哪一句不正确 / 最不自然？」\n' +
        '- options：4 个韩语句子（1 个病句 + 3 个正确句）\n' +
        '- answer：那个病句\n' +
        '- explanation：中文指出病句错在哪、正确说法是什么';
    } else if (type === 'reorder') {
      inst = '题型：连词成句（reorder）。用某个单词造一个正确的韩语句子，把它打乱成 4 种不同语序，只有 1 种正确且自然，让用户选出正确顺序。\n' +
        '- context：放这句的中文意思（可为空字符串）\n' +
        '- question：如「请选出语序正确的一项」\n' +
        '- options：4 个不同语序的韩语句子（1 个正确 + 3 个错误语序）\n' +
        '- answer：正确语序的那句\n' +
        '- explanation：中文说明韩语语序 / 助词的关键点';
    } else {
      inst = '题型：翻译演练（translation）。用某个单词，给出一句包含它的中文句子，让用户翻译成韩语。\n' +
        '- context：放这句中文\n' +
        '- question：如「请把这句中文翻译成韩语」\n' +
        '- options：返回空数组 []\n' +
        '- answer：标准、地道的韩语翻译\n' +
        '- explanation：中文说明翻译要点（助词、语序、地道表达）';
    }

    return '请根据以下单词，出一道【' + type + '】题：\n' + list + '\n\n' + inst;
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
      var t = obj && obj.type;
      if (t !== 'dialogue' && t !== 'error_correction' && t !== 'reorder' && t !== 'translation') {
        throw new Error('unknown type');
      }
      return {
        ok: true,
        data: {
          type: t,
          context: typeof obj.context === 'string' ? obj.context : '',
          question: typeof obj.question === 'string' ? obj.question : '',
          options: Array.isArray(obj.options) ? obj.options : [],
          answer: typeof obj.answer === 'string' ? obj.answer : '',
          explanation: typeof obj.explanation === 'string' ? obj.explanation : '',
          wordInsights: Array.isArray(obj.word_insights) ? obj.word_insights : []
        }
      };
    } catch (e) {
      return { ok: false, raw: s || String(text) };
    }
  }

  function callQuizAPI(apiKey, type, words, onSuccess, onError) {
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
          { role: 'user', content: buildQuizUserPrompt(type, words) }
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

    if (!parsed.ok) {
      html += '<div class="quiz-card">' +
        '<div class="quiz-label">AI 返回内容（未解析为结构化题目，已原样展示）</div>' +
        '<div class="quiz-raw-text">' + escapeHtml(parsed.raw) + '</div>' +
      '</div>';
    } else {
      var d = parsed.data;
      var meta = QUIZ_TYPE_META[d.type] || QUIZ_TYPE_META.dialogue;
      html += '<div class="quiz-type-label">' + meta.label + '</div>';
      if (d.type === 'translation') html += renderTranslation(d);
      else html += renderChoice(d);
      html += renderWordInsights(d.wordInsights);
    }

    html += '<button data-action="regen" class="h-12 w-full rounded-full bg-[#A3B1C6] text-[15px] font-medium text-white transition-transform active:scale-[0.98]">重新生成一组</button>';
    quizBody.innerHTML = html;
  }

  function renderChoice(d) {
    var html = '';
    if (d.context) {
      html += '<div class="quiz-card"><div class="quiz-label">背景</div><div class="quiz-context">' + escapeHtml(d.context) + '</div></div>';
    }
    html += '<div class="quiz-card">';
    html += '<div class="quiz-question">' + escapeHtml(d.question || '请选择正确答案') + '</div>';
    html += '<div class="quiz-options" data-answer="' + escapeHtml(d.answer || '') + '">';
    (d.options || []).forEach(function (opt, i) {
      html += '<button class="quiz-option" data-action="answer" data-option="' + escapeHtml(opt) + '">' +
        '<span class="quiz-option-letter">' + String.fromCharCode(65 + i) + '</span>' +
        '<span class="quiz-option-text">' + escapeHtml(opt) + '</span></button>';
    });
    html += '</div>';
    if (d.explanation) {
      html += '<div class="quiz-explain is-hidden"><div class="quiz-label">解析</div><div class="quiz-explain-text">' + escapeHtml(d.explanation) + '</div></div>';
    }
    html += '</div>';
    return html;
  }

  function renderTranslation(d) {
    return '<div class="quiz-card">' +
      '<div class="quiz-label">把下面这句话翻译成韩语</div>' +
      '<div class="quiz-translate-src">' + escapeHtml(d.context || '') + '</div>' +
      '<div class="quiz-translate-hint">先自己脑内翻译一下，再看答案哦</div>' +
      '<button class="quiz-reveal-btn" data-action="reveal-translation">查看韩语标准翻译</button>' +
      '<div class="quiz-translate-answer is-hidden">' +
        '<div class="quiz-label">标准韩语</div>' +
        '<div class="quiz-answer-kr">' + escapeHtml(d.answer || '') + '</div>' +
        (d.explanation ? '<div class="quiz-label" style="margin-top:12px">解析</div><div class="quiz-explain-text">' + escapeHtml(d.explanation) + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function renderWordInsights(insights) {
    if (!insights || !insights.length) return '';
    var html = '<div class="quiz-card"><div class="quiz-label">✨ 单词应用场景</div>';
    insights.forEach(function (ins) {
      if (!ins || typeof ins !== 'object') return;
      html += '<div class="quiz-word-item">' +
        '<div class="quiz-word-kr">' + escapeHtml(ins.word || '') + '</div>' +
        (ins.scenario ? '<div class="quiz-word-scenario">' + escapeHtml(ins.scenario) + '</div>' : '') +
        (ins.example_kr ? '<div class="quiz-word-example">' + escapeHtml(ins.example_kr) + '</div>' : '') +
        (ins.example_zh ? '<div class="quiz-word-example-zh">' + escapeHtml(ins.example_zh) + '</div>' : '') +
      '</div>';
    });
    html += '</div>';
    return html;
  }

  function generateQuiz() {
    var key = getApiKey();
    if (!key) { renderQuizNoKey(); return; }
    if (cards.length < 2) {
      renderQuizError('单词太少，请先在词库里导入或积累几个单词');
      return;
    }
    var words = sampleQuizWords();
    var type = randomQuizType();
    renderQuizLoading();
    callQuizAPI(key, type, words, function (content) {
      renderQuizResult(content);
    }, function (errMsg) {
      renderQuizError(errMsg);
    });
  }

  function handleAnswer(el) {
    var container = el.closest('.quiz-options');
    if (!container || container.classList.contains('answered')) return;
    container.classList.add('answered');
    var correct = container.getAttribute('data-answer');
    var chosen = el.getAttribute('data-option');

    Array.prototype.forEach.call(container.querySelectorAll('.quiz-option'), function (btn) {
      btn.classList.add('locked');
      if (btn.getAttribute('data-option') === correct) btn.classList.add('correct');
    });
    if (chosen !== correct) el.classList.add('wrong');

    var explain = container.parentNode.querySelector('.quiz-explain');
    if (explain) explain.classList.remove('is-hidden');
  }

  function handleRevealTranslation(el) {
    var card = el.closest('.quiz-card');
    var box = card ? card.querySelector('.quiz-translate-answer') : null;
    if (box) { box.classList.remove('is-hidden'); el.classList.add('is-hidden'); }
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
  btnEditCancel.addEventListener('click', closeEdit);
  btnEditSave.addEventListener('click', saveEdit);
  editCategory.addEventListener('change', populateSubcategorySelect);
  btnCategoryBack.addEventListener('click', closeCategory);
  btnSaveKey.addEventListener('click', saveApiKey);
  btnOpenQuiz.addEventListener('click', openQuiz);
  btnQuizBack.addEventListener('click', closeQuiz);
  quizBody.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action === 'go-settings') { closeQuiz(); switchTab('settings'); }
    else if (action === 'generate' || action === 'regen') { generateQuiz(); }
    else if (action === 'answer') { handleAnswer(el); }
    else if (action === 'reveal-translation') { handleRevealTranslation(el); }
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
  populateCategorySelect();
  populateSubcategorySelect();
  switchTab('learn');

  // 注册 Service Worker，让「添加到主屏幕」的 App 自动更新
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* ignore */ });
    });
  }
})();
