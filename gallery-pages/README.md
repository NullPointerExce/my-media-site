# Personal Media Space — GitHub Pages

A polished static gallery with three areas:

- `images/` — images
- `videos/` — videos
- `downloads/` — downloadable files

## Important: how "instant sync" works

GitHub Pages itself is static. The page therefore reads the public repository's GitHub Contents API at runtime. When you add/delete files in the three folders and push those changes to the `main` branch, refreshing the page will discover the new file without needing to rebuild the site's HTML.

The page also checks again every 60 seconds.

For the cleanest workflow:

```bash
git add .
git commit -m "Update media"
git push
```

## Setup

1. Create a **public** GitHub repository.
2. Put this project at the repository root.
3. Keep the branch named `main`.
4. Enable GitHub Pages:
   - Repository → Settings → Pages
   - Source → **GitHub Actions**
5. Push to `main`.
6. Open the Pages URL shown by GitHub.

## Folder structure

```text
.
├── index.html
├── styles.css
├── app.js
├── images/
├── videos/
├── downloads/
└── .github/
    └── workflows/
        └── deploy.yml
```

## Caveats

- The repository must be public because your friends need public access to the media.
- GitHub Pages has a published-site size limit of 1 GB and a soft bandwidth limit of 100 GB/month.
- GitHub's unauthenticated Contents API has rate limits. This design is excellent for a small personal/friends site, not for a high-traffic media service.
- Large videos are not ideal for GitHub. For a private or high-volume media library, use object storage/CDN instead.
- Files are public. Do not put passwords, private documents, or sensitive data here.
