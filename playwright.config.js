const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 60000,
  expect: { timeout: 12000 },
  fullyParallel: true,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    headless: true,
    actionTimeout: 12000,
    navigationTimeout: 30000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure"
  },
  projects: [
    { name: "desktop-chromium", use: { browserName: "chromium", viewport: { width: 1440, height: 1000 } } },
    { name: "mobile-chromium", use: { browserName: "chromium", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: "desktop-firefox", use: { browserName: "firefox", viewport: { width: 1440, height: 1000 } } },
    { name: "desktop-webkit", use: { browserName: "webkit", viewport: { width: 1440, height: 1000 } } },
    { name: "mobile-webkit", use: { browserName: "webkit", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: "mobile-chromium-320", use: { browserName: "chromium", viewport: { width: 320, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: "mobile-chromium-430", use: { browserName: "chromium", viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: "tablet-chromium-768", use: { browserName: "chromium", viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1, isMobile: false, hasTouch: true } },
    { name: "mobile-webkit-320", use: { browserName: "webkit", viewport: { width: 320, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }
  ]
});
