import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  revalidatePath("/");
  const response = NextResponse.json({ loggedOut: true });
  clearSessionCookie(response);
  return response;
}
