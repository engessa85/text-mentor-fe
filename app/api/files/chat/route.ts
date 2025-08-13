// src/app/api/chat/route.ts
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, message, access_token } = body;

    const flaskBackendUrl = process.env.FLASK_BACKEND_URL;

    if (!id || !message || !access_token) {
      return NextResponse.json(
        { error: "Missing file ID, message, or token" },
        { status: 400 }
      );
    }

    const response = await fetch(`${flaskBackendUrl}/process-message/${id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${access_token}`,
      },
      body: JSON.stringify({ id, message }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to get chat response" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
