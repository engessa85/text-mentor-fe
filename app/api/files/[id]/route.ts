import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check if Flask backend is configured
    const flaskBackendUrl = process.env.FLASK_BACKEND_URL

    if (flaskBackendUrl && flaskBackendUrl !== "http://localhost:5000") {
      // Try to connect to Flask backend
      try {
        const response = await fetch(`${flaskBackendUrl}/files/${params.id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          return NextResponse.json({ success: true })
        }
      } catch (fetchError) {
        console.error("Flask backend connection failed:", fetchError)
        // Fall through to mock response
      }
    }

    // Mock delete response for development
    return NextResponse.json({ success: true, message: "File deleted successfully (mock)" })
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
