//css generator

const tags = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "div", "label", "i","em", "head", "body", "img", "video", "audio", "iframe", "canvas", "svg", "span"];

// bPlugins change (YT Player): a selector key is one plain selector inside the block (class names, ids, tag names,
// "&", spaces and ">"), never a list with a comma, so a saved style cannot reach anything outside the block.
const SAFE_SELECTOR_KEY = /^[A-Za-z0-9_\-.#&> ]*$/;
// A media query key is "min:<size>" or "max:<size>".
const SAFE_MEDIA_KEY = /^(min|max):\d+(\.\d+)?(px|em|rem)$/;

function cssGenerator(styles, parentSelector = "") {
  let mediaQuery = "";
  let CSS = "";
  Object.entries(styles).map(([selectorKey, style]) => {
    if (!SAFE_SELECTOR_KEY.test(selectorKey) || !style || typeof style !== "object") {
      return;
    }
    let selector = `${parentSelector} `;
    //check if subclass is main class
    if (selectorKey.includes("&")) {
      selector += selectorKey.slice(1);
    } else if (!selectorKey.includes(".") && !selectorKey.includes("#") && selectorKey !== "" && !tags.includes(selectorKey)) {
      selector += "." + selectorKey;
    } else {
      selector += selectorKey;
    }

    // render only first label style
    const tempCSS = Object.entries(style)
      .map(([key, value]) => {
        if (typeof value !== "object" || value?.top !== undefined) {
          return checkValue(key, value);
        }
      })
      .join("");

    CSS += tempCSS ? `${selector} {` + tempCSS + "}" : "";

    // generate child style
    CSS += Object.entries(style)
      .map(([key, value]) => {
        if (typeof value === "object" && value?.top === undefined) {
          // bPlugins change (YT Player): only "min:<size>" / "max:<size>" media keys; any other key is a selector
          // and is checked like one.
          if (SAFE_MEDIA_KEY.test(key)) {
            const [edge, size] = key.split(":");
            mediaQuery += `@media screen and (${edge}-width: ${size}){${cssGenerator({ [""]: value }, `${selector}`)}}`;
          } else if (/^(min|max):|media/.test(key)) {
            return;
          } else {
            return cssGenerator({ [key]: value }, `${selector}`);
          }
        }
      })
      .join("");
  });
  return CSS + mediaQuery;
}

export default cssGenerator;

// css property generator from js to css
function cssPropertyGenerator(string) {
  let property = string.split(/(?=[A-Z])/);
  if (Array.isArray(property)) {
    return property
      .map((item) => {
        return item.toLocaleLowerCase();
      })
      .join("-");
  }

  return string;
}

const SAFE_CSS_FUNCTIONS = ["calc", "var", "rgb", "rgba", "hsl", "hsla"];
export const isSafeCssValue = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }
  if (typeof value !== "string") {
    return value === undefined || value === null;
  }
  const v = value.trim();
  if (v === "") {
    return true;
  }
  // No comment markers either ("/*" would hide the rules after it).
  if (!/^[A-Za-z0-9#.%\-\s,()/+*!_]*$/.test(v) || /\/\*|\*\//.test(v)) {
    return false;
  }
  const functions = v.match(/[A-Za-z-]+(?=\s*\()/g) || [];
  if (functions.some((name) => !SAFE_CSS_FUNCTIONS.includes(name.toLowerCase()))) {
    return false;
  }
  // Every "(" opens one of the functions above, and "!" may only start !important.
  if ((v.match(/\(/g) || []).length !== functions.length) {
    return false;
  }
  return !/!/.test(v.replace(/!important\s*$/i, ""));
};

export const checkValue = (k, v) => {
  let css = "";

  // bPlugins change (YT Player): a property name is letters and dashes only, and every value is a plain CSS value:
  // numbers and lengths, colours (hex, rgb(a), hsl(a)), keywords, var(--name) and calc(). Quotes, colons, semicolons,
  // braces, backslashes and every other CSS function (url(), image-set(), expression() ...) are refused, so a saved
  // value cannot load a file, add a declaration or leave the rule.
  if (typeof k !== "string" || !/^[A-Za-z][A-Za-z-]*$/.test(k)) {
    return;
  }
  if (v && typeof v === "object") {
    if (["top", "right", "bottom", "left"].some((side) => v[side] !== undefined && v[side] !== "" && !isSafeCssValue(v[side]))) {
      return;
    }
  } else if (!isSafeCssValue(v)) {
    return;
  }

  if (v == "" || typeof v == "undefined" || v == "undefined" || v == "url(undefined)" || v == "undefinedpx undefinedpx undefinedpx undefinedpx" || v == "undefinedpx" || v == "default" || v == " " || v == "undefinedpx !important") {
    return;
  } else {
    if (typeof v === "object") {
      css = `${cssPropertyGenerator(k)}:${v?.top || "0px"} ${v.right || "0px"} ${v.bottom || "0px"} ${v.left || "0px"};`;
    } else {
      css = `${cssPropertyGenerator(k)}:${v};`;
    }
  }
  return css;
};
