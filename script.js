(() => {
  document.documentElement.classList.add("js-enabled");

  const skyBackdrop = document.getElementById("sky-backdrop");
  const skyMotionBtn = document.getElementById("sky-motion-btn");
  const skyMotionLabel = document.getElementById("sky-motion-label");
  const skyIconPause = document.getElementById("sky-icon-pause");
  const skyIconPlay = document.getElementById("sky-icon-play");
  const deskStage = document.getElementById("desk-stage");
  const botanicalFrame = document.getElementById("botanical-frame");
  const envelopeView = document.getElementById("envelope-view");
  const envelopeBtn = document.getElementById("envelope-btn");
  const envelopeCard = document.getElementById("envelope-card");
  const letterView = document.getElementById("letter-view");
  const letterGreeting = document.getElementById("letter-greeting");
  const closeBtn = document.getElementById("close-letter-btn");
  const statusEl = document.getElementById("letter-status");
  const polaroidImg = document.getElementById("polaroid-img");
  const polaroidPlaceholder = document.getElementById("polaroid-placeholder");
  const retryPhotoBtn = document.getElementById("retry-photo-btn");

  if (!envelopeView || !envelopeBtn || !envelopeCard || !letterView || !closeBtn) {
    return;
  }

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let isOpen = false;
  let isAnimating = false;

  // Start closed when JS runs; without JS the letter remains readable.
  letterView.classList.add("is-hidden");

  const announce = (message) => {
    if (!statusEl) return;
    statusEl.textContent = "";
    window.requestAnimationFrame(() => {
      statusEl.textContent = message;
    });
  };

  // Pause/resume control for gentle drifting clouds (R-39).
  const setupSkyMotionControl = () => {
    if (!skyBackdrop || !skyMotionBtn || !skyMotionLabel) return;

    skyMotionBtn.addEventListener("click", () => {
      const willPause = !skyBackdrop.classList.contains("is-sky-paused");
      skyBackdrop.classList.toggle("is-sky-paused", willPause);
      skyMotionBtn.setAttribute("aria-pressed", String(willPause));
      skyMotionLabel.textContent = willPause ? "Gerakkan awan" : "Jeda awan";
      if (skyIconPause) skyIconPause.hidden = willPause;
      if (skyIconPlay) skyIconPlay.hidden = !willPause;
      announce(willPause ? "Gerakan awan dijeda." : "Gerakan awan dilanjutkan.");
    });
  };

  // Show a neat fallback card if assets/foto.jpg is missing or fails to load.
  const setupPolaroidFallback = () => {
    if (!polaroidImg || !polaroidPlaceholder) return;

    const showFallback = () => {
      polaroidImg.hidden = true;
      polaroidPlaceholder.hidden = false;
    };

    const showPhoto = () => {
      polaroidImg.hidden = false;
      polaroidPlaceholder.hidden = true;
    };

    polaroidImg.addEventListener("error", showFallback);
    polaroidImg.addEventListener("load", showPhoto);

    if (polaroidImg.complete && polaroidImg.naturalWidth === 0) {
      showFallback();
    }

    if (retryPhotoBtn) {
      retryPhotoBtn.addEventListener("click", () => {
        showPhoto();
        polaroidImg.src = `assets/foto.jpg?v=${Date.now()}`;
      });
    }
  };

  const openLetter = () => {
    if (isOpen || isAnimating) return;
    isAnimating = true;
    envelopeCard.classList.add("is-opening");
    envelopeBtn.setAttribute("aria-expanded", "true");

    const delay = prefersReducedMotion() ? 0 : 540;
    window.setTimeout(() => {
      envelopeView.classList.add("is-hidden");
      letterView.classList.remove("is-hidden");
      envelopeCard.classList.remove("is-opening");
      if (deskStage) deskStage.classList.add("is-letter-open");
      if (botanicalFrame) botanicalFrame.classList.add("is-blooming");
      isOpen = true;
      isAnimating = false;
      announce("Amplop terbuka. Surat ulang tahun ditampilkan.");
      if (letterGreeting) letterGreeting.focus();
    }, delay);
  };

  const closeLetter = () => {
    if (!isOpen || isAnimating) return;
    letterView.classList.add("is-hidden");
    envelopeView.classList.remove("is-hidden");
    envelopeBtn.setAttribute("aria-expanded", "false");
    if (deskStage) deskStage.classList.remove("is-letter-open");
    if (botanicalFrame) botanicalFrame.classList.remove("is-blooming");
    isOpen = false;
    announce("Surat dilipat kembali ke dalam amplop.");
    envelopeBtn.focus();
  };

  setupSkyMotionControl();
  setupPolaroidFallback();
  envelopeBtn.addEventListener("click", openLetter);
  closeBtn.addEventListener("click", closeLetter);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      closeLetter();
    }
  });
})();
