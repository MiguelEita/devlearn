import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseEquippedDeskItems } from "@/lib/shop-catalog";
import { ShopClient } from "@/components/ShopClient";

const COLOR_HEX_MAP: Record<string, string> = {
  ember: "#E05A47",
  emerald: "#5CB88A",
  amber: "#D9A05B",
  sky: "#6C9EF8",
  violet: "#A78BFA",
  rose: "#D96B83",
  cyan: "#8FA6AD",
};

async function ShopContent() {
  await connection();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const purchases = await prisma.userShopPurchase.findMany({
    where: { userId: user.id },
    select: { itemId: true },
  });

  return (
    <ShopClient
      user={{
        name: user.name,
        username: user.username,
        avatarUrl: user.avatarUrl,
        avatarColor: user.avatarColor,
        avatarIcon: user.avatarIcon,
        shirtColorHex: COLOR_HEX_MAP[user.avatarColor] ?? "#5CB88A",
        coins: user.coins,
        streakFreezes: user.streakFreezes,
        lives: user.lives,
        maxLives: user.maxLives,
        equippedFrame: user.equippedFrame,
        equippedTitle: user.title,
        equippedDeskItems: parseEquippedDeskItems(user.equippedDeskItems),
      }}
      ownedItemIds={purchases.map((p) => p.itemId)}
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-48 animate-pulse rounded-xl border border-line bg-surface" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-xl border border-line bg-surface" />
            ))}
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
