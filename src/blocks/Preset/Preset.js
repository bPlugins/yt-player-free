import { Button, Modal, TextControl } from "@wordpress/components";
import { useState, useMemo } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import { produce } from "immer";
import Swal from "sweetalert2";

import Options from "./Options";
import Preview from "./Preview";

import "./style.scss";
import { useEffect } from "@wordpress/element";
import { dispatch } from "@wordpress/data";
import presetSchema from "./presetSchema.json";
import { useWPAjaxMutation, useWPAjaxQuery } from "../../lib/wp-utils";


const Preset = ({ attributes, setAttributes }) => {
  const { uniqueId, presetOpened, editingPresetID, presets: myPresets } = attributes;
  // eslint-disable-next-line no-unused-vars

  const { saveData, isLoading: isSaving } = useWPAjaxMutation(ytplayerData?.ajaxURL, { nonce: ytplayerData?.nonce, method: "createOrUpdate", action: "ytplayer_ajax", model: "Presets" });

  const { data: presets, isLoading } = useWPAjaxQuery(ytplayerData?.ajaxURL, { nonce: ytplayerData?.nonce, method: "fetchPresets", action: "ytplayer_ajax", model: "Presets" });

  const [notice, setNotice] = useState({});
  const [preset, setPreset] = useState({});


  const schema = useMemo(() => {
    const schema = {};
    Object.keys(presetSchema).map((key) => {
      schema[key] = presetSchema[key]?.default;
    });
    return schema;
  }, []);

  useEffect(() => {
    if (!isLoading) {
      // The preset list is kept on the block only while editing (it is not saved with the post), so
      // loading it is marked as not persistent and opening a post does not mark it as changed.
      const { __unstableMarkNextChangeAsNotPersistent: markNotPersistent } = dispatch("core/block-editor");
      const next = { presetsLoaded: true };
      if (presets && Array.isArray(presets) && presets.length > 0 && JSON.stringify(myPresets) !== JSON.stringify(presets)) {
        next.presets = presets;
      }
      if (typeof markNotPersistent === "function") {
        markNotPersistent();
      }
      // Mark the fetch as settled so the Presets panel can stop showing its
      // loading spinner even when the request came back empty or forbidden.
      setAttributes(next);
    }
  }, [isLoading, presets]);

  useEffect(() => {
    const presetData = myPresets?.find((item) => item.id == editingPresetID) || { preset: schema };
    setPreset(presetData);
  }, [editingPresetID, presetOpened]);

  const updatePreset = (option) => {
    const key = Object.keys(option)?.[0];
    if (key) {
      const newPreset = produce(preset, (draft) => {
        draft.preset[key] = option[key];
      });
      setPreset(newPreset);
    }
  };

  const handleCreatePreset = async () => {
    setNotice({});

    if (!preset.name) {
      return setNotice({ type: "error", message: __("Name field is required", 'yt-player') });
    }

    try {
      const response = await saveData(preset);
      if (response?.errors) {
        setNotice({ type: "error", message: Object.values(response.errors)[0]?.[0] || __("The preset could not be saved.", 'yt-player') });
      } else if (preset.id ? typeof response === "number" : response) {
        // An update answers with the number of changed rows, which is 0 when nothing was different.
        let updatedPresets;
        const savedPresets = Array.isArray(myPresets) ? myPresets : [];
        if (savedPresets.find((item) => item?.id === preset.id)) {
          updatedPresets = produce(savedPresets, (draft) => {
            const index = draft.findIndex((item) => item.id === preset.id);
            draft.splice(index, 1, preset);
          });
        } else {
          updatedPresets = [...savedPresets, { ...preset, id: response }];
        }

        // Update attributes and trigger re-render
        setAttributes({
          presets: updatedPresets,
          editingPresetID: preset.id || response,
          presetUpdateKey: Date.now(), // Unique key to force re-render
        });

        setAttributes({ presetOpened: false });

        setTimeout(() => {
          Swal.fire({
            title: __("Success!", 'yt-player'),
            text: __("Preset has been updated successfully.", 'yt-player'),
            icon: "success",
            confirmButtonColor: "#3085d6",
            confirmButtonText: __("OK", 'yt-player'),
          });
        }, 300);
      } else {
        // No answer, or the user may not save presets.
        setNotice({ type: "error", message: __("The preset could not be saved. Only administrators can save presets. If you are an administrator, save your post, reload this page and try again.", 'yt-player') });
      }
    } catch (error) {
      setNotice({ type: "error", message: __("The preset could not be saved.", 'yt-player') });
    }
  };

  return (
    <>
      {presetOpened && (
        <Modal title={__("Preset", 'yt-player')} onRequestClose={() => setAttributes({ presetOpened: false })} className="ytplayer-preset-modal" shouldCloseOnClickOutside={false}>
          <TextControl value={preset.name || ""} placeholder={__("Type Preset Name", 'yt-player')} onChange={(name) => setPreset({ ...preset, name })} />
          <div className="ytplayerPreset">
            <div className="ytplayer-preset-options">
              <Options setPreset={updatePreset} preset={preset} />
            </div>
            <div className="ytplayer-preset-preview">
              <Preview isPreset={true} uniqueId={uniqueId} preset={preset} />
            </div>
          </div>

          <div className="ytplayer-preset-actions-wrapper">
            <div className="ytplayer-preset-actions">
              <div></div>
              <div>
                {notice?.message && <span className={`ytplayer-preset-notice ytplayer-preset-notice-${notice.type}`}>{notice.message}</span>}
                {isSaving && <div className="ytplayer-loader"></div>}
                <Button disabled={isSaving} variant="primary" onClick={handleCreatePreset}>
                  {preset?.id ? __("Update", 'yt-player') : __("Create", 'yt-player')}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default Preset;
