(() => {
  const video = document.getElementById("heroVideo");
  const hero = document.getElementById("hero");
  const loadState = document.getElementById("loadState");
  const loadPercent = document.getElementById("loadPercent");
  const frameProgress = document.getElementById("frameProgress");

  if (!video || !hero) return;

  let initialized = false;

  video.pause();

  function initScrollScrub() {
    if (initialized || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (!window.gsap || !window.ScrollTrigger) {
      loadState.textContent = "ANIMATION LIBRARY FAILED TO LOAD";
      return;
    }

    initialized = true;
    gsap.registerPlugin(ScrollTrigger);

    const playhead = { time: 0 };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.to(playhead, {
      time: video.duration,
      ease: "none",
      onUpdate: () => {
        if (Math.abs(video.currentTime - playhead.time) > 0.012) {
          video.currentTime = playhead.time;
        }
        const frame = Math.min(8, Math.floor((playhead.time / video.duration) * 8) + 1);
        frameProgress.textContent = String(frame).padStart(2, "0");
      },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * 3.2),
        pin: true,
        scrub: reduceMotion ? false : 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    loadState.textContent = reduceMotion
      ? "REDUCED MOTION MODE"
      : "SCROLL TO CONTROL THE REVEAL";

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) video.pause();
    });

    ScrollTrigger.refresh();
  }

  video.addEventListener("loadedmetadata", () => {
    loadPercent.textContent = "35%";
    video.currentTime = 0;
  }, { once: true });

  video.addEventListener("loadeddata", () => {
    loadPercent.textContent = "75%";
  }, { once: true });

  video.addEventListener("canplay", () => {
    loadPercent.textContent = "100%";
    initScrollScrub();
  }, { once: true });

  video.addEventListener("error", () => {
    loadState.textContent = "VIDEO LOAD ERROR - CHECK assets/videos/duke-hero.mp4";
  });

  // Handles browsers where metadata/data is already cached before listeners run.
  if (video.readyState >= 3) {
    loadPercent.textContent = "100%";
    initScrollScrub();
  }
})();
