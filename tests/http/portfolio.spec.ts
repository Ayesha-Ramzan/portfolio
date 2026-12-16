import { expect, test } from "@playwright/test";
import { assistant, certificates, faqs, profile, projectsInOrder } from "../../src/data/profile";

test("desktop menu, project filters, detail links and theme survive navigation and reload", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().startsWith("http://127.0.0.1:3210")) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("requestfailed", (request) => {
    const error = request.failure()?.errorText;
    if (error !== "net::ERR_ABORTED") errors.push(`${error} ${request.url()}`);
  });

  await page.goto("/about");
  await page.getByRole("button", { name: "Dark theme" }).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.getByRole("link", { name: /^\d+ Projects$/ }).click();
  await expect(page).toHaveURL("/projects");
  await expect(menu).toBeHidden();
  const project = projectsInOrder.find(({ slug }) => slug === "agent-theatre")!;
  const filters = page.getByRole("tablist", { name: "Filter projects" });
  await filters.getByRole("tab", { name: /^Developer Tools/ }).click();
  await expect(filters.getByRole("tab", { selected: true })).toContainText("Developer Tools");
  const cards = page.getByRole("main").locator('a[href^="/projects/"]:visible');
  await expect(cards).toHaveCount(projectsInOrder.filter(({ category }) => category === project.category).length);
  await cards.filter({ hasText: project.name }).click();
  await expect(page.getByRole("heading", { name: project.name, exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: `${project.name} screenshot`, exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("heading", { name: project.name, exact: true })).toBeVisible();
  await page.getByRole("navigation", { name: "More projects" }).getByRole("link", { name: /^Next/ }).click();
  await expect(page).not.toHaveURL(`/projects/${project.slug}`);
  expect(errors).toEqual([]);
});

test("certificate filters and keyboard navigation stay within the selected platform", async ({ page }) => {
  await page.goto("/certificates");
  const visibleCerts = certificates.filter(({ platform }) => platform === "Innovista");
  await page.getByRole("tab", { name: /^Innovista/ }).click();
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(cards).toHaveCount(visibleCerts.length);
  const firstCertificate = page.getByRole("button", { name: new RegExp(visibleCerts[0].title) });
  await firstCertificate.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(visibleCerts[0].title);
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toHaveAccessibleName(visibleCerts.at(-1)!.title);
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAccessibleName(visibleCerts[0].title);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(firstCertificate).toBeFocused();
});

test("standalone pages expose one visible main heading", async ({ page }) => {
  for (const path of ["/education", "/experience", "/skills", "/services", "/contact"]) {
    await page.goto(path);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 }), path).toHaveCount(1);
  }
});

test("reduced-motion home section link preserves the URL fragment and browser history", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto("/");
  await page.getByRole("link", { name: /Scroll to explore/ }).click();
  await expect(page).toHaveURL("/#about");
  await page.goBack();
  await expect(page).toHaveURL("/");
});

test("mobile visitors can reveal the face and open the navigation menu", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await context.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
    const page = await context.newPage();
    await page.goto("/");
    const robot = page.locator("#robot-home");
    await robot.getByRole("button", { name: "Reveal her face" }).tap();
    const revealed = robot.getByRole("button", { name: "Show the android again" });
    await expect(revealed).toHaveAttribute("aria-pressed", "true");
    await revealed.tap();
    await expect(robot.getByRole("button", { name: "Reveal her face" })).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Open menu" }).tap();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: /Contact/ }).tap();
    await expect(page).toHaveURL("/contact");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } finally {
    await context.close();
  }
});

test("contact validates inputs, keeps the draft on failure and sends from the page", async ({ page }) => {
  const requests: { body: unknown; id: string | undefined }[] = [];
  await page.route("**/api/contact", async (route) => {
    const request = route.request();
    expect(request.method()).toBe("POST");
    requests.push({ body: request.postDataJSON(), id: request.headers()["idempotency-key"] });
    if (requests.length === 1) {
      await route.fulfill({ status: 502, json: { error: "Could not send your message. Please try again." } });
    } else {
      await route.fulfill({ status: 204 });
    }
  });
  await page.goto("/contact");
  const name = page.getByRole("textbox", { name: /Your name/ });
  const email = page.getByRole("textbox", { name: /Email/ });
  const message = page.getByRole("textbox", { name: /Message/ });
  const submit = page.getByRole("button", { name: "Send" });
  await submit.click();
  await expect(name).toBeFocused();
  await name.fill("QA & Co");
  await email.fill("invalid");
  await message.fill("   ");
  await submit.click();
  await expect(email).toBeFocused();
  await email.fill("qa@example.test");
  await submit.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Enter your name and a message");
  await message.fill("Hi! Can we discuss A&B?");
  await page.getByLabel("Reason").selectOption("Web app");
  await page.getByRole("button", { name: "$4k+" }).click();
  await expect(page.getByRole("button", { name: "$4k+" })).toHaveAttribute("aria-pressed", "true");

  expect(requests).toHaveLength(0);
  await submit.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Could not send your message");
  await expect(message).toHaveValue("Hi! Can we discuss A&B?");
  await expect(page.getByRole("button", { name: "$4k+" })).toHaveAttribute("aria-pressed", "true");
  await submit.click();
  await expect(page.getByText("Your message was sent.")).toBeVisible();
  await expect(page).toHaveURL("/contact");
  await expect(name).toHaveValue("");
  await expect(message).toHaveValue("");
  await expect(page.getByRole("button", { name: "Not sure yet" })).toHaveAttribute("aria-pressed", "true");
  expect(requests).toHaveLength(2);
  expect(requests[0].id).toBeTruthy();
  expect(requests[1]).toEqual(requests[0]);
  expect(requests[0].body).toEqual({
    name: "QA & Co",
    email: "qa@example.test",
    reason: "Web app",
    budget: "$4k+",
    subject: "",
    message: "Hi! Can we discuss A&B?",
  });
});

test("clipboard errors are visible and do not raise an unhandled rejection", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
    });
  });
  await page.goto("/contact");
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("status")).toContainText("Could not copy");

  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto("/");
  const stack = page.locator("#certificates");
  await stack.getByRole("tab", { name: /^Innovista/ }).click();
  await stack.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(stack.getByRole("status")).toHaveText("Could not copy credential ID");
  await stack.getByRole("button", { name: "Next certificate" }).click();
  await expect(stack.getByRole("status")).toBeHidden();
  expect(errors).toEqual([]);
});

test("service FAQ expands one answer and opens chat from its call to action", async ({ page }) => {
  await page.goto("/services");
  const first = page.getByRole("button", { name: faqs[0].q, exact: true });
  const second = page.getByRole("button", { name: faqs[1].q, exact: true });
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await second.click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(faqs[1].a, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Still curious\? Ask Aira/ }).click();
  await expect(page.getByRole("dialog", { name: "Chat with Aira" })).toBeVisible();
});

test("chat opens by keyboard and sends a real offline reply", async ({ page }) => {
  await page.goto("/about");
  const dialog = page.getByRole("dialog", { name: "Chat with Aira" });
  const launcher = page.getByRole("button", { name: "Ask Aira" });
  await launcher.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Your message" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(launcher).toBeFocused();
  await page.keyboard.press("/");
  await expect(dialog.getByText(assistant.greeting)).toBeVisible();
  const message = dialog.getByRole("textbox", { name: "Your message" });
  const send = dialog.getByRole("button", { name: "Send" });
  await expect(send).toBeDisabled();
  await message.fill("  ");
  await expect(send).toBeDisabled();
  await message.fill("How can I contact Ayesha?");
  await message.press("Enter");
  await expect(dialog.getByText(profile.email, { exact: false })).toBeVisible();
  await expect(message).toBeEmpty();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Ask Aira" }).click();
  await expect(dialog.getByText("How can I contact Ayesha?")).toBeVisible();
});

test("chat shows loading, recovers from empty and rate-limited replies, and retries", async ({ page }) => {
  let releaseEmptyResponse!: () => void;
  const pending = new Promise<void>((resolve) => { releaseEmptyResponse = resolve; });
  await page.route("**/api/chat", async (route) => {
    const { messages } = route.request().postDataJSON();
    switch (messages.at(-1).text) {
      case "Empty reply":
        await pending;
        await route.fulfill({ status: 200, body: "" });
        break;
      case "Rate limit":
        await route.fulfill({ status: 429, body: "Please wait a minute and try again." });
        break;
      default:
        await route.fulfill({ status: 200, body: "Reply after retry." });
    }
  });
  await page.goto("/about");
  await page.getByRole("button", { name: "Ask Aira" }).click();
  const dialog = page.getByRole("dialog", { name: "Chat with Aira" });
  const message = dialog.getByRole("textbox", { name: "Your message" });
  const send = dialog.getByRole("button", { name: "Send" });
  await message.fill("Empty reply");
  await send.click();
  await message.fill("Rate limit");
  await expect(send).toBeDisabled();
  await expect(dialog.getByRole("status", { name: "Aira is thinking" })).toBeVisible();
  releaseEmptyResponse();
  await expect(dialog.getByText(/couldn't reach my brain/)).toBeVisible();
  await send.click();
  await expect(dialog.getByText("Please wait a minute and try again.")).toBeVisible();
  await message.fill("Retry");
  await send.click();
  await expect(dialog.getByText("Reply after retry.")).toBeVisible();
});
