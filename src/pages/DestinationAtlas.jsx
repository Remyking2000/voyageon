import { LiquidButton, LiquidLink } from "../LiquidButton.jsx";
import { useEffect, useRef, useState } from "react";
import { destinationGroups } from "../destination-links.js";
import { places } from "./DestinationPage.jsx";
import { guides } from "./kenya-guides.js";
import { guidePhotos } from "./kenya-guide-photos.js";

// Representative latitude/longitude, short map label, and label offsets in map units.
// Combined guides use a representative stop, such as Watamu or Lake Naivasha.
const locations = {
  "maasai-mara": [-1.49, 35.14, "Maasai Mara", -16, 18],
  amboseli: [-2.65, 37.26, "Amboseli", -16, 9],
  "nairobi-national-park": [-1.37, 36.85, "Nairobi NP", 20, 8],
  tsavo: [-2.98, 38.46, "Tsavo", 17, -6],
  mombasa: [-4.05, 39.67, "Mombasa", 34, 4],
  kilifi: [-3.63, 39.85, "Kilifi", 28, 0],
  diani: [-4.30, 39.58, "Diani Beach", -17, 20],
  "watamu-malindi": [-3.35, 40.02, "Watamu", 24, -8],
  lamu: [-2.27, 40.90, "Lamu", 16, -5],
  naivasha: [-0.76, 36.36, "Naivasha", -17, 9],
  nakuru: [-0.36, 36.09, "Nakuru", -19, -6],
  nanyuki: [0.01, 37.07, "Nanyuki", -22, -23],
  "mount-kenya": [-0.15, 37.31, "Mt Kenya", 22, -8],
  aberdare: [-0.38, 36.70, "Aberdares", 27, 16],
  kisumu: [-0.10, 34.76, "Kisumu", -18, 9],
  kakamega: [0.24, 34.86, "Kakamega", -17, -8],
  samburu: [0.62, 37.53, "Samburu", 17, -7],
  turkana: [2.83, 36.68, "Lake Turkana", 18, -8],
};

const entries = destinationGroups.flatMap(group => group.places.map(place => {
  const [lat, lon, label, dx, dy] = locations[place.slug];
  const intro = places[place.slug]?.intro.props;
  const photo = guidePhotos[place.slug];
  return {
    ...place, label, dx, dy, x: (lon - 32) * 60, y: (5.5 - lat) * 60,
    region: intro?.eyebrow ?? guides[place.slug].region,
    description: intro?.description ?? guides[place.slug].description,
    image: intro?.photo ?? photo.file, alt: intro?.alt ?? photo.alt,
    credit: intro?.credit ?? (photo && <small className="photo-credit"><a href={photo.source}>{photo.artist}</a> · <a href={photo.licenseUrl}>{photo.license}</a> · Cropped for display</small>),
  };
}));

export default function DestinationAtlas() {
  const [selected, setSelected] = useState(entries[0]);
  const [preview, setPreview] = useState(null);
  const [enlarged, setEnlarged] = useState(false);
  const card = useRef(null);
  const hoverTimer = useRef(null);
  const active = preview ?? selected;

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  function schedulePreview(place) {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setPreview(place), 160);
  }

  function select(place) {
    clearTimeout(hoverTimer.current);
    setSelected(place);
    setPreview(null);
    if (window.matchMedia("(max-width: 760px)").matches) {
      card.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }

  return (
    <section className="atlas wrap" aria-labelledby="atlas-title">
      <header className="atlas-heading">
        <p className="eyebrow">Destination atlas</p>
        <h1 id="atlas-title">Explore <em>Kenya.</em></h1>
      </header>
      <label className="atlas-picker">Choose a destination
        <select value={selected.slug} onChange={e => select(entries.find(place => place.slug === e.target.value))}>
          {destinationGroups.map(group => <optgroup key={group.id} label={group.name}>
            {group.places.map(place => <option key={place.slug} value={place.slug}>{place.name}</option>)}
          </optgroup>)}
        </select>
      </label>
      <div className="atlas-spread">
        <div className="atlas-map">
          <div className={enlarged ? "atlas-viewport enlarged" : "atlas-viewport"}>
          <svg viewBox="0 0 680 650" role="group" aria-label="Kenya destination map">
            <image href="/assets/kenya-atlas.svg" width="680" height="650" aria-hidden="true" />
            {entries.map(place => (
              <g key={place.slug} role="button" tabIndex="0" aria-label={place.name}
                aria-pressed={selected.slug === place.slug} className={"atlas-pin" + (active.slug === place.slug ? " active" : "")}
                transform={`translate(${place.x} ${place.y})`}
                onPointerEnter={e => { if (e.pointerType === "mouse") schedulePreview(place); }}
                onPointerLeave={e => { if (e.pointerType === "mouse") schedulePreview(null); }}
                onFocus={() => { clearTimeout(hoverTimer.current); setPreview(place); }}
                onBlur={() => { clearTimeout(hoverTimer.current); setPreview(null); }}
                onClick={() => select(place)} onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(place); }
                }}>
                <circle r="9" fill="transparent" />
                <path d={`M0 0 L${place.dx} ${place.dy}`} />
                <circle className="atlas-dot" r="4.5" />
                <text x={place.dx + (place.dx < 0 ? -3 : 3)} y={place.dy} dy=".32em" textAnchor={place.dx < 0 ? "end" : "start"}>{place.label}</text>
              </g>
            ))}
          </svg>
          </div>
          <span className="atlas-north" aria-hidden="true">▲ N</span>
          <LiquidButton type="button" className="atlas-zoom" aria-pressed={enlarged} onClick={() => setEnlarged(!enlarged)}>
            {enlarged ? "Fit map" : "Enlarge map"}
          </LiquidButton>
        </div>
        <article className="atlas-card" ref={card} aria-label="Destination preview">
          <img key={active.slug} src={active.image} alt={active.alt} />
          <div key={active.slug + "-copy"} className="atlas-card-copy">
            <p className="eyebrow">{active.region}</p>
            <h2>{active.name}</h2>
            <p>{active.description}</p>
            <LiquidLink className="button-primary" href={active.path} aria-label={`Explore ${active.name}`}>Explore destination</LiquidLink>
            {active.credit}
          </div>
        </article>
      </div>
    </section>
  );
}
