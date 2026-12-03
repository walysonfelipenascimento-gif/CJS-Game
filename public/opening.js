(() => {
  const intro = document.getElementById("intro");
  const anthem = document.getElementById("anthem");
  const ambience = document.getElementById("ambience");
  const soundButton = document.getElementById("soundButton");
  const soundLabel = document.getElementById("soundLabel");
  const startButton = document.getElementById("startButton");
  const loadingLabel = document.getElementById("loadingLabel");
  let soundEnabled = true;
  let entered = false;

  const safePlay = (audio, volume) => {
    if (!audio || !soundEnabled || !audio.getAttribute("src")) return;
    audio.volume = volume;
    const promise = audio.play();
    if (promise && typeof promise.catch === "function") promise.catch(() => {});
  };

  // Browsers only allow audio after a user gesture. The first tap anywhere
  // unlocks playback; the visible sound toggle also works.
  const unlockAudio = () => {
    if (!soundEnabled) return;
    safePlay(ambience, 0.24);
    safePlay(anthem, 0.68);
    window.removeEventListener("pointerdown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });

  window.setTimeout(() => {
    intro.classList.add("revealed");
    loadingLabel.textContent = "EXPERIÊNCIA PRONTA";
  }, 3300);

  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.classList.toggle("sound-muted", !soundEnabled);
    soundLabel.textContent = soundEnabled ? "ÁUDIO ATIVADO" : "ÁUDIO DESATIVADO";
    if (!soundEnabled) {
      [anthem, ambience].forEach(audio => { audio.pause(); audio.currentTime = 0; });
    } else {
      safePlay(ambience, 0.24);
      safePlay(anthem, 0.68);
    }
  });

  startButton.addEventListener("click", () => {
    if (entered) return;
    entered = true;
    intro.classList.add("entering");
    [anthem, ambience].forEach(audio => {
      if (!audio.paused) {
        const startVolume = audio.volume;
        const began = performance.now();
        const fade = now => {
          const progress = Math.min(1, (now - began) / 1100);
          audio.volume = Math.max(0, startVolume * (1 - progress));
          if (progress < 1) requestAnimationFrame(fade);
          else audio.pause();
        };
        requestAnimationFrame(fade);
      }
    });
    window.setTimeout(() => {
      // Placeholder destination: connect this to the first playable scene
      // when the actual game world is implemented.
      intro.innerHTML = '<section class="launch-screen"><p>EXÉRCITO BRASILEIRO</p><h2>Bem-vindo à experiência</h2><span>O ambiente de jogo será conectado nesta próxima etapa.</span></section>';
      intro.classList.remove("entering");
    }, 1250);
  });
})();