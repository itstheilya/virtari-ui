# Original documentation page

Source ID: `apps/docs/src/pages/ErrorPagePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { CodeBlock } from "@virtari-packages/react-code";
import {
  ErrorBoundary,
  ErrorPage,
  ErrorPageActions,
  ErrorPageArt,
  ErrorPageCode,
  ErrorPageDescription,
  ErrorPageDetails,
  ErrorPageMedia,
  ErrorPageTitle,
  type ErrorPageKind,
} from "@virtari-packages/react-error-page";
import "@virtari-packages/react-error-page/styles";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import "@virtari-packages/react-segmented-control/styles";
import { Stack } from "@virtari-packages/react-layout";
import { Section } from "../components";
import { useSite } from "../site/useSite";

type Words = [en: string, fa: string];

const KINDS: { kind: ErrorPageKind; name: Words; code?: Words; title: Words; description: Words; action: Words; second?: Words }[] = [
  {
    kind: "crash", name: ["Crash", "کرش"],
    title: ["This page stopped working", "این صفحه از کار افتاد"],
    description: ["The problem is on our side and has been reported. Try again, or go back to your projects.", "مشکل از سمت ماست و گزارش شده است. دوباره تلاش کنید یا به پروژه‌ها برگردید."],
    action: ["Try again", "تلاش دوباره"], second: ["Go to projects", "رفتن به پروژه‌ها"],
  },
  {
    kind: "not-found", name: ["Not found", "پیدا نشد"], code: ["Error 404", "خطای ۴۰۴"],
    title: ["We can’t find this page", "این صفحه پیدا نشد"],
    description: ["The link may be old, or the page may have moved.", "شاید پیوند قدیمی باشد یا صفحه جابه‌جا شده باشد."],
    action: ["Go to the home page", "رفتن به صفحهٔ اصلی"], second: ["Search", "جست‌وجو"],
  },
  {
    kind: "forbidden", name: ["No access", "بدون دسترسی"], code: ["Error 403", "خطای ۴۰۳"],
    title: ["You don’t have access", "به این صفحه دسترسی ندارید"],
    description: ["Ask the owner to share it with you, or sign in with another account.", "از مالک بخواهید آن را با شما به اشتراک بگذارد یا با حساب دیگری وارد شوید."],
    action: ["Request access", "درخواست دسترسی"], second: ["Switch account", "تغییر حساب"],
  },
  {
    kind: "offline", name: ["Offline", "آفلاین"],
    title: ["You’re offline", "اینترنت شما قطع است"],
    description: ["Check your connection. What you wrote is still here.", "اتصال خود را بررسی کنید. نوشته‌های شما سر جایشان است."],
    action: ["Try again", "تلاش دوباره"],
  },
  {
    kind: "maintenance", name: ["Maintenance", "تعمیرات"], code: ["Error 503", "خطای ۵۰۳"],
    title: ["We’ll be back soon", "به‌زودی برمی‌گردیم"],
    description: ["We are updating the service. It should take about twenty minutes.", "در حال به‌روزرسانی سرویس هستیم. حدود بیست دقیقه طول می‌کشد."],
    action: ["Check again", "بررسی دوباره"], second: ["See status", "دیدن وضعیت"],
  },
];

function Invoice({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Invoice 1042 has no currency");
  return null;
}

export function ErrorPagePage() {
  const { pick, say } = useSite();
  const [kind, setKind] = useState<ErrorPageKind>("crash");
  const [broken, setBroken] = useState(false);
  const shown = KINDS.find((entry) => entry.kind === kind)!;

  return (
    <>
      <Section title="Kinds" description="Five pictures of the same small window: crash, not-found, forbidden, offline and maintenance. The message is always in the exact middle.">
        <Stack gap="md">
          <SegmentedControl value={kind} onValueChange={(value) => setKind(value as ErrorPageKind)} aria-label={say("Kind of error", "نوع خطا")}>
            {KINDS.map((entry) => <SegmentedControlItem key={entry.kind} value={entry.kind}>{pick(entry.name)}</SegmentedControlItem>)}
          </SegmentedControl>
          <div className="docs-error-page-window">
            <ErrorPage key={kind} fill="region">
              <ErrorPageMedia><ErrorPageArt kind={kind} /></ErrorPageMedia>
              {shown.code && <ErrorPageCode>{pick(shown.code)}</ErrorPageCode>}
              <ErrorPageTitle level={3}>{pick(shown.title)}</ErrorPageTitle>
              <ErrorPageDescription>{pick(shown.description)}</ErrorPageDescription>
              <ErrorPageActions>
                <Button size="lg">{pick(shown.action)}</Button>
                {shown.second && <Button size="lg" variant="ghost" color="contrast">{pick(shown.second)}</Button>}
              </ErrorPageActions>
            </ErrorPage>
          </div>
        </Stack>
      </Section>

      <Section title="Crash with an error boundary" description="ErrorBoundary catches the error and shows the page in place of what broke. Details sit at the bottom, and the message stays in the middle while there is room for them.">
        <div className="docs-error-page-window">
          <ErrorBoundary
            onReset={() => setBroken(false)}
            fallback={({ error, reset }) => (
              <ErrorPage
                fill="region"
                focusOnMount
                footer={
                  <ErrorPageDetails summary={say("Technical details", "جزئیات فنی")}>
                    <CodeBlock renderer="static" language="text" code={String(error)} />
                  </ErrorPageDetails>
                }
              >
                <ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia>
                <ErrorPageTitle level={3}>{say("This invoice could not be shown", "نمایش این فاکتور ممکن نشد")}</ErrorPageTitle>
                <ErrorPageDescription>{say("Nothing was changed. Try again, or open another invoice.", "چیزی تغییر نکرده است. دوباره تلاش کنید یا فاکتور دیگری را باز کنید.")}</ErrorPageDescription>
                <ErrorPageActions><Button size="lg" onClick={reset}>{say("Try again", "تلاش دوباره")}</Button></ErrorPageActions>
              </ErrorPage>
            )}
          >
            <Invoice broken={broken} />
            <Button color="danger" variant="soft" onClick={() => setBroken(true)}>{say("Break this invoice", "خراب کردن این فاکتور")}</Button>
          </ErrorBoundary>
        </div>
      </Section>

      <Section title="Usage" description="A whole screen is the default. Inside an application shell, use fill=&quot;region&quot; so the navigation stays.">
        <CodeBlock renderer="static" language="tsx" code={`import {
  ErrorBoundary, ErrorPage, ErrorPageActions, ErrorPageArt, ErrorPageDescription, ErrorPageMedia, ErrorPageTitle,
} from "@virtari-packages/react-error-page";
import "@virtari-packages/react-error-page/styles";

// Around the whole application: covers the window, sits in the middle.
<ErrorBoundary
  onError={(error) => report(error)}
  fallback={({ reset }) => (
    <ErrorPage focusOnMount>
      <ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia>
      <ErrorPageTitle>This page stopped working</ErrorPageTitle>
      <ErrorPageDescription>The problem has been reported. Try again.</ErrorPageDescription>
      <ErrorPageActions><Button size="lg" onClick={reset}>Try again</Button></ErrorPageActions>
    </ErrorPage>
  )}
>
  <App />
</ErrorBoundary>

// Around the content of a shell: the navigation stays, and a new route clears the error.
<ErrorBoundary resetKeys={[route]} fallback={<ErrorPage fill="region">…</ErrorPage>}>
  <Outlet />
</ErrorBoundary>`} />
      </Section>

      <Section title="Below a header" description="A screen is as tall as the window. When a header stands above it, set the header's height once on a parent, and the page takes exactly the rest.">
        <CodeBlock renderer="static" language="css" code={`.app-shell {
  --error-page-offset: var(--header-height);
}`} />
      </Section>
    </>
  );
}

```
