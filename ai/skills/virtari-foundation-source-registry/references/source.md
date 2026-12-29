## docs/source-registry.md

Read [source-registry.md](../../virtari-design-system/references/source-registry.md). It is kept once, in the `virtari-design-system` skill.

## virtari.schema.json

```tsx
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://virtari.dev/schema.json",
  "title": "Virtari source installation configuration",
  "type": "object",
  "additionalProperties": false,
  "required": ["$schema", "target"],
  "properties": {
    "$schema": { "type": "string" },
    "target": {
      "type": "string",
      "description": "Project-relative directory that receives the source-owned Virtari tree.",
      "default": "src/virtari"
    },
    "registry": {
      "type": "string",
      "description": "Registry JSON URL or local path."
    },
    "install": {
      "type": "boolean",
      "description": "Install third-party dependencies after adding source.",
      "default": true
    },
    "skills": {
      "type": "object",
      "additionalProperties": false,
      "description": "Install the portable Virtari Agent Skills bundle and project-level AI contract.",
      "properties": {
        "directory": {
          "type": "string",
          "description": "Project-relative directory that receives portable Agent Skills.",
          "default": ".agents/skills"
        },
        "install": {
          "type": "boolean",
          "description": "Install and validate Virtari skills during initialization.",
          "default": true
        }
      },
      "default": {
        "directory": ".agents/skills",
        "install": true
      }
    }
  }
}

```

## registry.json

```tsx
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "virtari",
  "homepage": "https://github.com/itstheilya/virtari-ui",
  "items": [
    {
      "name": "virtari-license",
      "type": "registry:file",
      "title": "Virtari MIT License",
      "description": "The MIT terms that apply to Virtari source copied into an application.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/virtari-license/LICENSE",
          "type": "registry:file",
          "target": "~/src/virtari/LICENSE"
        }
      ]
    },
    {
      "name": "virtari-notices",
      "type": "registry:file",
      "title": "Third-party notices",
      "description": "The licenses of the icons, flags, motion and data that Virtari source includes or adapts.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/virtari-notices/THIRD_PARTY_NOTICES.md",
          "type": "registry:file",
          "target": "~/src/virtari/THIRD_PARTY_NOTICES.md"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "virtari-base",
      "type": "registry:base",
      "title": "Virtari Base",
      "description": "Virtari cascade layers, design tokens, global reset, primitives, and shared React utilities.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-core#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/virtari-base/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/index.css"
        }
      ],
      "docs": "Import \"./src/virtari/styles/index.css\" once from the application entry point."
    },
    {
      "name": "virtari-charts-core",
      "type": "registry:lib",
      "title": "Charts Core",
      "description": "Chart types, motion, formatting and geometry shared by the Virtari web and React Native charts. No DOM and no React.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/virtari-charts-core/describe.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/charts-core/describe.ts"
        },
        {
          "path": "registry/virtari/virtari-charts-core/format.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/charts-core/format.ts"
        },
        {
          "path": "registry/virtari/virtari-charts-core/geometry.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/charts-core/geometry.ts"
        },
        {
          "path": "registry/virtari/virtari-charts-core/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/charts-core/index.ts"
        },
        {
          "path": "registry/virtari/virtari-charts-core/motion.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/charts-core/motion.ts"
        },
        {
          "path": "registry/virtari/virtari-charts-core/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/charts-core/types.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "virtari-color-engine",
      "type": "registry:lib",
      "title": "Color Engine",
      "description": "Framework-agnostic OKLCH palette generation, contrast selection, and Virtari token export.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/virtari-color-engine/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/color-engine/index.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "virtari-core",
      "type": "registry:style",
      "title": "Core",
      "description": "Base reset, layers, and global primitives for the Virtari design system.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/virtari-core/base.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/core/base.css"
        },
        {
          "path": "registry/virtari/virtari-core/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/core/index.css"
        },
        {
          "path": "registry/virtari/virtari-core/layers.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/core/layers.css"
        },
        {
          "path": "registry/virtari/virtari-core/reset.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/core/reset.css"
        },
        {
          "path": "registry/virtari/virtari-core/utilities.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/core/utilities.css"
        }
      ]
    },
    {
      "name": "primitive-accordion",
      "type": "registry:lib",
      "title": "Accordion Primitive",
      "description": "Headless Accordion behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collapsible#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-accordion/accordion/accordion.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/accordion/accordion.tsx"
        },
        {
          "path": "registry/virtari/primitive-accordion/accordion/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/accordion/index.ts"
        }
      ]
    },
    {
      "name": "primitive-alert-dialog",
      "type": "registry:lib",
      "title": "Alert Dialog Primitive",
      "description": "Headless Alert Dialog behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-alert-dialog/alert-dialog/alert-dialog.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/alert-dialog/alert-dialog.tsx"
        },
        {
          "path": "registry/virtari/primitive-alert-dialog/alert-dialog/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/alert-dialog/index.ts"
        }
      ]
    },
    {
      "name": "primitive-arrow",
      "type": "registry:lib",
      "title": "Arrow Primitive",
      "description": "Headless Arrow behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-arrow/arrow/arrow.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/arrow/arrow.tsx"
        },
        {
          "path": "registry/virtari/primitive-arrow/arrow/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/arrow/index.ts"
        }
      ]
    },
    {
      "name": "primitive-avatar",
      "type": "registry:lib",
      "title": "Avatar Primitive",
      "description": "Headless Avatar behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-is-hydrated#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-avatar/avatar/avatar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/avatar/avatar.tsx"
        },
        {
          "path": "registry/virtari/primitive-avatar/avatar/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/avatar/index.ts"
        }
      ]
    },
    {
      "name": "primitive-checkbox",
      "type": "registry:lib",
      "title": "Checkbox Primitive",
      "description": "Headless Checkbox behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-previous#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-size#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-checkbox/checkbox/checkbox.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/checkbox/checkbox.tsx"
        },
        {
          "path": "registry/virtari/primitive-checkbox/checkbox/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/checkbox/index.ts"
        }
      ]
    },
    {
      "name": "primitive-collapsible",
      "type": "registry:lib",
      "title": "Collapsible Primitive",
      "description": "Headless Collapsible behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-collapsible/collapsible/collapsible.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/collapsible/collapsible.tsx"
        },
        {
          "path": "registry/virtari/primitive-collapsible/collapsible/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/collapsible/index.ts"
        }
      ]
    },
    {
      "name": "primitive-collection",
      "type": "registry:lib",
      "title": "Collection Primitive",
      "description": "Headless Collection behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-collection/collection/collection-legacy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/collection/collection-legacy.tsx"
        },
        {
          "path": "registry/virtari/primitive-collection/collection/collection.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/collection/collection.tsx"
        },
        {
          "path": "registry/virtari/primitive-collection/collection/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/collection/index.ts"
        },
        {
          "path": "registry/virtari/primitive-collection/collection/ordered-dictionary.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/collection/ordered-dictionary.ts"
        }
      ]
    },
    {
      "name": "primitive-compose-refs",
      "type": "registry:lib",
      "title": "Compose Refs Primitive",
      "description": "Headless Compose Refs behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-compose-refs/compose-refs/compose-refs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/compose-refs/compose-refs.tsx"
        },
        {
          "path": "registry/virtari/primitive-compose-refs/compose-refs/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/compose-refs/index.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-context",
      "type": "registry:lib",
      "title": "Context Primitive",
      "description": "Headless Context behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-context/context/create-context.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/context/create-context.tsx"
        },
        {
          "path": "registry/virtari/primitive-context/context/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/context/index.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-control-name",
      "type": "registry:lib",
      "title": "Control Name Primitive",
      "description": "Headless Control Name behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-control-name/control-name/control-name.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/control-name/control-name.ts"
        },
        {
          "path": "registry/virtari/primitive-control-name/control-name/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/control-name/index.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-dialog",
      "type": "registry:lib",
      "title": "Dialog Primitive",
      "description": "Headless Dialog behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-guards#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-scope#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-scroll-lock#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "aria-hidden@^1.2.6"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-dialog/dialog/dialog.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/dialog/dialog.tsx"
        },
        {
          "path": "registry/virtari/primitive-dialog/dialog/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/dialog/index.ts"
        }
      ]
    },
    {
      "name": "primitive-direction",
      "type": "registry:lib",
      "title": "Direction Primitive",
      "description": "Headless Direction behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-direction/direction/direction.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/direction/direction.tsx"
        },
        {
          "path": "registry/virtari/primitive-direction/direction/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/direction/index.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-dismissable-layer",
      "type": "registry:lib",
      "title": "Dismissable Layer Primitive",
      "description": "Headless Dismissable Layer behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-escape-keydown#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-dismissable-layer/dismissable-layer/dismissable-layer.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/dismissable-layer/dismissable-layer.tsx"
        },
        {
          "path": "registry/virtari/primitive-dismissable-layer/dismissable-layer/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/dismissable-layer/index.ts"
        }
      ]
    },
    {
      "name": "primitive-dropdown-menu",
      "type": "registry:lib",
      "title": "Dropdown Menu Primitive",
      "description": "Headless Dropdown Menu behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-dropdown-menu/dropdown-menu/dropdown-menu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/dropdown-menu/dropdown-menu.tsx"
        },
        {
          "path": "registry/virtari/primitive-dropdown-menu/dropdown-menu/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/dropdown-menu/index.ts"
        }
      ]
    },
    {
      "name": "primitive-event-handlers",
      "type": "registry:lib",
      "title": "Event Handlers Primitive",
      "description": "Headless Event Handlers behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-event-handlers/event-handlers/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/event-handlers/index.ts"
        },
        {
          "path": "registry/virtari/primitive-event-handlers/event-handlers/primitive.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/event-handlers/primitive.tsx"
        },
        {
          "path": "registry/virtari/primitive-event-handlers/event-handlers/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/event-handlers/types.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-focus-guards",
      "type": "registry:lib",
      "title": "Focus Guards Primitive",
      "description": "Headless Focus Guards behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-focus-guards/focus-guards/focus-guards.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/focus-guards/focus-guards.tsx"
        },
        {
          "path": "registry/virtari/primitive-focus-guards/focus-guards/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/focus-guards/index.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-focus-scope",
      "type": "registry:lib",
      "title": "Focus Scope Primitive",
      "description": "Headless Focus Scope behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-focus-scope/focus-scope/focus-scope.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/focus-scope/focus-scope.tsx"
        },
        {
          "path": "registry/virtari/primitive-focus-scope/focus-scope/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/focus-scope/index.ts"
        }
      ]
    },
    {
      "name": "primitive-id",
      "type": "registry:lib",
      "title": "Id Primitive",
      "description": "Headless Id behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-id/id/id.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/id/id.tsx"
        },
        {
          "path": "registry/virtari/primitive-id/id/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/id/index.ts"
        }
      ]
    },
    {
      "name": "primitive-label",
      "type": "registry:lib",
      "title": "Label Primitive",
      "description": "Headless Label behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-label/label/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/label/index.ts"
        },
        {
          "path": "registry/virtari/primitive-label/label/label.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/label/label.tsx"
        }
      ]
    },
    {
      "name": "primitive-menu",
      "type": "registry:lib",
      "title": "Menu Primitive",
      "description": "Headless Menu behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-guards#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-scope#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popper#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-roving-focus#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-scroll-lock#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "aria-hidden@^1.2.6"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-menu/menu/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/menu/index.ts"
        },
        {
          "path": "registry/virtari/primitive-menu/menu/menu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/menu/menu.tsx"
        }
      ]
    },
    {
      "name": "primitive-number",
      "type": "registry:lib",
      "title": "Number Primitive",
      "description": "Headless Number behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-number/number/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/number/index.ts"
        },
        {
          "path": "registry/virtari/primitive-number/number/number.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/number/number.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-popover",
      "type": "registry:lib",
      "title": "Popover Primitive",
      "description": "Headless Popover behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-control-name#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-guards#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-scope#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popper#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-scroll-lock#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "aria-hidden@^1.2.6"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-popover/popover/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/popover/index.ts"
        },
        {
          "path": "registry/virtari/primitive-popover/popover/popover.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/popover/popover.tsx"
        }
      ]
    },
    {
      "name": "primitive-popper",
      "type": "registry:lib",
      "title": "Popper Primitive",
      "description": "Headless Popper behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-arrow#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-rect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-size#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "@floating-ui/react-dom@^2.1.8"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-popper/popper/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/popper/index.ts"
        },
        {
          "path": "registry/virtari/primitive-popper/popper/popper.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/popper/popper.tsx"
        }
      ]
    },
    {
      "name": "primitive-portal",
      "type": "registry:lib",
      "title": "Portal Primitive",
      "description": "Headless Portal behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-portal/portal/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/portal/index.ts"
        },
        {
          "path": "registry/virtari/primitive-portal/portal/portal.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/portal/portal.tsx"
        }
      ]
    },
    {
      "name": "primitive-presence",
      "type": "registry:lib",
      "title": "Presence Primitive",
      "description": "Headless Presence behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-presence/presence/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/presence/index.ts"
        },
        {
          "path": "registry/virtari/primitive-presence/presence/presence.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/presence/presence.tsx"
        },
        {
          "path": "registry/virtari/primitive-presence/presence/use-state-machine.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/presence/use-state-machine.tsx"
        }
      ]
    },
    {
      "name": "primitive-primitive",
      "type": "registry:lib",
      "title": "Primitive Primitive",
      "description": "Headless Primitive behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-primitive/primitive/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/primitive/index.ts"
        },
        {
          "path": "registry/virtari/primitive-primitive/primitive/primitive.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/primitive/primitive.tsx"
        }
      ]
    },
    {
      "name": "primitive-progress",
      "type": "registry:lib",
      "title": "Progress Primitive",
      "description": "Headless Progress behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-progress/progress/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/progress/index.ts"
        },
        {
          "path": "registry/virtari/primitive-progress/progress/progress.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/progress/progress.tsx"
        }
      ]
    },
    {
      "name": "primitive-radio-group",
      "type": "registry:lib",
      "title": "Radio Group Primitive",
      "description": "Headless Radio Group behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-roving-focus#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-fieldset-disabled#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-previous#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-size#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-radio-group/radio-group/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/radio-group/index.ts"
        },
        {
          "path": "registry/virtari/primitive-radio-group/radio-group/radio-group.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/radio-group/radio-group.tsx"
        },
        {
          "path": "registry/virtari/primitive-radio-group/radio-group/radio.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/radio-group/radio.tsx"
        }
      ]
    },
    {
      "name": "primitive-rect",
      "type": "registry:lib",
      "title": "Rect Primitive",
      "description": "Headless Rect behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-rect/rect/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/rect/index.ts"
        },
        {
          "path": "registry/virtari/primitive-rect/rect/observe-element-rect.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/rect/observe-element-rect.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-roving-focus",
      "type": "registry:lib",
      "title": "Roving Focus Primitive",
      "description": "Headless Roving Focus behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-roving-focus/roving-focus/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/roving-focus/index.ts"
        },
        {
          "path": "registry/virtari/primitive-roving-focus/roving-focus/roving-focus-group.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/roving-focus/roving-focus-group.tsx"
        }
      ]
    },
    {
      "name": "primitive-scroll-area",
      "type": "registry:lib",
      "title": "Scroll Area Primitive",
      "description": "Headless Scroll Area behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-number#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-scroll-area/scroll-area/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/scroll-area/index.ts"
        },
        {
          "path": "registry/virtari/primitive-scroll-area/scroll-area/scroll-area.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/scroll-area/scroll-area.tsx"
        },
        {
          "path": "registry/virtari/primitive-scroll-area/scroll-area/use-state-machine.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/scroll-area/use-state-machine.ts"
        }
      ]
    },
    {
      "name": "primitive-scroll-lock",
      "type": "registry:lib",
      "title": "Scroll Lock Primitive",
      "description": "Headless Scroll Lock behavior used by Virtari components.",
      "author": "Virtari",
      "dependencies": [
        "react-remove-scroll@^2.7.2"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-scroll-lock/scroll-lock/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/scroll-lock/index.ts"
        },
        {
          "path": "registry/virtari/primitive-scroll-lock/scroll-lock/scroll-lock.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/scroll-lock/scroll-lock.tsx"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-select",
      "type": "registry:lib",
      "title": "Select Primitive",
      "description": "Headless Select behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-control-name#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-guards#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-scope#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-number#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popper#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-scroll-lock#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-previous#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-visually-hidden#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "aria-hidden@^1.2.6"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-select/select/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/select/index.ts"
        },
        {
          "path": "registry/virtari/primitive-select/select/select.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/select/select.tsx"
        }
      ]
    },
    {
      "name": "primitive-separator",
      "type": "registry:lib",
      "title": "Separator Primitive",
      "description": "Headless Separator behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-separator/separator/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/separator/index.ts"
        },
        {
          "path": "registry/virtari/primitive-separator/separator/separator.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/separator/separator.tsx"
        }
      ]
    },
    {
      "name": "primitive-slider",
      "type": "registry:lib",
      "title": "Slider Primitive",
      "description": "Headless Slider behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-number#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-fieldset-disabled#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-previous#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-size#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-slider/slider/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/slider/index.ts"
        },
        {
          "path": "registry/virtari/primitive-slider/slider/slider.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/slider/slider.tsx"
        }
      ]
    },
    {
      "name": "primitive-slot",
      "type": "registry:lib",
      "title": "Slot Primitive",
      "description": "Headless Slot behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-slot/slot/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/slot/index.ts"
        },
        {
          "path": "registry/virtari/primitive-slot/slot/slot.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/slot/slot.tsx"
        }
      ]
    },
    {
      "name": "primitive-switch",
      "type": "registry:lib",
      "title": "Switch Primitive",
      "description": "Headless Switch behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-previous#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-size#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-switch/switch/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/switch/index.ts"
        },
        {
          "path": "registry/virtari/primitive-switch/switch/switch.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/switch/switch.tsx"
        }
      ]
    },
    {
      "name": "primitive-tabs",
      "type": "registry:lib",
      "title": "Tabs Primitive",
      "description": "Headless Tabs behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-roving-focus#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-tabs/tabs/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/tabs/index.ts"
        },
        {
          "path": "registry/virtari/primitive-tabs/tabs/tabs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/tabs/tabs.tsx"
        }
      ]
    },
    {
      "name": "primitive-toast",
      "type": "registry:lib",
      "title": "Toast Primitive",
      "description": "Headless Toast behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-visually-hidden#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-toast/toast/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/toast/index.ts"
        },
        {
          "path": "registry/virtari/primitive-toast/toast/toast.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/toast/toast.tsx"
        }
      ]
    },
    {
      "name": "primitive-toggle",
      "type": "registry:lib",
      "title": "Toggle Primitive",
      "description": "Headless Toggle behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-toggle/toggle/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/toggle/index.ts"
        },
        {
          "path": "registry/virtari/primitive-toggle/toggle/toggle.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/toggle/toggle.tsx"
        }
      ]
    },
    {
      "name": "primitive-tooltip",
      "type": "registry:lib",
      "title": "Tooltip Primitive",
      "description": "Headless Tooltip behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popper#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-visually-hidden#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-tooltip/tooltip/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/tooltip/index.ts"
        },
        {
          "path": "registry/virtari/primitive-tooltip/tooltip/tooltip.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/tooltip/tooltip.tsx"
        }
      ]
    },
    {
      "name": "primitive-use-callback-ref",
      "type": "registry:lib",
      "title": "Use Callback Ref Primitive",
      "description": "Headless Use Callback Ref behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-use-callback-ref/use-callback-ref/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-callback-ref/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-callback-ref/use-callback-ref/use-callback-ref.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-callback-ref/use-callback-ref.tsx"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-use-controllable-state",
      "type": "registry:lib",
      "title": "Use Controllable State Primitive",
      "description": "Headless Use Controllable State behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-use-effect-event#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-use-controllable-state/use-controllable-state/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-controllable-state/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-controllable-state/use-controllable-state/use-controllable-state-reducer.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-controllable-state/use-controllable-state-reducer.tsx"
        },
        {
          "path": "registry/virtari/primitive-use-controllable-state/use-controllable-state/use-controllable-state.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-controllable-state/use-controllable-state.tsx"
        }
      ]
    },
    {
      "name": "primitive-use-effect-event",
      "type": "registry:lib",
      "title": "Use Effect Event Primitive",
      "description": "Headless Use Effect Event behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-use-effect-event/use-effect-event/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-effect-event/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-effect-event/use-effect-event/use-effect-event.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-effect-event/use-effect-event.tsx"
        }
      ]
    },
    {
      "name": "primitive-use-escape-keydown",
      "type": "registry:lib",
      "title": "Use Escape Keydown Primitive",
      "description": "Headless Use Escape Keydown behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-use-escape-keydown/use-escape-keydown/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-escape-keydown/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-escape-keydown/use-escape-keydown/use-escape-keydown.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-escape-keydown/use-escape-keydown.tsx"
        }
      ]
    },
    {
      "name": "primitive-use-fieldset-disabled",
      "type": "registry:lib",
      "title": "Use Fieldset Disabled Primitive",
      "description": "Headless Use Fieldset Disabled behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-use-fieldset-disabled/use-fieldset-disabled/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-fieldset-disabled/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-fieldset-disabled/use-fieldset-disabled/use-fieldset-disabled.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-fieldset-disabled/use-fieldset-disabled.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-use-is-hydrated",
      "type": "registry:lib",
      "title": "Use Is Hydrated Primitive",
      "description": "Headless Use Is Hydrated behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-use-is-hydrated/use-is-hydrated/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-is-hydrated/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-is-hydrated/use-is-hydrated/use-is-hydrated.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-is-hydrated/use-is-hydrated.tsx"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-use-layout-effect",
      "type": "registry:lib",
      "title": "Use Layout Effect Primitive",
      "description": "Headless Use Layout Effect behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-use-layout-effect/use-layout-effect/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-layout-effect/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-layout-effect/use-layout-effect/use-layout-effect.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-layout-effect/use-layout-effect.tsx"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-use-previous",
      "type": "registry:lib",
      "title": "Use Previous Primitive",
      "description": "Headless Use Previous behavior used by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/primitive-use-previous/use-previous/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-previous/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-previous/use-previous/use-previous.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-previous/use-previous.tsx"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "primitive-use-rect",
      "type": "registry:lib",
      "title": "Use Rect Primitive",
      "description": "Headless Use Rect behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-rect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-use-rect/use-rect/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-rect/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-rect/use-rect/use-rect.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-rect/use-rect.tsx"
        }
      ]
    },
    {
      "name": "primitive-use-size",
      "type": "registry:lib",
      "title": "Use Size Primitive",
      "description": "Headless Use Size behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-use-size/use-size/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-size/index.ts"
        },
        {
          "path": "registry/virtari/primitive-use-size/use-size/use-size.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/use-size/use-size.tsx"
        }
      ]
    },
    {
      "name": "primitive-visually-hidden",
      "type": "registry:lib",
      "title": "Visually Hidden Primitive",
      "description": "Headless Visually Hidden behavior used by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/primitive-visually-hidden/visually-hidden/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/visually-hidden/index.ts"
        },
        {
          "path": "registry/virtari/primitive-visually-hidden/visually-hidden/visually-hidden.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/lib/primitives/visually-hidden/visually-hidden.tsx"
        }
      ]
    },
    {
      "name": "virtari-primitives",
      "type": "registry:lib",
      "title": "Virtari Primitives",
      "description": "Complete headless primitive collection. Component installs use smaller primitive items automatically.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-accordion#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-alert-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-arrow#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-avatar#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-checkbox#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-collapsible#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-collection#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-compose-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-context#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-control-name#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dismissable-layer#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dropdown-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-event-handlers#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-guards#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-focus-scope#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-id#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-label#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-number#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popover#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popper#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-presence#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-primitive#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-progress#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-radio-group#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-rect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-roving-focus#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-scroll-area#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-scroll-lock#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-select#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-separator#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slider#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-switch#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-tabs#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-toast#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-toggle#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-tooltip#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-callback-ref#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-controllable-state#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-effect-event#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-escape-keydown#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-fieldset-disabled#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-is-hydrated#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-previous#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-rect#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-size#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-visually-hidden#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "accordion",
      "type": "registry:ui",
      "title": "Accordion",
      "description": "Accordion source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-accordion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/accordion/Accordion.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/accordion/Accordion.css"
        },
        {
          "path": "registry/virtari/accordion/Accordion.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/accordion/Accordion.tokens.css"
        },
        {
          "path": "registry/virtari/accordion/Accordion.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/accordion/Accordion.tsx"
        },
        {
          "path": "registry/virtari/accordion/FAQAccordion.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/accordion/FAQAccordion.tsx"
        },
        {
          "path": "registry/virtari/accordion/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/accordion/index.ts"
        },
        {
          "path": "registry/virtari/accordion/useHeightHandoff.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/accordion/useHeightHandoff.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/accordion\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "alert",
      "type": "registry:ui",
      "title": "Alert",
      "description": "Alert source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/alert/Alert.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert/Alert.css"
        },
        {
          "path": "registry/virtari/alert/Alert.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert/Alert.tokens.css"
        },
        {
          "path": "registry/virtari/alert/Alert.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert/Alert.tsx"
        },
        {
          "path": "registry/virtari/alert/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert/index.ts"
        },
        {
          "path": "registry/virtari/alert/useAlertPresence.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert/useAlertPresence.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/alert\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "alert-dialog",
      "type": "registry:ui",
      "title": "Alert Dialog",
      "description": "Alert Dialog source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-alert-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/alert-dialog/AlertDialog.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert-dialog/AlertDialog.css"
        },
        {
          "path": "registry/virtari/alert-dialog/AlertDialog.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert-dialog/AlertDialog.tsx"
        },
        {
          "path": "registry/virtari/alert-dialog/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/alert-dialog/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/alert-dialog\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "avatar",
      "type": "registry:ui",
      "title": "Avatar",
      "description": "Avatar source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-avatar#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/avatar/Avatar.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/avatar/Avatar.css"
        },
        {
          "path": "registry/virtari/avatar/Avatar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/avatar/Avatar.tsx"
        },
        {
          "path": "registry/virtari/avatar/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/avatar/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/avatar\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "badge",
      "type": "registry:ui",
      "title": "Badge",
      "description": "Badge source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/badge/Badge.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/badge/Badge.css"
        },
        {
          "path": "registry/virtari/badge/Badge.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/badge/Badge.tokens.css"
        },
        {
          "path": "registry/virtari/badge/Badge.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/badge/Badge.tsx"
        },
        {
          "path": "registry/virtari/badge/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/badge/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/badge\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "bottom-nav",
      "type": "registry:ui",
      "title": "Bottom Nav",
      "description": "Bottom Nav source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-drag-selection#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-travel#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/bottom-nav/BottomNav.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/BottomNav.css"
        },
        {
          "path": "registry/virtari/bottom-nav/BottomNav.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/BottomNav.tokens.css"
        },
        {
          "path": "registry/virtari/bottom-nav/BottomNav.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/BottomNav.tsx"
        },
        {
          "path": "registry/virtari/bottom-nav/BottomNavBadge.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/BottomNavBadge.tsx"
        },
        {
          "path": "registry/virtari/bottom-nav/BottomNavFab.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/BottomNavFab.tsx"
        },
        {
          "path": "registry/virtari/bottom-nav/BottomNavItem.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/BottomNavItem.tsx"
        },
        {
          "path": "registry/virtari/bottom-nav/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/context.ts"
        },
        {
          "path": "registry/virtari/bottom-nav/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/index.ts"
        },
        {
          "path": "registry/virtari/bottom-nav/use-travel-indicator.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/use-travel-indicator.ts"
        },
        {
          "path": "registry/virtari/bottom-nav/useAutoHide.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/bottom-nav/useAutoHide.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/bottom-nav\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "breadcrumb",
      "type": "registry:ui",
      "title": "Breadcrumb",
      "description": "Breadcrumb source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/dropdown-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/breadcrumb/Breadcrumb.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/breadcrumb/Breadcrumb.css"
        },
        {
          "path": "registry/virtari/breadcrumb/Breadcrumb.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/breadcrumb/Breadcrumb.tokens.css"
        },
        {
          "path": "registry/virtari/breadcrumb/Breadcrumb.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/breadcrumb/Breadcrumb.tsx"
        },
        {
          "path": "registry/virtari/breadcrumb/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/breadcrumb/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/breadcrumb\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "button",
      "type": "registry:ui",
      "title": "Button",
      "description": "Button source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-liquid-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-liquid-swap#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/button/animations.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/animations.css"
        },
        {
          "path": "registry/virtari/button/Button.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/Button.css"
        },
        {
          "path": "registry/virtari/button/Button.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/Button.tokens.css"
        },
        {
          "path": "registry/virtari/button/Button.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/Button.tsx"
        },
        {
          "path": "registry/virtari/button/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/context.ts"
        },
        {
          "path": "registry/virtari/button/effects.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/effects.css"
        },
        {
          "path": "registry/virtari/button/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/button/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/button\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "button-group",
      "type": "registry:ui",
      "title": "Button Group",
      "description": "Button Group source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/button-group/ButtonGroup.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/button-group/ButtonGroup.css"
        },
        {
          "path": "registry/virtari/button-group/ButtonGroup.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/button-group/ButtonGroup.tokens.css"
        },
        {
          "path": "registry/virtari/button-group/ButtonGroup.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/button-group/ButtonGroup.tsx"
        },
        {
          "path": "registry/virtari/button-group/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/button-group/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/button-group\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "card",
      "type": "registry:ui",
      "title": "Card",
      "description": "Card source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/card/Card.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/card/Card.css"
        },
        {
          "path": "registry/virtari/card/Card.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/card/Card.tokens.css"
        },
        {
          "path": "registry/virtari/card/Card.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/card/Card.tsx"
        },
        {
          "path": "registry/virtari/card/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/card/index.ts"
        },
        {
          "path": "registry/virtari/card/useNestedCardRadius.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/card/useNestedCardRadius.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/card\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "carousel",
      "type": "registry:ui",
      "title": "Carousel",
      "description": "Carousel source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "swiper@^12.1.2"
      ],
      "files": [
        {
          "path": "registry/virtari/carousel/Carousel.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/carousel/Carousel.css"
        },
        {
          "path": "registry/virtari/carousel/Carousel.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/carousel/Carousel.tokens.css"
        },
        {
          "path": "registry/virtari/carousel/Carousel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/carousel/Carousel.tsx"
        },
        {
          "path": "registry/virtari/carousel/effects.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/carousel/effects.ts"
        },
        {
          "path": "registry/virtari/carousel/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/carousel/index.ts"
        },
        {
          "path": "registry/virtari/carousel/momentum.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/carousel/momentum.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/carousel\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "charts",
      "type": "registry:ui",
      "title": "Charts",
      "description": "Charts source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/card#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-charts-core#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "react-is@^18.0.0 || ^19.0.0",
        "recharts@^3.11.3"
      ],
      "files": [
        {
          "path": "registry/virtari/charts/AreaChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/AreaChart.tsx"
        },
        {
          "path": "registry/virtari/charts/BarChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/BarChart.tsx"
        },
        {
          "path": "registry/virtari/charts/CandlestickChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/CandlestickChart.tsx"
        },
        {
          "path": "registry/virtari/charts/ChartCard.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/ChartCard.tsx"
        },
        {
          "path": "registry/virtari/charts/ChartFrame.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/ChartFrame.tsx"
        },
        {
          "path": "registry/virtari/charts/Charts.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/Charts.css"
        },
        {
          "path": "registry/virtari/charts/Charts.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/Charts.tokens.css"
        },
        {
          "path": "registry/virtari/charts/ChartTooltip.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/ChartTooltip.tsx"
        },
        {
          "path": "registry/virtari/charts/ChartValue.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/ChartValue.tsx"
        },
        {
          "path": "registry/virtari/charts/color.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/color.ts"
        },
        {
          "path": "registry/virtari/charts/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/context.ts"
        },
        {
          "path": "registry/virtari/charts/DonutChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/DonutChart.tsx"
        },
        {
          "path": "registry/virtari/charts/FunnelChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/FunnelChart.tsx"
        },
        {
          "path": "registry/virtari/charts/GaugeChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/GaugeChart.tsx"
        },
        {
          "path": "registry/virtari/charts/HeatmapChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/HeatmapChart.tsx"
        },
        {
          "path": "registry/virtari/charts/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/index.ts"
        },
        {
          "path": "registry/virtari/charts/LineChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/LineChart.tsx"
        },
        {
          "path": "registry/virtari/charts/LiveChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/LiveChart.tsx"
        },
        {
          "path": "registry/virtari/charts/marks.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/marks.tsx"
        },
        {
          "path": "registry/virtari/charts/parts.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/parts.tsx"
        },
        {
          "path": "registry/virtari/charts/RadarChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/RadarChart.tsx"
        },
        {
          "path": "registry/virtari/charts/RangeChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/RangeChart.tsx"
        },
        {
          "path": "registry/virtari/charts/RankChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/RankChart.tsx"
        },
        {
          "path": "registry/virtari/charts/RingChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/RingChart.tsx"
        },
        {
          "path": "registry/virtari/charts/SankeyChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/SankeyChart.tsx"
        },
        {
          "path": "registry/virtari/charts/ScatterChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/ScatterChart.tsx"
        },
        {
          "path": "registry/virtari/charts/Sparkline.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/Sparkline.tsx"
        },
        {
          "path": "registry/virtari/charts/spring.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/spring.ts"
        },
        {
          "path": "registry/virtari/charts/StatusChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/StatusChart.tsx"
        },
        {
          "path": "registry/virtari/charts/TreemapChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/TreemapChart.tsx"
        },
        {
          "path": "registry/virtari/charts/useWidth.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/useWidth.ts"
        },
        {
          "path": "registry/virtari/charts/WaterfallChart.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/charts/WaterfallChart.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/charts\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "checkbox",
      "type": "registry:ui",
      "title": "Checkbox",
      "description": "Checkbox source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-checkbox#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/checkbox/Checkbox.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/Checkbox.css"
        },
        {
          "path": "registry/virtari/checkbox/Checkbox.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/Checkbox.tokens.css"
        },
        {
          "path": "registry/virtari/checkbox/Checkbox.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/Checkbox.tsx"
        },
        {
          "path": "registry/virtari/checkbox/CheckboxCard.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/CheckboxCard.css"
        },
        {
          "path": "registry/virtari/checkbox/CheckboxCard.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/CheckboxCard.tsx"
        },
        {
          "path": "registry/virtari/checkbox/CheckboxField.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/CheckboxField.css"
        },
        {
          "path": "registry/virtari/checkbox/CheckboxField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/CheckboxField.tsx"
        },
        {
          "path": "registry/virtari/checkbox/CheckboxGroup.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/CheckboxGroup.css"
        },
        {
          "path": "registry/virtari/checkbox/CheckboxGroup.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/CheckboxGroup.tsx"
        },
        {
          "path": "registry/virtari/checkbox/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/context.ts"
        },
        {
          "path": "registry/virtari/checkbox/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/index.ts"
        },
        {
          "path": "registry/virtari/checkbox/PillCheckbox.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/PillCheckbox.css"
        },
        {
          "path": "registry/virtari/checkbox/PillCheckbox.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/checkbox/PillCheckbox.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/checkbox\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "chip",
      "type": "registry:ui",
      "title": "Chip",
      "description": "Chip source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/chip/Chip.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/chip/Chip.css"
        },
        {
          "path": "registry/virtari/chip/Chip.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/chip/Chip.tokens.css"
        },
        {
          "path": "registry/virtari/chip/Chip.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/chip/Chip.tsx"
        },
        {
          "path": "registry/virtari/chip/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/chip/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/chip\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "code",
      "type": "registry:ui",
      "title": "Code",
      "description": "Code source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/copy-button#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "@codemirror/autocomplete@^6.18.4",
        "@codemirror/commands@^6.7.1",
        "@codemirror/lang-css@^6.3.1",
        "@codemirror/lang-go@^6.0.1",
        "@codemirror/lang-html@^6.4.9",
        "@codemirror/lang-javascript@^6.2.2",
        "@codemirror/lang-json@^6.0.1",
        "@codemirror/lang-markdown@^6.3.1",
        "@codemirror/lang-python@^6.1.6",
        "@codemirror/lang-rust@^6.0.1",
        "@codemirror/lang-sql@^6.8.0",
        "@codemirror/lang-xml@^6.1.0",
        "@codemirror/lang-yaml@^6.1.2",
        "@codemirror/language@^6.10.6",
        "@codemirror/search@^6.5.8",
        "@codemirror/state@^6.5.0",
        "@codemirror/view@^6.36.0",
        "@lezer/highlight@^1.2.1",
        "@uiw/react-codemirror@^4.23.7"
      ],
      "files": [
        {
          "path": "registry/virtari/code/Code.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/Code.css"
        },
        {
          "path": "registry/virtari/code/Code.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/Code.tokens.css"
        },
        {
          "path": "registry/virtari/code/CodeBlock.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/CodeBlock.tsx"
        },
        {
          "path": "registry/virtari/code/CodeEditor.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/CodeEditor.tsx"
        },
        {
          "path": "registry/virtari/code/extensions.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/extensions.ts"
        },
        {
          "path": "registry/virtari/code/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/index.ts"
        },
        {
          "path": "registry/virtari/code/InlineCode.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/InlineCode.tsx"
        },
        {
          "path": "registry/virtari/code/languages.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/languages.ts"
        },
        {
          "path": "registry/virtari/code/StaticCode.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/StaticCode.tsx"
        },
        {
          "path": "registry/virtari/code/theme.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/theme.ts"
        },
        {
          "path": "registry/virtari/code/useCodeLanguage.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/code/useCodeLanguage.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/code\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "collapsible",
      "type": "registry:ui",
      "title": "Collapsible",
      "description": "Collapsible source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-collapsible#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/collapsible/Collapsible.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/collapsible/Collapsible.css"
        },
        {
          "path": "registry/virtari/collapsible/Collapsible.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/collapsible/Collapsible.tsx"
        },
        {
          "path": "registry/virtari/collapsible/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/collapsible/index.ts"
        },
        {
          "path": "registry/virtari/collapsible/useHeightHandoff.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/collapsible/useHeightHandoff.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/collapsible\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "color-picker",
      "type": "registry:ui",
      "title": "Color Picker",
      "description": "Color Picker source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/input#cli-v0.2.0",
        "itstheilya/virtari-ui/popover#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/textarea#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/color-picker/color-utils.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/color-utils.ts"
        },
        {
          "path": "registry/virtari/color-picker/ColorPicker.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/ColorPicker.css"
        },
        {
          "path": "registry/virtari/color-picker/ColorPicker.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/ColorPicker.tokens.css"
        },
        {
          "path": "registry/virtari/color-picker/ColorPicker.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/ColorPicker.tsx"
        },
        {
          "path": "registry/virtari/color-picker/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/index.ts"
        },
        {
          "path": "registry/virtari/color-picker/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/types.ts"
        },
        {
          "path": "registry/virtari/color-picker/useControllableState.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/useControllableState.ts"
        },
        {
          "path": "registry/virtari/color-picker/useFieldsetDisabled.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-picker/useFieldsetDisabled.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/color-picker\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "color-ring",
      "type": "registry:ui",
      "title": "Color Ring",
      "description": "Color Ring source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/color-ring/color.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-ring/color.ts"
        },
        {
          "path": "registry/virtari/color-ring/ColorRing.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-ring/ColorRing.css"
        },
        {
          "path": "registry/virtari/color-ring/ColorRing.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-ring/ColorRing.tsx"
        },
        {
          "path": "registry/virtari/color-ring/drop.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-ring/drop.ts"
        },
        {
          "path": "registry/virtari/color-ring/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-ring/index.ts"
        },
        {
          "path": "registry/virtari/color-ring/turn.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/color-ring/turn.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/color-ring\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "command",
      "type": "registry:ui",
      "title": "Command",
      "description": "Command source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/kbd#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-keyboard#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-hotkey#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-traveling-highlight#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "cmdk@^1.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/command/Command.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/command/Command.css"
        },
        {
          "path": "registry/virtari/command/Command.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/command/Command.tokens.css"
        },
        {
          "path": "registry/virtari/command/Command.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/command/Command.tsx"
        },
        {
          "path": "registry/virtari/command/CommandDialog.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/command/CommandDialog.tsx"
        },
        {
          "path": "registry/virtari/command/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/command/index.ts"
        },
        {
          "path": "registry/virtari/command/shortcut.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/command/shortcut.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/command\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "copy-button",
      "type": "registry:ui",
      "title": "Copy Button",
      "description": "Copy Button source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-liquid-swap#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/copy-button/CopyButton.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/copy-button/CopyButton.css"
        },
        {
          "path": "registry/virtari/copy-button/CopyButton.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/copy-button/CopyButton.tokens.css"
        },
        {
          "path": "registry/virtari/copy-button/CopyButton.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/copy-button/CopyButton.tsx"
        },
        {
          "path": "registry/virtari/copy-button/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/copy-button/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/copy-button\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "data-table",
      "type": "registry:ui",
      "title": "Data Table",
      "description": "Data Table source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/avatar#cli-v0.2.0",
        "itstheilya/virtari-ui/badge#cli-v0.2.0",
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/card#cli-v0.2.0",
        "itstheilya/virtari-ui/checkbox#cli-v0.2.0",
        "itstheilya/virtari-ui/chip#cli-v0.2.0",
        "itstheilya/virtari-ui/copy-button#cli-v0.2.0",
        "itstheilya/virtari-ui/drawer#cli-v0.2.0",
        "itstheilya/virtari-ui/dropdown-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/input#cli-v0.2.0",
        "itstheilya/virtari-ui/pagination#cli-v0.2.0",
        "itstheilya/virtari-ui/popover#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/spinner#cli-v0.2.0",
        "itstheilya/virtari-ui/switch#cli-v0.2.0",
        "itstheilya/virtari-ui/tabs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@dnd-kit/core@^6.1.0",
        "@dnd-kit/sortable@^8.0.0 || ^10.0.0",
        "@dnd-kit/utilities@^3.2.0",
        "@tabler/icons-react@^3.0.0",
        "@tanstack/react-table@^8.21.0",
        "@tanstack/react-virtual@^3.10.0"
      ],
      "files": [
        {
          "path": "registry/virtari/data-table/bulk/BulkActions.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/bulk/BulkActions.tsx"
        },
        {
          "path": "registry/virtari/data-table/bulk/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/bulk/index.ts"
        },
        {
          "path": "registry/virtari/data-table/cells/ActionsCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/ActionsCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/AvatarCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/AvatarCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/BadgeCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/BadgeCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/CopyableCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/CopyableCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/DateCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/DateCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/index.ts"
        },
        {
          "path": "registry/virtari/data-table/cells/LinkCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/LinkCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/NumberCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/NumberCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/cells/TextCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/cells/TextCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/ColumnMenu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/ColumnMenu.tsx"
        },
        {
          "path": "registry/virtari/data-table/customize/CustomizeDrawer.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/customize/CustomizeDrawer.tsx"
        },
        {
          "path": "registry/virtari/data-table/customize/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/customize/index.ts"
        },
        {
          "path": "registry/virtari/data-table/DataTable.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/DataTable.css"
        },
        {
          "path": "registry/virtari/data-table/DataTable.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/DataTable.tokens.css"
        },
        {
          "path": "registry/virtari/data-table/DataTable.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/DataTable.tsx"
        },
        {
          "path": "registry/virtari/data-table/DataTableContext.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/DataTableContext.tsx"
        },
        {
          "path": "registry/virtari/data-table/DataTableNamespace.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/DataTableNamespace.ts"
        },
        {
          "path": "registry/virtari/data-table/dnd/DndProvider.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/DndProvider.tsx"
        },
        {
          "path": "registry/virtari/data-table/dnd/drag-dom.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/drag-dom.ts"
        },
        {
          "path": "registry/virtari/data-table/dnd/DraggableHeaderCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/DraggableHeaderCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/dnd/move-context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/move-context.ts"
        },
        {
          "path": "registry/virtari/data-table/dnd/RowDrag.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/RowDrag.tsx"
        },
        {
          "path": "registry/virtari/data-table/dnd/sensors.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/sensors.ts"
        },
        {
          "path": "registry/virtari/data-table/dnd/use-column-dnd.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/dnd/use-column-dnd.ts"
        },
        {
          "path": "registry/virtari/data-table/drag-context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/drag-context.ts"
        },
        {
          "path": "registry/virtari/data-table/editing/CellEditor.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/editing/CellEditor.tsx"
        },
        {
          "path": "registry/virtari/data-table/editing/EditableCell.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/editing/EditableCell.tsx"
        },
        {
          "path": "registry/virtari/data-table/editing/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/editing/index.ts"
        },
        {
          "path": "registry/virtari/data-table/editing/use-cell-edit.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/editing/use-cell-edit.ts"
        },
        {
          "path": "registry/virtari/data-table/filter-bar/FilterBar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filter-bar/FilterBar.tsx"
        },
        {
          "path": "registry/virtari/data-table/filter-bar/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filter-bar/index.ts"
        },
        {
          "path": "registry/virtari/data-table/filter-drawer/FilterConfigPanel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filter-drawer/FilterConfigPanel.tsx"
        },
        {
          "path": "registry/virtari/data-table/filter-drawer/FilterDrawer.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filter-drawer/FilterDrawer.tsx"
        },
        {
          "path": "registry/virtari/data-table/filter-drawer/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filter-drawer/index.ts"
        },
        {
          "path": "registry/virtari/data-table/filter-drawer/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filter-drawer/types.ts"
        },
        {
          "path": "registry/virtari/data-table/filters/DateFilter.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/DateFilter.tsx"
        },
        {
          "path": "registry/virtari/data-table/filters/FilterPopover.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/FilterPopover.tsx"
        },
        {
          "path": "registry/virtari/data-table/filters/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/index.ts"
        },
        {
          "path": "registry/virtari/data-table/filters/NumberFilter.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/NumberFilter.tsx"
        },
        {
          "path": "registry/virtari/data-table/filters/OptionSelect.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/OptionSelect.tsx"
        },
        {
          "path": "registry/virtari/data-table/filters/SelectFilter.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/SelectFilter.tsx"
        },
        {
          "path": "registry/virtari/data-table/filters/TextFilter.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/filters/TextFilter.tsx"
        },
        {
          "path": "registry/virtari/data-table/index.dnd.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/index.dnd.ts"
        },
        {
          "path": "registry/virtari/data-table/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/index.ts"
        },
        {
          "path": "registry/virtari/data-table/labels.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/labels.ts"
        },
        {
          "path": "registry/virtari/data-table/pagination/adapter.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/pagination/adapter.tsx"
        },
        {
          "path": "registry/virtari/data-table/pagination/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/pagination/index.ts"
        },
        {
          "path": "registry/virtari/data-table/preferences.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/preferences.ts"
        },
        {
          "path": "registry/virtari/data-table/toolbar/ActionButtons.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/toolbar/ActionButtons.tsx"
        },
        {
          "path": "registry/virtari/data-table/toolbar/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/toolbar/index.ts"
        },
        {
          "path": "registry/virtari/data-table/toolbar/SearchField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/toolbar/SearchField.tsx"
        },
        {
          "path": "registry/virtari/data-table/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/types.ts"
        },
        {
          "path": "registry/virtari/data-table/use-auto-fit-column.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/use-auto-fit-column.ts"
        },
        {
          "path": "registry/virtari/data-table/use-column-filter.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/use-column-filter.ts"
        },
        {
          "path": "registry/virtari/data-table/use-column-resize.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/use-column-resize.ts"
        },
        {
          "path": "registry/virtari/data-table/use-controllable-state.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/use-controllable-state.ts"
        },
        {
          "path": "registry/virtari/data-table/use-data-table.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/use-data-table.ts"
        },
        {
          "path": "registry/virtari/data-table/use-keyboard-grid-nav.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/use-keyboard-grid-nav.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/announce.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/announce.tsx"
        },
        {
          "path": "registry/virtari/data-table/utils/card-layout.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/card-layout.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/column-label.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/column-label.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/columns.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/columns.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/css-vars.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/css-vars.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/data-attrs.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/data-attrs.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/measure-cell.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/measure-cell.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/reorder.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/reorder.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/row-position.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/row-position.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/scroll-sync.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/scroll-sync.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/sticky.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/sticky.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/use-scroll-drag.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/use-scroll-drag.ts"
        },
        {
          "path": "registry/virtari/data-table/utils/use-sticky-stack.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/utils/use-sticky-stack.ts"
        },
        {
          "path": "registry/virtari/data-table/views/Board.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/Board.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/Cards.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/Cards.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/index.ts"
        },
        {
          "path": "registry/virtari/data-table/views/List.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/List.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/RowBatch.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/RowBatch.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/RowCard.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/RowCard.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/RowParts.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/RowParts.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/use-view-rows.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/use-view-rows.ts"
        },
        {
          "path": "registry/virtari/data-table/views/ViewModeToggle.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/ViewModeToggle.tsx"
        },
        {
          "path": "registry/virtari/data-table/views/Views.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/views/Views.tsx"
        },
        {
          "path": "registry/virtari/data-table/virtualizer.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/data-table/virtualizer.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/data-table\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "date-picker",
      "type": "registry:ui",
      "title": "Date Picker",
      "description": "Date Picker source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/drawer#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popover#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-use-layout-effect#cli-v0.2.0",
        "itstheilya/virtari-ui/radio-group#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@internationalized/date@^3.5.6",
        "@react-aria/calendar@^3.5.14",
        "@react-aria/datepicker@^3.11.5",
        "@react-aria/i18n@^3.12.3",
        "@react-stately/calendar@^3.5.5",
        "@react-stately/datepicker@^3.10.3",
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/date-picker/aria-button.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/aria-button.ts"
        },
        {
          "path": "registry/virtari/date-picker/Calendar.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/Calendar.css"
        },
        {
          "path": "registry/virtari/date-picker/Calendar.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/Calendar.tokens.css"
        },
        {
          "path": "registry/virtari/date-picker/Calendar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/Calendar.tsx"
        },
        {
          "path": "registry/virtari/date-picker/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/context.ts"
        },
        {
          "path": "registry/virtari/date-picker/date-utils.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/date-utils.ts"
        },
        {
          "path": "registry/virtari/date-picker/DateField.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DateField.css"
        },
        {
          "path": "registry/virtari/date-picker/DateField.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DateField.tokens.css"
        },
        {
          "path": "registry/virtari/date-picker/DateField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DateField.tsx"
        },
        {
          "path": "registry/virtari/date-picker/DatePicker.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DatePicker.css"
        },
        {
          "path": "registry/virtari/date-picker/DatePicker.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DatePicker.tokens.css"
        },
        {
          "path": "registry/virtari/date-picker/DatePicker.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DatePicker.tsx"
        },
        {
          "path": "registry/virtari/date-picker/DateRangePicker.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DateRangePicker.css"
        },
        {
          "path": "registry/virtari/date-picker/DateRangePicker.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DateRangePicker.tokens.css"
        },
        {
          "path": "registry/virtari/date-picker/DateRangePicker.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/DateRangePicker.tsx"
        },
        {
          "path": "registry/virtari/date-picker/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/index.ts"
        },
        {
          "path": "registry/virtari/date-picker/locale-scope.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/locale-scope.tsx"
        },
        {
          "path": "registry/virtari/date-picker/picker-overlay.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/picker-overlay.tsx"
        },
        {
          "path": "registry/virtari/date-picker/Presets.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/Presets.tsx"
        },
        {
          "path": "registry/virtari/date-picker/TimeField.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/TimeField.css"
        },
        {
          "path": "registry/virtari/date-picker/TimeField.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/TimeField.tokens.css"
        },
        {
          "path": "registry/virtari/date-picker/TimeField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/TimeField.tsx"
        },
        {
          "path": "registry/virtari/date-picker/typed-clock-value.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/typed-clock-value.ts"
        },
        {
          "path": "registry/virtari/date-picker/typed-clock.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/typed-clock.ts"
        },
        {
          "path": "registry/virtari/date-picker/Wheel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/date-picker/Wheel.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/date-picker\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "dialog",
      "type": "registry:ui",
      "title": "Dialog",
      "description": "Dialog source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/dialog/Dialog.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/dialog/Dialog.css"
        },
        {
          "path": "registry/virtari/dialog/Dialog.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/dialog/Dialog.tokens.css"
        },
        {
          "path": "registry/virtari/dialog/Dialog.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/dialog/Dialog.tsx"
        },
        {
          "path": "registry/virtari/dialog/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/dialog/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/dialog\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "drawer",
      "type": "registry:ui",
      "title": "Drawer",
      "description": "Drawer source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/drawer/Drawer.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/Drawer.css"
        },
        {
          "path": "registry/virtari/drawer/Drawer.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/Drawer.tokens.css"
        },
        {
          "path": "registry/virtari/drawer/Drawer.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/Drawer.tsx"
        },
        {
          "path": "registry/virtari/drawer/DrawerContext.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/DrawerContext.tsx"
        },
        {
          "path": "registry/virtari/drawer/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/index.ts"
        },
        {
          "path": "registry/virtari/drawer/useDrawerDrag.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/useDrawerDrag.ts"
        },
        {
          "path": "registry/virtari/drawer/utils.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/drawer/utils.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/drawer\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "dropdown-menu",
      "type": "registry:ui",
      "title": "Dropdown Menu",
      "description": "Dropdown Menu source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-dropdown-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-traveling-highlight#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/dropdown-menu/DropdownMenu.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/dropdown-menu/DropdownMenu.css"
        },
        {
          "path": "registry/virtari/dropdown-menu/DropdownMenu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/dropdown-menu/DropdownMenu.tsx"
        },
        {
          "path": "registry/virtari/dropdown-menu/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/dropdown-menu/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/dropdown-menu\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "editor",
      "type": "registry:ui",
      "title": "Editor",
      "description": "Editor source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/code#cli-v0.2.0",
        "itstheilya/virtari-ui/color-picker#cli-v0.2.0",
        "itstheilya/virtari-ui/dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/fieldset#cli-v0.2.0",
        "itstheilya/virtari-ui/file-upload#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/input#cli-v0.2.0",
        "itstheilya/virtari-ui/kbd#cli-v0.2.0",
        "itstheilya/virtari-ui/scroll-area#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/tabs#cli-v0.2.0",
        "itstheilya/virtari-ui/textarea#cli-v0.2.0",
        "itstheilya/virtari-ui/tooltip#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "@lexical/code@^0.38.2",
        "@lexical/extension@^0.38.2",
        "@lexical/history@^0.38.2",
        "@lexical/html@^0.38.2",
        "@lexical/link@^0.38.2",
        "@lexical/list@^0.38.2",
        "@lexical/mark@^0.38.2",
        "@lexical/markdown@^0.38.2",
        "@lexical/overflow@^0.38.2",
        "@lexical/react@^0.38.2",
        "@lexical/rich-text@^0.38.2",
        "@lexical/selection@^0.38.2",
        "@lexical/table@^0.38.2",
        "@lexical/utils@^0.38.2",
        "katex@^0.18.10",
        "lexical@^0.38.2"
      ],
      "files": [
        {
          "path": "registry/virtari/editor/context.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/context.tsx"
        },
        {
          "path": "registry/virtari/editor/defaults.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/defaults.ts"
        },
        {
          "path": "registry/virtari/editor/editor-shortcuts.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/editor-shortcuts.ts"
        },
        {
          "path": "registry/virtari/editor/editor-utils.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/editor-utils.ts"
        },
        {
          "path": "registry/virtari/editor/Editor.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/Editor.css"
        },
        {
          "path": "registry/virtari/editor/Editor.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/Editor.tokens.css"
        },
        {
          "path": "registry/virtari/editor/Editor.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/Editor.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorBlocksPlugin.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorBlocksPlugin.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorCodeHighlightPlugin.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorCodeHighlightPlugin.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorCommentCopyPlugin.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorCommentCopyPlugin.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorCommentsPanel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorCommentsPanel.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorComposer.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorComposer.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorDraggableBlocks.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorDraggableBlocks.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorDropdown.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorDropdown.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorField.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorFloatingToolbar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorFloatingToolbar.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorInsertMenu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorInsertMenu.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorMediaDialog.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorMediaDialog.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorMediaNode.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorMediaNode.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorModeSwitcher.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorModeSwitcher.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorShortcutsPlugin.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorShortcutsPlugin.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorSlashMenu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorSlashMenu.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorSolidColorPicker.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorSolidColorPicker.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorSourcePanel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorSourcePanel.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorStatusBar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorStatusBar.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorSurface.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorSurface.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorTableHoverActions.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorTableHoverActions.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorToolbar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorToolbar.tsx"
        },
        {
          "path": "registry/virtari/editor/EditorTrailingParagraphPlugin.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/EditorTrailingParagraphPlugin.tsx"
        },
        {
          "path": "registry/virtari/editor/index.core.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/index.core.ts"
        },
        {
          "path": "registry/virtari/editor/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/index.ts"
        },
        {
          "path": "registry/virtari/editor/LazyCodeEditor.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/LazyCodeEditor.tsx"
        },
        {
          "path": "registry/virtari/editor/nodes/block-edit.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/block-edit.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/colors.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/colors.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/commands.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/commands.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/EditorBlockForm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/EditorBlockForm.tsx"
        },
        {
          "path": "registry/virtari/editor/nodes/EditorBlockNode.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/EditorBlockNode.tsx"
        },
        {
          "path": "registry/virtari/editor/nodes/EditorBlockView.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/EditorBlockView.tsx"
        },
        {
          "path": "registry/virtari/editor/nodes/EditorCalloutNode.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/EditorCalloutNode.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/EditorMentionNode.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/EditorMentionNode.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/EditorToggleNodes.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/EditorToggleNodes.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/Formula.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/Formula.tsx"
        },
        {
          "path": "registry/virtari/editor/nodes/html.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/html.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/index.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/inline-style.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/inline-style.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/markdown.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/markdown.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/preserve.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/preserve.ts"
        },
        {
          "path": "registry/virtari/editor/nodes/serialized.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/nodes/serialized.ts"
        },
        {
          "path": "registry/virtari/editor/read-file.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/read-file.ts"
        },
        {
          "path": "registry/virtari/editor/safe-url.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/safe-url.ts"
        },
        {
          "path": "registry/virtari/editor/theme.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/theme.ts"
        },
        {
          "path": "registry/virtari/editor/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/editor/types.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/editor\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "empty-state",
      "type": "registry:ui",
      "title": "Empty State",
      "description": "Empty State source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/empty-state/EmptyState.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/empty-state/EmptyState.css"
        },
        {
          "path": "registry/virtari/empty-state/EmptyState.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/empty-state/EmptyState.tokens.css"
        },
        {
          "path": "registry/virtari/empty-state/EmptyState.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/empty-state/EmptyState.tsx"
        },
        {
          "path": "registry/virtari/empty-state/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/empty-state/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/empty-state\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "error-page",
      "type": "registry:ui",
      "title": "Error Page",
      "description": "Error Page source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/error-page/ErrorBoundary.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/error-page/ErrorBoundary.tsx"
        },
        {
          "path": "registry/virtari/error-page/ErrorPage.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/error-page/ErrorPage.css"
        },
        {
          "path": "registry/virtari/error-page/ErrorPage.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/error-page/ErrorPage.tokens.css"
        },
        {
          "path": "registry/virtari/error-page/ErrorPage.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/error-page/ErrorPage.tsx"
        },
        {
          "path": "registry/virtari/error-page/ErrorPageArt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/error-page/ErrorPageArt.tsx"
        },
        {
          "path": "registry/virtari/error-page/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/error-page/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/error-page\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "fieldset",
      "type": "registry:ui",
      "title": "Fieldset",
      "description": "Fieldset source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-failed-check-shake#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/fieldset/Field.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/fieldset/Field.tsx"
        },
        {
          "path": "registry/virtari/fieldset/Fieldset.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/fieldset/Fieldset.css"
        },
        {
          "path": "registry/virtari/fieldset/Fieldset.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/fieldset/Fieldset.tokens.css"
        },
        {
          "path": "registry/virtari/fieldset/Fieldset.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/fieldset/Fieldset.tsx"
        },
        {
          "path": "registry/virtari/fieldset/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/fieldset/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/fieldset\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "file-upload",
      "type": "registry:ui",
      "title": "File Upload",
      "description": "File Upload source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/progress#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-list-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "react-dropzone@^14.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/file-upload/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/context.ts"
        },
        {
          "path": "registry/virtari/file-upload/FileUpload.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/FileUpload.css"
        },
        {
          "path": "registry/virtari/file-upload/FileUpload.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/FileUpload.tokens.css"
        },
        {
          "path": "registry/virtari/file-upload/FileUpload.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/FileUpload.tsx"
        },
        {
          "path": "registry/virtari/file-upload/format.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/format.ts"
        },
        {
          "path": "registry/virtari/file-upload/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/index.ts"
        },
        {
          "path": "registry/virtari/file-upload/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/file-upload/types.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/file-upload\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "flag",
      "type": "registry:ui",
      "title": "Flag",
      "description": "Flag source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/flag/defineFlag.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/defineFlag.tsx"
        },
        {
          "path": "registry/virtari/flag/dynamic.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/dynamic.ts"
        },
        {
          "path": "registry/virtari/flag/Flag.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/Flag.css"
        },
        {
          "path": "registry/virtari/flag/Flag.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/Flag.tokens.css"
        },
        {
          "path": "registry/virtari/flag/Flag.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/Flag.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/codes.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/codes.ts"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAq.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAq.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagArab.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagArab.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAsean.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAsean.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAx.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAx.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagAz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagAz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBb.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBb.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBj.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBj.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBq.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBq.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagBz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagBz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCefta.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCefta.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCp.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCp.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCx.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCx.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagCz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagCz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDj.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDj.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagDz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagDz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEac.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEac.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEsCt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEsCt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEsGa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEsGa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEsPv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEsPv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagEu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagEu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagFi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagFi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagFj.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagFj.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagFk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagFk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagFm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagFm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagFo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagFo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagFr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagFr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGb.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGb.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGbEng.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGbEng.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGbNir.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGbNir.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGbSct.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGbSct.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGbWls.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGbWls.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGp.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGp.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGq.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGq.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagGy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagGy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagHk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagHk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagHm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagHm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagHn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagHn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagHr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagHr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagHt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagHt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagHu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagHu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagId.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagId.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIq.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIq.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagIt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagIt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagJe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagJe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagJm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagJm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagJo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagJo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagJp.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagJp.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKp.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKp.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagKz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagKz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLb.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLb.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagLy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagLy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMp.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMp.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMq.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMq.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMx.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMx.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagMz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagMz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNp.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNp.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagNz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagNz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagOm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagOm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagPy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagPy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagQa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagQa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagRe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagRe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagRo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagRo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagRs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagRs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagRu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagRu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagRw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagRw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSb.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSb.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagShAc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagShAc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagShHl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagShHl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagShTa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagShTa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSj.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSj.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSx.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSx.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagSz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagSz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTd.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTh.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTh.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTj.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTj.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTl.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTo.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTo.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTr.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTr.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTv.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTv.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagTz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagTz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUy.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUy.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagUz.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagUz.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVc.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVc.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVg.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVg.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVi.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVi.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVn.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVn.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagVu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagVu.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagWf.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagWf.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagWs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagWs.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagXk.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagXk.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagXx.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagXx.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagYe.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagYe.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagYt.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagYt.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagZa.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagZa.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagZm.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagZm.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/flags/FlagZw.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/flags/FlagZw.tsx"
        },
        {
          "path": "registry/virtari/flag/generated/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/index.ts"
        },
        {
          "path": "registry/virtari/flag/generated/manifest.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/generated/manifest.ts"
        },
        {
          "path": "registry/virtari/flag/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flag/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/flag\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "flow",
      "type": "registry:ui",
      "title": "Flow",
      "description": "Flow source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "@xyflow/react@^12.10.2"
      ],
      "files": [
        {
          "path": "registry/virtari/flow/FlowBadgeEdge.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/FlowBadgeEdge.tsx"
        },
        {
          "path": "registry/virtari/flow/FlowCanvas.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/FlowCanvas.tsx"
        },
        {
          "path": "registry/virtari/flow/FlowHandle.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/FlowHandle.tsx"
        },
        {
          "path": "registry/virtari/flow/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/index.ts"
        },
        {
          "path": "registry/virtari/flow/layout.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/layout.ts"
        },
        {
          "path": "registry/virtari/flow/ReactFlow.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/ReactFlow.css"
        },
        {
          "path": "registry/virtari/flow/ReactFlow.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/ReactFlow.tokens.css"
        },
        {
          "path": "registry/virtari/flow/useFlowPersistence.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/flow/useFlowPersistence.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/flow\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "form",
      "type": "registry:ui",
      "title": "Form",
      "description": "Form source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/label#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "react-hook-form@^7.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/form/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/context.ts"
        },
        {
          "path": "registry/virtari/form/Form.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/Form.css"
        },
        {
          "path": "registry/virtari/form/Form.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/Form.tokens.css"
        },
        {
          "path": "registry/virtari/form/Form.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/Form.tsx"
        },
        {
          "path": "registry/virtari/form/FormControl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/FormControl.tsx"
        },
        {
          "path": "registry/virtari/form/FormDescription.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/FormDescription.tsx"
        },
        {
          "path": "registry/virtari/form/FormField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/FormField.tsx"
        },
        {
          "path": "registry/virtari/form/FormItem.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/FormItem.tsx"
        },
        {
          "path": "registry/virtari/form/FormLabel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/FormLabel.tsx"
        },
        {
          "path": "registry/virtari/form/FormMessage.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/FormMessage.tsx"
        },
        {
          "path": "registry/virtari/form/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/index.ts"
        },
        {
          "path": "registry/virtari/form/use-form-field.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/form/use-form-field.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/form\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "header",
      "type": "registry:ui",
      "title": "Header",
      "description": "Header source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/header/Header.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/Header.css"
        },
        {
          "path": "registry/virtari/header/Header.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/Header.tokens.css"
        },
        {
          "path": "registry/virtari/header/Header.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/Header.tsx"
        },
        {
          "path": "registry/virtari/header/HeaderRow.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/HeaderRow.tsx"
        },
        {
          "path": "registry/virtari/header/HeaderSection.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/HeaderSection.tsx"
        },
        {
          "path": "registry/virtari/header/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/index.ts"
        },
        {
          "path": "registry/virtari/header/useStickyBehavior.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/header/useStickyBehavior.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/header\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "icons",
      "type": "registry:ui",
      "title": "Icons",
      "description": "Icons source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/icons/Icon.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/icons/Icon.css"
        },
        {
          "path": "registry/virtari/icons/Icon.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/icons/Icon.tokens.css"
        },
        {
          "path": "registry/virtari/icons/Icon.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/icons/Icon.tsx"
        },
        {
          "path": "registry/virtari/icons/IconProvider.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/icons/IconProvider.tsx"
        },
        {
          "path": "registry/virtari/icons/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/icons/index.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/icons\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "input",
      "type": "registry:ui",
      "title": "Input",
      "description": "Input source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/fieldset#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/input/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/index.ts"
        },
        {
          "path": "registry/virtari/input/Input.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/Input.css"
        },
        {
          "path": "registry/virtari/input/Input.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/Input.tsx"
        },
        {
          "path": "registry/virtari/input/InputField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/InputField.tsx"
        },
        {
          "path": "registry/virtari/input/PasswordInput.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/PasswordInput.tsx"
        },
        {
          "path": "registry/virtari/input/PasswordInputField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/PasswordInputField.tsx"
        },
        {
          "path": "registry/virtari/input/passwordStrength.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/input/passwordStrength.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/input\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "kbd",
      "type": "registry:ui",
      "title": "Kbd",
      "description": "Kbd source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-keyboard#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/kbd/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/kbd/index.ts"
        },
        {
          "path": "registry/virtari/kbd/Kbd.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/kbd/Kbd.css"
        },
        {
          "path": "registry/virtari/kbd/Kbd.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/kbd/Kbd.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/kbd\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "label",
      "type": "registry:ui",
      "title": "Label",
      "description": "Label source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-label#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/label/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/label/index.ts"
        },
        {
          "path": "registry/virtari/label/Label.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/label/Label.css"
        },
        {
          "path": "registry/virtari/label/Label.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/label/Label.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/label\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "language-picker",
      "type": "registry:ui",
      "title": "Language Picker",
      "description": "Language Picker source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/drawer#cli-v0.2.0",
        "itstheilya/virtari-ui/flag#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/input#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/language-picker/data/localeToFlag.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/data/localeToFlag.ts"
        },
        {
          "path": "registry/virtari/language-picker/generated/languages.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/generated/languages.ts"
        },
        {
          "path": "registry/virtari/language-picker/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/index.ts"
        },
        {
          "path": "registry/virtari/language-picker/internals.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/internals.ts"
        },
        {
          "path": "registry/virtari/language-picker/LanguageLabel.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/LanguageLabel.tsx"
        },
        {
          "path": "registry/virtari/language-picker/LanguageMark.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/LanguageMark.tsx"
        },
        {
          "path": "registry/virtari/language-picker/LanguagePicker.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/LanguagePicker.css"
        },
        {
          "path": "registry/virtari/language-picker/LanguagePicker.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/LanguagePicker.tokens.css"
        },
        {
          "path": "registry/virtari/language-picker/LanguagePicker.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/language-picker/LanguagePicker.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/language-picker\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "layout",
      "type": "registry:ui",
      "title": "Layout",
      "description": "Layout source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/layout/Center.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Center.css"
        },
        {
          "path": "registry/virtari/layout/Center.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Center.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Center.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Center.tsx"
        },
        {
          "path": "registry/virtari/layout/Cluster.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Cluster.css"
        },
        {
          "path": "registry/virtari/layout/Cluster.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Cluster.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Cluster.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Cluster.tsx"
        },
        {
          "path": "registry/virtari/layout/Col.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Col.css"
        },
        {
          "path": "registry/virtari/layout/Col.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Col.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Col.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Col.tsx"
        },
        {
          "path": "registry/virtari/layout/Container.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Container.css"
        },
        {
          "path": "registry/virtari/layout/Container.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Container.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Container.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Container.tsx"
        },
        {
          "path": "registry/virtari/layout/Grid.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Grid.css"
        },
        {
          "path": "registry/virtari/layout/Grid.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Grid.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Grid.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Grid.tsx"
        },
        {
          "path": "registry/virtari/layout/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/index.css"
        },
        {
          "path": "registry/virtari/layout/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/index.ts"
        },
        {
          "path": "registry/virtari/layout/Main.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Main.tsx"
        },
        {
          "path": "registry/virtari/layout/Row.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Row.css"
        },
        {
          "path": "registry/virtari/layout/Row.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Row.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Row.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Row.tsx"
        },
        {
          "path": "registry/virtari/layout/Section.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Section.css"
        },
        {
          "path": "registry/virtari/layout/Section.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Section.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Section.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Section.tsx"
        },
        {
          "path": "registry/virtari/layout/Sidebar.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Sidebar.css"
        },
        {
          "path": "registry/virtari/layout/Sidebar.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Sidebar.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Sidebar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Sidebar.tsx"
        },
        {
          "path": "registry/virtari/layout/Stack.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Stack.css"
        },
        {
          "path": "registry/virtari/layout/Stack.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Stack.tokens.css"
        },
        {
          "path": "registry/virtari/layout/Stack.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/layout/Stack.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/layout\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "nav",
      "type": "registry:ui",
      "title": "Nav",
      "description": "Nav source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "dependencies": [
        "@floating-ui/react@^0.27.0"
      ],
      "files": [
        {
          "path": "registry/virtari/nav/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/context.ts"
        },
        {
          "path": "registry/virtari/nav/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/index.ts"
        },
        {
          "path": "registry/virtari/nav/Nav.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/Nav.css"
        },
        {
          "path": "registry/virtari/nav/Nav.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/Nav.tokens.css"
        },
        {
          "path": "registry/virtari/nav/Nav.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/Nav.tsx"
        },
        {
          "path": "registry/virtari/nav/NavItem.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/NavItem.tsx"
        },
        {
          "path": "registry/virtari/nav/NavList.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/NavList.tsx"
        },
        {
          "path": "registry/virtari/nav/NavSubmenu.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/NavSubmenu.tsx"
        },
        {
          "path": "registry/virtari/nav/usePanelMotion.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/usePanelMotion.ts"
        },
        {
          "path": "registry/virtari/nav/useSubmenu.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/nav/useSubmenu.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/nav\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "number-input",
      "type": "registry:ui",
      "title": "Number Input",
      "description": "Number Input source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/fieldset#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/number-input/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/number-input/index.ts"
        },
        {
          "path": "registry/virtari/number-input/NumberInput.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/number-input/NumberInput.css"
        },
        {
          "path": "registry/virtari/number-input/NumberInput.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/number-input/NumberInput.tokens.css"
        },
        {
          "path": "registry/virtari/number-input/NumberInput.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/number-input/NumberInput.tsx"
        },
        {
          "path": "registry/virtari/number-input/NumberInputField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/number-input/NumberInputField.tsx"
        },
        {
          "path": "registry/virtari/number-input/useDigitRoll.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/number-input/useDigitRoll.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/number-input\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "otp-input",
      "type": "registry:ui",
      "title": "Otp Input",
      "description": "Otp Input source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-failed-check-shake#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/otp-input/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/otp-input/index.ts"
        },
        {
          "path": "registry/virtari/otp-input/OtpInput.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/otp-input/OtpInput.css"
        },
        {
          "path": "registry/virtari/otp-input/OtpInput.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/otp-input/OtpInput.tokens.css"
        },
        {
          "path": "registry/virtari/otp-input/OtpInput.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/otp-input/OtpInput.tsx"
        },
        {
          "path": "registry/virtari/otp-input/useDigitFill.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/otp-input/useDigitFill.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/otp-input\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "pagination",
      "type": "registry:ui",
      "title": "Pagination",
      "description": "Pagination source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/pagination/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/context.ts"
        },
        {
          "path": "registry/virtari/pagination/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/index.ts"
        },
        {
          "path": "registry/virtari/pagination/Pagination.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/Pagination.css"
        },
        {
          "path": "registry/virtari/pagination/Pagination.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/Pagination.tokens.css"
        },
        {
          "path": "registry/virtari/pagination/Pagination.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/Pagination.tsx"
        },
        {
          "path": "registry/virtari/pagination/use-pages-motion.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/use-pages-motion.ts"
        },
        {
          "path": "registry/virtari/pagination/use-pagination.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/pagination/use-pagination.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/pagination\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "phone-input",
      "type": "registry:ui",
      "title": "Phone Input",
      "description": "Phone Input source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/flag#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/input#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popover#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0",
        "libphonenumber-js@^1.11.0"
      ],
      "files": [
        {
          "path": "registry/virtari/phone-input/digits.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/digits.ts"
        },
        {
          "path": "registry/virtari/phone-input/generated/countries.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/generated/countries.ts"
        },
        {
          "path": "registry/virtari/phone-input/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/index.ts"
        },
        {
          "path": "registry/virtari/phone-input/lazy-libphonenumber.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/lazy-libphonenumber.ts"
        },
        {
          "path": "registry/virtari/phone-input/PhoneInput.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/PhoneInput.css"
        },
        {
          "path": "registry/virtari/phone-input/PhoneInput.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/PhoneInput.tokens.css"
        },
        {
          "path": "registry/virtari/phone-input/PhoneInput.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/PhoneInput.tsx"
        },
        {
          "path": "registry/virtari/phone-input/PhoneInputCountrySelect.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/PhoneInputCountrySelect.tsx"
        },
        {
          "path": "registry/virtari/phone-input/use-phone-input.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/use-phone-input.ts"
        },
        {
          "path": "registry/virtari/phone-input/utils.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/phone-input/utils.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/phone-input\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "popover",
      "type": "registry:ui",
      "title": "Popover",
      "description": "Popover source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popover#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/popover/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/popover/index.ts"
        },
        {
          "path": "registry/virtari/popover/Popover.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/popover/Popover.css"
        },
        {
          "path": "registry/virtari/popover/Popover.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/popover/Popover.tokens.css"
        },
        {
          "path": "registry/virtari/popover/Popover.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/popover/Popover.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/popover\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "progress",
      "type": "registry:ui",
      "title": "Progress",
      "description": "Progress source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-progress#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/progress/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/progress/index.ts"
        },
        {
          "path": "registry/virtari/progress/Progress.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/progress/Progress.css"
        },
        {
          "path": "registry/virtari/progress/Progress.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/progress/Progress.tokens.css"
        },
        {
          "path": "registry/virtari/progress/Progress.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/progress/Progress.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/progress\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "radio-group",
      "type": "registry:ui",
      "title": "Radio Group",
      "description": "Radio Group source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-radio-group#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/radio-group/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/context.ts"
        },
        {
          "path": "registry/virtari/radio-group/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/index.ts"
        },
        {
          "path": "registry/virtari/radio-group/PillRadio.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/PillRadio.css"
        },
        {
          "path": "registry/virtari/radio-group/PillRadio.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/PillRadio.tsx"
        },
        {
          "path": "registry/virtari/radio-group/RadioCard.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioCard.css"
        },
        {
          "path": "registry/virtari/radio-group/RadioCard.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioCard.tsx"
        },
        {
          "path": "registry/virtari/radio-group/RadioField.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioField.css"
        },
        {
          "path": "registry/virtari/radio-group/RadioField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioField.tsx"
        },
        {
          "path": "registry/virtari/radio-group/RadioGroup.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioGroup.css"
        },
        {
          "path": "registry/virtari/radio-group/RadioGroup.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioGroup.tokens.css"
        },
        {
          "path": "registry/virtari/radio-group/RadioGroup.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/RadioGroup.tsx"
        },
        {
          "path": "registry/virtari/radio-group/SegmentedRadio.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/SegmentedRadio.css"
        },
        {
          "path": "registry/virtari/radio-group/SegmentedRadio.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/SegmentedRadio.tsx"
        },
        {
          "path": "registry/virtari/radio-group/useRadioDirection.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/useRadioDirection.ts"
        },
        {
          "path": "registry/virtari/radio-group/useTileTravel.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/radio-group/useTileTravel.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/radio-group\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "scroll-area",
      "type": "registry:ui",
      "title": "Scroll Area",
      "description": "Scroll Area source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-scroll-area#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/scroll-area/hooks/use-drag-scroll.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/hooks/use-drag-scroll.ts"
        },
        {
          "path": "registry/virtari/scroll-area/hooks/use-edge-state.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/hooks/use-edge-state.ts"
        },
        {
          "path": "registry/virtari/scroll-area/hooks/use-infinite-scroll.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/hooks/use-infinite-scroll.ts"
        },
        {
          "path": "registry/virtari/scroll-area/hooks/use-wheel-horizontal.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/hooks/use-wheel-horizontal.ts"
        },
        {
          "path": "registry/virtari/scroll-area/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/index.ts"
        },
        {
          "path": "registry/virtari/scroll-area/ScrollArea.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/ScrollArea.css"
        },
        {
          "path": "registry/virtari/scroll-area/ScrollArea.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/ScrollArea.tokens.css"
        },
        {
          "path": "registry/virtari/scroll-area/ScrollArea.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/ScrollArea.tsx"
        },
        {
          "path": "registry/virtari/scroll-area/ScrollAreaArrow.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/scroll-area/ScrollAreaArrow.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/scroll-area\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "segmented-control",
      "type": "registry:ui",
      "title": "Segmented Control",
      "description": "Segmented Control source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-radio-group#cli-v0.2.0",
        "itstheilya/virtari-ui/tabs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-drag-selection#cli-v0.2.0",
        "itstheilya/virtari-ui/util-travel#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/segmented-control/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/segmented-control/index.ts"
        },
        {
          "path": "registry/virtari/segmented-control/SegmentedControl.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/segmented-control/SegmentedControl.css"
        },
        {
          "path": "registry/virtari/segmented-control/SegmentedControl.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/segmented-control/SegmentedControl.tokens.css"
        },
        {
          "path": "registry/virtari/segmented-control/SegmentedControl.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/segmented-control/SegmentedControl.tsx"
        },
        {
          "path": "registry/virtari/segmented-control/use-segmented-indicator.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/segmented-control/use-segmented-indicator.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/segmented-control\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "select",
      "type": "registry:ui",
      "title": "Select",
      "description": "Select source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/chip#cli-v0.2.0",
        "itstheilya/virtari-ui/fieldset#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-control-name#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-popover#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-select#cli-v0.2.0",
        "itstheilya/virtari-ui/spinner#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-traveling-highlight#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0",
        "@tanstack/react-virtual@^3.10.0"
      ],
      "files": [
        {
          "path": "registry/virtari/select/Combobox.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/Combobox.css"
        },
        {
          "path": "registry/virtari/select/Combobox.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/Combobox.tokens.css"
        },
        {
          "path": "registry/virtari/select/Combobox.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/Combobox.tsx"
        },
        {
          "path": "registry/virtari/select/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/index.ts"
        },
        {
          "path": "registry/virtari/select/Select.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/Select.css"
        },
        {
          "path": "registry/virtari/select/Select.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/Select.tokens.css"
        },
        {
          "path": "registry/virtari/select/Select.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/Select.tsx"
        },
        {
          "path": "registry/virtari/select/SelectField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/SelectField.tsx"
        },
        {
          "path": "registry/virtari/select/use-combobox.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/use-combobox.ts"
        },
        {
          "path": "registry/virtari/select/virtualizer.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/select/virtualizer.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/select\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "separator",
      "type": "registry:ui",
      "title": "Separator",
      "description": "Separator source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-separator#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/separator/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/separator/index.ts"
        },
        {
          "path": "registry/virtari/separator/Separator.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/separator/Separator.css"
        },
        {
          "path": "registry/virtari/separator/Separator.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/separator/Separator.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/separator\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "shaders",
      "type": "registry:ui",
      "title": "Shaders",
      "description": "Shaders source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-mesh#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-shaders-core#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shaders/color.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/color.ts"
        },
        {
          "path": "registry/virtari/shaders/gl.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/gl.ts"
        },
        {
          "path": "registry/virtari/shaders/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/index.ts"
        },
        {
          "path": "registry/virtari/shaders/layer.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/layer.ts"
        },
        {
          "path": "registry/virtari/shaders/Shader.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/Shader.css"
        },
        {
          "path": "registry/virtari/shaders/Shader.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/Shader.tokens.css"
        },
        {
          "path": "registry/virtari/shaders/Shader.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/Shader.tsx"
        },
        {
          "path": "registry/virtari/shaders/ticker.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/shaders/ticker.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/shaders\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "sidebar",
      "type": "registry:ui",
      "title": "Sidebar",
      "description": "Sidebar source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/sidebar/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/sidebar/index.ts"
        },
        {
          "path": "registry/virtari/sidebar/Sidebar.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/sidebar/Sidebar.css"
        },
        {
          "path": "registry/virtari/sidebar/Sidebar.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/sidebar/Sidebar.tokens.css"
        },
        {
          "path": "registry/virtari/sidebar/Sidebar.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/sidebar/Sidebar.tsx"
        },
        {
          "path": "registry/virtari/sidebar/SidebarParts.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/sidebar/SidebarParts.tsx"
        },
        {
          "path": "registry/virtari/sidebar/SidebarTrigger.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/sidebar/SidebarTrigger.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/sidebar\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "skeleton",
      "type": "registry:ui",
      "title": "Skeleton",
      "description": "Skeleton source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/skeleton/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/skeleton/index.ts"
        },
        {
          "path": "registry/virtari/skeleton/Skeleton.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/skeleton/Skeleton.css"
        },
        {
          "path": "registry/virtari/skeleton/Skeleton.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/skeleton/Skeleton.tsx"
        },
        {
          "path": "registry/virtari/skeleton/SkeletonGroup.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/skeleton/SkeletonGroup.tsx"
        },
        {
          "path": "registry/virtari/skeleton/SkeletonSwap.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/skeleton/SkeletonSwap.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/skeleton\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "slider",
      "type": "registry:ui",
      "title": "Slider",
      "description": "Slider source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-slider#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/slider/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/slider/index.ts"
        },
        {
          "path": "registry/virtari/slider/Slider.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/slider/Slider.css"
        },
        {
          "path": "registry/virtari/slider/Slider.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/slider/Slider.tsx"
        },
        {
          "path": "registry/virtari/slider/useSliderGlide.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/slider/useSliderGlide.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/slider\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "spinner",
      "type": "registry:ui",
      "title": "Spinner",
      "description": "Spinner source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/spinner/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/spinner/index.ts"
        },
        {
          "path": "registry/virtari/spinner/Spinner.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/spinner/Spinner.css"
        },
        {
          "path": "registry/virtari/spinner/Spinner.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/spinner/Spinner.tokens.css"
        },
        {
          "path": "registry/virtari/spinner/Spinner.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/spinner/Spinner.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/spinner\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "stepper",
      "type": "registry:ui",
      "title": "Stepper",
      "description": "Stepper source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/stepper/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/stepper/context.ts"
        },
        {
          "path": "registry/virtari/stepper/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/stepper/index.ts"
        },
        {
          "path": "registry/virtari/stepper/Stepper.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/stepper/Stepper.css"
        },
        {
          "path": "registry/virtari/stepper/Stepper.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/stepper/Stepper.tokens.css"
        },
        {
          "path": "registry/virtari/stepper/Stepper.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/stepper/Stepper.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/stepper\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "switch",
      "type": "registry:ui",
      "title": "Switch",
      "description": "Switch source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-switch#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/switch/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/switch/index.ts"
        },
        {
          "path": "registry/virtari/switch/Switch.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/switch/Switch.css"
        },
        {
          "path": "registry/virtari/switch/Switch.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/switch/Switch.tsx"
        },
        {
          "path": "registry/virtari/switch/useSwitchDrag.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/switch/useSwitchDrag.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/switch\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "table",
      "type": "registry:ui",
      "title": "Table",
      "description": "Table source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-list-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/table/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/table/index.ts"
        },
        {
          "path": "registry/virtari/table/Table.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/table/Table.css"
        },
        {
          "path": "registry/virtari/table/Table.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/table/Table.tokens.css"
        },
        {
          "path": "registry/virtari/table/Table.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/table/Table.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/table\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "tabs",
      "type": "registry:ui",
      "title": "Tabs",
      "description": "Tabs source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-tabs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-drag-selection#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-travel#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/tabs/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/index.ts"
        },
        {
          "path": "registry/virtari/tabs/tabs-link.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/tabs-link.ts"
        },
        {
          "path": "registry/virtari/tabs/Tabs.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/Tabs.css"
        },
        {
          "path": "registry/virtari/tabs/Tabs.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/Tabs.tokens.css"
        },
        {
          "path": "registry/virtari/tabs/Tabs.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/Tabs.tsx"
        },
        {
          "path": "registry/virtari/tabs/TabsPanels.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/TabsPanels.tsx"
        },
        {
          "path": "registry/virtari/tabs/use-carousel-swipe.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/use-carousel-swipe.ts"
        },
        {
          "path": "registry/virtari/tabs/use-responsive-orientation.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/use-responsive-orientation.ts"
        },
        {
          "path": "registry/virtari/tabs/use-tabs-auto-scroll.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/use-tabs-auto-scroll.ts"
        },
        {
          "path": "registry/virtari/tabs/use-tabs-direction.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/use-tabs-direction.ts"
        },
        {
          "path": "registry/virtari/tabs/use-tabs-indicator.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/use-tabs-indicator.ts"
        },
        {
          "path": "registry/virtari/tabs/use-tabs-swipe.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tabs/use-tabs-swipe.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/tabs\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "tag-input",
      "type": "registry:ui",
      "title": "Tag Input",
      "description": "Tag Input source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/chip#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-failed-check-shake#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/tag-input/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tag-input/index.ts"
        },
        {
          "path": "registry/virtari/tag-input/TagInput.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tag-input/TagInput.css"
        },
        {
          "path": "registry/virtari/tag-input/TagInput.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tag-input/TagInput.tokens.css"
        },
        {
          "path": "registry/virtari/tag-input/TagInput.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/tag-input/TagInput.tsx"
        },
        {
          "path": "registry/virtari/tag-input/useTagTravel.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tag-input/useTagTravel.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/tag-input\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "text",
      "type": "registry:ui",
      "title": "Text",
      "description": "Text source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/text/Heading.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/Heading.css"
        },
        {
          "path": "registry/virtari/text/Heading.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/Heading.tokens.css"
        },
        {
          "path": "registry/virtari/text/Heading.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/Heading.tsx"
        },
        {
          "path": "registry/virtari/text/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/index.ts"
        },
        {
          "path": "registry/virtari/text/sections.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/sections.tsx"
        },
        {
          "path": "registry/virtari/text/Text.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/Text.css"
        },
        {
          "path": "registry/virtari/text/Text.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/Text.tokens.css"
        },
        {
          "path": "registry/virtari/text/Text.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/text/Text.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/text\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "textarea",
      "type": "registry:ui",
      "title": "Textarea",
      "description": "Textarea source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/fieldset#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/textarea/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/textarea/index.ts"
        },
        {
          "path": "registry/virtari/textarea/Textarea.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/textarea/Textarea.css"
        },
        {
          "path": "registry/virtari/textarea/Textarea.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/textarea/Textarea.tsx"
        },
        {
          "path": "registry/virtari/textarea/TextareaField.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/textarea/TextareaField.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/textarea\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "theme-switch",
      "type": "registry:ui",
      "title": "Theme Switch",
      "description": "Theme Switch source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/theme-switch/geometry.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/geometry.ts"
        },
        {
          "path": "registry/virtari/theme-switch/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/index.ts"
        },
        {
          "path": "registry/virtari/theme-switch/liquid.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/liquid.tsx"
        },
        {
          "path": "registry/virtari/theme-switch/looks.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/looks.tsx"
        },
        {
          "path": "registry/virtari/theme-switch/refraction.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/refraction.ts"
        },
        {
          "path": "registry/virtari/theme-switch/ThemeSwitch.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/ThemeSwitch.css"
        },
        {
          "path": "registry/virtari/theme-switch/ThemeSwitch.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/ThemeSwitch.tsx"
        },
        {
          "path": "registry/virtari/theme-switch/themeTransition.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/themeTransition.ts"
        },
        {
          "path": "registry/virtari/theme-switch/useTheme.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/theme-switch/useTheme.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/theme-switch\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "timeline",
      "type": "registry:ui",
      "title": "Timeline",
      "description": "Timeline source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/timeline/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/timeline/index.ts"
        },
        {
          "path": "registry/virtari/timeline/Timeline.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/timeline/Timeline.css"
        },
        {
          "path": "registry/virtari/timeline/Timeline.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/timeline/Timeline.tokens.css"
        },
        {
          "path": "registry/virtari/timeline/Timeline.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/timeline/Timeline.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/timeline\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "toast",
      "type": "registry:ui",
      "title": "Toast",
      "description": "Toast source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-toast#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "dependencies": [
        "@tabler/icons-react@^3.0.0"
      ],
      "files": [
        {
          "path": "registry/virtari/toast/icons.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/icons.tsx"
        },
        {
          "path": "registry/virtari/toast/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/index.ts"
        },
        {
          "path": "registry/virtari/toast/primitives.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/primitives.tsx"
        },
        {
          "path": "registry/virtari/toast/store.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/store.ts"
        },
        {
          "path": "registry/virtari/toast/Toast.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/Toast.css"
        },
        {
          "path": "registry/virtari/toast/Toast.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/Toast.tokens.css"
        },
        {
          "path": "registry/virtari/toast/toast.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/toast.ts"
        },
        {
          "path": "registry/virtari/toast/Toaster.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/Toaster.tsx"
        },
        {
          "path": "registry/virtari/toast/ToastItem.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/ToastItem.tsx"
        },
        {
          "path": "registry/virtari/toast/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/types.ts"
        },
        {
          "path": "registry/virtari/toast/useToast.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/toast/useToast.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/toast\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "toggle",
      "type": "registry:ui",
      "title": "Toggle",
      "description": "Toggle source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-toggle#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/toggle/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/toggle/index.ts"
        },
        {
          "path": "registry/virtari/toggle/Toggle.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/toggle/Toggle.css"
        },
        {
          "path": "registry/virtari/toggle/Toggle.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/toggle/Toggle.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/toggle\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "tooltip",
      "type": "registry:ui",
      "title": "Tooltip",
      "description": "Tooltip source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/primitive-tooltip#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/tooltip/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tooltip/index.ts"
        },
        {
          "path": "registry/virtari/tooltip/Tooltip.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tooltip/Tooltip.css"
        },
        {
          "path": "registry/virtari/tooltip/Tooltip.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tooltip/Tooltip.tokens.css"
        },
        {
          "path": "registry/virtari/tooltip/Tooltip.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/tooltip/Tooltip.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/tooltip\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "tree-view",
      "type": "registry:ui",
      "title": "Tree View",
      "description": "Tree View source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/tree-view/context.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tree-view/context.ts"
        },
        {
          "path": "registry/virtari/tree-view/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/tree-view/index.ts"
        },
        {
          "path": "registry/virtari/tree-view/TreeView.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tree-view/TreeView.css"
        },
        {
          "path": "registry/virtari/tree-view/TreeView.tokens.css",
          "type": "registry:file",
          "target": "~/src/virtari/components/tree-view/TreeView.tokens.css"
        },
        {
          "path": "registry/virtari/tree-view/TreeView.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/tree-view/TreeView.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/tree-view\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "visually-hidden",
      "type": "registry:ui",
      "title": "Visually Hidden",
      "description": "Visually Hidden source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/primitive-slot#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/visually-hidden/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/visually-hidden/index.ts"
        },
        {
          "path": "registry/virtari/visually-hidden/VisuallyHidden.tsx",
          "type": "registry:file",
          "target": "~/src/virtari/components/visually-hidden/VisuallyHidden.tsx"
        }
      ],
      "docs": "Import from \"./src/virtari/components/visually-hidden\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "wave",
      "type": "registry:ui",
      "title": "Wave",
      "description": "Wave source component with Virtari tokens, behavior, and editable styles.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-burst#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-surge#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/wave/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/wave/index.ts"
        },
        {
          "path": "registry/virtari/wave/lens.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/wave/lens.ts"
        },
        {
          "path": "registry/virtari/wave/theme.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/wave/theme.ts"
        },
        {
          "path": "registry/virtari/wave/wave.ts",
          "type": "registry:file",
          "target": "~/src/virtari/components/wave/wave.ts"
        }
      ],
      "docs": "Import from \"./src/virtari/components/wave\". Source and styles are installed into your project and can be edited."
    },
    {
      "name": "shader-fluid",
      "type": "registry:lib",
      "title": "Shader Fluid",
      "description": "Simulated matter that a shader moves. It comes with the shaders that use it.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-grid#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-shaders-core#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-fluid/fluid.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/matter/fluid.ts"
        }
      ]
    },
    {
      "name": "shader-grid",
      "type": "registry:lib",
      "title": "Shader Grid",
      "description": "Simulated matter that a shader moves. It comes with the shaders that use it.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-shaders-core#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-grid/grid.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/matter/grid.ts"
        }
      ]
    },
    {
      "name": "shader-water",
      "type": "registry:lib",
      "title": "Shader Water",
      "description": "Simulated matter that a shader moves. It comes with the shaders that use it.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-grid#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-shaders-core#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-water/water.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/matter/water.ts"
        }
      ]
    },
    {
      "name": "shader-aurora",
      "type": "registry:lib",
      "title": "Aurora Shader",
      "description": "The aurora shader, with the Shader component that draws it.",
      "docs": "Import { aurora } from \"./src/virtari/lib/shaders-core/shaders/aurora\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-aurora/aurora.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/aurora.ts"
        }
      ]
    },
    {
      "name": "shader-burst",
      "type": "registry:lib",
      "title": "Burst Shader",
      "description": "The burst shader, with the Shader component that draws it.",
      "docs": "Import { burst } from \"./src/virtari/lib/shaders-core/shaders/burst\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-burst/burst.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/burst.ts"
        }
      ]
    },
    {
      "name": "shader-caustics",
      "type": "registry:lib",
      "title": "Caustics Shader",
      "description": "The caustics shader, with the Shader component that draws it.",
      "docs": "Import { caustics } from \"./src/virtari/lib/shaders-core/shaders/caustics\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-water#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-caustics/caustics.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/caustics.ts"
        }
      ]
    },
    {
      "name": "shader-chrome",
      "type": "registry:lib",
      "title": "Chrome Shader",
      "description": "The chrome shader, with the Shader component that draws it.",
      "docs": "Import { chrome } from \"./src/virtari/lib/shaders-core/shaders/chrome\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-water#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-chrome/chrome.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/chrome.ts"
        }
      ]
    },
    {
      "name": "shader-cloth",
      "type": "registry:lib",
      "title": "Cloth Shader",
      "description": "The cloth shader, with the Shader component that draws it.",
      "docs": "Import { cloth } from \"./src/virtari/lib/shaders-core/shaders/cloth\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-cloth/cloth.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/cloth.ts"
        }
      ]
    },
    {
      "name": "shader-contour",
      "type": "registry:lib",
      "title": "Contour Shader",
      "description": "The contour shader, with the Shader component that draws it.",
      "docs": "Import { contour } from \"./src/virtari/lib/shaders-core/shaders/contour\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-contour/contour.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/contour.ts"
        }
      ]
    },
    {
      "name": "shader-current",
      "type": "registry:lib",
      "title": "Current Shader",
      "description": "The current shader, with the Shader component that draws it.",
      "docs": "Import { current } from \"./src/virtari/lib/shaders-core/shaders/current\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-current/current.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/current.ts"
        }
      ]
    },
    {
      "name": "shader-dots",
      "type": "registry:lib",
      "title": "Dots Shader",
      "description": "The dots shader, with the Shader component that draws it.",
      "docs": "Import { dots } from \"./src/virtari/lib/shaders-core/shaders/dots\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-water#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-dots/dots.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/dots.ts"
        }
      ]
    },
    {
      "name": "shader-dust",
      "type": "registry:lib",
      "title": "Dust Shader",
      "description": "The dust shader, with the Shader component that draws it.",
      "docs": "Import { dust } from \"./src/virtari/lib/shaders-core/shaders/dust\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-dust/dust.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/dust.ts"
        }
      ]
    },
    {
      "name": "shader-edge",
      "type": "registry:lib",
      "title": "Edge Shader",
      "description": "The edge shader, with the Shader component that draws it.",
      "docs": "Import { edge } from \"./src/virtari/lib/shaders-core/shaders/edge\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-edge/edge.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/edge.ts"
        }
      ]
    },
    {
      "name": "shader-filaments",
      "type": "registry:lib",
      "title": "Filaments Shader",
      "description": "The filaments shader, with the Shader component that draws it.",
      "docs": "Import { filaments } from \"./src/virtari/lib/shaders-core/shaders/filaments\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-filaments/filaments.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/filaments.ts"
        }
      ]
    },
    {
      "name": "shader-filings",
      "type": "registry:lib",
      "title": "Filings Shader",
      "description": "The filings shader, with the Shader component that draws it.",
      "docs": "Import { filings } from \"./src/virtari/lib/shaders-core/shaders/filings\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-filings/filings.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/filings.ts"
        }
      ]
    },
    {
      "name": "shader-film",
      "type": "registry:lib",
      "title": "Film Shader",
      "description": "The film shader, with the Shader component that draws it.",
      "docs": "Import { film } from \"./src/virtari/lib/shaders-core/shaders/film\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-film/film.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/film.ts"
        }
      ]
    },
    {
      "name": "shader-fluted",
      "type": "registry:lib",
      "title": "Fluted Shader",
      "description": "The fluted shader, with the Shader component that draws it.",
      "docs": "Import { fluted } from \"./src/virtari/lib/shaders-core/shaders/fluted\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-fluted/fluted.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/fluted.ts"
        }
      ]
    },
    {
      "name": "shader-foam",
      "type": "registry:lib",
      "title": "Foam Shader",
      "description": "The foam shader, with the Shader component that draws it.",
      "docs": "Import { foam } from \"./src/virtari/lib/shaders-core/shaders/foam\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-water#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-foam/foam.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/foam.ts"
        }
      ]
    },
    {
      "name": "shader-gel",
      "type": "registry:lib",
      "title": "Gel Shader",
      "description": "The gel shader, with the Shader component that draws it.",
      "docs": "Import { gel } from \"./src/virtari/lib/shaders-core/shaders/gel\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-gel/gel.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/gel.ts"
        }
      ]
    },
    {
      "name": "shader-halo",
      "type": "registry:lib",
      "title": "Halo Shader",
      "description": "The halo shader, with the Shader component that draws it.",
      "docs": "Import { halo } from \"./src/virtari/lib/shaders-core/shaders/halo\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-halo/halo.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/halo.ts"
        }
      ]
    },
    {
      "name": "shader-level",
      "type": "registry:lib",
      "title": "Level Shader",
      "description": "The level shader, with the Shader component that draws it.",
      "docs": "Import { level } from \"./src/virtari/lib/shaders-core/shaders/level\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-level/level.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/level.ts"
        }
      ]
    },
    {
      "name": "shader-liquid",
      "type": "registry:lib",
      "title": "Liquid Shader",
      "description": "The liquid shader, with the Shader component that draws it.",
      "docs": "Import { liquid } from \"./src/virtari/lib/shaders-core/shaders/liquid\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-liquid/liquid.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/liquid.ts"
        }
      ]
    },
    {
      "name": "shader-melt",
      "type": "registry:lib",
      "title": "Melt Shader",
      "description": "The melt shader, with the Shader component that draws it.",
      "docs": "Import { melt } from \"./src/virtari/lib/shaders-core/shaders/melt\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-melt/melt.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/melt.ts"
        }
      ]
    },
    {
      "name": "shader-mesh",
      "type": "registry:lib",
      "title": "Mesh Shader",
      "description": "The mesh shader, with the Shader component that draws it.",
      "docs": "Import { mesh } from \"./src/virtari/lib/shaders-core/shaders/mesh\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-shaders-core#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-mesh/mesh.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/mesh.ts"
        }
      ]
    },
    {
      "name": "shader-nebula",
      "type": "registry:lib",
      "title": "Nebula Shader",
      "description": "The nebula shader, with the Shader component that draws it.",
      "docs": "Import { nebula } from \"./src/virtari/lib/shaders-core/shaders/nebula\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-nebula/nebula.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/nebula.ts"
        }
      ]
    },
    {
      "name": "shader-pins",
      "type": "registry:lib",
      "title": "Pins Shader",
      "description": "The pins shader, with the Shader component that draws it.",
      "docs": "Import { pins } from \"./src/virtari/lib/shaders-core/shaders/pins\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-water#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-pins/pins.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/pins.ts"
        }
      ]
    },
    {
      "name": "shader-portal",
      "type": "registry:lib",
      "title": "Portal Shader",
      "description": "The portal shader, with the Shader component that draws it.",
      "docs": "Import { portal } from \"./src/virtari/lib/shaders-core/shaders/portal\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-portal/portal.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/portal.ts"
        }
      ]
    },
    {
      "name": "shader-pull",
      "type": "registry:lib",
      "title": "Pull Shader",
      "description": "The pull shader, with the Shader component that draws it.",
      "docs": "Import { pull } from \"./src/virtari/lib/shaders-core/shaders/pull\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-pull/pull.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/pull.ts"
        }
      ]
    },
    {
      "name": "shader-relief",
      "type": "registry:lib",
      "title": "Relief Shader",
      "description": "The relief shader, with the Shader component that draws it.",
      "docs": "Import { relief } from \"./src/virtari/lib/shaders-core/shaders/relief\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-relief/relief.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/relief.ts"
        }
      ]
    },
    {
      "name": "shader-reveal",
      "type": "registry:lib",
      "title": "Reveal Shader",
      "description": "The reveal shader, with the Shader component that draws it.",
      "docs": "Import { reveal } from \"./src/virtari/lib/shaders-core/shaders/reveal\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-reveal/reveal.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/reveal.ts"
        }
      ]
    },
    {
      "name": "shader-ripple",
      "type": "registry:lib",
      "title": "Ripple Shader",
      "description": "The ripple shader, with the Shader component that draws it.",
      "docs": "Import { ripple } from \"./src/virtari/lib/shaders-core/shaders/ripple\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-water#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-ripple/ripple.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/ripple.ts"
        }
      ]
    },
    {
      "name": "shader-silk",
      "type": "registry:lib",
      "title": "Silk Shader",
      "description": "The silk shader, with the Shader component that draws it.",
      "docs": "Import { silk } from \"./src/virtari/lib/shaders-core/shaders/silk\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-silk/silk.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/silk.ts"
        }
      ]
    },
    {
      "name": "shader-smoke",
      "type": "registry:lib",
      "title": "Smoke Shader",
      "description": "The smoke shader, with the Shader component that draws it.",
      "docs": "Import { smoke } from \"./src/virtari/lib/shaders-core/shaders/smoke\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-smoke/smoke.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/smoke.ts"
        }
      ]
    },
    {
      "name": "shader-stir",
      "type": "registry:lib",
      "title": "Stir Shader",
      "description": "The stir shader, with the Shader component that draws it.",
      "docs": "Import { stir } from \"./src/virtari/lib/shaders-core/shaders/stir\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-fluid#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-stir/stir.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/stir.ts"
        }
      ]
    },
    {
      "name": "shader-strata",
      "type": "registry:lib",
      "title": "Strata Shader",
      "description": "The strata shader, with the Shader component that draws it.",
      "docs": "Import { strata } from \"./src/virtari/lib/shaders-core/shaders/strata\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-strata/strata.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/strata.ts"
        }
      ]
    },
    {
      "name": "shader-surge",
      "type": "registry:lib",
      "title": "Surge Shader",
      "description": "The surge shader, with the Shader component that draws it.",
      "docs": "Import { surge } from \"./src/virtari/lib/shaders-core/shaders/surge\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-surge/surge.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/surge.ts"
        }
      ]
    },
    {
      "name": "shader-swipe",
      "type": "registry:lib",
      "title": "Swipe Shader",
      "description": "The swipe shader, with the Shader component that draws it.",
      "docs": "Import { swipe } from \"./src/virtari/lib/shaders-core/shaders/swipe\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-swipe/swipe.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/swipe.ts"
        }
      ]
    },
    {
      "name": "shader-trail",
      "type": "registry:lib",
      "title": "Trail Shader",
      "description": "The trail shader, with the Shader component that draws it.",
      "docs": "Import { trail } from \"./src/virtari/lib/shaders-core/shaders/trail\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-trail/trail.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/trail.ts"
        }
      ]
    },
    {
      "name": "shader-voice",
      "type": "registry:lib",
      "title": "Voice Shader",
      "description": "The voice shader, with the Shader component that draws it.",
      "docs": "Import { voice } from \"./src/virtari/lib/shaders-core/shaders/voice\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-voice/voice.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/voice.ts"
        }
      ]
    },
    {
      "name": "shader-wake",
      "type": "registry:lib",
      "title": "Wake Shader",
      "description": "The wake shader, with the Shader component that draws it.",
      "docs": "Import { wake } from \"./src/virtari/lib/shaders-core/shaders/wake\" and pass it to Shader from \"./src/virtari/components/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shader-wake/wake.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/wake.ts"
        }
      ]
    },
    {
      "name": "shaders-touch",
      "type": "registry:block",
      "title": "Touch Shaders",
      "description": "The 6 shaders that answer a finger or a mouse: ripple, trail, stir, relief, cloth, filings.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-cloth#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-filings#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-relief#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-ripple#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-stir#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-trail#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "shaders-scroll",
      "type": "registry:block",
      "title": "Scroll Shaders",
      "description": "The 4 shaders that answer scrolling: portal, strata, current, melt.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-current#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-melt#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-portal#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-strata#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "shaders-controls",
      "type": "registry:block",
      "title": "Control Shaders",
      "description": "The 7 shaders that show the state of a control, such as a swiped row or a slider: wake, pull, swipe, level, edge, reveal, voice.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-edge#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-level#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-pull#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-reveal#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-swipe#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-voice#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-wake#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "shaders-waves",
      "type": "registry:block",
      "title": "Wave Shaders",
      "description": "The 2 shaders that cross a page or a box when it changes, as `playWave` and `useWave` send them: surge, burst.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-burst#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-surge#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "shaders-backgrounds",
      "type": "registry:block",
      "title": "Background Shaders",
      "description": "The 18 shaders for a hero, a card or an empty state: mesh, liquid, silk, aurora, film, smoke, gel, fluted, dots, contour, halo, chrome, caustics, foam, pins, nebula, filaments, dust.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shader-aurora#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-caustics#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-chrome#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-contour#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-dots#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-dust#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-filaments#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-film#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-fluted#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-foam#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-gel#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-halo#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-liquid#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-mesh#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-nebula#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-pins#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-silk#cli-v0.2.0",
        "itstheilya/virtari-ui/shader-smoke#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "shaders-all",
      "type": "registry:block",
      "title": "All Shaders",
      "description": "All 37 shaders. Prefer single ones or a group for a smaller app.",
      "docs": "Import any shader from \"./src/virtari/lib/shaders-core/shaders\".",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/shaders-backgrounds#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders-controls#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders-scroll#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders-touch#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders-waves#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/shaders-all/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/shaders/index.ts"
        }
      ]
    },
    {
      "name": "virtari-shaders-core",
      "type": "registry:lib",
      "title": "Shaders Core",
      "description": "Shader sources, palettes and settings shared by the Virtari web and React Native shader packs. No DOM and no React.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/virtari-shaders-core/compose.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/compose.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/glsl.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/glsl.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/grain.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/grain.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/index.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/input.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/input.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/palettes.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/palettes.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/settings.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/settings.ts"
        },
        {
          "path": "registry/virtari/virtari-shaders-core/types.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/shaders-core/types.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "surface-bordered",
      "type": "registry:style",
      "title": "Surface Bordered",
      "description": "The bordered surface mode for Virtari: separate surfaces by a line. Install only the modes an application uses.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/surface-bordered/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/bordered/index.css"
        }
      ],
      "docs": "The Virtari CLI adds \"../surfaces/bordered/index.css\" to src/virtari/styles/index.css. With another CLI, add that import after the tokens. Then set data-surface-style=\"bordered\" on the document root."
    },
    {
      "name": "surface-crystal-glass",
      "type": "registry:style",
      "title": "Surface Crystal Glass",
      "description": "Crystal glass for Virtari: liquid glass that is light enough for a long page on a phone. What moves under the finger is live, the rest is drawn once. Install only the modes an application uses.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/surface-liquid-glass#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/surface-crystal-glass/effect.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/crystal-glass/effect.ts"
        },
        {
          "path": "registry/virtari/surface-crystal-glass/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/crystal-glass/index.css"
        },
        {
          "path": "registry/virtari/surface-crystal-glass/plan.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/crystal-glass/plan.ts"
        },
        {
          "path": "registry/virtari/surface-crystal-glass/react.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/crystal-glass/react.ts"
        },
        {
          "path": "registry/virtari/surface-crystal-glass/still.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/crystal-glass/still.ts"
        }
      ],
      "docs": "The Virtari CLI adds \"../surfaces/crystal-glass/index.css\" to src/virtari/styles/index.css. With another CLI, add that import after the tokens. Keep it after the import of liquid glass, which it builds on. Then set data-surface-style=\"liquid-glass\" on the document root and call useCrystalGlass() from \"../surfaces/crystal-glass/effect\" once."
    },
    {
      "name": "surface-elevated",
      "type": "registry:style",
      "title": "Surface Elevated",
      "description": "The elevated surface mode for Virtari: separate surfaces by a shadow. Install only the modes an application uses.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/surface-elevated/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/elevated/index.css"
        }
      ],
      "docs": "The Virtari CLI adds \"../surfaces/elevated/index.css\" to src/virtari/styles/index.css. With another CLI, add that import after the tokens. Then set data-surface-style=\"elevated\" on the document root."
    },
    {
      "name": "surface-glass",
      "type": "registry:style",
      "title": "Surface Glass",
      "description": "The glass surface mode for Virtari: separate surfaces by a blurred backdrop. Install only the modes an application uses.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/surface-glass/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/glass/index.css"
        }
      ],
      "docs": "The Virtari CLI adds \"../surfaces/glass/index.css\" to src/virtari/styles/index.css. With another CLI, add that import after the tokens. Then set data-surface-style=\"glass\" on the document root."
    },
    {
      "name": "surface-liquid-glass",
      "type": "registry:style",
      "title": "Surface Liquid Glass",
      "description": "The liquid-glass surface mode for Virtari: draw surfaces and controls as liquid glass. Install only the modes an application uses.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/surface-liquid-glass/adapt.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/adapt.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/effect.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/effect.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/engine.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/engine.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/face.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/face.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/follow-lens.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/follow-lens.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/index.css"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/layer.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/layer.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/page-picture.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/page-picture.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/parts.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/parts.ts"
        },
        {
          "path": "registry/virtari/surface-liquid-glass/react.ts",
          "type": "registry:file",
          "target": "~/src/virtari/surfaces/liquid-glass/react.ts"
        }
      ],
      "docs": "The Virtari CLI adds \"../surfaces/liquid-glass/index.css\" to src/virtari/styles/index.css. With another CLI, add that import after the tokens. Then set data-surface-style=\"liquid-glass\" on the document root."
    },
    {
      "name": "virtari-tokens",
      "type": "registry:style",
      "title": "Tokens",
      "description": "Design tokens (colors, spacing, typography, radii, shadows, motion) as CSS variables.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/virtari-tokens/brands/_template.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/brands/_template.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/brands/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/brands/index.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/brands/virtari.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/brands/virtari.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/breakpoints.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/breakpoints.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/aliases.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/aliases.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/primitives/alphas.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/primitives/alphas.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/primitives/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/primitives/index.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/primitives/intents.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/primitives/intents.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/primitives/neutral.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/primitives/neutral.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/primitives.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/primitives.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/background.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/background.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/border.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/border.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/data-viz.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/data-viz.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/icon.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/icon.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/index.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/interactive.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/interactive.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/status.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/status.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic/text.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic/text.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors/semantic.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors/semantic.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/colors.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/colors.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/design-language.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/design-language.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/filter.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/filter.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/fonts.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/fonts.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/gradient.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/gradient.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/index.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/layout/components.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/layout/components.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/layout/primitives.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/layout/primitives.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/layout/semantic.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/layout/semantic.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/layout.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/layout.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/motion.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/motion.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/opacity.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/opacity.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/radii/components.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/radii/components.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/radii/modes.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/radii/modes.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/radii/nesting.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/radii/nesting.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/radii/primitives.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/radii/primitives.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/radii.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/radii.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/shadows.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/shadows.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/sizing.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/sizing.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/spacing/semantic.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/spacing/semantic.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/spacing.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/spacing.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/surface-styles.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/surface-styles.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/transition.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/transition.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/typography.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/typography.css"
        },
        {
          "path": "registry/virtari/virtari-tokens/z-index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/tokens/z-index.css"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ]
    },
    {
      "name": "virtari-utilities",
      "type": "registry:style",
      "title": "Utilities",
      "description": "Utility CSS classes (spacing, sizing, layout, z-index) driven by Virtari tokens.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-tokens#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/virtari-utilities/index.css",
          "type": "registry:file",
          "target": "~/src/virtari/styles/utilities/index.css"
        }
      ]
    },
    {
      "name": "util-bidi-text",
      "type": "registry:lib",
      "title": "bidiText helper",
      "description": "The bidiText helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-bidi-text/bidiText.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/bidiText.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-cn",
      "type": "registry:lib",
      "title": "cn helper",
      "description": "The cn helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-cn/cn.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/cn.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-control-text",
      "type": "registry:lib",
      "title": "controlText helper",
      "description": "The controlText helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-control-text/controlText.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/controlText.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-drag-selection",
      "type": "registry:lib",
      "title": "dragSelection helper",
      "description": "The dragSelection helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-travel#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-drag-selection/dragSelection.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/dragSelection.ts"
        }
      ]
    },
    {
      "name": "virtari-utils",
      "type": "registry:lib",
      "title": "Virtari Utils",
      "description": "Every shared Virtari helper behind one import. Component installs copy single helpers automatically.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-bidi-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-cn#cli-v0.2.0",
        "itstheilya/virtari-ui/util-control-text#cli-v0.2.0",
        "itstheilya/virtari-ui/util-drag-selection#cli-v0.2.0",
        "itstheilya/virtari-ui/util-keyboard#cli-v0.2.0",
        "itstheilya/virtari-ui/util-liquid-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-liquid-swap#cli-v0.2.0",
        "itstheilya/virtari-ui/util-list-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/util-travel#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-composed-refs#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-direction#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-failed-check-shake#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-form-reset#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-hotkey#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-liquid-press#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-traveling-highlight#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/virtari-utils/index.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/index.ts"
        }
      ]
    },
    {
      "name": "util-keyboard",
      "type": "registry:lib",
      "title": "keyboard helper",
      "description": "The keyboard helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-keyboard-platform#cli-v0.2.0",
        "itstheilya/virtari-ui/util-use-hotkey#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-keyboard/keyboard.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/keyboard.ts"
        }
      ]
    },
    {
      "name": "util-keyboard-platform",
      "type": "registry:lib",
      "title": "keyboardPlatform helper",
      "description": "The keyboardPlatform helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-keyboard-platform/keyboardPlatform.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/keyboardPlatform.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-liquid-motion",
      "type": "registry:lib",
      "title": "liquidMotion helper",
      "description": "The liquidMotion helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-liquid-motion/liquidMotion.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/liquidMotion.ts"
        }
      ]
    },
    {
      "name": "util-liquid-swap",
      "type": "registry:lib",
      "title": "liquidSwap helper",
      "description": "The liquidSwap helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-liquid-swap/liquidSwap.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/liquidSwap.ts"
        }
      ]
    },
    {
      "name": "util-list-motion",
      "type": "registry:lib",
      "title": "listMotion helper",
      "description": "The listMotion helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-list-motion/listMotion.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/listMotion.ts"
        }
      ]
    },
    {
      "name": "util-motion",
      "type": "registry:lib",
      "title": "motion helper",
      "description": "The motion helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-motion/motion.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/motion.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-spring",
      "type": "registry:lib",
      "title": "spring helper",
      "description": "The spring helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-spring/spring.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/spring.ts"
        }
      ]
    },
    {
      "name": "util-travel",
      "type": "registry:lib",
      "title": "travel helper",
      "description": "The travel helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-travel/travel.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/travel.ts"
        }
      ]
    },
    {
      "name": "util-use-composed-refs",
      "type": "registry:lib",
      "title": "useComposedRefs helper",
      "description": "The useComposedRefs helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-use-composed-refs/useComposedRefs.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useComposedRefs.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-use-direction",
      "type": "registry:lib",
      "title": "useDirection helper",
      "description": "The useDirection helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-use-direction/useDirection.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useDirection.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-use-failed-check-shake",
      "type": "registry:lib",
      "title": "useFailedCheckShake helper",
      "description": "The useFailedCheckShake helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-spring#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-notices#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-use-failed-check-shake/useFailedCheckShake.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useFailedCheckShake.ts"
        }
      ]
    },
    {
      "name": "util-use-form-reset",
      "type": "registry:lib",
      "title": "useFormReset helper",
      "description": "The useFormReset helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-use-form-reset/useFormReset.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useFormReset.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "util-use-hotkey",
      "type": "registry:lib",
      "title": "useHotkey helper",
      "description": "The useHotkey helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-keyboard-platform#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-use-hotkey/useHotkey.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useHotkey.ts"
        }
      ]
    },
    {
      "name": "util-use-liquid-press",
      "type": "registry:lib",
      "title": "useLiquidPress helper",
      "description": "The useLiquidPress helper shared by Virtari components.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/util-liquid-motion#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ],
      "files": [
        {
          "path": "registry/virtari/util-use-liquid-press/useLiquidPress.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useLiquidPress.ts"
        }
      ]
    },
    {
      "name": "util-use-traveling-highlight",
      "type": "registry:lib",
      "title": "useTravelingHighlight helper",
      "description": "The useTravelingHighlight helper shared by Virtari components.",
      "author": "Virtari",
      "files": [
        {
          "path": "registry/virtari/util-use-traveling-highlight/useTravelingHighlight.ts",
          "type": "registry:file",
          "target": "~/src/virtari/lib/utils/useTravelingHighlight.ts"
        }
      ],
      "registryDependencies": [
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0"
      ]
    },
    {
      "name": "virtari-all",
      "type": "registry:block",
      "title": "Virtari Complete",
      "description": "The complete Virtari source component collection. Prefer individual items for smaller applications.",
      "author": "Virtari",
      "registryDependencies": [
        "itstheilya/virtari-ui/accordion#cli-v0.2.0",
        "itstheilya/virtari-ui/alert#cli-v0.2.0",
        "itstheilya/virtari-ui/alert-dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/avatar#cli-v0.2.0",
        "itstheilya/virtari-ui/badge#cli-v0.2.0",
        "itstheilya/virtari-ui/bottom-nav#cli-v0.2.0",
        "itstheilya/virtari-ui/breadcrumb#cli-v0.2.0",
        "itstheilya/virtari-ui/button#cli-v0.2.0",
        "itstheilya/virtari-ui/button-group#cli-v0.2.0",
        "itstheilya/virtari-ui/card#cli-v0.2.0",
        "itstheilya/virtari-ui/carousel#cli-v0.2.0",
        "itstheilya/virtari-ui/charts#cli-v0.2.0",
        "itstheilya/virtari-ui/checkbox#cli-v0.2.0",
        "itstheilya/virtari-ui/chip#cli-v0.2.0",
        "itstheilya/virtari-ui/code#cli-v0.2.0",
        "itstheilya/virtari-ui/collapsible#cli-v0.2.0",
        "itstheilya/virtari-ui/color-picker#cli-v0.2.0",
        "itstheilya/virtari-ui/color-ring#cli-v0.2.0",
        "itstheilya/virtari-ui/command#cli-v0.2.0",
        "itstheilya/virtari-ui/copy-button#cli-v0.2.0",
        "itstheilya/virtari-ui/data-table#cli-v0.2.0",
        "itstheilya/virtari-ui/date-picker#cli-v0.2.0",
        "itstheilya/virtari-ui/dialog#cli-v0.2.0",
        "itstheilya/virtari-ui/drawer#cli-v0.2.0",
        "itstheilya/virtari-ui/dropdown-menu#cli-v0.2.0",
        "itstheilya/virtari-ui/editor#cli-v0.2.0",
        "itstheilya/virtari-ui/empty-state#cli-v0.2.0",
        "itstheilya/virtari-ui/error-page#cli-v0.2.0",
        "itstheilya/virtari-ui/fieldset#cli-v0.2.0",
        "itstheilya/virtari-ui/file-upload#cli-v0.2.0",
        "itstheilya/virtari-ui/flag#cli-v0.2.0",
        "itstheilya/virtari-ui/flow#cli-v0.2.0",
        "itstheilya/virtari-ui/form#cli-v0.2.0",
        "itstheilya/virtari-ui/header#cli-v0.2.0",
        "itstheilya/virtari-ui/icons#cli-v0.2.0",
        "itstheilya/virtari-ui/input#cli-v0.2.0",
        "itstheilya/virtari-ui/kbd#cli-v0.2.0",
        "itstheilya/virtari-ui/label#cli-v0.2.0",
        "itstheilya/virtari-ui/language-picker#cli-v0.2.0",
        "itstheilya/virtari-ui/layout#cli-v0.2.0",
        "itstheilya/virtari-ui/nav#cli-v0.2.0",
        "itstheilya/virtari-ui/number-input#cli-v0.2.0",
        "itstheilya/virtari-ui/otp-input#cli-v0.2.0",
        "itstheilya/virtari-ui/pagination#cli-v0.2.0",
        "itstheilya/virtari-ui/phone-input#cli-v0.2.0",
        "itstheilya/virtari-ui/popover#cli-v0.2.0",
        "itstheilya/virtari-ui/progress#cli-v0.2.0",
        "itstheilya/virtari-ui/radio-group#cli-v0.2.0",
        "itstheilya/virtari-ui/scroll-area#cli-v0.2.0",
        "itstheilya/virtari-ui/segmented-control#cli-v0.2.0",
        "itstheilya/virtari-ui/select#cli-v0.2.0",
        "itstheilya/virtari-ui/separator#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders#cli-v0.2.0",
        "itstheilya/virtari-ui/shaders-all#cli-v0.2.0",
        "itstheilya/virtari-ui/sidebar#cli-v0.2.0",
        "itstheilya/virtari-ui/skeleton#cli-v0.2.0",
        "itstheilya/virtari-ui/slider#cli-v0.2.0",
        "itstheilya/virtari-ui/spinner#cli-v0.2.0",
        "itstheilya/virtari-ui/stepper#cli-v0.2.0",
        "itstheilya/virtari-ui/switch#cli-v0.2.0",
        "itstheilya/virtari-ui/table#cli-v0.2.0",
        "itstheilya/virtari-ui/tabs#cli-v0.2.0",
        "itstheilya/virtari-ui/tag-input#cli-v0.2.0",
        "itstheilya/virtari-ui/text#cli-v0.2.0",
        "itstheilya/virtari-ui/textarea#cli-v0.2.0",
        "itstheilya/virtari-ui/theme-switch#cli-v0.2.0",
        "itstheilya/virtari-ui/timeline#cli-v0.2.0",
        "itstheilya/virtari-ui/toast#cli-v0.2.0",
        "itstheilya/virtari-ui/toggle#cli-v0.2.0",
        "itstheilya/virtari-ui/tooltip#cli-v0.2.0",
        "itstheilya/virtari-ui/tree-view#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-base#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-license#cli-v0.2.0",
        "itstheilya/virtari-ui/virtari-utilities#cli-v0.2.0",
        "itstheilya/virtari-ui/visually-hidden#cli-v0.2.0",
        "itstheilya/virtari-ui/wave#cli-v0.2.0"
      ]
    }
  ]
}

```

## packages/cli/bin/virtari.mjs

```tsx
#!/usr/bin/env node

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CLI_MANIFEST = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const DEFAULT_REGISTRY = `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/registry.json`;
const DEFAULT_NATIVE_REGISTRY = `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/native/registry.json`;
const CONFIG_NAME = "virtari.json";
const TRACKING_PATH = ".virtari/installed.json";
const SOURCE_PREFIX = "src/virtari";
const DEFAULT_SKILLS_DIRECTORY = ".agents/skills";
// The published package carries the skills in skills/. A checkout of the repository
// keeps them once, in ai/skills, and the package gets its copy when it is packed.
const SKILLS_ROOT = (() => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const bundled = path.resolve(here, "../skills");
  const repository = path.resolve(here, "../../..");
  const checkout = existsSync(path.join(repository, "ai/authoring/skills.json")) && path.resolve(repository, "packages/cli/bin") === here;
  return !existsSync(bundled) && checkout ? path.join(repository, "ai/skills") : bundled;
})();
const AGENT_CONTRACT_PATH = "AGENTS.md";
const AGENT_CONTRACT_START = "<!-- virtari:ai:start -->";
const AGENT_CONTRACT_END = "<!-- virtari:ai:end -->";
// The React Native contract is a file of the native registry (item virtari-ai), with its own markers.
const NATIVE_CONTRACT_FILE = "ai/AGENTS.md";
const NATIVE_CHECKER_FILE = "ai/virtari-native-check.mjs";
const NATIVE_CONTRACT_START = "<!-- virtari-native:ai:start -->";
const NATIVE_CONTRACT_END = "<!-- virtari-native:ai:end -->";

function fail(message) {
  const error = new Error(message);
  error.isUserError = true;
  throw error;
}

function parseArguments(argv) {
  const positional = [];
  const options = {
    cwd: process.cwd(),
    registry: undefined,
    target: undefined,
    overwrite: false,
    dryRun: false,
    install: true,
    skills: true,
    skillsDir: undefined,
    area: undefined,
    surface: undefined,
    json: false,
    summary: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--cwd" || argument === "--registry" || argument === "--target" || argument === "--skills-dir" || argument === "--area" || argument === "--surface") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) fail(`${argument} requires a value.`);
      options[argument === "--skills-dir" ? "skillsDir" : argument.slice(2)] = value;
      index += 1;
    } else if (argument === "--overwrite") options.overwrite = true;
    else if (argument === "--dry-run") options.dryRun = true;
    else if (argument === "--no-install") options.install = false;
    else if (argument === "--no-skills") options.skills = false;
    else if (argument === "--json") options.json = true;
    else if (argument === "--summary") options.summary = true;
    else if (argument === "--help" || argument === "-h") options.help = true;
    else if (argument === "--version" || argument === "-v") options.version = true;
    else if (argument.startsWith("--")) fail(`Unknown option: ${argument}`);
    else positional.push(argument);
  }
  options.cwd = path.resolve(options.cwd);
  return { positional, options };
}

function printHelp() {
  console.log(`Virtari source CLI

Usage:
  virtari init [--surface <mode,...>] [--target src/virtari] [--registry <url-or-path>] [--skills-dir .agents/skills] [--no-skills] [--no-install]
  virtari add <item...> [--overwrite] [--dry-run] [--no-install]
  virtari list [--json]
  virtari diff <item...> [--summary] [--json]
  virtari doctor [--json]
  virtari check [path...] [--inventory <dir>] [--ignore <path>] [--no-allow] [--rules] [--json] [--platform web|react-native]
  virtari skills list [--area <area>] [--json]
  virtari skills add [skill...] [--area <area>] [--skills-dir .agents/skills] [--overwrite] [--dry-run]
  virtari skills sync [skill...] [--area <area>] [--skills-dir .agents/skills] [--overwrite] [--dry-run]

Surface modes are tonal (the default, always installed), bordered, elevated,
glass, liquid-glass and crystal-glass. Each is installed on its own: name one
with --surface, or add it later with virtari add surface-<mode>. In React,
crystal-glass brings liquid-glass with it, because it draws with the same glass.

Skills follow what the project uses. Init and skills add install the start,
task and foundation skills of the project's areas (React and the design file,
and React Native when package.json depends on react-native or expo) and one
skill for each installed item. Add brings the skill of each item it installs.
Name a skill, or an area with --area (react, react-native, design-file or
all), to install exactly that. Skills sync refreshes the installed skills.

Init installs portable AI skills and a project contract by default. Every
installed component remains ordinary source code. A file you have not edited
is updated quietly; a file you edited is never replaced without --overwrite,
for source and for skills alike. Diff prints the lines that differ (--summary
for one line per file), and --dry-run previews any command. Check fails on
values and patterns that break the Virtari design rules; run it after every
UI change.

In a project that depends on react-native or expo, init uses the Virtari
Native registry, writes the React Native contract and installs the native
rule checker, which virtari check then runs.`);
}

function isUrl(value) {
  return /^https?:\/\//i.test(value);
}

// A credential is only ever sent over https. GITHUB_TOKEN goes to GitHub hosts
// alone; VIRTARI_REGISTRY_TOKEN is the explicit opt-in for another registry host.
function requestHeaders(url) {
  const { protocol, hostname } = new URL(url);
  const github = /^(?:github\.com|api\.github\.com|(?:[a-z0-9-]+\.)*githubusercontent\.com)$/i.test(hostname);
  const token = protocol !== "https:" ? undefined : process.env.VIRTARI_REGISTRY_TOKEN ?? (github ? process.env.GITHUB_TOKEN : undefined);
  return {
    "user-agent": `virtari-cli/${CLI_MANIFEST.version}`,
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
}

async function request(url) {
  let lastError;
  const headers = requestHeaders(url);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      let response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
      // GitHub hides a public file from a token that has no access to its repository.
      if (headers.authorization && [401, 403, 404].includes(response.status)) {
        delete headers.authorization;
        response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
      }
      if (response.ok || response.status < 500) return response;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  fail(`Could not load ${url}: ${lastError?.message ?? "network error"}`);
}

async function readJson(source, cwd) {
  if (isUrl(source)) {
    const response = await request(source);
    if (!response.ok) fail(`Could not load registry (${response.status}) from ${source}`);
    return { value: await response.json(), source, base: new URL(".", source).href };
  }
  const absolute = path.resolve(cwd, source);
  if (!existsSync(absolute)) fail(`Registry not found: ${absolute}`);
  return { value: JSON.parse(await readFile(absolute, "utf8")), source: absolute, base: path.dirname(absolute) };
}

async function readRegistryFile(base, filePath) {
  if (isUrl(base)) {
    const url = new URL(filePath, base).href;
    const response = await request(url);
    if (!response.ok) fail(`Could not load registry file (${response.status}) from ${url}`);
    return response.text();
  }
  return readFile(path.join(base, filePath), "utf8");
}

async function mapLimit(values, limit, mapper) {
  const result = new Array(values.length);
  let next = 0;
  async function worker() {
    while (next < values.length) {
      const index = next;
      next += 1;
      result[index] = await mapper(values[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, values.length) }, worker));
  return result;
}

function validateRegistry(registry) {
  if (!registry || !Array.isArray(registry.items)) fail("Registry must contain an items array.");
  const names = new Set();
  for (const item of registry.items) {
    if (!item?.name || typeof item.name !== "string") fail("Every registry item needs a name.");
    if (names.has(item.name)) fail(`Duplicate registry item: ${item.name}`);
    names.add(item.name);
    if (item.files && !Array.isArray(item.files)) fail(`Invalid files for ${item.name}.`);
    for (const file of item.files ?? []) {
      if (typeof file.path !== "string" || !file.path || path.posix.isAbsolute(file.path) || path.win32.isAbsolute(file.path) || file.path.includes("\\") || file.path.split("/").includes("..") || file.path.includes("://")) fail(`Unsafe registry source path in ${item.name}: ${file.path}`);
      if (file.target != null && (typeof file.target !== "string" || file.target.includes("\\"))) fail(`Unsafe registry target in ${item.name}: ${file.target}`);
    }
  }
}

async function readConfig(cwd, required = true) {
  const configPath = path.join(cwd, CONFIG_NAME);
  if (!existsSync(configPath)) {
    if (required) fail(`No ${CONFIG_NAME} found. Run \"virtari init\" first.`);
    return null;
  }
  const config = JSON.parse(await readFile(configPath, "utf8"));
  if (!config.target || path.isAbsolute(config.target)) fail(`${CONFIG_NAME} target must be a project-relative path.`);
  const target = path.resolve(cwd, config.target);
  if (target !== cwd && !target.startsWith(`${cwd}${path.sep}`)) fail(`${CONFIG_NAME} target must stay inside the project.`);
  if (config.skills != null) {
    if (typeof config.skills !== "object" || Array.isArray(config.skills)) fail(`${CONFIG_NAME} skills must be an object.`);
    if (config.skills.directory != null) safeProjectDirectory(cwd, config.skills.directory, `${CONFIG_NAME} skills.directory`);
    if (config.skills.install != null && typeof config.skills.install !== "boolean") fail(`${CONFIG_NAME} skills.install must be a boolean.`);
  }
  return config;
}

function registryDependencyName(address) {
  const clean = address.split("#")[0].replace(/\/$/, "");
  return clean.slice(clean.lastIndexOf("/") + 1).replace(/\.json$/, "");
}

function resolveItems(registry, requested) {
  const byName = new Map(registry.items.map((item) => [item.name, item]));
  const resolved = [];
  const visited = new Set();
  const visiting = new Set();
  function visit(name) {
    if (visited.has(name)) return;
    if (visiting.has(name)) fail(`Registry dependency cycle at ${name}.`);
    const item = byName.get(name);
    if (!item) fail(`Unknown Virtari item: ${name}`);
    visiting.add(name);
    for (const dependency of item.registryDependencies ?? []) visit(registryDependencyName(dependency));
    visiting.delete(name);
    visited.add(name);
    resolved.push(item);
  }
  requested.forEach(visit);
  return resolved;
}

function safeDestination(cwd, targetRoot, declaredTarget) {
  if (!declaredTarget?.startsWith("~/")) fail(`Registry file target must start with ~/: ${declaredTarget}`);
  // Registry files may only land inside the configured source directory, never
  // elsewhere in the project (for example .git/hooks or package.json).
  const relative = /^~\/src\/virtari\/(.+)$/.exec(declaredTarget)?.[1];
  const root = path.resolve(cwd, targetRoot);
  const destination = relative ? path.resolve(root, relative) : null;
  if (!destination || !destination.startsWith(`${root}${path.sep}`)) fail(`Registry target escapes the project's Virtari source directory: ${declaredTarget}`);
  return destination;
}

function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}

async function atomicWrite(destination, content) {
  await mkdir(path.dirname(destination), { recursive: true });
  const temporary = `${destination}.virtari-${process.pid}.tmp`;
  await writeFile(temporary, content, "utf8");
  await rename(temporary, destination);
}

function safeProjectDirectory(cwd, declared, label) {
  if (!declared || path.isAbsolute(declared)) fail(`${label} must be a project-relative path.`);
  const destination = path.resolve(cwd, declared);
  const root = path.resolve(cwd);
  if (destination !== root && !destination.startsWith(`${root}${path.sep}`)) fail(`${label} must stay inside the project.`);
  return destination;
}

async function listBundledSkills() {
  if (!existsSync(SKILLS_ROOT)) fail("The published package does not contain the Virtari skill bundle.");
  return (await readdir(SKILLS_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && /^virtari-[a-z0-9-]+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort();
}

const SKILL_AREAS = ["react", "react-native", "design-file", "all"];

// index.json is generated with the bundle; a bundle without it has one area.
async function readSkillIndex() {
  const file = path.join(SKILLS_ROOT, "index.json");
  if (!existsSync(file)) return new Map();
  return new Map(JSON.parse(await readFile(file, "utf8")).map((entry) => [entry.name, entry]));
}

async function projectUsesReactNative(cwd) {
  const file = path.join(cwd, "package.json");
  if (!existsSync(file)) return false;
  try {
    const manifest = JSON.parse(await readFile(file, "utf8"));
    const dependencies = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies };
    return "react-native" in dependencies || "expo" in dependencies;
  } catch {
    return false;
  }
}

function checkSkillArea(area) {
  if (area && !SKILL_AREAS.includes(area)) fail(`Unknown skill area: ${area}. Use ${SKILL_AREAS.join(", ")}.`);
}

async function projectAreas(area, cwd) {
  return area ? [area] : ["react", "design-file", ...(await projectUsesReactNative(cwd) ? ["react-native"] : [])];
}

// Every skill of the areas. A bundle without an index has one area.
async function skillsForArea(available, area, cwd, index) {
  checkSkillArea(area);
  if (area === "all") return available;
  const areas = await projectAreas(area, cwd);
  return available.filter((name) => {
    const entry = index.get(name);
    return !entry || entry.area === "all" || areas.includes(entry.area);
  });
}

function isNativeRegistry(registry) {
  return registry?.name === "virtari-native" || (registry?.items ?? []).some((item) => (item.registryDependencies ?? []).some((dependency) => dependency.startsWith("@virtari-native/")));
}

// A registry item is the source of one package, and each package has one skill.
// The names differ only by a prefix: button is react-button on the web and
// native-button in React Native, virtari-tokens is tokens, and every primitive
// submodule belongs to primitives and every util-* helper to utils. virtari-base stands for the CLI itself.
function itemPackageIds(name, native) {
  const bare = name.replace(/^virtari-/, "");
  if (native) return [`native-${bare}`];
  if (name === "virtari-base") return ["cli"];
  if (name.startsWith("primitive-")) return ["primitives"];
  if (name.startsWith("util-")) return ["utils"];
  return [`react-${name}`, bare];
}

function skillsForItems(itemNames, index, native) {
  const byPackage = new Map([...index.values()].filter((entry) => entry.packageId).map((entry) => [entry.packageId, entry.name]));
  const skills = new Set();
  for (const name of itemNames) {
    const packageId = itemPackageIds(name, native).find((id) => byPackage.has(id));
    if (packageId) skills.add(byPackage.get(packageId));
  }
  return [...skills].sort();
}

// A skill links documents that another skill owns, so that skill comes with it.
function withRequiredSkills(names, index, available) {
  const result = new Set();
  const visit = (name) => {
    if (result.has(name)) return;
    result.add(name);
    for (const required of index.get(name)?.requires ?? []) if (available.includes(required)) visit(required);
  };
  names.forEach(visit);
  return [...result].sort();
}

async function trackedItems(cwd) {
  try {
    return Object.keys((await readTracking(cwd)).items ?? {});
  } catch {
    return [];
  }
}

async function installedSkills(targetRoot, available) {
  if (!existsSync(targetRoot)) return [];
  return (await readdir(targetRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && available.includes(entry.name) && existsSync(path.join(targetRoot, entry.name, "SKILL.md")))
    .map((entry) => entry.name);
}

// What a project needs: the start, task and foundation skills of its areas, and
// the package skill of each item whose source is installed.
async function skillsForProject({ available, index, area, cwd, items, native }) {
  const areas = await projectAreas(area, cwd);
  const inAreas = (entry) => entry.area === "all" || areas.includes(entry.area);
  const base = available.filter((name) => {
    const entry = index.get(name);
    return !entry || (entry.kind !== "package" && inAreas(entry));
  });
  const useNative = native ?? await projectUsesReactNative(cwd);
  const forItems = skillsForItems([...new Set([...await trackedItems(cwd), ...items])], index, useNative).filter((name) => inAreas(index.get(name)));
  return [...new Set([...base, ...forItems])].sort();
}

async function listFilesRecursive(directory, prefix = "") {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await listFilesRecursive(path.join(directory, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

function agentContract(skillsDirectory, target = SOURCE_PREFIX) {
  const example = `import { Button } from "${path.posix.join(target.replace(/\\/g, "/"), "components/button")}"`;
  const skill = (name) => path.posix.join(skillsDirectory.replace(/\\/g, "/"), name, "SKILL.md");
  const router = skill("virtari-design-system");
  const rules = path.posix.join(skillsDirectory.replace(/\\/g, "/"), "virtari-foundation-design-rules/references/source.md");
  return `${AGENT_CONTRACT_START}
## Virtari UI contract

Before implementing or reviewing UI, read \`${router}\` and follow its discovery-first workflow. The lookup tables for spacing, size, shape, color, elevation and motion are in \`${rules}\`; look values up there instead of estimating them.
The rules below are for React and CSS. For work in the Virtari design file read \`${skill("virtari-design-file")}\` instead, and for React Native read \`${skill("virtari-react-native")}\` when that skill is installed.
Before choosing, creating, wrapping or editing a component read \`${skill("virtari-component-decisions")}\`: use, configure, compose, wrap, and only then create or edit. Never edit an installed component to change its look, never select its internal classes, and never declare a name that starts with \`vds-\`.
Search the local Virtari target or Registry before creating a component. Add an existing component with the Virtari CLI instead of cloning it with raw markup.
When no component exists, compose Virtari layout primitives and exact utilities. Reusable component CSS must consume existing Virtari semantic variables; do not invent foundation variables, spacing values, colors, radii, shadows, or motion constants in application code.

Hard rules. Each is enforced by \`npx virtari check\`:

- Never write a raw value: no hex, rgb or named colors, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use \`var(--vds-*)\` roles.
- Never guess a name. A \`--vds-*\` token or \`vds-u-*\` class must exist in the installed source. There are no Tailwind classes, arbitrary values or \`hover:\` variants.
- Never use numbered color steps such as \`--vds-color-primary-9\` or \`--vds-color-primary-500\`; use semantic roles, and pair a solid fill only with its \`--vds-color-on-*\` ink.
- Never write a raw \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`, \`<dialog>\`, \`<table>\` or \`<hr>\`, or a click handler on a \`<div>\`. Use the Virtari component.
- Never give an icon beside text a \`size\`: the component that holds the text sets it. Beside a heading or a line of text, use \`leftSection\` of \`Heading\` or \`Text\`.
- Never position application content with \`absolute\` or \`fixed\` (the \`vds-u-absolute\` and \`vds-u-fixed\` utilities included), a negative margin or a \`translate\` nudge, and never give a text container a fixed height. Lay siblings out with Stack, Cluster, Row or Grid and a gap. This is what prevents overlapping components.
- Never use \`left\`/\`right\` properties, \`!important\` or \`outline: none\`. Every control has an accessible name.
- Never add a \`virtari-allow\` exception to make the check pass. Ask the person first.

After every UI change run \`npx virtari check\` and fix every finding before reporting the work as done. Then look at the result at 375, 768 and 1280px, in light and dark, and in RTL: nothing may overlap, clip or scroll sideways. If you cannot render the page, say so and list what was not looked at.

Import components from the local target in \`virtari.json\` (for example \`${example}\`), never from \`@virtari-packages/*\`. Import \`<target>/styles/index.css\` once at the application entry, and \`<target>/styles/utilities/index.css\` as well when \`vds-u-*\` classes are used.
${AGENT_CONTRACT_END}`;
}

// A project is React Native when the native checker or contract is installed.
// Without them, and without a web stylesheet in the target, package.json decides.
async function projectIsNative(cwd, target = SOURCE_PREFIX) {
  const root = path.resolve(cwd, target);
  if (existsSync(path.join(root, NATIVE_CHECKER_FILE)) || existsSync(path.join(root, NATIVE_CONTRACT_FILE))) return true;
  if (existsSync(path.join(root, "styles/index.css"))) return false;
  return projectUsesReactNative(cwd);
}

// The React Native contract is the one the native registry ships, so its text is
// kept once. It names the default directories, which are replaced by the project's.
async function nativeAgentContract(cwd, skillsDirectory, target = SOURCE_PREFIX) {
  const skills = skillsDirectory.replace(/\\/g, "/").replace(/\/$/, "");
  const source = target.replace(/\\/g, "/").replace(/\/$/, "");
  const file = path.join(cwd, target, NATIVE_CONTRACT_FILE);
  const shipped = existsSync(file) ? await readFile(file, "utf8") : "";
  const start = shipped.indexOf(NATIVE_CONTRACT_START);
  const end = shipped.indexOf(NATIVE_CONTRACT_END);
  const body = start !== -1 && end > start
    ? shipped.slice(start + NATIVE_CONTRACT_START.length, end).trim().replaceAll(`${DEFAULT_SKILLS_DIRECTORY}/`, `${skills}/`).replaceAll(`${SOURCE_PREFIX}/`, `${source}/`)
    : `## Virtari Native UI contract

Before implementing or reviewing a screen, read \`${skills}/virtari-react-native/SKILL.md\` and follow its discovery-first workflow. The lookup tables for spacing, size, shape, color, surfaces, type and motion are in \`${skills}/virtari-foundation-native-design-rules/references/source.md\`; look values up there instead of estimating them.
Every value comes from \`useTheme()\`. There are no CSS variables, \`vds-u-*\` classes or web elements in React Native.
The rule checker and the full contract are not installed yet. Run \`npx virtari add virtari-ai\` from the Virtari Native registry, which adds both and refreshes this block. Until then \`npx virtari check\` has nothing to run.`;
  return `${AGENT_CONTRACT_START}\n${body}\n${AGENT_CONTRACT_END}`;
}

async function writeAgentContract(cwd, skillsDirectory, dryRun, target) {
  const destination = path.join(cwd, AGENT_CONTRACT_PATH);
  const native = await projectIsNative(cwd, target);
  const block = native ? await nativeAgentContract(cwd, skillsDirectory, target) : agentContract(skillsDirectory, target);
  if (!existsSync(destination)) {
    if (!dryRun) await atomicWrite(destination, `${block}\n`);
    return true;
  }
  let current = await readFile(destination, "utf8");
  // A block that was pasted from the native registry's file becomes the managed block.
  const pasted = native && !current.includes(AGENT_CONTRACT_START) ? current.indexOf(NATIVE_CONTRACT_START) : -1;
  const pastedEnd = pasted === -1 ? -1 : current.indexOf(NATIVE_CONTRACT_END, pasted);
  if (pastedEnd !== -1) {
    const next = `${current.slice(0, pasted)}${block}${current.slice(pastedEnd + NATIVE_CONTRACT_END.length)}`;
    if (!dryRun) await atomicWrite(destination, next);
    return true;
  }
  const start = current.indexOf(AGENT_CONTRACT_START);
  const end = current.indexOf(AGENT_CONTRACT_END);
  if ((start === -1) !== (end === -1) || (start !== -1 && end < start)) fail(`${AGENT_CONTRACT_PATH} contains an incomplete Virtari managed block.`);
  const next = start === -1
    ? `${current.trimEnd()}\n\n${block}\n`
    : `${current.slice(0, start)}${block}${current.slice(end + AGENT_CONTRACT_END.length)}`;
  if (next === current) return false;
  if (!dryRun) await atomicWrite(destination, next);
  return true;
}

// Claude Code reads CLAUDE.md rather than AGENTS.md, so point it at the contract.
async function writeClaudePointer(cwd, dryRun) {
  const destination = path.join(cwd, "CLAUDE.md");
  const pointer = `${AGENT_CONTRACT_START}\n@${AGENT_CONTRACT_PATH}\n${AGENT_CONTRACT_END}`;
  const current = existsSync(destination) ? await readFile(destination, "utf8") : "";
  if (current.includes(`@${AGENT_CONTRACT_PATH}`)) return false;
  if (!dryRun) await atomicWrite(destination, current ? `${current.trimEnd()}\n\n${pointer}\n` : `${pointer}\n`);
  return true;
}

// .virtari/installed.json holds the hash of every file as the CLI wrote it. A
// file whose hash still matches was not edited, so a newer version may replace it.
async function readTrackingOrEmpty(cwd) {
  try {
    const tracking = await readTracking(cwd);
    if (tracking && typeof tracking === "object" && !Array.isArray(tracking)) return { ...tracking, items: tracking.items ?? {} };
  } catch {}
  return { version: 1, items: {} };
}

function recordedSourceHashes(tracking) {
  const hashes = new Map();
  for (const item of Object.values(tracking.items ?? {})) for (const file of item?.files ?? []) if (file?.path && file.hash) hashes.set(file.path, file.hash);
  return hashes;
}

const projectPath = (cwd, absolute) => path.relative(cwd, absolute).replace(/\\/g, "/");

// conflict says what happens to an installed skill file that the person edited,
// or that no record covers: "fail" stops before anything is written, "overwrite"
// replaces it and "keep" leaves it alone. A file that is as the CLI wrote it is
// refreshed in every case.
async function installSkills({ cwd, config, names, skillsDirectory, conflict = "fail", dryRun, contract = true, prune = false }) {
  const available = await listBundledSkills();
  const unknown = names.filter((name) => !available.includes(name));
  if (unknown.length) fail(`Unknown Virtari skill: ${unknown.join(", ")}`);
  const index = await readSkillIndex();
  const requested = withRequiredSkills(names, index, available);
  const relativeRoot = skillsDirectory ?? config?.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY;
  const targetRoot = safeProjectDirectory(cwd, relativeRoot, "Skills directory");
  const changed = [];
  const unchanged = [];
  const conflicts = [];
  const superseded = [];
  const keptCopies = [];
  const tracking = await readTrackingOrEmpty(cwd);
  const recorded = tracking.skills && typeof tracking.skills === "object" ? tracking.skills : {};
  const untouched = (destination, current) => recorded[projectPath(cwd, destination)] === hash(current);
  for (const name of requested) {
    const sourceRoot = path.join(SKILLS_ROOT, name);
    const bundled = await listFilesRecursive(sourceRoot);
    for (const relative of bundled) {
      const source = path.join(sourceRoot, relative);
      const destination = path.join(targetRoot, name, relative);
      const content = await readFile(source, "utf8");
      const current = existsSync(destination) ? await readFile(destination, "utf8") : null;
      if (current === null) changed.push([destination, content]);
      else if (current === content) unchanged.push([destination, content]);
      else if (conflict === "overwrite" || untouched(destination, current)) changed.push([destination, content]);
      else conflicts.push(path.relative(cwd, destination));
    }
    // Earlier releases copied every shared document into each skill. A copy that
    // this release keeps in the owning skill instead is removed on a refresh.
    if (prune) for (const owner of index.get(name)?.requires ?? []) {
      const ownerReferences = path.join(SKILLS_ROOT, owner, "references");
      if (!existsSync(ownerReferences)) continue;
      for (const entry of await readdir(ownerReferences, { withFileTypes: true })) {
        const relative = path.join("references", entry.name);
        const copy = path.join(targetRoot, name, relative);
        if (!entry.isFile() || bundled.includes(relative) || !existsSync(copy)) continue;
        // Only a copy that says what the owning skill says, or that nobody edited, is removed.
        const current = await readFile(copy, "utf8");
        if (conflict === "overwrite" || untouched(copy, current) || current === await readFile(path.join(ownerReferences, entry.name), "utf8")) superseded.push(copy);
        else keptCopies.push(path.relative(cwd, copy));
      }
    }
  }
  if (conflicts.length && conflict === "fail") fail(`Edited skill files would be overwritten:\n${conflicts.map((file) => `  ${file}`).join("\n")}\nThey were edited in this project, or installed before the CLI kept a record. "virtari skills sync" refreshes every other file and leaves these alone; pass --overwrite to replace them after reviewing local changes.`);
  if (!dryRun) {
    for (const [destination, content] of changed) await atomicWrite(destination, content);
    for (const file of superseded) await rm(file, { force: true });
    const next = { ...recorded };
    for (const [destination, content] of [...changed, ...unchanged]) next[projectPath(cwd, destination)] = hash(content);
    for (const file of superseded) delete next[projectPath(cwd, file)];
    if (JSON.stringify(next) !== JSON.stringify(tracking.skills ?? {})) await atomicWrite(path.join(cwd, TRACKING_PATH), `${JSON.stringify({ ...tracking, skills: next }, null, 2)}\n`);
  }
  if (contract) {
    await writeAgentContract(cwd, relativeRoot, dryRun, config?.target);
    await writeClaudePointer(cwd, dryRun);
  }
  return { skills: requested, written: changed.length, unchanged: unchanged.length, kept: conflicts.length, keptFiles: conflicts, keptCopies, removed: superseded.length, directory: relativeRoot };
}

function reportSkills(result, dryRun, purpose = "") {
  console.log(`${dryRun ? "Would install" : "Installed"} ${result.skills.length} AI skills${purpose} in ${result.directory} (${result.written} files, ${result.unchanged} unchanged).`);
  const list = (files) => files.map((file) => `  ${file}`).join("\n");
  if (result.kept) console.log(`${result.kept} skill files differ from this release and were left as they are, because they were edited here or installed before the CLI kept a record:\n${list(result.keptFiles)}\nRun "virtari skills sync --overwrite" to replace them.`);
  if (result.removed) console.log(`${dryRun ? "Would remove" : "Removed"} ${result.removed} copies of shared documents that the owning skill now holds once.`);
  if (result.keptCopies.length) console.log(`${result.keptCopies.length} older copies of shared documents differ from the owning skill's and were left as they are:\n${list(result.keptCopies)}\nRun "virtari skills sync --overwrite" to remove them.`);
}

// Skills that follow an install of source. An edited skill file stays as it is,
// and after add a failure is reported without failing the command.
async function installItemSkills({ cwd, config, registryData, items, base, options }) {
  try {
    const available = await listBundledSkills();
    const index = await readSkillIndex();
    const native = isNativeRegistry(registryData.value);
    const names = base
      ? await skillsForProject({ available, index, area: options.area, cwd, items, native })
      : skillsForItems(items, index, native);
    if (!names.length) return;
    const result = await installSkills({ cwd, config, names, skillsDirectory: options.skillsDir, conflict: options.overwrite ? "overwrite" : "keep", dryRun: options.dryRun, contract: base });
    if (base || result.written || result.kept) reportSkills(result, options.dryRun, base ? "" : " for these items");
  } catch (error) {
    if (base || !error.isUserError) throw error;
    console.error(`AI skills were not installed: ${error.message}`);
  }
}

function parseDependency(specifier) {
  const splitAt = specifier.startsWith("@") ? specifier.indexOf("@", 1) : specifier.lastIndexOf("@");
  if (splitAt <= 0) return [specifier, "latest"];
  return [specifier.slice(0, splitAt), specifier.slice(splitAt + 1) || "latest"];
}

function detectPackageManager(cwd) {
  if (existsSync(path.join(cwd, "pnpm-lock.yaml"))) return { command: "pnpm", args: ["install"] };
  if (existsSync(path.join(cwd, "yarn.lock"))) return { command: "yarn", args: ["install"] };
  if (existsSync(path.join(cwd, "bun.lock")) || existsSync(path.join(cwd, "bun.lockb"))) return { command: "bun", args: ["install"] };
  return { command: "npm", args: ["install"] };
}

async function mergeDependencies(cwd, dependencies, dryRun) {
  const packagePath = path.join(cwd, "package.json");
  if (!existsSync(packagePath)) fail(`No package.json found in ${cwd}.`);
  const source = await readFile(packagePath, "utf8");
  const manifest = JSON.parse(source);
  manifest.dependencies ??= {};
  const added = [];
  for (const specifier of dependencies) {
    const [name, range] = parseDependency(specifier);
    if (manifest.dependencies[name] || manifest.devDependencies?.[name] || manifest.peerDependencies?.[name]) continue;
    manifest.dependencies[name] = range;
    added.push(name);
  }
  if (added.length && !dryRun) {
    manifest.dependencies = Object.fromEntries(Object.entries(manifest.dependencies).sort(([a], [b]) => a.localeCompare(b)));
    await atomicWrite(packagePath, `${JSON.stringify(manifest, null, 2)}\n`);
  }
  return added;
}

const SURFACE_MODES = ["tonal", "bordered", "elevated", "glass", "liquid-glass", "crystal-glass"];

function surfaceItems(value) {
  const modes = (value ?? "tonal").split(",").map((mode) => mode.trim()).filter(Boolean);
  const unknown = modes.filter((mode) => !SURFACE_MODES.includes(mode));
  if (unknown.length) fail(`Unknown surface mode: ${unknown.join(", ")}. Use ${SURFACE_MODES.join(", ")}.`);
  return modes.filter((mode) => mode !== "tonal").map((mode) => `surface-${mode}`);
}

const SURFACE_IMPORT = /^@import "\.\.\/surfaces\/([a-z-]+)\/index\.css";\r?\n?/gm;

// styles/index.css imports the modes a project has installed, which the registry
// cannot know. The imports already there stay, new modes go after them, and the
// rest of the file follows the usual rule for edited files.
async function withSurfaceImports(destination, content, items) {
  const current = existsSync(destination) ? await readFile(destination, "utf8") : "";
  const installed = [...current.matchAll(SURFACE_IMPORT)].map((match) => match[1]);
  const added = items.filter((item) => item.name.startsWith("surface-")).map((item) => item.name.slice(8));
  const modes = [...new Set([...installed, ...added])];
  return {
    content: `${content}${modes.map((mode) => `@import "../surfaces/${mode}/index.css";\n`).join("")}`,
    managed: current.replace(SURFACE_IMPORT, "") === content,
  };
}

async function createPlan({ cwd, registryData, config, itemNames }) {
  const items = resolveItems(registryData.value, itemNames);
  const files = new Map();
  const dependencies = new Set();
  const requests = [];
  for (const item of items) {
    for (const dependency of item.dependencies ?? []) dependencies.add(dependency);
    for (const file of item.files ?? []) {
      const destination = safeDestination(cwd, config.target, file.target);
      requests.push({ destination, file, item });
    }
  }
  const contents = await mapLimit(requests, 12, ({ file }) => readRegistryFile(registryData.base, file.path));
  for (let index = 0; index < requests.length; index += 1) {
      const { destination, file, item } = requests[index];
      const content = contents[index];
      const previous = files.get(destination);
      if (previous && previous.content !== content) fail(`Two registry files target ${path.relative(cwd, destination)}.`);
      const entry = item.name === "virtari-base" && file.target.endsWith("/styles/index.css") ? await withSurfaceImports(destination, content, items) : { content };
      files.set(destination, { ...entry, item: item.name, source: file.path });
  }
  return { items, files, dependencies: [...dependencies].sort() };
}

async function readTracking(cwd) {
  const tracking = path.join(cwd, TRACKING_PATH);
  if (!existsSync(tracking)) return { version: 1, items: {} };
  return JSON.parse(await readFile(tracking, "utf8"));
}

// How an installed file stands against the registry: "same", "outdated" (as the
// CLI wrote it, so the registry moved on), "edited" (changed in the project) or
// "unknown" (it differs and no record says who changed it).
function fileState(cwd, destination, current, file, recorded) {
  if (current === file.content) return "same";
  if (file.managed) return "outdated";
  const known = recorded.get(projectPath(cwd, destination));
  return !known ? "unknown" : known === hash(current) ? "outdated" : "edited";
}

async function installPlan({ cwd, registryData, config, plan, overwrite, dryRun, install, beforeWrite }) {
  const conflicts = [];
  const unrecorded = [];
  const changed = [];
  const unchanged = [];
  const recorded = recordedSourceHashes(await readTrackingOrEmpty(cwd));
  for (const [destination, file] of plan.files) {
    if (!existsSync(destination)) {
      changed.push([destination, file]);
      continue;
    }
    const state = fileState(cwd, destination, await readFile(destination, "utf8"), file, recorded);
    if (state === "same") unchanged.push(destination);
    else if (overwrite || state === "outdated") changed.push([destination, file]);
    else {
      conflicts.push(path.relative(cwd, destination));
      if (state === "unknown") unrecorded.push(destination);
    }
  }
  if (conflicts.length) fail(`Edited files would be overwritten:\n${conflicts.map((file) => `  ${file}`).join("\n")}\n${unrecorded.length ? `${unrecorded.length === conflicts.length ? "These files have" : `${unrecorded.length} of these files have`} no install record, so an edit cannot be told from an older version.\n` : ""}Run \"virtari diff\" first, then pass --overwrite only if intended.`);

  if (beforeWrite && !dryRun) await beforeWrite();

  if (!dryRun) {
    for (const [destination, file] of changed) await atomicWrite(destination, file.content);
  }
  const addedDependencies = await mergeDependencies(cwd, plan.dependencies, dryRun);
  if (!dryRun) {
    const tracking = await readTrackingOrEmpty(cwd);
    tracking.registry = registryData.source;
    tracking.updatedAt = new Date().toISOString();
    for (const item of plan.items) {
      tracking.items[item.name] = {
        files: (item.files ?? []).map((file) => {
          const destination = safeDestination(cwd, config.target, file.target);
          const planned = plan.files.get(destination);
          return { path: path.relative(cwd, destination).replace(/\\/g, "/"), hash: hash(planned.content) };
        }),
      };
    }
    await atomicWrite(path.join(cwd, TRACKING_PATH), `${JSON.stringify(tracking, null, 2)}\n`);
  }
  if (install && addedDependencies.length && !dryRun) {
    const packageManager = detectPackageManager(cwd);
    const result = spawnSync(packageManager.command, packageManager.args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
    if (result.status !== 0) fail(`${packageManager.command} install failed. Source files remain installed; run the package manager manually.`);
  }
  return { items: plan.items.map((item) => item.name), written: changed.length, unchanged: unchanged.length, dependencies: addedDependencies };
}

// A web mode is a stylesheet behind an attribute. A React Native mode is an object the provider takes.
function printSurfaceHelp(items, registry, config) {
  const native = registry?.name === "virtari-native";
  for (const item of items) {
    const name = typeof item === "string" ? item : item.name;
    if (!name.startsWith("surface-")) continue;
    const mode = name.slice(8);
    const exported = mode.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    const source = `${(config?.target ?? SOURCE_PREFIX).replace(/\/$/, "")}/surfaces/${mode}`;
    if (native) console.log(`Turn on ${mode} with <VirtariProvider surfaceStyle={${exported}}>, after import { ${exported} } from "${source}".`);
    // Crystal glass is a way to draw liquid glass, so it is turned on by its hook and not by a value of its own.
    else if (mode === "crystal-glass") console.log(`Turn on ${mode} with data-surface-style="liquid-glass" on the <html> element and useCrystalGlass() from "${source}/effect", once, near the root of the app.`);
    else console.log(`Turn on ${mode} with data-surface-style="${mode}" on the <html> element.`);
  }
}

async function commandInit(options) {
  const surfaces = surfaceItems(options.surface);
  checkSkillArea(options.area);
  if (!existsSync(path.join(options.cwd, "package.json"))) fail(`No package.json found in ${options.cwd}.`);
  const configPath = path.join(options.cwd, CONFIG_NAME);
  const existing = await readConfig(options.cwd, false);
  // Every option is checked, and the registry is read, before the first write.
  if (options.skillsDir) safeProjectDirectory(options.cwd, options.skillsDir, "--skills-dir");
  let config;
  let detectedNative = false;
  const notes = [];
  if (!existing) {
    const declaredTarget = options.target ?? SOURCE_PREFIX;
    const resolvedTarget = safeProjectDirectory(options.cwd, declaredTarget, "--target");
    if (resolvedTarget === options.cwd || declaredTarget.includes("\\") || declaredTarget.split("/").some((part) => part === ".git" || part === "node_modules")) fail("--target must be a dedicated source directory inside the project.");
    detectedNative = !options.registry && await projectUsesReactNative(options.cwd);
    config = {
      $schema: `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/virtari.schema.json`,
      target: declaredTarget,
      registry: options.registry ?? (detectedNative ? DEFAULT_NATIVE_REGISTRY : DEFAULT_REGISTRY),
      install: true,
      skills: {
        directory: options.skillsDir ?? DEFAULT_SKILLS_DIRECTORY,
        install: options.skills,
      },
    };
    if (detectedNative) notes.push("This project depends on react-native or expo, so it uses the Virtari Native registry. Pass --registry to name another one.");
  } else {
    config = { ...existing };
    const sameTarget = (value) => path.resolve(options.cwd, value) === path.resolve(options.cwd, existing.target);
    if (options.target && !sameTarget(options.target)) fail(`${CONFIG_NAME} already sets target "${existing.target}", and init does not move installed source. Move the directory, change target in ${CONFIG_NAME}, then run init again without --target.`);
    config.skills = {
      directory: options.skillsDir ?? existing.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY,
      install: existing.skills?.install ?? options.skills,
    };
    if (options.registry && options.registry !== existing.registry) {
      config.registry = options.registry;
      notes.push(`${options.dryRun ? "Would change" : "Changed"} the registry in ${CONFIG_NAME} from ${existing.registry ?? "the default"} to ${options.registry}.`);
    }
  }
  let registryData;
  try {
    registryData = await readJson(config.registry ?? DEFAULT_REGISTRY, options.cwd);
  } catch (error) {
    if (detectedNative && error.isUserError) fail(`${error.message}\nThis project depends on react-native or expo, so init looked for the Virtari Native registry of this CLI version. Pass --registry <url-or-path> to name the registry to use, for example the development one: --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json`);
    throw error;
  }
  validateRegistry(registryData.value);
  const withSkills = options.skills && config.skills?.install !== false;
  // The React Native contract and its rule checker are one item of the native registry.
  const nativeTools = withSkills && isNativeRegistry(registryData.value) && registryData.value.items.some((item) => item.name === "virtari-ai") ? ["virtari-ai"] : [];
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: ["virtari-base", ...surfaces, ...nativeTools] });
  const configText = `${JSON.stringify(config, null, 2)}\n`;
  const writeConfig = !existing || JSON.stringify(config) !== JSON.stringify(existing);
  const result = await installPlan({
    cwd: options.cwd, registryData, config, plan, overwrite: options.overwrite, dryRun: options.dryRun, install: options.install && config.install !== false,
    beforeWrite: writeConfig ? () => atomicWrite(configPath, configText) : undefined,
  });
  for (const note of notes) console.log(note);
  console.log(`${options.dryRun ? "Would initialize" : "Initialized"} Virtari in ${path.relative(process.cwd(), options.cwd) || "."} (${result.written} files).`);
  if (!options.dryRun) printSurfaceHelp(surfaces, registryData.value, config);
  if (withSkills) await installItemSkills({ cwd: options.cwd, config, registryData, items: result.items, base: true, options });
}

// A project keeps the release it was installed from, so add and diff compare with
// that one. Without a word about it, an old project reads as up to date.
function olderRelease(source) {
  const [, release, native] = /\/cli-v(\d+\.\d+\.\d+)\/(native\/)?registry\.json$/.exec(source ?? "") ?? [];
  if (!release) return null;
  const parts = (version) => version.split("-")[0].split(".").map(Number);
  const [from, to] = [parts(release), parts(CLI_MANIFEST.version)];
  const index = from.findIndex((part, position) => part !== to[position]);
  return index >= 0 && from[index] < to[index] ? { release, native: Boolean(native) } : null;
}

// On stderr, so --json output stays parseable.
function printOlderRelease(source) {
  const older = olderRelease(source);
  if (!older) return;
  console.error(`\nThis project follows Virtari ${older.release}, and this CLI is ${CLI_MANIFEST.version}. ${CONFIG_NAME} pins the release, so newer source is not compared or installed.
To move: virtari init --registry ${older.native ? DEFAULT_NATIVE_REGISTRY : DEFAULT_REGISTRY}
Then run virtari add with every installed item.${older.native ? "" : " For the full steps: virtari skills add virtari-react-migration"}`);
}

async function loadContext(options) {
  const config = await readConfig(options.cwd);
  const registryData = await readJson(options.registry ?? config.registry ?? DEFAULT_REGISTRY, options.cwd);
  validateRegistry(registryData.value);
  return { config, registryData };
}

async function commandAdd(names, options) {
  if (!names.length) fail("Add requires at least one item name.");
  const { config, registryData } = await loadContext(options);
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: names });
  const result = await installPlan({ cwd: options.cwd, registryData, config, plan, overwrite: options.overwrite, dryRun: options.dryRun, install: options.install && config.install !== false });
  const verb = options.dryRun ? "Would install" : "Installed";
  console.log(`${verb} ${result.items.join(", ")} (${result.written} files, ${result.unchanged} unchanged).`);
  if (!options.dryRun) printSurfaceHelp(result.items.filter((item) => names.some((name) => registryDependencyName(name) === item)), registryData.value, config);
  if (result.dependencies.length) console.log(`${options.dryRun ? "Would add" : "Added"} dependencies: ${result.dependencies.join(", ")}`);
  if (config.skills?.install === true) await installItemSkills({ cwd: options.cwd, config, registryData, items: result.items, base: false, options: { ...options, overwrite: false, area: undefined, skillsDir: undefined } });
  // The native contract arrives with this item, so a project that has the managed block gets it from there.
  if (result.items.includes("virtari-ai") && isNativeRegistry(registryData.value)) {
    const contract = path.join(options.cwd, AGENT_CONTRACT_PATH);
    if (config.skills?.install === true || (existsSync(contract) && (await readFile(contract, "utf8")).includes(AGENT_CONTRACT_START))) await writeAgentContract(options.cwd, config.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY, options.dryRun, config.target);
  }
  printOlderRelease(registryData.source);
}

async function commandList(options) {
  const config = await readConfig(options.cwd, false);
  const registryData = await readJson(options.registry ?? config?.registry ?? DEFAULT_REGISTRY, options.cwd);
  validateRegistry(registryData.value);
  const rows = registryData.value.items.map((item) => ({ name: item.name, type: item.type, description: item.description ?? "" }));
  if (options.json) console.log(JSON.stringify(rows, null, 2));
  else for (const row of rows) console.log(`${row.name.padEnd(24)} ${row.description}`);
}

async function commandSkills(action, names, options) {
  const available = await listBundledSkills();
  const index = await readSkillIndex();
  if (action === "list") {
    const rows = options.area ? await skillsForArea(available, options.area, options.cwd, index) : available;
    if (options.json) console.log(JSON.stringify(rows, null, 2));
    else for (const name of rows) console.log(index.has(name) ? `${name.padEnd(44)} ${index.get(name).area}` : name);
    return;
  }
  if (action !== "add" && action !== "sync") fail('Skills requires "list", "add", or "sync".');
  checkSkillArea(options.area);
  const config = await readConfig(options.cwd, false);
  const targetRoot = safeProjectDirectory(options.cwd, options.skillsDir ?? config?.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY, "Skills directory");
  const installed = action === "sync" && !names.length && !options.area ? await installedSkills(targetRoot, available) : [];
  // A named skill or area is installed as named. Otherwise sync refreshes what
  // is installed, and add covers what the project uses.
  const selected = names.length ? names
    : options.area ? await skillsForArea(available, options.area, options.cwd, index)
    : installed.length ? installed
    : await skillsForProject({ available, index, cwd: options.cwd, items: [] });
  const result = await installSkills({
    cwd: options.cwd,
    config,
    names: selected,
    skillsDirectory: options.skillsDir,
    conflict: options.overwrite ? "overwrite" : action === "sync" ? "keep" : "fail",
    dryRun: options.dryRun,
    prune: action === "sync",
  });
  reportSkills(result, options.dryRun);
}

// Line changes from the installed file to the registry's, as [sign, line] pairs.
function lineChanges(from, to) {
  let head = 0;
  while (head < from.length && head < to.length && from[head] === to[head]) head += 1;
  let tail = 0;
  while (tail < from.length - head && tail < to.length - head && from[from.length - 1 - tail] === to[to.length - 1 - tail]) tail += 1;
  const left = from.slice(head, from.length - tail);
  const right = to.slice(head, to.length - tail);
  const middle = [];
  // Longest common subsequence. Past this size the whole middle counts as replaced.
  if (left.length * right.length > 16_000_000) middle.push(...left.map((line) => ["-", line]), ...right.map((line) => ["+", line]));
  else {
    const width = right.length + 1;
    const table = new Uint32Array((left.length + 1) * width);
    for (let i = left.length - 1; i >= 0; i -= 1) for (let j = right.length - 1; j >= 0; j -= 1) table[i * width + j] = left[i] === right[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    let i = 0;
    let j = 0;
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length && left[i] === right[j]) middle.push([" ", left[i++]]), j += 1;
      else if (j >= right.length || (i < left.length && table[(i + 1) * width + j] >= table[i * width + j + 1])) middle.push(["-", left[i++]]);
      else middle.push(["+", right[j++]]);
    }
  }
  return [...from.slice(0, head).map((line) => [" ", line]), ...middle, ...from.slice(from.length - tail).map((line) => [" ", line])];
}

// A unified diff with three lines of context, from the installed text to the registry's.
function unifiedDiff(current, next, fromLabel, toLabel) {
  const lines = (text) => (text.endsWith("\n") ? text.slice(0, -1) : text).split(/\r?\n/);
  const changes = lineChanges(lines(current), lines(next));
  const output = [`--- ${fromLabel}`, `+++ ${toLabel}`];
  let added = 0;
  let removed = 0;
  let index = 0;
  let fromLine = 1;
  let toLine = 1;
  const step = ([sign]) => {
    if (sign !== "+") fromLine += 1;
    if (sign !== "-") toLine += 1;
  };
  while (index < changes.length) {
    if (changes[index][0] === " ") {
      step(changes[index++]);
      continue;
    }
    const lead = Math.min(3, index);
    let end = index;
    for (let look = index; look < changes.length && look - end <= 6; look += 1) if (changes[look][0] !== " ") end = look;
    const stop = Math.min(changes.length, end + 4);
    const hunk = changes.slice(index - lead, stop);
    const count = (skip) => hunk.filter(([sign]) => sign !== skip).length;
    output.push(`@@ -${fromLine - lead},${count("+")} +${toLine - lead},${count("-")} @@`);
    for (const [sign, line] of hunk) output.push(`${sign}${line}`);
    for (let at = index; at < stop; at += 1) {
      if (changes[at][0] === "+") added += 1;
      else if (changes[at][0] === "-") removed += 1;
      step(changes[at]);
    }
    index = stop;
  }
  // Only the end of the file differs, or the line endings.
  if (!added && !removed) output.push(current.replace(/\r\n/g, "\n") === next.replace(/\r\n/g, "\n") ? "(only the line endings differ)" : "(only the newline at the end of the file differs)");
  return { patch: `${output.join("\n")}\n`, added, removed };
}

const DIFF_LOCAL = {
  edited: "edited in this project",
  outdated: "not edited here; the registry has a newer version",
  unknown: "no install record, so an edit cannot be told from an older version",
};

async function commandDiff(names, options) {
  if (!names.length) fail("Diff requires at least one item name.");
  const { config, registryData } = await loadContext(options);
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: names });
  const recorded = recordedSourceHashes(await readTrackingOrEmpty(options.cwd));
  const result = [];
  for (const [destination, file] of plan.files) {
    const relative = path.relative(options.cwd, destination).replace(/\\/g, "/");
    if (!existsSync(destination)) {
      result.push({ path: relative, status: "missing", item: file.item });
      continue;
    }
    const current = await readFile(destination, "utf8");
    const state = fileState(options.cwd, destination, current, file, recorded);
    if (state === "same") continue;
    result.push({ path: relative, status: "modified", item: file.item, local: state, ...unifiedDiff(current, file.content, `${relative} (installed)`, `${file.source} (registry)`) });
  }
  const older = olderRelease(registryData.source);
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else if (!result.length) console.log(older ? `Installed source matches Virtari ${older.release}, not the current release.` : "Installed source matches the registry.");
  else {
    const modified = result.filter((entry) => entry.status === "modified");
    for (const entry of result) console.log(entry.status === "missing" ? `missing   ${entry.path}  (add would create it)` : `modified  ${entry.path}  (+${entry.added} -${entry.removed}; ${DIFF_LOCAL[entry.local]})`);
    if (!options.summary && modified.length) {
      console.log("\nLines with - are in this project, lines with + are in the registry. \"virtari add --overwrite\" applies them.");
      for (const entry of modified) console.log(`\n${entry.patch.trimEnd()}`);
    }
  }
  printOlderRelease(registryData.source);
}

async function scanForInternalImports(directory) {
  if (!existsSync(directory)) return [];
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await scanForInternalImports(absolute));
    else if (entry.isFile() && /\.(?:tsx?|jsx?|css)$/.test(entry.name)) {
      const content = await readFile(absolute, "utf8");
      if (/(?:from\s*|import\s*|require\(\s*)["']@virtari-packages\/|@import\s+["']@virtari-packages\//.test(content)) found.push(absolute);
    }
  }
  return found;
}

async function commandDoctor(options) {
  const config = await readConfig(options.cwd);
  const target = path.resolve(options.cwd, config.target);
  const issues = [];
  if (!existsSync(target)) issues.push(`Missing source directory: ${config.target}`);
  const leakedImports = await scanForInternalImports(target);
  for (const file of leakedImports) issues.push(`Package import remains: ${path.relative(options.cwd, file)}`);
  if (!existsSync(path.join(options.cwd, TRACKING_PATH))) issues.push(`Missing ${TRACKING_PATH}; run virtari add again to restore update metadata.`);
  if (config.skills?.install !== false) {
    const skillsDirectory = config.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY;
    if (!existsSync(path.join(options.cwd, skillsDirectory, "virtari-design-system", "SKILL.md"))) issues.push(`Missing Virtari AI skills; run virtari skills add.`);
    const agentContractPath = path.join(options.cwd, AGENT_CONTRACT_PATH);
    if (!existsSync(agentContractPath) || !((await readFile(agentContractPath, "utf8")).includes(AGENT_CONTRACT_START))) issues.push(`Missing Virtari instructions in ${AGENT_CONTRACT_PATH}; run virtari skills add.`);
  }
  const result = { ok: issues.length === 0, target: config.target, issues };
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else if (result.ok) console.log(`Virtari source is healthy at ${config.target}.`);
  else for (const issue of issues) console.log(`issue  ${issue}`);
  printOlderRelease(config.registry);
  if (!result.ok) process.exitCode = 1;
}

async function main() {
  if (process.argv[2] === "check") {
    const { runCli } = await import("./check.mjs");
    return runCli(process.argv.slice(3));
  }
  const { positional, options } = parseArguments(process.argv.slice(2));
  if (options.version) {
    console.log(CLI_MANIFEST.version);
    return;
  }
  const [command, ...names] = positional;
  if (options.help || !command) return printHelp();
  if (command === "init") return commandInit(options);
  if (command === "add") return commandAdd(names, options);
  if (command === "list") return commandList(options);
  if (command === "diff") return commandDiff(names, options);
  if (command === "doctor") return commandDoctor(options);
  if (command === "skills") {
    const [action, ...skillNames] = names;
    return commandSkills(action, skillNames, options);
  }
  fail(`Unknown command: ${command}`);
}

main().catch((error) => {
  console.error(error.isUserError ? error.message : error.stack ?? error.message);
  process.exitCode = 1;
});

```