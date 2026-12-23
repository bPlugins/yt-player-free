/* eslint-disable no-console */
document.addEventListener("DOMContentLoaded", () => {
  window.ytplayerInstances = window.ytplayerInstances || [];

  // ".ytp-player" is the class of versions before 2.1.10: a page cache can still serve that markup.
  document.querySelectorAll(".ytplayer-player, .ytp-player").forEach((el) => {
    let extraOptions = {};
    try {
      const dataOptions = el.getAttribute("data-options");
      if (dataOptions) {
        extraOptions = JSON.parse(dataOptions);
      }
    } catch (e) {
      console.error("Failed to parse Plyr data-options", e);
    }


    const player = new Plyr(el.querySelector(".plyr__video-embed"), {
      ...extraOptions,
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
});
