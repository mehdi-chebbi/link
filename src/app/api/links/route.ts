import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

async function ensureAuth(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

// GET /api/links?groupId=X — get links for a group (public, for click tracking use)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get("groupId");

    let result;
    if (groupId) {
      result = await query(
        `SELECT * FROM links WHERE group_id = $1 ORDER BY "order" ASC, id ASC`,
        [groupId]
      );
    } else {
      result = await query(
        `SELECT * FROM links ORDER BY "order" ASC, id ASC`
      );
    }

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("GET links error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

// POST /api/links — create a new link (admin only)
export async function POST(request: NextRequest) {
  const admin = await ensureAuth(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title, url, icon, groupId } = await request.json();

    if (!title || !url || !groupId) {
      return NextResponse.json(
        { error: "Title, URL, and groupId are required" },
        { status: 400 }
      );
    }

    const maxOrder = await query(
      `SELECT COALESCE(MAX("order"), -1) + 1 as next_order FROM links WHERE group_id = $1`,
      [groupId]
    );
    const nextOrder = maxOrder.rows[0].next_order;

    const result = await query(
      `INSERT INTO links (title, url, icon, group_id, "order") VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [title.trim(), url.trim(), icon || "", groupId, nextOrder]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("POST link error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
