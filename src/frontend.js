import { readPlayerData, shortcodePlyrOptions, toBool } from './utils/playerOptions';

// YouTube's Required Minimum Functionality: a player may start by itself only when more than half of it is visible,
// and only one player on the page may do so.
let autoplayTaken = false;

const autoplayWhenVisible = (el, player) => {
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

// [ytplayer_video], [ytp] and [ytplayer id] players. Only players the plugin printed settings for are started.
const startPlayers = () => {
  window.ytplayerInstances = window.ytplayerInstances || [];

  document.querySelectorAll(".ytplayer-player[id]").forEach((el) => {
    const data = readPlayerData(el);
    const embed = data && el.querySelector(".plyr__video-embed");
    if (!embed || typeof window.Plyr !== "function") {
      return;
    }

    // Plyr also reads options from the element's own data-plyr-config, which typed markup could set.
    embed.removeAttribute("data-plyr-config");

    const wantsAutoplay = toBool(data.autoplay) && !autoplayTaken;
    if (wantsAutoplay) {
      autoplayTaken = true;
    }

    const player = new window.Plyr(embed, {
      ...shortcodePlyrOptions(data),
      youtube: {
        noCookie: true,
        rel: 0,
        showinfo: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        start: 0,
      },
    });

    window.ytplayerInstances.push(player);

    if (wantsAutoplay) {
      autoplayWhenVisible(el, player);
    }

    player.on("play", () => {
      window.ytplayerInstances.forEach((p) => {
        if (p !== player && p.playing) {
          try {
            p.pause();
          } catch (e) {
            // ignore
          }
        }
      });
    });
  });
};

document.addEventListener("DOMContentLoaded", startPlayers);
document.addEventListener("ytplayer:mount", startPlayers);
