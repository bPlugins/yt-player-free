
// A plain CSS colour: hex, rgb(a), hsl(a), a theme colour variable or a colour keyword. Anything else is ignored.
const safeColor = (value) => {
  const color = typeof value === "string" ? value.trim() : "";
  return /^(#[0-9a-f]{3,8}|(?:rgb|hsl)a?\(\s*[0-9.%,\s/-]+\)|var\(\s*--[a-z0-9_-]+\s*\)|[a-z]{3,20})$/i.test(color) ? color : "";
};

// The block id goes into CSS selectors: keep only safe characters.
const safeId = (value) => String(value || "").replace(/[^A-Za-z0-9_-]/g, "");

// A size such as 3px, 0.5em or 10%.
const safeSize = (value) => {
  const size = typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
  return /^\d{1,4}(\.\d{1,3})?(px|%|em|rem|vw)?$/.test(size) ? size : "";
};

const Styles = ({ attributes, preset }) => {
  const { ytWrapperStyle = {} } = attributes;
  const uniqueId = safeId(attributes.uniqueId);
  if (!/^[A-Za-z]/.test(uniqueId)) {
    return null;
  }
  const hasSelectedPreset = Boolean(attributes.presetID);
  const borderRadius = safeSize((hasSelectedPreset && preset?.preset?.plyrStyle?.borderRadius) || attributes?.plyrStyle?.borderRadius);
  const width = safeSize(ytWrapperStyle?.width);

  const ytWrapperSl = `#${uniqueId} .ytplayer-wrapper`;

  // The large play button keeps the plugin's default look (its styling is a Pro option).
  const overlayCss = `
        #${uniqueId} .plyr .plyr__control--overlaid {
          padding: 15px;
          border-radius: 50%;
          background: #00b2ff !important;
        }
        #${uniqueId} .plyr .plyr__control--overlaid svg {
          height: 25px;
          width: 25px;
        }
  `;

  const brandColor = safeColor(attributes?.brandColor || (typeof ytplayerData !== "undefined" && ytplayerData?.brandColor));

  const brandColorOverride = brandColor ? `
        #${uniqueId} .plyr,
        #${uniqueId}.ytPlayer .plyr,
        .wp-block-yt-player-video#${uniqueId} .plyr,
        #${uniqueId} {
          --plyr-color-main: ${brandColor} !important;
          --plyr-range-fill-background: ${brandColor} !important;
          --plyr-video-control-background-hover: ${brandColor} !important;
          --plyr-video-control-color-hover: #ffffff !important;
        }
        #${uniqueId} .plyr input[type="range"],
        #${uniqueId}.ytPlayer .plyr input[type="range"],
        .wp-block-yt-player-video#${uniqueId} .plyr input[type="range"],
        #${uniqueId} .plyr .plyr__progress input[type="range"],
        #${uniqueId} .plyr .plyr__volume input[type="range"] {
          color: ${brandColor} !important;
        }
        #${uniqueId} .plyr .plyr__control:not(.plyr__control--overlaid):hover,
        #${uniqueId}.ytPlayer .plyr .plyr__control:not(.plyr__control--overlaid):hover,
        .wp-block-yt-player-video#${uniqueId} .plyr .plyr__control:not(.plyr__control--overlaid):hover,
        #${uniqueId} .plyr .plyr__control:not(.plyr__control--overlaid)[aria-expanded="true"],
        #${uniqueId}.ytPlayer .plyr .plyr__control:not(.plyr__control--overlaid)[aria-expanded="true"],
        .wp-block-yt-player-video#${uniqueId} .plyr .plyr__control:not(.plyr__control--overlaid)[aria-expanded="true"] {
          background: ${brandColor} !important;
          color: #ffffff !important;
        }
  ` : "";

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
        ${ytWrapperSl} {
          ${width ? `width: ${width};` : ""}
        }
        ${borderRadius ? `#${uniqueId} .plyr { border-radius: ${borderRadius}; }` : ""}
        ${overlayCss}
        ${brandColorOverride}
	`,
      }}
    />
  );
};

export default Styles;

