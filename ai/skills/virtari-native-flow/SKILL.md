---
name: virtari-native-flow
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-flow in a React Native or Expo app. A node canvas that pans and pinches, with nodes a finger can drag, SVG edges, handles, controls, a mini map, a layered layout helper and persistence."
---

# @virtari-packages/native-flow

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-flow`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-flow`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-flow`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- FlowCanvas takes nodes and edges in the shape @xyflow/react uses: node { id, position, data, type, width, height, sourcePosition, targetPosition, draggable, selectable, connectable, hidden } and edge { id, source, target, sourceHandle, targetHandle, type, data, animated, markerEnd, hidden }. A graph saved on the web opens here. This package does not use or need @xyflow/react.
- Give the canvas a height, or flex: 1 inside a parent with a height. It is at least 240 points tall. On a tablet let it fill the pane; a canvas across the screen that is only 240 high shows a thin strip of the graph.
- When the canvas changes size, after a rotation or a split, a view that is still the fitted one is fitted again, and a view that was panned, pinched or set keeps its centre. Nodes and selection are untouched.
- nodes with onNodesChange is controlled, defaultNodes keeps its own state. onNodesChange receives the whole next array, not a list of changes, when a node is dropped or moved by a screen reader action. Edges are always controlled: add an edge yourself in onConnect.
- nodeTypes maps node.type to a component that receives { id, data, selected, sourcePosition, targetPosition }. Build it from FlowNodeShell with tone, FlowNodeHeader, Body, Footer, Eyebrow, Title, Meta, Description, Stats, Stat, StatLabel, StatValue and Actions. A node without a type shows data.label. Keep nodeTypes stable between renders.
- Put FlowHandle type="source" or "target" directly inside the node's outer view. It follows the node's sourcePosition and targetPosition unless position is set, and an id lets an edge name it with sourceHandle or targetHandle.
- Edge types: bezier or default curves, smoothstep (the default) turns rounded corners, step turns square ones, straight is a line, and badge adds a halo and a pill label from data.label and data.tone. markerEnd: null removes the arrowhead. Edge colors come from the theme's tone roles.
- One finger on the background pans with momentum, two fingers pinch around their midpoint, a finger on a node drags it and it springs to the snap grid when dropped. With onConnect, dragging out of the dot on a node's source side draws a connection and dropping it on another node calls onConnect({ source, target }).
- A tap selects a node or an edge, a tap on the background clears it. onSelectionChange, onNodePress, onEdgePress and onPanePress report it. Selection is single.
- Defaults: fitView true with 18 percent padding, snap grid 24 by 24, zoom range 0.25 to 1.5, dots background, controls shown, mini map hidden. The zoom range is wider than the web's 0.72 to 1.2 because a phone screen needs to zoom out further to fit a graph and pinching is natural.
- The ref gives fitView, zoomIn, zoomOut, setViewport, getViewport and toObject. Fit and zoom move on a spring; setViewport is instant unless animate is set.
- layoutElements(nodes, edges, { direction, spacing, defaultWidth, defaultHeight }) returns a promise of nodes with new positions and handle sides, as on the web. Set the nodes, then call fitView on the next frame.
- useFlowPersistence({ flow, setNodes, setEdges, storageKey, storage }) saves and restores the same JSON as the web. storage is any object with getItem, setItem and removeItem, such as AsyncStorage. save, restore and clear resolve to false when they fail and never throw.
- Every node is one accessible element named by ariaLabel or data.label, with actions to select it and to move it one grid step in each direction. Set focusable: false on a node that holds its own buttons, so a screen reader reaches them. Translate the built-in names with labels.

## Known limits and mistakes to avoid

- FlowCanvas is not ReactFlow: it does not extend ReactFlowProps and there is no ReactFlowProvider, useReactFlow, applyNodeChanges, edgeTypes, custom edge components, multi-selection, selection box, node resizing, sub-flows, parent nodes, keyboard shortcuts or wheel zoom.
- An edge attaches to the middle of a node side. Two handles on the same side share that point, and a handle's own offset along the side is ignored.
- A connection can only be dragged from the node's source side, and it ends on a node, not on a particular handle: sourceHandle and targetHandle in onConnect are always null.
- Edges are drawn in SVG and are not exposed to screen readers, except the label of a badge edge, which is a button. Describe important connections in the node labels.
- Edge routing is geometric: smoothstep and step paths avoid the two nodes they join and nothing else, so they can cross other nodes.
- layoutElements is a simple layered placement. It does not minimize crossings, and nodes on a cycle each get a layer of their own at the end.
- Nodes are scaled with a transform, so text and shadows are rasterized and soften above 1x zoom on iOS and Android. That is why maxZoom defaults to 1.5. Edges are redrawn as vectors and stay sharp.
- Node positions must stay within 5000 points of the origin on each axis. Beyond that a node is drawn but cannot be touched.
- A dropped node is reported through onNodesChange when its snap spring comes to rest, up to a second after the finger lifts. onNodeDragStop fires at the same moment.
- animated edges run their dashes for as long as they are shown, and stand still when motion is reduced. Use them for work in progress only.
- Inside a vertical ScrollView the canvas takes every drag that starts on it, so leave room beside or below it to scroll the page. The pan starts after 6 points, under Android's 8 point touch slop, so that the canvas wins before the page moves. Gestures were exercised in a browser with real touch input (pan, pinch, node drag, connect, tap); on iOS and Android they are untested, and a canvas inside a scroll view may need the scroll view from react-native-gesture-handler. A full-screen canvas has no such conflict.
- The mini map shows nodes at their resting places and follows the viewport live; a node being dragged moves in it only when dropped.

Related package IDs: `native-card`, `native-button`, `native-icons`, `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
