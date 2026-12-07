-- Adds the animated hero graphic setting to existing page headers (draft and published copies).
-- Only fills the new keys when they are missing, so it never overwrites an admin's choice.
update page_sections s set
  draft = jsonb_build_object('visual', v.visual, 'visualItems', v.items::jsonb) || s.draft,
  published = case when s.published is null then null else jsonb_build_object('visual', v.visual, 'visualItems', v.items::jsonb) || s.published end
from pages p
join (values
  ('services', 'orbit', '[]'),
  ('how-it-works', 'path', '["Book or walk in","Free diagnosis","Repair & quality check","Pick up & pay"]'),
  ('why-us', 'stack', '[]'),
  ('blog', 'articles', '[]'),
  ('contact', 'channels', '[]')
) as v(slug, visual, items) on v.slug = p.slug
where s.page_id = p.id and s.type = 'page_hero';
