import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { PlaygroundClient } from "@/components/PlaygroundClient";

async function PlaygroundContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return <PlaygroundClient />;
}

export default function PlaygroundPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-xl border border-line bg-surface" />
          <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" />
        </div>
      }
    >
      <PlaygroundContent />
    </Suspense>
  );
}
