/**
 * Autoplay by YouTube's Required Minimum Functionality: a player starts by itself only when more than half of it is
 * visible, and only one player on the page does so. The shortcode players and the blocks are separate scripts, so
 * the "one per page" flag is kept on window.
 */
export const claimAutoplay = () => {
  if (window.ytplayerAutoplayTaken) {
    return false;
  }
  window.ytplayerAutoplayTaken = true;
  return true;
};

export const autoplayWhenVisible = (el, player) => {
  if (typeof window.IntersectionObserver !== "function") {
    return;
  }
  let ready = false;
  let visible = false;
  let done = false;
  let observer = null;
  const tryPlay = () => {
    if (done || !ready || !visible) {
      return;
    }
    done = true;
    observer.disconnect();
    const started = player.play();
    if (started && typeof started.catch === "function") {
      started.catch(() => {});
    }
  };
  observer = new window.IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.intersectionRatio > 0.5);
      tryPlay();
    },
    { threshold: [0.51] }
  );
  observer.observe(el);
  player.on("ready", () => {
    ready = true;
    tryPlay();
  });
};
