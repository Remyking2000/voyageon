import { guidePhotos } from "./kenya-guide-photos.js";

const commons = "https://commons.wikimedia.org/wiki/File:";
const shareAlike = "https://creativecommons.org/licenses/by-sa/";
const galleryPhotos = [
  ["Elephants and Mt Kilimanjaro", "Amoghavarsha", "Elephants_and_mt_kilimanjaro.jpg", "4.0"],
  ["Mnarani Ruins", "Macabe5387", "Mnarani_Ruins.jpg", "4.0"],
  ["Migration Masai Mara", "VikramSathyanathan", "Migration_Masai_Mara.jpg", "4.0"],
  ["Architecture of Swahili house in Old Town Mombasa", "Zahra Abdulmajid", "Architecture_of_Swahili_house_in_Old_Town_Mombasa.JPG", "3.0"],
  ["Fort Jesus Mombasa", "Alex Wafula", "Fort_jesus_mombasa.JPG", "3.0"],
  ["Nairobi National Park (August 2025), Zebra and city skyline", "Addshore", "Nairobi_National_Park_(August_2025),_Zebra_and_city_skyline.jpg", "4.0"],
  ["Rhino, Nairobi National Park", "Michelle Juma", "Rhino%2C_Nairobi_National_Park.jpg", "4.0"],
  ["Gede3", "Maclemo", "Gede3.JPG", "3.0", "Resized for display."],
].map(([title, artist, file, version, changes = "Resized and cropped for display."]) => ({
  title, artist, source: commons + file, license: "CC BY-SA " + version,
  licenseUrl: shareAlike + version + "/", changes,
}));

const credits = [
  ...Object.values(guidePhotos).map(photo => ({
    ...photo,
    title: decodeURIComponent(photo.source.slice(commons.length)).replace(/\.[^.]+$/, "").replaceAll("_", " "),
    changes: "Cropped for display.",
  })),
  ...galleryPhotos,
].sort((first, second) => first.title.localeCompare(second.title, "en"));

export default function PhotoCreditsPage() {
  return (
    <main className="wrap policy" id="main">
      <h1>Photo credits</h1>
      <ul className="photo-credit-list">
        {credits.map(({ title, artist, source, license, licenseUrl, changes }) => (
          <li key={source}>
            <a href={source}>{title}</a> by {artist} · <a href={licenseUrl}>{license}</a>
            <br />{changes}
          </li>
        ))}
      </ul>
    </main>
  );
}
