import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { CodeBlock } from "@virtari-packages/react-code";
import {
  ErrorBoundary, ErrorPage, ErrorPageActions, ErrorPageArt, ErrorPageCode, ErrorPageDescription, ErrorPageDetails, ErrorPageMedia, ErrorPageTitle,
  type ErrorBoundaryFallbackProps,
} from "@virtari-packages/react-error-page";

/** Reports the page once it has committed, i.e. after its chunk has loaded. */
export function PageReady({ page, onReady }: { page: string; onReady: (page: string) => void }) {
  useEffect(() => onReady(page), [page, onReady]);
  return null;
}

/** The way home, in the language of the address. */
function useHome() {
  const { i18n } = useTranslation();
  return i18n.language.startsWith("fa") ? "#/fa/introduction" : "#/introduction";
}

export function NotFound() {
  const { t } = useTranslation();
  const home = useHome();
  return <ErrorPage id="main" tabIndex={-1}>
    <ErrorPageMedia><ErrorPageArt kind="not-found" /></ErrorPageMedia>
    <ErrorPageCode>{t("page.notFoundCode")}</ErrorPageCode>
    <ErrorPageTitle>{t("pageMeta:not-found.title")}</ErrorPageTitle>
    <ErrorPageDescription>{t("page.notFoundHint")}</ErrorPageDescription>
    <ErrorPageActions>
      <Button size="lg" asChild><a href={home}>{t("page.backHome")}</a></Button>
    </ErrorPageActions>
  </ErrorPage>;
}

function PageError({ error }: ErrorBoundaryFallbackProps) {
  const { t } = useTranslation();
  const home = useHome();
  return <ErrorPage
    id="main"
    tabIndex={-1}
    focusOnMount
    footer={<ErrorPageDetails summary={t("page.errorDetails")}><CodeBlock renderer="static" language="text" code={String(error)} /></ErrorPageDetails>}
  >
    <ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia>
    <ErrorPageTitle>{t("page.errorTitle")}</ErrorPageTitle>
    <ErrorPageDescription>{t("page.errorHint")}</ErrorPageDescription>
    <ErrorPageActions>
      <Button size="lg" onClick={() => window.location.reload()}>{t("page.reload")}</Button>
      <Button size="lg" variant="ghost" color="contrast" asChild><a href={home}>{t("page.backHome")}</a></Button>
    </ErrorPageActions>
  </ErrorPage>;
}

/** Keeps navigation usable when a page throws or its chunk is gone after a deploy. */
export function PageErrorBoundary({ page, children }: { page?: string; children: ReactNode }) {
  return <ErrorBoundary resetKeys={[page]} fallback={(props) => <PageError {...props} />}>{children}</ErrorBoundary>;
}
