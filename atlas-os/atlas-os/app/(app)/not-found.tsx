import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";

/**
 * Not-found page for the authenticated app segment.
 */
export default function AppNotFound() {
  return (
    <Card style={{ maxWidth: 480, margin: "48px auto", padding: 32, textAlign: "center" }}>
      <Stack spacing="md" align="center">
        <h1 style={{ ...textStyles.title1, margin: 0, color: semanticColors.interactive.primary }}>
          404
        </h1>
        <p style={{ ...textStyles.callout, opacity: 0.7, margin: 0 }}>
          This page doesn&apos;t exist or you don&apos;t have access to it.
        </p>
        <Link href="/dashboard" style={{ textDecoration: "none" }}>
          <Button>Back to dashboard</Button>
        </Link>
      </Stack>
    </Card>
  );
}
