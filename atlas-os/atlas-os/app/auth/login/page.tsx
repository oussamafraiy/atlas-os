import { LoginForm } from "./login-form";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_to?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (data.user) {
    redirect("/dashboard");
  }

  const params = await searchParams;

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              margin: "0 0 8px",
              color: "var(--color-text-primary)",
            }}
          >
            Welcome back
          </h1>
          <p
            style={{
              margin: 0,
              color: "var(--color-text-secondary)",
              fontSize: 15,
            }}
          >
            Sign in to your Atlas OS workspace
          </p>
        </div>

        <LoginForm
          redirectTo={params.redirect_to}
          error={params.error}
        />

        <p
          style={{
            textAlign: "center",
            marginTop: 24,
            fontSize: 14,
            color: "var(--color-text-tertiary)",
          }}
        >
          Don&apos;t have an account?{" "}
          <a
            href="/auth/signup"
            style={{
              color: "var(--color-interactive-primary)",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
