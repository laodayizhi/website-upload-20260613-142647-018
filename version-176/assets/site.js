
(function () {
    function all(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function initMenu() {
        var button = document.querySelector('.menu-toggle');
        var nav = document.querySelector('.mobile-nav');
        if (!button || !nav) {
            return;
        }
        button.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    function initHero() {
        var slides = all('.hero-slide');
        var dots = all('.hero-dot');
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;
        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }
        function play() {
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                window.clearInterval(timer);
                show(i);
                play();
            });
        });
        show(0);
        play();
    }

    function initFilters() {
        var forms = all('[data-filter-form]');
        forms.forEach(function (form) {
            var input = form.querySelector('[data-filter-input]');
            var year = form.querySelector('[data-filter-year]');
            var region = form.querySelector('[data-filter-region]');
            var cards = all('.movie-card');
            var empty = document.querySelector('.empty-message');
            function apply() {
                var q = input ? input.value.trim().toLowerCase() : '';
                var y = year ? year.value : '';
                var r = region ? region.value : '';
                var visible = 0;
                cards.forEach(function (card) {
                    var hay = [
                        card.getAttribute('data-title') || '',
                        card.getAttribute('data-tags') || '',
                        card.getAttribute('data-region') || '',
                        card.getAttribute('data-year') || ''
                    ].join(' ').toLowerCase();
                    var ok = true;
                    if (q && hay.indexOf(q) === -1) {
                        ok = false;
                    }
                    if (y && card.getAttribute('data-year') !== y) {
                        ok = false;
                    }
                    if (r && card.getAttribute('data-region') !== r) {
                        ok = false;
                    }
                    card.style.display = ok ? '' : 'none';
                    if (ok) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.style.display = visible ? 'none' : 'block';
                }
            }
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                apply();
            });
            [input, year, region].forEach(function (el) {
                if (el) {
                    el.addEventListener('input', apply);
                    el.addEventListener('change', apply);
                }
            });
            var params = new URLSearchParams(window.location.search);
            if (input && params.get('q')) {
                input.value = params.get('q');
            }
            if (year && params.get('year')) {
                year.value = params.get('year');
            }
            if (region && params.get('region')) {
                region.value = params.get('region');
            }
            apply();
        });
    }

    window.initMoviePlayer = function (videoId, overlayId, source) {
        var video = document.getElementById(videoId);
        var overlay = document.getElementById(overlayId);
        if (!video || !overlay || !source) {
            return;
        }
        var loaded = false;
        var waiting = false;
        function load() {
            if (loaded) {
                return;
            }
            loaded = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
            } else if (window.Hls && window.Hls.isSupported()) {
                var hls = new window.Hls({ enableWorker: true });
                hls.loadSource(source);
                hls.attachMedia(video);
            } else {
                video.src = source;
            }
        }
        function start() {
            waiting = true;
            overlay.classList.add('is-hidden');
            load();
            var promise = video.play();
            if (promise && promise.catch) {
                promise.catch(function () {
                    if (waiting) {
                        overlay.classList.remove('is-hidden');
                    }
                });
            }
        }
        overlay.addEventListener('click', start);
        video.addEventListener('play', function () {
            waiting = false;
            overlay.classList.add('is-hidden');
        });
        video.addEventListener('click', function () {
            if (video.paused) {
                start();
            }
        });
    };

    document.addEventListener('DOMContentLoaded', function () {
        initMenu();
        initHero();
        initFilters();
    });
}());
