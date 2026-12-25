// Uploads a profile image to our own API route and returns the hosted URL.
import { getAuthToken } from "@/lib/api"

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("image", file)

  const token = await getAuthToken()
  if (!token) {
    throw new Error("Please log in to upload an image.")
  }

  let response: Response

  try {
    response = await fetch("/auth/upload-image", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
  } catch {
    throw new Error(
      "Could not upload the image. Please check your connection and try again."
    )
  }

  // The route returns JSON ({ url } or { error }), but stay safe if it does not.
  let data: { url?: string; error?: string } | null = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok || !data?.url) {
    throw new Error(
      data?.error ||
        `Image upload failed (status ${response.status}). Please try again.`
    )
  }

  return data.url
}
