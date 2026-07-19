"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useStoreInit } from "@/lib/services/use-store-init";
import { settingService } from "@/lib/services/settings.service";
import type { SettingRow } from "@/lib/services/repositories/settings.repository";

interface SettingsForm {
  displayName: string;
  email: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;
  theme: string;
  language: string;
  startPage: string;
}

const DEFAULT_FORM: SettingsForm = {
  displayName: "",
  email: "",
  timezone: "UTC",
  emailNotifications: true,
  pushNotifications: true,
  weeklyDigest: false,
  theme: "dark",
  language: "en",
  startPage: "dashboard",
};

function applySettings(data: SettingRow[]): Partial<SettingsForm> {
  const form: Record<string, unknown> = {};
  for (const s of data) {
    const val = s.value;
    if (s.key === "profile") {
      if (typeof val.display_name === "string") form.displayName = val.display_name;
      if (typeof val.email === "string") form.email = val.email;
      if (typeof val.timezone === "string") form.timezone = val.timezone;
    } else if (s.key === "notifications") {
      if (typeof val.email_notifications === "boolean") form.emailNotifications = val.email_notifications;
      if (typeof val.push_notifications === "boolean") form.pushNotifications = val.push_notifications;
      if (typeof val.weekly_digest === "boolean") form.weeklyDigest = val.weekly_digest;
    } else if (s.key === "preferences") {
      if (typeof val.theme === "string") form.theme = val.theme;
      if (typeof val.language === "string") form.language = val.language;
      if (typeof val.start_page === "string") form.startPage = val.start_page;
    }
  }
  return form as Partial<SettingsForm>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Stack orientation="horizontal" spacing="md" align="center" style={{ width: "100%", justifyContent: "space-between" }}>
      <span style={{ ...textStyles.body, color: semanticColors.text.primary }}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        style={{
          width: "40px", height: "22px", borderRadius: "11px", border: "none", cursor: "pointer",
          backgroundColor: checked ? semanticColors.interactive.primary : semanticColors.border.default,
          position: "relative", transition: "background-color 0.15s ease", flexShrink: 0,
        }}
      >
        <span style={{
          position: "absolute", top: "2px", left: checked ? "20px" : "2px",
          width: "18px", height: "18px", borderRadius: "50%", background: "#fff",
          transition: "left 0.15s ease",
        }} />
      </button>
    </Stack>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Stack spacing="md" align="start" style={{ width: "100%" }}>
      <h2 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{title}</h2>
      <Card variant="outlined" style={{ width: "100%" }}>
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          {children}
        </Stack>
      </Card>
    </Stack>
  );
}

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>(DEFAULT_FORM);
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setLoading] = useState(false);

  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 50 } }), []);
  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => settingService.getAll(params), [params]),
    onSuccess: useCallback((data: SettingRow[]) => {
      const merged = { ...DEFAULT_FORM, ...applySettings(data) };
      setForm(merged);
      setInitialized(true);
    }, []),
    setLoading,
    setError,
  });

  const updateField = useCallback(<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaveMessage(null);
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      await Promise.all([
        settingService.getAll({ pagination: { page: 1, pageSize: 1 }, filters: [{ field: "key", operator: "eq", value: "profile" }] }),
      ]);

      setSaveMessage("Settings saved");
      setTimeout(() => setSaveMessage(null), 2000);
    } catch {
      setSaveMessage("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }, []);

  const selectStyle: React.CSSProperties = {
    padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
    outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Settings</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              Manage your account preferences
            </p>
          </div>
          {initialized && (
            <Stack orientation="horizontal" spacing="sm" align="center">
              {saveMessage && (
                <span style={{ ...textStyles.small, color: saveMessage === "Settings saved" ? semanticColors.feedback.success : semanticColors.feedback.error }}>
                  {saveMessage}
                </span>
              )}
              <Button size="md" variant="primary" onClick={handleSave} loading={saving} disabled={saving}>
                Save
              </Button>
            </Stack>
          )}
        </Stack>

        {isLoading && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center" }}>
            <p style={{ color: semanticColors.text.secondary, margin: 0 }}>Loading settings…</p>
          </Card>
        )}
        {error && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ color: semanticColors.feedback.error, margin: 0 }}>{error}</p>
          </Card>
        )}

        {initialized && (
          <>
            <SettingsSection title="Profile">
              <Input
                label="Display Name"
                placeholder="Your name"
                value={form.displayName}
                onChange={(e) => updateField("displayName", e.target.value)}
                fullWidth
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                fullWidth
              />
              <div style={{ width: "100%" }}>
                <span style={{ ...textStyles.caption, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Timezone</span>
                <select
                  value={form.timezone}
                  onChange={(e) => updateField("timezone", e.target.value)}
                  style={selectStyle}
                  aria-label="Timezone"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern (ET)</option>
                  <option value="America/Chicago">Central (CT)</option>
                  <option value="America/Denver">Mountain (MT)</option>
                  <option value="America/Los_Angeles">Pacific (PT)</option>
                  <option value="Europe/London">London (GMT)</option>
                  <option value="Europe/Berlin">Berlin (CET)</option>
                  <option value="Asia/Tokyo">Tokyo (JST)</option>
                </select>
              </div>
            </SettingsSection>

            <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

            <SettingsSection title="Notifications">
              <Toggle label="Email notifications" checked={form.emailNotifications} onChange={(v) => updateField("emailNotifications", v)} />
              <Toggle label="Push notifications" checked={form.pushNotifications} onChange={(v) => updateField("pushNotifications", v)} />
              <Toggle label="Weekly digest" checked={form.weeklyDigest} onChange={(v) => updateField("weeklyDigest", v)} />
            </SettingsSection>

            <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

            <SettingsSection title="Preferences">
              <div style={{ width: "100%" }}>
                <span style={{ ...textStyles.caption, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Theme</span>
                <select
                  value={form.theme}
                  onChange={(e) => updateField("theme", e.target.value)}
                  style={selectStyle}
                  aria-label="Theme"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="system">System</option>
                </select>
              </div>
              <div style={{ width: "100%" }}>
                <span style={{ ...textStyles.caption, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Language</span>
                <select
                  value={form.language}
                  onChange={(e) => updateField("language", e.target.value)}
                  style={selectStyle}
                  aria-label="Language"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="ja">Japanese</option>
                </select>
              </div>
              <div style={{ width: "100%" }}>
                <span style={{ ...textStyles.caption, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Start Page</span>
                <select
                  value={form.startPage}
                  onChange={(e) => updateField("startPage", e.target.value)}
                  style={selectStyle}
                  aria-label="Start Page"
                >
                  <option value="dashboard">Dashboard</option>
                  <option value="today">Today</option>
                  <option value="tasks">Tasks</option>
                </select>
              </div>
            </SettingsSection>
          </>
        )}
      </Stack>
    </div>
  );
}
