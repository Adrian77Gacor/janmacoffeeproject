document.addEventListener('DOMContentLoaded', function () {
  var style = document.createElement('style');
  style.textContent =
    '.site-music{position:fixed;z-index:44;left:1rem;bottom:1rem;padding:0;border:0;background:transparent;box-shadow:none;font:500 .8rem Manrope,sans-serif}' +
    '.site-music strong{display:none}' +
    '.music-controls{display:flex;align-items:center}' +
    '.music-toggle{display:grid;place-items:center;width:2.75rem;height:2.75rem;padding:0;border:0;border-radius:0;color:#1b4e88;background:transparent;cursor:pointer}' +
    '.music-toggle:hover{color:#d38a24}' +
    '.music-toggle svg{display:block;width:1.55rem;height:1.55rem;fill:currentColor}' +
    '.music-toggle:focus-visible{outline:2px solid #efa135;outline-offset:3px}' +
    '.music-status{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
    '.music-audio{display:none}' +
    '.janma-intro{position:fixed;z-index:100;inset:0;display:grid;place-items:center;overflow:hidden;padding:1rem;color:#f3efe6;background:radial-gradient(ellipse at 50% 42%,#355b73 0,#173a53 38%,#102b40 100%);transition:opacity .85s ease,visibility .85s ease}' +
    '.janma-intro.is-leaving{opacity:0;visibility:hidden;pointer-events:none}' +
    '.janma-intro:before,.janma-intro:after{position:absolute;content:"";width:min(78vw,38rem);aspect-ratio:1;border:1px solid rgba(239,161,53,.28);border-radius:50%;animation:intro-orbit 8s linear infinite}' +
    '.janma-intro:after{width:min(58vw,28rem);border-color:rgba(243,239,230,.18);animation-direction:reverse;animation-duration:12s}' +
    '.intro-card{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;width:min(100%,36rem);margin:0 auto;text-align:center;transform:translateY(-1rem)}' +
    '.intro-mark{position:relative;width:5rem;height:5rem;margin:0 auto 1rem;animation:intro-arrive .7s ease-out both}' +
    '.intro-mark img{width:100%;height:100%;object-fit:cover;border:3px solid #efa135;border-radius:50%;box-shadow:0 0 42px rgba(239,161,53,.38)}' +
    '.intro-eyebrow{width:100%;margin:0 0 .35rem;color:#efa135;font-size:.72rem;font-weight:700;letter-spacing:.26em;text-align:center;text-transform:uppercase;animation:intro-rise .7s .25s both}' +
    '.intro-title{width:100%;margin:0;color:#f3efe6;font:500 clamp(2.25rem,7.2vw,4rem)/1 Fraunces,Georgia,serif;letter-spacing:.025em;text-align:center;animation:intro-rise .8s .4s both}' +
    '.intro-rule{width:3.5rem;height:2px;margin:.85rem auto;background:#efa135;transform-origin:center;animation:intro-rule .8s .9s both}' +
    '.intro-copy{width:100%;margin:0 auto 1.15rem;color:rgba(243,239,230,.78);font-size:.95rem;text-align:center;animation:intro-rise .7s .8s both}' +
    '.intro-enter{border:1px solid #efa135;border-radius:999px;padding:.75rem 1.35rem;color:#221d19;background:#efa135;font:700 .9rem Manrope,sans-serif;cursor:pointer;opacity:0;transform:translateY(8px);transition:background .2s ease,transform .2s ease}' +
    '.intro-enter:disabled{cursor:default}' +
    '.intro-enter.is-ready{animation:intro-rise .65s both;opacity:1;transform:none}' +
    '.intro-enter:hover{background:#f7b755;transform:translateY(-2px)}' +
    '.intro-hint{width:100%;margin:.6rem 0 0;color:rgba(243,239,230,.62);font-size:.72rem;text-align:center}' +
    '@keyframes intro-orbit{to{transform:rotate(360deg)}}' +
    '@keyframes intro-arrive{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}' +
    '@keyframes intro-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}' +
    '@keyframes intro-rule{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '@media(max-width:600px){.site-music{left:.65rem;bottom:.65rem}.intro-copy{font-size:.86rem}}' +
    '@media(max-height:700px){.intro-card{transform:translateY(-.5rem)}.intro-mark{width:4.5rem;height:4.5rem;margin-bottom:.75rem}.intro-title{font-size:clamp(2rem,7vw,3.5rem)}.intro-rule{margin:.65rem auto}.intro-copy{margin-bottom:.8rem}}' +
    '@media(prefers-reduced-motion:reduce){.janma-intro:before,.janma-intro:after,.intro-mark,.intro-eyebrow,.intro-title,.intro-rule,.intro-copy,.intro-enter{animation:none!important}.intro-enter{opacity:1;transform:none}}' +
    '@media print{.site-music,.janma-intro{display:none!important}}';
  document.head.appendChild(style);

  var player = document.createElement('div');
  player.className = 'site-music';
  player.innerHTML =
    '<strong>Lagu Janma</strong>' +
    '<div class="music-controls"><button class="music-toggle" type="button" aria-label="Putar lagu" title="Putar lagu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4.9a1 1 0 0 1 1.5-.86l11 6.35a1.85 1.85 0 0 1 0 3.2l-11 6.35a1 1 0 0 1-1.5-.86V4.9Z"/></svg></button><span class="music-status" role="status"></span></div>' +
    '<audio class="music-audio" preload="auto"><source src="assets/Barasuara_-_Terbuang_Dalam_Waktu.aac" type="audio/aac"></audio>';
  document.body.appendChild(player);

  var audio = player.querySelector('audio');
  var musicButton = player.querySelector('.music-toggle');
  var status = player.querySelector('.music-status');
  function setMusicIcon(isPlaying) {
    musicButton.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4.9a1 1 0 0 1 1.5-.86l11 6.35a1.85 1.85 0 0 1 0 3.2l-11 6.35a1 1 0 0 1-1.5-.86V4.9Z"/></svg>';
    musicButton.setAttribute('aria-label', isPlaying ? 'Jeda lagu' : 'Putar lagu');
    musicButton.setAttribute('title', isPlaying ? 'Jeda lagu' : 'Putar lagu');
  }
  audio.addEventListener('play', function () {
    setMusicIcon(true);
    status.textContent = 'Sedang diputar';
  });
  audio.addEventListener('pause', function () {
    setMusicIcon(false);
    status.textContent = 'Lagu dijeda';
  });
  audio.addEventListener('error', function () {
    status.textContent = 'File AAC tidak dapat diputar di browser ini.';
    musicButton.disabled = true;
  });
  musicButton.addEventListener('click', function () {
    if (audio.paused) {
      audio.play().catch(function () {
        status.textContent = 'Lagu tidak dapat diputar. Coba browser lain yang mendukung AAC.';
      });
    } else {
      audio.pause();
    }
  });

  if (sessionStorage.getItem('janma-intro-seen') === '1') return;

  var intro = document.createElement('div');
  intro.className = 'janma-intro';
  intro.innerHTML =
    '<section class="intro-card" aria-label="Sambutan Janma Coffee Project">' +
      '<div class="intro-mark"><img src="assets/logo.jpg" alt=""></div>' +
      '<p class="intro-eyebrow">Kopi • Musik • Kumpul</p>' +
      '<h1 class="intro-title">Janma<br>Coffee Project</h1>' +
      '<div class="intro-rule" aria-hidden="true"></div>' +
      '<p class="intro-copy">Tempat kopi diseduh pelan, obrolan dibiarkan panjang.</p>' +
      '<button class="intro-enter" type="button" disabled>Masuk &amp; putar lagu</button>' +
      '<p class="intro-hint">Tekan untuk masuk dan mulai mendengarkan.</p>' +
    '</section>';
  document.body.appendChild(intro);

  var enterButton = intro.querySelector('.intro-enter');
  window.setTimeout(function () {
    enterButton.disabled = false;
    enterButton.classList.add('is-ready');
  }, 2500);
  enterButton.addEventListener('click', function () {
    sessionStorage.setItem('janma-intro-seen', '1');
    if (!musicButton.disabled) {
      audio.play().catch(function () {
        status.textContent = 'Browser memblokir lagu. Gunakan tombol Putar di bagian lagu.';
      });
    }
    intro.classList.add('is-leaving');
    window.setTimeout(function () { intro.remove(); }, 900);
  });
});
