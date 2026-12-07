-- The highlight markers must open and close on the same line; the old headline split them across a line break.
update page_sections s set
  draft = jsonb_set(s.draft, '{headline}', '"Why *Prakash*\n*Service Center*?"'::jsonb) where s.type = 'page_hero' and s.draft->>'headline' = E'Why *Prakash\nService Center*?';
update page_sections s set
  published = jsonb_set(s.published, '{headline}', '"Why *Prakash*\n*Service Center*?"'::jsonb) where s.type = 'page_hero' and s.published->>'headline' = E'Why *Prakash\nService Center*?';
