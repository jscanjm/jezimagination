-- Optional structural seed. Everything here is marked is_demo = true and saved as a draft,
-- so it never appears on the public website. Use it to see how the admin lists look,
-- then delete it from the admin panel (or run the cleanup at the bottom).

insert into public.projects (title, slug, subtitle, category, tags, summary, status, is_demo, sort_order)
values
  ('[DEMO] Social media project', 'demo-social-media-project', 'Replace with a real project', 'Social Media Strategy', '{Strategy,Planning}', 'Demo entry — replace with a real case study.', 'draft', true, 1),
  ('[DEMO] Content project', 'demo-content-project', 'Replace with a real project', 'Content Creation', '{Video}', 'Demo entry — replace with a real case study.', 'draft', true, 2)
on conflict (slug) do nothing;

insert into public.journal_posts (title, slug, category, excerpt, body, status, is_demo)
values
  ('[DEMO] Journal entry', 'demo-journal-entry', 'Creative Notes', 'Demo entry — replace with a real article.', 'Write your article here using **Markdown**.', 'draft', true)
on conflict (slug) do nothing;

insert into public.products (title, slug, tagline, description, status, is_demo)
values
  ('[DEMO] Digital product', 'demo-digital-product', 'Replace with a real product', 'Demo entry — replace with a real product and its Lynk link.', 'draft', true)
on conflict (slug) do nothing;

-- Cleanup:
-- delete from public.projects where is_demo; delete from public.journal_posts where is_demo; delete from public.products where is_demo;
