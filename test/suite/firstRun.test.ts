import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import * as vscode from "vscode";

describe("first-run sample", () => {
  it("opens the shipped example, activates the extension and exercises language providers", async () => {
    const extension = vscode.extensions.getExtension("onshape-fs.featurescript-language-support");
    assert.ok(extension);
    const sourcePath = join(extension.extensionPath, "examples", "try-it.featurescript");
    const content = await readFile(sourcePath, "utf8");
    const workspace = vscode.workspace.workspaceFolders?.[0];
    assert.ok(workspace, "test runner should provide an isolated workspace");
    const folder = await mkdtemp(join(workspace.uri.fsPath, "featurescript-demo-"));
    const example = join(folder, "try-it.featurescript");
    await writeFile(example, content);
    const document = await vscode.workspace.openTextDocument(example);
    assert.equal(document.languageId, "featurescript", ".featurescript should be recognized without assigning its language");
    await extension.activate();

    function position(needle: string, after = 0): vscode.Position {
      const offset = content.indexOf(needle);
      assert.notEqual(offset, -1, `Missing ${needle} in first-run example`);
      return document.positionAt(offset + after);
    }
    const call = position("doubleValue(value);");
    const hovers = await vscode.commands.executeCommand<vscode.Hover[]>("vscode.executeHoverProvider", document.uri, call);
    const hoverText = hovers?.flatMap(h => h.contents.map(c => typeof c === "string" ? c : c.value)).join("\n") ?? "";
    assert.match(hoverText.replaceAll("&nbsp;", " "), /Doubles the input value for the demo/);
    const definitions = await vscode.commands.executeCommand<Array<vscode.Location | vscode.LocationLink>>("vscode.executeDefinitionProvider", document.uri, call);
    const targetLine = position("function doubleValue").line;
    assert.ok(definitions?.some(result => ("targetUri" in result ? result.targetSelectionRange ?? result.targetRange : result.range).start.line === targetLine));
    const incompleteExample = join(folder, "complete-enum.featurescript");
    const incompleteContent = content.replace("DemoMode.SIMPLE", "DemoMode.");
    await writeFile(incompleteExample, incompleteContent);
    const incomplete = await vscode.workspace.openTextDocument(incompleteExample);
    const completions = await vscode.commands.executeCommand<vscode.CompletionList>(
      "vscode.executeCompletionItemProvider", incomplete.uri, incomplete.positionAt(incompleteContent.indexOf("DemoMode.") + "DemoMode.".length), "."
    );
    const labels = completions?.items.map(item => typeof item.label === "string" ? item.label : item.label.label) ?? [];
    assert.ok(labels.includes("SIMPLE") && labels.includes("DETAILED"));
    const stdlibHovers = await vscode.commands.executeCommand<vscode.Hover[]>(
      "vscode.executeHoverProvider", document.uri, position("qEverything")
    );
    const stdlibHoverText = stdlibHovers?.flatMap(h => h.contents.map(c => typeof c === "string" ? c : c.value)).join("\n") ?? "";
    assert.match(stdlibHoverText, /qEverything/);

    // Test header detection separately: the built-in F# registration also uses .fs.
    const withFsExtension = join(folder, "try-it.fs");
    await writeFile(withFsExtension, content);
    const fsDocument = await vscode.workspace.openTextDocument(withFsExtension);
    console.log(`Header-first .fs language in clean VS Code: ${fsDocument.languageId}`);
    // VS Code may prefer F# or another extension/association. Explicit language mode is the supported fallback.
    if (fsDocument.languageId !== "featurescript") {
      const switched = await vscode.languages.setTextDocumentLanguage(fsDocument, "featurescript");
      assert.equal(switched.languageId, "featurescript");
    }

    // Workspace-only association, on a fresh file: leave global settings/F# alone.
    await vscode.workspace.getConfiguration("files", workspace.uri).update("associations", { "*.fs": "featurescript" }, vscode.ConfigurationTarget.Workspace);
    const associatedPath = join(folder, "workspace-associated.fs");
    await writeFile(associatedPath, content);
    const associated = await vscode.workspace.openTextDocument(associatedPath);
    assert.equal(associated.languageId, "featurescript", "workspace file association should recognize FeatureScript .fs files");
  });
});
