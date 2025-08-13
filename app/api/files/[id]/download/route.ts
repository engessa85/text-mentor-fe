import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check if Flask backend is configured
    const flaskBackendUrl = process.env.FLASK_BACKEND_URL

    if (flaskBackendUrl && flaskBackendUrl !== "http://localhost:5000") {
      // Try to connect to Flask backend
      try {
        const response = await fetch(`${flaskBackendUrl}/files/${params.id}/download`)

        if (response.ok) {
          const blob = await response.blob()
          return new NextResponse(blob, {
            headers: {
              "Content-Type": response.headers.get("Content-Type") || "application/octet-stream",
              "Content-Disposition": response.headers.get("Content-Disposition") || "attachment",
            },
          })
        }
      } catch (fetchError) {
        console.error("Flask backend connection failed:", fetchError)
        // Fall through to mock response
      }
    }

    // Mock download response for development
    return NextResponse.json({ error: "Download not available in demo mode" }, { status: 400 })
  } catch (error) {
    console.error("Download error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
