(function () {
  var menuButton = document.querySelector('[data-menu-button]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      mobileNav.classList.toggle('is-open');
    });
  }

  var hero = document.querySelector('[data-hero]');

  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var currentIndex = 0;
    var timer = null;

    function showSlide(index) {
      currentIndex = index;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function nextSlide() {
      if (slides.length > 0) {
        showSlide((currentIndex + 1) % slides.length);
      }
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        showSlide(dotIndex);
        if (timer) {
          window.clearInterval(timer);
        }
        timer = window.setInterval(nextSlide, 5200);
      });
    });

    if (slides.length > 1) {
      timer = window.setInterval(nextSlide, 5200);
    }
  }

  function readQuery(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name) || '';
  }

  var filterBar = document.querySelector('[data-filter-bar]');

  if (filterBar) {
    var searchInput = filterBar.querySelector('[data-filter-input]');
    var regionSelect = filterBar.querySelector('[data-filter-region]');
    var typeSelect = filterBar.querySelector('[data-filter-type]');
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-movie-card]'));
    var emptyState = document.querySelector('[data-empty-state]');
    var initialQuery = readQuery('q');

    if (searchInput && initialQuery) {
      searchInput.value = initialQuery;
    }

    function normalize(value) {
      return String(value || '').trim().toLowerCase();
    }

    function applyFilter() {
      var keyword = normalize(searchInput ? searchInput.value : '');
      var region = regionSelect ? regionSelect.value : '';
      var type = typeSelect ? typeSelect.value : '';
      var visibleCount = 0;

      cards.forEach(function (card) {
        var keywords = normalize(card.getAttribute('data-keywords'));
        var cardRegion = card.getAttribute('data-region') || '';
        var cardType = card.getAttribute('data-type') || '';
        var matchedKeyword = !keyword || keywords.indexOf(keyword) !== -1;
        var matchedRegion = !region || cardRegion === region;
        var matchedType = !type || cardType === type;
        var visible = matchedKeyword && matchedRegion && matchedType;

        card.classList.toggle('is-hidden-card', !visible);

        if (visible) {
          visibleCount += 1;
        }
      });

      if (emptyState) {
        emptyState.classList.toggle('is-visible', visibleCount === 0);
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    if (regionSelect) {
      regionSelect.addEventListener('change', applyFilter);
    }

    if (typeSelect) {
      typeSelect.addEventListener('change', applyFilter);
    }

    applyFilter();
  }
})();
