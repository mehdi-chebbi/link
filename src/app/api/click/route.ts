import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

let dbInitialized = false;
async function ensureDb() {
  if (!dbInitialized) {
    const { initDb } = await import("@/lib/db");
    await initDb();
    dbInitialized = true;
  }
}

// POST /api/click — track a link click
export async function POST(request: NextRequest) {
  await ensureDb();

  try {
    const { linkId } = await request.json();

    if (!linkId) {
      return NextResponse.json({ error: "Link ID is required" }, { status: 400 });
    }

    await query(`UPDATE links SET clicks = clicks + 1 WHERE id = $1`, [linkId]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Click tracking error:", error);
    // Don't fail the user experience for tracking errors
    return NextResponse.json({ success: true }, { status: 200 });
  }
}
