import { useEffect, useRef, useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import { blockPlyrOptions } from "../../utils/playerOptions";
// eslint-disable-next-line no-unused-vars
let i = 1;
const Preview = ({ uniqueId: rawId, preset }) => {
  // Not the id of the block itself, which is on the page at the same time.
  const uniqueId = `ytplayer-preset-preview-${String(rawId || "").replace(/[^A-Za-z0-9_-]/g, "")}`;
  const [player, setPlayer] = useState(null);
  // The same look as the player on the page: the round corners of the preset, and the default large play button.
  const radius = String(preset?.preset?.plyrStyle?.borderRadius || "").trim();
  const safeRadius = /^\d{1,4}(\.\d{1,3})?(px|%|em|rem|vw|vh)?$/.test(radius) ? radius : "";
  const CSS = `${safeRadius ? `#${uniqueId} .plyr { border-radius: ${safeRadius}; }` : ""}
    #${uniqueId} .plyr .plyr__control--overlaid { padding: 15px; border-radius: 50%; background: #00b2ff !important; }
    #${uniqueId} .plyr .plyr__control--overlaid svg { height: 25px; width: 25px; }`;

  const domRef = useRef(null);

  useEffect(() => {
    if (domRef.current) {
      const targetDoc = domRef.current.ownerDocument || document;
      const plyrIcons = window.ytplayerData?.plyrIcons || window.Plyr?.defaults?.iconUrl;
      if (plyrIcons && !targetDoc.querySelector("#plyr-sprite-container")) {
        fetch(plyrIcons)
          .then((res) => res.text())
          .then((svgText) => {
            if (!targetDoc.querySelector("#plyr-sprite-container")) {
              const div = targetDoc.createElement("div");
              div.id = "plyr-sprite-container";
              div.style.display = "none";
              div.innerHTML = svgText;
              targetDoc.body.appendChild(div);
            }
          })
          .catch(() => {});
      }
    }

    if (player) {
      player.destroy();
    }

    const options = blockPlyrOptions(preset?.preset?.options);

    const newPlayer = new Plyr(
      domRef.current?.querySelector("video"),
      options,
    );
    newPlayer.volume = 0.5;
    setPlayer(newPlayer);
  }, [preset?.preset?.options?.controls]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }}></style>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
        }}
      >
        <div
          id={uniqueId}
          ref={domRef}
          className="ytplayer-preview ytplayer-wrapper ytPlayer"
        >
          <video></video>
        </div>

        <div
          style={{
            padding: "10px",
            background: "#f0f6fc",
            border: "1px solid #c9d1d9",
            borderRadius: "6px",
            marginTop: "15px",
            color: "#586069",
            fontSize: "14px",
            textAlign: "center",
            display: "block",
          }}
        >
          <strong>{__("Note:", 'yt-player')}</strong>{" "}
          {__("This is a preview of the controls. No video plays here.", 'yt-player')}
        </div>
      </div>
    </>
  );
};

export default Preview;
