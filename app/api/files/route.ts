import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const flaskBackendUrl = process.env.FLASK_BACKEND_URL;
    if (!flaskBackendUrl) {
      return NextResponse.json(
        { error: "Flask backend URL is not configured" },
        { status: 500 }
      );
    }

    // Parse token from request body (or you can use headers if preferred)
    const body = await request.json();

    const token = body.access_token;

    if (!token) {
      return NextResponse.json(
        { error: "Missing access token" },
        { status: 401 }
      );
    }

    // Make GET request to Flask with Bearer token
    const response = await fetch(`${flaskBackendUrl}/my-files`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();

      return NextResponse.json(data);
    } else {
      return NextResponse.json(
        { error: "Failed to fetch files from Flask" },
        { status: response.status }
      );
    }
  } catch (error) {
    console.error("Error fetching files:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
