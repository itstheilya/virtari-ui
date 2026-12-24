import { CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandLoading, CommandRoot, CommandSeparator } from "./Command";

export { CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandLoading, CommandRoot, CommandSeparator };
export type { CommandEmptyProps, CommandFilter, CommandGroupProps, CommandInputProps, CommandItemProps, CommandListProps, CommandLoadingProps, CommandRootProps } from "./Command";
export { CommandDialog, type CommandDialogProps } from "./CommandDialog";
export { commandScore } from "./score";

export const Command = {
  Root: CommandRoot, Input: CommandInput, List: CommandList, Group: CommandGroup, Item: CommandItem, Empty: CommandEmpty, Loading: CommandLoading, Separator: CommandSeparator,
} as const;
