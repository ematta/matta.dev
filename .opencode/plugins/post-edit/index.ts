import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Plugin } from "@opencode/plugin";

const runner = fileURLToPath(
	new URL("../../../scripts/post-edit-lint.mjs", import.meta.url),
);

export default Plugin.define({
	id: "post-edit-lint",
	async setup(ctx) {
		await ctx.tool.hook("execute.after", (event) => {
			if (
				event.status === "completed" &&
				["edit", "write", "patch"].includes(event.tool)
			) {
				execFileSync(process.execPath, [runner], { stdio: "inherit" });
			}
		});
	},
});
