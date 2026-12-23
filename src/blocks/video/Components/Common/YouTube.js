import { setAutoFreeze } from "immer";
import { useEffect, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";

setAutoFreeze(false);

// Hosts a video link can come from. Only the 11-character video id is used, so
// the player iframe always points to youtube-nocookie.com.
const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtu.be", "youtube-nocookie.com", "www.youtube-nocookie.com"];
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export function parseYouTubeSource(input) {
  const trimmed = (input || "").trim();
  const none = { id: null, embedUrl: "" };
  if (!trimmed) return none;

  const embed = (id) => ({ id, embedUrl: `https://www.youtube-nocookie.com/embed/${id}` });

  if (VIDEO_ID.test(trimmed)) return embed(trimmed);

  // A link without a scheme, e.g. www.youtube.com/watch?v=ID, is read as https.
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  let url;
  try {
    url = new URL(hasScheme ? trimmed : `https://${trimmed.replace(/^\/\//, "")}`);
  } catch (e) {
    return none;
  }
  if (!["http:", "https:"].includes(url.protocol) || !YOUTUBE_HOSTS.includes(url.hostname.toLowerCase())) {
    return none;
  }

  const parts = url.pathname.split("/").filter(Boolean);
  let id = null;
  if (url.hostname.toLowerCase().endsWith("youtu.be")) {
    id = parts[0];
  } else if (url.searchParams.get("v")) {
    id = url.searchParams.get("v");
  } else if (parts.length) {
    // /embed/ID, /shorts/ID, /live/ID, /v/ID
    id = parts[parts.length - 1];
  }

  return id && VIDEO_ID.test(id) ? embed(id) : none;
}

// Calls cb once the YouTube IFrame API is fully loaded, loading it if no other script has. Any Plyr copy
// on the page (from this or another plugin) may own window.onYouTubeIframeAPIReady, so this checks
// window.YT instead of chaining that callback. Returns a function that stops waiting.
const whenYouTubeApiReady = (cb) => {
  const isReady = () => window.YT && window.YT.loaded === 1 && typeof window.YT.Player === "function";
  if (isReady()) {
    cb();
    return () => { };
  }
  if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (isReady()) {
      clearInterval(timer);
      cb();
    } else if (tries > 300) {
      clearInterval(timer);
    }
  }, 100);
  return () => clearInterval(timer);
};

// Only an http(s) image address is used for the brand logo.
const safeImageUrl = (value) => (typeof value === "string" && /^https?:\/\//i.test(value.trim()) ? value.trim() : "");

// withId: the block editor puts the block id on this element; on the front end the block
// wrapper printed by render.php already has it, so it is not repeated here.
const YouTube = ({ attributes, className, preset, withId = true }) => {
  const {
    align = "",
    uniqueId,
    brandLogo = {},
    source,
    thumbnail,
    customBanner = {},
  } = attributes;
  const { isBrandLogo = false } = brandLogo;
  const brandUrl = safeImageUrl(brandLogo.brandUrl);
  const { isCustomBanner = false, bannerUrl = "" } = customBanner;

  const [isFloating, setIsFloating] = useState(false);
  const [isClosed, setIsClosed] = useState(false);
  const [showPoster, setShowPoster] = useState(false);
  // render.php falls back to the Default preset (id 1) whenever presetID is
  // empty, so preset?.preset is always populated even when the user never
  // actually chose a preset. Only let the preset's own values override the
  // block's own attributes when a preset was genuinely selected - otherwise
  // the Default preset's stored values (e.g. its own controls list) silently
  // win over the block's explicit attributes.
  const hasSelectedPreset = Boolean(attributes.presetID);

  const containerRef = useRef(null);
  const playerRef = useRef(null);

  // ----------------------------
  // ✅ Compute videoId + embedUrl + thumbnail
  // ----------------------------
  const { id: videoId, embedUrl } = parseYouTubeSource(source || "");
  const finalThumbnail =
    thumbnail ||
    (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "");

  // Helper for adding params to URL
  function appendParams(urlStr, params) {
    try {
      const u = new URL(urlStr, window.location.origin);
      Object.keys(params).forEach((k) => u.searchParams.set(k, params[k]));
      return u.toString();
    } catch (e) {
      const sep = urlStr.indexOf("?") === -1 ? "?" : "&";
      const q = Object.entries(params)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join("&");
      return `${urlStr}${sep}${q}`;
    }
  }

  const iframeSrc = embedUrl
    ? appendParams(embedUrl, {
      origin: window.location.origin,
      iv_load_policy: 3,
      modestbranding: 1,
      playsinline: 1,
      showinfo: 0,
      rel: 0,
      enablejsapi: 1,
    })
    : "";

  // ----------------------------
  // ✅ Plyr initialize
  // ----------------------------
  useEffect(() => {
    if (containerRef.current) {
      const targetDoc = containerRef.current.ownerDocument || document;
      const plyrIcons = window.ytplayerData?.plyrIcons || window.Plyr?.defaults?.iconUrl;
      if (plyrIcons && !targetDoc.querySelector("#plyr-sprite-container")) {
        fetch(plyrIcons)
          .then((res) => res.text())
          .then((svgText) => {
            if (!targetDoc.querySelector("#plyr-sprite-container")) {
              const div = targetDoc.createElement("div");
              div.id = "plyr-sprite-container";
              div.style.display = "none";
              div.innerHTML = svgText;
              targetDoc.body.appendChild(div);
            }
          })
          .catch(() => { });
      }
    }

    // No player while the source is not a YouTube video; it starts once a valid link is entered.
    const embedEl = containerRef.current?.querySelector(".plyr__video-embed");
    if (!embedEl) return;

    const rawOptions = (hasSelectedPreset && preset?.preset?.options) || attributes?.options || {};
    const filteredControls = rawOptions.controls || [];

    const options = {
      ...rawOptions,
      controls: filteredControls,
      seekTime: parseInt(rawOptions.seekTime) || 10,
      hideControls: rawOptions.autoHideControl !== false,
      youtube: { noCookie: true },
    };

    // The player is created only once the YouTube API is ready. If this effect is cleaned up first
    // (the block re-renders while its preset loads, or is removed), no player is created, so the
    // YouTube API never calls back into a player whose element is gone.
    let cancelled = false;
    let player = null;

    const start = () => {
      if (cancelled || !embedEl.isConnected) return;
      player = new Plyr(embedEl, options);
      playerRef.current = player;

      window.ytplayerInstances = window.ytplayerInstances || [];
      window.ytplayerInstances.push(player);

      player.on("play", () => {
        window.ytplayerInstances.forEach((p) => {
          if (p !== player && p.playing) {
            try {
              p.pause();
            } catch (e) {
              // ignore
            }
          }
        });
      });

      player.on("ready", () => {
        player.currentTime = attributes.startTime || 0;
        const speed = rawOptions?.speed?.selected || 1;
        player.speed = speed;
      });
    };

    const stopWaiting = whenYouTubeApiReady(start);

    return () => {
      cancelled = true;
      stopWaiting();
      if (!player) return;
      try {
        player.destroy();
      } catch (e) {
        /* ignore */
      }
      window.ytplayerInstances = (window.ytplayerInstances || []).filter(
        (p) => p !== player,
      );
      if (playerRef.current === player) {
        playerRef.current = null;
      }
    };
  }, [attributes?.options, preset?.preset?.options, Boolean(embedUrl)]);

  // ----------------------------
  // ✅ Poster show/hide on pause/play
  // ----------------------------
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !(preset?.preset?.thumbInPause ?? attributes.thumbInPause))
      return;

    const handlePause = () => {
      if (preset?.preset?.thumbInPause ?? attributes.thumbInPause) {
        setShowPoster(true);
      }
    };
    const handlePlay = () => {
      setShowPoster(false);
    };

    player.on("pause", handlePause);
    player.on("play", handlePlay);

    return () => {
      try {
        player.off("pause", handlePause);
        player.off("play", handlePlay);
      } catch (e) {
        /* ignore */
      }
    };
  }, [preset?.preset?.thumbInPause]);

  useEffect(() => {
    if (preset?.preset?.options?.autoplay) {
      setShowPoster(false);
    }
  }, []);

  // ----------------------------
  // ✅ Repeat or Reset on End
  // ----------------------------
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const handleEnded = () => {
      if (preset?.preset?.options?.repeat || attributes.options?.repeat) {
        player.currentTime = 0;
        player.play();
      } else if (preset?.preset?.options?.resetOnEnd) {
        player.currentTime = 0;
      }
    };

    player.on("ended", handleEnded);
    return () => {
      try {
        player.off("ended", handleEnded);
      } catch (e) {
        /* ignore */
      }
    };
  }, [preset?.preset?.options?.repeat, preset?.preset?.options?.resetOnEnd]);

  // ----------------------------
  // ✅ Set Plyr source dynamically
  // ----------------------------
  useEffect(() => {
    if (!playerRef.current || !source) return;

    if (!videoId) return;

    playerRef.current.source = {
      type: "video",
      sources: [
        {
          src: videoId,
          provider: "youtube",
        },
      ],
    };
  }, [source]);

  // ----------------------------
  // ✅ Floating mini player
  // ----------------------------
  useEffect(() => {
    const wrapper = containerRef.current?.querySelector(".ytWrapper");
    const handleScroll = () => {
      if (!containerRef.current || isClosed) return;

      const rect = containerRef.current.getBoundingClientRect();
      if (!playerRef.current?.playing) return;

      if (rect.top < -100) {
        if (!isFloating) {
          containerRef.current.style.height = `${containerRef.current.offsetHeight}px`;
        }
        setIsFloating(true);
        wrapper.classList.add("ytplayer-floating");
      } else {
        setIsFloating(false);
        wrapper.classList.remove("ytplayer-floating");
        containerRef.current.style.height = '';
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isClosed, isFloating]);

  const closeMiniPlayer = () => {
    setIsFloating(false);
    setIsClosed(true);
  };

  const rawHideYoutubeUI = (hasSelectedPreset && preset?.preset?.hideYoutubeUI !== undefined) ? preset.preset.hideYoutubeUI : attributes.hideYoutubeUI;
  const isHideYoutubeUI = (rawHideYoutubeUI === true || rawHideYoutubeUI === "true" || rawHideYoutubeUI == "1");

  if (!source || !embedUrl) return null;

  // ----------------------------
  // ✅ JSX Output
  // ----------------------------
  return (
    <div
      ref={containerRef}
      id={withId ? uniqueId : undefined}
      className={`ytPlayer ${align ? `ytplayer-align-${align}` : ""} ${className || ""}`}
    >
      <div
        className={`ytWrapper ${isFloating ? "ytplayer-floating" : ""} ${isHideYoutubeUI ? "ytplayer-hide-yt-ui" : ""} ${(hasSelectedPreset && preset?.preset?.hideControlsWhenPause !== undefined ? (preset.preset.hideControlsWhenPause == "1" || preset.preset.hideControlsWhenPause === true) : attributes.hideControlsWhenPause)
            ? "ytplayer-hide-controls-paused"
            : ""
          } `}
        style={{
          borderRadius:
            preset?.preset?.plyrStyle?.borderRadius ||
            attributes.plyrStyle?.borderRadius,
        }}
      >
        <div
          className="plyr__video-embed"
          data-unique-id={uniqueId}
        >
          <iframe
            src={iframeSrc}
            allowFullScreen
            allowTransparency
            allow="autoplay"
          ></iframe>

          <div
            className={`plyr__poster ${showPoster ? "ytplayer-poster-visible" : ""}`}
            style={{
              backgroundImage: `url(${isCustomBanner ? bannerUrl : finalThumbnail
                })`,
            }}
          >
          </div>
        </div>

        {isBrandLogo && brandUrl && (
          <div className="ytplayer-brand-logo">
            <img src={brandUrl} alt="" />
          </div>
        )}

        {isFloating && (
          <button
            className="ytplayer-close-mini"
            onClick={closeMiniPlayer}
            aria-label={__("Close the mini player", "yt-player")}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default YouTube;
