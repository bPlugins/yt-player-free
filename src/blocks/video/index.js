import { registerBlockType } from "@wordpress/blocks";
import metadata from "./block.json";
import Edit from "./Components/Backend/Edit";

registerBlockType(metadata, {
  // A new player starts without a video, so nothing loads from YouTube until a link is entered.
  // Players saved by earlier versions without a "source" keep the demo video default in block.json.
  variations: [
    {
      name: "yt-player-video",
      title: metadata.title,
      isDefault: true,
      scope: ["inserter"],
      attributes: { source: "" },
    },
  ],
  edit: Edit,
});
// Trigger build

