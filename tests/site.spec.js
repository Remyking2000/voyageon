import { expect, test } from "@playwright/test";
import { pages } from "../scripts/pages.mjs";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const choice = (page, name) => page.getByRole("radio", { name, exact: true });
const advance = page => button(page, "Continue").click();

test.beforeEach(async ({ page }) => {
  page.on("pageerror", error => { throw error; });
});

test("production pages have readable headings, local fonts, working images and responsive widths", async ({ page }) => {
  test.setTimeout(150_000);
  for (const path of pages) {
    const response = await page.goto("/" + path);
    expect(response.status(), path).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    if (path !== "enquire.html") await expect(page.locator(".menu-toggle")).not.toHaveAttribute("hidden");
    const invalid = await page.evaluate(async () => {
      await document.fonts.ready;
      const failures = [];
      const loaded = [...document.fonts].filter(f => f.status === "loaded").map(f => f.family);
      for (const family of ["Forum", "Inter"]) if (!loaded.includes(family)) failures.push(family);
      await Promise.all(Array.from(document.images, async img => {
        img.loading = "eager";
        try { await img.decode(); } catch { failures.push(img.src); }
      }));
      return failures;
    });
    expect(invalid, path).toEqual([]);
    for (const [width, height] of [[320, 640], [768, 1024], [1121, 720], [1920, 1080], [3440, 1440], [3840, 2160]]) {
      await page.setViewportSize({ width, height });
      const overflow = await page.evaluate(() => {
        const bad = [];
        if (document.documentElement.scrollWidth > innerWidth) bad.push("document");
        for (const node of document.querySelectorAll("h1,h2,h3,.button,.brand,.enquiry-options label,#primary-nav")) {
          const box = node.getBoundingClientRect();
          if (node.clientWidth && (box.left < -1 || box.right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 3)) {
            bad.push(node.className || node.tagName);
          }
        }
        return bad;
      });
      expect(overflow, path + " at " + width).toEqual([]);
    }
  }
});

test("mobile navigation, destination picker and keyboard map controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = button(page, "Menu");
  await menu.click();
  await page.locator(".destination-menu summary").click();
  await expect(page.locator(".destination-options")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".destination-options")).toBeHidden();
  await page.locator("#primary-nav .destination-nav > a").click();
  await page.getByLabel("Choose a destination").selectOption("lamu");
  await expect(page.locator(".atlas-card h2")).toHaveText("Lamu");
  await button(page, "Enlarge map").click();
  await expect(button(page, "Fit map")).toBeVisible();
  await page.locator('[data-place="tsavo"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".atlas-picker select")).toHaveValue("tsavo");
  await page.locator(".atlas-card a").click();
  await expect(page).toHaveURL(/tsavo\.html/);
});

test("scene controls respect motion preferences, visibility and manual pause", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero-video")).toHaveCount(0);
  await button(page, "Next scene").click();
  await expect(page.locator(".photo-caption")).toContainText("Maasai Mara");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await button(page, "Play scenes").click();
  await expect(page.locator(".hero-video")).toHaveCount(1);
  await button(page, "Pause scenes").click();
  await expect(page.locator(".hero-video")).toHaveJSProperty("paused", true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".hero-video")).toHaveCount(0);
  await page.locator(".hero-explore").click();
  await expect(page.locator(".atlas-map")).toBeVisible();
});

test("phone enquiry carries a destination, edits dates and recovers from a delivery error", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const requests = [];
  await page.route("**/api/enquiry", route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({ status: requests.length === 1 ? 503 : 200, json: { sent: requests.length > 1 } });
  });
  await page.goto("/destinations/maasai-mara.html");
  await page.getByRole("link", { name: "Plan this trip" }).click();
  await expect(choice(page, "Maasai Mara")).toBeChecked();
  await advance(page);
  await choice(page, "I know my dates").click();
  await button(page, "Next month").click();
  await page.locator(".calendar-grid").first().locator("button").nth(3).click();
  await expect(button(page, "Continue")).toBeDisabled();
  await page.locator(".calendar-grid").first().locator("button").nth(10).click();
  await advance(page);
  await choice(page, "Family").click();
  await button(page, "Increase teenagers").click();
  await button(page, "Increase children").click();
  await button(page, "Edit Travel dates").click();
  await expect(page.locator(".calendar-day[aria-pressed=true]")).toHaveCount(2);
  await advance(page);
  await advance(page);
  await button(page, "Increase budget by 500 USD").click();
  await page.locator("#estimated-budget").fill("4800");
  await advance(page);
  await page.getByLabel("First name").fill("Test");
  await page.getByLabel("Surname").fill("Traveller");
  await page.getByLabel("Email", { exact: true }).fill("traveller@example.com");
  await page.locator(".phone-country").click();
  await page.getByRole("searchbox").fill("kenya");
  await page.locator(".phone-country-results button").click();
  await page.locator("#enquiry-phone").fill("712345678");
  await button(page, "Send enquiry").click();
  await expect(page.getByRole("alert")).toContainText("try again");
  await button(page, "Send enquiry").click();
  await expect(page.locator("h1")).toContainText("on its way");
  expect(requests).toHaveLength(2);
  expect(requests[0]).toEqual(requests[1]);
  expect(requests[0]).toMatchObject({ destination: "Maasai Mara", budgetUsd: 4800, adults: 2, teens: 1, children: 1, phone: expect.stringMatching(/^\+254/) });
});

test("flexible months, traveller minimums and undecided budget", async ({ page }) => {
  await page.goto("/enquire.html");
  await choice(page, "Amboseli").click();
  await advance(page);
  await choice(page, "I have a rough idea").click();
  await button(page, "Next year").click();
  const months = page.locator(".rough-months button");
  await months.nth(1).click();
  await months.nth(3).click();
  await expect(page.locator(".rough-months [aria-pressed=true]")).toHaveCount(2);
  await months.first().click();
  await expect(page.locator(".rough-months [aria-pressed=true]")).toHaveCount(1);
  await advance(page);
  await choice(page, "Friends").click();
  await expect(button(page, "Decrease adults")).toBeDisabled();
  await advance(page);
  await page.getByRole("checkbox").check();
  await expect(page.locator("#estimated-budget")).toBeDisabled();
  await advance(page);
  await expect(page.locator("#enquiry-phone")).toBeVisible();
});
