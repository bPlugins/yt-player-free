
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
  return /^\d{1,4}(\.\d{1,3})?(px|%|em|rem|vw|vh)?$/.test(size) ? size : "";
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

  // The id is typed by the author of the post, so the rules also ask for the class of this plugin's own player box.
  // With the id alone, an id like "main" would change every player inside that part of the page.
  const scope = `#${uniqueId}:where(.wp-block-yt-player-video,.ytPlayer)`;
  const ytWrapperSl = `${scope} .ytplayer-wrapper`;

  // The large play button keeps the plugin's default look.
  const overlayCss = `
        ${scope} .plyr .plyr__control--overlaid {
          padding: 15px;
          border-radius: 50%;
          background: #00b2ff !important;
        }
        ${scope} .plyr .plyr__control--overlaid svg {
          height: 25px;
          width: 25px;
        }
  `;

  const brandColor = safeColor(attributes?.brandColor || (typeof ytplayerData !== "undefined" && ytplayerData?.brandColor));

  const brandColorOverride = brandColor ? `
        ${scope} .plyr,
        ${scope}.ytPlayer .plyr,
        .wp-block-yt-player-video${scope} .plyr,
        ${scope} {
          --plyr-color-main: ${brandColor} !important;
          --plyr-range-fill-background: ${brandColor} !important;
          --plyr-video-control-background-hover: ${brandColor} !important;
          --plyr-video-control-color-hover: #ffffff !important;
        }
        ${scope} .plyr input[type="range"],
        ${scope}.ytPlayer .plyr input[type="range"],
        .wp-block-yt-player-video${scope} .plyr input[type="range"],
        ${scope} .plyr .plyr__progress input[type="range"],
        ${scope} .plyr .plyr__volume input[type="range"] {
          color: ${brandColor} !important;
        }
        ${scope} .plyr .plyr__control:not(.plyr__control--overlaid):hover,
        ${scope}.ytPlayer .plyr .plyr__control:not(.plyr__control--overlaid):hover,
        .wp-block-yt-player-video${scope} .plyr .plyr__control:not(.plyr__control--overlaid):hover,
        ${scope} .plyr .plyr__control:not(.plyr__control--overlaid)[aria-expanded="true"],
        ${scope}.ytPlayer .plyr .plyr__control:not(.plyr__control--overlaid)[aria-expanded="true"],
        .wp-block-yt-player-video${scope} .plyr .plyr__control:not(.plyr__control--overlaid)[aria-expanded="true"] {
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
        ${borderRadius ? `${scope} .plyr { border-radius: ${borderRadius}; }` : ""}
        ${overlayCss}
        ${brandColorOverride}
	`,
      }}
    />
  );
};

export default Styles;

