-- Restrict EXECUTE on SECURITY DEFINER functions to authenticated only
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon;

-- Storage: complaint-images bucket policies
-- Any authenticated user can upload into their own folder (folder name = user id)
CREATE POLICY "Users upload own complaint images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'complaint-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users read own complaint images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'complaint-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Admins read all complaint images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'complaint-images' AND public.has_role(auth.uid(), 'admin'));