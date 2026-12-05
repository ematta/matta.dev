import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("..", import.meta.url));
const runner = resolve(project, "scripts/post-edit-lint.mjs");

for (const status of [0, 1]) {
	test(`post-edit lint runs in the project and propagates exit status ${status}`, () => {
		const temp = mkdtempSync(join(tmpdir(), "post-edit-lint-"));
		try {
			const log = join(temp, "npm.log");
			writeFileSync(join(temp, "npm"), '#!/bin/sh\nprintf "%s\\n" "$PWD" "$*" > "$TEST_LOG"\nexit "$TEST_STATUS"\n', { mode: 0o755 });
			const result = spawnSync(process.execPath, [runner], {
				cwd: temp,
				env: { ...process.env, PATH: `${temp}${delimiter}${process.env.PATH}`, TEST_LOG: log, TEST_STATUS: String(status) },
			});
			assert.equal(result.status, status, result.stderr.toString());
			assert.deepEqual(readFileSync(log, "utf8").trim().split("\n"), [resolve(project), "run lint"]);
		} finally {
			rmSync(temp, { recursive: true, force: true });
		}
	});
}
