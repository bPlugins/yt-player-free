import { Panel, PanelBody, __experimentalUnitControl as UnitControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import "../../../../bpl-tools/Components/style.scss";
import BControls from "./BControls";
import ProNotice from "../components/ProNotice";

const Options = ({ preset, setPreset }) => {
  const { plyrStyle = {} } = preset?.preset || {};

  return (
    <>
      <Panel>
        <BControls preset={preset} setPreset={setPreset} />
        <PanelBody title={__("Settings", 'yt-player')} initialOpen={false} className="bPlPanelBody">
          <ProNotice>
              {__(
                "Pro settings options like Repeat, Autoplay, Muted and Custom Seek Time are available in the Pro version.",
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
