import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser, saveUserData, FullUserData } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("solvea_session")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessionResult = getSessionUser(token);
    if (!sessionResult) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const body = (await req.json()) as FullUserData;
    if (!body || !body.user) {
      return NextResponse.json({ error: "Invalid user data payload" }, { status: 400 });
    }

    // Force user email and profile alignment with database user record
    const updatedData: FullUserData = {
      ...body,
      user: {
        ...body.user,
        email: sessionResult.user.email,
        name: body.user.name || sessionResult.user.name,
      },
    };

    saveUserData(sessionResult.user.id, updatedData);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save user state error:", error);
    return NextResponse.json({ error: "Internal server error while saving state" }, { status: 500 });
  }
}
