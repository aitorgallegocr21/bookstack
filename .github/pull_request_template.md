## 📋 Summary of Changes

<!-- Brief 1–3 line description of what this PR introduces, fixes, or improves. -->

- **Related Issue / Phase:** `Closes #...` <!-- e.g., Closes #12, or docs/tasks/... -->
- **Type of Change:**
  - [ ] 🚀 `feat`: New feature or user-facing capability
  - [ ] 🐛 `fix`: Bug fix, layout correction, or regression fix
  - [ ] 💄 `style`: Visual styling, Tailwind token, or UI polish
  - [ ] ♻️ `refactor`: Code restructuring without functional changes
  - [ ] 🌐 `i18n`: Translations or bilingual parity (`es` / `en`)
  - [ ] 📝 `docs`: Documentation, governance, or task specs
  - [ ] 🧪 `test`: Unit, component, or end-to-end tests
  - [ ] 🔧 `chore`: Tooling, dependencies, CI/CD, or configuration

---

## 🔍 Key Architectural Changes

<!-- Bullet points summarizing modifications to components, services, schemas, routes, or styles. -->

-
-

---

## ✅ Quality Gate & Contributing Checklist

Before requesting review, please verify all applicable checks (see [`CONTRIBUTING.md`](../CONTRIBUTING.md)):

- [ ] **Branch Target:** This PR targets `develop` (or is a verified release PR from `develop` to `main`).
- [ ] **Angular & Strict Typing:** Standalone + `OnPush`, Signal state (`signal`/`computed`/`input`/`output`/`viewChild`), `inject()`, native Control Flow (`@if`/`@for`), zero `any`, zero `// TODO`.
- [ ] **Verification Gate:** `npm run verify:quiet` passed with 0 errors (`check` + `lint` + `format` + `test` + `build`).
- [ ] **Tests & Regressions:** Unit/component tests cover new features and regression tests cover every fixed bug.
- [ ] **E2E Testing:** Playwright browser tests passed (`npm run test:e2e`) when UI, routing, or flows changed.
- [ ] **Bilingual UI Parity (`es` + `en`):** New or updated UI strings are translated in both Spanish (`es`) and English (`en`) dictionaries.
- [ ] **Settings & Reduced-Motion Governance:** New animations/hover effects honor `reducedMotion` (`html[data-reduced-motion='reduce']` / `prefers-reduced-motion: reduce`), remote fetches respect `offlineMode`, and user-facing options are evaluated for `/settings`.
- [ ] **Mobile-First & WCAG 2.1 AA:** Verified across `320px–375px`, `768px`, and `1280px` with touch targets `>= 44x44px` and zero horizontal overflow.
- [ ] **English Engineering & Docs:** Code identifiers, comments, and documentation are written in English.

---

## 📸 Visual Previews / Screenshots (Optional)

<!-- Attach before/after screenshots or recordings if visual or layout changes were made. -->
