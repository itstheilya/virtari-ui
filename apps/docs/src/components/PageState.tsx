import { Component, useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle } from "@virtari-packages/react-empty-state";

/** Reports the page once it has committed, i.e. after its chunk has loaded. */
export function PageReady({ page, onReady }: { page: string; onReady: (page: string) => void }) {
  useEffect(() => onReady(page), [page, onReady]);
  return null;
}

export function NotFound() {
  const { t, i18n } = useTranslation();
  return <EmptyState>
    <EmptyStateDescription>{t("page.notFoundHint")}</EmptyStateDescription>
    <EmptyStateActions>
      <Button asChild><a href={i18n.language.startsWith("fa") ? "#/fa/introduction" : "#/introduction"}>{t("page.backHome")}</a></Button>
    </EmptyStateActions>
  </EmptyState>;
}

function PageError() {
  const { t } = useTranslation();
  return <EmptyState role="alert">
    <EmptyStateTitle>{t("page.errorTitle")}</EmptyStateTitle>
    <EmptyStateDescription>{t("page.errorHint")}</EmptyStateDescription>
    <EmptyStateActions><Button onClick={() => window.location.reload()}>{t("page.reload")}</Button></EmptyStateActions>
  </EmptyState>;
}

/** Keeps navigation usable when a page throws or its chunk is gone after a deploy. */
export class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <PageError /> : this.props.children; }
}
