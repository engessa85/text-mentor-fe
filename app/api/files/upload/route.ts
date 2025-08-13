// import { type NextRequest, NextResponse } from "next/server";

// export async function POST(request: NextRequest) {
//   try {
//     const formData = await request.formData();
//     const file = formData.get("file") as File;

//     if (!file) {
//       return NextResponse.json({ error: "No file provided" }, { status: 400 });
//     }

//     // Check if Flask backend is configured
//     const flaskBackendUrl = process.env.FLASK_BACKEND_URL;

//     if (flaskBackendUrl && flaskBackendUrl !== "http://localhost:5000") {
//       // Try to connect to Flask backend
//       try {
//         const response = await fetch(`${flaskBackendUrl}/files/upload`, {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//           body: formData,
//         });

//         if (response.ok) {
//           const data = await response.json();
//           return NextResponse.json(data);
//         }
//       } catch (fetchError) {
//         console.error("Flask backend connection failed:", fetchError);
//         // Fall through to mock response
//       }
//     }
//   } catch (error) {
//     console.error("Upload error:", error);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }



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

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const token = formData.get("access_token") as string | null;

    if (!file || !token) {
      return NextResponse.json(
        { error: "Missing file or access token" },
        { status: 400 }
      );
    }

    // Forward the file to Flask backend using FormData and Bearer token
    const flaskFormData = new FormData();
    flaskFormData.append("file", file);

    const response = await fetch(`${flaskBackendUrl}/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: flaskFormData,
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data);
    } else {
      return NextResponse.json(
        { error: "Failed to upload file to Flask" },
        { status: response.status }
      );
    }
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
