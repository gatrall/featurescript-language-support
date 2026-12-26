import { mkdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { runTests } from "@vscode/test-electron";

async function main(): Promise<void> {
  const projectRoot = resolve(__dirname, "..", "..");
  const extensionDevelopmentPath = process.env.FS_EXTENSION_PATH ? resolve(process.env.FS_EXTENSION_PATH) : projectRoot;
  const extensionTestsPath = resolve(projectRoot, "out-test/test/suite/index.js");
  const isolatedProfile = await mkdtemp(resolve(tmpdir(), "featurescript-tests-"));
  const workspacePath = resolve(isolatedProfile, "workspace");
  await mkdir(workspacePath);
  await runTests({
    extensionDevelopmentPath, extensionTestsPath,
    ...(process.env.VSCODE_EXECUTABLE_PATH ? { vscodeExecutablePath: process.env.VSCODE_EXECUTABLE_PATH } : {}),
    launchArgs: ["--disable-extensions", "--user-data-dir", resolve(isolatedProfile, "user-data"), "--extensions-dir", resolve(isolatedProfile, "extensions"), workspacePath]
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

