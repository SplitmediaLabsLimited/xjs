# Legacy Docs-Shell Components

The old AngularJS/Dgeni documentation app, its generator packages, and the
`docs:legacy:build` script have been removed. The Astro/Starlight site in
`docs/` is the only documentation build; the removed sources remain available
in Git history.

This directory now holds only the two native custom elements that replaced the
old docs shell:

- `docs-old/app/js/xsplit-navbar.js`
- `docs-old/app/js/xsplit-doc-shell.js`

They are still loaded by `test/component/`, by the XSplit regression extension
under `examples/xsplit-extension/`, and by the component fixture screenshots
documented under `docs/src/content/docs/components/`. Keep their paths stable
unless those consumers move with them.

Do not restore the AngularJS app, the Dgeni packages, or their npm
dependencies.
