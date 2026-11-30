/**
 * THE ENGLISH DAY CHRONICLE — DUAL-MODE E-MAGAZINE ENGINE
 * ---------------------------------------------------------
 * - Loads all 26 category JSON files in exact order defined in js/categories.js
 * - Default Mode: Book Mode (realistic page-turning spreads)
 * - Alternate Mode: Web Page Mode (broadsheet editorial layout)
 * - Full Dark & Light theme support (persisted in localStorage)
 * - Flexible JSON parser supporting: title, content (array or string),
 *   images (optional: array of strings or {src, caption}), videos (optional: YouTube or MP4)
 */

function magazineApp() {
  return {
    config: window.MAGAZINE_CONFIG || {},
    categoryManifest: window.MAGAZINE_CATEGORIES || [],

    // Core App Modes & Theme
    viewMode: 'book',       // Default mode: 'book' | 'web'
    darkMode: false,        // Persisted Light / Dark theme
    isLoading: true,
    loadError: false,       // True if opened via file:// without server

    // Loaded Category & Article Data (preserves exact 1..26 order)
    sections: [],           // [{ order, slug, name, tagline, file, articles: [...] }]
    allArticles: [],        // Flat ordered array of normalized articles

    // Book Mode State
    bookPages: [],          // Flat ordered pages: cover, toc(s), article pages, backcover
    isDesktopSpread: window.innerWidth >= 1024,
    spreadIndex: 0,         // Current spread index (desktop) or page index (mobile)
    turnAnimation: '',      // 'anim-turn-next' | 'anim-turn-prev'
    tocDrawerOpen: false,
    jumpPageInput: '',
    touchStartX: 0,

    // Web Mode State
    activeCategorySlug: 'all',
    searchQuery: '',

    // Personalization (Bookmarks, Likes, Speech)
    bookmarks: [],
    likes: [],
    bookmarksOpen: false,
    isSpeakingWotd: false,

    // Modals
    activeArticle: null,
    readerFontSize: 'md',
    readerProgress: 0,

    activeLightbox: null,   // { src, caption, images: [], index: 0 }
    activeVideo: null,      // { title, src, embedUrl, isYouTube, duration }

    toast: { visible: false, message: '', timer: null },

    // ---------------------------------------------------------
    // INITIALIZATION
    // ---------------------------------------------------------
    async init() {
      this.restorePreferences();
      this.applyThemeClass();

      // Track responsive desktop vs mobile spread layout
      window.addEventListener('resize', () => {
        const nowDesktop = window.innerWidth >= 1024;
        if (nowDesktop !== this.isDesktopSpread) {
          const currentPageNum = this.getCurrentFirstPageIndex();
          this.isDesktopSpread = nowDesktop;
          this.goToPageIndex(currentPageNum, false);
        }
      });

      await this.loadAllCategoryJson();
    },

    restorePreferences() {
      try {
        const savedTheme = localStorage.getItem('emag_theme_v1');
        if (savedTheme === 'dark') {
          this.darkMode = true;
        } else if (savedTheme === 'light') {
          this.darkMode = false;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          this.darkMode = false; // Default to crisp editorial light theme unless user toggles
        }

        const savedBookmarks = localStorage.getItem('emag_bookmarks_v1');
        if (savedBookmarks) this.bookmarks = JSON.parse(savedBookmarks);

        const savedLikes = localStorage.getItem('emag_likes_v1');
        if (savedLikes) this.likes = JSON.parse(savedLikes);
      } catch (e) {}
    },

    saveStorage(key, val) {
      try {
        localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
      } catch (e) {}
    },

    toggleTheme() {
      this.darkMode = !this.darkMode;
      this.applyThemeClass();
      this.saveStorage('emag_theme_v1', this.darkMode ? 'dark' : 'light');
      this.showToast(this.darkMode ? 'Switched to Dark Theme' : 'Switched to Light Theme');
    },

    applyThemeClass() {
      document.documentElement.classList.toggle('dark', this.darkMode);
    },

    setViewMode(mode) {
      if (this.viewMode === mode) return;
      this.viewMode = mode;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.showToast(mode === 'book' ? 'Book Mode (Page Flip View)' : 'Web Page Mode (Broadsheet View)');
    },

    showToast(msg) {
      clearTimeout(this.toast.timer);
      this.toast.message = msg;
      this.toast.visible = true;
      this.toast.timer = setTimeout(() => {
        this.toast.visible = false;
      }, 2600);
    },

    // ---------------------------------------------------------
    // JSON LOADING (Strict 1..26 Category Order)
    // ---------------------------------------------------------
    async loadAllCategoryJson() {
      this.isLoading = true;
      this.loadError = false;

      try {
        const results = await Promise.all(
          this.categoryManifest.map(async (cat) => {
            const res = await fetch(cat.file, { cache: 'no-cache' });
            if (!res.ok) throw new Error(`HTTP ${res.status} for ${cat.file}`);
            const raw = await res.json();
            return this.normalizeCategoryData(cat, raw);
          })
        );

        this.applyLoadedSections(results);
      } catch (err) {
        console.warn('Could not fetch JSON files automatically (likely file:// protocol):', err);
        this.loadError = true;
        // Create empty ordered shell so UI still renders cleanly with folder-loader prompt
        const emptySections = this.categoryManifest.map((cat) => ({
          order: cat.order,
          slug: cat.slug,
          name: cat.name,
          file: cat.file,
          tagline: '',
          articles: []
        }));
        this.applyLoadedSections(emptySections);
      } finally {
        this.isLoading = false;
      }
    },

    /**
     * Fallback for opening index.html directly via file:// without a local server:
     * Lets the user pick the /data folder directly to load all 26 JSON files!
     */
    async handleLocalFolderUpload(event) {
      const files = Array.from(event.target.files || []);
      if (!files.length) return;

      const fileMap = {};
      for (const f of files) {
        if (f.name.endsWith('.json')) {
          fileMap[f.name.toLowerCase()] = f;
        }
      }

      const loaded = [];
      let matchedCount = 0;

      for (const cat of this.categoryManifest) {
        const expectedName = cat.file.split('/').pop().toLowerCase();
        const fileObj = fileMap[expectedName];
        if (fileObj) {
          try {
            const text = await fileObj.text();
            const raw = JSON.parse(text);
            loaded.push(this.normalizeCategoryData(cat, raw));
            matchedCount++;
          } catch (e) {
            console.error(`Invalid JSON in ${expectedName}:`, e);
            loaded.push({ order: cat.order, slug: cat.slug, name: cat.name, file: cat.file, tagline: '', articles: [] });
          }
        } else {
          loaded.push({ order: cat.order, slug: cat.slug, name: cat.name, file: cat.file, tagline: '', articles: [] });
        }
      }

      if (matchedCount > 0) {
        this.loadError = false;
        this.applyLoadedSections(loaded);
        this.showToast(`Loaded ${matchedCount} category JSON files!`);
      } else {
        this.showToast('No matching category JSON files found in that folder.');
      }
    },

    normalizeCategoryData(catMeta, raw) {
      // Support either { category, tagline, articles: [...] }, { items: [...] }, or plain array [...]
      const rawList = Array.isArray(raw)
        ? raw
        : (Array.isArray(raw.articles) ? raw.articles : (Array.isArray(raw.items) ? raw.items : []));

      const articles = rawList
        .filter((item) => item && item.title)
        .map((item, idx) => this.normalizeArticle(item, catMeta, idx));

      return {
        order: catMeta.order,
        slug: catMeta.slug,
        name: raw?.category || catMeta.name,
        file: catMeta.file,
        tagline: raw?.tagline || raw?.description || '',
        articles
      };
    },

    normalizeArticle(item, catMeta, idx) {
      // Content: accept array of paragraphs OR single string (split by double newlines)
      let paragraphs = [];
      if (Array.isArray(item.content)) {
        paragraphs = item.content.map((p) => String(p).trim()).filter(Boolean);
      } else if (typeof item.content === 'string') {
        paragraphs = item.content
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);
      }
      if (!paragraphs.length && item.summary) {
        paragraphs = [String(item.summary)];
      }

      // Images: optional; accept strings or { src, caption }
      const rawImages = Array.isArray(item.images)
        ? item.images
        : (item.image ? [item.image] : []);
      const images = rawImages
        .map((img) => {
          if (typeof img === 'string' && img.trim()) {
            return { src: img.trim(), caption: '' };
          }
          if (img && typeof img === 'object' && img.src) {
            return { src: String(img.src).trim(), caption: img.caption || '' };
          }
          return null;
        })
        .filter(Boolean);

      // Videos: optional; accept strings or { src, title, duration }
      const rawVideos = Array.isArray(item.videos)
        ? item.videos
        : (item.video ? [item.video] : []);
      const videos = rawVideos
        .map((vid, vIdx) => {
          const src = typeof vid === 'string' ? vid.trim() : (vid && vid.src ? String(vid.src).trim() : '');
          if (!src) return null;
          const ytEmbed = this.extractYouTubeEmbed(src);
          return {
            src,
            embedUrl: ytEmbed,
            isYouTube: Boolean(ytEmbed),
            title: (typeof vid === 'object' && vid.title) ? vid.title : `Watch Video ${rawVideos.length > 1 ? vIdx + 1 : ''}`.trim(),
            duration: (typeof vid === 'object' && vid.duration) ? vid.duration : ''
          };
        })
        .filter(Boolean);

      const summary = item.summary || (paragraphs[0] ? paragraphs[0].slice(0, 175) + (paragraphs[0].length > 175 ? '…' : '') : '');

      // Estimate reading time if omitted
      const wordCount = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
      const autoReadTime = `${Math.max(1, Math.round(wordCount / 180))} min read`;

      return {
        id: item.id || `${catMeta.slug}-${idx + 1}`,
        categoryOrder: catMeta.order,
        categorySlug: catMeta.slug,
        categoryName: catMeta.name,
        title: String(item.title),
        author: item.author || 'Student Contributor',
        date: item.date || this.config.issueDate || 'November 2026',
        readTime: item.readTime || autoReadTime,
        featured: Boolean(item.featured),
        summary,
        pullQuote: item.pullQuote || '',
        paragraphs,
        images,
        videos
      };
    },

    extractYouTubeEmbed(url) {
      if (!url) return null;
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
      ];
      for (const regex of patterns) {
        const match = url.match(regex);
        if (match && match[1]) {
          return `https://www.youtube.com/embed/${match[1]}?rel=0`;
        }
      }
      return null;
    },

    applyLoadedSections(sections) {
      this.sections = sections;
      this.allArticles = sections.flatMap((s) => s.articles);
      this.buildBookPages();
      this.spreadIndex = 0;
    },

    // ---------------------------------------------------------
    // BOOK MODE PAGINATION ENGINE
    // ---------------------------------------------------------
    buildBookPages() {
      const pages = [];

      // Page 0: Magazine Front Cover
      pages.push({ type: 'cover', pageNumber: 0 });

      // Reserve 2 Table of Contents pages (Categories 1-13 on Left, 14-26 on Right)
      const tocLeftIndex = pages.length;
      pages.push({ type: 'toc', part: 1, pageNumber: 1, entries: [] });
      const tocRightIndex = pages.length;
      pages.push({ type: 'toc', part: 2, pageNumber: 2, entries: [] });

      // Build ordered article pages following the exact 1..26 category sequence
      const tocEntries = [];
      for (const sec of this.sections) {
        const startPage = pages.length;
        tocEntries.push({
          order: sec.order,
          slug: sec.slug,
          name: sec.name,
          count: sec.articles.length,
          startPage: sec.articles.length > 0 ? startPage : null
        });

        sec.articles.forEach((article, aIdx) => {
          pages.push({
            type: 'article',
            pageNumber: pages.length,
            sectionOrder: sec.order,
            sectionName: sec.name,
            sectionSlug: sec.slug,
            sectionTagline: sec.tagline,
            isFirstInSection: aIdx === 0,
            article
          });
        });
      }

      // Populate TOC halves (1..13 and 14..26)
      pages[tocLeftIndex].entries = tocEntries.slice(0, 13);
      pages[tocRightIndex].entries = tocEntries.slice(13);

      // If desktop spread ends on an odd content page before back cover, insert a clean Editorial Notes filler page
      // so inner spreads always pair cleanly and Back Cover sits neatly at the end
      const innerCount = pages.length - 1; // excluding cover
      if (innerCount % 2 !== 0) {
        pages.push({
          type: 'notes',
          pageNumber: pages.length
        });
      }

      // Final Page: Back Cover
      pages.push({
        type: 'backcover',
        pageNumber: pages.length
      });

      this.bookPages = pages;
    },

    // Spreads list: Desktop shows [Cover], [P1, P2], [P3, P4], ..., [BackCover]
    // Mobile shows 1 page per step: [Cover], [P1], [P2], ..., [BackCover]
    get totalSpreads() {
      if (!this.bookPages.length) return 1;
      if (!this.isDesktopSpread) return this.bookPages.length;
      // Cover (1) + Inner pairs ((len - 2) / 2) + BackCover (1)
      const innerPages = Math.max(0, this.bookPages.length - 2);
      return 2 + Math.ceil(innerPages / 2);
    },

    get currentSpread() {
      if (!this.bookPages.length) return { mode: 'single', page: null };
      const maxIdx = this.totalSpreads - 1;
      const idx = Math.max(0, Math.min(this.spreadIndex, maxIdx));

      if (!this.isDesktopSpread) {
        return { mode: 'single', page: this.bookPages[idx] };
      }

      if (idx === 0) {
        return { mode: 'cover', page: this.bookPages[0] };
      }
      if (idx === maxIdx) {
        return { mode: 'backcover', page: this.bookPages[this.bookPages.length - 1] };
      }

      const leftIdx = 1 + (idx - 1) * 2;
      const rightIdx = leftIdx + 1;
      return {
        mode: 'double',
        left: this.bookPages[leftIdx] || null,
        right: (rightIdx < this.bookPages.length - 1) ? this.bookPages[rightIdx] : null
      };
    },

    getCurrentFirstPageIndex() {
      const sp = this.currentSpread;
      if (sp.mode === 'double') return sp.left ? sp.left.pageNumber : 0;
      return sp.page ? sp.page.pageNumber : 0;
    },

    get currentPageLabel() {
      const sp = this.currentSpread;
      if (!this.bookPages.length) return 'Cover';
      if (sp.mode === 'cover' || sp.page?.type === 'cover') return 'Front Cover';
      if (sp.mode === 'backcover' || sp.page?.type === 'backcover') return 'Back Cover';
      if (sp.mode === 'double') {
        const l = sp.left?.pageNumber ?? '';
        const r = sp.right?.pageNumber ?? '';
        return r ? `Pages ${l}–${r} of ${this.bookPages.length - 2}` : `Page ${l} of ${this.bookPages.length - 2}`;
      }
      return `Page ${sp.page?.pageNumber ?? 0} of ${this.bookPages.length - 2}`;
    },

    triggerTurn(direction) {
      this.turnAnimation = '';
      this.$nextTick(() => {
        this.turnAnimation = direction === 'next' ? 'anim-turn-next' : 'anim-turn-prev';
      });
    },

    nextSpread() {
      if (this.spreadIndex < this.totalSpreads - 1) {
        this.spreadIndex++;
        this.triggerTurn('next');
      }
    },

    prevSpread() {
      if (this.spreadIndex > 0) {
        this.spreadIndex--;
        this.triggerTurn('prev');
      }
    },

    goToPageIndex(pageIndex, animate = true) {
      if (pageIndex === null || pageIndex === undefined) {
        this.showToast('No articles added to this category yet.');
        return;
      }
      const clamped = Math.max(0, Math.min(pageIndex, this.bookPages.length - 1));
      let targetSpread = clamped;

      if (this.isDesktopSpread) {
        if (clamped === 0) {
          targetSpread = 0;
        } else if (clamped >= this.bookPages.length - 1) {
          targetSpread = this.totalSpreads - 1;
        } else {
          targetSpread = 1 + Math.floor((clamped - 1) / 2);
        }
      }

      const dir = targetSpread >= this.spreadIndex ? 'next' : 'prev';
      this.spreadIndex = targetSpread;
      this.tocDrawerOpen = false;
      if (animate) this.triggerTurn(dir);
    },

    jumpToCategoryInBook(slug) {
      if (!slug) return;
      const foundPage = this.bookPages.find((p) => p.type === 'article' && p.sectionSlug === slug);
      if (foundPage) {
        this.goToPageIndex(foundPage.pageNumber);
      } else {
        this.showToast('No articles published in that category yet.');
      }
    },

    handleJumpPageSubmit() {
      const num = parseInt(this.jumpPageInput, 10);
      if (!isNaN(num)) {
        this.goToPageIndex(num);
        this.jumpPageInput = '';
      }
    },

    handleKeydown(e) {
      if (e.key === 'Escape') {
        this.closeAllModals();
        return;
      }
      // Keyboard arrow page turning in Book Mode (when no modal/input is focused)
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (this.activeLightbox) {
        if (e.key === 'ArrowRight') this.navigateLightbox(1);
        if (e.key === 'ArrowLeft') this.navigateLightbox(-1);
        return;
      }

      if (this.viewMode === 'book' && !this.activeArticle && !this.activeVideo && !this.tocDrawerOpen && !this.bookmarksOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.nextSpread();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.prevSpread();
        }
      }
    },

    handleTouchStart(e) {
      this.touchStartX = e.changedTouches[0].screenX;
    },

    handleTouchEnd(e) {
      const diff = e.changedTouches[0].screenX - this.touchStartX;
      if (Math.abs(diff) > 55) {
        if (diff < 0) this.nextSpread();
        else this.prevSpread();
      }
    },

    // ---------------------------------------------------------
    // WEB PAGE MODE HELPERS & FILTERING
    // ---------------------------------------------------------
    get leadArticle() {
      return this.allArticles.find((a) => a.featured) || this.allArticles[0] || null;
    },

    get editorsPicks() {
      const leadId = this.leadArticle?.id;
      return this.allArticles.filter((a) => a.id !== leadId).slice(0, 3);
    },

    matchesSearch(article) {
      if (!this.searchQuery) return true;
      const q = this.searchQuery.toLowerCase();
      const hay = [
        article.title,
        article.summary,
        article.author,
        article.categoryName,
        article.pullQuote,
        ...(article.paragraphs || [])
      ].join(' ').toLowerCase();
      return hay.includes(q);
    },

    get filteredSections() {
      return this.sections
        .filter((sec) => this.activeCategorySlug === 'all' || sec.slug === this.activeCategorySlug)
        .map((sec) => ({
          ...sec,
          articles: sec.articles.filter((a) => this.matchesSearch(a))
        }))
        .filter((sec) => sec.articles.length > 0);
    },

    get totalFilteredCount() {
      return this.filteredSections.reduce((sum, s) => sum + s.articles.length, 0);
    },

    selectWebCategory(slug) {
      this.activeCategorySlug = slug;
      if (this.viewMode !== 'web') {
        this.viewMode = 'web';
      }
    },

    resetWebFilters() {
      this.activeCategorySlug = 'all';
      this.searchQuery = '';
    },

    getCategoryNameBySlug(slug) {
      const found = this.sections.find((s) => s.slug === slug);
      return found ? found.name : 'All Sections';
    },

    // ---------------------------------------------------------
    // ARTICLE READER, LIGHTBOX, VIDEO, BOOKMARKS & SPEECH
    // ---------------------------------------------------------
    openArticle(article) {
      if (!article) return;
      this.activeArticle = article;
      this.readerProgress = 0;
      document.body.style.overflow = 'hidden';
      this.$nextTick(() => {
        if (this.$refs.articleScroll) this.$refs.articleScroll.scrollTop = 0;
      });
    },

    closeArticle() {
      this.activeArticle = null;
      if (!this.activeLightbox && !this.activeVideo) document.body.style.overflow = '';
    },

    updateReaderProgress() {
      const el = this.$refs.articleScroll;
      if (!el) return;
      const scrollable = el.scrollHeight - el.clientHeight;
      this.readerProgress = scrollable > 0 ? Math.min(100, Math.round((el.scrollTop / scrollable) * 100)) : 100;
    },

    openLightbox(images, startIndex = 0) {
      if (!images || !images.length) return;
      this.activeLightbox = {
        images,
        index: startIndex
      };
      document.body.style.overflow = 'hidden';
    },

    navigateLightbox(delta) {
      if (!this.activeLightbox) return;
      const len = this.activeLightbox.images.length;
      this.activeLightbox.index = (this.activeLightbox.index + delta + len) % len;
    },

    closeLightbox() {
      this.activeLightbox = null;
      if (!this.activeArticle && !this.activeVideo) document.body.style.overflow = '';
    },

    openVideo(video) {
      if (!video) return;
      this.activeVideo = video;
      document.body.style.overflow = 'hidden';
    },

    closeVideo() {
      this.activeVideo = null;
      if (!this.activeArticle && !this.activeLightbox) document.body.style.overflow = '';
    },

    closeAllModals() {
      if (this.activeLightbox) { this.closeLightbox(); return; }
      if (this.activeVideo) { this.closeVideo(); return; }
      if (this.activeArticle) { this.closeArticle(); return; }
      this.tocDrawerOpen = false;
      this.bookmarksOpen = false;
    },

    isBookmarked(id) {
      return this.bookmarks.includes(id);
    },

    toggleBookmark(id) {
      if (!id) return;
      if (this.isBookmarked(id)) {
        this.bookmarks = this.bookmarks.filter((b) => b !== id);
        this.showToast('Removed from Reading List');
      } else {
        this.bookmarks.push(id);
        this.showToast('Saved to Reading List');
      }
      this.saveStorage('emag_bookmarks_v1', this.bookmarks);
    },

    get savedArticlesList() {
      return this.allArticles.filter((a) => this.bookmarks.includes(a.id));
    },

    getLikeCount(id) {
      if (!id) return 0;
      let hash = 0;
      for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % 35;
      return 18 + hash + (this.isLiked(id) ? 1 : 0);
    },

    speakWotd() {
      if (!('speechSynthesis' in window)) {
        this.showToast('Speech synthesis unavailable in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const w = this.config.wotd;
      const utter = new SpeechSynthesisUtterance(`${w.word}. ${w.definition}`);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      this.isSpeakingWotd = true;
      utter.onend = () => { this.isSpeakingWotd = false; };
      utter.onerror = () => { this.isSpeakingWotd = false; };
      window.speechSynthesis.speak(utter);
    },

    copyCitation(article) {
      const citation = `"${article.title}" by ${article.author} — ${this.config.title} (${this.config.issueDate})`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citation).then(() => this.showToast('Citation copied!'));
      } else {
        this.showToast('Citation ready: ' + article.title);
      }
    }
  };
}
