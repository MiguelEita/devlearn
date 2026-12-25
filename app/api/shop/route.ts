import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  DEFAULT_USER_TITLE,
  getShopItemById,
  parseEquippedDeskItems,
  SHOP_ITEMS,
  VALID_DESK_KEYS,
  VALID_FRAME_KEYS,
  VALID_TITLE_IDS,
} from "@/lib/shop-catalog";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const purchases = await prisma.userShopPurchase.findMany({
      where: { userId: user.id },
      select: { itemId: true, purchasedAt: true },
    });

    return NextResponse.json({
      coins: user.coins,
      streakFreezes: user.streakFreezes,
      lives: user.lives,
      maxLives: user.maxLives,
      equippedFrame: user.equippedFrame,
      equippedTitle: user.title,
      equippedDeskItems: parseEquippedDeskItems(user.equippedDeskItems),
      ownedItemIds: purchases.map((p) => p.itemId),
      catalog: SHOP_ITEMS,
    });
  } catch (error) {
    console.error("Erro em GET /api/shop:", error);
    return NextResponse.json({ error: "Erro ao carregar a Loja Dev." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      action?: unknown;
      itemId?: unknown;
      frameKey?: unknown;
      deskKey?: unknown;
      titleItemId?: unknown;
    } | null;

    const action = typeof body?.action === "string" ? body.action.trim() : "";

    if (action === "EQUIP_TITLE") {
      const titleItemId =
        body?.titleItemId === null
          ? null
          : typeof body?.titleItemId === "string"
            ? body.titleItemId.trim()
            : null;

      let nextTitle = DEFAULT_USER_TITLE;
      if (titleItemId !== null) {
        if (!VALID_TITLE_IDS.has(titleItemId)) {
          return NextResponse.json({ error: "Título inválido." }, { status: 400 });
        }
        const shopItem = getShopItemById(titleItemId);
        if (!shopItem || shopItem.category !== "title" || !shopItem.titleLabel) {
          return NextResponse.json({ error: "Título não encontrado." }, { status: 404 });
        }
        const owns = await prisma.userShopPurchase.findUnique({
          where: { userId_itemId: { userId: user.id, itemId: shopItem.id } },
          select: { id: true },
        });
        if (!owns) {
          return NextResponse.json(
            { error: "Compre este título na Loja Dev antes de equipá-lo." },
            { status: 403 }
          );
        }
        nextTitle = shopItem.titleLabel;
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { title: nextTitle },
      });

      revalidatePath("/shop");
      revalidatePath("/profile");
      revalidatePath("/leaderboard");
      revalidatePath("/community");
      revalidatePath(`/u/${user.username}`);

      return NextResponse.json({ equippedTitle: nextTitle });
    }

    if (action === "EQUIP_FRAME") {
      const frameKey =
        body?.frameKey === null
          ? null
          : typeof body?.frameKey === "string"
            ? body.frameKey.trim()
            : null;

      if (frameKey !== null) {
        if (!VALID_FRAME_KEYS.has(frameKey)) {
          return NextResponse.json({ error: "Moldura inválida." }, { status: 400 });
        }
        const shopItem = SHOP_ITEMS.find(
          (i) => i.category === "frame" && i.visualKey === frameKey
        );
        if (!shopItem) {
          return NextResponse.json({ error: "Moldura não encontrada." }, { status: 404 });
        }
        const owns = await prisma.userShopPurchase.findUnique({
          where: { userId_itemId: { userId: user.id, itemId: shopItem.id } },
          select: { id: true },
        });
        if (!owns) {
          return NextResponse.json(
            { error: "Compre esta moldura antes de equipá-la." },
            { status: 403 }
          );
        }
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { equippedFrame: frameKey },
      });

      revalidatePath("/shop");
      revalidatePath("/profile");
      revalidatePath("/leaderboard");
      revalidatePath("/community");
      revalidatePath(`/u/${user.username}`);

      return NextResponse.json({ equippedFrame: frameKey });
    }

    if (action === "TOGGLE_DESK_ITEM") {
      const deskKey = typeof body?.deskKey === "string" ? body.deskKey.trim() : "";
      if (!VALID_DESK_KEYS.has(deskKey)) {
        return NextResponse.json({ error: "Item de mesa inválido." }, { status: 400 });
      }
      const shopItem = SHOP_ITEMS.find(
        (i) => i.category === "desk" && i.visualKey === deskKey
      );
      if (!shopItem) {
        return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
      }
      const owns = await prisma.userShopPurchase.findUnique({
        where: { userId_itemId: { userId: user.id, itemId: shopItem.id } },
        select: { id: true },
      });
      if (!owns) {
        return NextResponse.json(
          { error: "Compre este item antes de colocá-lo na sua mesa 2D." },
          { status: 403 }
        );
      }

      const current = new Set(parseEquippedDeskItems(user.equippedDeskItems));
      if (current.has(deskKey)) current.delete(deskKey);
      else current.add(deskKey);

      const nextList = Array.from(current);
      await prisma.user.update({
        where: { id: user.id },
        data: { equippedDeskItems: JSON.stringify(nextList) },
      });

      revalidatePath("/shop");
      revalidatePath("/office");
      revalidatePath("/");

      return NextResponse.json({ equippedDeskItems: nextList });
    }

    if (action !== "BUY") {
      return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
    }

    const itemId = typeof body?.itemId === "string" ? body.itemId.trim() : "";
    const item = getShopItemById(itemId);
    if (!item) {
      return NextResponse.json({ error: "Item não encontrado na loja." }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (item.category === "consumable") {
        if (item.id === "streak-freeze") {
          const maxStack = item.maxStack ?? 3;
          const updated = await tx.user.updateMany({
            where: {
              id: user.id,
              coins: { gte: item.price },
              streakFreezes: { lt: maxStack },
            },
            data: {
              coins: { decrement: item.price },
              streakFreezes: { increment: 1 },
            },
          });
          if (updated.count !== 1) {
            const fresh = await tx.user.findUnique({ where: { id: user.id } });
            if (fresh && fresh.streakFreezes >= maxStack) {
              return { error: `Você já tem o máximo de ${maxStack} Congelamentos guardados!`, status: 400 };
            }
            return { error: "DevCoins insuficientes para esta compra.", status: 400 };
          }
        } else if (item.id === "streak-freeze-pack") {
          const maxStack = item.maxStack ?? 3;
          const updated = await tx.user.updateMany({
            where: {
              id: user.id,
              coins: { gte: item.price },
              streakFreezes: { lte: maxStack - 2 },
            },
            data: {
              coins: { decrement: item.price },
              streakFreezes: { increment: 2 },
            },
          });
          if (updated.count !== 1) {
            const fresh = await tx.user.findUnique({ where: { id: user.id } });
            if (fresh && fresh.streakFreezes > maxStack - 2) {
              return {
                error: `Espaço insuficiente: o pacote adiciona +2 Freezes (máx. ${maxStack} guardados).`,
                status: 400,
              };
            }
            return { error: "DevCoins insuficientes para esta compra.", status: 400 };
          }
        } else if (item.id === "life-plus-1") {
          const updated = await tx.user.updateMany({
            where: {
              id: user.id,
              coins: { gte: item.price },
              lives: { lt: user.maxLives },
            },
            data: {
              coins: { decrement: item.price },
              lives: { increment: 1 },
            },
          });
          if (updated.count !== 1) {
            const fresh = await tx.user.findUnique({ where: { id: user.id } });
            if (fresh && fresh.lives >= fresh.maxLives) {
              return { error: "Suas vidas já estão cheias (5/5)!", status: 400 };
            }
            return { error: "DevCoins insuficientes para esta compra.", status: 400 };
          }
        } else if (item.id === "life-full") {
          const updated = await tx.user.updateMany({
            where: {
              id: user.id,
              coins: { gte: item.price },
              lives: { lt: user.maxLives },
            },
            data: {
              coins: { decrement: item.price },
              lives: user.maxLives,
              lastLifeRest: new Date(),
            },
          });
          if (updated.count !== 1) {
            const fresh = await tx.user.findUnique({ where: { id: user.id } });
            if (fresh && fresh.lives >= fresh.maxLives) {
              return { error: "Suas vidas já estão cheias (5/5)!", status: 400 };
            }
            return { error: "DevCoins insuficientes para esta compra.", status: 400 };
          }
        }

        const fresh = await tx.user.findUnique({ where: { id: user.id } });
        return { ok: true as const, user: fresh };
      }

      // Itens permanentes (desk / frame): verifica duplicidade e debita atomicamente
      const inserted = await tx.userShopPurchase.createMany({
        data: [{ userId: user.id, itemId: item.id, pricePaid: item.price }],
        skipDuplicates: true,
      });
      if (inserted.count !== 1) {
        return { error: "Você já possui este item!", status: 409 };
      }

      const debited = await tx.user.updateMany({
        where: { id: user.id, coins: { gte: item.price } },
        data: { coins: { decrement: item.price } },
      });
      if (debited.count !== 1) {
        // Reverte a compra dentro da transação lançando erro tratado
        throw new Error("INSUFFICIENT_COINS");
      }

      // Equipa automaticamente o item recém-comprado!
      const freshBeforeEquip = await tx.user.findUnique({ where: { id: user.id } });
      if (item.category === "frame" && item.visualKey) {
        await tx.user.update({
          where: { id: user.id },
          data: { equippedFrame: item.visualKey },
        });
      } else if (item.category === "desk" && item.visualKey && freshBeforeEquip) {
        const nextDesk = Array.from(
          new Set([...parseEquippedDeskItems(freshBeforeEquip.equippedDeskItems), item.visualKey])
        );
        await tx.user.update({
          where: { id: user.id },
          data: { equippedDeskItems: JSON.stringify(nextDesk) },
        });
      } else if (item.category === "title" && item.titleLabel) {
        await tx.user.update({
          where: { id: user.id },
          data: { title: item.titleLabel },
        });
      }

      const fresh = await tx.user.findUnique({ where: { id: user.id } });
      return { ok: true as const, user: fresh };
    }).catch((err: unknown) => {
      if (err instanceof Error && err.message === "INSUFFICIENT_COINS") {
        return { error: "DevCoins insuficientes para esta compra.", status: 400 };
      }
      throw err;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    revalidatePath("/shop");
    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");

    return NextResponse.json({
      purchased: true,
      itemId: item.id,
      coins: result.user?.coins ?? 0,
      streakFreezes: result.user?.streakFreezes ?? 0,
      lives: result.user?.lives ?? user.lives,
      maxLives: result.user?.maxLives ?? user.maxLives,
      equippedFrame: result.user?.equippedFrame ?? null,
      equippedTitle: result.user?.title ?? user.title,
      equippedDeskItems: parseEquippedDeskItems(result.user?.equippedDeskItems),
    });
  } catch (error) {
    console.error("Erro em POST /api/shop:", error);
    return NextResponse.json({ error: "Erro ao processar compra." }, { status: 500 });
  }
}
