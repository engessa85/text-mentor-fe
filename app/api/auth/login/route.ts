import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Check if Flask backend is configured
    const flaskBackendUrl = process.env.FLASK_BACKEND_URL;

    if (flaskBackendUrl) {
      // Try to connect to Flask backend;

      try {
        const response = await fetch(`${flaskBackendUrl}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        if (response.ok) {
          const data = await response.json();
          return NextResponse.json(data);
        } else {
          return NextResponse.json(
            { error: "Invalid credentials" },
            { status: 401 }
          );
        }
      } catch (fetchError) {
        console.error("Flask backend connection failed:", fetchError);
        // Fall through to mock authentication
      }
    }

    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
