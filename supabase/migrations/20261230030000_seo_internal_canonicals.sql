begin;
-- Imported articles can intentionally point to a course or service page.
-- Keep scheme-relative URLs, credentials, fragments and unsafe characters blocked.
alter table public.blog_posts drop constraint blog_posts_safe_canonical;
alter table public.blog_posts add constraint blog_posts_safe_canonical check (
  canonical_path = '' or (
    canonical_path !~ '[[:space:]<>"\\]' and canonical_path !~ '#' and
    (canonical_path ~ '^/($|[^/?#][^?#]*$)' or
     canonical_path ~ '^https://[A-Za-z0-9.-]+(:[0-9]+)?(/[^[:space:]]*)?$')
  )
) not valid;
alter table public.blog_posts alter column canonical_url set expression as (
  case when btrim(canonical_path) = '' then null
    when left(canonical_path, 1) = '/' then 'https://www.shanayasdrivingschool.com' || canonical_path
    else canonical_path end
);
commit;
