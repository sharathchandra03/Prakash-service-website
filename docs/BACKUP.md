# Backups and recovery

## What protects content from accidents
| Mistake | How to recover |
|---|---|
| Bad edit to a page | Admin > Pages > (page) > **Versions**: every publish stores a snapshot. Restore loads it into the draft; publish when happy. |
| Unpublished changes you do not want | **Discard unpublished changes** on the page editor. |
| Deleted a page section | Not live until you publish. Restore from Versions after publishing. |
| Bad blog edit | Post editor > **History**: up to 50 saves per post, plus a recovery copy every 25 s. |
| Browser crashed while writing | Reopen the post. A banner offers the recovered text. |
| Deleted a blog post | Blog Posts > **Trash** > Restore. Only a Super Admin can delete forever. |
| Deleted a media file | Files in use cannot be deleted. Deleted files are soft-deleted in the database. |

## Full backups (do these)
1. **Database backup (complete).** Use your provider's automated backups (Render and Neon both offer them) and also take a manual dump before big changes:
   `pg_dump "$DATABASE_URL" --format=custom --file=backup-$(date +%F).dump`
   Restore: `pg_restore --clean --no-owner -d "$DATABASE_URL" backup.dump`
2. **Content export (readable).** Admin > Users page owner: open `/api/admin/export` while signed in as Super Admin. Downloads JSON with pages, sections, settings, menus, posts, taxonomy and redirects. It contains no passwords and no image files.
3. **Media** is inside the database, so the dump includes it.

Keep dumps off the server (cloud drive). Test a restore on a copy at least once.
