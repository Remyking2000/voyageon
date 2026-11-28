import { destinations } from "./destination-links.js";

export const inbox = "ycremy2000@gmail.com";
export const subject = "Kenya trip enquiry | Voyageon Tours";
export const undecided = "I haven’t decided yet";
export const timings = ["I know my dates", "I have a rough idea", "Suggest dates for me"];
export const parties = ["Solo", "Couple", "Family", "Friends"];
export const maxTravellersPerAgeGroup = 999;
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const budgetFormat = new Intl.NumberFormat("en-US");

function shortText(value, max) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max && !/[\r\n]/.test(value);
}

function dateValid(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

export function validEnquiry(q) {
  if (!q || !(q.destination === undecided || destinations.some(d => d.name === q.destination))) return false;
  if (!timings.includes(q.timing) || !parties.includes(q.party)) return false;
  if (q.timing === timings[0] && !(dateValid(q.start) && dateValid(q.end) && q.end >= q.start)) return false;
  if (q.timing === timings[1] && !validTravelWindow(q)) return false;
  if (![q.adults, q.teens, q.children].every(n => Number.isSafeInteger(n) && n >= 0 && n <= maxTravellersPerAgeGroup)) return false;
  if (q.adults < 1 || (q.party !== "Family" && (q.teens || q.children))) return false;
  if ((q.party === "Solo" && q.adults !== 1) || (q.party === "Couple" && q.adults !== 2) || (q.party === "Friends" && q.adults < 2)) return false;
  if (q.budgetUsd != null && (!Number.isSafeInteger(q.budgetUsd) || q.budgetUsd < 1)) return false;
  return shortText(q.first, 100) && shortText(q.last, 100) && shortText(q.email, 254) &&
    /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(q.email) && (q.phone === "" || shortText(q.phone, 50));
}

function validTravelWindow(q) {
  if (!Array.isArray(q.months)) return shortText(q.window, 160);
  if (q.flexibleYear !== null) {
    return q.months.length === 0 && Number.isInteger(q.flexibleYear) && q.flexibleYear >= 1000 && q.flexibleYear <= 9999;
  }
  return q.months.length > 0 && q.months.every(month => typeof month === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month));
}

function travelWindow(q) {
  if (!Array.isArray(q.months)) return q.window;
  if (q.flexibleYear !== null) return "Any month in " + q.flexibleYear;
  return q.months.map(month => monthFormat.format(new Date(month + "-01T12:00:00Z"))).join(", ");
}

export function emailBody(q) {
  const dates = q.timing === timings[0] ? q.start + " to " + q.end : q.timing === timings[1] ? travelWindow(q) : q.timing;
  return [
    "Destination: " + q.destination, "Travel timing: " + dates,
    "Travelling as: " + q.party, `Adults: ${q.adults} · Teenagers: ${q.teens} · Children: ${q.children}`,
    "Estimated group budget: " + (q.budgetUsd == null ? "Undecided" : "USD " + budgetFormat.format(q.budgetUsd)),
    "", "Name: " + q.first + " " + q.last, "Email: " + q.email,
    ...(q.phone ? ["Phone: " + q.phone] : []),
  ].join("\n");
}
