import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

async function ensureAuth(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

// POST /api/groups/reorder — reorder groups
export async function POST(request: NextRequest) {
  const admin = await ensureAuth(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { items } = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items array is required" },
        { status: 400 }
      );
    }

    for (const item of items) {
      await query(`UPDATE "groups" SET "order" = $1 WHERE id = $2`, [
        item.order,
        item.id,
      ]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reorder groups error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
