# Release checklist

Keep the extension independent; no official Onshape affiliation is implied. Marketplace publication is not automatic.

## Scope and version

- Confirm control/availability of the existing publisher ID `onshape-fs` before choosing a Marketplace offer. The published v0.1.6 VSIX contains `onshape-fs.featurescript-language-support` (confirmed against the GitHub release asset); maintain this identity if possible.
- Marketplace publisher IDs cannot be renamed. Review the [Microsoft publishing guide](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) and publisher ownership before creating an account, credential or offer. Use an independent publisher display name.
- Sideloaded VSIX installations [do not auto-update by default](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#_install-from-a-vsix). Test an explicit update from v0.1.6 after publication. If the ID must change, document removal/disablement of the old copy and verify the replacement does not conflict.
- Refresh the stdlib from a verified pinned source, never the retired API mirror or an unverified stale checkout. Record the actual release label, immutable source commit and license in the README. Keep the FeatureScript header in the demo consistent with that snapshot.
- Check the source changes, version, CHANGELOG, extension manifest and intended license notices. A packaged example must contain no private/customer code.

## Verification

From a clean checkout:

```sh
npm ci
npm test
npm audit --omit=dev
npx @vscode/vsce@4.1.1 package --no-dependencies
```

The default extension host tests run the development extension. To exercise the exact candidate artifact's compiled providers, unpack the newly built VSIX to a disposable directory and point the test runner at the embedded extension path. The test runner uses separate VS Code data and extension directories, disables other installed extensions, and never requires an Onshape sign-in.

```sh
tmp="$(mktemp -d)"
unzip -q featurescript-language-support-0.1.7.vsix -d "$tmp"
FS_EXTENSION_PATH="$tmp/extension" npm run test:extension
```

Set `VSCODE_EXECUTABLE_PATH` to an existing desktop VS Code executable if needed, otherwise the test runner obtains a test build. This checks the packaged extension content; it is not a substitute for manually installing the same VSIX via **Install from VSIX...** in a clean desktop profile to verify packaging and first-run UX. Check that the package includes the compiled extension, grammar, snippets, generated JSON, example, and MIT notices. Check sample language detection on both `.featurescript` and `.fs`; handle competing file associations explicitly. Verify hover, enum completion and same-file navigation, not just syntax color. Capture screenshots or a short screen recording of the actual successful steps; do not advertise unverified behavior.

## Publish after review

1. Review the package's content and checksums, run the first-run demo, confirm the final Marketplace listing text, icon and publisher.
2. Once approved, publish the **same tested VSIX** to the Marketplace using Microsoft's supported publishing flow, and create the matching version tag and GitHub release/asset.
3. Download/install from each public entry point in a separate profile; verify the extension identity, version and the demo workflow. Update README installation instructions to list both channels only after the Marketplace offer is visible.
4. Track GitHub asset downloads/feedback and Marketplace acquisitions, not these counts as a proxy for active users.
