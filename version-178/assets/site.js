(function () {
  const toggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      mobileNav.classList.toggle('open');
    });
  }

  document.querySelectorAll('.site-search').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      const input = form.querySelector('input[name="q"]');
      const value = input ? input.value.trim() : '';
      if (!value) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      window.location.href = 'search.html?q=' + encodeURIComponent(value);
    });
  });

  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  let activeSlide = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('active', slideIndex === activeSlide);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('active', dotIndex === activeSlide);
    });
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener('click', function () {
      showSlide(index);
    });
  });

  if (slides.length > 1) {
    window.setInterval(function () {
      showSlide(activeSlide + 1);
    }, 5200);
  }

  const filterInput = document.querySelector('[data-list-filter]');
  const yearFilter = document.querySelector('[data-year-filter]');
  const cards = Array.from(document.querySelectorAll('[data-card-list] .movie-card'));

  function applyCardFilter() {
    const query = filterInput ? filterInput.value.trim().toLowerCase() : '';
    const year = yearFilter ? yearFilter.value : '';
    cards.forEach(function (card) {
      const text = [
        card.getAttribute('data-title'),
        card.getAttribute('data-region'),
        card.getAttribute('data-genre')
      ].join(' ').toLowerCase();
      const cardYear = card.getAttribute('data-year') || '';
      const matchedText = !query || text.indexOf(query) !== -1;
      const matchedYear = !year || cardYear === year;
      card.style.display = matchedText && matchedYear ? '' : 'none';
    });
  }

  if (filterInput) {
    filterInput.addEventListener('input', applyCardFilter);
  }

  if (yearFilter) {
    yearFilter.addEventListener('change', applyCardFilter);
  }

  const resultBox = document.querySelector('[data-search-results]');
  const resultTitle = document.querySelector('[data-search-title]');

  if (resultBox && window.SearchIndex) {
    const params = new URLSearchParams(window.location.search);
    const query = (params.get('q') || '').trim().toLowerCase();
    if (query) {
      const results = window.SearchIndex.filter(function (item) {
        return [item.title, item.region, item.type, item.year, item.genre, item.tags, item.oneLine].join(' ').toLowerCase().indexOf(query) !== -1;
      }).slice(0, 120);
      if (resultTitle) {
        resultTitle.textContent = '搜索结果';
      }
      resultBox.innerHTML = results.length ? results.map(function (item) {
        return '<article class="movie-card">' +
          '<a class="poster-link" href="' + item.url + '" aria-label="' + escapeHtml(item.title) + '">' +
          '<img src="' + item.cover + '" alt="' + escapeHtml(item.title) + '" loading="lazy">' +
          '<span class="score-badge">' + escapeHtml(item.year) + '</span>' +
          '</a>' +
          '<div class="card-body">' +
          '<div class="card-tags"><span>' + escapeHtml(item.region) + '</span><span>' + escapeHtml(item.type) + '</span></div>' +
          '<h3><a href="' + item.url + '">' + escapeHtml(item.title) + '</a></h3>' +
          '<p>' + escapeHtml(item.oneLine) + '</p>' +
          '<div class="card-meta"><span>' + escapeHtml(item.year) + '</span><span>' + escapeHtml(item.genre) + '</span></div>' +
          '</div>' +
          '</article>';
      }).join('') : '<div class="empty-state">没有找到匹配内容，可以尝试更换关键词。</div>';
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
