import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { isGoogleOAuthConfigured } from "@/lib/auth";
import { AuthScreen } from "@/components/AuthScreen";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; authError?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);

  if (user) {
    redirect("/");
  }

  const allowDemoLogin =
    process.env.NODE_ENV !== "production" || process.env.ENABLE_DEMO_LOGIN === "true";

  return (
    <AuthScreen
      initialMode={params.mode === "register" ? "register" : "login"}
      authError={params.authError ?? null}
      googleConfigured={isGoogleOAuthConfigured()}
      allowDemoLogin={allowDemoLogin}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; authError?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl py-12">
          <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" />
        </div>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
