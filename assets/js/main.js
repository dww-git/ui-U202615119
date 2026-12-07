/* 提瓦特纪事 — 交互脚本
   1) 首页开场动画：播放结束后揭示封面，可跳过，prefers-reduced-motion 直接进入
   2) 地区页关键词：点击后高亮对应段落（aria-pressed 选中态，唯一暖色点缀）
   3) 动态表现：滚动进场、阅读进度条、顶部导航状态、主视觉微视差
   4) 返回顶部
*/
(function () {
  'use strict';

  var reduced = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  /* ---------------------------------------------------------- 开场动画 */
  function initOpening() {
    var stage = document.getElementById('stage');
    var video = document.getElementById('opening');
    var skip = document.getElementById('skip');
    var loading = document.getElementById('loading');
    if (!stage || !video) return;

    var entered = false;
    var KEY = 'tvw.opening.entered';

    function enteredBefore() {
      try {
        return window.sessionStorage.getItem(KEY) === '1';
      } catch (e) {
        return false;
      }
    }

    function remember() {
      try {
        window.sessionStorage.setItem(KEY, '1');
      } catch (e) {
        /* 隐私模式下忽略 */
      }
    }

    function enter() {
      if (entered) return;
      entered = true;
      stage.classList.add('is-entered');
      video.classList.add('is-hidden');
      if (skip) skip.hidden = true;
      if (loading) loading.hidden = true;
      remember();
    }

    if (reduced || enteredBefore() || /nointro|noanim/i.test(window.location.search + window.location.hash)) {
      enter();
      return;
    }

    video.addEventListener('ended', enter);
    video.addEventListener('error', enter);
    if (skip) {
      skip.addEventListener('click', function () {
        enter();
      });
    }
    // 点击视频本身也视为跳过
    video.addEventListener('click', enter);

    // 主动调用 play()：部分移动端浏览器仅凭 autoplay 属性并不会真正起播。
    // 同时把 muted 由「属性」显式同步为「属性值」，否则会被自动播放策略判定为
    // 有声音而拦截（这是移动端自动播放失败最常见的原因）。
    video.muted = true;
    try {
      var autoplay = video.play();
      if (autoplay && typeof autoplay.catch === 'function') {
        autoplay.catch(function (err) {
          // 仅在「自动播放被浏览器拦截」时立即揭示封面；
          // 其他中断（例如加载被打断）交给下面的兜底定时器处理。
          if (err && err.name === 'NotAllowedError') enter();
        });
      }
    } catch (e) {
      /* 老浏览器不返回 Promise，忽略即可，封面仍由兜底逻辑揭示 */
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        if (!entered && document.activeElement !== skip) {
          enter();
        }
      }
    });
    // 兜底策略分两种情况计时，且都以「实际起播」为界：
    //   1) 30 秒内始终没有起播（网络太慢 / 浏览器拦截了自动播放）
    //      → 直接揭示封面，避免页面长期卡在视频第一帧上；
    //   2) 一旦开始播放，就从起播时刻起算 16 秒（片长 10 秒 + 余量），
    //      仍未收到 ended 事件才揭示封面。
    // 注意：不能从页面加载就开始倒计时。否则视频还在慢速缓冲时就被切走，
    //       表现就是「只看到第一帧，然后自动切到主界面」。
    var startWatchdog = window.setTimeout(function () {
      if (video.ended || !video.paused) return;
      enter();
    }, 30000);

    var finishTimer = null;
    video.addEventListener('playing', function () {
      window.clearTimeout(startWatchdog);
      if (loading) loading.hidden = true;
      if (finishTimer) return;
      finishTimer = window.setTimeout(function () {
        if (!video.ended) enter();
      }, 16000);
    });
  }

  /* ---------------------------------------------------------- 关键词 */
  function initKeywords() {
    var buttons = document.querySelectorAll('.keyword');
    if (!buttons.length) return;

    var paragraphs = document.querySelectorAll('.prose p');

    function clearAll() {
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].setAttribute('aria-pressed', 'false');
      }
      for (var j = 0; j < paragraphs.length; j++) {
        paragraphs[j].classList.remove('is-active');
      }
    }

    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var wasOn = btn.getAttribute('aria-pressed') === 'true';
          clearAll();
          if (wasOn) return;
          var idx = parseInt(btn.getAttribute('data-para'), 10);
          var target = paragraphs[idx];
          if (!target) return;
          btn.setAttribute('aria-pressed', 'true');
          target.classList.add('is-active');
          if (!reduced && target.scrollIntoView) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      })(buttons[i]);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') clearAll();
    });
  }

  /* ---------------------------------------------------------- 动态表现 */

  /* 滚动进场：区块进入视口时淡入上移。
     用滚动扫描而非 IntersectionObserver：后者在「瞬间跳到页尾」时会漏掉
     被跳过的中间区块，导致那些内容一直保持隐藏。 */
  function initReveal() {
    var all = document.querySelectorAll('[data-reveal]');
    if (!all.length) return;

    var targets = [];
    var i;
    for (i = 0; i < all.length; i++) targets.push(all[i]);

    var vh = window.innerHeight;
    var trigger = vh * 0.92;

    function reveal(el) {
      el.classList.add('is-revealed');
    }

    // 首屏内的区块先标记为已显现，避免加载瞬间闪烁
    for (i = 0; i < targets.length; i++) {
      if (targets[i].getBoundingClientRect().top < trigger) reveal(targets[i]);
    }
    document.documentElement.classList.add('reveal-ready');

    if (reduced) {
      for (i = 0; i < targets.length; i++) reveal(targets[i]);
      return;
    }

    var ticking = false;
    var sweep = function () {
      var limit = window.innerHeight * 0.92;
      for (var j = 0; j < targets.length; j++) {
        var el = targets[j];
        if (el.classList.contains('is-revealed')) continue;
        if (el.getBoundingClientRect().top < limit) reveal(el);
      }
    };
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        sweep();
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* 阅读进度条：顶栏下方一条随滚动展开的墨色细线 */
  function initProgress() {
    var bar = document.getElementById('progress');
    if (!bar) return;
    var update = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* 顶部导航状态：滚动后加深刻线，提示已经离开页首 */
  function initTopbarState() {
    var topbar = document.querySelector('.topbar');
    if (!topbar) return;
    var update = function () {
      topbar.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* 主视觉微视差：随滚动轻微位移，幅度控制在 10px 以内 */
  function initParallax() {
    var fig = document.querySelector('.hero__figure');
    if (!fig || reduced) return;
    var img = fig.querySelector('img');
    if (!img) return;
    var ticking = false;
    var update = function () {
      var r = fig.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight;
      // 幅度控制在 ±6px：图框上下各留了 10px 装裱边，
      // 视差位移始终在框内，不会露缝、也不会裁到画面本身。
      var y = Math.max(-6, Math.min(6, p * 12));
      img.style.setProperty('--parallax-y', y.toFixed(1) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }, { passive: true });
    update();
  }

  /* ---------------------------------------------------------- 返回顶部 */
  function initToTop() {
    var btn = document.getElementById('to-top');
    if (!btn) return;
    var update = function () {
      btn.classList.toggle('is-visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
    update();
  }

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  ready(function () {
    initOpening();
    initKeywords();
    initReveal();
    initProgress();
    initTopbarState();
    initParallax();
    initToTop();
  });
})();
