import { createRoot } from "react-dom/client";

import Styles from './Components/Common/Styles';
import YouTube from './Components/Common/YouTube';
import "./style.scss";
import { readPlayerData } from '../../utils/playerOptions';

// Only blocks the plugin printed settings for are started (window.ytplayerPlayers, keyed by the block id).
const startPlayers = () => {
  document.querySelectorAll(".wp-block-yt-player-video[id]").forEach((el) => {
    const data = readPlayerData(el);
    if (!data) {
      return;
    }
    const attributes = { ...(data.attributes && typeof data.attributes === "object" ? data.attributes : {}), uniqueId: el.id };
    const preset = data.preset && typeof data.preset === "object" ? data.preset : {};

    createRoot(el).render(<>
      <Styles attributes={attributes} preset={preset} />
      <YouTube attributes={attributes} className="ytplayer-view" withId={false} canAutoplay={true} preset={preset} />
    </>);
  });
};

// A script optimizer can run this file after the page has loaded; then the event is already over.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPlayers);
} else {
  startPlayers();
}
document.addEventListener("ytplayer:mount", startPlayers);
