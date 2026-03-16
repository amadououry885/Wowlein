import { runWowleinSmokeTests, seedMockData, simulateProgressEvent } from "./wowleinSmokeTests";

export function registerWowleinDevTools() {
  if (typeof window === "undefined") return;

  window.WowleinTest = {
    runSmoke: runWowleinSmokeTests,
    seedMockData,
    simulateProgressEvent,
  };

  // Helpful one-liner for manual browser testing.
  console.info("Wowlein dev tools ready: window.WowleinTest.runSmoke({ languageSlug: 'pulaar', uiLang: 'fr' })");
}
