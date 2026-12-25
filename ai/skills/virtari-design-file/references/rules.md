# Design file rules

The source is `docs/design-file-rules.md`. Every rule has an ID, what fails, what to do instead and what checks it.

| ID | Fails on | Do instead | Checked by |
| --- | --- | --- | --- |
| VDF001 | a frame, component or component set with several children that were placed by hand | add auto layout to the parent and let it place the children | design.audit layout.no-auto-layout |
| VDF002 | two sibling layers that overlap, or two variants of a set closer than 12 | raise the gap or padding of the parent; never move one layer | overlap audit |
| VDF003 | a layer that extends outside its parent frame, or content clipped by a fixed-size frame | let the parent hug its content, or set the child to fill | design.audit layout.clipped and the overlap audit |
| VDF004 | a component set that is not a grid auto layout with 32 between columns, 24 between rows and 32 padding | set the set's layout to grid with those values, one variant axis per column | review |
| VDF005 | a set whose variants draw outside their own bounds (focus ring, slider bubble, tick labels, shadow) with a row gap that is not larger than what they draw | use a larger row gap for that set, for example 56 for Slider | overlap audit |
| VDF006 | an absolutely positioned layer, except an overlay preview (menu, popover, tooltip, toast) inside its own frame that contains both trigger and overlay | return the layer to the flow, or wrap trigger and overlay in one frame | review |
| VDF007 | a gap or padding typed as a number instead of bound to a `space/*` variable | bind it to the spacing variable for that relationship: 4, 6, 8, 12, 16, 24 or 32 | design.audit token.hardcoded-number |
| VDF008 | a fill, stroke or text color typed as a value instead of bound to a Theme variable | bind the role variable, so Light, Dark and Dark OLED all resolve | design.audit token.hardcoded-color |
| VDF009 | a corner radius typed as a number | bind the Radius collection variable for that role, so the Soft, Sharp, Round and Pill modes work | design.audit token.hardcoded-number |
| VDF010 | a text layer without a text style | apply the text style (Display, Heading, Body, Label, Caption) | review |
| VDF011 | a shadow or blur drawn as a layer effect by hand | apply a `Shadow/*` effect style | review |
| VDF012 | a variant property or value that differs from the code, such as `Type=Primary` for the prop `color="primary"` | name the property after the prop with a capital (`Color`, `Variant`, `Size`) and keep the code's values; states are `State=Default`, `Hover`, `Focus`, `Pressed`, `Disabled`, `Invalid`, `Loading` | review |
| VDF013 | a component redrawn from shapes, or an instance that was detached | place an instance and set its properties | review |
| VDF014 | a component section whose description is not 44 below the title, whose set is not 100 below the description, or whose next title is not 100 after the set | restore the rhythm; one section per component set | review |
| VDF015 | a fixed-width text box shorter than the text it holds | let the text box grow in height, or set it to fill | design.audit layout.text-overflow |
| VDF016 | text below 4.5:1, or 3:1 for large text, in any Theme mode | use the text role that belongs to that surface role | design.audit color.contrast |
| VDF017 | a layer still named Frame 12 or Rectangle 3 | name it after its part: Label, Icon, Track, Thumb | design.audit naming.auto |
| VDF018 | a dark, glass or pill version built by retyping values | switch the variable mode on the frame (Theme, Surface style, Radius) | review |
| VDF019 | two rows of tabs, segments or pills one under the other | keep one row; show the second level as the items together, headings, a Select in the panel header or a list beside the panel | review |
| VDF020 | a line marker that floats inside a header or tab bar, above its bottom line | make the item fill the height of the bar and place the marker on the bar's bottom stroke; a bar with no stroke uses a filled marker | review |

## Surface modes on the canvas

Switch the Surface style variable mode on a frame; never rebuild a mode by hand.

| Mode | Separates by | Use for | Never |
| --- | --- | --- | --- |
| `tonal` | lightness | the default: dense product screens that must read the same in light and dark | a border or a shadow on a resting surface |
| `bordered` | line | data-heavy screens: tables, settings, admin tools | the same border weight on a container and a control, a resting shadow, or a border directly inside a bordered parent |
| `elevated` | shadow | card-based and marketing layouts | more than three heights (resting, raised or hover, overlay), or a shadow as the only cue in dark |
| `glass` | blur over the application's own backdrop | media-rich or branded screens where surfaces sit over imagery or color | more than two glass layers, a glass field inside a glass card, or secondary text on thin glass |
| `liquid-glass` | translucent glass on every surface, control, bar and overlay, each with its own fill, tone filter and rim | applications that want the whole interface in glass over a colorful or moving backdrop; prefer tonal or glass for reading-heavy pages | your own backdrop-filter; a fill with lowered opacity; a blurred surface inside another; more than one tinted element per view |
| `crystal-glass` | the glass of liquid glass, live where the finger is and drawn once everywhere else | long pages on phones, and older or weaker devices, in an application that wants the look of liquid glass | as a silent replacement for liquid glass; together with useLiquidGlass(); your own backdrop-filter; a fill with lowered opacity |
