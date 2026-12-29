import '../css/styles/main.css';

(function () {
  var button = document.getElementById('theme-toggle');
  if (!button) return;

  var icon = button.querySelector('i');
  var hljsLink = document.getElementById('hljs-theme');

  function applyTheme(theme) {
    var isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
    if (hljsLink) {
      hljsLink.href = isLight
        ? '/assets/highlight/styles/ascetic.css'
        : '/assets/highlight/styles/tokyo-night-dark.min.css';
    }
    var label = isLight ? 'Switch to dark mode' : 'Switch to light mode';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    if (icon) {
      icon.classList.toggle('fa-sun', !isLight);
      icon.classList.toggle('fa-moon', isLight);
    }
  }

  var initial = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyTheme(initial);

  button.addEventListener('click', function () {
    var current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    var next = current === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('theme', next);
    } catch (e) {}
    applyTheme(next);
  });
})();

(function () {
  var revealBtn = document.getElementById('reveal-email');
  var resultEl = document.getElementById('email-result');
  var linkEl = document.getElementById('email-link');
  var copyBtn = document.getElementById('copy-email');
  if (!revealBtn || !resultEl || !linkEl) return;

  var address = '';

  revealBtn.addEventListener('click', function () {
    var host = window.location.hostname;
    var domain = host && host !== 'localhost' && host !== '127.0.0.1'
      ? host
      : 'renato' + 'heeb.com';
    address = 'renato' + '@' + domain;
    linkEl.href = 'mailto:' + address;
    linkEl.textContent = address;
    revealBtn.hidden = true;
    resultEl.hidden = false;
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!address || !navigator.clipboard) return;
      var icon = copyBtn.querySelector('i');
      var label = copyBtn.querySelector('span');
      navigator.clipboard.writeText(address).then(function () {
        if (icon) {
          icon.classList.remove('fa-copy');
          icon.classList.add('fa-check');
        }
        if (label) label.textContent = 'Copied';
        setTimeout(function () {
          if (icon) {
            icon.classList.remove('fa-check');
            icon.classList.add('fa-copy');
          }
          if (label) label.textContent = 'Copy';
        }, 1800);
      }).catch(function () {});
    });
  }
})();
