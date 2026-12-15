(() => {
  const video = document.getElementById("heroVideo");
  const hero = document.getElementById("hero");
  const loadState = document.getElementById("loadState");
  const loadPercent = document.getElementById("loadPercent");
  const frameProgress = document.getElementById("frameProgress");

  if (!video || !hero) return;

  let scrollTween = null;
  let initialized = false;

  // Keep the video paused: scroll position, not autoplay, controls its frames.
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

    // A longer scroll distance gives the mouse wheel more precise frame control.
    scrollTween = gsap.to(playhead, {
      time: video.duration,
      ease: "none",
      onUpdate: () => {
        // Seeking is intentionally driven by the scroll playhead.
        if (Math.abs(video.currentTime - playhead.time) > 0.012) {
          video.currentTime = playhead.time;
        }
        frameProgress.textContent = String(Math.min(8, Math.floor((playhead.time / video.duration) * 8) + 1)).padStart(2, "0");
      },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * 3.2),
        pin: true,
        scrub: 0.25,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: self => {
          const seconds = self.progress * video.duration;
          frameProgress.textContent = String(Math.min(8, Math.floor(seconds) + 1)).padStart(2, "0");
        }
      }
    });

    loadState.textContent = "SCROLL TO CONTROL THE REVEAL";
    window.addEventListener("resize", () => ScrollTrigger.refresh(), { passive: true });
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
    loadState.textContent = "VIDEO LOAD ERROR — CHECK assets/videos/duke-hero.mp4";
  });

  // Handles browsers where metadata/data is already cached before listeners run.
  if (video.readyState >= 3) {
    loadPercent.textContent = "100%";
    initScrollScrub();
  }
})();
