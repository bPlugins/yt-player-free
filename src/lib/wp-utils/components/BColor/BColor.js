import { useState, Fragment } from "react";

import { Dropdown, ColorPicker, Button, PanelRow } from "@wordpress/components";

import "./style.scss";

/**
 *
 * @props value: (String) --required
 * @props defaultColor: (String)
 * @props onChange: (Function) required
 * @props className: (String)
 * @props disableAlpha: (Boolean)
 * @boxPosition: 'top left' (String)
 * return rgba color code
 */

const BColor = (props) => {
  const { value, title = "", defaultColor, onChange, className, disableAlpha,enableAlpha=false, boxPosition = "top left", globalColors = [], label } = props;
  const [state, setState] = useState(value);
  return (
    <PanelRow className={className}>
      <label>{label}</label>
      <Dropdown
        position={boxPosition}
        renderToggle={({ isOpen, onToggle }) => {
          return (
            <div style={{ display: "flex" }}>
              {defaultColor && defaultColor != state && (
                <Button
                  icon="image-rotate"
                  className={"ytplayer-bcolor-reset"}
                  onClick={() => {
                    onChange(defaultColor);
                    setState(defaultColor);
                  }}
                />
              )}
              <div className={"ytplayer-bcolor-button-container"}>
                <button
                  className={"ytplayer-bcolor-button"}
                  title={title}
                  onClick={onToggle}
                  aria-expanded={isOpen}
                  style={value ? { backgroundColor: value } : { backgroundColor: "transparent" }}
                />
              </div>
            </div>
          );
        }}
        renderContent={({ isOpen, onToggle, onClose }) => (
          <Fragment>
            <ColorPicker
              color={value || ""}
              onChangeComplete={(c) => {
                onChange(`rgba(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b}, ${c.rgb.a})`);
                setState(c.hex);
              }}
              disableAlpha={disableAlpha ? disableAlpha : false}
              enableAlpha={enableAlpha}
            />
            {globalColors.length > 0 && (
              <div style={{ display: "flex" }} className="globalColors">
                {globalColors.map((color, index) => {
                  return (
                    <div key={index} className={"ytplayer-bcolor-button-container"}>
                      <button
                        className={"ytplayer-bcolor-button"}
                        onClick={() => {
                          onChange(color.color);
                          setState(color);
                          onClose;
                        }}
                        aria-expanded={isOpen}
                        // style={value ? { backgroundColor: color.color } : { backgroundColor: "transparent" }}
                        style={{ backgroundColor: value ? color.color : "transparent" }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </Fragment>
        )}
      />
    </PanelRow>
  );
};

export default BColor;
