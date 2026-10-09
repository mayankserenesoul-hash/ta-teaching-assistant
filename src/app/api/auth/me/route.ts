import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { dbConfigured } from "@/lib/db";

export async function GET() {
  if (!dbConfigured()) {
    return NextResponse.json({ ok: true, user: null, accounts: false });
  }
  try {
    const user = await getCurrentUser();
    return NextResponse.json(
      { ok: true, user, accounts: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ ok: true, user: null, accounts: true });
  }
}
