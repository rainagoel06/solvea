import { NextResponse } from "next/server";
import { getUserByEmail, createUser, createSession, getUserData } from "@/lib/db";
import { hashPassword, generateSessionToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 });
    }

    if (!email || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return NextResponse.json({ error: "Invalid email address format" }, { status: 400 });
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = getUserByEmail(normalizedEmail);
    if (existing) {
      return NextResponse.json({ error: "Email is already registered. Please log in instead." }, { status: 400 });
    }

    const { hash, salt } = hashPassword(password);
    const newUser = createUser(name.trim(), normalizedEmail, hash, salt);

    const token = generateSessionToken();
    createSession(newUser.id, token);

    const userData = getUserData(newUser.id);

    const response = NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
      data: userData,
    });

    response.cookies.set("solvea_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Internal server error during signup" }, { status: 500 });
  }
}
