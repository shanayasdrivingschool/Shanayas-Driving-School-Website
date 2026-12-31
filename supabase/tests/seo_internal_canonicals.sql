-- PostgreSQL 17 regression test; transactional and rolls back all edits.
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

do $$
declare target uuid; candidate text;
begin
 select id into target from public.blog_posts order by id limit 1;
 foreach candidate in array array['/courses/defensive-driving-course/','/','https://example.com/guide/'] loop
  update public.blog_posts set canonical_path=candidate where id=target;
  if (select canonical_url from public.blog_posts where id=target) <> (case when left(candidate,1)='/' then 'https://www.shanayasdrivingschool.com'||candidate else candidate end) then raise exception 'Canonical expansion failed'; end if;
 end loop;
 foreach candidate in array array['//example.com/','javascript:alert(1)','https://user:password@example.com/','/a#fragment','/a b','/a\b'] loop
  begin
   update public.blog_posts set canonical_path=candidate where id=target;
   raise exception 'Unsafe canonical accepted: %', candidate;
  exception when check_violation then null;
  end;
 end loop;
end $$;
rollback;
select 'Canonical migration and rollback checks passed' as result;
