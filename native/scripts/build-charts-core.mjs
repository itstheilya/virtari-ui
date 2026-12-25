#!/usr/bin/env node
/*
 * Copies the chart code that web and native share from ../packages/charts-core,
 * so an app that installs the charts gets it as source with the rest.
 *
 *   node scripts/build-charts-core.mjs            write
 *   node scripts/build-charts-core.mjs --check    fail when the copy is stale
 */
import { copyCore } from "./lib/copy-core.mjs";

copyCore("charts-core", "build-charts-core.mjs");
