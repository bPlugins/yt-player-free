import { readPlayerData, shortcodePlyrOptions } from './utils/playerOptions';

// [ytplayer_video], [ytp] and [ytplayer id] players. Only players the plugin printed settings for are started.
const startPlayers = () => {
  window.ytplayerInstances = window.ytplayerInstances || [];

  document.querySelectorAll(".ytplayer-player[id]").forEach((el) => {
    const data = readPlayerData(el);
    const embed = data && el.querySelector(".plyr__video-embed");
    if (!embed || typeof window.Plyr !== "function") {
      return;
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
