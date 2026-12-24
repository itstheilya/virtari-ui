# Original documentation page

Source ID: `native/apps/example/src/pages/LanguagePickerPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { ThemeScope, useTheme } from "@virtari-packages/native-core";
import { LanguageLabel, LanguagePicker } from "@virtari-packages/native-language-picker";
import { SelectField, type SelectSize } from "@virtari-packages/native-select";
import { Demo } from "../Demo";

const SIZES: SelectSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];

export function LanguagePickerPage() {
  const theme = useTheme();
  const [locale, setLocale] = useState("fa");
  const stack = { gap: theme.spacing.slotGap };
  return (
    <>
      <Demo title="Every language" description="Search by name in English, Persian, Arabic or the language itself, or by tag.">
        <View style={stack}>
          <SelectField label="App language"><LanguagePicker uiLocale="en" value={locale} onChange={setLocale} preferredLocales={["en", "fa", "ar"]} /></SelectField>
          <SelectField label="Content language" error="Choose a language"><LanguagePicker uiLocale="en" /></SelectField>
        </View>
      </Demo>
      <Demo title="A few languages" description="Pass the ones your app is translated into. One line without native names.">
        <LanguagePicker uiLocale="en" accessibilityLabel="Site language" appearance="outline" showNativeName={false} locales={["en-GB", "en-US", "de-AT", "fr", "ca", "eo"]} defaultValue="en-GB" />
      </Demo>
      <Demo title="In Persian">
        <ThemeScope dir="rtl"><LanguagePicker uiLocale="fa" defaultValue="de-CH" /></ThemeScope>
      </Demo>
      <Demo title="Label">
        <View style={stack}>
          <LanguageLabel locale={locale} />
          <LanguageLabel locale="ja" showNative />
          <LanguageLabel locale="eo" />
          <LanguageLabel locale="ku" hideFlag showNative />
        </View>
      </Demo>
      <Demo title="Sizes"><View style={{ gap: theme.spacing.stackGap }}>{SIZES.map((size) => <LanguagePicker key={size} uiLocale="en" accessibilityLabel={`Language ${size}`} size={size} defaultValue="ko" />)}</View></Demo>
      <Demo title="Disabled"><LanguagePicker uiLocale="en" disabled defaultValue="sv" accessibilityLabel="Locked language" /></Demo>
    </>
  );
}

```
