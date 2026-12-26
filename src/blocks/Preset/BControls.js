const { __ } = wp.i18n;
const { PanelBody, PanelRow, FormToggle } = wp.components;
import "../../../../bpl-tools/Components/style.scss";
import ProNotice from "../components/ProNotice";

const BControls = ({ setPreset, preset }) => {
  const { controls = [] } = preset?.preset?.options || [];

  const proControlsList = [
    { label: __("Large Play Button", 'yt-player'), key: "play-large" },
    { label: __("Play", 'yt-player'), key: "play" },
    { label: __("Progress", 'yt-player'), key: "progress" },
    { label: __("Current Time", 'yt-player'), key: "current-time" },
    { label: __("Duration", 'yt-player'), key: "duration" },
    { label: __("Mute", 'yt-player'), key: "mute" },
    { label: __("Volume", 'yt-player'), key: "volume" },
    { label: __("Fullscreen", 'yt-player'), key: "fullscreen" },
  ];

  const controlsList = proControlsList;

  const controlsSchema = proControlsList.map((item) => item.key);

  const handleControl = (control) => {
    let newControls = [...controls];
    if (controls.includes(control)) {
      newControls.splice(newControls.indexOf(control), 1);
    } else {
      newControls = [...controls, control];
    }
    const tempControls = [...controlsSchema];
    controlsSchema.forEach((item) => {
      if (!newControls.includes(item)) {
        const index = tempControls.indexOf(item);
        if (index > -1) {
          tempControls.splice(index, 1);
        }
      }
    });

    setPreset({
      options: { ...preset?.preset?.options, controls: tempControls },
    });
  };

  return (
    <PanelBody title={__("Controls", "yt-player")} initialOpen={false}>
      {controlsList.map((item) => {
        const { label, key } = item;
        return (
          <PanelRow key={key}>
            <label htmlFor={key} className="ytplayer-control-label">
              {label}
            </label>
            <FormToggle
              id={key}
              checked={controls.includes(key) || false}
              onChange={() => handleControl(key)}
            />
          </PanelRow>
        );
      })}
      <ProNotice>
          {__(
            "Restart, Rewind, and Fast Forward controls are available in the Pro version.",
            "yt-player"
          )}
        </ProNotice>
    </PanelBody>
  );
};

export default BControls;
