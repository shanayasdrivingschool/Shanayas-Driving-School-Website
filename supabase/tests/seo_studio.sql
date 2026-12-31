-- Run after the SEO migrations on a disposable database with editor auth.
begin;
do $$
declare test_page_id uuid; test_post_id uuid; revision timestamptz; published jsonb; changes jsonb;
begin
  insert into public.seo_pages(path,title,html,fields,source_fields,inventory_at) values('/seo-test/','Test','<h1>Test</h1>',
    '{"seoTitle":"%%title%% %%sep%% %%sitename%%","metaDescription":"Description","focusKeyword":"private term","robots":"index, follow","seoOptions":{"cornerstone":true,"pageType":"AboutPage"}}','{}',now()) returning id,updated_at into test_page_id,revision;
  perform public.publish_seo_page(test_page_id,revision);
  select metadata into published from public.public_seo_pages where page_id=test_page_id;
  if published->>'seoTitle' <> 'Test | Shanaya''s Driving School' or published->>'pageType' <> 'AboutPage' then raise exception 'Page templates or schema did not publish'; end if;
  if published ? 'focusKeyword' or published ? 'seoOptions' then raise exception 'Private SEO context leaked'; end if;
  select updated_at into revision from public.seo_pages where id=test_page_id;
  changes := jsonb_build_array(jsonb_build_object('kind','page','id',test_page_id,'updatedAt',revision,'focusKeyword','new term','seoTitle','New draft','metaDescription','Draft description','cornerstone',false));
  perform public.save_seo_bulk(changes);
  if (select metadata->>'seoTitle' from public.public_seo_pages where page_id=test_page_id) <> 'Test | Shanaya''s Driving School' then raise exception 'Draft changes escaped'; end if;
  begin
    perform public.save_seo_bulk(changes);
    raise exception 'Stale writes accepted';
  exception when raise_exception then
    if sqlerrm not like 'Content changed or was removed%' then raise; end if;
  end;
  select updated_at into revision from public.seo_pages where id=test_page_id;
  changes := jsonb_build_array(jsonb_build_object('kind','page','id',test_page_id,'updatedAt',revision,'focusKeyword','rollback','seoTitle','Should roll back','metaDescription','Draft description','cornerstone',false),jsonb_build_object('kind','page','id',gen_random_uuid(),'updatedAt',revision));
  begin perform public.save_seo_bulk(changes); exception when raise_exception then null; end;
  if (select fields->>'seoTitle' from public.seo_pages where id=test_page_id) <> 'New draft' then raise exception 'Bulk save partially committed'; end if;
  insert into public.blog_posts(slug,title,status,readiness,category,excerpt,content_blocks,cover_image_url,cover_image_alt,meta_description,seo_title,focus_keyword,seo_options)
    values('studio-test','Studio test','approved','ready','Test','Summary','[{"id":"p","type":"paragraph","text":"Body"}]','/cover.webp','Cover','Description','%%title%% %%sep%% %%sitename%%','secret','{"cornerstone":true,"pageType":"WebPage"}') returning id into test_post_id;
  published := public.publish_blog_post(test_post_id);
  if published->>'seoTitle' <> 'Studio test | Shanaya''s Driving School' then raise exception 'Post title template not resolved'; end if;
  if published ? 'focusKeyword' or published ? 'seoOptions' then raise exception 'Private post data leaked'; end if;
  if (select published_seo_context->>'focusKeyword' from public.blog_posts where id=test_post_id) <> 'secret' then raise exception 'Published audit context missing'; end if;
  if has_table_privilege('anon','public.seo_pages','SELECT') or has_table_privilege('anon','public.seo_settings','SELECT') or has_table_privilege('anon','public.seo_analysis_cache','SELECT') then raise exception 'Anonymous access to private SEO data'; end if;
  if has_function_privilege('authenticated','public.publish_blog_post_before_yoast(uuid)','EXECUTE') then raise exception 'Publication wrapper bypass allowed'; end if;
end $$;
rollback;
