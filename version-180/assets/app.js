(function () {
  const panel = document.querySelector('[data-mobile-panel]');
  const toggle = document.querySelector('[data-menu-toggle]');

  if (panel && toggle) {
    toggle.addEventListener('click', function () {
      panel.classList.toggle('is-open');
    });
  }

  const hero = document.querySelector('[data-hero]');

  if (hero) {
    const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(hero.querySelectorAll('[data-hero-dot]'));
    const prev = hero.querySelector('[data-hero-prev]');
    const next = hero.querySelector('[data-hero-next]');
    let index = 0;
    let timer = null;

    const setSlide = function (nextIndex) {
      if (!slides.length) {
        return;
      }

      index = (nextIndex + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    };

    const restart = function () {
      if (timer) {
        window.clearInterval(timer);
      }

      timer = window.setInterval(function () {
        setSlide(index + 1);
      }, 5600);
    };

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        setSlide(dotIndex);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        setSlide(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        setSlide(index + 1);
        restart();
      });
    }

    restart();
  }

  const searchRoot = document.querySelector('[data-search-root]');

  if (searchRoot) {
    const input = searchRoot.querySelector('[data-search-input]');
    const items = Array.from(searchRoot.querySelectorAll('.search-item'));
    const empty = searchRoot.querySelector('[data-empty-state]');
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('q') || '';

    if (input) {
      input.value = initial;
    }

    const apply = function () {
      const keyword = input ? input.value.trim().toLowerCase() : '';
      let visible = 0;

      items.forEach(function (item) {
        const text = [
          item.getAttribute('data-title'),
          item.getAttribute('data-region'),
          item.getAttribute('data-genre'),
          item.getAttribute('data-type'),
          item.getAttribute('data-year'),
          item.textContent
        ].join(' ').toLowerCase();
        const matched = !keyword || text.indexOf(keyword) !== -1;
        item.classList.toggle('is-hidden', !matched);

        if (matched) {
          visible += 1;
        }
      });

      if (empty) {
        empty.classList.toggle('is-visible', visible === 0);
      }
    };

    if (input) {
      input.addEventListener('input', apply);
    }

    apply();
  }

  const filterRoot = document.querySelector('[data-filter-root]');

  if (filterRoot) {
    const buttons = Array.from(filterRoot.querySelectorAll('[data-filter]'));
    const items = Array.from(filterRoot.querySelectorAll('.search-item'));

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        const group = button.getAttribute('data-filter-group');
        const value = button.getAttribute('data-filter');

        buttons
          .filter(function (item) {
            return item.getAttribute('data-filter-group') === group;
          })
          .forEach(function (item) {
            item.classList.toggle('is-active', item === button);
          });

        const active = {};

        buttons.forEach(function (item) {
          if (item.classList.contains('is-active')) {
            active[item.getAttribute('data-filter-group')] = item.getAttribute('data-filter');
          }
        });

        items.forEach(function (item) {
          const year = active.year || 'all';
          const type = active.type || 'all';
          const yearMatched = year === 'all' || item.getAttribute('data-year') === year;
          const typeMatched = type === 'all' || item.getAttribute('data-type') === type;
          item.classList.toggle('is-hidden', !(yearMatched && typeMatched));
        });
      });
    });
  }
})();

function initMoviePlayer(url) {
  const video = document.getElementById('moviePlayer');
  const cover = document.getElementById('startPlayback');

  if (!video || !url) {
    return;
  }

  let attached = false;

  const attach = function () {
    if (attached) {
      return;
    }

    attached = true;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });

      hls.loadSource(url);
      hls.attachMedia(video);
      return;
    }

    video.src = url;
  };

  const start = function () {
    attach();

    if (cover) {
      cover.classList.add('is-hidden');
    }

    const playResult = video.play();

    if (playResult && typeof playResult.catch === 'function') {
      playResult.catch(function () {
        if (cover) {
          cover.classList.remove('is-hidden');
        }
      });
    }
  };

  if (cover) {
    cover.addEventListener('click', start);
  }

  video.addEventListener('click', function () {
    if (video.paused) {
      start();
    }
  });
}
