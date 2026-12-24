import { useState, type FormEvent } from "react";
import "../virtari/styles/index.css";
import { Main, Center, Stack, Cluster } from "../virtari/components/layout";
import { Heading, Text } from "../virtari/components/text";
import { Button } from "../virtari/components/button";
import { Card, CardContent } from "../virtari/components/card";
import { InputField } from "../virtari/components/input";
import { CheckboxField } from "../virtari/components/checkbox";
import { Alert, AlertContent, AlertTitle, AlertDescription } from "../virtari/components/alert";

export function SignInPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("email") || !data.get("password")) {
      setError("Enter your email and password.");
      return;
    }
    setError(null);
    setPending(true);
  }

  return (
    <Main padding="lg" gutter="md">
      {/* Center caps the width and centers the column; nothing is positioned by hand. */}
      <Center maxWidth="sm">
        <Stack gap="lg">
          <Stack gap="xs">
            <Heading level={1} size="7">
              Sign in
            </Heading>
            <Text tone="muted">Use the email you registered with.</Text>
          </Stack>

          <Card>
            <CardContent>
              <form onSubmit={submit} noValidate>
                <Stack gap="md">
                  {error ? (
                    <Alert variant="danger" role="alert">
                      <AlertContent>
                        <AlertTitle>Could not sign in</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                      </AlertContent>
                    </Alert>
                  ) : null}
                  <InputField label="Email" name="email" type="email" autoComplete="email" required />
                  <InputField
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                  <CheckboxField label="Keep me signed in" name="remember" />
                  <Button type="submit" fullWidth loading={pending}>
                    Sign in
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>

          <Cluster gap="xs" justify="center">
            <Text as="span" tone="muted" size="2">
              New here?
            </Text>
            <Button variant="link" asChild>
              <a href="/sign-up">Create an account</a>
            </Button>
          </Cluster>
        </Stack>
      </Center>
    </Main>
  );
}
