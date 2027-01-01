import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const mode = process.argv.find((argument) => argument.startsWith("--mode="))?.split("=")[1];
if (mode !== "off" && mode !== "on") {
  throw new Error("Usage: npm run check:browser-observability -- --mode=off|on");
}

const root = process.cwd();
const dist = join(root, "dist");
const source = readFileSync(join(root, "src/scripts/browser-observability.ts"), "utf8");
const component = readFileSync(join(root, "src/components/BrowserObservability.astro"), "utf8")
  + readFileSync(join(root, "src/scripts/privacy-choices.ts"), "utf8");
const privacySource = readFileSync(join(root, "src/components/PrivacyPage.astro"), "utf8");
const dockerfile = readFileSync(join(root, "Dockerfile"), "utf8");
const deployWorkflow = readFileSync(join(root, ".github/workflows/deploy-production.yml"), "utf8");
const ciWorkflow = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(packageJson.dependencies?.["@hyperdx/browser"] === "0.26.0", "@hyperdx/browser must be pinned exactly to 0.26.0");
assert(packageJson.overrides?.["@hyperdx/otel-web-session-recorder"]?.fflate === "0.7.5", "Patched HyperDX recorder fflate override must stay pinned to 0.7.5");
assert(source.includes('await import("@hyperdx/browser")'), "HyperDX must stay behind a dynamic import");
assert(source.indexOf("validateConfig(config)") < source.indexOf('await import("@hyperdx/browser")'), "Runtime config must be validated before loading the SDK chunk");
assert(source.includes("if (!(event.error instanceof Error)) return;"), "Runtime error actions must ignore non-Error payloads");
assert(source.includes('"deployment.environment": config.environment'), "Browser resources must carry the deployment environment");
assert(source.includes("tracePropagationTargets: []"), "Browser RUM must not propagate trace context to downstream requests");
assert(source.includes('"page.route": safeRoute()'), "Browser RUM resources must carry the closed page route");

for (const setting of ["disableReplay: true", "disableIntercom: true", "consoleCapture: false", "advancedNetworkCapture: false", "maskAllInputs: true", "maskAllText: true", "recordCanvas: false"]) {
  assert(source.includes(setting), `Missing privacy gate: ${setting}`);
}
for (const instrumentation of ["connectivity", "console", "errors", "fetch", "interactions", "postload", "socketio", "visibility", "websocket", "xhr"]) {
  assert(source.includes(`${instrumentation}: false`), `${instrumentation} instrumentation must be disabled`);
}
for (const instrumentation of ["document", "longtask", "webvitals"]) {
  assert(source.includes(`${instrumentation}: true`), `${instrumentation} instrumentation must be enabled`);
}
for (const action of ["browser.error", "browser.unhandledrejection", "browser.resource.error"]) {
  assert(source.includes(`addAction("${action}"`), `Missing privacy-safe action: ${action}`);
}
for (const route of ["/", "/en/", "/blog/", "/en/blog/", "/confidentialite/", "/en/privacy/", "/conditions-utilisation/", "/en/terms/", "/suppression-des-donnees/", "/en/data-deletion/", "/offres/bilan-positionnement-freelance/", "/en/offers/freelance-positioning-review/", "/offres/suivi-progression-tech/", "/en/offers/tech-progression-follow-up/", "/offres/etude-de-cas-tech/", "/en/offers/tech-case-study/", "/blog/:slug/", "/en/blog/:slug/", "/other/"]) {
  assert(source.includes(`"${route}"`), `Closed route vocabulary is missing: ${route}`);
}
for (const forbidden of ["event.message", "event.filename", "window.location.href", "window.location.search", "window.location.hash", "recordException(", "userEmail", "userName", "terminal-command", "blog-terminal-input"]) {
  assert(!source.includes(forbidden), `Forbidden high-risk browser field or API found: ${forbidden}`);
}
for (const gate of ["__rum_sid", "__rum_optout", "15 minutes", "4 hours", "30 days", "browser-public", "ClickStack", "JSON.stringify(decision)", "window.location.reload()"] ) {
  assert(component.includes(gate), `Consent gate is missing: ${gate}`);
}
assert(component.includes('part.trim() === `${optOutCookie}=${version}`)) return "denied"'), "Verified opt-out must take priority over local consent");
assert(component.includes('return readConsent() === state'), "Consent writes must be read back before SDK start");
assert(component.includes('if (readConsent() !== "granted" && !writeConsent("granted"))'), "SDK start must stop when grant persistence fails");
assert(component.includes('active && readConsent() === "denied"'), "Withdrawal reload requires a verified persisted denial");
assert(component.includes("showSettings();"), "Initialization and persistence failures must leave visible settings");
assert(component.includes('panel.querySelector<HTMLElement>("h2")!.focus()'), "Initial consent must focus the privacy heading");
const save = component.slice(component.indexOf("const failed = choices.filter"), component.indexOf("accept.addEventListener"));
const retry = save.indexOf("tuePrivacyRetry: retry");
assert(save.includes("if (failed.length > 0)") && retry >= 0 && retry < save.indexOf("window.location.reload()")
  && save.indexOf("return;", retry) > retry && save.indexOf("return;", retry) < save.indexOf("choice.start("),
  "A failed save must guard the reload before stopping a running SDK and must not start another");
assert(component.includes("if (history.state?.tuePrivacyRetry) {\n    showSettings();\n    return;"),
  "A failed withdrawal must restore the warning instead of restarting measurement");
for (const disclosure of ["aucun corps de requête n’est journalisé", "transitoirement une URL complète", "user-agent", "taille d’écran", "événements techniques", "ingress first-party", "supprime avant stockage dans ClickStack", "request bodies are not logged", "transiently include a complete URL", "screen size", "before ClickStack storage"]) {
  assert(component.includes(disclosure) || privacySource.includes(disclosure), `Privacy disclosure is missing: ${disclosure}`);
}
assert(privacySource.includes("__rum_optout"), "Full privacy notice must document the opt-out fallback");

assert(dockerfile.includes("npm ci && npm run audit:dependencies"), "Docker build must enforce the full dependency audit policy");
assert(dockerfile.includes("COPY scripts ./scripts"), "Docker build must include contract and review scripts");
assert(dockerfile.includes("ARG PUBLIC_BROWSER_OBSERVABILITY_ENABLED=false"), "Docker production builds must default Browser RUM to off");
assert(dockerfile.includes('PUBLIC_BROWSER_OBSERVABILITY_ENABLED="${PUBLIC_BROWSER_OBSERVABILITY_ENABLED}"'), "Docker must pass the explicit canary flag to the build");
assert(dockerfile.includes("check:browser-observability -- --mode=off"), "Docker build must retain the exact off contract");
assert(dockerfile.includes("check:browser-observability -- --mode=on"), "Docker build must verify the exact on contract when requested");
assert(dockerfile.includes("npm run review:static"), "Docker build must run the static review");
assert(deployWorkflow.includes("browser_observability:"), "Production workflow must expose an explicit Browser RUM canary input");
const stagingWorkflow = readFileSync(join(root, ".github/workflows/build-staging.yml"), "utf8");
assert(stagingWorkflow.includes('PUBLIC_BROWSER_OBSERVABILITY_ENABLED=${{ env.BROWSER_OBSERVABILITY_ENABLED }}'), "Candidate must build the requested RUM configuration");
assert(stagingWorkflow.includes("npm run audit:dependencies"), "Candidate must enforce dependency audit policy");
assert(stagingWorkflow.includes("check:browser-observability -- --mode=off"), "Candidate quality gate must retain the off contract");
assert(deployWorkflow.includes("release-qualification.mjs prepare") && deployWorkflow.includes("release-qualification.mjs recheck"), "Publisher must verify qualified configuration before publication");
assert(!deployWorkflow.includes("docker/build-push-action"), "Publisher must promote the tested digest without rebuilding");
assert(deployWorkflow.includes("github.event_name != 'workflow_dispatch' || inputs.browser_observability"), "Push and weekly requests must preserve RUM while explicit manual requests retain rollback");
assert(ciWorkflow.includes('PUBLIC_BROWSER_OBSERVABILITY_ENABLED: "true"'), "CI must retain a non-publishing enabled contract build");
assert(!ciWorkflow.includes("docker/build-push-action"), "Enabled CI contract must not publish an image");

assert(existsSync(join(dist, "index.html")), "Build output is missing; run npm run build first");
const home = readFileSync(join(dist, "index.html"), "utf8");
const privacyFr = readFileSync(join(dist, "confidentialite/index.html"), "utf8");
const privacyEn = readFileSync(join(dist, "en/privacy/index.html"), "utf8");

if (mode === "off") {
  assert(!home.includes("data-rum-consent"), "Ordinary builds must not render the consent surface");
  assert(!home.includes("BrowserObservability.astro"), "Ordinary builds must not load the observability client entry");
  assert(!home.includes("data-rum-choice") && (!home.includes("data-open-privacy-settings") || home.includes("data-analytics-consent")), "Ordinary builds must not render a dead measurement control");
} else {
  for (const expected of ["data-rum-consent", "the-unreliable-engineer-frontend", "web-frontend", "theunreliable.engineer", "browser-public"]) {
    assert(home.includes(expected) || source.includes(expected), `Enabled build is missing: ${expected}`);
  }
  assert(privacyFr.includes("Politique de confidentialité"), "French privacy page is missing");
  assert(privacyEn.includes("Privacy policy"), "English privacy page is missing");
  assert(privacyFr.includes("data-open-privacy-settings") && privacyEn.includes("data-open-privacy-settings"), "Privacy page must expose a persistent consent control");

  const assetsDir = join(dist, "_astro");
  const jsAssets = existsSync(assetsDir) ? readdirSync(assetsDir).filter((file) => file.endsWith(".js")) : [];
  const sdkAssets = jsAssets.filter((file) => readFileSync(join(assetsDir, file), "utf8").includes("OpenTelemetry Session Recorder"));
  assert(sdkAssets.length > 0, "Enabled build must emit a separate HyperDX SDK chunk");
  for (const asset of sdkAssets) {
    assert(!home.includes(`src=\"/_astro/${asset}`), `SDK chunk ${asset} must not load before consent`);
    assert(!home.includes(`href=\"/_astro/${asset}`), `SDK chunk ${asset} must not be preloaded before consent`);
  }
}

console.log(`Browser observability ${mode} contract passed`);
