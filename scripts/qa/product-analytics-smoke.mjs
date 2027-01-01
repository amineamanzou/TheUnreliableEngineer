import { existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { chromium } from "playwright-core";

const pageUrl = process.env.PRODUCT_ANALYTICS_QA_URL ?? "http://127.0.0.1:4321/";
const endpointOrigin = "https://eu.i.posthog.com";
const timeout = 20_000;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitFor(predicate, message) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(message);
}

const playwrightExecutablePath = chromium.executablePath();
const relative = playwrightExecutablePath.match(/(?:^|\/)(chromium-\d+\/.*)$/)?.[1];
const candidates = [
  process.env.CHROME_PATH,
  relative && process.env.HOME ? `${process.env.HOME}/Library/Caches/ms-playwright/${relative}` : undefined,
  relative && process.env.HOME ? `${process.env.HOME}/.cache/ms-playwright/${relative}` : undefined,
  playwrightExecutablePath,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const executablePath = candidates.find(existsSync);
assert(executablePath, `Chrome executable not found; checked ${candidates.join(", ")}`);

const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });

async function installEndpointRoute(page, records) {
  await page.route(`${endpointOrigin}/**`, async (route) => {
    const request = route.request();
    const body = request.postDataBuffer() ?? Buffer.alloc(0);
    const decodedBody = body[0] === 0x1f && body[1] === 0x8b ? gunzipSync(body).toString("utf8") : body.toString("utf8");
    records.push({ method: request.method(), url: request.url(), body: decodedBody, headers: request.headers() });
    const cors = {
      "access-control-allow-origin": new URL(pageUrl).origin,
      "access-control-allow-methods": "POST, OPTIONS, GET",
      "access-control-allow-headers": "content-type",
    };
    if (request.method() === "OPTIONS") await route.fulfill({ status: 204, headers: cors, body: "" });
    else await route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "{}" });
  });
}

try {
  const browserUserAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
  const context = await browser.newContext({ userAgent: browserUserAgent });
  await context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "webdriver", { configurable: true, get: () => false });
  });
  const page = await context.newPage();
  const requests = [];
  const scriptRequests = [];
  const pageErrors = [];
  const consoleMessages = [];
  const allRequests = [];
  page.on("request", (request) => {
    allRequests.push(`${request.method()} ${request.url()}`);
    if (request.resourceType() === "script") scriptRequests.push(request.url());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => consoleMessages.push(`${message.type()}: ${message.text()}`));
  await installEndpointRoute(page, requests);

  await page.goto(`${pageUrl}?utm_source=linkedin&utm_campaign=p2-qa&email=secret@example.test#private`, { waitUntil: "networkidle", timeout });
  const panel = page.locator("[data-privacy-panel]");
  await panel.waitFor({ state: "visible", timeout });
  const combined = await page.locator("[data-rum-consent]").count() === 1;
  assert(await panel.locator("input:checked").count() === 0, "A measurement was selected by default");
  assert(await panel.locator("input[type=checkbox]").count() === (combined ? 2 : 1), "Incorrect measurement choices");
  await panel.locator("[data-privacy-close]").click();
  assert(await page.locator('[role="dialog"]:visible').count() === 0, "Another prompt opened after closing");
  await page.locator("[data-privacy-settings]").click();
  await page.keyboard.press("Escape");
  assert(await panel.isHidden(), "Escape did not dismiss privacy settings");
  await page.locator("[data-privacy-settings]").click();
  assert(requests.length === 0, "PostHog endpoint contacted before consent");
  assert(!scriptRequests.some((url) => url.includes("module.no-external")), "PostHog SDK chunk loaded before consent");
  assert(!(await context.cookies()).some((cookie) => cookie.name.startsWith("ph_")), "PostHog cookie created before consent");

  await page.locator("[data-analytics-choice]").check();
  await page.locator("[data-privacy-save]").click();
  assert(await panel.isHidden(), "Saving opened a second consent prompt");
  await waitFor(() => scriptRequests.some((url) => url.includes("module.no-external")), "PostHog SDK chunk did not load after consent");
  await page.waitForTimeout(1500);
  if (!requests.some((request) => request.method === "POST")) {
    const storage = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])));
    throw new Error(`PostHog did not receive the manual pageview: ${JSON.stringify({ requests, pageErrors, consoleMessages, storage, allRequests })}`);
  }

  await page.evaluate(() => {
    document.querySelector("[data-analytics-cta-id='view_offers']")?.addEventListener("click", (event) => event.preventDefault(), { once: true });
  });
  const requestsBeforeClick = requests.filter((request) => request.method === "POST").length;
  await page.locator("[data-analytics-placement='hero'][data-analytics-cta-id='view_offers']").click();
  await waitFor(
    () => requests.filter((request) => request.method === "POST").length === requestsBeforeClick + 1,
    "One CTA click did not emit exactly one additional request",
  );

  await page.evaluate(() => {
    document.querySelector("[data-analytics-cta-id='view_offer'][data-analytics-offer-id='positioning_review']")
      ?.addEventListener("click", (event) => event.preventDefault(), { once: true });
  });
  const requestsBeforeOfferSelection = requests.filter((request) => request.method === "POST").length;
  await page.locator("[data-analytics-cta-id='view_offer'][data-analytics-offer-id='positioning_review']").click();
  await waitFor(
    () => requests.filter((request) => request.method === "POST").length === requestsBeforeOfferSelection + 1,
    "One offer selection did not emit exactly one additional request",
  );

  const offerPages = [
    ["offres/bilan-positionnement-freelance/", "positioning_review", "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ1Rytny_Yre1wqvKXrSGN_RYY0tREhg1hLmzpKEX8m10n6R3KuWu8bC04wH68DVLp9ZnTJD2Sub", "Réserver un appel de cadrage"],
    ["offres/suivi-progression-tech/", "tech_progression", "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ0NZJrE96yGmfPFONgZzpAQv0CUuGIqDK2qzuy8g25PULTwAMHJTLu-ZT1Ke_mkXsIt5EjSWYAG", "Planifier le premier échange"],
    ["offres/etude-de-cas-tech/", "tech_case_study", "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ3B5zabC1lnStSQv7F1_0yShTT7d3Pkduw76XFOksfUSpF_f9QRNcfLdHIYMaZbCso9B4uNq-f5", "Proposer mon étude de cas"],
  ];
  for (const [path, offerId, bookingUrl, bookingLabel] of offerPages) {
    const requestsBeforeOfferPage = requests.filter((request) => request.method === "POST").length;
    await page.goto(new URL(path, pageUrl).toString(), { waitUntil: "networkidle", timeout });
    await waitFor(
      () => requests.filter((request) => request.method === "POST").length > requestsBeforeOfferPage,
      `Offer pageview was not emitted for ${offerId}`,
    );
    for (const placement of ["offer_hero", "offer_closing"]) {
      const bookingCta = page.locator(
        `[data-analytics-placement='${placement}'][data-analytics-cta-id='book_offer'][data-analytics-offer-id='${offerId}']`,
      );
      assert(await bookingCta.getAttribute("href") === bookingUrl, `Unexpected Calendar URL for ${offerId} at ${placement}`);
      assert((await bookingCta.textContent())?.trim() === bookingLabel, `Unexpected booking label for ${offerId} at ${placement}`);
      await page.evaluate(({ currentOfferId, currentPlacement }) => {
        const cta = document.querySelector(
          `[data-analytics-placement='${currentPlacement}'][data-analytics-cta-id='book_offer'][data-analytics-offer-id='${currentOfferId}']`,
        );
        cta?.setAttribute("href", "https://calendar.google.com/calendar/appointments/schedules/private-test-url");
        cta?.addEventListener("click", (event) => event.preventDefault(), { once: true });
      }, { currentOfferId: offerId, currentPlacement: placement });
      const requestsBeforeOfferBooking = requests.filter((request) => request.method === "POST").length;
      await page.locator(
        `[data-analytics-placement='${placement}'][data-analytics-cta-id='book_offer'][data-analytics-offer-id='${offerId}']`,
      ).click();
      await waitFor(
        () => requests.filter((request) => request.method === "POST").length === requestsBeforeOfferBooking + 1,
        `Offer booking did not emit exactly one event for ${offerId} at ${placement}`,
      );
    }

    const requestsBeforeInvalidBooking = requests.filter((request) => request.method === "POST").length;
    await page.evaluate(() => {
      const invalidCta = document.createElement("button");
      invalidCta.dataset.analyticsEvent = "site.cta_click";
      invalidCta.dataset.analyticsPlacement = "offer_hero";
      invalidCta.dataset.analyticsCtaId = "book_offer";
      document.body.append(invalidCta);
      invalidCta.click();
      invalidCta.remove();
    });
    await page.waitForTimeout(250);
    assert(
      requests.filter((request) => request.method === "POST").length === requestsBeforeInvalidBooking,
      `book_offer without offer_id emitted an event for ${offerId}`,
    );

    await page.evaluate((currentOfferId) => {
      const invalidPlacementCta = document.createElement("button");
      invalidPlacementCta.dataset.analyticsEvent = "site.cta_click";
      invalidPlacementCta.dataset.analyticsPlacement = "footer";
      invalidPlacementCta.dataset.analyticsCtaId = "book_offer";
      invalidPlacementCta.dataset.analyticsOfferId = currentOfferId;
      document.body.append(invalidPlacementCta);
      invalidPlacementCta.click();
      invalidPlacementCta.remove();
    }, offerId);
    await page.waitForTimeout(250);
    assert(
      requests.filter((request) => request.method === "POST").length === requestsBeforeInvalidBooking,
      `book_offer with an invalid placement emitted an event for ${offerId}`,
    );

    await page.evaluate((currentOfferId) => {
      const historicalCta = document.createElement("button");
      historicalCta.dataset.analyticsEvent = "site.cta_click";
      historicalCta.dataset.analyticsPlacement = "offer_hero";
      historicalCta.dataset.analyticsCtaId = "contact_offer";
      historicalCta.dataset.analyticsOfferId = currentOfferId;
      document.body.append(historicalCta);
      historicalCta.click();
      historicalCta.remove();
    }, offerId);
    await page.waitForTimeout(250);
    assert(
      requests.filter((request) => request.method === "POST").length === requestsBeforeInvalidBooking,
      `Historical contact_offer emitted an event for ${offerId}`,
    );
  }

  const requestsBeforeBlog = requests.filter((request) => request.method === "POST").length;
  await page.goto(new URL("blog/", pageUrl).toString(), { waitUntil: "networkidle", timeout });
  await waitFor(
    () => requests.filter((request) => request.method === "POST").length > requestsBeforeBlog,
    "Blog pageview was not emitted for the consented visitor",
  );
  const requestsBeforeSearch = requests.filter((request) => request.method === "POST").length;
  await page.locator("[data-terminal-form] input").fill("rg super-secret-terminal-query");
  await page.locator("[data-terminal-form]").evaluate((form) => form.requestSubmit());
  await waitFor(
    () => requests.filter((request) => request.method === "POST").length === requestsBeforeSearch + 1,
    "Terminal search did not emit exactly one privacy-safe event",
  );

  const serialized = requests.map((request) => {
    try {
      return decodeURIComponent(`${request.url}\n${request.body}`.replaceAll("+", " "));
    } catch {
      return `${request.url}\n${request.body}`;
    }
  }).join("\n");
  for (const forbidden of ["secret@example.test", "super-secret-terminal-query", "contact@theunreliable.engineer", "subject=", "email=", "#private", "$current_url", "$referrer", "calendar.google.com", "private-test-url", "business.lead_created", "contact_offer"]) {
    assert(!serialized.includes(forbidden), `Forbidden analytics data reached the endpoint: ${forbidden}`);
  }
  assert(serialized.includes("site.cta_click"), "CTA event name is missing from PostHog payload");
  assert(serialized.includes("view_offers"), "Offer section CTA id is missing from PostHog payload");
  assert(serialized.includes("view_offer"), "Offer selection CTA id is missing from PostHog payload");
  assert(serialized.includes("book_offer"), "Offer booking CTA id is missing from PostHog payload");
  for (const offerId of ["positioning_review", "tech_progression", "tech_case_study"]) {
    assert(serialized.includes(offerId), `Offer ID is missing from PostHog payload: ${offerId}`);
  }
  assert(serialized.includes("1.2.0"), "Analytics schema version 1.2.0 is missing from PostHog payload");
  assert(serialized.includes("site.blog_search"), "Terminal analytics event is missing from PostHog payload");
  assert(serialized.includes("25-64"), "Terminal query length bucket is missing from PostHog payload");
  assert(serialized.includes("p2-qa"), "Normalized campaign attribution is missing");

  assert(!(await context.cookies()).some((cookie) => cookie.name === "__rum_sid"), "RUM started after analytics-only selection");
  assert(!allRequests.some((url) => url.includes("otel.theunreliable.engineer.test")), "Analytics selection allowed RUM export");
  await page.locator("[data-privacy-settings]").click();
  assert(await page.locator("[data-analytics-choice]").isChecked(), "Saved analytics choice was lost");
  await page.locator("[data-analytics-choice]").uncheck();
  const navigated = page.waitForEvent("framenavigated");
  await page.locator("[data-privacy-save]").click();
  await navigated;
  await page.waitForLoadState("networkidle");
  const denied = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((candidate) => candidate.startsWith("tue-product-analytics-consent-"));
    return key ? JSON.parse(localStorage.getItem(key) ?? "null") : null;
  });
  assert(denied?.state === "denied", "Withdrawal did not persist denied state");
  assert(!(await context.cookies()).some((cookie) => cookie.name.startsWith("ph_")), "PostHog cookie remained after withdrawal");
  await context.close();

  if (combined) {
    // A visitor who answered only the old reliability prompt keeps that decision.
    const legacy = await browser.newContext({ userAgent: browserUserAgent, viewport: { width: 360, height: 740 } });
    await legacy.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "webdriver", { configurable: true, get: () => false });
    });
    const mobile = await legacy.newPage();
    const events = [];
    await installEndpointRoute(mobile, events);
    const rumRequests = [];
    await mobile.route("https://otel.theunreliable.engineer.test/**", async (route) => {
      rumRequests.push(route.request().method());
      await route.fulfill({
        status: 200,
        headers: {
          "access-control-allow-origin": new URL(pageUrl).origin,
          "access-control-allow-methods": "POST, OPTIONS",
          "access-control-allow-headers": "content-type, x-api-key",
        },
        body: "{}",
      });
    });
    await mobile.addInitScript(() => {
      const key = "tue-browser-observability-consent-2026-07-10";
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ state: "granted", version: "2026-07-10" }));
    });
    await mobile.goto(new URL("/en/", pageUrl).href, { waitUntil: "networkidle", timeout });
    assert(await mobile.locator("[data-rum-choice]").isChecked(), "Previous reliability consent was lost");
    assert(!await mobile.locator("[data-analytics-choice]").isChecked(), "Previous reliability consent enabled analytics");
    assert(events.length === 0, "Previous reliability consent triggered analytics");
    assert(await mobile.locator("[data-privacy-panel]").evaluate((el) => el.scrollWidth <= el.clientWidth), "Privacy panel overflows on mobile");
    await Promise.all([mobile.waitForEvent("framenavigated"), mobile.locator("[data-privacy-decline]").click()]);
    await mobile.waitForLoadState("networkidle");
    assert(await mobile.locator("[data-privacy-panel]").isHidden(), "Refusal did not survive reload");
    assert(!(await legacy.cookies()).some((cookie) => cookie.name === "__rum_sid"), "Refusal left a RUM session");
    await mobile.locator("[data-privacy-settings]").click();
    assert(await mobile.locator("[data-privacy-panel] input:checked").count() === 0, "A choice survived reject all");
    // Revoking one purpose in another tab must not be undone by this open panel.
    await mobile.locator("[data-privacy-accept]").click();
    await mobile.waitForFunction(() => document.cookie.includes("__rum_sid="), undefined, { timeout });
    await waitFor(() => events.some((request) => request.method === "POST"), "Accept all did not start analytics");
    await mobile.locator("[data-privacy-settings]").click();
    const other = await legacy.newPage();
    await installEndpointRoute(other, []);
    await other.route("https://otel.theunreliable.engineer.test/**", (route) => route.abort());
    await other.goto(pageUrl, { waitUntil: "networkidle", timeout });
    await other.locator("[data-privacy-settings]").click();
    await Promise.all([
      mobile.waitForEvent("framenavigated"),
      other.waitForEvent("framenavigated"),
      other.locator("[data-privacy-decline]").click(),
    ]);
    await mobile.waitForLoadState("networkidle");
    await other.close();
    await mobile.locator("[data-privacy-settings]").click();
    assert(!await mobile.locator("[data-analytics-choice]").isChecked(), "Other tab retained a revoked choice");
    await mobile.locator("[data-rum-choice]").check();
    await mobile.locator("[data-privacy-save]").click();
    await mobile.waitForLoadState("networkidle");
    const analyticsState = () => mobile.evaluate(() => JSON.parse(localStorage.getItem("tue-product-analytics-consent-2026-07-11"))?.state);
    assert(await analyticsState() === "denied", "Saving in an older tab reversed an analytics refusal");

    // One blocked refusal must neither keep RUM active nor restart analytics.
    await mobile.locator("[data-privacy-settings]").click();
    const previousPosts = events.length;
    rumRequests.length = 0;
    await mobile.locator("[data-privacy-accept]").click();
    await waitFor(() => events.slice(previousPosts).some((event) => event.method === "POST"), "Analytics did not resume");
    await waitFor(() => rumRequests.includes("POST"), "RUM was not active before partial withdrawal");
    await mobile.locator("[data-privacy-settings]").click();
    await mobile.evaluate(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith("tue-product-analytics-consent-")) throw new DOMException("Storage blocked", "SecurityError");
        return set.call(this, key, value);
      };
      const cookie = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
      Object.defineProperty(document, "cookie", {
        get: cookie.get,
        set(value) {
          if (!value.startsWith("__product_analytics_optout=")) cookie.set.call(document, value);
        },
      });
    });
    const beforeWithdrawal = events.length;
    await Promise.all([mobile.waitForEvent("framenavigated"), mobile.locator("[data-privacy-decline]").click()]);
    await mobile.waitForLoadState("networkidle");
    assert(await mobile.locator("[data-analytics-status]").isVisible(), "Partial withdrawal lost the warning");
    assert(await mobile.locator("[data-privacy-panel]").isVisible(), "A failed refusal must remain visible");
    await mobile.locator("[data-privacy-close]").click();
    const baseline = rumRequests.length;
    await mobile.evaluate(() => window.dispatchEvent(new ErrorEvent("error", { error: new Error("synthetic") })));
    await mobile.waitForTimeout(6000); // Cover the same exporter window as the RUM smoke.
    assert(rumRequests.length === baseline, "RUM continued after a partial refusal");
    assert(events.length === beforeWithdrawal, "Analytics restarted after a partial refusal");
    assert(!(await legacy.cookies()).some((cookie) => cookie.name === "__rum_sid"), "RUM cookie after partial refusal");
    await mobile.locator("[data-privacy-settings]").click();
    assert(await mobile.locator("[data-privacy-panel] input:checked").count() === 0, "A failed refusal restored a grant");
    await mobile.locator("[data-privacy-save]").click();
    await mobile.reload({ waitUntil: "networkidle", timeout });
    assert(await analyticsState() === "denied" && await mobile.locator("[data-privacy-panel]").isHidden(),
      "Retry after storage recovery did not save both refusals");
    await legacy.close();
  }

  const privacyContext = await browser.newContext({ userAgent: browserUserAgent });
  await privacyContext.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "webdriver", { configurable: true, get: () => false });
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { configurable: true, get: () => true });
  });
  const privacyPage = await privacyContext.newPage();
  const privacyRequests = [];
  await installEndpointRoute(privacyPage, privacyRequests);
  await privacyPage.goto(pageUrl, { waitUntil: "networkidle", timeout });
  if (!combined) await privacyPage.locator("[data-privacy-settings]").click();
  assert(await privacyPage.locator("[data-privacy-accept]").isDisabled() === !combined, "GPC must only block analytics");
  assert(await privacyPage.locator("[data-analytics-choice]").isDisabled(), "GPC did not disable analytics opt-in");
  if (combined) {
    await privacyPage.evaluate(() => localStorage.setItem("tue-product-analytics-consent-2026-07-11", JSON.stringify({ state: "granted", version: "2026-07-11" })));
    await privacyPage.reload({ waitUntil: "networkidle", timeout });
    await privacyPage.locator("[data-privacy-save]").click();
    assert(await privacyPage.evaluate(() => JSON.parse(localStorage.getItem("tue-product-analytics-consent-2026-07-11"))?.state === "granted"),
      "Saving a separate choice under GPC changed a disabled preference");
  }
  assert(privacyRequests.length === 0, "PostHog endpoint contacted under GPC");
  await privacyContext.close();

  assert(pageErrors.length === 0, `Browser errors: ${pageErrors.join(" | ")}`);
  console.log(JSON.stringify({
    ok: true,
    phases: ["pre-consent", "manual-events", "withdrawal", "gpc"],
    postRequests: requests.filter((request) => request.method === "POST").length,
    sdkLoadedOnlyAfterConsent: true,
    sensitiveValuesExcluded: true,
  }, null, 2));
} finally {
  await browser.close();
}
