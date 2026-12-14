
export function convertBooleansInObject(obj) {
    if (typeof obj !== "object" || obj === null) return convertBoolean(obj);

    if (Array.isArray(obj)) {
        return obj.map(convertBooleansInObject);
    }

    return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [key, convertBooleansInObject(value)])
    );
}

export function convertBoolean(value) {
    if (value === "true") return true;
    if (value === "false") return false;
    return value; // Return original value if it's not a boolean string
}

// The Pricing tab of the YT Player dashboard; the URL comes from admin_url() in PHP.
export const pricingPage = () => window.ytplayerData?.pricingUrl || "https://bplugins.com/products/yt-player/pricing";