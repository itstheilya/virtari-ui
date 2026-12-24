import type { ComponentRef } from "react";
import type { ScrollView, Text, TextInput, View } from "react-native";

/** What a ref to each host component holds. Use these for props and `useRef`, because `View` itself is a function type. */
export type ViewRef = ComponentRef<typeof View>;
export type TextRef = ComponentRef<typeof Text>;
export type TextInputRef = ComponentRef<typeof TextInput>;
export type ScrollViewRef = ComponentRef<typeof ScrollView>;
