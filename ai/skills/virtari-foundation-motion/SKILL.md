---
name: virtari-foundation-motion
description: "Use when implementing or reviewing Virtari Motion, transitions and effects. Reusable duration/easing pairs with reduced-motion behavior and explicit effect roles."
---

# Motion, transitions and effects

Reusable duration/easing pairs with reduced-motion behavior and explicit effect roles.

- Use duration roles 50/100/200/300/400/500ms and easing roles in, out, in-out, bounce, spring, ios, swift or fluid. Transition presets pair a duration with easing, for example transition: opacity var(--vds-transition-base).
- The liquid springs --vds-spring-press, swell, slide, settle, bud, gel and quick are damped springs sampled as linear(). Each is always paired with its own duration token, for example transition: scale var(--vds-spring-press-duration) var(--vds-spring-press). Use them for movement and scale, never for opacity or color. With MCP, the motion collection says what each role is for.
- Virtari components already carry their own enter, exit, hover and press motion. Do not add motion on top of a component; choose a spring only for a custom element.
- Reduced-motion sets shared duration roles to 0ms at the root. New animation code must use those roles or implement equivalent reduced-motion handling.
- Fade, scale and physical/logical slide keyframes are available from the motion token sheet. Prefer inline-start/inline-end names for direction-dependent UI movement.
- Prefer semantic disabled colors; when opacity is needed use --vds-opacity-disabled rather than a new literal. It currently aliases opacity-50.
- Shadows, elevation aliases, gradients and blur/backdrop values are distinct. Filter tokens contain complete blur(...) expressions, not bare lengths. Use effects only when the intended surface calls for them.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- --vds-ease-spring is a cubic-bezier timing function, not a physics simulation. The --vds-spring-* roles are sampled springs and fall back to cubic-bezier curves where linear() is unsupported.
- A spring used without its own -duration token runs at the wrong speed and its overshoot lands at the wrong time.
- Root reduced-motion durations do not disable an unrelated hardcoded animation duration.
- Current logical slide/fade variables explicitly override RTL but lack an explicit nested LTR reset. Validate nested direction scopes before relying on these variables there.
- Changing an element's opacity dims its text, border and focus treatment together. It does not disable interaction or communicate disabled semantics.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `motion`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
