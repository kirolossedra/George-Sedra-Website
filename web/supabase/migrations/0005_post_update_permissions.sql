-- Allow the trusted posts function to update text and photo.
grant update (body, photo_base64) on table public.gs_posts to service_role;
