"use client";

import { useEffect } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { textStyles } from "@/design-system/tokens/typography";

/**
 * Error boundary for the authenticated app segment (`(app)`). Rendered within
 * AppShell, so it already has the sidebar/nav context.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      console.error("App error:", error);
    }
  }, [error]);

  return (
    <Card
      style={{
        maxWidth: 480,
        margin: "48px auto",
        padding: 32,
        textAlign: "center",
      }}
    >
      <Stack spacing="md" align="center">
        <h1 style={{ ...textStyles.title1, margin: 0 }}>This section failed to load</h1>
        <p style={{ ...textStyles.callout, opacity: 0.7, margin: 0 }}>
          Something went wrong while rendering this page. Your data is safe —
          you can retry without losing anything.
        </p>
        {error?.digest ? (
          <p style={{ ...textStyles.caption, opacity: 0.5, fontFamily: "monospace" }}>
            Ref: {error.digest}
          </p>
        ) : null}
        <Button onClick={reset}>Try again</Button>
      </Stack>
    </Card>
  );
}
