import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/*
GET /api/cron/daily
Triggered by Vercel Cron at 06:00 UTC (07:00 Algeria time). Verifies the
CRON_SECRET bearer token, then asks the backend to run the daily digest.
*/
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { message: "CRON_SECRET is not configured." },
      { status: 500 },
    );
  }

  const authorization = request.headers.get("authorization");
  if (authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URI;
  if (!backendUrl) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(`${backendUrl}/notifications/daily`, {
      method: "POST",
      headers: { "x-cron-secret": secret },
    });
    const payload = await response.json().catch(() => ({}));
    return NextResponse.json(payload, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error?.message || "Daily digest request failed." },
      { status: 502 },
    );
  }
}
