import { readdirSync } from "node:fs";

export const pages = [
  "index.html",
  "experiences.html",
  "contact.html",
  "enquire.html",
  "privacy-policy.html",
  "photo-credits.html",
  ...readdirSync(new URL("../destinations/", import.meta.url))
    .filter(name => name.endsWith(".html"))
    .map(name => "destinations/" + name),
];
