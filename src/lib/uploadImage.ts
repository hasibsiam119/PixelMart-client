// Uploads a profile image to our own API route and returns the hosted URL.

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("image", file)

  let response: Response

  try {
    response = await fetch("/auth/upload-image", {
      method: "POST",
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
