import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/db";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("solvea_session")?.value;

    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    const result = getSessionUser(token);
    if (!result) {
      const response = NextResponse.json({ authenticated: false });
      response.cookies.set("solvea_session", "", {
        httpOnly: true,
        path: "/",
        expires: new Date(0),
      });
      return response;
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
      },
      data: result.userData,
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
