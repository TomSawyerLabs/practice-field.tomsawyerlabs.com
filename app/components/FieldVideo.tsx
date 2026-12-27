import { useEffect, useRef, useState } from "react";

type FieldVideoProps = {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  caption: string;
  className?: string;
};

/**
 * Silent, looping clip with an accessible play/pause control (WCAG 2.2.2).
 * Uses `preload="none"` and an IntersectionObserver so it never competes with
 * the initial hero view on mobile, respects `prefers-reduced-motion`, and
 * drives its button state strictly from the video's real playback events.
 */
export function FieldVideo({
  src,
  poster,
  width,
  height,
  label,
  caption,
  className,
}: FieldVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    const sync = () => {
      setPlaying(!video.paused && !video.ended);
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tryPlay = () => {
      if (reducedMotion.matches || userPausedRef.current) return;
      const promise = video.play();
      if (promise) {
        promise.catch(() => {
          sync();
        });
      }
    };

    video.addEventListener("play", sync);
    video.addEventListener("playing", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("ended", sync);
    video.addEventListener("error", sync);
    sync();

    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        video.pause();
      }
    };
    reducedMotion.addEventListener("change", onMotionChange);

    let observer: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          if (visible) {
            tryPlay();
          } else if (!video.paused) {
            video.pause();
          }
        },
        { threshold: 0.1 },
      );
      observer.observe(video);
    } else {
      tryPlay();
    }

    return () => {
      observer?.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
      video.removeEventListener("play", sync);
      video.removeEventListener("playing", sync);
      video.removeEventListener("pause", sync);
      video.removeEventListener("ended", sync);
      video.removeEventListener("error", sync);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      userPausedRef.current = false;
      video.muted = true;
      const promise = video.play();
      if (promise) {
        promise.catch(() => {
          setPlaying(!video.paused && !video.ended);
        });
      }
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  return (
    <figure className={className ? `home-figure ${className}` : "home-figure"}>
      <div
        className="video-frame"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          width={width}
          height={height}
          muted
          loop
          playsInline
          preload="none"
          aria-label={label}
        />
        <button
          type="button"
          className="video-toggle"
          onClick={toggle}
          aria-label={playing ? "Pause video" : "Play video"}
        >
          <svg
            className="video-toggle-icon"
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="currentColor"
            aria-hidden="true"
          >
            {playing ? (
              <>
                <rect x="3" y="2.5" width="3.5" height="11" rx="0.75" />
                <rect x="9.5" y="2.5" width="3.5" height="11" rx="0.75" />
              </>
            ) : (
              <path d="M4 2.5 13.5 8 4 13.5Z" />
            )}
          </svg>
          <span>{playing ? "Pause" : "Play"}</span>
        </button>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
