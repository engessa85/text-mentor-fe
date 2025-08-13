import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Basic validation
    if (!email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
    }

    // Check if Flask backend is configured
    const flaskBackendUrl = process.env.FLASK_BACKEND_URL

    if (flaskBackendUrl) {
      // Try to connect to Flask backend
      try {
        const response = await fetch(`${flaskBackendUrl}/auth/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        })

        if (response.ok) {
          const data = await response.json()
          return NextResponse.json(data)
        } else {
          const errorData = await response.json()
          return NextResponse.json({ error: errorData.message || "Registration failed" }, { status: 400 })
        }
      } catch (fetchError) {
        console.error("Flask backend connection failed:", fetchError)
        // Fall through to mock authentication
      }
    }
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
