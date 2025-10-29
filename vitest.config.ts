import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

type TSConfig = {
	compilerOptions?: {
		paths?: Record<string, string[]>;
	};
};

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));

const tsconfigPath = join(ROOT_DIR, "tsconfig.base.json");
const tsconfig = JSON.parse(readFileSync(tsconfigPath, "utf-8")) as TSConfig;

const alias = Object.entries(tsconfig.compilerOptions?.paths ?? {}).map(
	([pattern, targets]) => {
		const replacement = targets[0] ?? "";
		const regexpSource = `^${pattern.replace(/\*/g, "(.*)")}$`;
		const targetPath = replacement.replace(/\*/g, "$1");
		return {
			find: new RegExp(regexpSource),
			replacement: join(ROOT_DIR, targetPath),
		};
	},
);

export default defineConfig({
	test: {
		include: ["packages/**/*.{spec,test}.{ts,tsx}"],
		environment: "node",
		coverage: {
			provider: "v8",
			reportsDirectory: "coverage",
			reporter: ["text", "html", "lcov"],
		},
	},
	resolve: {
		alias,
	},
});
