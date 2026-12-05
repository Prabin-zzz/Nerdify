import crypto from 'node:crypto'

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  )
}

export interface CloudinaryUploadResult {
  url: string
  publicId: string
  resourceType: string
  format: string
}

/**
 * Upload an image or GIF buffer directly to Cloudinary from a Route Handler.
 */
export async function uploadToCloudinary(
  fileBuffer: Buffer,
  mimeType: string
): Promise<CloudinaryUploadResult> {
  // MANUAL SETUP: Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary is not configured. Add credentials to .env.local.')
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'nerdify/posts'
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex')

  const base64Data = `data:${mimeType};base64,${fileBuffer.toString('base64')}`

  const formData = new FormData()
  formData.append('file', base64Data)
  formData.append('api_key', apiKey)
  formData.append('timestamp', String(timestamp))
  formData.append('folder', folder)
  formData.append('signature', signature)

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Cloudinary upload failed: ${errText}`)
  }

  const data = (await res.json()) as {
    secure_url: string
    public_id: string
    resource_type: string
    format: string
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    resourceType: data.resource_type,
    format: data.format,
  }
}
