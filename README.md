# The tech lead's shelf

The engineering posts most worth your time, from the teams who lived them.

A one-page reading hub of 30 must-read engineering posts for SDE-3s, tech leads and SDMs, with a tech news panel.

**View it:** https://simplymanas.github.io/tech-lead-shelf/

- Six sections: AI and ML, architecture, programming, security, reliability, leadership
- Summary popup for every post
- Mark as read, save, search, and filter by role or status

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

## Structure

```
index.html              page markup
assets/css/style.css    all styles
assets/js/data.js       posts, news and sections (edit this for content)
assets/js/app.js        rendering and interactions
assets/favicon.svg      site icon
```

## Update it

Edit `POSTS` or `NEWS` in `assets/js/data.js`. News is a snapshot from 23 December 2026; when you refresh it, change the date in `index.html` too.

GitHub Pages serves the `main` branch, so every push to `main` updates the site.

Read and saved marks are kept in the browser's local storage. Summaries are AI-written, so check the original post before relying on one.

## Author

@simplymanas
