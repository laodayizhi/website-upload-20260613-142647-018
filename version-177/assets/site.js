(function () {
  var toggle = document.querySelector('.menu-toggle');
  var mobileNav = document.querySelector('.mobile-nav');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  var carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-slide-dot]'));
    var current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        showSlide(index);
      });
    });

    if (slides.length > 1) {
      setInterval(function () {
        showSlide(current + 1);
      }, 6200);
    }
  }

  var searchInputs = Array.prototype.slice.call(document.querySelectorAll('[data-search-input]'));
  searchInputs.forEach(function (input) {
    var block = input.closest('.section-block') || document;
    var cards = Array.prototype.slice.call(block.querySelectorAll('[data-search]'));
    var clear = block.querySelector('[data-clear-search]');

    function applyFilter() {
      var keyword = input.value.trim().toLowerCase();
      cards.forEach(function (card) {
        var text = (card.getAttribute('data-search') || '').toLowerCase();
        card.classList.toggle('is-hidden', keyword !== '' && text.indexOf(keyword) === -1);
      });
    }

    input.addEventListener('input', applyFilter);

    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        applyFilter();
        input.focus();
      });
    }
  });

  var player = document.getElementById('moviePlayer');
  var shell = document.querySelector('.player-shell');
  var cover = document.querySelector('.player-cover');
  var streamUrl = window.__movieStream;
  var ready = false;

  function setupPlayer() {
    if (!player || !streamUrl || ready) {
      return;
    }

    if (player.canPlayType('application/vnd.apple.mpegurl')) {
      player.src = streamUrl;
    } else if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(player);
    } else {
      player.src = streamUrl;
    }

    ready = true;
  }

  function startPlayer() {
    if (!player) {
      return;
    }
    setupPlayer();
    if (shell) {
      shell.classList.add('is-playing');
    }
    var playPromise = player.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {});
    }
  }

  if (cover) {
    cover.addEventListener('click', startPlayer);
  }

  if (shell) {
    shell.addEventListener('click', function (event) {
      if (event.target === player) {
        return;
      }
      startPlayer();
    });
    shell.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        startPlayer();
      }
    });
  }
})();
