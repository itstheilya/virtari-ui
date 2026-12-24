# @virtari-packages/native-command API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `CommandEmpty` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandGroup` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandInput` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandItem` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandList` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandLoading` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandRoot` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandSeparator` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandEmptyProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandFilter` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandGroupProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandInputProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandItemProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandListProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandLoadingProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandRootProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandDialog` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `CommandDialogProps` (type) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `commandScore` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.
- `Command` (export) from `@virtari-packages/native-command`; source: `native/packages/native-command/src/index.ts`.

## Source type declarations

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export type CommandFilter = (value: string, search: string, keywords?: readonly string[]) => number;
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandProviderProps {
  /** Replaces the built-in fuzzy score. */
  filter?: CommandFilter;
  /** Set to false when the app or a server already searched. Items then stay as given. */
  shouldFilter?: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandProvider({ filter = commandScore, shouldFilter = true, children }: CommandProviderProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandRootProps extends CommandProviderProps {
  /** Names the palette for screen readers. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandRoot({ label, style, children, ...props }: CommandRootProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandInputProps extends Omit<SearchFieldProps, "value" | "onValueChange"> {
  value?: string;
  onValueChange?: (value: string) => void;
}
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandInput({ value: given, onValueChange, autoFocus, placeholder = "Type a command…", onSubmitEditing, style, ...props }: CommandInputProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandListProps { children?: ReactNode; style?: StyleProp<ViewStyle> }
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandList({ children, style }: CommandListProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandItemProps {
  /** Given to `onSelect`. The item's words by default. */
  value?: string;
  /** More words that find it. */
  keywords?: readonly string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  accessibilityLabel?: string;
  children?: ReactNode;
}
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandItem(props: CommandItemProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandGroupProps { heading?: ReactNode; children?: ReactNode }
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandGroup({ heading, children }: CommandGroupProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandEmptyProps { children?: ReactNode }
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandEmpty({ children = "No results" }: CommandEmptyProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export interface CommandLoadingProps { children?: ReactNode }
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandLoading({ children = "Loading…" }: CommandLoadingProps);
```

Source: `native/packages/native-command/src/Command.tsx`

```tsx
export function CommandSeparator();
```

Source: `native/packages/native-command/src/CommandDialog.tsx`

```tsx
export interface CommandDialogProps extends CommandProviderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** The title is spoken but not drawn. Default true. */
  hideTitle?: boolean;
  cancelLabel?: string;
  closeLabel?: string;
}
```

Source: `native/packages/native-command/src/CommandDialog.tsx`

```tsx
export function CommandDialog({ open, onOpenChange, title = "Command palette", description, hideTitle = true, cancelLabel = "Cancel", closeLabel, children, ...props }: CommandDialogProps);
```

Source: `native/packages/native-command/src/score.ts`

```tsx
export function commandScore(text: string, search: string, keywords: readonly string[] = []): number;
```

## Source files

- `native/packages/native-command/src/Command.tsx`
- `native/packages/native-command/src/CommandDialog.tsx`
- `native/packages/native-command/src/index.ts`
- `native/packages/native-command/src/score.ts`
- `native/packages/native-command/package.json`
