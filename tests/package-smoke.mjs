/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

// Packs the package, installs the tarball into a throwaway consumer project and
// checks what a real user gets: the `.` entry from ESM and CJS without a DOM,
// the stylesheet export, and the published type declarations.
// Run through pnpm (`pnpm test:package`) after `pnpm build`.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const temporary = mkdtempSync(join(tmpdir(), "spline-package-smoke-"));

function run(command, args, cwd) {
	execFileSync(command, args, { cwd, stdio: "inherit", env: process.env });
}

function runPnpm(args, cwd = root) {
	const pnpmCli = process.env.npm_execpath;
	if (!pnpmCli) throw new Error("[SPLINE] Package smoke test must be run through pnpm.");
	run(process.execPath, [pnpmCli, ...args], cwd);
}

function write(directory, file, content) {
	writeFileSync(join(directory, file), content.trimStart());
}

try {
	const packDirectory = join(temporary, "pack");
	const consumer = join(temporary, "consumer");

	mkdirSync(packDirectory);
	mkdirSync(consumer);

	runPnpm([ "pack", "--pack-destination", packDirectory ]);

	const tarballs = readdirSync(packDirectory).filter(file => file.endsWith(".tgz"));

	if (tarballs.length !== 1) {
		throw new Error(`[SPLINE] Expected exactly one packed tarball, found ${ tarballs.length }.`);
	}

	write(consumer, "package.json", JSON.stringify({ private: true, type: "module" }, null, "\t") + "\n");
	runPnpm([ "add", join(packDirectory, tarballs[ 0 ]), "typescript@" + manifest.devDependencies.typescript, "--ignore-scripts" ], consumer);

	write(consumer, "esm.mjs", `
import { Graph, Motion, quadraticIn } from "@gottheflag/spline";

if (Motion.quadratic.in(0.5) !== 0.25 || quadraticIn(0.5) !== 0.25) throw new Error("[SPLINE] ESM import returned an unexpected easing result.");
if (Motion.parse("ease-in")?.css !== "cubic-bezier(0.42, 0, 1, 1)") throw new Error("[SPLINE] Motion.parse failed.");
if (!Motion.spring().css.startsWith("linear(")) throw new Error("[SPLINE] Motion.spring failed.");
if (typeof Graph !== "function" || typeof document !== "undefined") throw new Error("[SPLINE] The entry must load without a DOM.");

const style = import.meta.resolve("@gottheflag/spline/style.css");
if (!style.endsWith("/src/style.css")) throw new Error(\`[SPLINE] Unexpected style.css export: \${ style }\`);
`);

	write(consumer, "cjs.cjs", `
const { Motion } = require("@gottheflag/spline");

if (Motion.quadratic.in(0.5) !== 0.25) throw new Error("[SPLINE] CJS require returned an unexpected easing result.");
`);

	write(consumer, "types.ts", `
import { Graph, Motion, type Easing, type GraphOptions } from "@gottheflag/spline";

const easing: Easing = Motion.cubic.inOut;
const options: GraphOptions = { value: Motion.spring({ damping: 20 }), snap: 0.05 };
const result: number = easing(0.5);

export function make(): Graph {
	const graph: Graph = Graph("#graph", options);

	graph.on("change", ({ css }, event) => console.log(css, event.type));
	graph.on("*", (_, event) => console.log(event.type), { priority: 1 });

	return graph;
}

void result;
`);

	write(consumer, "tsconfig.json", JSON.stringify({
		compilerOptions: {
			target: "ES2022",
			module: "NodeNext",
			moduleResolution: "NodeNext",
			lib: [ "ES2022", "DOM", "DOM.Iterable" ],
			strict: true,
			noEmit: true,
			skipLibCheck: false
		},
		include: [ "types.ts" ]
	}, null, "\t") + "\n");

	run(process.execPath, [ "esm.mjs" ], consumer);
	run(process.execPath, [ "cjs.cjs" ], consumer);
	runPnpm([ "exec", "tsc", "-p", join(consumer, "tsconfig.json") ], consumer);

	console.log("[SPLINE] Package consumer smoke test passed.");
} finally {
	rmSync(temporary, { recursive: true, force: true });
}
