import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";

const root = process.cwd();
const output = path.join(root, "output");
const filename = "Enrique-Matta-Rodriguez-Resume";

async function main() {
	execFileSync("npm", ["run", "validate"], { cwd: root, stdio: "inherit" });

	// Vite loads the same TypeScript and JSX modules used by the Next.js routes.
	const server = await createServer({
		configFile: false,
		root,
		resolve: { alias: { "@": path.join(root, "src") } },
		esbuild: { jsx: "automatic" },
		server: { middlewareMode: true, hmr: false, ws: false },
		appType: "custom",
	});

	try {
		const pdfRoute = await server.ssrLoadModule(
			"/src/app/(resume)/cv/api/resume/route.tsx",
		);
		const textRoute = await server.ssrLoadModule(
			"/src/app/(resume)/cv/api/resume/text/route.tsx",
		);
		const pdf = Buffer.from(await (await pdfRoute.GET()).arrayBuffer());
		const text = await (await textRoute.GET()).text();

		await mkdir(output, { recursive: true });
		await writeFile(path.join(output, `${filename}.pdf`), pdf);
		await writeFile(path.join(output, `${filename}.txt`), text);
		console.log(`Generated resume files in ${output}`);
	} finally {
		await server.close();
	}
}

main().catch((error) => {
	console.error("Resume generation failed:", error.message);
	process.exitCode = 1;
});
