import type { ReactNode } from "react";
import "../virtari/styles/index.css";
import { Button } from "../virtari/components/button";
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
} from "../virtari/components/error-page";
import { Text } from "../virtari/components/text";

interface GuardProps {
  children: ReactNode;
  /** Sends the error to the log. */
  report: (error: unknown) => void;
}

/** Around the whole application. The page is as tall as the window and the message is in its middle. */
export function AppGuard({ children, report }: GuardProps) {
  return (
    <ErrorBoundary
      onError={report}
      fallback={
        <ErrorPage focusOnMount>
          <ErrorPageMedia>
            <ErrorPageArt kind="crash" />
          </ErrorPageMedia>
          <ErrorPageTitle>The app stopped working</ErrorPageTitle>
          <ErrorPageDescription>The problem has been reported. Your saved work is safe.</ErrorPageDescription>
          <ErrorPageActions>
            {/* A reload also fetches a new version when a chunk is gone after a deploy. */}
            <Button size="lg" onClick={() => window.location.reload()}>
              Reload
            </Button>
          </ErrorPageActions>
        </ErrorPage>
      }
    >
      {children}
    </ErrorBoundary>
  );
}

/** Around the routed content, inside the shell. Header and sidebar stay, and the next route clears the error. */
export function RouteGuard({ route, reference, children, report }: GuardProps & { route: string; reference: string }) {
  return (
    <ErrorBoundary
      resetKeys={[route]}
      onError={report}
      fallback={({ reset }) => (
        <ErrorPage
          fill="region"
          focusOnMount
          footer={
            <ErrorPageDetails summary="Details for support">
              <Text size="2" align="center">Reference {reference}</Text>
            </ErrorPageDetails>
          }
        >
          <ErrorPageMedia>
            <ErrorPageArt kind="crash" />
          </ErrorPageMedia>
          <ErrorPageTitle>This page could not be shown</ErrorPageTitle>
          <ErrorPageDescription>Nothing was changed. Try again, or open another page.</ErrorPageDescription>
          <ErrorPageActions>
            <Button size="lg" onClick={reset}>
              Try again
            </Button>
            <Button size="lg" variant="ghost" color="contrast" asChild>
              <a href="/">Go to the overview</a>
            </Button>
          </ErrorPageActions>
        </ErrorPage>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}

/** The route for every unknown address. The server answers it with status 404. */
export function NotFoundPage() {
  return (
    <ErrorPage>
      <ErrorPageMedia>
        <ErrorPageArt kind="not-found" />
      </ErrorPageMedia>
      <ErrorPageCode>Error 404</ErrorPageCode>
      <ErrorPageTitle>We can’t find this page</ErrorPageTitle>
      <ErrorPageDescription>The link may be old, or the page may have moved.</ErrorPageDescription>
      <ErrorPageActions>
        <Button size="lg" asChild>
          <a href="/">Go to the home page</a>
        </Button>
      </ErrorPageActions>
    </ErrorPage>
  );
}
