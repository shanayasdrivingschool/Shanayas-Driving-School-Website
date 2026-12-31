-- Run after the blog editor/publishing/SEO migrations against a disposable DB.
-- The harness supplies auth.uid() and is_admin_user()/is_seo_user() for an editor.
begin;
do $$
declare
  post_id uuid;
  saved public.blog_posts%rowtype;
  snapshot jsonb;
begin
  insert into public.blog_posts (slug, title, status, readiness, category, excerpt,
    content_blocks, cover_image_url, cover_image_alt, seo_title, meta_description,
    focus_keyword, canonical_path, robots)
  values ('seo-migration-test', 'Article headline', 'approved', 'ready', 'Test', 'Summary',
    '[{"id":"p","type":"paragraph","text":"Test body"}]', '/cover.webp', 'Cover',
    'Search title', 'Description', 'private keyphrase', '/blog/seo-migration-test/', 'noindex, follow')
  returning id into post_id;
  select * into saved from public.blog_posts where id = post_id;
  if saved.canonical_url <> 'https://www.shanayasdrivingschool.com/blog/seo-migration-test/' or not saved.no_index then
    raise exception 'Derived metadata columns do not match the editor values';
  end if;
  snapshot := public.publish_blog_post(post_id);
  if snapshot ->> 'ogTitle' <> 'Search title' or snapshot ->> 'robots' <> 'noindex, follow' then
    raise exception 'Published metadata or social fallback incorrect';
  end if;
  if snapshot ? 'focusKeyword' or snapshot ? 'focus_keyword' then
    raise exception 'Private analysis keyword leaked into public snapshot';
  end if;
  select * into saved from public.blog_posts where id = post_id;
  if saved.publication_state <> 'publication_unverified' then
    raise exception 'Publishing falsely claims live verification';
  end if;
  update public.blog_posts set robots = 'index, follow', canonical_path = '', focus_keyword = 'edited' where id = post_id;
  select * into saved from public.blog_posts where id = post_id;
  if saved.no_index or saved.canonical_url is not null or saved.focus_keyword <> 'edited' then
    raise exception 'Saved metadata failed to update';
  end if;
  if (select p.snapshot ->> 'robots' from public.public_blog_posts p where p.blog_post_id = post_id) <> 'noindex, follow' then
    raise exception 'Private draft change escaped into a public snapshot';
  end if;
  begin
    update public.blog_posts set canonical_path = 'javascript:alert(1)' where id = post_id;
    raise exception 'Unsafe canonical accepted';
  exception when check_violation then null;
  end;
  begin
    update public.blog_posts set canonical_path = 'https://user:password@example.com/' where id = post_id;
    raise exception 'Credential URL accepted';
  exception when check_violation then null;
  end;
  begin
    update public.blog_posts set slug = 'renamed-published-article' where id = post_id;
    raise exception 'Published slug changed';
  exception when raise_exception then
    if sqlerrm not like 'The slug of an existing published article is locked%' then raise; end if;
  end;
  update public.blog_posts set published_at = now() + interval '1 day' where id = post_id;
  begin
    perform public.publish_blog_post(post_id);
    raise exception 'Future-dated publication accepted';
  exception when raise_exception then
    if sqlerrm not like 'A publication date cannot be in the future%' then raise; end if;
  end;
end $$;
rollback;
