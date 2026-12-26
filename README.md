# FeatureScript Language Support

FeatureScript Language Support adds syntax highlighting, semantic highlighting, snippets, document symbols, folding support, current-file Go to Definition / Find References, hover tooltips, and deterministic enum/map completions for Onshape FeatureScript in VS Code.

Independent, open-source extension. It does not require an Onshape account, API key, or network access while editing. Not an official Onshape product. This extension is currently distributed as a GitHub Release `.vsix` file, not through the VS Code Marketplace.

**[Download latest release](https://github.com/gatrall/featurescript-language-support/releases/latest)** · [Try the example](examples/try-it.featurescript) · [Report an issue](https://github.com/gatrall/featurescript-language-support/issues)

## Install

### Option 1: Install From The VSIX In VS Code

1. Open the latest release:
   [FeatureScript Language Support releases](https://github.com/gatrall/featurescript-language-support/releases/latest)
2. In the release page, open **Assets** if it is collapsed.
3. Download the extension asset ending in `.vsix` (not the source archive).
4. Open VS Code.
5. Open the Extensions view.
6. Select the `...` menu in the Extensions view.
7. Select **Install from VSIX...**.
8. Choose the downloaded `.vsix` file.
9. Reload VS Code if prompted.

Do not download the GitHub **Source code** zip/tarball unless you want to build the extension yourself. VS Code installs the `.vsix` file.

### Option 2: Install From The Command Line

After downloading the `.vsix` file:

```sh
code --install-extension ./featurescript-language-support-0.1.6.vsix
```

Replace the example filename with the version you downloaded. If `code` is not available in your terminal, use the VS Code menu command **Shell Command: Install 'code' command in PATH**, then open a new terminal.

Requires desktop VS Code 1.90 or newer. Sideloaded VSIX extensions do not auto-update by default; check the GitHub releases for updates. The extension ID is `onshape-fs.featurescript-language-support`.

## Try it in 60 seconds

Download the [example file](examples/try-it.featurescript) (open its GitHub page, choose Download raw file) and open the saved `try-it.featurescript` in desktop VS Code. No Onshape login, script execution, or AI extension is needed.

1. **Check the language mode.** The lower-right status bar should say **FeatureScript**. Syntax coloring alone is not sufficient to verify the extension is active.
2. **Hover** over the last `doubleValue` call. You should see its local function signature and the comment "Doubles the input value for the demo."
3. **Complete an enum.** On the line `const mode = DemoMode.SIMPLE;`, remove `SIMPLE`, place the cursor immediately after the dot and use **Trigger Suggest** (Command Palette, normally Ctrl+Space). You should see SIMPLE and DETAILED. Restore the original line.
4. **Go to Definition** (F12 or Command Palette) on the last `doubleValue` call. It should jump to that same file's function definition.
5. Hover over `qEverything` to see a generated standard-library signature.

For a deeper check of coloring, run **Developer: Inspect Editor Tokens and Scopes**; it exposes TextMate scopes and semantic token information. Save a copy of the example as `try-it.fs` to see how your configuration handles the ordinary FeatureScript suffix (see below).

If the example works but a real script does not, check the language mode in that script, its first line, and the limits below. For failure reports, include the extension version, VS Code version, actual language mode, a short non-confidential sample and which of steps 1–5 failed.

## File Association

Files ending in `.featurescript` are associated automatically.

Files ending in `.fs` are not globally claimed because `.fs` is used by other languages (such as F#). The extension supplies a first-line matcher for a FeatureScript version header. VS Code or a competing extension/file association may still choose another language:

```featurescript
FeatureScript 3149;
```

In a clean desktop VS Code 1.151.1 test, a header-first `.fs` file opened as F#. If it stays in the wrong mode, use **Change Language Mode → FeatureScript** on that file. For a dedicated FeatureScript workspace where all `.fs` files should use this extension, add this file (not a global association if you also use F#):

`.vscode/settings.json`

```json
{
  "files.associations": {
    "*.fs": "featurescript"
  }
}
```

You can also set this through VS Code settings by searching for **Files: Associations** and adding `*.fs` -> `featurescript`.

## Features

- TextMate syntax highlighting for comments, strings, escapes, numbers, literals, keywords, operators, punctuation, standard-library names, and invalid `++` / `--` operators.
- Semantic highlighting for custom features, functions, predicates, operator overloads, enums, enum members, custom types, parameters, variables, assignments, annotation keys, map keys, properties, namespaces, and standard-library symbols.
- Snippets for common FeatureScript headers, `defineFeature`, annotations, preconditions, enums, operation calls, predicates, and operator overloads.
- Document symbols, breadcrumbs, Outline view, and folding ranges for navigation and VS Code Sticky Scroll.
- Current-file Go to Definition and Find References for local declarations, parameters, top-level symbols, enum members, and `definition.foo` feature parameters.
- Hover tooltips for local declaration doc comments, generated standard-library signatures, enum variants, and known feature definition fields.
- Deterministic completions for enum members after `EnumName.` and for known feature definition-map keys such as `extrude(context, id, { ... })`.
- Generated standard-library symbol and metadata indexes committed in the extension; no network access is required at runtime.

The extension uses VS Code's normal language architecture: a TextMate grammar provides immediate highlighting, then a TypeScript semantic token provider refines symbols that require language context such as `defineFeature` declarations, enum members, annotation keys, map keys, standard-library calls, and namespace access. It does not scrape, de-minify, or depend on Onshape web app internals.

## Build From Source

```sh
git clone https://github.com/gatrall/featurescript-language-support.git
cd featurescript-language-support
npm ci
npm test
```

Package a local `.vsix`:

```sh
npx @vscode/vsce@4.1.1 package --no-dependencies
```

Install the locally built package using the same VSIX instructions above. See the [release checklist](docs/RELEASE.md) for the isolated package verification procedure.

## Standard Library Index

The generated standard-library indexes are committed at `src/generated/stdlibSymbols.json` and `src/generated/stdlibMetadata.json` and are used at extension runtime without network access.

The source branch for v0.1.7 uses the MIT-licensed standard-library mirror snapshot [3149, commit ad10154](https://github.com/h0witzer/Onshape-Standard-Library-Mirror-2-Electric-Boogaloo/tree/ad1015424d6fe053122429760a61c63012420c6e), labeled December 11, 2026. This is a fixed snapshot, not a promise that metadata follows the latest Onshape release or the version of each imported module. Standard-library copyright and license are included in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).

For release-quality regeneration, clone the maintained mirror beside this repository, check out the exact snapshot and run:

```sh
npm run update:stdlib -- --mirror ../onshape-std-library-mirror --offline
```

The older no-argument mode still looks for a sibling mirror and has a limited fallback, but for release builds always use a complete, pinned checkout. FsDoc-only fallback does not regenerate the complete enum and feature-field metadata.

The metadata generator extracts enum variants plus feature definition fields from stdlib docblocks, precondition declarations like `definition.width is number`, validator calls like `isLength(definition.depth, ...)`, and bounded predicate calls such as `booleanStepTypePredicate(definition)`.

Imports from `onshape/std/geometry.fs` expose the full generated table. Imports from `onshape/std/common.fs` currently expose the same table; module-level narrowing is a known future improvement.

## Known Limitations

- This is a highlighting-focused extension, not a full LSP.
- Go to Definition and Find References are current-file only; workspace-wide references are a planned future language-service feature.
- Hovers and completions use generated stdlib metadata, but full rendered FsDoc prose is not bundled yet.
- Completion support is intentionally focused on enum members and known feature definition-map keys; it is not broad all-symbol autocomplete.
- It does not perform full type checking, formatting, refactoring, Onshape API sync, or Feature Studio commit/push/pull.
- The parser is tolerant and intentionally partial; it is designed to recover while editing and to identify enough structure for highlighting.
- Standard-library import precision is intentionally broad for `common.fs` in this first version.

## Support

Open an issue on [gatrall/featurescript-language-support](https://github.com/gatrall/featurescript-language-support/issues) with a small FeatureScript sample and a screenshot or description of the highlighting problem.
