comment on column public.projects.preview_url is 'Path of the preview image inside the project-previews storage bucket.';

create policy "Anyone can view project previews" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'project-previews');