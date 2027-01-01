import { ResponsiveImage } from "./Photo.jsx";
import { useEffect, useRef, useState } from "react";
import { LiquidButton, LiquidLink } from "../LiquidButton.jsx";
import { destinationsPath } from "../destination-links.js";

const scenes = [
  { location: "Amboseli", slug: "amboseli", photo: "/assets/amboseli-elephants-poster.jpg", video: "/assets/amboseli-elephants.mp4" },
  { location: "Maasai Mara", slug: "maasai-mara", photo: "/assets/mara-zebras-poster.jpg", video: "/assets/mara-zebras.mp4" },
  { location: "Watamu", slug: "watamu-malindi", photo: "/photos/commons/watamu-coast.jpg" },
];

function Film({ src, playing }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!playing) return;
    video.muted = true;
    video.play().catch(() => {}); // The poster stays visible if autoplay is blocked.
    return () => video.pause();
  }, [playing]);
  return <video ref={ref} className={ready ? "hero-video is-ready" : "hero-video"}
    src={src} muted loop playsInline preload="none"
    onPlaying={() => setReady(true)} onError={() => setReady(false)} />;
}

function Control({ label, path, onClick }) {
  return <LiquidButton type="button" aria-label={label} onClick={onClick}>
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d={path} />
    </svg>
  </LiquidButton>;
}

export default function HomeHero() {
  const hero = useRef(null);
  const [active, setActive] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [motion, setMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visited, setVisited] = useState([]);
  const [filmEnabled, setFilmEnabled] = useState(false);
  const playing = motion && onScreen && visible && !paused;
  const scene = scenes[active];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setMotion(!media.matches && !navigator.connection?.saveData);
    const syncVisibility = () => setVisible(!document.hidden);
    syncMotion();
    syncVisibility();
    media.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= .1), { threshold: .1 });
    observer.observe(hero.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  // Keep the first paint free of video transfers and avoid preloading inactive films.
  useEffect(() => {
    if (!playing || filmEnabled) return;
    const timer = setTimeout(() => setFilmEnabled(true), 1200);
    return () => clearTimeout(timer);
  }, [playing, filmEnabled]);

  useEffect(() => {
    if (!playing || hovered) return;
    const timer = setTimeout(() => setActive((active + 1) % scenes.length), 11000);
    return () => clearTimeout(timer);
  }, [active, playing, hovered]);

  // Keep the last decoded frame while an outgoing scene dissolves.
  useEffect(() => {
    if (playing && filmEnabled && scene.video) {
      setVisited(previous => previous.includes(active) ? previous : [...previous, active]);
    }
  }, [active, playing, filmEnabled, scene]);

  function step(delta) {
    setPaused(true);
    setActive(index => (index + delta + scenes.length) % scenes.length);
  }

  return (
    <section className="hero home-hero" ref={hero} aria-labelledby="hero-title"
      onFocus={e => { if (e.target.matches(":focus-visible")) setPaused(true); }}>
      <div className="hero-media" aria-hidden="true">
        {scenes.map((item, i) => (
          <div className={i === active ? "hero-scene is-current" : "hero-scene"} data-scene={item.slug} key={item.slug}>
            <ResponsiveImage className="hero-photo" src={item.photo} alt="" fetchPriority={i === 0 ? "high" : "low"} />
            {motion && visited.includes(i) && <Film src={item.video} playing={i === active && playing} />}
          </div>
        ))}
      </div>
      <div className="wrap hero-inner">
        <div className="hero-heading">
          <p className="eyebrow hero-label">Safaris &amp; coastal escapes</p>
          <h1 id="hero-title">Kenya, up&nbsp;close</h1>
          <LiquidLink className="hero-explore" href={destinationsPath}>Explore journeys</LiquidLink>
        </div>
        <div className="hero-bottom" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
          <div aria-live={playing ? "off" : "polite"}>
            <a className="photo-caption" href={"/destinations/" + scene.slug + ".html"}>
              <svg width="18" height="22" viewBox="0 0 20 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M18 9c0 5-8 13-8 13S2 14 2 9a8 8 0 0 1 16 0Z"/><circle cx="10" cy="9" r="3"/>
              </svg>
              <span key={scene.slug}>{scene.location}</span>
            </a>
          </div>
          <div className="hero-scene-controls" role="group" aria-label="Kenya scenes">
            <span className="scene-position" aria-hidden="true">0{active + 1} <i /> 0{scenes.length}</span>
            <Control label="Previous scene" path="M15.5 5 8.5 12 15.5 19" onClick={() => step(-1)} />
            {motion && <Control label={paused ? "Play scenes" : "Pause scenes"}
              path={paused ? "M7 4 19 12 7 20Z" : "M9 5V19M15 5V19"} onClick={() => setPaused(!paused)} />}
            <Control label="Next scene" path="M8.5 5 15.5 12 8.5 19" onClick={() => step(1)} />
          </div>
        </div>
      </div>
    </section>
  );
}
