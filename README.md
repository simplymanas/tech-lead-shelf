# The tech lead's shelf

The engineering posts most worth your time, from the teams who lived them.

A one-page reading hub of 30 must-read engineering posts for SDE-3s, tech leads and SDMs, with a tech news panel.

**View it:** https://simplymanas.github.io/tech-lead-shelf/

- Six sections: AI and ML, architecture, programming, security, reliability, leadership
- Summary popup for every post
- Mark as read, save, search, and filter by role or status
- Tech news from Techmeme and The Hacker News, refreshed every 6 hours, with a "Get latest" button that also pulls the Hacker News front page live

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

## Structure

```
index.html              page markup
assets/css/style.css    all styles
assets/js/data.js       posts, sections and links (edit this for content)
assets/js/news.js       news, generated (do not edit)
assets/news.json        the same news, fetched by "Get latest"
assets/js/app.js        rendering and interactions
tools/refresh-news.mjs  rebuilds the news from the feeds
assets/favicon.svg      site icon
```

## Update it

Edit `POSTS` in `assets/js/data.js`.

News updates itself. The **Refresh news** workflow runs `node tools/refresh-news.mjs` every 6 hours: it reads the Techmeme and The Hacker News feeds, sorts each story into AI, Security, Developer or Industry by keyword, picks six breaking stories, and commits `assets/js/news.js` and `assets/news.json` if they changed. Run it by hand from the Actions tab, or locally with `node tools/refresh-news.mjs` (Node 20+, no dependencies).

**Get latest** on the page fetches the newest `news.json` and the Hacker News front page (hn.algolia.com allows requests from browsers; Techmeme and The Hacker News don't, which is why those come through the workflow). Nothing is fetched from another site until someone presses the button.

GitHub Pages serves the `main` branch, so every push to `main` updates the site.

Read and saved marks are kept in the browser's local storage. Summaries are AI-written, so check the original post before relying on one.

## Author

@simplymanas
