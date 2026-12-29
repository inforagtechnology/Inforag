import { isSupabaseConfigured, supabase } from "./supabase.js";

const LEGACY_POST_FIELDS = "id, title, slug, excerpt, content, image_url, created_at, published";
const EXTENDED_POST_FIELDS =
  "id, title, slug, excerpt, content, image_url, created_at, updated_at, published, status, scheduled_at, published_at, category, author, featured, cover_alt, keywords, faqs, schema_json, cta, meta_title, meta_description, canonical_url, reading_time_override";

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  return supabase;
}

export async function getCurrentUserBlogAdminStatus() {
  const client = requireSupabase();
  const { data, error } = await client.rpc("is_blog_admin");
  if (error) throw error;
  return data === true;
}

export async function getPublishedPosts() {
  const client = requireSupabase();
  let { data, error } = await client
    .from("blog_posts")
    .select(EXTENDED_POST_FIELDS)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error && /column .* does not exist/i.test(error.message)) {
    const legacy = await client
      .from("blog_posts")
      .select(LEGACY_POST_FIELDS)
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (legacy.error) throw legacy.error;
    return legacy.data || [];
  }
  if (error) throw error;
  return data || [];
}

export async function getPublishedPost(slug) {
  const client = requireSupabase();
  let { data, error } = await client
    .from("blog_posts")
    .select(EXTENDED_POST_FIELDS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error && /column .* does not exist/i.test(error.message)) {
    const legacy = await client
      .from("blog_posts")
      .select(LEGACY_POST_FIELDS)
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (legacy.error) throw legacy.error;
    return legacy.data;
  }
  if (error) throw error;
  return data;
}

export async function getAllPosts() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("blog_posts")
    .select(LEGACY_POST_FIELDS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createPost({ title, slug, excerpt, content, image, published }) {
  const client = requireSupabase();
  const safeFileName = image.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const imagePath = `${crypto.randomUUID()}-${safeFileName}`;
  const { error: uploadError } = await client.storage
    .from("blog-images")
    .upload(imagePath, image, { contentType: image.type, upsert: false });

  if (uploadError) throw new Error(`Cover image upload failed: ${uploadError.message}`);

  const { data: imageData } = client.storage.from("blog-images").getPublicUrl(imagePath);
  const { data, error } = await client
    .from("blog_posts")
    .insert({
      title,
      slug,
      excerpt,
      content,
      image_url: imageData.publicUrl,
      image_path: imagePath,
      published,
    })
    .select(LEGACY_POST_FIELDS)
    .single();

  if (error) {
    await client.storage.from("blog-images").remove([imagePath]);
    throw new Error(`Saving the post failed: ${error.message}`);
  }
  return data;
}

export async function setPostPublished(id, published) {
  const client = requireSupabase();
  const { error } = await client.from("blog_posts").update({ published }).eq("id", id);
  if (error) throw error;
}
