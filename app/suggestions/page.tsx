import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  SuggestionsClient,
  type TrackSuggestionItem,
} from "@/components/SuggestionsClient";

async function SuggestionsContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const rows = await prisma.trackSuggestion.findMany({
    include: {
      author: {
        select: {
          id: true,
          name: true,
          username: true,
          avatarUrl: true,
          avatarColor: true,
          avatarIcon: true,
          equippedFrame: true,
        },
      },
      votes: { select: { userId: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const initialSuggestions: TrackSuggestionItem[] = rows
    .map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      category: s.category,
      status: s.status,
      createdAt: s.createdAt.toISOString(),
      author: s.author,
      votesCount: s.votes.length,
      votedByMe: s.votes.some((v) => v.userId === user.id),
      canDelete: user.role === "ADMIN" || user.id === s.authorId,
    }))
    .sort((a, b) => b.votesCount - a.votesCount || b.createdAt.localeCompare(a.createdAt));

  return (
    <SuggestionsClient
      initialSuggestions={initialSuggestions}
      isAdmin={user.role === "ADMIN"}
    />
  );
}

export default function SuggestionsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-36 animate-pulse rounded-xl border border-line bg-surface" />
          <div className="h-72 animate-pulse rounded-xl border border-line bg-surface" />
        </div>
      }
    >
      <SuggestionsContent />
    </Suspense>
  );
}
