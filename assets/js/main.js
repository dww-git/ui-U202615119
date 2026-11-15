/* 提瓦特纪事 — 交互脚本
   1) 首页开场动画：播放结束后揭示封面，可跳过，prefers-reduced-motion 直接进入
   2) 地区页关键词：点击后高亮对应段落（aria-pressed 选中态，唯一暖色点缀）
   3) 返回顶部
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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        if (!entered && document.activeElement !== skip) {
          enter();
        }
      }
    });
    // 兜底：最长等待 14 秒
    window.setTimeout(enter, 14000);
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

  /* ---------------------------------------------------------- 返回顶部 */
  function initToTop() {
    var btn = document.getElementById('to-top');
    if (!btn) return;
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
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
    initToTop();
  });
})();
