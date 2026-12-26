(function () {
  'use strict';

  var root = document.documentElement;
  var EMAIL = 'hanb21@mails.tsinghua.edu.cn';
  var STORAGE_KEY = 'hb-language';

  var META = {
    en: {
      title: 'Bing Han (韩冰) · Ph.D. Student at Tsinghua University',
      description: 'Academic homepage of Bing Han (韩冰), a Ph.D. student at the School of Vehicle and Mobility, Tsinghua University. Research interests: autonomous driving VLA, world models, large-model inference optimization, and vehicle–road cooperative VLA.'
    },
    zh: {
      title: '韩冰（Bing Han）· 清华大学车辆与运载学院博士研究生',
      description: '韩冰（Bing Han），清华大学车辆与运载学院博士研究生（2025–2030），研究方向包括自动驾驶 VLA、世界模型、大模型推理优化与车路协同 VLA。'
    }
  };

  var languageButtons = Array.prototype.slice.call(document.querySelectorAll('[data-set-lang]'));
  var statusRegion = document.getElementById('copy-status');
  var copyTimers = new WeakMap();

  function setMeta(selector, value) {
    var element = document.querySelector(selector);
    if (element) {
      element.setAttribute('content', value);
    }
  }

  function setLanguage(language, persist) {
    if (language !== 'en' && language !== 'zh') {
      return;
    }

    root.dataset.lang = language;
    root.lang = language === 'zh' ? 'zh-CN' : 'en';

    var copy = META[language];
    document.title = copy.title;
    setMeta('meta[name="description"]', copy.description);
    setMeta('meta[property="og:title"]', copy.title);
    setMeta('meta[property="og:description"]', copy.description);
    setMeta('meta[name="twitter:title"]', copy.title);
    setMeta('meta[name="twitter:description"]', copy.description);

    languageButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', button.dataset.setLang === language ? 'true' : 'false');
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, language);
      } catch (error) {
        /* Storage can be unavailable in privacy modes; switching still works. */
      }
    }
  }

  languageButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var language = button.dataset.setLang;
      setLanguage(language, true);
      if (statusRegion) {
        statusRegion.textContent = '';
      }
    });
  });

  setLanguage(root.dataset.lang === 'zh' ? 'zh' : 'en', false);

  /* Copy the full email address, with a fallback for file:// and older browsers. */
  function copyText(text) {
    return new Promise(function (resolve) {
      function fallbackCopy() {
        var area = document.createElement('textarea');
        var copied = false;
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '0';
        area.style.left = '0';
        area.style.width = '1px';
        area.style.height = '1px';
        area.style.padding = '0';
        area.style.border = '0';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        area.setSelectionRange(0, text.length);
        try {
          copied = document.execCommand('copy');
        } catch (error) {
          copied = false;
        }
        area.remove();
        resolve(copied);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          resolve(true);
        }).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy-email]'), function (button) {
    button.addEventListener('click', function () {
      copyText(EMAIL).then(function (copied) {
        button.dataset.state = copied ? 'copied' : 'error';

        if (statusRegion) {
          var chinese = root.dataset.lang === 'zh';
          if (copied) {
            statusRegion.textContent = chinese ? '邮箱地址已复制。' : 'Email address copied.';
          } else {
            statusRegion.textContent = chinese ? '复制失败，请手动复制邮箱地址。' : 'Copy failed. Please copy the email address manually.';
          }
        }

        window.clearTimeout(copyTimers.get(button));
        copyTimers.set(button, window.setTimeout(function () {
          delete button.dataset.state;
        }, 2400));
      });
    });
  });

  /* Footer year follows the visitor's clock. */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-current-year]'), function (element) {
    element.textContent = year;
  });

  /* Reveal sections gently as they enter the viewport. */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (element) {
      element.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -5% 0px'
    });

    revealItems.forEach(function (element) {
      observer.observe(element);
    });
  }
})();
