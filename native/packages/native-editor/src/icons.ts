import IconAlignCenter from "@tabler/icons-react-native/IconAlignCenter";
import IconAlignJustified from "@tabler/icons-react-native/IconAlignJustified";
import IconAlignLeft from "@tabler/icons-react-native/IconAlignLeft";
import IconAlignRight from "@tabler/icons-react-native/IconAlignRight";
import IconBlockquote from "@tabler/icons-react-native/IconBlockquote";
import IconBold from "@tabler/icons-react-native/IconBold";
import IconCaretRight from "@tabler/icons-react-native/IconCaretRight";
import IconCarouselHorizontal from "@tabler/icons-react-native/IconCarouselHorizontal";
import IconCode from "@tabler/icons-react-native/IconCode";
import IconFile from "@tabler/icons-react-native/IconFile";
import IconH1 from "@tabler/icons-react-native/IconH1";
import IconH2 from "@tabler/icons-react-native/IconH2";
import IconH3 from "@tabler/icons-react-native/IconH3";
import IconH4 from "@tabler/icons-react-native/IconH4";
import IconH5 from "@tabler/icons-react-native/IconH5";
import IconH6 from "@tabler/icons-react-native/IconH6";
import IconInfoCircle from "@tabler/icons-react-native/IconInfoCircle";
import IconItalic from "@tabler/icons-react-native/IconItalic";
import IconList from "@tabler/icons-react-native/IconList";
import IconListCheck from "@tabler/icons-react-native/IconListCheck";
import IconListDetails from "@tabler/icons-react-native/IconListDetails";
import IconListNumbers from "@tabler/icons-react-native/IconListNumbers";
import IconListTree from "@tabler/icons-react-native/IconListTree";
import IconMathFunction from "@tabler/icons-react-native/IconMathFunction";
import IconMovie from "@tabler/icons-react-native/IconMovie";
import IconPhoto from "@tabler/icons-react-native/IconPhoto";
import IconPilcrow from "@tabler/icons-react-native/IconPilcrow";
import IconPuzzle from "@tabler/icons-react-native/IconPuzzle";
import IconSeparatorHorizontal from "@tabler/icons-react-native/IconSeparatorHorizontal";
import IconSourceCode from "@tabler/icons-react-native/IconSourceCode";
import IconStrikethrough from "@tabler/icons-react-native/IconStrikethrough";
import IconSubscript from "@tabler/icons-react-native/IconSubscript";
import IconSuperscript from "@tabler/icons-react-native/IconSuperscript";
import IconTable from "@tabler/icons-react-native/IconTable";
import IconTabs from "@tabler/icons-react-native/IconTabs";
import IconUnderline from "@tabler/icons-react-native/IconUnderline";
import type { IconComponent } from "@virtari-packages/native-icons";
import type { EditorAlignment, EditorBlockType, EditorToggleMark } from "@virtari-packages/native-editor-document";

export const BLOCK_ICONS: Record<EditorBlockType, IconComponent> = {
  paragraph: IconPilcrow, h1: IconH1, h2: IconH2, h3: IconH3, h4: IconH4, h5: IconH5, h6: IconH6, bullet: IconList, number: IconListNumbers, check: IconListCheck,
  quote: IconBlockquote, callout: IconInfoCircle, toggle: IconCaretRight, code: IconSourceCode, divider: IconSeparatorHorizontal, image: IconPhoto, table: IconTable,
  embed: IconPuzzle, video: IconMovie, file: IconFile, math: IconMathFunction, toc: IconListTree, tabs: IconTabs, steps: IconListDetails, carousel: IconCarouselHorizontal,
};
export const MARK_ICONS: Record<EditorToggleMark, IconComponent> = { bold: IconBold, italic: IconItalic, underline: IconUnderline, strike: IconStrikethrough, code: IconCode, sub: IconSubscript, sup: IconSuperscript };
/** `start` and `end` are drawn as the side they are on in the reading direction. */
export const alignIcon = (align: EditorAlignment, rtl: boolean): IconComponent =>
  align === "center" ? IconAlignCenter : align === "justify" ? IconAlignJustified : (align === "end" || align === "right") !== (rtl && align !== "right" && align !== "left") ? IconAlignRight : IconAlignLeft;
