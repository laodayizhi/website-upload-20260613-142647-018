(function () {
    var players = document.querySelectorAll('[data-player]');

    players.forEach(function (box) {
        var video = box.querySelector('video[data-src]');
        var button = box.querySelector('[data-play-button]');
        var hlsInstance = null;
        var ready = false;

        var setup = function () {
            if (!video || ready) {
                return;
            }

            var source = video.getAttribute('data-src');
            if (!source) {
                return;
            }

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
            } else if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hlsInstance.loadSource(source);
                hlsInstance.attachMedia(video);
            } else {
                video.src = source;
            }

            ready = true;
        };

        var play = function () {
            setup();
            if (!video) {
                return;
            }
            box.classList.add('is-playing');
            video.controls = true;
            var playPromise = video.play();
            if (playPromise && playPromise.catch) {
                playPromise.catch(function () {
                    box.classList.remove('is-playing');
                    video.controls = true;
                });
            }
        };

        if (button) {
            button.addEventListener('click', play);
        }

        if (video) {
            video.addEventListener('click', function () {
                if (video.paused) {
                    play();
                }
            });
            video.addEventListener('play', function () {
                box.classList.add('is-playing');
            });
            video.addEventListener('pause', function () {
                if (!video.seeking && video.currentTime === 0) {
                    box.classList.remove('is-playing');
                }
            });
        }

        window.addEventListener('pagehide', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
                hlsInstance = null;
            }
        });
    });
})();
