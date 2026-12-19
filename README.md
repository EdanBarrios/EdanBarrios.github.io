# edanbarrios.github.io

Personal site, served by GitHub Pages at https://edanbarrios.github.io. GitHub builds it with
Jekyll on every push to `main`; there is nothing to install or build locally.

## Write a post

1. Add `_posts/YYYY-MM-DD-slug.md` with front matter:

   ```yaml
   ---
   title: "Post title"
   description: One sentence shown under the title and in the post list.
   math: true   # only if the post uses LaTeX ($$ ... $$ for display, \\( ... \\) inline)
   ---
   ```

2. Write Markdown below it. Footnotes, tables and fenced code all work.
3. Push. The post appears at `/writing/slug/`, on the home page and in the RSS feed
   (`/writing/feed.xml`) about a minute later.

Unfinished posts go in `_drafts/` (no date in the filename); they never publish.

## Layout

- `index.html` is the home page: hero plus the recruiter scroll (now, work, research, projects,
  writing, contact). Edit the copy there directly.
- `_layouts/` holds the page shell and the post template; `_includes/` the head and post list.
- `assets/css/site.css` has all styling; the color and type tokens are at the top.
- `assets/js/field.js` draws the hero's vector field.
