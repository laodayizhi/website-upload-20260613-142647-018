(function () {
  var menuButton = document.querySelector('.menu-toggle');
  var mobileMenu = document.querySelector('.mobile-menu');

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
  }

  var backTop = document.querySelector('.back-top');

  if (backTop) {
    window.addEventListener('scroll', function () {
      backTop.classList.toggle('visible', window.scrollY > 480);
    });

    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  var hero = document.querySelector('[data-hero]');

  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var current = 0;
    var timer = null;

    var show = function (index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
      });
    };

    var play = function () {
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    };

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        if (timer) {
          window.clearInterval(timer);
        }
        show(i);
        play();
      });
    });

    if (slides.length > 1) {
      play();
    }
  }

  var filterForms = Array.prototype.slice.call(document.querySelectorAll('[data-filter-form]'));

  filterForms.forEach(function (form) {
    var input = form.querySelector('[data-filter-input]');
    var list = document.querySelector('[data-filter-list]');
    var empty = document.querySelector('[data-empty-state]');
    var status = document.querySelector('[data-search-status]');

    if (!input || !list) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q');

    if (initial) {
      input.value = initial;
    }

    var apply = function () {
      var keyword = input.value.trim().toLowerCase();
      var cards = Array.prototype.slice.call(list.querySelectorAll('[data-filter-card], .rank-item'));
      var count = 0;

      cards.forEach(function (card) {
        var text = (card.getAttribute('data-search') || card.textContent || '').toLowerCase();
        var matched = !keyword || text.indexOf(keyword) !== -1;
        card.classList.toggle('hidden', !matched);

        if (matched) {
          count += 1;
        }
      });

      if (empty) {
        empty.style.display = count === 0 ? 'block' : 'none';
      }

      if (status) {
        status.textContent = keyword ? '匹配影片：' + count + ' 部' : '输入关键词即可筛选片库。';
      }
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      apply();
    });

    input.addEventListener('input', apply);
    apply();
  });

  var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));

  players.forEach(function (player) {
    var video = player.querySelector('video');
    var button = player.querySelector('.player-cover');
    var url = player.getAttribute('data-hls');
    var loaded = false;

    if (!video || !button || !url) {
      return;
    }

    var attach = function () {
      if (loaded) {
        return;
      }

      loaded = true;

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
      } else if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({ enableWorker: true });
        hls.loadSource(url);
        hls.attachMedia(video);
        video.hlsPlayer = hls;
      } else {
        video.src = url;
      }
    };

    var start = function () {
      attach();
      player.classList.add('is-playing');
      var promise = video.play();

      if (promise && promise.catch) {
        promise.catch(function () {});
      }
    };

    button.addEventListener('click', start);

    video.addEventListener('click', function () {
      if (video.paused) {
        start();
      }
    });
  });
})();
