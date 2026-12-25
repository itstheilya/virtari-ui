#!/usr/bin/env node
/*
 * Copies the shader sources, palettes and limits that web and native share from
 * ../packages/shaders-core, so an app that installs the shaders gets them as source.
 * A shader added on the web arrives here with the next run.
 *
 *   node scripts/build-shaders-core.mjs            write
 *   node scripts/build-shaders-core.mjs --check    fail when the copy is stale
 */
import { copyCore } from "./lib/copy-core.mjs";

copyCore("shaders-core", "build-shaders-core.mjs");
