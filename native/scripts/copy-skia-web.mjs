#!/usr/bin/env node
/* Puts Skia's WebAssembly file where the browser preview of the example app can load it. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(root, "apps/example/public");
fs.mkdirSync(target, { recursive: true });
fs.copyFileSync(createRequire(import.meta.url).resolve("canvaskit-wasm/bin/full/canvaskit.wasm"), path.join(target, "canvaskit.wasm"));
