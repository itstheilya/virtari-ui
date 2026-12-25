# Existing examples

- [ShadersPage.tsx](examples/ShadersPage.tsx.md)

All documentation sections importing this package (some demonstrate another package):

- `shader-input-demos/1` — {say("Touch and drag", "لمس و کشیدن")}; source `apps/docs/src/pages/ShaderInputDemos.tsx` lines 236–249.
- `shader-input-demos/2` — {say("Scroll", "اسکرول")}; source `apps/docs/src/pages/ShaderInputDemos.tsx` lines 251–273.
- `shader-input-demos/3` — {say("Driven by a control", "در دست یک کنترل")}; source `apps/docs/src/pages/ShaderInputDemos.tsx` lines 275–286.
- `shaders/1` — {say("All shaders", "همهٔ شیدرها")}; source `apps/docs/src/pages/ShadersPage.tsx` lines 301–332.
- `shaders/2` — {say("Playground", "زمین بازی")}; source `apps/docs/src/pages/ShadersPage.tsx` lines 335–398.
- `shaders/3` — {say("In real places", "در جاهای واقعی")}; source `apps/docs/src/pages/ShadersPage.tsx` lines 403–526.
- `shaders/4` — {say("Rules of use", "قاعده‌های استفاده")}; source `apps/docs/src/pages/ShadersPage.tsx` lines 528–577.
- `shaders/5` — {say("Usage", "استفاده")}; source `apps/docs/src/pages/ShadersPage.tsx` lines 579–612.

MCP: `get_record({collection:"examples",id:"<example ID>"})`; then `read_source` for full page context. A section fragment may reference imports, state, helper components, assets, docs CSS or shared page scaffolding.
