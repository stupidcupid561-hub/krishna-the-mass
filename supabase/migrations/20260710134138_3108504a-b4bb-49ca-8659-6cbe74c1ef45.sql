
-- Restrict has_role SECURITY DEFINER function so authenticated users cannot call it directly.
-- RLS policies invoke it via the postgres owner, so revoking from authenticated/anon/public is safe.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;

-- Owner-scoped update/delete policies on complaint-images storage bucket
CREATE POLICY "Users update own complaint images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'complaint-images' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'complaint-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users delete own complaint images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'complaint-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Admins manage all complaint images update"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'complaint-images' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'complaint-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete all complaint images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'complaint-images' AND public.has_role(auth.uid(), 'admin'));
