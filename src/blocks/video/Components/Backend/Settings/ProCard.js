import { __ } from "@wordpress/i18n";

import Button from "../../../../../../../bpl-tools/Components/Button/Button";
import "../../../../../../../bpl-tools/ProControls/AdvertiseCard/style.scss";

// The Pro card at the bottom of the block settings. It names only what YT Player Pro adds.
const ProCard = ({ planLink }) => (
  <div className="bPlAdvertiseCard ytplayer-get-pro">
    <h4>{__("YT Player Pro", "yt-player")}</h4>
    <p>{__("Pro adds a brand logo overlay, a custom thumbnail banner and more player controls.", "yt-player")}</p>

    <Button variant="primary" href={planLink} target="_blank" rel="noopener noreferrer">
      {__("See Pro plans", "yt-player")}
    </Button>
  </div>
);

export default ProCard;
