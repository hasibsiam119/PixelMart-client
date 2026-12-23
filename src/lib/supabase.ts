import { createClient } from "@supabase/supabase-js"

// Browser client used only for uploading product files to a signed URL.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
