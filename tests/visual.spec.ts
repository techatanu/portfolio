import { expect, test, type Page } from "@playwright/test";
import { cardArt, contact, manifesto, profile, projects, quickView, timeline } from "../content/data";

test.describe.configure({ mode: "parallel" });

const widths = [360, 768, 1440];
const heightFor = (width: number) => (width < 768 ? 800 : 900);
const gallery = projects.filter((p) => !p.featured);

/** Collects console errors and page errors; assert it is empty at the end of a test. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo({ left: 200, behavior: "instant" });
    return window.scrollX;
  });

async function openHome(page: Page, width = 1440, height = heightFor(width)) {
  await page.setViewportSize({ width, height });
  await page.goto("/");
  await expect(page.locator("html[data-motion]")).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
}

const jump = (page: Page, y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);

for (const width of widths) {
  test(`home: recruiter essentials above the fold @ ${width}px`, async ({ page }) => {
    const errors = watchErrors(page);
    await openHome(page, width);
    await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeAttached();
    await expect(page.locator(".tiles")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".status")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".status")).toHaveAttribute("href", `mailto:${profile.email}`);
    for (const id of ["about", "work", "contact"]) await expect(page.locator(`section#${id} h2`)).toBeAttached();
    expect(await sidewaysOverflow(page)).toBe(0);
    await expect(page.getByText("TODO(atanu)")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test(`quick view: identity, projects, experience, contact @ ${width}px`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height: heightFor(width) });
    await page.goto("/quick/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(profile.name);
    for (const slug of quickView.topProjects) {
      await expect(page.locator(`a[href="/projects/${slug}/"]`).first()).toBeAttached();
    }
    for (const t of timeline) await expect(page.getByRole("heading", { name: t.title })).toBeAttached();
    for (const m of manifesto) await expect(page.getByText(m.text)).toBeAttached();
    await expect(page.getByText("TODO(atanu)")).toHaveCount(0);
    expect(await sidewaysOverflow(page)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test("home: every gallery project is there with its links", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("[data-card]")).toHaveCount(gallery.length);
  for (const p of gallery) {
    const card = page.locator("[data-card]", { has: page.getByRole("heading", { name: p.title, exact: true }) });
    await expect(card.locator(`a[href="/projects/${p.slug}/"]`)).toHaveCount(1);
    await expect(card.locator(`a[href="${p.repo}"]`)).toHaveCount(1);
    await expect(card.locator("a", { hasText: "live demo" })).toHaveCount(p.live ? 1 : 0);
  }
  // Accuracy is never shown without the macro F1.
  const infant = page.locator(".card-bubble");
  await expect(infant).toContainText("78.6%");
  await expect(infant).toContainText("38.1% macro F1");
});

test("gallery pins and travels from the first card to the last", async ({ page }) => {
  await openHome(page);
  const g = page.locator("[data-gallery]");
  await expect(g).toHaveAttribute("data-mode", "pin");
  const box = await g.evaluate((el) => ({ top: el.getBoundingClientRect().top + scrollY, height: el.clientHeight }));
  await jump(page, box.top);
  await expect(page.locator("[data-card]").first()).toBeInViewport({ ratio: 0.9 });
  await jump(page, box.top + box.height - 900);
  await expect(page.locator("[data-card]").last()).toBeInViewport({ ratio: 0.9 });
});

test("gallery falls back to a grid on short screens and a deck on phones", async ({ page }) => {
  await openHome(page, 1200, 600);
  await expect(page.locator("[data-gallery]")).toHaveAttribute("data-mode", "grid");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("[data-gallery]")).toHaveAttribute("data-mode", "deck");
});

test("keyboard: skip link, and focusing an off-screen card scrolls to it", async ({ page }) => {
  await openHome(page);
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await expect(page.locator(".skip-link")).toBeInViewport();
  const seen = new Set<number>();
  for (let i = 0; i < 60 && seen.size < gallery.length; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(80); // the gallery moves on the next frame
    const at = await page.evaluate(() => {
      const slot = document.activeElement?.closest("[data-card]");
      if (!slot) return -1;
      const b = document.activeElement!.getBoundingClientRect();
      const visible = b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight;
      return visible ? [...document.querySelectorAll("[data-card]")].indexOf(slot) : -2;
    });
    expect(at, "focused card link is on screen").not.toBe(-2);
    if (at >= 0) seen.add(at);
  }
  expect(seen.size).toBe(gallery.length);
});

test("theme: switches, persists, and is applied before paint", async ({ page }) => {
  const errors = watchErrors(page);
  await openHome(page);
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.locator(".nav-theme").click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f2efe6");
  await page.goto("/quick/", { waitUntil: "commit" });
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f2efe6");
  expect(errors).toEqual([]);
});

test("Sentinel toggle, copy email and résumé download work", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openHome(page, 390, 844);
  const toggle = page.getByRole("switch", { name: cardArt.sentinel.toggle });
  await expect(page.locator(".term-status")).toHaveText(cardArt.sentinel.waiting);
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.locator(".term-status")).toHaveText(cardArt.sentinel.approved);
  await toggle.click();
  await expect(page.locator(".term-status")).toHaveText(cardArt.sentinel.waiting);

  await page.getByRole("button", { name: contact.copyLabel }).click();
  await expect(page.getByRole("button", { name: contact.copiedLabel })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email);

  const download = page.waitForEvent("download");
  await page.locator(".nav-resume").click();
  expect((await download).suggestedFilename()).toBe(profile.resumeFileName);
});

test("reduced motion: no pinning, no cursor extras, nothing hidden", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await openHome(page);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "calm");
  await expect(page.locator("[data-gallery]")).toHaveAttribute("data-mode", "grid");
  await expect(page.locator(".cursor-label")).toHaveCount(0);
  const hidden = await page
    .locator(".letter, .sticker, .word, .receipt-line")
    .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
  expect(hidden).toBe(0);
  const before = await page.locator(".tape-track").first().getAttribute("style");
  await page.waitForTimeout(300);
  expect(await page.locator(".tape-track").first().getAttribute("style")).toBe(before);
  await context.close();
});

/** Text whose contrast with the nearest solid background is below WCAG AA (4.5, or 3 for large text). */
const lowContrast = (page: Page) =>
  page.evaluate(() => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (css: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data];
    };
    const lum = ([r, g, b]: number[]) =>
      [r, g, b]
        .map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const bad = new Set<string>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement!;
      const text = walker.currentNode.textContent!.trim();
      if (!text || el.closest("script, style, .ghost, .sr-only, .skip-link, .burst")) continue;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || !el.getClientRects().length) continue;
      let bg = rgba(getComputedStyle(document.documentElement).backgroundColor);
      for (let n: Element | null = el; n; n = n.parentElement) {
        const c = rgba(getComputedStyle(n).backgroundColor);
        if (c[3] === 255) {
          bg = c;
          break;
        }
      }
      const [a, b] = [lum(rgba(style.color)), lum(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const size = parseFloat(style.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) bad.add(`${ratio.toFixed(2)} "${text.slice(0, 30)}" <${el.className}>`);
    }
    return [...bad];
  });

for (const theme of ["dark", "light"] as const) {
  test(`text contrast meets AA: ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // everything settled and visible
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    for (const path of ["/", "/quick/", `/projects/${projects[0].slug}/`, "/projects/meditrack/"]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(await lowContrast(page), path).toEqual([]);
    }
  });
}

test("without JavaScript everything is readable", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".sticker").last()).toHaveCSS("opacity", "1");
  await expect(page.locator(".word").last()).toHaveCSS("opacity", "1");
  await expect(page.locator(".title .letter").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".receipt-total")).toHaveCSS("clip-path", "none");
  await context.close();
});

test("every project has a case study page", async ({ page }) => {
  for (const project of projects) {
    await page.goto(`/projects/${project.slug}/`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(project.title);
    await expect(page.locator(`a[href="${project.repo}"]`).first()).toBeAttached();
    await expect(page.getByText("TODO(atanu)")).toHaveCount(0);
  }
});

// Screenshots for reviewing by eye: test-results/screens/<theme>-<width>-<stop>.png
for (const theme of ["dark", "light"] as const) {
  for (const width of [360, 768, 1440, 1920]) {
    test(`screenshots: ${theme} @ ${width}px`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await openHome(page, width, width === 1920 ? 1080 : heightFor(width));
      await page.waitForTimeout(1200); // entrance
      const shot = (name: string) => page.screenshot({ path: `test-results/screens/${theme}-${width}-${name}.png` });
      await shot("0-home");
      const stops: [string, string, number][] = [
        ["1-about", "#about", 0],
        ["2-feature", ".feature", 0],
        ["3-gallery-start", "[data-gallery]", 0],
        ["4-gallery-mid", "[data-gallery]", 0.5],
        ["5-gallery-end", "[data-gallery]", 1],
        ["6-contact", "#contact", 0],
        ["7-foot", ".foot", 0],
      ];
      for (const [name, selector, part] of stops) {
        // Step there, so scroll-linked reveals run as they would for a person.
        await page.evaluate(
          async ([sel, p]) => {
            const el = document.querySelector<HTMLElement>(sel as string)!;
            const b = el.getBoundingClientRect();
            const to = b.top + scrollY - 20 + (p as number) * Math.max(0, b.height - innerHeight + 20);
            const from = scrollY;
            for (let i = 1; i <= 8; i++) {
              window.scrollTo({ top: from + ((to - from) * i) / 8, behavior: "instant" });
              await new Promise((r) => requestAnimationFrame(r));
            }
          },
          [selector, part] as const,
        );
        await page.waitForTimeout(900);
        await shot(name);
      }
    });

    test(`screenshots: calm pages, ${theme} @ ${width}px`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.setViewportSize({ width, height: heightFor(width) });
      for (const [name, path] of [
        ["quick", "/quick/"],
        ["case", `/projects/${projects[0].slug}/`],
      ]) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `test-results/screens/page-${theme}-${width}-${name}.png`, fullPage: true });
      }
    });
  }
}
