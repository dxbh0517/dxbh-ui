import { expect, test, type Page } from "@playwright/test";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test("catalog lists components and foundations", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Components you install, then own." })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "LLM.txt" })).toBeVisible();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "LLM.txt" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Copy Button/ })).toBeVisible();
  await expect(page.getByText("@dxbh-ui/spring")).toBeVisible();
  expect(errors).toEqual([]);
});

test("hero field picks the component the install command copies", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  const picker = page.getByRole("radiogroup", { name: "Pick a component" });
  await expect(picker.getByRole("radio", { name: "Copy Button" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("npx shadcn@latest add @dxbh-ui/copy-button", { exact: true })).toBeVisible();

  await picker.getByRole("radio", { name: "Countdown" }).click();
  await expect(picker.getByRole("radio", { name: "Countdown" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("npx shadcn@latest add @dxbh-ui/countdown", { exact: true })).toBeVisible();

  await page.keyboard.press("ArrowDown");
  await expect(picker.getByRole("radio", { name: "Data Table" })).toBeFocused();
  await expect(page.getByText("npx shadcn@latest add @dxbh-ui/data-table", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("llms.txt and LLM.txt alias are served", async ({ request }) => {
  for (const path of ["/llms.txt", "/LLM.txt"]) {
    const res = await request.get(path);
    expect(res.ok(), path).toBe(true);
    const body = await res.text();
    expect(body.startsWith("# dxbh-ui\n")).toBe(true);
    expect(body).toContain("npx shadcn@latest add @dxbh-ui/copy-button");
  }
});

test("copy-button docs page renders a working demo", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = collectErrors(page);
  await page.goto("/docs/copy-button");
  await expect(page.getByRole("heading", { level: 1, name: "Copy Button" })).toBeVisible();

  const preview = page.getByRole("region", { name: "Copy Button preview" });
  await preview.getByRole("button", { name: "Copy" }).first().click();
  await expect(preview.getByRole("status").first()).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npx shadcn@latest add @dxbh-ui/copy-button");

  await expect(page.getByRole("tab", { name: "Namespace" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("npx shadcn@latest add @dxbh-ui/copy-button").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("registry JSON is served", async ({ request }) => {
  const res = await request.get("/r/copy-button.json");
  expect(res.ok()).toBe(true);
  const item = await res.json();
  expect(item.name).toBe("copy-button");
  expect(item.files[0].content).toContain("export function CopyButton");
});

test("no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/docs/copy-button", "/docs/polish"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("chrome and hero line up and stay reachable from phone to 2560px", async ({ page }) => {
  for (const width of [390, 768, 1280, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link", { name: "Docs" }), `${width}`).toBeVisible();
    await expect(page.locator(".hero-brand"), `${width}`).toHaveText("dxbh-ui");

    const lefts = await page.evaluate(() =>
      ["header .site-container", ".home-hero .site-container", "footer .site-container"].map((q) => {
        const el = document.querySelector(q)!;
        return Math.round(el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft));
      }),
    );
    expect(new Set(lefts).size, `${width}: ${lefts.join(",")}`).toBe(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${width}`).toBeLessThanOrEqual(0);
  }
});
