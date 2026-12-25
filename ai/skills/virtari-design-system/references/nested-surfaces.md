# Nested surfaces and radius roles

Radius modes are scoped: sharp, soft, round and pill recompute semantic aliases at every data-radius boundary. An explicit soft container resets a surrounding sharp or pill theme. Round and pill make every one-line control a capsule; multiline fields and surfaces keep a finite corner. The formula for nested corners is under Radius hierarchy in `docs/design-rules.md`.

Default Card appearance consumes --vds-surface-bg, --vds-surface-border and --vds-surface-shadow. Nested default surfaces use a higher tonal background, with another step for deeper nesting. Explicit outline, soft and ghost variants retain their own appearances.

A Card inside another Card automatically receives a radius budget from its nearest containing Card. The budget is the parent's smallest corner radius minus the nearest actual layout edge inset, floored at the mode’s smallest shape role (xs), capped by the parent’s actual radius; the child's own mode radius remains a cap. Generous padding therefore retains a small soft corner instead of making nested surfaces unexpectedly square. This produces a uniform nested shape through CardContent slots and ordinary layout wrappers. It is not a promise that all four arcs are mathematically concentric when the layout uses unequal insets. Use the existing flush/inset channels for exact edge-specific leaf geometry.

Nested Cards use shared resize and filtered ancestor-attribute observers. Root Cards create no subscriptions. The observer uses layout offsets rather than transformed screen rectangles, so a hover scale or translation cannot distort the radius. It writes only when the value changes and does not run on scroll or pointer movement. Direct borderRadius styles remain an explicit escape hatch; the --card-radius token sets a cap within automatic nesting.

Other parts with several lines (option cards, accordions, alerts, code blocks, tables, timeline and stepper cards, drop zones, the color picker) read `--vds-radius-fit`, an inherited length. Every surface sets it for its content: its own corner less its border and padding, and never less than `--vds-radius-xs`. A component takes the smaller of its own role and this value, so it needs no observer. Fields and one-line controls do not read it. A surface of your own sets it on its children.

The generic radius-host channels are deliberately not made recursively self-referential. An inner host declaring its own host-r cannot simultaneously use an inset expression calculated from that same property without creating a cycle.

Menu, select and command rows take the panel corner less its border and padding, whether they are hovered, active or selected. `node scripts/check-round-corners.mjs <built docs>` opens every page in every radius mode, with its menus and one item highlighted, and reports a one-line control that is not a capsule in round and pill, an item that does not fit the corner of its list, and a nested part that is squarer or rounder than its container allows.

Open /tests/card-radius.html in the docs development server for 36 regression checks: all four modes, recursion, slots, layout wrappers, explicit overrides, live mode/padding changes, transform stability, and no radius override on root Cards.
