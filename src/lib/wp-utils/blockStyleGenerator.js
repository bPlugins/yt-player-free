import cssGenerator from "./styleGenerator";

const blockStyleGenerator = (styles) => {
  const tempStyle = {};
  Object.entries(styles).map(([key, value]) => {
    if ((key.includes("style") || key.includes(".") || key.includes("#")) && typeof value === "object") {
      tempStyle[key.replace("style", "")] = value;
    }
  });

  return cssGenerator(tempStyle);
};

export default blockStyleGenerator;
