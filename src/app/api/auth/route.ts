import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";
import { createToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  console.log("[AUTH] POST /api/auth — login attempt");

  try {
    const body = await request.json();
    const { username, password } = body;
    console.log("[AUTH] Received username:", username);

    if (!username || !password) {
      console.log("[AUTH] Missing username or password");
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    console.log("[AUTH] Querying database for user...");
    const result = await query(`SELECT * FROM admin WHERE username = $1`, [
      username,
    ]);
    console.log("[AUTH] Query returned", result.rows.length, "rows");

    if (result.rows.length === 0) {
      console.log("[AUTH] No user found");
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const admin = result.rows[0];
    console.log("[AUTH] User found, comparing password...");
    const isValid = await bcrypt.compare(password, admin.password_hash);
    console.log("[AUTH] Password valid:", isValid);

    if (!isValid) {
      console.log("[AUTH] Invalid password");
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    console.log("[AUTH] Creating JWT token...");
    const token = await createToken({ username: admin.username });

    // Use Secure only when request is actually over HTTPS
    const isSecure = request.headers.get("x-forwarded-proto") === "https" || request.nextUrl.protocol === "https:";
    console.log("[AUTH] Secure cookie:", isSecure, "| proto:", request.nextUrl.protocol, "| x-forwarded-proto:", request.headers.get("x-forwarded-proto"));

    const response = NextResponse.json({ success: true });
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    console.log("[AUTH] Login successful, cookie set");
    return response;
  } catch (error) {
    console.error("[AUTH] Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete("auth-token");
  return response;
}
