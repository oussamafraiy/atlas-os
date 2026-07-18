/**
 * Atlas OS — Component Showcase
 *
 * Visual testing page for every primitive and layout component.
 * No business logic. No domains. Pure design system demonstration.
 *
 * Access at: /showcase
 */

"use client";

import { useState, type ChangeEvent } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Input } from "@/design-system/components/primitives/Input";
import { Badge } from "@/design-system/components/primitives/Badge";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Container } from "@/design-system/components/layout/Container";
import { Divider } from "@/design-system/components/layout/Divider";
import { useTheme } from "@/design-system/theme/useTheme";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";

export default function ShowcasePage() {
  const { theme, toggleTheme } = useTheme();
  const [inputValue, setInputValue] = useState("");
  const [progressValue, setProgressValue] = useState(65);

  const pageStyle: React.CSSProperties = {
    backgroundColor: semanticColors.surface.page,
    color: semanticColors.text.primary,
    minHeight: "100vh",
    padding: "32px 0",
  };

  return (
    <div style={pageStyle}>
      <Container size="lg">
        {/* ── Header ── */}
        <Stack spacing="lg" align="start">
          <div>
            <h1 style={textStyles.largeTitle as React.CSSProperties}>
              Atlas OS
            </h1>
            <p
              style={{
                ...(textStyles.body as React.CSSProperties),
                color: semanticColors.text.secondary,
              }}
            >
              Design System Component Showcase
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={toggleTheme}>
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </Button>
        </Stack>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Buttons ── */}
        <Section title="Button">
          <Stack spacing="lg" align="start">
            {/* Variants */}
            <Stack spacing="sm" align="start">
              <Label>Variants</Label>
              <Stack orientation="horizontal" spacing="md" wrap>
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </Stack>
            </Stack>

            {/* Sizes */}
            <Stack spacing="sm" align="start">
              <Label>Sizes</Label>
              <Stack orientation="horizontal" spacing="md" align="center" wrap>
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </Stack>
            </Stack>

            {/* States */}
            <Stack spacing="sm" align="start">
              <Label>States</Label>
              <Stack orientation="horizontal" spacing="md" wrap>
                <Button disabled>Disabled</Button>
                <Button loading>Loading</Button>
                <Button variant="secondary" loading>
                  Saving
                </Button>
                <Button fullWidth>Full Width</Button>
              </Stack>
            </Stack>
          </Stack>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Badge ── */}
        <Section title="Badge">
          <Stack spacing="sm" align="start">
            <Label>Variants</Label>
            <Stack orientation="horizontal" spacing="md" wrap>
              <Badge variant="default">Default</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="error">Error</Badge>
              <Badge variant="info">Info</Badge>
            </Stack>
            <Label>Sizes</Label>
            <Stack orientation="horizontal" spacing="md" align="center" wrap>
              <Badge size="sm">Small</Badge>
              <Badge size="md">Medium</Badge>
            </Stack>
            <Label>With count</Label>
            <Stack orientation="horizontal" spacing="md" wrap>
              <Badge variant="success" size="md">
                12 active
              </Badge>
              <Badge variant="warning" size="md">
                3 pending
              </Badge>
              <Badge variant="error" size="md">
                1 failed
              </Badge>
            </Stack>
          </Stack>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Input ── */}
        <Section title="Input">
          <Grid columns={2} gap="lg">
            {/* Default */}
            <Stack spacing="sm" align="start">
              <Label>Default</Label>
              <Input
                placeholder="Placeholder text"
                value={inputValue}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setInputValue(e.target.value)
                }
              />
            </Stack>

            {/* With label */}
            <Stack spacing="sm" align="start">
              <Label>With label</Label>
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
              />
            </Stack>

            {/* With error */}
            <Stack spacing="sm" align="start">
              <Label>Error state</Label>
              <Input
                label="Password"
                type="password"
                error="Password must be at least 8 characters"
              />
            </Stack>

            {/* With description */}
            <Stack spacing="sm" align="start">
              <Label>With description</Label>
              <Input
                label="Display name"
                placeholder="Your public name"
                description="This will appear on your profile"
              />
            </Stack>

            {/* With icons */}
            <Stack spacing="sm" align="start">
              <Label>With icons</Label>
              <Input
                placeholder="Search..."
                leftIcon={<SearchIcon />}
              />
            </Stack>

            {/* Sizes */}
            <Stack spacing="sm" align="start">
              <Label>Sizes</Label>
              <Stack spacing="sm">
                <Input size="sm" placeholder="Small (sm)" />
                <Input size="md" placeholder="Medium (md)" />
                <Input size="lg" placeholder="Large (lg)" />
              </Stack>
            </Stack>

            {/* Full width */}
            <Stack spacing="sm" align="start">
              <Label>Full width</Label>
              <Input fullWidth placeholder="Full width input" />
            </Stack>

            {/* Disabled */}
            <Stack spacing="sm" align="start">
              <Label>Disabled</Label>
              <Input disabled value="Disabled input" />
            </Stack>
          </Grid>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Card ── */}
        <Section title="Card">
          <Grid columns={3} gap="lg">
            {/* Default card */}
            <Card variant="default">
              <Card.Title>Default Card</Card.Title>
              <Card.Description>
                A subtle surface card with no border or shadow.
              </Card.Description>
            </Card>

            {/* Outlined card */}
            <Card variant="outlined">
              <Card.Header>
                <Card.Title>Outlined</Card.Title>
                <Badge variant="info">Beta</Badge>
              </Card.Header>
              <Card.Description>
                Card with a subtle border. Great for settings panels.
              </Card.Description>
              <Card.Footer>
                <Button size="sm" variant="ghost">
                  Cancel
                </Button>
                <Button size="sm">Save</Button>
              </Card.Footer>
            </Card>

            {/* Elevated card */}
            <Card variant="elevated">
              <Card.Title>Elevated</Card.Title>
              <Card.Description>
                Card with a shadow for modal-like emphasis.
              </Card.Description>
              <Card.Footer>
                <Button size="sm" variant="primary">
                  Continue
                </Button>
              </Card.Footer>
            </Card>

            {/* Clickable card */}
            <Card variant="outlined" clickable>
              <Card.Title>Clickable</Card.Title>
              <Card.Description>
                This card acts as a button. Hover to see the effect.
              </Card.Description>
            </Card>

            {/* Card with body */}
            <Card variant="default">
              <Card.Header>
                <Card.Title>With Body</Card.Title>
              </Card.Header>
              <Card.Body>
                <p
                  style={{
                    ...(textStyles.body as React.CSSProperties),
                    color: semanticColors.text.secondary,
                  }}
                >
                  Card.Body provides a flex-1 container for custom content
                  between header and footer.
                </p>
              </Card.Body>
              <Card.Footer>
                <Button size="sm" variant="ghost">
                  Details
                </Button>
              </Card.Footer>
            </Card>

            {/* No padding */}
            <Card variant="outlined" noPadding>
              <div
                style={{
                  padding: "32px",
                  textAlign: "center" as const,
                }}
              >
                <Card.Title>No Padding</Card.Title>
                <Card.Description>
                  Full-bleed content with the noPadding prop.
                </Card.Description>
              </div>
            </Card>
          </Grid>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: ProgressBar ── */}
        <Section title="ProgressBar">
          <Stack spacing="lg" align="start">
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <Label>Determinate</Label>
              <ProgressBar value={progressValue} label="Progress" showValue />
              <Stack
                orientation="horizontal"
                spacing="sm"
                style={{ marginTop: "8px" }}
              >
                <Button
                  size="sm"
                  onClick={() =>
                    setProgressValue((v) => Math.max(0, v - 10))
                  }
                >
                  -10%
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    setProgressValue((v) => Math.min(100, v + 10))
                  }
                >
                  +10%
                </Button>
              </Stack>
            </Stack>

            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <Label>Indeterminate</Label>
              <ProgressBar label="Loading..." />
            </Stack>

            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <Label>Variants</Label>
              <Stack spacing="sm" style={{ width: "100%" }}>
                <ProgressBar value={80} variant="default" label="Default" showValue />
                <ProgressBar value={60} variant="success" label="Success" showValue />
                <ProgressBar value={40} variant="warning" label="Warning" showValue />
                <ProgressBar value={20} variant="error" label="Error" showValue />
              </Stack>
            </Stack>

            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <Label>Sizes</Label>
              <Stack spacing="sm" style={{ width: "100%" }}>
                <ProgressBar value={70} size="sm" label="Small (4px)" />
                <ProgressBar value={70} size="md" label="Medium (6px)" />
                <ProgressBar value={70} size="lg" label="Large (8px)" />
              </Stack>
            </Stack>
          </Stack>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Layout ── */}
        <Section title="Layout Components">
          <Stack spacing="lg" align="start">
            {/* Stack */}
            <Stack spacing="sm" align="start">
              <Label>Stack (horizontal, wrap)</Label>
              <Stack orientation="horizontal" spacing="sm" wrap>
                {Array.from({ length: 8 }).map((_, i) => (
                  <Swatch key={i} label={`Item ${i + 1}`} />
                ))}
              </Stack>
            </Stack>

            {/* Stack with dividers */}
            <Stack spacing="sm" align="start">
              <Label>Stack with dividers</Label>
              <Stack orientation="horizontal" spacing="md" dividers>
                <span style={textStyles.body as React.CSSProperties}>One</span>
                <span style={textStyles.body as React.CSSProperties}>Two</span>
                <span style={textStyles.body as React.CSSProperties}>Three</span>
              </Stack>
            </Stack>

            {/* Grid auto-fill */}
            <Stack spacing="sm" align="start">
              <Label>Grid (auto-fill, min 200px)</Label>
              <Grid minColumnWidth="200px" gap="md">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Swatch key={i} label={`Cell ${i + 1}`} />
                ))}
              </Grid>
            </Stack>

            {/* Grid with column span */}
            <Stack spacing="sm" align="start">
              <Label>Grid (2 columns, with spans)</Label>
              <Grid columns={2} gap="md">
                <Swatch label="Standard" />
                <Swatch label="Standard" />
                <Grid.Item colSpan={2}>
                  <Swatch label="Full width (colSpan=2)" />
                </Grid.Item>
                <Swatch label="Standard" />
                <Grid.Item colSpan={1}>
                  <Swatch label="Standard" />
                </Grid.Item>
              </Grid>
            </Stack>

            {/* Container */}
            <Stack spacing="sm" align="start">
              <Label>Container sizes</Label>
              <Stack spacing="sm">
                <Container size="sm">
                  <Swatch label="sm — 640px" />
                </Container>
                <Container size="md">
                  <Swatch label="md — 768px" />
                </Container>
                <Container size="lg">
                  <Swatch label="lg — 1024px" />
                </Container>
              </Stack>
            </Stack>

            {/* Divider */}
            <Stack spacing="sm" align="start">
              <Label>Divider with label</Label>
              <Divider label="Section Label" />
            </Stack>

            <Stack spacing="sm" align="start">
              <Label>Divider weight subtle</Label>
              <Divider weight="subtle" spacingTop="sm" spacingBottom="sm" />
            </Stack>
          </Stack>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Typography ── */}
        <Section title="Typography">
          <Stack spacing="md">
            {(
              [
                ["display", "Display"],
                ["largeTitle", "Large Title"],
                ["title1", "Title 1"],
                ["title2", "Title 2"],
                ["title3", "Title 3"],
                ["subhead", "Subhead"],
                ["body", "Body — The quick brown fox jumps over the lazy dog."],
                ["bodyLarge", "Body Large — The quick brown fox jumps over the lazy dog."],
                ["callout", "Callout — The quick brown fox jumps over the lazy dog."],
                ["small", "Small — The quick brown fox jumps over the lazy dog."],
                ["caption", "Caption — The quick brown fox jumps over the lazy dog."],
                ["label", "Label — Uppercase, spaced"],
                ["code", "code — monospace: console.log('hello')"],
              ] as const
            ).map(([style, text]) => (
              <div key={style}>
                <p
                  style={
                    textStyles[style as keyof typeof textStyles] as React.CSSProperties
                  }
                >
                  {text}
                </p>
              </div>
            ))}
          </Stack>
        </Section>

        <Divider spacingTop="xl" spacingBottom="xl" />

        {/* ── Section: Colors ── */}
        <Section title="Semantic Colors">
          <Stack spacing="md">
            <Label>Surface</Label>
            <Grid columns={4} gap="sm">
              <ColorSwatch label="page" color={semanticColors.surface.page} />
              <ColorSwatch label="card" color={semanticColors.surface.card} />
              <ColorSwatch
                label="elevated"
                color={semanticColors.surface.elevated}
              />
              <ColorSwatch label="hover" color={semanticColors.surface.hover} />
            </Grid>

            <Label>Text</Label>
            <Grid columns={4} gap="sm">
              <ColorSwatch label="primary" color={semanticColors.text.primary} />
              <ColorSwatch
                label="secondary"
                color={semanticColors.text.secondary}
              />
              <ColorSwatch
                label="tertiary"
                color={semanticColors.text.tertiary}
              />
              <ColorSwatch
                label="disabled"
                color={semanticColors.text.disabled}
              />
            </Grid>

            <Label>Border</Label>
            <Grid columns={3} gap="sm">
              <ColorSwatch label="default" color={semanticColors.border.default} />
              <ColorSwatch label="subtle" color={semanticColors.border.subtle} />
              <ColorSwatch label="faint" color={semanticColors.border.faint} />
            </Grid>

            <Label>Feedback</Label>
            <Grid columns={4} gap="sm">
              <ColorSwatch label="success" color={semanticColors.feedback.success} />
              <ColorSwatch label="warning" color={semanticColors.feedback.warning} />
              <ColorSwatch label="error" color={semanticColors.feedback.error} />
              <ColorSwatch label="info" color={semanticColors.feedback.info} />
            </Grid>
          </Stack>
        </Section>
      </Container>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Helper sub-components                                                     */
/* -------------------------------------------------------------------------- */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Stack spacing="lg" align="start">
      <h2
        style={
          {
            ...textStyles.title2,
            color: semanticColors.text.primary,
            margin: 0,
          } as React.CSSProperties
        }
      >
        {title}
      </h2>
      {children}
    </Stack>
  );
}

function Label({ children }: { children: string }) {
  return (
    <span
      style={
        {
          ...textStyles.caption,
          color: semanticColors.text.tertiary,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        } as React.CSSProperties
      }
    >
      {children}
    </span>
  );
}

function Swatch({ label }: { label: string }) {
  return (
    <div
      style={{
        backgroundColor: semanticColors.surface.card,
        border: `1px solid ${semanticColors.border.subtle}`,
        borderRadius: "6px",
        padding: "16px",
        textAlign: "center" as const,
        color: semanticColors.text.secondary,
        ...(textStyles.small as React.CSSProperties),
      }}
    >
      {label}
    </div>
  );
}

function ColorSwatch({ label, color }: { label: string; color: string }) {
  return (
    <Stack spacing="xs" align="start">
      <div
        style={{
          width: "100%",
          height: "48px",
          backgroundColor: color,
          border: `1px solid ${semanticColors.border.subtle}`,
          borderRadius: "6px",
        }}
      />
      <span
        style={
          {
            ...textStyles.small,
            color: semanticColors.text.secondary,
          } as React.CSSProperties
        }
      >
        {label}
      </span>
    </Stack>
  );
}

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}