# Admin guide (for the website owner)

Sign in at `https://your-site/admin`.

## Roles
| Role | Can do |
|---|---|
| Super Admin | Everything, including users, activity log, analytics/integration settings, full backup. |
| Content Editor | Pages, navigation, settings (not integrations), blog (write and publish), media, enquiries, redirects. |
| Blog Author | Write and save their own blog drafts and upload images. Cannot publish. |

## Edit a page
1. **Pages** > choose a page. Sections are listed top to bottom exactly as visitors see them.
2. Open a section to edit. Small blue tags beside each field say which part of the website it controls.
3. Switch a section off with **Show**, drag the handle to reorder, use **Add section** to add one.
4. **Save draft** keeps your work private. The preview on the right (or the Preview button on small screens) shows the draft.
5. **Publish** makes it live. The page list shows "Unpublished changes" until you do.
6. **Versions** tab restores an earlier published version into your draft.

Tips: in headlines wrap a word in `*stars*` to colour it blue. Write `{{phone}}`, `{{email}}` or `{{company}}` inside text and it always shows the current value from Settings.

## Settings, navigation, redirects
These go live as soon as you press Save. Settings groups: company/logo, contact and hours, social links, header button, footer, default SEO, analytics (Super Admin), booking form delivery (Super Admin). Navigation supports dropdowns: add sub-items under an item. Add a redirect whenever you change a page address.

## Blog
1. **Blog Posts > New post**. Write in the editor. Paste from Word, Google Docs or ChatGPT: headings, bold/italic, links, lists, tables and images are kept and formatting noise is removed. Use the clipboard button for plain-text paste.
2. Right panel: **Post** (slug, excerpt, category, tags, author, featured image, schedule), **SEO** (search and share previews, checks), **Outline**, **History**.
3. **Save draft**, **Publish**, or pick a date and press **Schedule** (the post goes live by itself).
4. **Unpublish**, **Archive** and **Trash** are in the post list and editor. Trash can be restored.
5. Autosave keeps a recovery copy every 25 seconds and never changes a live article.

The 6 articles imported from the old site contain only the short summary text and are hidden from search engines. Write the full articles, untick "Hide from search engines" in each SEO tab, then they are indexable.

## Media library
Upload by button or drag and drop (JPG, PNG, WebP, AVIF, GIF, SVG, PDF, up to 10 MB). Select a file to edit its title, alt text, caption and folder, copy its link, or **Replace** it (same address, so everywhere it is used updates). A file used on a page or post cannot be deleted; the panel lists where it is used.

## Enquiries
Every booking form submission appears under **Enquiries** with name, phone, email, device, message, source page and campaign (UTM) data. Set the status, add internal notes, filter by date/status/search, export CSV. Set an email address and/or webhook in Settings > Booking form delivery to be notified.

## Analytics
Settings > Analytics: enter GA4, Tag Manager, Meta Pixel or Google Ads IDs. Scripts load only after a visitor accepts cookies. If a Tag Manager ID is set, only Tag Manager is loaded (configure GA4/Pixel inside it) so events are not counted twice. The booking form sends a `generate_lead` event once per submission.

## Animated graphic in page headers
Every inner page header (Services, How It Works, Why Us, Blog, Contact) has an **Animated graphic** setting in its first section:
- **Orbit of devices**: device icons circling a repair badge (Services).
- **Floating cards**: the highlight items float as trust cards (Why Us).
- **Step path**: steps light up one after another; type the step names in *Graphic labels* (How It Works).
- **Latest blog articles**: your newest published posts as floating cards, updated automatically (Blog).
- **Contact cards**: WhatsApp, call, email and map cards; the links come from Settings (Contact).
- **None**: text only.
All graphics stop moving for visitors who have "reduce motion" turned on.
