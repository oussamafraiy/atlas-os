export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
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
      <div style={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: "rgba(59, 130, 246, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            fontSize: 24,
          }}
        >
          ✉
        </div>

        <h1
          style={{
            fontSize: 24,
            fontWeight: 700,
            margin: "0 0 8px",
            color: "var(--color-text-primary)",
          }}
        >
          Verify your email
        </h1>

        <p
          style={{
            margin: 0,
            color: "var(--color-text-secondary)",
            fontSize: 15,
            lineHeight: 1.5,
          }}
        >
          {params.email ? (
            <>
              We&apos;ve sent a verification link to{" "}
              <strong>{params.email}</strong>. Please check your inbox and click
              the link to activate your account.
            </>
          ) : (
            <>
              We&apos;ve sent a verification link to your email. Please check
              your inbox and click the link to activate your account.
            </>
          )}
        </p>

        <div
          style={{
            marginTop: 24,
            padding: 16,
            borderRadius: 8,
            backgroundColor: "var(--color-surface-card)",
            border: "1px solid var(--color-border-default)",
            fontSize: 13,
            color: "var(--color-text-tertiary)",
            textAlign: "left",
            lineHeight: 1.5,
          }}
        >
          <strong>Didn&apos;t receive the email?</strong>
          <ul style={{ margin: "8px 0 0", paddingLeft: 16 }}>
            <li>Check your spam or junk folder</li>
            <li>Make sure you entered the correct email address</li>
            <li>
              The verification link expires after 24 hours. You may need to sign
              up again.
            </li>
          </ul>
        </div>

        <p style={{ marginTop: 24, fontSize: 14 }}>
          <a
            href="/auth/login"
            style={{
              color: "var(--color-interactive-primary)",
              textDecoration: "none",
            }}
          >
            Back to sign in
          </a>
        </p>
      </div>
    </div>
  );
}
