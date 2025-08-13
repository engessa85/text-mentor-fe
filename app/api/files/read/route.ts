import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, access_token } = body;

    const flaskBackendUrl = process.env.FLASK_BACKEND_URL;

    if (!id || !access_token) {
      return NextResponse.json({ error: "Missing file ID or token" }, { status: 400 });
    }

    const response = await fetch(`${flaskBackendUrl}/read-file/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.message || "Failed to read file" }, { status: response.status });
    }

    return NextResponse.json({ file: data });
  } catch (error) {
    console.error("Read file error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
