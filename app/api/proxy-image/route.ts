import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get("url")
  if (!url) {
    return new NextResponse("Missing url", { status: 400 })
  }
  try {
    const upstream = await fetch(url, {
      // Do not forward credentials
      cache: "no-store",
    })
    if (!upstream.ok) {
      return new NextResponse("Failed to fetch image", { status: upstream.status })
    }
    const contentType = upstream.headers.get("content-type") || "application/octet-stream"
    const arrayBuffer = await upstream.arrayBuffer()
    const response = new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
        // Allow canvas readback from same-origin
        "Access-Control-Allow-Origin": "*",
      },
    })
    return response
  } catch (e) {
    return new NextResponse("Error fetching image", { status: 500 })
  }
}


