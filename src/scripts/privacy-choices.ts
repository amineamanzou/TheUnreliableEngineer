import type { AnalyticsPageType } from "../lib/analytics/events";

type ConsentState = "granted" | "denied";

function privacySignalEnabled() {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
    || navigator.doNotTrack === "1"
    || (window as Window & { doNotTrack?: string }).doNotTrack === "1";
}

function deleteRumCookie() {
  const expiry = "__rum_sid=; Path=/; Max-Age=0; SameSite=Strict";
  document.cookie = expiry;
  document.cookie = `${expiry}; Domain=${window.location.hostname}`;
  const parentDomain = window.location.hostname.split(".").slice(-2).join(".");
  if (parentDomain.includes(".")) document.cookie = `${expiry}; Domain=.${parentDomain}`;
}

function measurement(root: HTMLElement) {
  const data = root.dataset;
  const rum = data.measurement === "rum";
  const input = root.querySelector<HTMLInputElement>("input")!;
  const status = root.querySelector<HTMLElement>(".observability-status")!;
  const version = data.consentVersion!;
  const key = rum ? `tue-browser-observability-consent-${version}` : `tue-product-analytics-consent-${version}`;
  const optOutCookie = rum ? "__rum_optout" : "__product_analytics_optout";
  let active = false;
  let displayed: ConsentState | null = null;
  let shutdown = rum ? deleteRumCookie : () => {};

  function readConsent(): ConsentState | null {
    try {
      if (document.cookie.split(";").some((part) => part.trim() === `${optOutCookie}=${version}`)) return "denied";
      const decision = JSON.parse(localStorage.getItem(key) ?? "null");
      if (decision?.version !== version) return null;
      return decision.state === "granted" || decision.state === "denied" ? decision.state : null;
    } catch {
      return null;
    }
  }

  function writeConsent(state: ConsentState): boolean {
    try {
      const decision = { state, version, decidedAt: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify(decision));
      document.cookie = `${optOutCookie}=; Path=/; Max-Age=0; SameSite=Strict`;
      return readConsent() === state;
    } catch {
      return false;
    }
  }

  function persistDenial(): boolean {
    if (writeConsent("denied")) return true;
    try {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${optOutCookie}=${version}; Path=/; Max-Age=31536000; SameSite=Strict${secure}`;
      return readConsent() === "denied";
    } catch {
      return false;
    }
  }

  function refresh() {
    input.disabled = !rum && privacySignalEnabled();
    if (history.state?.tuePrivacyRetry?.includes(data.measurement)) {
      displayed = null;
      input.checked = false;
      status.textContent = root.closest<HTMLElement>("[data-privacy-root]")!.dataset.saveFailed!;
      return;
    }
    displayed = readConsent();
    input.checked = !input.disabled && displayed === "granted";
    status.textContent = input.disabled ? data.privacySignal! : "";
  }

  function save(all?: boolean) {
    // A privacy signal suppresses analytics without rewriting a previous choice.
    if (!rum && privacySignalEnabled() && all !== false) {
      refresh();
      return true;
    }
    // Never re-grant an unchanged checkbox revoked in another tab, even if the
    // storage event has not arrived yet (or the refusal used a cookie).
    if (all === undefined && displayed === "granted" && input.checked && readConsent() !== "granted") {
      refresh();
      shutdown();
      return true;
    }
    const grant = all ?? input.checked;
    if (grant) {
      if (readConsent() !== "granted" && !writeConsent("granted")) {
        input.checked = false;
        status.textContent = data.unavailable!;
        return false;
      }
    } else {
      const persisted = persistDenial();
      shutdown();
      if (!persisted || readConsent() !== "denied") {
        // A full store may still allow the old grant to be removed.
        try { localStorage.removeItem(key); } catch { /* Storage is unavailable. */ }
        input.checked = false;
        status.textContent = (active && data.withdrawalUnavailable) || data.denialUnavailable!;
        return false;
      }
    }
    refresh();
    return true;
  }

  async function start(onFailure: () => void) {
    if (active || !input.checked || readConsent() !== "granted") return;
    active = true;
    const common = { apiKey: data.apiKey!, environment: data.environment!, site: data.site!, version: data.version! };
    try {
      if (rum && import.meta.env.PUBLIC_BROWSER_OBSERVABILITY_ENABLED === "true") {
        const { initBrowserObservability } = await import("./browser-observability");
        if (readConsent() !== "granted") return;
        await initBrowserObservability({ ...common, endpoint: data.endpoint!, service: data.service! });
      } else if (!rum && import.meta.env.PUBLIC_PRODUCT_ANALYTICS_ENABLED === "true") {
        const analytics = await import("../lib/analytics/posthog");
        if (privacySignalEnabled() || readConsent() !== "granted") return;
        shutdown = analytics.shutdownProductAnalytics;
        await analytics.initProductAnalytics({
          ...common,
          host: data.host!,
          locale: data.locale === "en" ? "en" : "fr",
          pageType: data.pageType as AnalyticsPageType,
          consentStorageName: `tue_product_analytics_${version}`,
        });
      }
    } catch {
      active = false;
      const persisted = persistDenial();
      shutdown();
      input.checked = false;
      status.textContent = persisted ? data.unavailable! : data.denialUnavailable!;
      onFailure();
    }
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    refresh();
    if (active && displayed !== "granted") {
      shutdown();
      window.location.reload();
    }
  });

  refresh();
  return {
    input, refresh, save, start,
    purpose: data.measurement!,
    running: () => active,
    unresolved: () => !input.disabled && readConsent() === null,
    withdrawn: () => active && readConsent() === "denied",
  };
}

function setup(root: HTMLElement) {
  const panel = root.querySelector<HTMLElement>("[data-privacy-panel]")!;
  const settings = root.querySelector<HTMLButtonElement>("[data-privacy-settings]")!;
  const accept = root.querySelector<HTMLButtonElement>("[data-privacy-accept]")!;
  const choices = Array.from(root.querySelectorAll<HTMLElement>("[data-measurement]"), measurement);
  let trigger: HTMLElement = settings;

  function showSettings() {
    accept.disabled = choices.every(({ input }) => input.disabled);
    panel.hidden = false;
    settings.hidden = true;
    panel.querySelector<HTMLElement>("h2")!.focus();
  }

  function close() {
    panel.hidden = true;
    settings.hidden = false;
    trigger.focus();
  }

  function save(all?: boolean) {
    const failed = choices.filter((choice) => !choice.save(all));
    if (failed.length > 0) {
      // Unloading stops RUM. Suppress stale grants and restore the warning on
      // this history entry even when neither local storage nor cookies work.
      const retry = failed.map((choice) => choice.purpose);
      history.replaceState({ ...history.state, tuePrivacyRetry: retry }, "");
      if (choices.some((choice) => choice.running())) window.location.reload();
      return;
    }
    if (history.state?.tuePrivacyRetry) {
      const state = { ...history.state };
      delete state.tuePrivacyRetry;
      history.replaceState(state, "");
      for (const choice of choices) choice.refresh();
    }
    if (choices.some((choice) => choice.withdrawn())) {
      window.location.reload();
      return;
    }
    close();
    for (const choice of choices) void choice.start(showSettings);
  }

  accept.addEventListener("click", () => save(true));
  root.querySelector("[data-privacy-decline]")!.addEventListener("click", () => save(false));
  root.querySelector("[data-privacy-save]")!.addEventListener("click", () => save());
  root.querySelector("[data-privacy-close]")!.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) close();
  });
  document.querySelectorAll<HTMLElement>("[data-privacy-settings], [data-open-privacy-settings]").forEach((control) => {
    control.addEventListener("click", () => {
      trigger = control;
      for (const choice of choices) choice.refresh();
      showSettings();
    });
  });

  if (history.state?.tuePrivacyRetry) {
    showSettings();
    return;
  }
  if (root.dataset.settingsOnly !== "true" && choices.some((choice) => choice.unresolved())) showSettings();
  else settings.hidden = false;
  for (const choice of choices) void choice.start(showSettings);
}

const root = document.querySelector<HTMLElement>("[data-privacy-root]");
if (root) setup(root);
