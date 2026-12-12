import { __experimentalBoxControl as BoxControl, __experimentalNumberControl as NumberControl, Panel, PanelBody, ToggleControl, __experimentalUnitControl as UnitControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import BColor from "../../../../wp-utils/v1/components/BColor/BColor";
import "../../../../bpl-tools/Components/style.scss";
import Notice from "../../../../bpl-tools/Components/Notice";
import BControls from "./BControls";

const Options = ({ preset, setPreset }) => {
  const { options, plyrStyle = {}, thumbInPause, hideYoutubeUI, hideControlsWhenPause } = preset?.preset || {};
  const { autoplay, muted, resetOnEnd, seekTime, autoHideControl } = options || {};

  const setOptions = (option) => {
    const newOptions = { ...options, ...option };
    setPreset({ options: newOptions });
  };

  return (
    <>
      <Panel>
        <BControls preset={preset} setPreset={setPreset} />
        <PanelBody title={__("Settings", 'yt-player')} initialOpen={false} className="bPlPanelBody">
          <Notice status="premium" isIcon={true}>
              {__(
                "Pro settings options like Repeat, Autoplay, Muted, Custom Seek Time, and Hide YouTube UI are available in the Pro version.",
                "yt-player"
              )}
            </Notice>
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
          <Notice status="premium" isIcon={true}>
              {__(
                "Custom play button corner radius, padding, icon size, and background color are available in the Pro version.",
                "yt-player"
              )}
            </Notice>
        </PanelBody>
      </Panel>
    </>
  );
};

export default Options;
