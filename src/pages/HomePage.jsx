import { LiquidLink } from "../LiquidButton.jsx";
import Photo from "./Photo.jsx";
import HomeHero from "./HomeHero.jsx";
import KenyanCulture from "./KenyanCulture.jsx";
import { MombasaOldTownPhoto, MombasaOldTownCredit } from "./MombasaOldTownPhoto.jsx";

function JourneyScene({ id, region, title, copy, photo, alt, href, action, credit }) {
  return (
    <article className="journey-scene" id={id} aria-labelledby={id + "-title"} data-reveal="">
      <img className="journey-scene-photo" src={photo} alt={alt} loading="lazy" decoding="async" />
      <div className="wrap journey-scene-content">
        <div className="journey-scene-copy">
          <p className="eyebrow">{region}</p>
          <h3 id={id + "-title"}>{title}</h3>
          <p>{copy}</p>
          <LiquidLink className="journey-scene-button" href={href}>{action}</LiquidLink>
          {credit}
        </div>
      </div>
    </article>
  );
}

function JourneyCard({ id, title, photo, copy, credit }) {
  return (
    <article className="journey-card" id={id} data-reveal="">
      {photo}
      <div className="journey-card-copy">
        <h3>{title}</h3>
        <p>{copy}</p>
        <a className="destination-link" href={"/destinations/" + id + ".html"}>Explore {title}</a>
        {credit}
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <main id="main">
      <HomeHero />

      <section id="journeys" aria-label="Destinations in Kenya">
        <article className="mara-feature" id="maasai-mara" aria-labelledby="maasai-mara-title">
          <div className="wrap mara-feature-layout" data-reveal="">
            <div className="mara-feature-caption">
              <p className="eyebrow">Southwestern Kenya · Safari</p>
              <h2 id="maasai-mara-title">Maasai <em>Mara</em></h2>
              <p className="mara-feature-description">Set out at first light for the open plains and the bends of the Mara River.</p>
              <LiquidLink className="mara-feature-link" href="/destinations/maasai-mara.html">
                Explore Maasai Mara
              </LiquidLink>
            </div>
            <div className="mara-feature-photo">
              <img src="/photos/maasai-mara1.jpg" alt="A male lion standing in tall grass" width="1024" height="576" loading="lazy" decoding="async" />
            </div>
          </div>
        </article>

        <div className="wrap journey-cards">
          <JourneyCard
            id="amboseli"
            title="Amboseli"
            photo={<Photo src="/photos/Amboseli%201.jpg" alt="An elephant on a dirt road beneath Kilimanjaro" loading="lazy" />}
            copy="Watch elephants move between wetlands and dusty plains beneath Kilimanjaro."
          />
          <JourneyCard
            id="nairobi-national-park"
            title="Nairobi National Park"
            photo={<Photo className="nairobi-skyline" src="/photos/commons/nairobi-zebra-skyline.jpg" alt="A zebra on the plains with the Nairobi skyline behind it" loading="lazy" />}
            copy="Step out of the city for a morning game drive across open grassland."
            credit={
              <small className="photo-credit">
                Photo by <a href="https://commons.wikimedia.org/wiki/File:Nairobi_National_Park_(August_2025),_Zebra_and_city_skyline.jpg">Addshore</a> ·{" "}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Resized and cropped for display
              </small>
            }
          />
        </div>

        <JourneyScene
          id="kenyan-coast"
          region="Kenya · Indian Ocean"
          title="The Kenyan coast"
          copy="Follow the shore from the carved balconies of Mombasa to the quiet waters of Kilifi Creek."
          photo="/photos/commons/watamu-coast.jpg"
          alt="Turquoise water and a tree-covered rocky islet off Watamu Beach"
          href="/destinations/coast.html"
          action="Explore the coast"
          credit={
            <small className="photo-credit">
              Photo by <a href="https://commons.wikimedia.org/wiki/File:Watamu_beach.jpg">N Beenay</a> ·{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Cropped for display
            </small>
          }
        />

        <div className="wrap journey-cards">
          <JourneyCard
            id="mombasa"
            title="Mombasa"
            photo={<MombasaOldTownPhoto />}
            copy="Walk the lanes of Old Town, visit Fort Jesus and make time for a Swahili meal."
            credit={<MombasaOldTownCredit />}
          />
          <JourneyCard
            id="kilifi"
            title="Kilifi"
            photo={<Photo src="/photos/Kilifi1.jpg" alt="Sailboats on Kilifi Creek beside a palm-lined shore" loading="lazy" />}
            copy="Take a sunset sail on the creek, spend an afternoon on Bofa Beach or visit the Mnarani ruins."
          />
        </div>
      </section>

      <KenyanCulture />
    </main>
  );
}
