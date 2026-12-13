import { useState, useEffect } from "@wordpress/element";

import { blockStyleGenerator } from "../../lib/wp-utils";

const Style = ({ attributes }) => {
  const { preset, uniqueId } = attributes;
  const [CSS, setCSS] = useState(null);

  useEffect(() => {
    const CSS = blockStyleGenerator(preset);
    setCSS(CSS);
  }, [preset, uniqueId]);

  return <style>{CSS}</style>;
};

export default Style;
