import { fileURLToPath } from "node:url";
import { mkdir, readdir, stat } from "node:fs/promises";
import { basename, extname } from "node:path";
import sharp from "sharp";

const root = new URL("../public/", import.meta.url);
const target = new URL("responsive/", root);

// Keep the original photos as fallbacks. Vite and the prerenderer share these paths.
async function generateImages() {
  await mkdir(target, { recursive: true });
  const sources = [
    "assets/amboseli-elephants-poster.jpg",
    "assets/mara-zebras-poster.jpg",
    ...(await readdir(new URL("photos/commons/", root)))
      .filter(name => name.endsWith(".jpg")).map(name => "photos/commons/" + name),
  ];
  const sets = {};
  for (const src of sources) {
    const input = new URL(src, root);
    const info = await stat(input);
    const photo = sharp(fileURLToPath(input));
    const { width } = await photo.metadata();
    const sizes = [640, 1280, 1920].filter(size => size < width * .85);
    sizes.push(Math.min(2560, width));
    const variants = [];
    for (const size of sizes) {
      const file = basename(src, extname(src)) + "-" + size + ".webp";
      const output = new URL(file, target);
      const cached = await stat(output).catch(() => null);
      if (!cached || cached.mtimeMs < info.mtimeMs) {
        await photo.clone().resize(size).webp({ quality: 83 }).toFile(fileURLToPath(output));
      }
      variants.push("/responsive/" + file + " " + size + "w");
    }
    sets["/" + src] = variants.join(", ");
  }
  return sets;
}

export function responsiveImages() {
  const id = "virtual:voyageon-images";
  let sets;
  return {
    name: "voyageon-images",
    async configResolved(config) {
      if (!config.isPreview) sets = await generateImages();
    },
    resolveId(source) { if (source === id) return "\0" + id; },
    load(source) { if (source === "\0" + id) return "export default " + JSON.stringify(sets); },
  };
}
