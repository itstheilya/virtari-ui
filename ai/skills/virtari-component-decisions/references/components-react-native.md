# Every Virtari Native package

One row per package. Read the package skill for exact exports and props.

## actions

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-button` | `Button` | Press action with intent colors, five variants, icon slots and a loading state. |
| `virtari-native-button-group` | `ButtonGroup` | Related buttons in a row or column, separate or joined into one bar. |
| `virtari-native-copy-button` | `CopyButton` | Copies text to the clipboard and shows the result in place. |
| `virtari-native-toggle` | `Toggle` | A button that stays pressed, such as Bold or Favorite. |

## data

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-carousel` | `Carousel`, `CarouselSlide`, `CarouselPaginationLook` | Slides that follow the finger and land on a spring, with dots, buttons, looping and autoplay that can be paused. |
| `virtari-native-charts` | `LineChart`, `AreaChart`, `BarChart`, `RangeChart`, `WaterfallChart`, `CandlestickChart`, `ScatterChart`, `LiveChart` | Nineteen charts drawn with Skia: lines, bars, shares, flows, grids and live data, with the same props and look as the web pack. |
| `virtari-native-data-table` | `DataTable`, `DataTableBulkActions`, `DataTableBulkCount`, `DataTableBulkClear`, `DataTableSelectAllAcrossPages`, `TextCell`, `NumberCell`, `DateCell` | Data table with sorting, search, filters, selection, paging, endless loading, resizing, cell editing, swipe actions, cards, a compact list, and rows and columns that can be dragged. |
| `virtari-native-flow` | `FlowCanvas`, `FlowCanvasHandle`, `FlowNodeActions`, `FlowNodeBody`, `FlowNodeDescription`, `FlowNodeEyebrow`, `FlowNodeFooter`, `FlowNodeHeader` | A node canvas that pans and pinches, with nodes a finger can drag, SVG edges, handles, controls, a mini map, a layered layout helper and persistence. |
| `virtari-native-table` | `Table`, `TableBody`, `TableCaption`, `TableCell`, `TableFooter`, `TableHead`, `TableHeader`, `TableRow` | Table parts for small, hand-written tables, with measured columns, sideways scrolling, pinned columns, density, striping and selected rows. |

## display

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-avatar` | `Avatar` | Round picture of a person with initials as a fallback and stable identity colors. |
| `virtari-native-badge` | `Badge` | Short status, count, dot or removable tag with separate intent and appearance. |
| `virtari-native-card` | `Card`, `CardContent`, `CardDescription`, `CardFooter`, `CardHeader`, `CardTitle` | Surface for one group of content, with header, content and footer sections and concentric nested corners. |
| `virtari-native-chip` | `Chip`, `ChipIcon`, `ChipLabel`, `ChipRemove` | Compact label for a person, filter or selection, with icon, label and remove parts. |
| `virtari-native-code` | `CodeBlock`, `CodeBlockDiff`, `CodeEditor`, `CodeSpans`, `CodeLanguage`, `CodeToken`, `CodeTokenRole` | Inline code, read-only code blocks and a code editor built on a text input, highlighted by a small built-in tokenizer. |
| `virtari-native-flag` | `Flag` | Country and region flags at one size and shape. They use the device's own flag emoji, so more than 250 flags add almost nothing to the app. |
| `virtari-native-kbd` | `Kbd`, `KbdShortcut`, `KeyboardPlatform` | Keycaps and shortcuts, for tablets and phones with a keyboard attached. |
| `virtari-native-separator` | `Separator` | Thin line between regions, horizontal or vertical, with optional words in the middle. |
| `virtari-native-timeline` | `Timeline`, `TimelineBadge`, `TimelineCard`, `TimelineConnector`, `TimelineContent`, `TimelineDescription`, `TimelineIndicator`, `TimelineItem` | Events in order along a line, vertical or horizontal, with status marks, cards, badges and times. |
| `virtari-native-visually-hidden` | `VisuallyHidden` | Text that a screen reader speaks and nobody sees. |

## editors

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-editor` | `EditorMatch`, `EditorHistory`, `EditorCellPlace`, `EditorItem`, `EditorSource`, `EditorAlignment`, `EditorBlock`, `EditorColorKey` | A block editor made of native text inputs, with no outside dependency, that runs in Expo Go: headings, nested lists, to-dos, quotes, callouts, toggles, tables, code, images, your own blocks, marks with colors, mentions, comments, find and replace, block selection, and Markdown and HTML in and out. |
| `virtari-native-editor-formats` | `OpenedDocument` | Opens and saves documents that were not made on a phone: Lexical JSON of the web editor (react-editor) and Yoopta JSON of the block editor Virtari had on the web before to the native editor's document and back with nothing lost, plus one door that tells which format a stored document is in. Plain TypeScript that stands on native-editor-document alone: no React, no react-native and none of the editor's components come with it, so a server can run it. |
| `virtari-native-editor-toolbar` | `ToolbarAction`, `ToolbarMenu`, `ToolbarItem`, `ToolbarGroup`, `ToolbarSuggestion`, `EditorToolbar`, `ToolbarColorPanel`, `ToolbarSwatch` | The formatting bar that editors share: groups of tools above the keyboard or above the document, panels for blocks, colors and choices, a list of suggestions, and a link row. |

## feedback

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-alert` | `Alert`, `AlertActions`, `AlertClose`, `AlertContent`, `AlertDescription`, `AlertIcon`, `AlertTitle` | Message in the page about something that happened, in four severities. |
| `virtari-native-empty-state` | `EmptyState`, `EmptyStateActions`, `EmptyStateDescription`, `EmptyStateIcon`, `EmptyStateTitle` | What to show when there is nothing: a picture, a reason and a next step. |
| `virtari-native-error-page` | `ErrorPage`, `ErrorPageActions`, `ErrorPageDescription`, `ErrorPageDetails`, `ErrorPageMedia`, `ErrorPageTitle`, `ErrorPageFill`, `ErrorPageArt` | A full-height, centered screen for a crash, a missing page, no access, no connection or maintenance, and the error boundary that shows it. |
| `virtari-native-progress` | `Progress` | How much is done, as a bar or a ring, or that work goes on when the amount is unknown. |
| `virtari-native-skeleton` | `Skeleton`, `SkeletonSwap` | Placeholder shapes while content loads, and a crossfade to the real content. |
| `virtari-native-spinner` | `Spinner` | Activity of unknown length in six shapes, five sizes and three speeds. |

## forms

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-checkbox` | `Checkbox`, `CheckboxCard`, `CheckboxField`, `CheckboxGroup`, `PillCheckbox`, `PillCheckboxItem`, `CheckedState`, `ChoiceCard` | Independent choices as bare boxes, labeled rows, cards and pills. |
| `virtari-native-color-picker` | `ColorPicker`, `ColorFill`, `ColorPickerLabels`, `ColorPickerSwatch`, `ColorStop` | Color and gradient editor with a draggable area, sliders, value fields and swatches. |
| `virtari-native-color-ring` | `ColorRing` | Picks a hue by turning a liquid bead around a ring, with the same motion as on the web. |
| `virtari-native-date-picker` | `Calendar`, `RangeCalendar`, `CalendarView`, `CalendarHandle`, `CalendarLabels`, `DateField`, `TimeField`, `TimePickerEditor` | Calendar, range calendar, typed date and time fields, and date pickers that open in a bottom sheet, in any calendar system of @internationalized/date. |
| `virtari-native-fieldset` | `Fieldset`, `FieldsetLegend`, `FieldsetDescription`, `Field`, `FieldMessage`, `FieldGrid`, `FieldLabelPlacement`, `FormScopePlaceProvider` | Field wires a label, helper text, error and counter to the control inside it; Fieldset groups fields under a legend. |
| `virtari-native-file-upload` | `FileUploadErrors`, `FileUploadInput`, `FileUploadItem`, `FileUploadList`, `FileUploadPreview`, `FileUploadRoot`, `FileUploadTrigger`, `FileAccept` | File picking with limits, validation messages and a list with thumbnails, progress, retry and remove. |
| `virtari-native-form` | `Form`, `FormScrollView`, `FormField`, `FormFieldControl`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription` | Form scope with next-field and submit behaviour, a keyboard-safe scroller, plus FormField, FormItem, FormLabel, FormControl, FormDescription and FormMessage. |
| `virtari-native-input` | `Input`, `TextControl`, `InputWrapper`, `InputIcon`, `InputGroup`, `InputAddon`, `InputShell`, `InputAction` | Single-line text field with icons, addons, a clear button, password reveal and a password strength meter. |
| `virtari-native-label` | `Label`, `LabelScope` | Text that names a control, with a required marker and press-to-focus. |
| `virtari-native-language-picker` | `LanguagePicker`, `LocaleTag`, `LanguageLabel`, `LanguagePickerOption`, `UiLocale` | Language choice in a sheet with search, from a catalog of about 240 languages and regional variants, with names in English, Persian, Arabic and the language itself. |
| `virtari-native-number-input` | `NumberInput`, `NumberInputStepper` | Number field with plus and minus buttons that repeat while held, optional sideways drag, limits and local digits. |
| `virtari-native-otp-input` | `OtpInput` | One-time code entry: one real text field under a row of cells, with SMS autofill, paste, and refused and accepted states. |
| `virtari-native-phone-input` | `PhoneInput`, `PhoneInputCountrySelect`, `PhoneLocale`, `PhoneInputLabels` | Phone number field with a searchable country sheet, formatting while typing and an E.164 result. |
| `virtari-native-radio-group` | `PillRadio`, `PillRadioItem`, `RadioCard`, `RadioField`, `RadioGroup`, `RadioGroupItem`, `SegmentedRadio`, `SegmentedRadioItem` | One choice out of a few, as radios, cards, pills or a segmented bar with a draggable tile. |
| `virtari-native-segmented-control` | `SegmentedControl`, `SegmentedControlItem` | One choice out of two to five, all visible, on a track whose tile can be dragged. |
| `virtari-native-select` | `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, `SelectSeparator`, `SelectEmpty` | Select for one value, Combobox for search and several values, and SelectField for a label, help and error. Short lists open as a menu, long ones as a sheet with search. |
| `virtari-native-slider` | `Slider` | Picks a number or a range by dragging, with marks, a value bubble and a vertical layout. |
| `virtari-native-switch` | `Switch` | An on or off setting that takes effect at once, tapped or dragged. |
| `virtari-native-tag-input` | `TagInput`, `TagInputLabels`, `TagRejection` | Text field that turns words into removable tags, with paste, validation and spoken feedback. |
| `virtari-native-textarea` | `Textarea`, `TextareaField` | Multi-line text field that grows with its text between minRows and maxRows. |
| `virtari-native-theme-switch` | `ThemeSwitch`, `ThemeSwitchLook`, `ThemeSwitchWords` | Nine animated switches between the light and the dark theme, with the same drawings as on the web. |

## foundation

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-charts-core` | `ChartRow`, `SankeyNodeInput`, `SankeyLinkInput`, `Corners`, `WaterfallStep`, `HeatCell`, `CalendarDay` | Chart types, number formats, springs, mark sizes and path geometry, the same as on the web. |
| `virtari-native-core` | `Direction`, `Environment`, `ThemeScope`, `ContentStyle`, `BaseText`, `FieldState`, `Surface`, `ControlGlass` | Provider, theme hooks, Surface, text plumbing, field context and the portal every overlay uses. |
| `virtari-native-editor-document` | `EditorToggleMark`, `EditorColorKey`, `EditorMark`, `EditorSource`, `EditorAlignment`, `EditorText`, `EditorTableCell`, `EditorItem` | The document every Virtari editor can open, as plain TypeScript with no React and no react-native: its types, the functions that change it, and HTML and Markdown in and out. For a converter, a server or a reader that must not load the editor. |
| `virtari-native-fonts` | `VirtariFonts`, `FontFiles` | The Virtari typefaces for React Native: Geist, Geist Mono, Vazirmatn for Persian and Readex Pro for Arabic, chosen by language and loaded with expo-font. |
| `virtari-native-primitives` | `Slot`, `Pressable`, `PressScale`, `PressState`, `PressMotion`, `PressContent`, `Presence`, `Overlay` | Behaviour without a look of its own: Pressable, Overlay, presence, anchoring, Collapse and FieldFrame. |
| `virtari-native-shaders-core` | `Lab`, `ShaderParam`, `Sim`, `ShaderSim`, `ShaderDefinition`, `ShaderPalette`, `ShaderStrength`, `ShaderPaletteName` | Shader sources, palettes, grain and cost limits, the same as on the web. |
| `virtari-native-sheet` | `Sheet`, `SheetScroll`, `SheetPresentation` | The panel for a choice: a bottom sheet on a phone, a popover at its trigger on a tablet and a centred panel in a low window. |
| `virtari-native-surface-bordered` | no component | The bordered surface mode for Virtari Native: surfaces separate by a line. |
| `virtari-native-surface-crystal-glass` | `CrystalMaterial` | The crystal glass surface mode for Virtari Native: liquid glass that is light enough to scroll. Moving selections, bars and overlays are live glass, and controls, fields and cards hold still while the page moves. |
| `virtari-native-surface-elevated` | no component | The elevated surface mode for Virtari Native: surfaces separate by a shadow. |
| `virtari-native-surface-glass` | `BlurMaterial` | The glass surface mode for Virtari Native: surfaces separate by a blurred backdrop, drawn with expo-blur. |
| `virtari-native-surface-liquid-glass` | `LiquidMaterial`, `LiquidLens`, `AndroidGlassView` | The liquid glass surface mode for Virtari Native: clear glass with a lit rim on cards, bars, overlays and controls. The system's Liquid Glass on iOS 26, a thin blur before it, a lens on Android and a toned backdrop on the web. |
| `virtari-native-tokens` | `ColorScheme`, `SurfaceStyle`, `Density`, `Intent`, `ColorName`, `ThemeColors`, `Palettes`, `RadiusName` | The Virtari theme for React Native: color roles, spacing, sizes, radii, type, shadows, layers and spring laws, resolved from the web tokens. |
| `virtari-native-travel` | `Travel`, `TravelBox`, `TravelGround`, `GlassDrop`, `TravelDrop`, `DropGrowth` | The selection that travels: a spring-driven indicator a finger can drag between items, and the drop of clear glass it becomes. |
| `virtari-native-utils` | no component | Springs, fades and the small hooks every Virtari Native component is built with. |

## foundations

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-color-engine` | `Rgb`, `Oklch`, `ThemeName`, `ContrastLevel`, `ColorScaleRole`, `ColorStep`, `ColorScale`, `NeutralPalettePreset` | OKLCH color scales, contrast checks and accent suggestions in plain JavaScript, and createBrand, which turns a brand color into theme overrides. |
| `virtari-native-theme-transition` | `ThemeTransition`, `StartThemeTransition` | Changes the theme of the whole app behind a wave, dripping paint, a ripple, a circle or blinds, or through water that bends the screen, drawn with Skia. |

## layout

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-header` | `Header`, `HeaderSlot`, `HeaderScroll`, `HeaderRow`, `HeaderTop`, `HeaderMain`, `HeaderBottom`, `HeaderSection` | App bar with rows for actions, titles and filters, a large title that collapses on scroll, and rows that hide or stay. |
| `virtari-native-layout` | `Section`, `Main`, `Row`, `Col`, `Container`, `Stack`, `Cluster`, `Grid` | Page and flow primitives: Section, Main, Row, Col, Container, Stack, Cluster, Grid, Sidebar and Center. |
| `virtari-native-scroll-area` | `ScrollArea`, `ScrollAreaLabels`, `ScrollAreaArrow` | A scrolling region with edge fades, arrow buttons, an end-reached callback, or a marquee that can be dragged and paused. |
| `virtari-native-sidebar` | `Sidebar`, `SidebarProvider`, `SidebarPresentation`, `SidebarBody`, `SidebarFooter`, `SidebarHeader`, `SidebarSeparator`, `SidebarTrigger` | Side navigation that is a drawer following the finger on phones, an icon rail on medium windows and a full column on wide ones. |

## media

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-icons` | `Icon`, `IconProvider`, `IconComponent`, `IconDefaults` | Icon wrapper that takes any Tabler icon and follows the control it sits in. |
| `virtari-native-shaders` | `Shader`, `ShaderLayer`, `ShaderTouch`, `ShaderTouchEvent`, `ShaderTouchFeed`, `ShaderTouchHandlers`, `CanvasPlan`, `ShaderColors` | Themed backgrounds and textures drawn on the graphics chip with Skia, with the same shaders, palettes and props as the web pack. |
| `virtari-native-wave` | `Wave`, `PlayWave`, `WaveFrom` | Sends one wave of color across the app or a box, for a change of theme, a box whose content changes or a confirmation, drawn with Skia. The new content comes in behind the wave, and the wave bends what it passes. |

## navigation

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-bottom-nav` | `BottomNav`, `BottomNavItem`, `BottomNavBadge`, `BottomNavFab` | The bar of three to five destinations at the bottom of a phone screen, which becomes a side rail on tablets and a low bar on a phone held sideways, with a mark that slides and can be dragged, badges, an action button and glass. |
| `virtari-native-breadcrumb` | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`, `BreadcrumbHome` | Trail of links to the levels above the current screen, with a menu for the folded middle. |
| `virtari-native-nav` | `Nav`, `NavList`, `NavGroup`, `NavSeparator`, `NavItem`, `NavLink`, `NavTrigger`, `NavIcon` | Navigation landmark with links, groups, badges and submenus that unfold in place, open as a popover, or shrink to an icon rail. |
| `virtari-native-pagination` | `PaginationDefault`, `PaginationInfo`, `PaginationNext`, `PaginationPages`, `PaginationPrev`, `PaginationRoot`, `PageRangeItem`, `PaginationLabels` | Page controls for a list or table: previous and next, page numbers with a highlight that can be dragged, a range, and rows per page. |
| `virtari-native-stepper` | `Stepper`, `StepperStep`, `StepperIndicator`, `StepperLine` | Progress through a few numbered steps, across or down, with a status every step says aloud. |
| `virtari-native-tabs` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `SelectionRoot`, `TabsPanels` | Tabs with nine looks, an indicator that travels on a spring and can be dragged, a list that scrolls, and panels that swipe. |
| `virtari-native-tree-view` | `TreeView`, `TreeViewGroup`, `TreeViewItem`, `TreeViewLabels` | Nested rows that unfold in place, with optional single or multiple selection. |

## overlays

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-accordion` | `Accordion`, `AccordionContent`, `AccordionItem`, `AccordionTrigger` | A group of rows that open in place, one at a time or several, and FAQAccordion for a list of questions. |
| `virtari-native-alert-dialog` | `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogBody`, `AlertDialogFooter`, `AlertDialogTitle`, `AlertDialogDescription` | Confirmation that has to be answered, with action and cancel buttons in the right colors. |
| `virtari-native-collapsible` | `Collapsible`, `CollapsibleContent`, `CollapsibleTrigger` | One region that opens and closes in place, with a trigger that announces its state. |
| `virtari-native-command` | `CommandEmpty`, `CommandGroup`, `CommandInput`, `CommandItem`, `CommandList`, `CommandLoading`, `CommandRoot`, `CommandSeparator` | Command palette with fuzzy search, groups and keywords, in a bottom sheet or on the page. |
| `virtari-native-dialog` | `Dialog`, `DialogTrigger`, `DialogClose`, `DialogContent`, `DialogHeader`, `DialogBody`, `DialogFooter`, `DialogTitle` | Modal dialog that stays above the keyboard, with fixed header and footer, a scrolling body and a built-in close button. |
| `virtari-native-drawer` | `Drawer`, `DrawerTrigger`, `DrawerClose`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerBody` | Panel from any edge that follows the finger, with snap points, a scrolling body that hands over to the drag, and keyboard avoidance. |
| `virtari-native-dropdown-menu` | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator` | Menu of actions that grows out of its trigger, with submenus, checkbox and radio items, and slide-to-choose. |
| `virtari-native-popover` | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose`, `PopoverAnchor` | Small interactive panel that grows out of its trigger and stays on screen. |
| `virtari-native-toast` | `Toaster`, `ToastPromiseMessages`, `UseToastReturn`, `ToastActions`, `ToastData` | Short messages above the app that can be swiped away, stacked, updated by a promise and answered with an action. |
| `virtari-native-tooltip` | `Tooltip`, `TooltipProvider`, `TooltipTrigger`, `TooltipContent` | Short extra words about a control: hold it, hover it or focus it. |

## typography

| Skill | Main exports | Use for |
| --- | --- | --- |
| `virtari-native-text` | `Text`, `Heading`, `HeadingLevel`, `HeadingTracking`, `TextStep` | Text and Heading with the Virtari type scale, tones and direction-aware alignment. |
