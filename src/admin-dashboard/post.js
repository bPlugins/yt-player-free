import { __ } from "@wordpress/i18n";

// Players list: copies the shortcode of one row.
const copyRowShortcode = async function (wrapper) {
  if (!wrapper) return;

  const input = wrapper.querySelector("input");
  const tooltip = wrapper.querySelector(".ytplayer-tooltip");
  const text = input.value;

  try {
    await navigator.clipboard.writeText(text);
    tooltip.textContent = __("Copied!", "yt-player");
    tooltip.style.opacity = 1;
    tooltip.style.visibility = "visible";

    setTimeout(() => {
      tooltip.style.opacity = 0;
      tooltip.style.visibility = "hidden";
      tooltip.textContent = __("Copy to Clipboard", "yt-player");
    }, 1500);
  } catch (err) {
    fallbackCopy(text, tooltip);
  }
};

function fallbackCopy(text, tooltip) {
  const temp = document.createElement("textarea");
  temp.value = text;
  document.body.appendChild(temp);
  temp.select();
  temp.setSelectionRange(0, 99999);

  try {
    document.execCommand("copy");
    tooltip.textContent = __("Copied!", "yt-player");
  } catch (err) {
    tooltip.textContent = __("Copy failed", "yt-player");
  }

  tooltip.style.opacity = 1;
  tooltip.style.visibility = "visible";
  tooltip.style.width = "120px";
  tooltip.style.textAlign = 'center';
  tooltip.style.fontWeight = '400';
  tooltip.style.fontSize = '14px'
  tooltip.style.padding = "3px 5px";

  setTimeout(() => {
    tooltip.style.opacity = 0;
    tooltip.style.visibility = "hidden";
    tooltip.textContent = __("Copy to Clipboard", "yt-player");
  }, 1500);

  document.body.removeChild(temp);
}


// Shortcode column on the players list: copy on click (no inline onclick in the markup).
document.addEventListener("click", function (e) {
  const input = e.target.closest && e.target.closest(".ytplayer-front-shortcode input");
  if (!input) return;
  copyRowShortcode(input.closest(".ytplayer-front-shortcode"));
});

// Settings page "Quick Player": copy the shortcode and show "Copied!" in the label for 2 seconds.
document.addEventListener("click", function (e) {
  const btn = e.target.closest && e.target.closest("[data-ytplayer-copy]");
  if (!btn) return;
  e.preventDefault();
  const text = btn.getAttribute("data-ytplayer-copy");
  const label = document.getElementById(btn.getAttribute("data-ytplayer-copy-label") || "");
  const showFeedback = () => {
    if (!label) return;
    const oldText = label.textContent;
    label.textContent = __("Copied!", "yt-player");
    setTimeout(() => { label.textContent = oldText; }, 2000);
  };
  const legacyCopy = () => {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showFeedback();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showFeedback).catch(legacyCopy);
  } else {
    legacyCopy();
  }
});

document.addEventListener('DOMContentLoaded', function () {
  document.body.addEventListener('click', function (e) {
    const btn = e.target.closest('.ytplayer-shortcode-copy');
    if (!btn) return;
    
    e.preventDefault();
    const shortcode = btn.getAttribute('data-shortcode');
    if (shortcode) {
      const span = btn.querySelector('.ytplayer-copy-text') || (btn.parentElement && btn.parentElement.querySelector('.ytplayer-copy-text'));
      const originalText = span ? span.textContent : '';

      const showSuccess = () => {
        if (span) {
          span.textContent = __('Copied!', 'yt-player');
          setTimeout(() => { span.textContent = originalText; }, 1500);
        }
      };

      let success = false;
      
      // Try synchronous execCommand first (to prevent losing user gesture in iframes/Promises)
      try {
        const temp = document.createElement("textarea");
        temp.value = shortcode;
        document.body.appendChild(temp);
        temp.select();
        temp.setSelectionRange(0, 99999);
        success = document.execCommand("copy");
        document.body.removeChild(temp);
      } catch (err) {
        success = false;
      }

      if (success) {
        showSuccess();
      } else if (navigator.clipboard && window.isSecureContext) {
        // Fallback to modern clipboard API if execCommand fails
        navigator.clipboard.writeText(shortcode).then(showSuccess).catch(err => {
          // eslint-disable-next-line no-console
          console.error('Copy failed', err);
        });
      }
    }
  });
});
