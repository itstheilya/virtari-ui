# Every Virtari React and web package

One row per package. Read the package skill for exact exports and props.

## actions

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-button` | `Button` | Intent/appearance-separated action button with shared size roles, aligned slots, loading state and polymorphic composition. |
| `virtari-react-button-group` | `ButtonGroup` | Shared-context row or column of buttons with optional attached corners and equal-width layout. |
| `virtari-react-copy-button` | `CopyButton` | Clipboard action with native button semantics, built-in icons and a temporary copied label. |

## data

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-carousel` | `Carousel`, `CarouselSlide`, `CarouselPaginationLook` | Swiper-backed carousel with Virtari navigation, pagination, effects and horizontal or vertical tracks. |
| `virtari-react-data-table` | `DataTable`, `DataTableBody`, `DataTableCell`, `DataTableColumnGuide`, `DataTableColumnVisibility`, `DataTableEmpty`, `DataTableFooter`, `DataTableFooterCell` | Composable TanStack table with controlled state, server requests, virtualization, editing, filters, alternate views and optional drag-and-drop. |
| `virtari-react-flow` | `FlowCanvas`, `FlowNodeActions`, `FlowNodeBody`, `FlowNodeDescription`, `FlowNodeEyebrow`, `FlowNodeFooter`, `FlowNodeHeader`, `FlowNodeMeta` | React Flow canvas wrapper, node shells, badge edges, simple layered layout and browser persistence helpers. |
| `virtari-react-table` | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption` | Native semantic table primitives with independent frame, row treatment, density, sorting indicators and sticky columns. |

## display

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-avatar` | `Avatar` | Show an image or required text fallback with stable optional identity colors and five sizes. |
| `virtari-react-badge` | `Badge` | Show compact status labels, counts, presence dots and removable tags with independent intent and appearance. |
| `virtari-react-card` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Compose themed surfaces with separate header, content and footer spacing and geometry-aware nested card radii. |
| `virtari-react-charts` | `LineChart`, `AreaChart`, `BarChart`, `RangeChart`, `WaterfallChart`, `CandlestickChart`, `ScatterChart`, `LiveChart` | Draw 19 animated, accessible chart types on Recharts with one shared legend, tooltip, headline card, table view and color order. |
| `virtari-react-chip` | `Chip`, `ChipIcon`, `ChipLabel`, `ChipRemove` | Compose compact labels, identity chips and removable selections using explicit icon, label and remove slots. |
| `virtari-react-code` | `CodeBlock`, `CodeBlockDiff`, `CodeBlockRenderer`, `CodeEditor`, `CodeLanguage` | Render inline code, read-only code blocks and controlled CodeMirror editors with Virtari styling. |
| `virtari-react-flag` | `Flag`, `FlagAd`, `FlagAe`, `FlagAf`, `FlagAg`, `FlagAi`, `FlagAl`, `FlagAm` | Render supported country and region SVG flags through static named imports or lazy code-based selection. |
| `virtari-react-icons` | `TablerIcon`, `Icon`, `IconProvider`, `IconDefaults` | Use the exported Tabler icon set through a Virtari wrapper with token sizes, semantic colors and accessible labeling. |
| `virtari-react-kbd` | `Kbd`, `KbdShortcut` | Display semantic keycaps and platform-aware keyboard shortcut labels without binding keyboard events. |
| `virtari-react-separator` | `Separator` | Separate adjacent regions with decorative or semantic horizontal and vertical rules and optional horizontal labels. |
| `virtari-react-shaders` | `Shader`, `ShaderLayer`, `ShaderPaletteInput` | Draw themed backgrounds and textures on the graphics chip for chosen places: a hero, a card header, an empty state, one marked card, and shaders that answer touch, drag, scroll or a control. One Shader component, 37 shaders, nine palettes, one shared WebGL context. |
| `virtari-react-text` | `Text`, `Heading`, `HeadingLevel`, `HeadingTracking` | Apply shared typography while keeping text element semantics and heading levels separate from visual size. |
| `virtari-react-timeline` | `Timeline`, `TimelineItem`, `TimelineIndicator`, `TimelineConnector`, `TimelineOppositeContent`, `TimelineContent`, `TimelineCard`, `TimelineTitle` | Compose ordered event histories with indicators, connectors, status tones, timestamps and optional content cards. |
| `virtari-react-visually-hidden` | `VisuallyHidden` | Keep short accessible text in the accessibility tree while visually hiding it with the shared core utility. |
| `virtari-react-wave` | `WaveFrom` | Send one wave of color across the page or a box, for a change of theme, a box whose content changes, or a confirmation. The new content comes in behind the wave, and the wave bends what it passes. |

## editors

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-editor` | `EditorComposer`, `EditorSurface`, `EditorMediaNode`, `SerializedEditorMediaNode`, `EditorBlockToolsPlacement`, `EditorChangePayload`, `EditorCharset`, `EditorColorSwatch` | Lexical rich-text editor with a composable core, optional productivity chrome, source modes and field integration. |
| `virtari-react-yoopta-editor` | `YooptaEditor`, `YooptaPath`, `YooptaPathIndex`, `YooptaBlockData`, `YooptaBlock`, `YooptaPlugin`, `YooEditor`, `Blocks` | Yoopta block editor with Virtari chrome and plugins, distinct document state and extension exports. |

## feedback

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-alert` | `Alert`, `AlertIcon`, `AlertContent`, `AlertTitle`, `AlertDescription`, `AlertClose` | Compose inline information, success, warning and error messages with icon, title, description and optional dismissal. |
| `virtari-react-empty-state` | `EmptyState`, `EmptyStateIcon`, `EmptyStateTitle`, `EmptyStateDescription`, `EmptyStateActions` | Compose empty or no-results views with a decorative illustration, clear title, description and recovery actions. |
| `virtari-react-error-page` | `ErrorPage`, `ErrorPageActions`, `ErrorPageDescription`, `ErrorPageDetails`, `ErrorPageMedia`, `ErrorPageTitle`, `ErrorPageFill`, `ErrorPageArt` | Show a full-height, centered page for a crash, a missing page, no access, no connection or maintenance, and catch render errors with the error boundary that shows it. |
| `virtari-react-progress` | `Progress` | Show determinate or indeterminate progress with tokenized tracks, optional percentages and restrained animation. |
| `virtari-react-skeleton` | `Skeleton`, `SkeletonSwap` | Reserve loading geometry using rectangular or circular placeholders sized to the forthcoming content. |
| `virtari-react-spinner` | `Spinner` | Display accessible indeterminate activity with six visual variants, token sizes and localized status text. |

## forms

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-checkbox` | `Checkbox`, `CheckboxField`, `CheckboxGroup`, `CheckboxCard`, `PillCheckbox`, `PillCheckboxItem` | Independent selection controls, labeled fields, cards, groups and pill choices. |
| `virtari-react-color-picker` | `ColorPicker`, `ColorPickerView`, `ColorStop` | Solid/gradient color editing with serialization utilities and configurable picker chrome. |
| `virtari-react-color-ring` | `ColorRing` | Picks a hue by turning a liquid bead around a ring, by touch, mouse or keyboard. |
| `virtari-react-date-picker` | `Calendar`, `RangeCalendar`, `DateField`, `FieldSegment`, `TimeField`, `DatePicker`, `DateRangePicker`, `DatePickerPresets` | Internationalized date/time fields, calendars and adaptive single/range picker overlays. |
| `virtari-react-fieldset` | `Fieldset`, `FieldsetLegend`, `FieldsetDescription`, `Field` | Native field grouping and reusable label/control/help/error/counter layout. |
| `virtari-react-file-upload` | `FileUploadRoot`, `FileUploadDropzone`, `FileUploadTrigger`, `FileUploadList`, `FileUploadItem`, `FileUploadPreview`, `FileUploadInput`, `DropzoneRenderState` | File selection/dropzone composition, previews and application-driven upload progress. |
| `virtari-react-form` | `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`, `UseFormFieldReturn` | React Hook Form context and accessible field composition adapters. |
| `virtari-react-input` | `Input`, `InputWrapper`, `InputIcon`, `InputGroup`, `InputAddon`, `InputField`, `PasswordInput`, `PasswordStrengthMeter` | Native text controls, field composition, password reveal and password-strength feedback. |
| `virtari-react-label` | `Label` | Styled label primitive for direct control association. |
| `virtari-react-language-picker` | `LanguagePicker`, `LanguagePickerOption`, `LocaleTag`, `LanguageLabel` | Locale selection from the language catalog with popover or confirmable drawer presentation. |
| `virtari-react-number-input` | `NumberInput`, `NumberInputField` | Numeric draft editing with explicit stepping, range limits and field composition. |
| `virtari-react-otp-input` | `OtpInput` | Segmented one-time-code entry with paste, autofill hints and digit normalization. |
| `virtari-react-phone-input` | `PhoneInput`, `PhoneInputCountrySelect` | Country-aware telephone entry, normalized digits and canonical E.164 submission. |
| `virtari-react-radio-group` | `RadioGroup`, `RadioGroupItem`, `RadioField`, `RadioCard`, `SegmentedRadio`, `SegmentedRadioItem`, `PillRadio`, `PillRadioItem` | Exclusive choices presented as radios, fields, cards, segmented controls or pills. |
| `virtari-react-select` | `Select`, `SelectGroup`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectLabel`, `SelectSeparator`, `SelectEmpty` | Single-choice Select and searchable, multiple, asynchronous or virtualized Combobox compositions. |
| `virtari-react-slider` | `Slider` | Primitive-backed numeric slider with automatic thumb rendering and direction support. |
| `virtari-react-switch` | `Switch` | Binary switch with primitive form semantics and optional drag interaction. |
| `virtari-react-tag-input` | `TagInput`, `TagRejection` | Controlled tag-list entry with chips, delimiters and repeated form values. |
| `virtari-react-textarea` | `Textarea`, `TextareaField` | Native multiline text input and a labeled field wrapper with linked metadata. |
| `virtari-react-theme-switch` | `ThemeSwitch`, `ThemeSwitchLook`, `ThemeSwitchWords`, `ThemeTransitionPlayer`, `ThemePreference`, `VirtariTheme` | Eight animated light and dark switches, and page transitions that bring the new theme in behind a wave. |
| `virtari-react-toggle` | `Toggle` | A persistent pressed-state action button. |

## foundation

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-surface-bordered` | no component | The bordered surface mode as its own install, for data-heavy screens such as tables, settings and admin tools. Surfaces separate by a line. |
| `virtari-surface-crystal-glass` | no component | The Crystal glass surface mode as its own install: liquid glass that is light enough for a long page on a phone. What moves under the finger is live, the rest is drawn once. |
| `virtari-surface-elevated` | no component | The elevated surface mode as its own install, for card-based and marketing layouts. Surfaces separate by a shadow. |
| `virtari-surface-glass` | no component | The glass surface mode as its own install, for interfaces over media or a colorful backdrop. Surfaces separate by a blurred backdrop. |
| `virtari-surface-liquid-glass` | `GlassPart`, `GlassMaterial`, `GlassOptics`, `GlassLook`, `GlassSurface`, `GlassPlan`, `GlassPlanHost` | The liquid glass surface mode as its own install, for interfaces that should look like one lit sheet of glass. Surfaces separate by liquid glass, on surfaces and controls. |

## foundations

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-color-engine` | `Rgb`, `Oklch`, `ThemeName`, `ContrastLevel`, `ColorScaleRole`, `ColorStep`, `ColorScale`, `NeutralPalettePreset` | Framework-agnostic OKLCH scale generation, brand-aware neutral recommendations, accent harmony suggestions, WCAG contrast selection and portable Virtari theme export. |
| `virtari-core` | no component | Global CSS reset, cascade ordering, base typography, focus, native scrolling and visually hidden helpers. |
| `virtari-tokens` | no component | CSS design tokens with theme, surface, radius, spacing, layout, typography and motion roles. |

## layout

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-primitives` | `Accordion`, `AccordionContent`, `AccordionHeader`, `AccordionItem`, `AccordionTrigger`, `Content`, `Header`, `Item` | Headless React behavior primitives underlying Virtari components, exposed through explicit package subpaths. |
| `virtari-react-header` | `Header`, `HeaderSlot`, `HeaderRow`, `HeaderTop`, `HeaderMain`, `HeaderBottom`, `HeaderHeight`, `HeaderSection` | Application header composed from coordinated top/main/bottom rows and start/center/end sections. |
| `virtari-react-layout` | `Section`, `Main`, `Row`, `Col`, `Container`, `Stack`, `Cluster`, `Grid` | Semantic page regions and composable Stack, Cluster, Grid, split Sidebar and Center arrangements. |
| `virtari-react-scroll-area` | `ScrollArea`, `ScrollBar`, `ScrollAreaArrow` | Native scrolling viewport with styled smart-hiding scrollbars, optional edge masks, arrows, drag, infinite-scroll sentinel and marquee. |
| `virtari-react-sidebar` | `Sidebar`, `SidebarHeader`, `SidebarBody`, `SidebarFooter`, `SidebarSeparator`, `SidebarTrigger` | Application sidebar shell with independent header/body/footer regions, logical placement and controlled or internal collapse state. |

## navigation

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-bottom-nav` | `BottomNav`, `BottomNavItem`, `BottomNavFab`, `BottomNavBadge` | Mobile navigation landmark with route-aware items, notification badges, optional FAB and safe-area positioning. |
| `virtari-react-breadcrumb` | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`, `BreadcrumbHome` | Breadcrumb landmark supporting compound links and current-page content, array-driven collapsing and optional structured data. |
| `virtari-react-nav` | `Nav`, `NavList`, `NavGroup`, `NavSeparator`, `NavItem`, `NavLink`, `NavTrigger`, `NavIcon` | Site-navigation disclosure system with semantic links, inline submenus, floating submenus and collapsed rail presentation. |
| `virtari-react-pagination` | `PaginationDefault`, `PaginationInfo`, `PaginationNext`, `PaginationPages`, `PaginationPrev`, `PaginationRoot`, `PageRangeItem`, `Pagination` | Controlled zero-based pagination with page buttons, page-size selection, range information and compound or default layouts. |
| `virtari-react-segmented-control` | `SegmentedControl`, `SegmentedControlItem` | Single-value segmented radio control sharing the Tabs segmented track and nested-radius styling. |
| `virtari-react-stepper` | `Stepper`, `StepperStep`, `StepperIndicator`, `StepperLine` | Ordered progress-step display with automatic step statuses, optional error overrides and coordinated indicators/connectors. |
| `virtari-react-tabs` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `TabsPanels` | Accessible tablist and panel composition with shared visual variants, direction-aware indicators and optional responsive/swipe layouts. |
| `virtari-react-tree-view` | `TreeView`, `TreeViewItem`, `TreeViewGroup` | Hierarchical item display with controlled expansion and optional single/multiple selection; current keyboard behavior is limited. |

## overlays

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-react-accordion` | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`, `AccordionHeadingLevel` | Single or multiple disclosure groups, semantic heading triggers, and a data-driven FAQ wrapper. |
| `virtari-react-alert-dialog` | `AlertDialog`, `AlertDialogTrigger`, `AlertDialogPortal`, `AlertDialogOverlay`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogBody`, `AlertDialogFooter` | Explicit confirmation dialog with alertdialog semantics, cancel-first focus and shared Dialog appearance. |
| `virtari-react-collapsible` | `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` | Minimal single disclosure with primitive open state, trigger semantics and animated content. |
| `virtari-react-command` | `CommandRoot`, `CommandInput`, `CommandList`, `CommandGroup`, `CommandItem`, `CommandEmpty`, `CommandLoading`, `CommandSeparator` | cmdk-based searchable command collection with optional controlled dialog and platform-aware shortcut hints. |
| `virtari-react-dialog` | `Dialog`, `DialogTrigger`, `DialogClose`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogBody` | Accessible modal or nonmodal dialog with internally portaled content, shared sections and explicit dismissal controls. |
| `virtari-react-drawer` | `Drawer`, `DrawerTrigger`, `DrawerClose`, `DrawerOverlay`, `DrawerContent`, `DrawerHandle`, `DrawerHeader`, `DrawerTitle` | Edge drawer with named snap states, minimized stages, floating offsets and guarded pointer/touch dragging. |
| `virtari-react-dropdown-menu` | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator`, `DropdownMenuLabel`, `DropdownMenuGroup`, `DropdownMenuSub` | Portaled action menu with primitive keyboard navigation, item selection and direction-aware placement. |
| `virtari-react-popover` | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose`, `PopoverAnchor` | Anchored interactive surface with primitive focus/dismissal behavior and bounded content width. |
| `virtari-react-toast` | `Toaster`, `ToastProvider`, `ToastViewport`, `ToastRoot`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose` | Shared-store notifications with one Toaster renderer, action helpers, promise states and low-level toast primitives. |
| `virtari-react-tooltip` | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipArrow` | Provider-scoped supplemental labels with portaled placement, color variants and an optional arrow. |

## tooling

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-charts-core` | `ChartRow`, `SankeyNodeInput`, `SankeyLinkInput`, `Corners`, `WaterfallStep`, `HeatCell`, `CalendarDay` | Chart types, number formats, springs, mark sizes and path geometry shared by the web and React Native charts, without DOM or React. |
| `virtari-cli` | no component | Source-first CLI that installs editable Virtari source for React and React Native with transitive dependencies, protection of edited files, line diffs, the design-rule check and health checks. |
| `virtari-shaders-core` | `Lab`, `ShaderParam`, `ShaderDefinition`, `ShaderPalette`, `ShaderStrength`, `ShaderPaletteName`, `ShaderInputState`, `BurstFront` | Shader sources, palettes, strengths and cost limits shared by the web and React Native shader packs, without DOM or React. |

## utilities

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-utilities` | no component | Finite generated vds-u-* CSS classes for layout, spacing, sizing, positioning, overflow and z-index. |
| `virtari-utils` | `KeyboardPlatform`, `Direction`, `ParsedCombo`, `LiquidMotion`, `LiquidSwap`, `Travel`, `TravelBox`, `TravelFrame` | JavaScript and React helpers for class joining, refs, native reset, direction and platform-aware shortcuts. |
