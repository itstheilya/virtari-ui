import { Button } from "@virtari-packages/react-button";
import { CodeBlock, InlineCode } from "@virtari-packages/react-code";
import { IconArrowRight } from "@virtari-packages/react-icons";
import { useSite } from "../site/useSite";
import { Section } from "./Section";

const REGISTRY = "https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json";

/** The installation guide of a React Native or Expo app. */
export function NativeInstallation() {
  const { say, href } = useSite();
  return <>
    <Section
      title={say("Install in an Expo app", "نصب در اپ Expo")}
      description={say("Virtari copies React Native source into your project. The files are yours to edit.", "ویرتاری سورس React Native را داخل پروژهٔ شما کپی می‌کند. فایل‌ها مال شماست و می‌توانید تغییرشان دهید.")}
    >
      <CodeBlock renderer="static" language="shell" wrap code={`pnpm dlx virtari@latest init --registry ${REGISTRY}\npnpm dlx virtari@latest add button card input\nnpx expo install --fix`} />
      <p className="docs-prose">{say("Run init once. It saves the address of the React Native registry in ", "دستور init را یک بار اجرا کنید. آدرس رجیستری React Native را در ")}<InlineCode>virtari.json</InlineCode>{say(", so every later add takes the React Native component.", " ذخیره می‌کند و از آن به بعد add کامپوننت React Native را می‌آورد.")}</p>
      <p className="docs-prose">{say("Needs Expo SDK 58 or React Native 0.88 with the New Architecture, React 19, Reanimated 4 and Gesture Handler 3.", "به Expo SDK 58 یا React Native 0.88 با معماری جدید، React 19، Reanimated 4 و Gesture Handler 3 نیاز دارد.")}</p>
    </Section>

    <Section
      title={say("Put the provider at the root", "گذاشتن Provider در ریشهٔ اپ")}
      description={say("It carries the theme, direction and overlays. The gesture and safe area roots are inside it.", "تم، جهت و لایه‌های رویی را نگه می‌دارد. ریشهٔ ژست‌ها و safe area هم داخلش است.")}
    >
      <CodeBlock renderer="static" language="tsx" filename="src/app/_layout.tsx" code={`import { Slot } from "expo-router";
import { VirtariProvider } from "@/virtari/lib/core";

export default function RootLayout() {
  return (
    <VirtariProvider theme="system">
      <Slot />
    </VirtariProvider>
  );
}`} />
      <CodeBlock renderer="static" language="tsx" filename="src/app/index.tsx" code={`import { Button } from "@/virtari/components/button";

export default function Home() {
  return <Button onPress={() => console.log("Saved")}>Save</Button>;
}`} />
      <p className="docs-prose">{say("In a new Expo app ", "در اپ تازهٔ Expo، ")}<InlineCode>@</InlineCode>{say(" points at the src folder. Without that alias, use a relative path such as ", " به پوشهٔ src اشاره می‌کند. اگر این میان‌بر را ندارید مسیر نسبی بنویسید، مثل ")}<InlineCode>./src/virtari/components/button</InlineCode>{say(".", ".")}</p>
    </Section>

    <Section
      title={say("Pick a surface mode", "انتخاب سبک سطح")}
      description={say("Tonal is built in. Every other mode is installed by itself, so the app carries only the one it uses.", "سبک تونال از اول هست. هر سبک دیگر جدا نصب می‌شود تا اپ فقط همان را که لازم دارد داشته باشد.")}
    >
      <CodeBlock renderer="static" language="shell" code={"pnpm dlx virtari@latest add surface-liquid-glass\nnpx expo install --fix"} />
      <CodeBlock renderer="static" language="tsx" code={`import { VirtariProvider } from "@/virtari/lib/core";
import { liquidGlass } from "@/virtari/surfaces/liquid-glass";

<VirtariProvider surfaceStyle={liquidGlass}>`} />
    </Section>

    <Section
      title={say("Read the theme", "خواندن تم")}
      description={say("There are no CSS variables in React Native. The same names are on the theme object.", "در React Native متغیر CSS نیست. همان نام‌ها روی شیء تم هستند.")}
    >
      <CodeBlock renderer="static" language="tsx" code={`import { View } from "react-native";
import { useTheme } from "@/virtari/lib/core";
import { Text } from "@/virtari/components/text";

export function Note() {
  const theme = useTheme();
  return (
    <View
      style={{
        padding: theme.spacing.surfacePaddingInline,
        borderRadius: theme.radius.card,
        backgroundColor: theme.color.primaryBg,
      }}
    >
      <Text>Saved for later</Text>
    </View>
  );
}`} />
    </Section>

    <Section title={say("Update and list", "به‌روزرسانی و فهرست")}>
      <CodeBlock renderer="static" language="shell" code={"pnpm dlx virtari@latest list\npnpm dlx virtari@latest diff button\npnpm dlx virtari@latest add button --overwrite"} />
      <Button asChild variant="soft" rightSection={<IconArrowRight className="docs-directional-icon" size={16}/>}><a href={href("button")}>{say("Open the first component", "دیدن اولین کامپوننت")}</a></Button>
    </Section>
  </>;
}
