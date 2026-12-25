# Virtari design file rules

These rules apply on the canvas of the Virtari design file, where `virtari check` cannot run. They say the same things as [the code rules](./design-rules.md): values come from variables, layout comes from auto layout, and nothing overlaps. Each rule names what checks it. `design.audit` is the design tool's own check; the overlap audit is `overlap-audit.mjs` in the `virtari-design-file` skill; "review" means a person or agent must look.

Work on the canvas is done when `design.audit` reports no high finding on every edited page, the overlap audit prints no finding, and the review rules have been read against the change.

<!-- virtari-rules:start area="design-file" checker="design.audit" -->
| ID | Name | Fails on | Do instead | Checked by |
| --- | --- | --- | --- | --- |
| VDF001 | no-auto-layout | a frame, component or component set with several children that were placed by hand | add auto layout to the parent and let it place the children | design.audit layout.no-auto-layout |
| VDF002 | overlap | two sibling layers that overlap, or two variants of a set closer than 12 | raise the gap or padding of the parent; never move one layer | overlap audit |
| VDF003 | spill | a layer that extends outside its parent frame, or content clipped by a fixed-size frame | let the parent hug its content, or set the child to fill | design.audit layout.clipped and the overlap audit |
| VDF004 | set-grid | a component set that is not a grid auto layout with 32 between columns, 24 between rows and 32 padding | set the set's layout to grid with those values, one variant axis per column | review |
| VDF005 | set-gap | a set whose variants draw outside their own bounds (focus ring, slider bubble, tick labels, shadow) with a row gap that is not larger than what they draw | use a larger row gap for that set, for example 56 for Slider | overlap audit |
| VDF006 | absolute-layer | an absolutely positioned layer, except an overlay preview (menu, popover, tooltip, toast) inside its own frame that contains both trigger and overlay | return the layer to the flow, or wrap trigger and overlay in one frame | review |
| VDF007 | unbound-spacing | a gap or padding typed as a number instead of bound to a `space/*` variable | bind it to the spacing variable for that relationship: 4, 6, 8, 12, 16, 24 or 32 | design.audit token.hardcoded-number |
| VDF008 | unbound-color | a fill, stroke or text color typed as a value instead of bound to a Theme variable | bind the role variable, so Light, Dark and Dark OLED all resolve | design.audit token.hardcoded-color |
| VDF009 | unbound-radius | a corner radius typed as a number | bind the Radius collection variable for that role, so the Soft, Sharp, Round and Pill modes work | design.audit token.hardcoded-number |
| VDF010 | unstyled-text | a text layer without a text style | apply the text style (Display, Heading, Body, Label, Caption) | review |
| VDF011 | raw-shadow | a shadow or blur drawn as a layer effect by hand | apply a `Shadow/*` effect style | review |
| VDF012 | variant-naming | a variant property or value that differs from the code, such as `Type=Primary` for the prop `color="primary"` | name the property after the prop with a capital (`Color`, `Variant`, `Size`) and keep the code's values; states are `State=Default`, `Hover`, `Focus`, `Pressed`, `Disabled`, `Invalid`, `Loading` | review |
| VDF013 | detached-instance | a component redrawn from shapes, or an instance that was detached | place an instance and set its properties | review |
| VDF014 | section-rhythm | a component section whose description is not 44 below the title, whose set is not 100 below the description, or whose next title is not 100 after the set | restore the rhythm; one section per component set | review |
| VDF015 | text-overflow | a fixed-width text box shorter than the text it holds | let the text box grow in height, or set it to fill | design.audit layout.text-overflow |
| VDF016 | contrast | text below 4.5:1, or 3:1 for large text, in any Theme mode | use the text role that belongs to that surface role | design.audit color.contrast |
| VDF017 | default-name | a layer still named Frame 12 or Rectangle 3 | name it after its part: Label, Icon, Track, Thumb | design.audit naming.auto |
| VDF018 | mode-by-hand | a dark, glass or pill version built by retyping values | switch the variable mode on the frame (Theme, Surface style, Radius) | review |
| VDF019 | stacked-selectors | two rows of tabs, segments or pills one under the other | keep one row; show the second level as the items together, headings, a Select in the panel header or a list beside the panel | review |
| VDF020 | floating-marker | a line marker that floats inside a header or tab bar, above its bottom line | make the item fill the height of the bar and place the marker on the bar's bottom stroke; a bar with no stroke uses a filled marker | review |
<!-- virtari-rules:end -->

## Why these rules

- **Auto layout everywhere.** Overlapping and misaligned components come from layers placed by hand. A parent with auto layout cannot overlap its children, and it grows when a state is added.
- **Variables everywhere.** A bound value follows the theme, the surface mode and the radius mode. A typed value is right in one mode and wrong in the others.
- **Nested corners follow the container.** Inner radius = outer radius minus the gap (border plus padding), never below zero. When the gap is as large as the outer radius the layer keeps its own Radius role; inside a capsule it is a capsule; several levels are subtracted one at a time. Bind the variable nearest to the result.
- **The code's names.** When the property is `Color` with the value `primary`, a design can be turned into `color="primary"` without guessing.
