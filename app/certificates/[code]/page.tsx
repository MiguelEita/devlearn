import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { CREATOR_NAME } from "@/lib/site-config";
import { CertificateViewClient } from "@/components/CertificateViewClient";

async function CertificateContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  await connection();

  const { code: rawCode } = await params;
  let cleanCode = "";
  try {
    cleanCode = decodeURIComponent(rawCode).trim().toUpperCase();
  } catch {
    notFound();
  }
  if (!cleanCode || cleanCode.length > 40) {
    notFound();
  }

  const certificate = await prisma.certificate.findUnique({
    where: { code: cleanCode },
    include: {
      user: {
        select: {
          name: true,
          username: true,
          isBanned: true,
        },
      },
      track: {
        select: {
          title: true,
          modules: {
            select: {
              _count: { select: { lessons: true } },
            },
          },
        },
      },
    },
  });

  if (!certificate || certificate.user.isBanned) {
    notFound();
  }

  const modulesCount = certificate.track.modules.length;
  const lessonsCount = certificate.track.modules.reduce(
    (sum, m) => sum + m._count.lessons,
    0
  );

  return (
    <CertificateViewClient
      code={certificate.code}
      studentName={certificate.user.name || `@${certificate.user.username}`}
      studentUsername={certificate.user.username}
      trackTitle={certificate.trackTitle || certificate.track.title}
      lessonsCount={lessonsCount}
      modulesCount={modulesCount}
      issuedAtIso={certificate.issuedAt.toISOString()}
      creatorName={CREATOR_NAME}
    />
  );
}

export default function CertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl">
          <div className="h-[480px] animate-pulse rounded-2xl border border-line bg-surface" />
        </div>
      }
    >
      <CertificateContent params={params} />
    </Suspense>
  );
}
