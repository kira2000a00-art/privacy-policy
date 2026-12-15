const { test, expect } = require("@playwright/test");

const pages = [
  {
    name: "Privacy Policy",
    url: "https://kira2000a00-art.github.io/privacy-policy/",
    heading: () => ".header-copy.active h1",
    content: language => `.language#content-${language}`
  },
  {
    name: "Support",
    url: "https://kira2000a00-art.github.io/privacy-policy/support/",
    heading: () => "#support-title",
    content: language => `.panel#${language}`
  },
  {
    name: "Terms of Service",
    url: "https://kira2000a00-art.github.io/privacy-policy/terms-of-service.html",
    heading: () => "#page-title",
    content: language => `.language#content-${language}`
  },
  {
    name: "Account Deletion",
    url: "https://kira2000a00-art.github.io/delete-account/",
    heading: () => "#t0",
    content: () => ".wrap"
  }
];
const languages = ["en", "ru", "uk", "de", "zh", "ar"];
const navigationLabels = {
  en: ["Support", "Privacy Policy", "Terms of Service", "Account Deletion"],
  ru: ["Поддержка", "Политика конфиденциальности", "Пользовательское соглашение", "Удаление аккаунта"],
  uk: ["Підтримка", "Політика конфіденційності", "Умови користування", "Видалення акаунта"],
  de: ["Support", "Datenschutzerklärung", "Nutzungsbedingungen", "Kontolöschung"],
  zh: ["客户支持", "隐私政策", "服务条款", "账号删除"],
  ar: ["الدعم", "سياسة الخصوصية", "شروط الخدمة", "حذف الحساب"]
};
const navigationIndexes = {
  "Privacy Policy": [0, 2, 3],
  "Support": [1, 2, 3],
  "Terms of Service": [0, 1, 3],
  "Account Deletion": [0, 1, 2]
};
const navigationAriaLabels = {
  en: "Site navigation",
  ru: "Навигация по сайту",
  uk: "Навігация сайтом",
  de: "Seitennavigation",
  zh: "网站导航",
  ar: "التنقل في الموقع"
};

for (const pageInfo of pages) {
  test(`${pageInfo.name}: localized content, direction and responsive layout`, async ({ page }, testInfo) => {
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));

    const response = await page.goto(pageInfo.url, { waitUntil: "networkidle" });
    expect(response, "The live page must return a response").not.toBeNull();
    expect(response.status(), "The live page must return HTTP 200").toBe(200);

    const selectors = page.locator("select.psz-language-select");
    await expect(selectors, "Exactly one shared language selector must exist").toHaveCount(1);
    const selector = selectors.first();
    await expect(selector.locator("option")).toHaveCount(6);

    const brandRow = page.locator(".psz-brand-row");
    await expect(brandRow).toBeVisible();
    await expect(brandRow.locator(".brand")).toBeVisible();

    for (const language of languages) {
      await selector.selectOption(language);
      await page.waitForTimeout(200);

      const actualLang = await page.locator("html").getAttribute("lang");
      expect((actualLang || "").toLowerCase().slice(0, 2), `HTML lang after selecting ${language}`).toBe(language);

      const direction = await page.locator("html").getAttribute("dir");
      expect(direction, `Document direction for ${language}`).toBe(language === "ar" ? "rtl" : "ltr");

      const selectorCount = await page.locator("select.psz-language-select").count();
      expect(selectorCount, "Language selector must not be duplicated after switching").toBe(1);

      const siteNavigation = page.locator(".psz-site-footer");
      await expect(siteNavigation, "Shared site navigation must be present").toHaveCount(1);
      await expect(page.locator("nav.psz-site-footer"), "Shared cross-page links must use a semantic navigation landmark").toHaveCount(1);
      const navigationLinks = siteNavigation.locator("a");
      await expect(navigationLinks, "Each page must expose the same three cross-page links").toHaveCount(3);
      const actualNavigationLabels = await navigationLinks.evaluateAll(nodes =>
        nodes.map(node => node.innerText.trim())
      );
      expect(
        actualNavigationLabels,
        `Footer navigation labels must be localized and ordered correctly in ${language}`
      ).toEqual(navigationIndexes[pageInfo.name].map(index => navigationLabels[language][index]));
      const navigationAriaLabel = await siteNavigation.getAttribute("aria-label");
      if (navigationAriaLabel) {
        expect(navigationAriaLabel, `Navigation accessibility label in ${language}`)
          .toBe(navigationAriaLabels[language]);
      }

      const heading = page.locator(pageInfo.heading(language));
      await expect(heading, `Localized page heading must be visible for ${language}`).toBeVisible();
      const headingText = (await heading.innerText()).trim();
      expect(headingText.length, `Localized page heading must not be empty for ${language}`).toBeGreaterThan(0);

      const activeContent = page.locator(pageInfo.content(language));
      await expect(activeContent, `The ${language} content panel must be visible`).toBeVisible();
      const visibleText = (await activeContent.innerText()).trim();
      expect(visibleText.length, `The ${language} content panel must contain text`).toBeGreaterThan(80);

      if (pageInfo.name === "Support") {
        await expect(activeContent.locator("h2"), "Support content headings must match across languages").toHaveCount(4);
        await expect(activeContent.locator("p"), "Support paragraph structure must match across languages").toHaveCount(3);
        await expect(activeContent.locator("ul li"), "Support report checklist must have five items in every language").toHaveCount(5);
        await expect(activeContent.locator("a"), "Support contact and policy links must be present").toHaveCount(3);
      }

      if (pageInfo.name === "Privacy Policy") {
        await expect(activeContent.locator("h2"), "All six translations must contain the same 13 policy sections").toHaveCount(13);
        await expect(activeContent.locator("p"), "Privacy Policy paragraph structure must match across languages").toHaveCount(38);
        await expect(activeContent.locator("a"), "Privacy Policy reference links must be present").toHaveCount(4);
        const headingNumbers = await activeContent.locator("h2").evaluateAll(nodes =>
          nodes.map(node => Number((node.textContent || "").trim().match(/^(\d+)\./)?.[1] || 0))
        );
        expect(headingNumbers, `Privacy Policy section numbering must be in order in ${language}`).toEqual(
          Array.from({ length: 13 }, (_, index) => index + 1)
        );
        const lists = activeContent.locator("ul");
        const moderationDisclosure = await activeContent.innerText();
        const moderationMarkers = {
          en: "not automatically shared with the game operator",
          ru: "автоматически не передаются оператору игры",
          uk: "автоматично не передаються оператору гри",
          de: "nicht automatisch an den Spielbetreiber weitergegeben",
          zh: "不会自动共享给游戏运营方",
          ar: "ولا تُشارك هذه السجلات تلقائياً مع مشغل اللعبة"
        };
        expect(moderationDisclosure, `Community-server moderation responsibility must be clear in ${language}`)
          .toContain(moderationMarkers[language]);

        await expect(lists, "The policy must use the same three semantic lists in every language").toHaveCount(3);
        const securityDisclosure = (await lists.nth(0).locator("li").nth(5).textContent() || "").trim();
        const securityMarkers = {
          en: "the raw session tokens are not stored in the database",
          ru: "сами токены в базе данных не хранятся",
          uk: "самі токени в базі даних не зберігаються",
          de: "die Roh-Tokens werden nicht in der Datenbank gespeichert",
          zh: "数据库中不保存原始会话令牌",
          ar: "ولا تُخزَّن رموز الجلسات الأصلية في قاعدة البيانات"
        };
        expect(securityDisclosure, `Session-token handling must be disclosed in ${language}`)
          .toContain(securityMarkers[language]);
        const challengeMarkers = {
          en: "nonce values, hashed challenge tokens, session-binding hashes and expiry/consumption metadata",
          ru: "значения nonce, хеши challenge-токенов, хеши привязки к сессии и метаданные об истечении срока действия и использовании",
          uk: "значення nonce, хеші challenge-токенів, хеші прив’язки до сесії та метадані про завершення строку дії й використання",
          de: "Nonce-Werten, Hashwerten von Challenge-Tokens, Sitzungsbindungs-Hashes sowie Ablauf- und Verbrauchsmetadaten",
          zh: "nonce 值、挑战令牌哈希值、会话绑定哈希值以及过期/使用状态元数据",
          ar: "قيم nonce وقيم التجزئة لرموز التحدي وقيم التجزئة لربط الجلسة وبيانات انتهاء الصلاحية والاستهلاك"
        };
        expect(securityDisclosure, `Authentication challenge data must be disclosed in ${language}`)
          .toContain(challengeMarkers[language]);

        const serverOperatorMarkers = {
          en: "A request to delete a PSZ account does not automatically erase copies held by an independent server operator",
          ru: "Запрос на удаление аккаунта PSZ автоматически не удаляет копии таких данных",
          uk: "Запит на видалення акаунта PSZ автоматично не видаляє копії таких даних",
          de: "Ein Antrag auf Löschung eines PSZ-Kontos löscht Kopien, die ein unabhängiger Serverbetreiber aufbewahrt, nicht automatisch",
          zh: "删除 PSZ 账号的请求不会自动删除独立服务器运营者持有的副本",
          ar: "ولا يؤدي طلب حذف حساب PSZ تلقائياً إلى حذف النسخ التي يحتفظ بها مشغّل خادم مستقل"
        };
        await expect(
          activeContent.locator("p").filter({ hasText: serverOperatorMarkers[language] }),
          `Independent server data and deletion boundaries must be disclosed in ${language}`
        ).toHaveCount(1);
        const expectedItems = [7, 5, 9];
        for (let index = 0; index < expectedItems.length; index++) {
          await expect(
            lists.nth(index).locator("li"),
            `Privacy Policy list ${index + 1} must have matching content structure in ${language}`
          ).toHaveCount(expectedItems[index]);
        }

        const looseText = await activeContent.evaluate(element =>
          Array.from(element.childNodes)
            .filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0)
            .map(node => node.textContent.trim())
        );
        expect(looseText, `Privacy Policy ${language} must not contain stray text outside semantic elements`).toEqual([]);
      }

      if (pageInfo.name === "Terms of Service") {
        await expect(activeContent.locator("h2"), "All six translations must contain the same 17 Terms sections").toHaveCount(17);
        await expect(activeContent.locator("p"), "Terms paragraph structure must match across languages").toHaveCount(23);
        await expect(activeContent.locator("a"), "Terms reference links must be present").toHaveCount(4);
        const headingNumbers = await activeContent.locator("h2").evaluateAll(nodes =>
          nodes.map(node => Number((node.textContent || "").trim().match(/^(\d+)\./)?.[1] || 0))
        );
        expect(headingNumbers, `Terms section numbering must be in order in ${language}`).toEqual(
          Array.from({ length: 17 }, (_, index) => index + 1)
        );
        const lists = activeContent.locator("ul");
        await expect(lists, `Terms must contain one matching prohibited-activity list in ${language}`).toHaveCount(1);
        await expect(lists.first().locator("li")).toHaveCount(7);
        const looseText = await activeContent.evaluate(element =>
          Array.from(element.childNodes)
            .filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0)
            .map(node => node.textContent.trim())
        );
        expect(looseText, `Terms ${language} must not contain stray text outside semantic elements`).toEqual([]);
      }

      if (pageInfo.name === "Account Deletion") {
        for (let index = 0; index < 18; index++) {
          const textNode = page.locator(`#t${index}`);
          await expect(textNode, `Account Deletion text node t${index} must exist in ${language}`).toHaveCount(1);
          const textValue = (await textNode.textContent() || "").trim();
          expect(textValue.length, `Account Deletion text node t${index} must be translated in ${language}`).toBeGreaterThan(0);
          const isInsideClosedDetails = await textNode.evaluate(element => {
            const details = element.closest("details");
            return Boolean(details && !details.open);
          });
          if (!isInsideClosedDetails) {
            await expect(textNode, `Account Deletion text node t${index} must be visible when its section is open in ${language}`).toBeVisible();
          }
        }
        const deletionNotice = (await page.locator("#t7").textContent() || "").trim();
        const deletionNoticeMarkers = {
          en: "does not itself erase account data or revoke active sessions",
          ru: "не удаляет данные аккаунта и не отзывает активные сессии",
          uk: "не видаляє дані акаунта й не відкликає активні сесії",
          de: "löscht weder Kontodaten noch widerruft es aktive Sitzungen",
          zh: "不会删除账号数据，也不会撤销活动会话",
          ar: "لا يحذف بيانات الحساب بحد ذاته ولا يلغي الجلسات النشطة"
        };
        expect(deletionNotice, `Deletion notice must explain manual handling and session/data effects in ${language}`)
          .toContain(deletionNoticeMarkers[language]);

        const deletionBoundaryMarkers = {
          en: "does not automatically delete server-specific records independently held by community server operators",
          ru: "не приводит автоматически к удалению серверных записей, которые независимо хранят операторы community-серверов",
          uk: "не призводить автоматично до видалення серверних записів, які незалежно зберігають оператори community-серверів",
          de: "löscht auch nicht automatisch serverbezogene Datensätze, die Betreiber von Community-Servern unabhängig aufbewahren",
          zh: "不会自动删除社区服务器运营者独立保存的服务器记录",
          ar: "لا يحذف تلقائياً السجلات الخاصة بالخادم التي يحتفظ بها مشغّلو خوادم المجتمع بشكل مستقل"
        };
        await expect(
          page.locator("#t16"),
          `Account deletion must explain independent community-server data limits in ${language}`
        ).toContainText(deletionBoundaryMarkers[language]);

        for (const fieldId of ["fn", "fi"]) {
          const placeholder = await page.locator(`#${fieldId}`).getAttribute("placeholder");
          expect((placeholder || "").trim().length, `Localized placeholder ${fieldId} in ${language}`).toBeGreaterThan(0);
        }

        const mailPreview = await page.evaluate(language => {
          const translations = window.PSZDeletionI18n;
          const localized = translations.T[language];
          return {
            prepared: translations.buildMail(
              language,
              localized.p[0],
              "TestPlayer",
              "PSZ-123",
              localized.r[0]
            ),
            labels: localized.mail,
            title: localized.s[0]
          };
        }, language);
        expect(mailPreview.prepared.subject).toContain(mailPreview.title);
        expect(mailPreview.prepared.body).toContain("PSZ-123");
        for (const label of [
          mailPreview.labels.game,
          mailPreview.labels.platform,
          mailPreview.labels.nickname,
          mailPreview.labels.account,
          mailPreview.labels.reason,
          mailPreview.labels.request,
          mailPreview.labels.followup,
          mailPreview.labels.safety
        ]) {
          expect(mailPreview.prepared.body).toContain(label);
        }
        await expect(page.locator("#fp option"), "Platform choices must be populated").toHaveCount(3);
        expect(await page.locator("#fr option").count(), "Deletion reasons must be populated").toBeGreaterThan(1);
        for (const linkId of ["#privacy-link", "#terms-link"]) {
          const linkText = (await page.locator(linkId).innerText()).trim();
          expect(linkText.length, `Localized footer link ${linkId} in ${language}`).toBeGreaterThan(0);
        }
      }

      const layout = await page.evaluate(() => {
        const row = document.querySelector(".psz-brand-row");
        const brand = row && row.querySelector(".brand");
        const select = row && row.querySelector("select.psz-language-select");
        if (!row || !brand || !select) return null;
        const a = brand.getBoundingClientRect();
        const b = select.getBoundingClientRect();
        return {
          viewportWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          brandRight: a.right,
          brandLeft: a.left,
          selectRight: b.right,
          selectLeft: b.left,
          rowHeight: row.getBoundingClientRect().height,
          selectHeight: b.height
        };
      });
      expect(layout, "Shared brand row must exist").not.toBeNull();
      expect(layout.scrollWidth, "No horizontal page overflow").toBeLessThanOrEqual(layout.viewportWidth + 1);
      expect(layout.selectHeight, "Selector must have a visible height").toBeGreaterThanOrEqual(32);
      expect(layout.rowHeight, "Header row must not collapse").toBeGreaterThanOrEqual(32);
      expect(
        layout.brandRight <= layout.selectLeft || layout.selectRight <= layout.brandLeft,
        "Brand and language selector must not overlap"
      ).toBeTruthy();

      if (language === "ar") {
        expect(layout.selectLeft, "RTL selector should be on the left side of the brand row").toBeLessThan(layout.brandLeft);
      } else {
        expect(layout.selectRight, "LTR selector should be on the right side of the brand row").toBeGreaterThan(layout.brandRight);
      }

      await page.screenshot({
        path: testInfo.outputPath(`${testInfo.project.name}-${pageInfo.name.toLowerCase().replace(/[^a-z]+/g, "-")}-${language}.png`),
        fullPage: false
      });
    }

    expect(pageErrors, "No uncaught JavaScript errors").toEqual([]);
  });
}

test("Selected language is shared across all project pages", async ({ page }) => {
  const pages = [
    "https://kira2000a00-art.github.io/privacy-policy/",
    "https://kira2000a00-art.github.io/privacy-policy/support/",
    "https://kira2000a00-art.github.io/privacy-policy/terms-of-service.html",
    "https://kira2000a00-art.github.io/delete-account/"
  ];
  await page.goto(pages[0], { waitUntil: "networkidle" });
  await page.locator("select.psz-language-select").selectOption("ar");
  for (const url of pages) {
    await page.goto(url, { waitUntil: "networkidle" });
    const selector = page.locator("select.psz-language-select");
    await expect(selector, `One language selector must exist on ${url}`).toHaveCount(1);
    await expect(selector).toHaveValue("ar");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  }
});

test("Cross-page navigation targets and support email are valid", async ({ page, request }) => {
  const internalBase = "https://kira2000a00-art.github.io/";
  const expectedPages = [
    "https://kira2000a00-art.github.io/privacy-policy/",
    "https://kira2000a00-art.github.io/privacy-policy/support/",
    "https://kira2000a00-art.github.io/privacy-policy/terms-of-service.html",
    "https://kira2000a00-art.github.io/delete-account/"
  ];
  const unpublishedDraftUrls = [
    "https://kira2000a00-art.github.io/privacy-policy/eula.html",
    "https://kira2000a00-art.github.io/privacy-policy/game-rules.html",
    "https://kira2000a00-art.github.io/privacy-policy/_drafts/eula.html",
    "https://kira2000a00-art.github.io/privacy-policy/_drafts/game-rules.html"
  ];
  for (const url of unpublishedDraftUrls) {
    const response = await request.get(url);
    expect(response.status(), `Unpublished legal draft must not be served: ${url}`).toBe(404);
  }

  for (const url of expectedPages) {
    const response = await page.goto(url, { waitUntil: "domcontentloaded" });
    expect(response, `Expected a response from ${url}`).not.toBeNull();
    expect(response.status(), `Expected HTTP 200 from ${url}`).toBe(200);

    const unpublishedLegalLinks = await page.locator('a[href*="/eula.html"], a[href*="/game-rules.html"]').count();
    expect(unpublishedLegalLinks, "Navigation must not expose unpublished EULA or Game Rules pages").toBe(0);

    const navigationTargets = await page.locator('a[href^="' + internalBase + '"]')
      .evaluateAll(nodes => [...new Set(nodes.map(node => node.href))]);

    for (const target of navigationTargets) {
      const targetResponse = await request.get(target);
      expect(targetResponse.status(), `Navigation target must return HTTP 200: ${target}`).toBe(200);
    }

    const mailLinks = await page.locator('a[href^="mailto:"]').evaluateAll(nodes =>
      nodes.map(node => node.getAttribute("href"))
    );
    if (url === expectedPages[0] || url === expectedPages[1] || url === expectedPages[2] || url === expectedPages[3]) {
      expect(mailLinks.some(href => href === "mailto:kira2000a00@gmail.com"),
        `Official support email must be present on ${url}`).toBeTruthy();
    }
  }
});
