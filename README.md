# Niccolò Rutigliano · Portfolio

Static site built with [Eleventy](https://www.11ty.dev/) and published with GitHub Pages.

## Editing content (no code)

Open [Pages CMS](https://app.pagescms.org), sign in with GitHub and pick this repository.

- **Projects**: one entry per project (texts, facts, cover, sections, images and videos).
- **Home page**: hero, Selected work intro, About, How I work, Talk, Contact.
- **Site settings**: name, email, LinkedIn, CV file.

Every save is a commit: the site rebuilds and goes live in about a minute.
Write `[[text]]` to show a highlighted placeholder for something still to write.

## Where things are

- `src/projects/*.md` project content (front matter)
- `src/_data/home.json`, `src/_data/site.json` home and site content
- `src/img/` images and videos, `src/files/` CV
- `src/_includes/` templates and the home page script, `src/css/` styles

## Local preview

```
npm install
npm start
```
