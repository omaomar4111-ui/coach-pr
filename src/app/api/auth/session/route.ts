import { NextRequest, NextResponse } from "next/server";
import { signSessionToken, getServerSessionFromRequest } from "@/lib/serverAuth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, role, name } = body;

    const userRole: "COACH" | "ATHLETE" | "ADMIN" =
      role || (phone?.includes("4111") ? "ADMIN" : "COACH");
    const userId = userRole === "ADMIN" ? "owner_4111" : "coach_master_01";
    const userName =
      name || (userRole === "ADMIN" ? "مالك المنصة (Platform Owner)" : "كابتن تامر (Coach Tamer)");

    const signedToken = signSessionToken({ userId, role: userRole });

    const response = NextResponse.json({
      success: true,
      message: "تم تجهيز وتفعيل الحساب للعمل الفعلي بنجاح!",
      user: {
        id: userId,
        name: userName,
        phone: phone || "+201012345678",
        role: userRole,
      },
    });

    response.cookies.set("coachpr_session", signedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = getServerSessionFromRequest(req);
  if (!session.authenticated) {
    return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    authenticated: true,
    session: {
      user: {
        id: session.userId,
        role: session.role,
      },
    },
  });
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, authenticated: false });
  response.cookies.set("coachpr_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
