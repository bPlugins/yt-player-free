import {
  Button,
  ClipboardButton,
  Dashicon,
  PanelBody,
  PanelRow,
  TabPanel,
  TextControl,
} from "@wordpress/components";

import { InspectorControls } from "@wordpress/block-editor";
import { useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import Swal from "sweetalert2";

import BUnitControl from "../../../../../lib/wp-utils/components/BUnitControl/BUnitControl";

import { useWPAjaxMutation } from "../../../../../lib/wp-utils";

import RotatingLines from "../../Common/RotatingLines";
import "../../../../../../../bpl-tools/Components/style.scss";
import "../../../editor.scss";
import "./Settings.scss";
import { tabController } from "../../../../../../../bpl-tools/utils/functions";
import { generalStyleTabs } from "../../../utils/options";

import ProCard from "./ProCard";
import ProNotice from "../../../../components/ProNotice";
import { pricingPage } from "../../../utils/functions";

const Settings = ({ setAttributes, attributes }) => {
  const { source, presets = [], presetsLoaded = false } = attributes;


  const [copied, setCopied] = useState(false);

  const { saveData: deletePreset, isLoading: isDeleting } = useWPAjaxMutation(ytplayerData?.ajaxURL, {
    nonce: ytplayerData?.nonce,
    method: "deletePreset",
    action: "ytplayer_ajax",
    model: "Presets",
  });

  const postId = wp.data.select("core/editor")?.getCurrentPostId();
  const postType = wp.data.select("core/editor")?.getCurrentPostType();

  /*
    Delete preset
    @param {*} id
   */

  const handleDeletePreset = async (id) => {
    Swal.fire({
      title: __("Are you sure?", 'yt-player'),
      text: __("You won't be able to revert this!", 'yt-player'),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: __("Yes, delete it!", 'yt-player'),
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const deleted = await deletePreset({ id });
          if (typeof deleted !== "number") {
            // No answer, or the user may not delete presets.
            Swal.fire(__("Error", "yt-player"), __("The preset could not be deleted. Only administrators can delete presets.", "yt-player"), "error");
            return;
          }
          setAttributes({ presets: presets.filter((item) => item.id !== id) });

          // Success alert
          Swal.fire(__("Deleted!", 'yt-player'), __("Your preset has been deleted.", 'yt-player'), "success");
        } catch (error) {
          Swal.fire(__("Error", "yt-player"), __("The preset could not be deleted.", "yt-player"), "error");
        }
      }
    });
  };

  const setStyle = (key, value) => {
    setAttributes({ [key]: { ...attributes[key], ...value } });
  };
  const getStyle = (selector, property) => {
    return attributes[selector]?.[property];
  };

  return <>
    <InspectorControls>
      {postType === "ytplayer" && (
        <PanelBody>
          <PanelRow>
            <div className="ytplayer-front-shortcode" style={{ display: 'flex', width: '100%' }}>
              <ClipboardButton
                title={copied ? __("Copied", 'yt-player') : ""}
                variant="primary"
                className="is-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                text={`[ytplayer id=${postId}]`}
                onCopy={() => setCopied(true)}
                onFinishCopy={() => setCopied(false)}
              >
                {/* <input value={`[ytplayer id=${postId}]`} /> */}
                {copied ? __("Copied!", 'yt-player') : __("Copy Shortcode", 'yt-player')}
              </ClipboardButton>
            </div>
          </PanelRow>
        </PanelBody>
      )}

      <TabPanel className="bPlTabPanel" activeClass="ytplayer-active-tab" tabs={generalStyleTabs} onSelect={tabController}>
        {(tab) => {
          return (
            <>
              {tab.name == "settings" && (
                <>
                  <PanelBody
                    title={__("Video Settings", "yt-player")}
                    initialOpen={true}
                  >
                    <TextControl
                      label={__("Video source", "yt-player")}
                      value={source}
                      onChange={(source) => setAttributes({ source })}
                      placeholder={__("YouTube video link", 'yt-player')}
                    />

                    <ProNotice>
                        {__(
                          "Brand Logo Overlay and Custom Thumbnail Banner are available in the Pro version.",
                          "yt-player"
                        )}
                      </ProNotice>
                  </PanelBody>

                  <PanelBody title={__("Presets", "yt-player")}>
                    <div
                      className={`ytplayer-presets ${isDeleting ? "ytplayer-preset-deleting" : ""
                        }`}
                    >
                      {presets?.length ? (
                        presets?.map((item) => (
                          <>
                            <div className={`ytplayer-preset-item`}>
                              <div
                                className="ytplayer-preset-box"
                                onClick={() => {
                                  setAttributes({
                                    presetID: item?.id + "",
                                  });
                                }}
                              >
                                <span>{item.name?.[0]?.toUpperCase()}</span>
                              </div>
                              <div className="ytplayer-preset-item-actions">
                                <Dashicon
                                  icon="edit"
                                  title={__("Edit", "yt-player")}
                                  onClick={() => {
                                    setAttributes({
                                      editingPresetID: item.id,
                                      presetOpened: true,
                                    });
                                  }}
                                />
                                {presets?.length > 1 && (
                                  <Dashicon
                                    style={{ backgroundColor: "red" }}
                                    icon="trash"
                                    title={__("Delete", "yt-player")}
                                    onClick={() =>
                                      handleDeletePreset(item.id)
                                    }
                                  />
                                )}
                              </div>
                              <p>
                                {item?.name ||
                                  __("Unknown Name", "yt-player")}
                              </p>
                            </div>
                          </>
                        ))
                      ) : (
                        <div className="ytplayer-presets-empty">
                          {presetsLoaded ? (
                            <ProNotice status="info">
                              {__("No presets available. Managing presets requires administrator access.", "yt-player")}
                            </ProNotice>
                          ) : (
                            <RotatingLines
                              visible={true}
                              height="96"
                              width="96"
                              strokeColor="#00b2ff"
                              strokeWidth="5"
                              animationDuration="0.75"
                              ariaLabel="rotating-lines-loading"
                              wrapperStyle={{}}
                              wrapperClass=""
                            />
                          )}
                        </div>
                      )}
                    </div>
                    <Button
                      onClick={() =>
                        setAttributes({
                          editingPresetID: null,
                          presetOpened: true,
                        })
                      }
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "stretch",
                      }}
                      variant="primary"
                    >
                      <p style={{ fontWeight: "bold", fontSize: "14px" }}>
                        {__("Create New Preset", 'yt-player')}
                      </p>
                    </Button>
                  </PanelBody>

                </>
              )}

              {tab.name == "style" && (
                <>
                  <PanelBody
                    title={__("Player Styles", "yt-player")}
                    initialOpen={true}
                  >
                    <BUnitControl
                      onChange={(width) =>
                        setStyle("ytWrapperStyle", { width })
                      }
                      value={getStyle("ytWrapperStyle", "width")}
                      label={__("Width", "yt-player")}
                      labelPosition="side"
                      em="30"
                    />
                  </PanelBody>

                  
                </>
              )}
            </>
          );
        }}
      </TabPanel>

      <ProCard planLink={pricingPage()} />
    </InspectorControls>

  </>
};

export default Settings;
