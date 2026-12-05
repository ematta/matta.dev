import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

async function defaultStage() {
	const dockerfile = await readFile(
		new URL("../Dockerfile", import.meta.url),
		"utf8",
	);
	const stages = dockerfile.split(/^FROM\s+/im).slice(1);
	return stages.at(-1);
}

test("the default Docker image starts the web server", async () => {
	const stage = await defaultStage();
	assert.match(stage, /^CMD\s+\[\s*"node"\s*,\s*"server\.js"\s*\]/im);
});

test("the default web image binds the externally routed port on all interfaces", async () => {
	const stage = await defaultStage();
	assert.match(stage, /^ENV\s+.*\bPORT=3000\b/im);
	assert.match(stage, /^ENV\s+.*\bHOSTNAME=0\.0\.0\.0\b/im);
	assert.match(stage, /^EXPOSE\s+3000\b/im);
});

test("the production web image includes compiled assets and public files", async () => {
	const stage = await defaultStage();
	assert.match(
		stage,
		/^COPY\s+--from=build\s+\/app\/\.next\/standalone\s+\.\//im,
	);
	assert.match(
		stage,
		/^COPY\s+--from=build\s+\/app\/\.next\/static\s+\.\/\.next\/static/im,
	);
	assert.match(stage, /^COPY\s+--from=build\s+\/app\/public\s+\.\/public/im);
});

test("the signaling image contains its server and WebSocket dependency", async () => {
	const dockerfile = await readFile(
		new URL("../Dockerfile", import.meta.url),
		"utf8",
	);
	const stage = dockerfile
		.split(/^FROM\s+/im)
		.slice(1)
		.find((item) => /^.+\s+AS\s+signaling\s*$/im.test(item.split("\n")[0]));
	assert.ok(stage, "missing signaling stage");
	assert.match(
		stage,
		/^COPY\s+--from=build\s+\/app\/node_modules\/ws\s+\.\/node_modules\/ws/im,
	);
	assert.match(stage, /^COPY\s+signaling\s+\.\/signaling/im);
	assert.match(
		stage,
		/^CMD\s+\[\s*"node"\s*,\s*"signaling\/server\.mjs"\s*\]/im,
	);
});
