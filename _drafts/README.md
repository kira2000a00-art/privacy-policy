# Unpublished legal drafts

The files in this folder are working drafts only:

- `eula.html` — six-language pre-release End User License Agreement draft.
- `game-rules.html` — six-language pre-release Game Rules draft.

They are intentionally not linked from the public website and must not be moved to the website root or linked until the content is reviewed and explicitly approved. They are not final legal documents. The legally responsible operator, governing law, jurisdiction-specific consumer provisions, final platform/store terms and release enforcement procedures still require confirmation and legal review.

## Before publication

After explicit approval, do not simply move the files to the root. Also:

1. Add the EULA and Game Rules labels for all six languages to `assets/site.js`, preserving the localized pre-release Terms of Service footer label.
2. Add links to the approved documents to the public footers in the Privacy Policy, Support, Terms of Service and Account Deletion repositories.
3. Add the pages to the shared `tests/site.spec.js` page registry and add language, section-order, responsive-layout and cross-page navigation checks.
4. Remove the tests that expect the draft URLs to return 404 only after the pages are intentionally published.
5. Wait for GitHub Pages deployment and require both website repositories' browser-test workflows to pass before treating the links as live.
