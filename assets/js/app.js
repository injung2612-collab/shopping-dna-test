/* ===================================================================
   쇼핑 DNA 테스트 — 화면 흐름 / 채점 / 공유
   =================================================================== */
(function () {
  'use strict';

  const DATA = window.SHOP_DNA;
  const CFG = window.SITE_CONFIG;
  const ART = window.SHOP_ART;
  const CARD = window.SHOP_CARD;
  const QUESTIONS = DATA.questions;
  const TOTAL = QUESTIONS.length;
  const TYPE_KEYS = Object.keys(DATA.types);
  const STORAGE_KEY = 'shopdna.last';
  const LETTERS = ['A', 'B', 'C', 'D'];

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  const state = {
    idx: 0,
    answers: new Array(TOTAL).fill(null),
    resultCode: null,
    lastResult: null,
    locked: false
  };

  const el = {
    screens: {
      intro: $('#screen-intro'),
      quiz: $('#screen-quiz'),
      loading: $('#screen-loading'),
      result: $('#screen-result')
    },
    start: $('#btn-start'),
    back: $('#btn-back'),
    progressText: $('#q-progress-text'),
    progress: $('#progress'),
    progressBar: $('#progress-bar'),
    eyebrow: $('#q-eyebrow'),
    qText: $('#q-text'),
    options: $('#options'),
    typeChips: $('#type-chips'),
    lastResult: $('#last-result'),
    lastResultText: $('#last-result-text'),
    btnLastResult: $('#btn-last-result'),
    sharedBanner: $('#shared-banner'),
    btnSharedStart: $('#btn-shared-start'),
    badge: $('#badge-canvas'),
    resultName: $('#result-name'),
    resultTagline: $('#result-tagline'),
    resultTags: $('#result-tags'),
    resultDesc: $('#result-desc'),
    traitBars: $('#trait-bars'),
    strengths: $('#result-strengths'),
    caution: $('#result-caution'),
    tips: $('#result-tips'),
    compatBest: $('#compat-best'),
    compatWorst: $('#compat-worst'),
    btnSaveCard: $('#btn-save-card'),
    btnCopyLink: $('#btn-copy-link'),
    btnCopyText: $('#btn-copy-text'),
    btnNativeShare: $('#btn-native-share'),
    btnRestart: $('#btn-restart'),
    shareUrl: $('#share-url'),
    ctaTitle: $('#cta-title'),
    ctaQuote: $('#cta-quote'),
    ctaGongu: $('#cta-gongu'),
    ctaAffiliate: $('#cta-affiliate'),
    affiliateTitle: $('#affiliate-title'),
    affiliateDesc: $('#affiliate-desc'),
    adSlot: $('#ad-slot'),
    adTitle: $('#ad-title'),
    adNote: $('#ad-note'),
    cardCanvas: $('#card-canvas'),
    toast: $('#toast'),
    footBrand: $('#foot-brand')
  };

  /* ---------------- 유틸 ---------------- */
  function fontsReady() {
    if (document.fonts && document.fonts.ready) return document.fonts.ready.catch(function () {});
    return Promise.resolve();
  }

  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('is-show'); }, 2200);
  }

  function showScreen(name) {
    Object.keys(el.screens).forEach(function (k) {
      el.screens[k].classList.toggle('is-active', k === name);
    });
    try { window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function siteBase() {
    if (CFG.siteUrl) return CFG.siteUrl.replace(/\/$/, '');
    try {
      if (location.protocol === 'file:') return location.href.split('?')[0].split('#')[0];
      return location.origin + location.pathname.replace(/index\.html$/, '');
    } catch (e) { return ''; }
  }

  function shareUrl(code) {
    return siteBase() + '?r=' + encodeURIComponent(code || state.resultCode);
  }

  function shareText(code) {
    const type = DATA.types[code];
    if (!type) return '';
    return [
      '🧪 2026 내 쇼핑 DNA 테스트',
      '',
      '나의 유형은 「' + type.name + '」',
      type.emoji + ' ' + type.tagline,
      '',
      '너는 어떤 직구·핫딜 헌터야? 1분이면 끝나요 👇',
      shareUrl(code)
    ].join('\n');
  }

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { resolve('clipboard'); }, function () { fallback(); });
      } else {
        fallback();
      }
      function fallback() {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '-1000px';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, text.length);
          const ok = document.execCommand && document.execCommand('copy');
          ta.remove();
          if (ok) resolve('execCommand');
          else reject(new Error('copy-failed'));
        } catch (err) { reject(err); }
      }
    });
  }

  /* ---------------- 채점 ---------------- */
  function scoreOf(answers) {
    const score = {};
    TYPE_KEYS.forEach(function (k) { score[k] = 0; });
    const secondary = {};
    TYPE_KEYS.forEach(function (k) { secondary[k] = 0; });
    answers.forEach(function (optIdx, q) {
      if (optIdx === null || optIdx === undefined) return;
      const opt = QUESTIONS[q].options[optIdx];
      if (!opt) return;
      let first = true;
      Object.keys(opt.scores).forEach(function (key) {
        if (!(key in score)) return;
        score[key] += opt.scores[key];
        if (opt.scores[key] === 1) secondary[key] += 1;
        if (first && opt.scores[key] === 2) first = false;
      });
    });
    // 1) 최고점 유형 추리기
    const top = Math.max.apply(null, TYPE_KEYS.map(function (k) { return score[k]; }));
    let candidates = TYPE_KEYS.filter(function (k) { return score[k] === top; });

    // 2) 보조 점수로 한 번 더 가르기
    if (candidates.length > 1) {
      const topSub = Math.max.apply(null, candidates.map(function (k) { return secondary[k]; }));
      const narrowed = candidates.filter(function (k) { return secondary[k] === topSub; });
      if (narrowed.length) candidates = narrowed;
    }

    // 3) 그래도 동점이면 답변 조합으로 정해진 순서로 고르기
    //    (같은 답변이면 언제나 같은 결과 — 특정 유형만 유리해지지 않게 섞습니다)
    let best = candidates[0];
    if (candidates.length > 1) {
      let h = 2166136261;
      answers.forEach(function (optIdx, q) {
        h = Math.imul(h ^ (q * 4 + (optIdx || 0) + 1), 16777619) >>> 0;
      });
      best = candidates[h % candidates.length];
    }
    return { code: best, score: score, secondary: secondary, tied: candidates.length > 1 }; 
  }

  /* ---------------- 시작 화면 ---------------- */
  function renderIntro() {
    el.typeChips.innerHTML = TYPE_KEYS.map(function (k) {
      const t = DATA.types[k];
      return '<span class="type-chip"><i style="background:' + t.color + '"></i>' + t.short + '</span>';
    }).join('');

    el.footBrand.textContent = CFG.brand;
    document.title = DATA.meta.title + ' — ' + DATA.meta.subtitle;

    const saved = state.lastResult;
    if (saved && DATA.types[saved]) {
      el.lastResultText.textContent = '「' + DATA.types[saved].name + '」';
      el.lastResult.hidden = false;
    } else {
      el.lastResult.hidden = true;
    }
  }

  /* ---------------- 문항 ---------------- */
  function renderQuestion() {
    const q = QUESTIONS[state.idx];
    state.locked = false;
    el.back.disabled = state.idx === 0;
    el.progressText.textContent = (state.idx + 1) + ' / ' + TOTAL;
    el.eyebrow.textContent = 'Q' + (state.idx + 1);
    el.qText.textContent = q.text;
    el.progressBar.style.width = ((state.idx + 0.16) / TOTAL) * 100 + '%';
    el.progress.setAttribute('aria-valuenow', String(state.idx));

    el.options.innerHTML = '';
    q.options.forEach(function (opt, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option' + (state.answers[state.idx] === i ? ' is-selected' : '');
      btn.dataset.index = String(i);
      btn.innerHTML =
        '<span class="option-key">' + LETTERS[i] + '</span>' +
        '<span class="option-text">' + opt.label +
        (opt.sub ? '<span class="option-sub">' + opt.sub + '</span>' : '') +
        '</span>';
      btn.addEventListener('click', function () { choose(i); });
      el.options.appendChild(btn);
    });
  }

  function choose(i) {
    if (state.locked) return;
    state.locked = true;
    state.answers[state.idx] = i;
    $$('#options .option').forEach(function (b) {
      b.classList.toggle('is-selected', Number(b.dataset.index) === i);
    });
    el.progressBar.style.width = ((state.idx + 1) / TOTAL) * 100 + '%';
    el.progress.setAttribute('aria-valuenow', String(state.idx + 1));

    setTimeout(function () {
      if (state.idx + 1 < TOTAL) {
        state.idx += 1;
        renderQuestion();
        if (el.screens.quiz.classList.contains('is-active')) {
          el.qText.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      } else {
        finish();
      }
    }, 230);
  }

  function finish() {
    showScreen('loading');
    const res = scoreOf(state.answers);
    state.resultCode = res.code;
    window.__shopDnaLastRun = res; // 검증용
    setTimeout(function () {
      renderResult(res.code, { shared: false });
      showScreen('result');
    }, 1150);
  }

  /* ---------------- 결과 ---------------- */
  function applyAccent(type) {
    const root = el.screens.result;
    root.style.setProperty('--accent', type.color);
    root.style.setProperty('--accent-ink', type.ink);
    root.style.setProperty('--accent-tint', type.tint);
  }

  function renderBadge(type) {
    const c = el.badge;
    const size = 420;
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    // 배지 원
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(1, type.tint);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = type.color;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ART.drawCharacter(ctx, Object.assign({ code: type.code }, type), size / 2, size / 2 + 8, size * 0.25);
  }

  function renderResult(code, opts) {
    const type = Object.assign({ code: code }, DATA.types[code]);
    state.resultCode = code;
    applyAccent(type);

    el.resultName.textContent = type.name;
    el.resultTagline.textContent = '“' + type.tagline + '”';
    el.resultDesc.textContent = type.desc;
    el.resultTags.innerHTML = type.tags.map(function (t) { return '<span class="tag">#' + t + '</span>'; }).join('');

    // 특성 바
    el.traitBars.innerHTML = Object.entries(type.traits).map(function (entry) {
      return '<div class="trait-row">' +
        '<span class="trait-label">' + entry[0] + '</span>' +
        '<span class="trait-track"><span class="trait-fill" data-value="' + entry[1] + '"></span></span>' +
        '<span class="trait-value">' + entry[1] + '%</span>' +
        '</div>';
    }).join('');
    requestAnimationFrame(function () {
      $$('#trait-bars .trait-fill').forEach(function (f) {
        f.style.width = f.dataset.value + '%';
      });
    });

    el.strengths.innerHTML = type.strengths.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    el.caution.textContent = type.caution;
    el.tips.innerHTML = type.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('');

    // 궁합
    const best = DATA.types[type.best.code];
    const worst = DATA.types[type.worst.code];
    el.compatBest.href = shareUrl(type.best.code);
    el.compatBest.querySelector('strong').textContent = best.name;
    el.compatBest.querySelector('small').textContent = type.best.line;
    el.compatBest.style.borderLeft = '4px solid ' + best.color;
    el.compatWorst.href = shareUrl(type.worst.code);
    el.compatWorst.querySelector('strong').textContent = worst.name;
    el.compatWorst.querySelector('small').textContent = type.worst.line;
    el.compatWorst.style.borderLeft = '4px solid ' + worst.color;

    // 수익화
    el.ctaTitle.textContent = type.ctaLine;
    el.ctaQuote.href = CFG.quoteUrl;
    el.ctaGongu.href = CFG.gonguUrl;
    el.ctaQuote.querySelector('small').textContent = type.quoteDesc;
    el.ctaGongu.querySelector('small').textContent = type.gonguDesc;
    if (CFG.affiliate && CFG.affiliate.enabled) {
      el.ctaAffiliate.hidden = false;
      el.ctaAffiliate.href = CFG.affiliate.url;
      el.affiliateTitle.textContent = CFG.affiliate.title;
      el.affiliateDesc.textContent = CFG.affiliate.desc;
    } else {
      el.ctaAffiliate.hidden = true;
    }
    el.adSlot.classList.toggle('is-hidden', !CFG.showAdPlaceholder);
    el.adTitle.textContent = CFG.adSlotLabel;
    el.adNote.textContent = CFG.adSlotNote;

    // 공유
    el.shareUrl.value = shareUrl(code);
    el.shareUrl.hidden = true;
    if (navigator.share) el.btnNativeShare.hidden = false;

    // 공유해서 들어온 화면
    const shared = !!(opts && opts.shared);
    el.sharedBanner.hidden = !shared;
    document.title = type.name + ' — 2026 내 쇼핑 DNA 테스트';

    // 배지 + 카드 그리기
    renderBadge(type);
    fontsReady().then(function () {
      try {
        CARD.render(el.cardCanvas, code);
        var preview = document.getElementById('card-preview');
        if (preview) preview.classList.add('is-ready');
      } catch (err) {
        // 카드 생성 실패는 콘솔에만 남기고 화면은 유지
        console.warn('결과 카드 생성 실패:', err);
      }
    });

    // 마지막 결과 저장
    state.lastResult = code;
    try { localStorage.setItem(STORAGE_KEY, code); } catch (e) {}
  }

  /* ---------------- 이벤트 ---------------- */
  el.start.addEventListener('click', function () {
    state.idx = 0;
    state.answers = new Array(TOTAL).fill(null);
    showScreen('quiz');
    renderQuestion();
  });

  el.back.addEventListener('click', function () {
    if (state.idx === 0) { showScreen('intro'); return; }
    state.idx -= 1;
    renderQuestion();
  });

  el.btnSharedStart.addEventListener('click', function () {
    state.idx = 0;
    state.answers = new Array(TOTAL).fill(null);
    showScreen('quiz');
    renderQuestion();
  });

  el.btnRestart.addEventListener('click', function () {
    state.idx = 0;
    state.answers = new Array(TOTAL).fill(null);
    showScreen('quiz');
    renderQuestion();
  });

  el.btnLastResult.addEventListener('click', function () {
    if (state.lastResult && DATA.types[state.lastResult]) {
      renderResult(state.lastResult, { shared: false });
      showScreen('result');
    }
  });

  el.btnSaveCard.addEventListener('click', function () {
    el.btnSaveCard.disabled = true;
    const code = state.resultCode;
    fontsReady()
      .then(function () { CARD.render(el.cardCanvas, code); return CARD.download(el.cardCanvas, code); })
      .then(function () {
        toast('결과 카드를 저장했어요 🎨');
      })
      .catch(function (err) {
        console.warn(err);
        toast('이미지 저장이 막혔어요. 길게 눌러 저장해 주세요.');
      })
      .then(function () { el.btnSaveCard.disabled = false; });
  });

  el.btnCopyLink.addEventListener('click', function () {
    const url = shareUrl();
    copyText(url).then(function () {
      toast('링크를 복사했어요. 카톡·카페에 붙여 보세요!');
      el.shareUrl.hidden = false;
    }).catch(function () {
      el.shareUrl.hidden = false;
      el.shareUrl.select();
      toast('복사가 안 되면 링크를 길게 눌러 복사해 주세요.');
    });
  });

  el.btnCopyText.addEventListener('click', function () {
    copyText(shareText(state.resultCode)).then(function () {
      toast('공유 문구를 복사했어요 ✍️');
    }).catch(function () {
      el.shareUrl.hidden = false;
      toast('복사가 안 되면 링크를 길게 눌러 복사해 주세요.');
    });
  });

  el.btnNativeShare.addEventListener('click', function () {
    const type = DATA.types[state.resultCode];
    navigator.share({
      title: '2026 내 쇼핑 DNA 테스트',
      text: '나의 유형은 「' + type.name + '」 ' + type.emoji + '\n너는 어떤 직구·핫딜 헌터야?',
      url: shareUrl()
    }).catch(function () { /* 사용자가 취소한 경우 */ });
  });

  document.addEventListener('keydown', function (e) {
    if (!el.screens.quiz.classList.contains('is-active')) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 4) choose(n - 1);
    if (e.key === 'ArrowLeft') el.back.click();
  });

  /* ---------------- 부팅 ---------------- */
  function boot() {
    try { state.lastResult = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    renderIntro();

    const params = new URLSearchParams(location.search);
    const shared = params.get('r');
    if (shared && DATA.types[shared]) {
      renderResult(shared, { shared: true });
      showScreen('result');
      return;
    }
    showScreen('intro');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // 검증/디버그용
  window.__shopDna = {
    state: state,
    scoreOf: scoreOf,
    questions: QUESTIONS,
    types: DATA.types,
    showResult: function (code) { renderResult(code, { shared: false }); showScreen('result'); }
  };
})();
