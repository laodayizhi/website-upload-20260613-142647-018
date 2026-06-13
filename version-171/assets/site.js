(function () {
    var mobileToggle = document.querySelector('[data-mobile-toggle]');
    var mobilePanel = document.querySelector('[data-mobile-panel]');

    if (mobileToggle && mobilePanel) {
        mobileToggle.addEventListener('click', function () {
            mobilePanel.classList.toggle('open');
        });
    }

    document.querySelectorAll('img[data-cover]').forEach(function (image) {
        image.addEventListener('error', function () {
            image.classList.add('image-fallback');
        });
    });

    document.querySelectorAll('[data-search-form]').forEach(function (form) {
        form.addEventListener('submit', function (event) {
            var input = form.querySelector('input[name="q"]');
            if (!input || !input.value.trim()) {
                event.preventDefault();
                if (input) {
                    input.focus();
                }
            }
        });
    });

    var hero = document.querySelector('[data-hero]');
    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var current = 0;

        var setSlide = function (index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('active', slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('active', dotIndex === current);
            });
        };

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                setSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
            });
        });

        if (slides.length > 1) {
            window.setInterval(function () {
                setSlide(current + 1);
            }, 5200);
        }
    }

    var localGrid = document.querySelector('[data-local-grid]');
    var localSearch = document.querySelector('[data-local-search]');
    var yearButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter-year]'));

    if (localGrid) {
        var cards = Array.prototype.slice.call(localGrid.querySelectorAll('.movie-card'));
        var activeYear = 'all';

        var applyFilters = function () {
            var keyword = localSearch ? localSearch.value.trim().toLowerCase() : '';
            cards.forEach(function (card) {
                var text = [
                    card.getAttribute('data-title'),
                    card.getAttribute('data-genre'),
                    card.getAttribute('data-region'),
                    card.getAttribute('data-year'),
                    card.textContent
                ].join(' ').toLowerCase();
                var matchKeyword = !keyword || text.indexOf(keyword) !== -1;
                var matchYear = activeYear === 'all' || card.getAttribute('data-year') === activeYear;
                card.classList.toggle('is-hidden', !(matchKeyword && matchYear));
            });
        };

        if (localSearch) {
            localSearch.addEventListener('input', applyFilters);
        }

        yearButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                activeYear = button.getAttribute('data-filter-year') || 'all';
                yearButtons.forEach(function (item) {
                    item.classList.toggle('active', item === button);
                });
                applyFilters();
            });
        });
    }

    var results = document.querySelector('[data-search-results]');
    if (results && window.SEARCH_DATA) {
        var params = new URLSearchParams(window.location.search);
        var query = (params.get('q') || '').trim();
        var title = document.querySelector('[data-search-title]');
        var summary = document.querySelector('[data-search-summary]');
        var input = document.querySelector('.page-search input[name="q"]');

        if (input) {
            input.value = query;
        }

        var renderCard = function (movie) {
            var tags = movie.tags.slice(0, 3).map(function (tag) {
                return '<span>' + escapeHtml(tag) + '</span>';
            }).join('');

            return [
                '<article class="movie-card">',
                '    <a class="movie-cover" href="' + escapeHtml(movie.url) + '" aria-label="观看 ' + escapeHtml(movie.title) + '">',
                '        <img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" data-cover loading="lazy">',
                '        <span class="cover-shade"></span>',
                '        <span class="movie-badge">' + escapeHtml(movie.category) + '</span>',
                '        <span class="play-float">▶</span>',
                '    </a>',
                '    <div class="movie-card-body">',
                '        <h3><a href="' + escapeHtml(movie.url) + '">' + escapeHtml(movie.title) + '</a></h3>',
                '        <p>' + escapeHtml(movie.one_line) + '</p>',
                '        <div class="movie-meta">',
                '            <span>' + escapeHtml(movie.year) + '</span>',
                '            <span>' + escapeHtml(movie.region) + '</span>',
                '            <span>热度 ' + escapeHtml(movie.heat) + '</span>',
                '        </div>',
                '        <div class="tag-row">' + tags + '</div>',
                '    </div>',
                '</article>'
            ].join('\n');
        };

        var escapeHtml = function (value) {
            return String(value || '').replace(/[&<>"']/g, function (match) {
                return {
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#39;'
                }[match];
            });
        };

        if (query) {
            var q = query.toLowerCase();
            var matched = window.SEARCH_DATA.filter(function (movie) {
                return [movie.title, movie.year, movie.region, movie.type, movie.genre, movie.category, movie.tags.join(' '), movie.one_line].join(' ').toLowerCase().indexOf(q) !== -1;
            }).slice(0, 120);

            results.innerHTML = matched.map(renderCard).join('\n');

            results.querySelectorAll('img[data-cover]').forEach(function (image) {
                image.addEventListener('error', function () {
                    image.classList.add('image-fallback');
                });
            });

            if (title) {
                title.textContent = '“' + query + '”的搜索结果';
            }
            if (summary) {
                summary.textContent = matched.length ? '点击影片卡片可进入对应详情页。' : '没有找到匹配内容，可以更换关键词。';
            }
        }
    }
})();
