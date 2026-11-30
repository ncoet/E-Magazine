# The English Day Chronicle — Dual-Mode E-Magazine

An interactive, modular e-magazine featuring **Book Mode (default)** with realistic page flipping, **Web Page Mode** (broadsheet layout), **Dark & Light themes**, and **26 separate category JSON files** loaded dynamically in exact order.

## Quick Start

Because browsers restrict `fetch()` on `file://` URLs, run the folder using any local server:

- **VS Code Live Server:** Open this folder in VS Code and click **Go Live**.
- **Python (built-in):**
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.
- **No Server Fallback:** If you double-click `index.html` directly, click the **Load `data/` Folder** button in the top banner and select the `data` folder.

## How Authors Add New Content

Open the JSON file matching your category inside `data/` (e.g., `data/01-arts-culture.json`) and add a new object inside `"articles"`:

```json
{
  "id": "arts-03",
  "title": "Your Article Headline",
  "author": "Author Name",
  "date": "November 27, 2026",
  "readTime": "3 min read",
  "summary": "Short 1-2 sentence preview shown on cards.",
  "pullQuote": "Optional standout quote highlighted inside the article.",
  "content": [
    "First paragraph goes here...",
    "Second paragraph goes here..."
  ],
  "images": [
    {
      "src": "assets/images/your-photo.jpg",
      "caption": "Optional photo caption"
    }
  ],
  "videos": [
    {
      "src": "https://www.youtube.com/watch?v=YOUR_VIDEO_ID",
      "title": "Optional video title",
      "duration": "04:30"
    }
  ]
}
```

### Flexible Author Tips
- **`images` and `videos` are optional:** Leave them as `[]` or omit them completely if an article is text-only.
- **YouTube or Local MP4:** Paste any YouTube link (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`) or a local video path (`assets/videos/interview.mp4`).
- **`content` flexibility:** Write paragraphs as a JSON array `["Para 1", "Para 2"]` OR a single string separated by blank lines.
- **Branding:** Edit the magazine title, issue date, volume, Word of the Day, and Editorial Board inside `js/categories.js`.
