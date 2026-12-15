(function () {
  window.__appReady = true;

  var __q = function (s, r) { return (r || document).querySelector(s); };
  var __qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function notify(msg) {
    var t = __q('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(notify._t);
    notify._t = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  function pulseEl(el) {
    if (!el) return;
    el.classList.remove('tap-pulse');
    void el.offsetWidth;
    el.classList.add('tap-pulse');
    clearTimeout(el._pulseTimer);
    el._pulseTimer = setTimeout(function () {
      el.classList.remove('tap-pulse');
    }, 320);
  }

  function hideLegacyBanner() {
    __qa('div').forEach(function (el) {
      if (el.id !== 'toast' && el.textContent && el.textContent.indexOf('script.js لم يعمل') !== -1) {
        el.remove();
      }
    });
  }

  /* ===== 1) التنقل بين الصفحات ===== */
  function goPage(name) {
    if (!name) return;
    __qa('.page').forEach(function (p) {
      var on = (p.id === 'page-' + name);
      p.classList.toggle('on', on);
      p.hidden = !on;
      p.style.display = on ? 'block' : 'none';
    });
    __qa('#tabs button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-page') === name);
    });
    window.scrollTo(0, 0);
  }

  /* ===== 2) فصول الشرح والفهرس (1 / 7 إلى 7 / 7) ===== */
  var chaps = __qa('#page-learn .chap-wrap > .chap');
  var tocList = __q('#tocList');
  var curCh = 0;

  function buildToc() {
    if (!tocList || !chaps.length) return;
    tocList.innerHTML = '';
    chaps.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-chap-idx', String(i));
      var ic = c.getAttribute('data-icon') || '';
      var tt = c.getAttribute('data-title') || ('فصل ' + (i + 1));
      b.innerHTML = '<span class="num">' + (i + 1) + '</span><span class="tt">' + ic + ' ' + tt + '</span>';
      tocList.appendChild(b);
    });
  }

  function showChap(i) {
    if (!chaps.length) return;
    curCh = Math.max(0, Math.min(chaps.length - 1, i));
    chaps.forEach(function (c, idx) {
      var on = (idx === curCh);
      c.classList.toggle('on', on);
      c.style.display = on ? 'block' : 'none';
    });
    if (__q('#chPos')) __q('#chPos').textContent = (curCh + 1) + ' / ' + chaps.length;
    if (__q('#tocCount')) __q('#tocCount').textContent = (curCh + 1) + ' / ' + chaps.length;
    if (__q('#tocFill')) __q('#tocFill').style.width = (((curCh + 1) / chaps.length) * 100) + '%';
    if (tocList) {
      __qa('button', tocList).forEach(function (b, idx) {
        b.classList.toggle('on', idx === curCh);
      });
    }
  }

  /* ===== 3) حقول الشهادة ===== */
  var fields = [
    { k: 'الموضوع (Subject)', v: 'bank.example.com', t: 'اسم النطاق الذي صدرت له الشهادة ويقارنه المتصفح بالعنوان المكتوب.' },
    { k: 'الجهة المصدِرة', v: 'Example Trust CA', t: 'سلطة التصديق التي تحققت من صاحب النطاق وأصدرت الشهادة.' },
    { k: 'صالحة من', v: '2026-01-15', t: 'بداية صلاحية الشهادة.' },
    { k: 'صالحة حتى', v: '2027-01-14', t: 'نهاية الصلاحية؛ بعدها يعرض المتصفح تحذيرًا.' },
    { k: 'المفتاح العام', v: 'RSA 2048 · 3F:9A:…', t: 'المفتاح المستخدم لبدء الاتصال المشفّر.' },
    { k: 'خوارزمية التوقيع', v: 'SHA-256 with RSA', t: 'الطريقة التي وقّعت بها الجهة المصدِرة الشهادة.' },
    { k: 'التوقيع الرقمي', v: '7C:41:B0:…', t: 'يثبت أن الشهادة صادرة من الجهة الموثوقة ولم تُعدّل.' }
  ];

  function buildCertFields() {
    var certUl = __q('#certFields');
    if (!certUl) return;
    certUl.innerHTML = '';
    fields.forEach(function (f, idx) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-cert-idx', String(idx));
      b.innerHTML = '<span class="k">' + f.k + '</span><span class="v">' + f.v + '</span>';
      li.appendChild(b);
      certUl.appendChild(li);
    });
  }

  /* ===== 4) مستويات التحقق DV / OV / EV ===== */
  var levels = {
    dv: 'DV (التحقق من النطاق): يثبت التحكم في النطاق فقط، ولا يثبت هوية صاحب الموقع.',
    ov: 'OV (التحقق من المنظمة): يتحقق من وجود المنظمة رسميًا بالإضافة إلى النطاق.',
    ev: 'EV (التحقق الموسّع): فحص أدق لهوية المنظمة، ولا يغيّر شكل القفل وحده.'
  };

  function showLevel(lv) {
    if (!lv) return;
    __qa('#levelChips .chip').forEach(function (x) {
      x.classList.toggle('on', x.getAttribute('data-lv') === lv);
    });
    if (__q('#levelInfo')) __q('#levelInfo').textContent = levels[lv] || '';
  }

  /* ===== 5) سلسلة الثقة ===== */
  var chainSteps = [
    '1. الجهة الجذرية (Root CA): موثوقة مسبقًا داخل المتصفح أو نظام التشغيل.',
    '2. الجهة الوسيطة (Intermediate CA): موقّعة من الجهة الجذرية وتُصدر شهادات المواقع.',
    '3. شهادة الموقع (Leaf): تربط اسم النطاق بالمفتاح العام وتُوقّع من الجهة الوسيطة.'
  ];
  var chainIv = null;

  function selectChainNode(n) {
    __qa('.chain .node').forEach(function (node, i) {
      var attrN = Number(node.getAttribute('data-n'));
      var idxNode = isNaN(attrN) ? i : attrN;
      node.classList.toggle('on', idxNode === n);
    });
    if (__q('#chainInfo')) __q('#chainInfo').textContent = chainSteps[n] || '';
  }

  /* ===== 6) حالات القفل ===== */
  var locks = {
    secure: { c: 'ok', i: '🔒', u: 'https://bank.example.com', t: 'اتصال آمن', x: 'الشهادة صالحة ومن جهة موثوقة وتطابق النطاق.', n: 'القفل يحمي الطريق ولا يضمن أمانة الموقع.' },
    expired: { c: 'warn', i: '⚠️', u: 'https://shop.example.com', t: 'الشهادة منتهية الصلاحية', x: 'انتهت مدة صلاحية الشهادة فيعرض المتصفح تحذيرًا.', n: 'لا تُدخل بيانات حساسة قبل تجديد الشهادة.' },
    mismatch: { c: 'bad', i: '⛔', u: 'https://bank-login.example.net', t: 'النطاق لا يطابق الشهادة', x: 'اسم النطاق مختلف وقد يكون موقعًا منتحلًا.', n: 'تحقّق من العنوان الصحيح ولا تتابع.' },
    self: { c: 'bad', i: '⛔', u: 'https://school-portal.example.org', t: 'شهادة موقّعة ذاتيًا', x: 'لم تصدرها جهة جذرية موثوقة.', n: 'غير مناسبة للمواقع العامة.' },
    http: { c: 'warn', i: '🔓', u: 'http://school.example.com', t: 'غير آمن (بدون HTTPS)', x: 'لا يوجد تشفير للبيانات المرسلة.', n: 'تجنّب إدخال كلمات المرور هنا.' }
  };

  function showLock(k) {
    var s = locks[k];
    if (!s) return;
    __qa('#lockChips .chip').forEach(function (c) {
      c.classList.toggle('on', c.getAttribute('data-s') === k);
    });
    if (__q('#lockIcon')) __q('#lockIcon').textContent = s.i;
    if (__q('#lockUrl')) __q('#lockUrl').textContent = s.u;
    if (__q('#lockTitle')) __q('#lockTitle').textContent = s.t;
    if (__q('#lockText')) __q('#lockText').textContent = s.x;
    if (__q('#lockNote')) __q('#lockNote').textContent = s.n;
    if (__q('#lockRes')) __q('#lockRes').className = 'res ' + s.c;
  }

  /* ===== 7) المعمل ===== */
  function switchLab(labName) {
    if (!labName) return;
    __qa('#labSeg button').forEach(function (x) {
      x.classList.toggle('on', x.getAttribute('data-lab') === labName);
    });
    __qa('.lab').forEach(function (box) {
      var on = (box.id === 'lab-' + labName);
      box.classList.toggle('on', on);
      box.hidden = !on;
      box.style.display = on ? 'block' : 'none';
    });
  }

  var origMsg = '', curHash = '';

  function makeHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0).toString(16)).toUpperCase().padStart(8, '0');
  }

  function makeSig(hHex) {
    return 'SIG-' + hHex.slice(0, 4) + '-' + hHex.slice(-4).split('').reverse().join('');
  }

  /* ===== 8) لعبة المحقق ===== */
  var CASES = [
    { url: 'https://my-bank.example.com', ctx: 'كتبت العنوان بنفسك في المتصفح وتعرف أنه الموقع الرسمي لبنكك.', hint: 'المصدر موثوق.', trust: true, why: 'النطاق والشهادة والوصول كلها سليمة.' },
    { url: 'https://my-bank-secure-login.example.net', ctx: 'رابط في رسالة SMS يطلب تحديث بيانات البطاقة.', hint: 'النطاق ليس النطاق الرسمي للبنك.', trust: false, why: 'النطاق مختلف عن الرسمي وشهادة DV لا تثبت هوية البنك.' },
    { url: 'http://school-portal.example.com', ctx: 'صفحة تسجيل دخول تطلب كلمة المرور.', hint: 'يبدأ بـ http وليس https.', trust: false, why: 'بدون HTTPS لا يوجد تشفير.' },
    { url: 'https://shop.example.com', ctx: 'المتصفح يعرض تحذيرًا قبل الدخول.', hint: 'الشهادة منتهية.', trust: false, why: 'الشهادة منتهية الصلاحية.' },
    { url: 'https://my-bnak.example.com', ctx: 'يشبه موقع البنك.', hint: 'لاحظ حروف bnak.', trust: false, why: 'نطاق مقلّد (bnak).' },
    { url: 'https://school.example.edu', ctx: 'من موقع المدرسة الرسمي.', hint: 'شهادة OV.', trust: true, why: 'شهادة OV سليمة والمصدر معروف.' }
  ];
  var idx = 0, score = 0, streak = 0, lives = 3, sec = 20, iv = null, locked = false;

  function bestGet() {
    try { return Number(localStorage.getItem('bestScore') || 0); } catch (_) { return 0; }
  }
  function bestSet(v) {
    try { localStorage.setItem('bestScore', String(v)); } catch (_) {}
  }
  function showBox(which) {
    ['gStart', 'gPlay', 'gEnd'].forEach(function (id) {
      var el = __q('#' + id);
      if (!el) return;
      var on = (id === which);
      el.hidden = !on;
      el.style.display = on ? 'block' : 'none';
    });
  }
  function hud() {
    if (__q('#bestScore')) __q('#bestScore').textContent = bestGet();
    if (__q('#hearts')) __q('#hearts').textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, 3 - lives));
    if (__q('#gRound')) __q('#gRound').textContent = (idx + 1);
    if (__q('#gTotal')) __q('#gTotal').textContent = CASES.length;
    if (__q('#gStreak')) __q('#gStreak').textContent = streak;
    if (__q('#gScore')) __q('#gScore').textContent = score;
    if (__q('#timerFill')) __q('#timerFill').style.width = Math.max(0, (sec / 20) * 100) + '%';
  }
  function startGame() {
    clearInterval(iv);
    idx = 0; score = 0; streak = 0; lives = 3;
    goPage('game');
    showBox('gPlay');
    renderOne();
  }
  function renderOne() {
    clearInterval(iv);
    locked = false;
    sec = 20;
    var c = CASES[idx];
    var box = __q('#gCase');
    if (!c || !box) return;
    hud();
    box.innerHTML =
      '<div dir="ltr" style="font-weight:800;margin-bottom:8px">' + c.url + '</div>' +
      '<p style="margin-bottom:10px">' + c.ctx + '</p>' +
      '<div id="oneHint" hidden style="margin-bottom:10px;padding:8px;border-radius:8px;background:rgba(255,255,255,.08)">💡 ' + c.hint + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="btn" id="oneOk">✅ أثق به</button>' +
        '<button type="button" class="btn ghost" id="oneBad">🚩 مشبوه</button>' +
        '<button type="button" class="chip" id="oneHintBtn">💡 تلميح (-5)</button>' +
      '</div>' +
      '<div id="oneRes" style="margin-top:10px;font-weight:700"></div>' +
      '<div style="margin-top:10px"><button type="button" class="btn" id="oneNext" hidden>التالي ←</button></div>';

    iv = setInterval(function () {
      sec--;
      hud();
      if (sec <= 0) decide(null);
    }, 1000);
  }
  function decide(choice) {
    if (locked) return;
    locked = true;
    clearInterval(iv);
    var c = CASES[idx];
    var ok = (choice !== null && choice === c.trust);
    if (ok) {
      streak++;
      score += (15 + sec);
      if (score > bestGet()) bestSet(score);
      if (__q('#oneRes')) __q('#oneRes').textContent = '✅ صحيح: ' + c.why;
    } else {
      streak = 0;
      lives--;
      if (__q('#oneRes')) __q('#oneRes').textContent = '❌ غير صحيح: ' + c.why;
    }
    hud();
    if (__q('#oneNext')) __q('#oneNext').hidden = false;
  }

  /* ===== تفويض جميع النقرات وحركة الأزرار ===== */
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var interactiveBtn = target.closest('button, .btn, .chip, .node');
    if (interactiveBtn) pulseEl(interactiveBtn);

    var tabBtn = target.closest('#tabs button');
    if (tabBtn) {
      e.preventDefault();
      var pageName = tabBtn.getAttribute('data-page');
      goPage(pageName);
      notify('تم الانتقال إلى: ' + tabBtn.textContent.trim());
      return;
    }

    var openEl = target.closest('[data-open]');
    if (openEl) {
      e.preventDefault();
      goPage(openEl.getAttribute('data-open'));
      notify('تم الانتقال');
      return;
    }

    var openLabEl = target.closest('[data-open-lab]');
    if (openLabEl) {
      e.preventDefault();
      goPage('lab');
      switchLab(openLabEl.getAttribute('data-open-lab'));
      notify('تم فتح المعمل');
      return;
    }

    var tocBtn = target.closest('#tocList button');
    if (tocBtn) {
      e.preventDefault();
      showChap(Number(tocBtn.getAttribute('data-chap-idx') || 0));
      notify('الفصل ' + (curCh + 1) + ' من ' + chaps.length);
      return;
    }

    if (target.closest('#chNext')) {
      e.preventDefault();
      showChap(curCh + 1);
      notify('الفصل ' + (curCh + 1) + ' من ' + chaps.length);
      return;
    }

    if (target.closest('#chPrev')) {
      e.preventDefault();
      showChap(curCh - 1);
      notify('الفصل ' + (curCh + 1) + ' من ' + chaps.length);
      return;
    }

    var certBtn = target.closest('#certFields button');
    if (certBtn) {
      e.preventDefault();
      var fIdx = Number(certBtn.getAttribute('data-cert-idx') || 0);
      __qa('#certFields button').forEach(function (x) { x.classList.remove('on'); });
      certBtn.classList.add('on');
      if (fields[fIdx] && __q('#fieldInfo')) {
        __q('#fieldInfo').textContent = fields[fIdx].k + ': ' + fields[fIdx].t;
      }
      notify('تم عرض تفاصيل الحقل');
      return;
    }

    var lvChip = target.closest('#levelChips .chip');
    if (lvChip) {
      e.preventDefault();
      var lvVal = lvChip.getAttribute('data-lv');
      showLevel(lvVal);
      notify('مستوى التحقق: ' + (lvVal || '').toUpperCase());
      return;
    }

    var chainNode = target.closest('.chain .node');
    if (chainNode) {
      e.preventDefault();
      var nAttr = Number(chainNode.getAttribute('data-n'));
      var resolvedN = isNaN(nAttr) ? 0 : nAttr;
      selectChainNode(resolvedN);
      notify('حلقة السلسلة رقم ' + (resolvedN + 1));
      return;
    }

    if (target.closest('#chainRun')) {
      e.preventDefault();
      if (chainIv) { clearInterval(chainIv); chainIv = null; }
      if (__q('#chainLog')) __q('#chainLog').innerHTML = '';
      var step = 0;
      selectChainNode(0);
      notify('بدء فحص سلسلة الثقة');
      chainIv = setInterval(function () {
        if (step >= chainSteps.length) {
          clearInterval(chainIv);
          chainIv = null;
          if (__q('#chainInfo')) __q('#chainInfo').textContent = '✅ اكتملت سلسلة الثقة بنجاح وظهرت علامة القفل.';
          notify('اكتمل فحص السلسلة');
          return;
        }
        selectChainNode(step);
        if (__q('#chainLog')) {
          var li = document.createElement('li');
          li.textContent = chainSteps[step];
          __q('#chainLog').appendChild(li);
        }
        step++;
      }, 600);
      return;
    }

    if (target.closest('#chainReset')) {
      e.preventDefault();
      if (chainIv) { clearInterval(chainIv); chainIv = null; }
      __qa('.chain .node').forEach(function (n) { n.classList.remove('on'); });
      if (__q('#chainLog')) __q('#chainLog').innerHTML = '';
      if (__q('#chainInfo')) __q('#chainInfo').textContent = 'اضغط على أي حلقة.';
      notify('تمت إعادة ضبط السلسلة');
      return;
    }

    var lockChip = target.closest('#lockChips .chip');
    if (lockChip) {
      e.preventDefault();
      showLock(lockChip.getAttribute('data-s'));
      notify('تم تحديث حالة القفل');
      return;
    }

    var labBtn = target.closest('#labSeg button');
    if (labBtn) {
      e.preventDefault();
      switchLab(labBtn.getAttribute('data-lab'));
      notify('تم التبديل في المعمل');
      return;
    }

    if (target.closest('#testBtn')) {
      e.preventDefault();
      var raw = (__q('#urlIn') && __q('#urlIn').value) ? __q('#urlIn').value : '';
      var typed = raw.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
      var dt = (__q('#dateIn') && __q('#dateIn').value) ? __q('#dateIn').value : '';
      var trusted = (__q('#issuerSel') && __q('#issuerSel').value === 'trusted');
      var okDomain = (typed === 'bank.example.com' || typed === 'www.bank.example.com');
      var okDate = (!!dt && dt >= '2026-01-15' && dt <= '2027-01-14');
      var okIssuer = trusted;
      if (__q('#checkList')) {
        __q('#checkList').innerHTML =
          '<li>' + (okDomain ? '✅' : '❌') + ' النطاق يطابق الشهادة</li>' +
          '<li>' + (okDate ? '✅' : '❌') + ' الشهادة ضمن فترة الصلاحية</li>' +
          '<li>' + (okIssuer ? '✅' : '❌') + ' الجهة الموقّعة موثوقة</li>';
      }
      if (__q('#certVerdict')) {
        var pass = okDomain && okDate && okIssuer;
        __q('#certVerdict').className = 'verdict ' + (pass ? 'ok' : 'bad');
        __q('#certVerdict').textContent = pass ? '🔒 نجح الفحص: الاتصال والهوية سليمان.' : '⛔ فشل الفحص: المتصفح يعرض تحذيرًا.';
      }
      notify('تم فحص الشهادة');
      return;
    }

    if (target.closest('#signBtn')) {
      e.preventDefault();
      var text = (__q('#msg') && __q('#msg').value) ? __q('#msg').value : '';
      origMsg = text;
      curHash = makeHash(text);
      if (__q('#hashOut')) __q('#hashOut').textContent = curHash;
      if (__q('#sigOut')) __q('#sigOut').textContent = makeSig(curHash);
      if (__q('#recv')) { __q('#recv').value = text; __q('#recv').disabled = false; }
      ['#atkAmount', '#atkSpace', '#atkReset', '#verifyBtn'].forEach(function (s) {
        if (__q(s)) __q(s).disabled = false;
      });
      if (__q('#verifyOut')) {
        __q('#verifyOut').className = 'verdict';
        __q('#verifyOut').textContent = 'تم التوقيع! عدّل رسالة المستلم أو جرّب هجومًا ثم اضغط «تحقّق من التوقيع».';
      }
      if (__q('#diffOut')) __q('#diffOut').textContent = '';
      notify('تم توقيع الرسالة');
      return;
    }

    if (target.closest('#atkAmount')) {
      e.preventDefault();
      if (!__q('#recv')) return;
      __q('#recv').value = __q('#recv').value.replace(/\d+/g, function (n) { return String(Number(n) * 10); });
      if (__q('#recv').value === origMsg) __q('#recv').value = origMsg + ' (معدّل)';
      notify('تم تعديل المبلغ');
      return;
    }

    if (target.closest('#atkSpace')) {
      e.preventDefault();
      if (__q('#recv')) __q('#recv').value += ' ';
      notify('تمت إضافة مسافة');
      return;
    }

    if (target.closest('#atkReset')) {
      e.preventDefault();
      if (__q('#recv')) __q('#recv').value = origMsg;
      notify('تمت استعادة الرسالة الأصلية');
      return;
    }

    if (target.closest('#verifyBtn')) {
      e.preventDefault();
      if (!curHash) return;
      var received = (__q('#recv') && __q('#recv').value) ? __q('#recv').value : '';
      var recvHash = makeHash(received);
      var match = (recvHash === curHash) && (received === origMsg);
      if (__q('#verifyOut')) {
        __q('#verifyOut').className = 'verdict ' + (match ? 'ok' : 'bad');
        __q('#verifyOut').textContent = match ? '✅ التوقيع سليم: الرسالة لم تتغير والمصدر مطابق.' : '❌ فشل التحقق: تم تعديل الرسالة وتغيّرت البصمة.';
      }
      if (__q('#diffOut')) {
        __q('#diffOut').textContent = 'بصمة الأصل: ' + curHash + ' | بصمة الرسالة المستلمة: ' + recvHash;
      }
      notify('تم التحقق من التوقيع');
      return;
    }

    if (target.closest('#gGo') || target.closest('#oneAgain')) {
      e.preventDefault();
      startGame();
      notify('بدأت اللعبة');
      return;
    }

    if (target.closest('#oneOk')) {
      e.preventDefault();
      decide(true);
      return;
    }

    if (target.closest('#oneBad')) {
      e.preventDefault();
      decide(false);
      return;
    }

    if (target.closest('#oneHintBtn')) {
      e.preventDefault();
      if (locked) return;
      var hint = __q('#oneHint');
      if (hint) hint.hidden = false;
      score = Math.max(0, score - 5);
      hud();
      target.closest('#oneHintBtn').disabled = true;
      notify('تم كشف التلميح وخصم 5 نقاط');
      return;
    }

    if (target.closest('#oneNext')) {
      e.preventDefault();
      idx++;
      if (idx >= CASES.length || lives <= 0) {
        showBox('gEnd');
        var endBox = __q('#gEnd');
        if (endBox) {
          endBox.innerHTML = '<div class="big">' + (lives > 0 ? '🎉' : '🕵️') + '</div>' +
            '<h3>' + (lives > 0 ? 'أحسنت! أكملت جميع المواقف' : 'انتهت اللعبة') + '</h3>' +
            '<p>نتيجتك: <b>' + score + '</b></p>' +
            '<p>أفضل نتيجة: <b>' + bestGet() + '</b></p>' + '<button type="button" class="btn big-btn" id="oneAgain">العب مرة أخرى</button>'; } } else { renderOne(); } return; } }); buildToc(); buildCertFields(); showChap(0); showLevel('dv'); selectChainNode(0); showLock('secure'); switchLab('cert'); showBox('gStart'); hideLegacyBanner();

  /* ===== إصلاح عرض صفحة الشرح والفهرس بدون التأثير على باقي الصفحات ===== */
  (function fixLearnLayout() {
    function applyFix() {
      var learn = document.querySelector('#page-learn');
      if (!learn) return;

      var toc = learn.querySelector('.toc');
      var tocList = learn.querySelector('#tocList');
      var chapWrap = learn.querySelector('.chap-wrap');

      if (toc) {
        toc.style.maxWidth = '100%';
        toc.style.overflowX = 'hidden';
        toc.style.boxSizing = 'border-box';
      }

      if (tocList) {
        tocList.style.display = 'flex';
        tocList.style.flexDirection = 'column';
        tocList.style.flexWrap = 'nowrap';
        tocList.style.gap = '6px';
        tocList.style.overflowX = 'hidden';
        tocList.style.maxWidth = '100%';

        var btns = Array.prototype.slice.call(tocList.querySelectorAll('button'));
        btns.forEach(function (b) {
          b.style.width = '100%';
          b.style.maxWidth = '100%';
          b.style.flex = '0 0 auto';
          b.style.boxSizing = 'border-box';
          b.style.textAlign = 'right';
          b.style.whiteSpace = 'normal';
        });
      }

      if (chapWrap) {
        chapWrap.style.maxWidth = '100%';
        chapWrap.style.minWidth = '0';
        chapWrap.style.overflowX = 'hidden';
        chapWrap.style.boxSizing = 'border-box';
      }

      Array.prototype.slice.call(learn.querySelectorAll('.chap')).forEach(function (ch) {
        ch.style.maxWidth = '100%';
        ch.style.boxSizing = 'border-box';
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', applyFix);
    } else {
      applyFix();
    }

    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && (
        e.target.closest('#tabs button[data-page="learn"]') ||
        e.target.closest('#tocList button') ||
        e.target.closest('#chNext') ||
        e.target.closest('#chPrev')
      )) {
        setTimeout(applyFix, 30);
      }
    });
  })();
})();