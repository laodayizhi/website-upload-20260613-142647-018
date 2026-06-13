(function () {
  var video = document.querySelector('[data-player-video]');
  var button = document.querySelector('[data-player-button]');
  var status = document.querySelector('[data-player-status]');
  var hlsInstance = null;

  if (!video || !button) {
    return;
  }

  function setStatus(message) {
    if (status) {
      status.textContent = message || '';
    }
  }

  function attachStream() {
    var stream = video.getAttribute('data-stream');

    if (!stream || video.getAttribute('data-ready') === '1') {
      return;
    }

    video.setAttribute('data-ready', '1');

    if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90
      });
      hlsInstance.loadSource(stream);
      hlsInstance.attachMedia(video);
      hlsInstance.on(window.Hls.Events.ERROR, function (eventName, data) {
        if (data && data.fatal) {
          setStatus('视频暂时无法载入，请稍后再试');
        }
      });
      return;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = stream;
      return;
    }

    setStatus('浏览器暂不支持此视频格式');
  }

  function playVideo() {
    attachStream();
    var playPromise = video.play();

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(function () {
        button.classList.add('is-hidden');
        setStatus('');
      }).catch(function () {
        setStatus('点击视频区域继续播放');
      });
    }
  }

  button.addEventListener('click', playVideo);

  video.addEventListener('play', function () {
    button.classList.add('is-hidden');
  });

  video.addEventListener('pause', function () {
    button.classList.remove('is-hidden');
  });

  video.addEventListener('ended', function () {
    button.classList.remove('is-hidden');
  });

  window.addEventListener('beforeunload', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
})();
