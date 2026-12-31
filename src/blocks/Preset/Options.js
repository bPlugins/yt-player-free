import { Panel, PanelBody, ToggleControl, __experimentalUnitControl as UnitControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import "../../../../bpl-tools/Components/style.scss";
import BControls from "./BControls";
import ProNotice from "../components/ProNotice";
import { toBool } from "../../utils/playerOptions";

const Options = ({ preset, setPreset }) => {
  const { plyrStyle = {}, options = {} } = preset?.preset || {};

  return (
    <>
      <Panel>
        <BControls preset={preset} setPreset={setPreset} />
        <PanelBody title={__("Settings", 'yt-player')} initialOpen={false} className="bPlPanelBody">
          <ToggleControl
            label={__("Autoplay", "yt-player")}
            help={__("Starts the video once more than half of the player is visible. Only one video per page starts by itself, and browsers may block one with sound until the visitor clicks on the page.", "yt-player")}
            checked={toBool(options.autoplay)}
            onChange={(autoplay) => setPreset({ options: { ...options, autoplay } })}
          />
          <ProNotice>
              {__(
                "Repeat, Muted and Custom Seek Time settings are available in the Pro version.",
                "yt-player"
              )}
            </ProNotice>
        </PanelBody>

        <PanelBody title={__("Style", 'yt-player')} initialOpen={false}>
          <UnitControl
            step="1"
            value={plyrStyle?.borderRadius}
            onChange={(borderRadius) => setPreset({ plyrStyle: { ...plyrStyle, borderRadius } })}
            label={__("Round Corners", 'yt-player')}
            labelPosition="side"
          />
        </PanelBody>

        <PanelBody title={__("Large Play Button Style", 'yt-player')}>
          <ProNotice>
              {__(
                "Custom play button corner radius, padding, icon size, and background color are available in the Pro version.",
                "yt-player"
              )}
            </ProNotice>
        </PanelBody>
      </Panel>
    </>
  );
};

export default Options;
