import { autoplayWhenVisible, claimAutoplay } from './utils/autoplay';
import { readPlayerData, shortcodePlyrOptions, toBool } from './utils/playerOptions';

// [ytplayer_video], [ytp] and [ytplayer id] players. Only players the plugin printed settings for are started.
const startPlayers = () => {
  window.ytplayerInstances = Array.isArray(window.ytplayerInstances) ? window.ytplayerInstances : [];

  document.querySelectorAll(".ytplayer-player[id]").forEach((el) => {
    const data = readPlayerData(el);
    const embed = data && el.querySelector(".plyr__video-embed");
    if (!embed || typeof window.Plyr !== "function") {
      return;
    }

    // Plyr also reads options from the element's own data-plyr-config, which typed markup could set.
    embed.removeAttribute("data-plyr-config");

    const wantsAutoplay = toBool(data.autoplay) && claimAutoplay();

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

// A script optimizer can run this file after the page has loaded; then the event is already over.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPlayers);
} else {
  startPlayers();
}
document.addEventListener("ytplayer:mount", startPlayers);
