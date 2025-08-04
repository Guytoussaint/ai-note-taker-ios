import { supabase } from "./supabase"

export class StorageService {
  private readonly BUCKET_NAME = "recordings"

  // Upload audio file
  async uploadAudio(file: Blob, fileName: string): Promise<string> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("User not authenticated")
      }

      // Create user-specific path
      const filePath = `${user.id}/${fileName}`

      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      })

      if (error) {
        console.error("Upload error:", error)
        throw new Error("Failed to upload audio file")
      }

      // Get public URL
      const { data: urlData } = supabase.storage.from(this.BUCKET_NAME).getPublicUrl(data.path)

      return urlData.publicUrl
    } catch (error) {
      console.error("Storage upload failed:", error)
      throw new Error("Failed to upload audio file")
    }
  }

  // Delete audio file
  async deleteAudio(fileName: string): Promise<void> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("User not authenticated")
      }

      // Create user-specific path
      const filePath = `${user.id}/${fileName}`

      const { error } = await supabase.storage.from(this.BUCKET_NAME).remove([filePath])

      if (error) {
        console.error("Delete error:", error)
        throw new Error("Failed to delete audio file")
      }
    } catch (error) {
      console.error("Storage delete failed:", error)
      throw new Error("Failed to delete audio file")
    }
  }

  // Generate signed URL for private access
  async getSignedUrl(fileName: string, expiresIn = 3600): Promise<string> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("User not authenticated")
      }

      // Create user-specific path
      const filePath = `${user.id}/${fileName}`

      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).createSignedUrl(filePath, expiresIn)

      if (error) {
        console.error("Signed URL error:", error)
        throw new Error("Failed to generate signed URL")
      }

      return data.signedUrl
    } catch (error) {
      console.error("Storage signed URL failed:", error)
      throw new Error("Failed to generate signed URL")
    }
  }
}

export const storage = new StorageService()
