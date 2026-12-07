/** A post is public when published (or scheduled and due) and not deleted. Evaluated by the database clock on every query. */
export const LIVE = `p.deleted_at is null and p.status in ('published','scheduled') and coalesce(p.published_at, p.scheduled_at) <= now()`;
