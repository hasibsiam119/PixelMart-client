import { NextResponse } from "next/server"

import { getAuthenticatedUserId } from "@/lib/server-auth"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

type ImgbbResponse = {
  success?: boolean
  data?: {
    url?: string
    display_url?: string
  }
  error?: {
    message?: string
  }
}

export async function POST(request: Request) {
  if (!(await getAuthenticatedUserId(request))) {
    return NextResponse.json(
      { error: "Please log in to upload an image." },
      { status: 401 }
    )
  }

  const apiKey = process.env.IMGBB_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: "Image upload is not configured on the server." },
      { status: 500 }
    )
  }

  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "Please choose an image to upload." },
      { status: 400 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get("image")

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please choose an image to upload." },
        { status: 400 }
      )
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG and WebP images are allowed." },
        { status: 400 }
      )
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The selected image is empty." },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 }
      )
    }

    // ImgBB accepts either a file or a base64 string in the "image" field.
    const imageBase64 = Buffer.from(await file.arrayBuffer()).toString("base64")

    const imgbbForm = new FormData()
    imgbbForm.append("image", imageBase64)
    imgbbForm.append("name", `pixelmart-profile-${Date.now()}`)

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: imgbbForm,
      }
    )

    const result = (await response.json()) as ImgbbResponse

    if (!response.ok || !result.success || !result.data?.url) {
      return NextResponse.json(
        {
          error:
            result.error?.message ||
            "ImgBB could not process this image. Please try again.",
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      url: result.data.url,
      displayUrl: result.data.display_url ?? result.data.url,
    })
  } catch {
    return NextResponse.json(
      { error: "Image upload failed. Please try again." },
      { status: 500 }
    )
  }
}