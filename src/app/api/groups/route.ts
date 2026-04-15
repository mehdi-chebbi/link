import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

async function ensureAuth(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

let dbInitialized = false;
async function ensureDb() {
  if (!dbInitialized) {
    const { initDb } = await import("@/lib/db");
    await initDb();
    dbInitialized = true;
  }
}

// GET /api/groups — list all groups with their links (public)
export async function GET() {
  await ensureDb();

  try {
    const result = await query(
      `SELECT * FROM "groups" ORDER BY "order" ASC, id ASC`
    );

    const groups = result.rows;

    if (groups.length === 0) return NextResponse.json([]);

    const groupIds = groups.map((g: { id: number }) => g.id);
    const linksResult = await query(
      `SELECT * FROM links WHERE group_id = ANY($1) ORDER BY "order" ASC, id ASC`,
      [groupIds]
    );

    const linksByGroup: Record<number, typeof linksResult.rows> = {};
    for (const link of linksResult.rows) {
      const gid = link.group_id;
      if (!linksByGroup[gid]) linksByGroup[gid] = [];
      linksByGroup[gid].push(link);
    }

    const withLinks = groups.map((g: { id: number }) => ({
      ...g,
      links: linksByGroup[g.id] || [],
    }));

    return NextResponse.json(withLinks);
  } catch (error) {
    console.error("GET groups error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

// POST /api/groups — create a new group (admin only)
export async function POST(request: NextRequest) {
  await ensureDb();

  const admin = await ensureAuth(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name } = await request.json();

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Get the max order to place new group at the end
    const maxOrder = await query(
      `SELECT COALESCE(MAX("order"), -1) + 1 as next_order FROM "groups"`
    );
    const nextOrder = maxOrder.rows[0].next_order;

    const result = await query(
      `INSERT INTO "groups" (name, "order") VALUES ($1, $2) RETURNING *`,
      [name.trim(), nextOrder]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("POST group error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
