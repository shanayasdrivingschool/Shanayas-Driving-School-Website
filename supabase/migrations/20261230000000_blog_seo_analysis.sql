begin;

alter table public.blog_posts
  add column if not exists focus_keyword text not null default '' check (length(focus_keyword) <= 200),
  add column if not exists canonical_url text generated always as (
    case when btrim(canonical_path) = '' then null
      when canonical_path like '/blog/%' then 'https://www.shanayasdrivingschool.com' || canonical_path
      else canonical_path end
  ) stored,
  add column if not exists no_index boolean generated always as (robots like '%noindex%') stored;

-- Existing API clients keep using canonical_path and robots. Derived columns
-- provide the requested database names without two competing sources of truth.
-- NOT VALID preserves historical records; PostgreSQL enforces this for new writes.
alter table public.blog_posts add constraint blog_posts_safe_canonical
  check (canonical_path = '' or (
    canonical_path !~ '[[:space:]<>"\\]' and
    canonical_path !~ '#' and
    (canonical_path ~ '^/blog/[^/?#]+' or canonical_path ~ '^https://[A-Za-z0-9.-]+(:[0-9]+)?(/[^[:space:]]*)?$')
  )) not valid;

create or replace function public.publish_blog_post(target_post_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  post public.blog_posts%rowtype;
  first_published_at timestamptz;
  revision_at timestamptz := now();
  public_snapshot jsonb;
begin
  if not ((select public.is_admin_user()) or (select public.is_seo_user())) then
    raise exception 'You do not have permission to publish blog posts.';
  end if;

  select * into post
  from public.blog_posts
  where id = target_post_id
  for update;

  if not found then
    raise exception 'Blog post not found.';
  end if;

  if post.status not in ('approved', 'published') then
    raise exception 'Move the article to Approved before publishing.';
  end if;

  if post.readiness <> 'ready' then
    raise exception 'Mark the article Ready before publishing.';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(post.annotations) annotation
    where coalesce((annotation ->> 'resolved')::boolean, false) = false
  ) then
    raise exception 'Resolve every editorial annotation before publishing.';
  end if;

  if btrim(post.title) = '' or btrim(post.slug) = '' or btrim(post.category) = ''
    or btrim(post.excerpt) = '' or jsonb_array_length(post.content_blocks) = 0
    or btrim(post.meta_description) = '' or btrim(post.author_name) = '' then
    raise exception 'Required article, metadata, or authorship fields are incomplete.';
  end if;

  if btrim(post.cover_image_url) = '' or btrim(post.cover_image_alt) = '' then
    raise exception 'A cover image and alternative text are required before publishing.';
  end if;

  if post.review_required and (
    btrim(post.reviewer_name) = '' or btrim(post.review_scope) = '' or post.reviewed_at is null
  ) then
    raise exception 'The required reviewer, scope, and actual review date must be recorded.';
  end if;

  if post.published_at > revision_at then
    raise exception 'A publication date cannot be in the future. Publish when the article is available.';
  end if;

  first_published_at := coalesce(post.published_at, revision_at);
  public_snapshot := jsonb_build_object(
    'slug', post.slug,
    'title', post.title,
    'category', post.category,
    'excerpt', post.excerpt,
    'contentBlocks', post.content_blocks,
    'coverImageUrl', post.cover_image_url,
    'coverImageAlt', post.cover_image_alt,
    'coverImageCaption', post.cover_image_caption,
    'coverImageCredit', post.cover_image_credit,
    'seoTitle', post.seo_title,
    'metaDescription', post.meta_description,
    'canonicalPath', coalesce(nullif(btrim(post.canonical_path), ''), '/blog/' || post.slug || '/'),
    'ogTitle', coalesce(nullif(btrim(post.og_title), ''), nullif(btrim(post.seo_title), ''), post.title),
    'ogDescription', coalesce(nullif(btrim(post.og_description), ''), post.meta_description),
    'ogImageUrl', coalesce(nullif(btrim(post.og_image_url), ''), post.cover_image_url),
    'robots', post.robots,
    'schemaType', post.schema_type,
    'breadcrumbSchemaEnabled', post.breadcrumb_schema_enabled,
    'faqSchemaEnabled', post.faq_schema_enabled,
    'faqs', post.faqs,
    'relatedSlugs', post.related_slugs,
    'authorName', post.author_name,
    'reviewerName', post.reviewer_name,
    'reviewScope', post.review_scope,
    'reviewedAt', post.reviewed_at,
    'datePublished', first_published_at,
    'dateModified', revision_at
  );

  insert into public.public_blog_posts (
    blog_post_id, slug, snapshot, published_at, updated_at, published_by
  ) values (
    post.id, post.slug, public_snapshot, first_published_at, revision_at, auth.uid()
  )
  on conflict (blog_post_id) do update set
    slug = excluded.slug,
    snapshot = excluded.snapshot,
    published_at = excluded.published_at,
    updated_at = excluded.updated_at,
    published_by = excluded.published_by;

  update public.blog_posts set
    status = 'published',
    publication_state = 'publication_unverified',
    published_at = first_published_at,
    published_snapshot = public_snapshot,
    published_revision_at = revision_at,
    updated_by = auth.uid()
  where id = post.id;

  return public_snapshot;
end;
$$;

revoke all on function public.publish_blog_post(uuid) from public, anon;
grant execute on function public.publish_blog_post(uuid) to authenticated;


commit;
