begin;

alter table public.blog_posts add column if not exists published_seo_context jsonb not null default '{}';
alter table public.blog_posts add column if not exists seo_options jsonb not null default '{"synonyms":"","relatedKeyphrases":[],"cornerstone":false,"inclusiveLanguage":false,"pageType":"WebPage"}';
alter table public.blog_posts drop constraint if exists blog_posts_schema_type_check;
alter table public.blog_posts add constraint blog_posts_schema_type_check check (schema_type in ('Article','BlogPosting','NewsArticle','TechArticle'));
alter table public.blog_posts drop constraint if exists blog_posts_robots_check;
alter table public.blog_posts add constraint blog_posts_robots_check check (robots in ('index, follow','index, nofollow','noindex, follow','noindex, nofollow'));
alter table public.blog_posts add constraint blog_posts_seo_options_object check (jsonb_typeof(seo_options) = 'object');
create index if not exists blog_posts_normalized_focus on public.blog_posts (lower(regexp_replace(btrim(focus_keyword), '\s+', ' ', 'g')));

create table public.seo_settings (
  id boolean primary key default true check (id),
  settings jsonb not null check (jsonb_typeof(settings) = 'object'),
  updated_at timestamptz not null default now()
);
insert into public.seo_settings (settings) values ('{"siteName":"Shanaya''s Driving School","siteUrl":"https://www.shanayasdrivingschool.com","titleTemplate":"%%title%% %%sep%% %%sitename%%","separator":"|","identityType":"Organization","identityName":"Shanaya''s Driving School","logoUrl":"","socialProfiles":[],"defaultOgImage":""}');

-- Code-authored pages retain their body in source control. This registry stores
-- a build inventory and editable metadata; publishing only exposes metadata.
create table public.seo_pages (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (path ~ '^/' and path !~ '^//' and path !~ '[?#]'),
  title text not null,
  html text not null,
  locale text not null default 'en_CA',
  fields jsonb not null check (jsonb_typeof(fields) = 'object'),
  published_seo_context jsonb not null default '{}',
  source_fields jsonb not null check (jsonb_typeof(source_fields) = 'object'),
  inventory_at timestamptz not null,
  updated_at timestamptz not null default now()
);
create table public.public_seo_pages (
  page_id uuid primary key references public.seo_pages(id) on delete cascade,
  path text not null unique,
  metadata jsonb not null check (jsonb_typeof(metadata) = 'object'),
  updated_at timestamptz not null default now()
);
create table public.seo_analysis_cache (
  document_key text not null,
  scope text not null check (scope in ('draft','published')),
  fingerprint text not null,
  result jsonb not null check (jsonb_typeof(result) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (document_key, scope)
);

alter table public.seo_settings enable row level security;
alter table public.seo_pages enable row level security;
alter table public.public_seo_pages enable row level security;
alter table public.seo_analysis_cache enable row level security;
create policy "Editors manage SEO defaults" on public.seo_settings for all to authenticated using ((select public.is_admin_user()) or (select public.is_seo_user())) with check ((select public.is_admin_user()) or (select public.is_seo_user()));
create policy "Editors manage SEO pages" on public.seo_pages for all to authenticated using ((select public.is_admin_user()) or (select public.is_seo_user())) with check ((select public.is_admin_user()) or (select public.is_seo_user()));
create policy "Editors manage SEO analyses" on public.seo_analysis_cache for all to authenticated using ((select public.is_admin_user()) or (select public.is_seo_user())) with check ((select public.is_admin_user()) or (select public.is_seo_user()));
create policy "Published metadata is public" on public.public_seo_pages for select to anon, authenticated using (true);
revoke all on public.seo_settings, public.seo_pages, public.seo_analysis_cache, public.public_seo_pages from anon, authenticated;
grant select, insert, update, delete on public.seo_pages, public.seo_analysis_cache to authenticated;
grant select, update on public.seo_settings to authenticated;
grant select on public.public_seo_pages to anon, authenticated;
create trigger seo_settings_updated before update on public.seo_settings for each row execute function public.set_updated_at();
create trigger seo_pages_updated before update on public.seo_pages for each row execute function public.set_updated_at();
create trigger seo_analysis_updated before update on public.seo_analysis_cache for each row execute function public.set_updated_at();

-- A single transaction with optimistic locking: no partial bulk saves, and no
-- overwriting changes made by a second editor while this table was open.
create function public.save_seo_bulk(changes jsonb) returns void
language plpgsql security invoker set search_path = public as $$
declare item jsonb; affected integer;
begin
  if not (public.is_admin_user() or public.is_seo_user()) then raise exception 'SEO editor access required'; end if;
  if jsonb_typeof(changes) <> 'array' or jsonb_array_length(changes) > 500 then raise exception 'Send at most 500 changes'; end if;
  for item in select value from jsonb_array_elements(changes) loop
    if item->>'kind' = 'post' then
      update public.blog_posts set
        focus_keyword = item->>'focusKeyword', seo_title = item->>'seoTitle', meta_description = item->>'metaDescription',
        seo_options = jsonb_set(seo_options, '{cornerstone}', coalesce(item->'cornerstone','false'::jsonb)), updated_by = auth.uid()
      where id = (item->>'id')::uuid and updated_at = (item->>'updatedAt')::timestamptz;
    elsif item->>'kind' = 'page' then
      update public.seo_pages set fields = fields || jsonb_build_object(
        'focusKeyword', item->>'focusKeyword', 'seoTitle', item->>'seoTitle', 'metaDescription', item->>'metaDescription',
        'seoOptions', coalesce(fields->'seoOptions','{}'::jsonb) || jsonb_build_object('cornerstone',coalesce(item->'cornerstone','false'::jsonb)))
      where id = (item->>'id')::uuid and updated_at = (item->>'updatedAt')::timestamptz;
    else raise exception 'Unknown content kind'; end if;
    get diagnostics affected = row_count;
    if affected <> 1 then raise exception 'Content changed or was removed. Reload before saving. No changes were saved.'; end if;
  end loop;
end;
$$;
revoke all on function public.save_seo_bulk(jsonb) from public, anon;
grant execute on function public.save_seo_bulk(jsonb) to authenticated;

create function public.resolve_seo_metadata(fields jsonb, page_title text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare defaults jsonb; resolved_title text; result jsonb;
begin
  select settings into defaults from public.seo_settings where id;
  resolved_title := coalesce(nullif(btrim(fields->>'seoTitle'),''), defaults->>'titleTemplate');
  resolved_title := replace(replace(replace(resolved_title,'%%title%%',page_title),'%%sep%%',defaults->>'separator'),'%%sitename%%',defaults->>'siteName');
  result := fields || jsonb_build_object('seoTitle',resolved_title,
    'ogTitle',coalesce(nullif(fields->>'ogTitle',''),resolved_title),
    'ogDescription',coalesce(nullif(fields->>'ogDescription',''),fields->>'metaDescription'),
    'ogImageUrl',coalesce(nullif(fields->>'ogImageUrl',''),nullif(defaults->>'defaultOgImage',''),fields->>'coverImageUrl',''),
    'knowledgeGraph',jsonb_build_object('@type',defaults->>'identityType','name',defaults->>'identityName','logo',defaults->>'logoUrl','sameAs',defaults->'socialProfiles'));
  return result;
end;
$$;
revoke all on function public.resolve_seo_metadata(jsonb,text) from public, anon, authenticated;

-- Preserve all existing publication gates by wrapping the current publisher.
alter function public.publish_blog_post(uuid) rename to publish_blog_post_before_yoast;
revoke all on function public.publish_blog_post_before_yoast(uuid) from public, anon, authenticated;
create function public.publish_blog_post(target_post_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare published_snapshot_data jsonb; options jsonb; draft_fields jsonb;
begin
  published_snapshot_data := public.publish_blog_post_before_yoast(target_post_id);
  select seo_options, jsonb_build_object('seoTitle',seo_title,'ogTitle',og_title,'ogDescription',og_description,'ogImageUrl',og_image_url)
    into options,draft_fields from public.blog_posts where id = target_post_id;
  published_snapshot_data := public.resolve_seo_metadata(published_snapshot_data || draft_fields, published_snapshot_data->>'title') || jsonb_build_object('pageType',options->>'pageType');
  update public.public_blog_posts set snapshot = published_snapshot_data where blog_post_id = target_post_id;
  update public.blog_posts set published_snapshot = published_snapshot_data, published_seo_context = jsonb_build_object('focusKeyword',focus_keyword,'seoOptions',seo_options) where id = target_post_id;
  return published_snapshot_data;
end;
$$;
revoke all on function public.publish_blog_post(uuid) from public, anon;
grant execute on function public.publish_blog_post(uuid) to authenticated;

create function public.publish_seo_page(target_page_id uuid, expected_updated_at timestamptz) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare page public.seo_pages%rowtype; metadata jsonb; saved_revision timestamptz;
begin
  if not (public.is_admin_user() or public.is_seo_user()) then raise exception 'SEO editor access required'; end if;
  select * into page from public.seo_pages where id = target_page_id for update;
  if not found or page.updated_at <> expected_updated_at then raise exception 'Page changed. Save and reload before publishing.'; end if;
  if btrim(coalesce(page.fields->>'metaDescription','')) = '' then raise exception 'A meta description is required'; end if;
  if coalesce(page.fields->>'robots','') not in ('index, follow','index, nofollow','noindex, follow','noindex, nofollow') then raise exception 'Invalid robots directive'; end if;
  if coalesce(page.fields->>'canonicalPath','') ~ '[[:space:]<>"\\#]' or coalesce(page.fields->>'canonicalPath','') !~ '^(https://[A-Za-z0-9.-]+(:[0-9]+)?(/.*)?|/[^/].*|/|)$' then raise exception 'Invalid canonical URL'; end if;
  metadata := public.resolve_seo_metadata(page.fields, page.title) - 'focusKeyword' - 'seoOptions';
  metadata := jsonb_build_object('seoTitle',metadata->'seoTitle','metaDescription',metadata->'metaDescription',
    'canonicalPath',metadata->'canonicalPath','robots',metadata->'robots','ogTitle',metadata->'ogTitle',
    'ogDescription',metadata->'ogDescription','ogImageUrl',metadata->'ogImageUrl','schemaType',metadata->'schemaType',
    'knowledgeGraph',metadata->'knowledgeGraph','pageType',page.fields->'seoOptions'->>'pageType');
  update public.seo_pages set published_seo_context = jsonb_build_object('focusKeyword',page.fields->>'focusKeyword','seoOptions',page.fields->'seoOptions') where id = page.id returning updated_at into saved_revision;
  insert into public.public_seo_pages(page_id,path,metadata) values(page.id,page.path,metadata)
    on conflict(page_id) do update set metadata=excluded.metadata, path=excluded.path, updated_at=now();
  return saved_revision;
end;
$$;
revoke all on function public.publish_seo_page(uuid,timestamptz) from public, anon;
grant execute on function public.publish_seo_page(uuid,timestamptz) to authenticated;
commit;
