// Enhance the static site without hiding its content when scripts are unavailable.
(function () {
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const trigger = document.querySelector("[data-search-open]");
  const sidebar = document.querySelector(".contents");

  if (menu && nav) {
    menu.hidden = false;
    const setMenu = open => {
      menu.setAttribute("aria-expanded", String(open));
      menu.textContent = open ? "Close menu" : "Menu";
    };
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) nav.querySelector("a").focus();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menu.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!event.target.closest(".site-header")) setMenu(false);
    });
  }

  // Mark the section at the reading position, including the last short section.
  if (sidebar) {
    const margin = sidebar.closest(".margin");
    const wide = window.matchMedia("(min-width: 74rem)");
    const contents = document.createElement("details");
    contents.className = "compact-contents";
    const summary = document.createElement("summary");
    summary.textContent = sidebar.getAttribute("aria-label") === "By year" ? "Jump to a year" : "On this page";
    contents.appendChild(summary);

    function placeContents() {
      if (wide.matches) {
        document.querySelector("main").after(margin);
        contents.remove();
      } else {
        contents.open = false;
        contents.appendChild(margin);
        document.querySelector(".academic-intro, .page-header").after(contents);
      }
    }
    placeContents();
    wide.addEventListener("change", () => {
      placeContents();
      markSection();
    });
    const entries = Array.from(sidebar.querySelectorAll("a[href^='#']"), link => ({
      link, section: document.getElementById(link.hash.slice(1))
    })).filter(entry => entry.section);
    let previous;
    function markSection() {
      if (!wide.matches) {
        previous?.link.removeAttribute("aria-current");
        previous = null;
        return;
      }
      const shown = entries.filter(entry => !entry.link.hidden && entry.section.getClientRects().length);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
      const active = atEnd && window.scrollY > 0 ? shown[shown.length - 1] :
        shown.filter(entry => entry.section.getBoundingClientRect().top < window.innerHeight * .16).pop() || shown[0];
      if (previous !== active) {
        previous?.link.removeAttribute("aria-current");
        active?.link.setAttribute("aria-current", "location");
        previous = active;
      }
    }
    window.addEventListener("scroll", markSection, { passive: true });
    window.addEventListener("resize", markSection);
    window.addEventListener("load", markSection);
    new MutationObserver(markSection).observe(sidebar, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    markSection();
  }

  if (!trigger || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  trigger.hidden = false;
  const pages = [
    ["/", "Home", "Prakhar Kaushik · Johns Hopkins University · dissertation"],
    ["/research/", "Research", "Cognitive AI, NeuroAI, 3D vision and learning"],
    ["/publications/", "Publications", "Papers by topic and year, BibTeX"],
    ["/misc/", "Talks & community", "Invited talks, conferences, leadership and press"],
    ["/news/", "News", "Announcements and milestones"],
    ["/cv/", "Curriculum vitae", "CV · View or download the PDF"],
    ["/contact/", "Contact", "Email, Google Scholar, LinkedIn, GitHub and X"],
    ["/projects/", "Projects", "Demos and videos"],
    ["/repositories/", "Research code", "Open-source repositories"]
  ];
  const collections = {
    "/publications/": ["#pub-chronological .pub-item[id]", "Paper", "h3", ".pub-summary", ".pub-meta", ".pub-authors"],
    "/research/": [".stack-card[id], #ideas, #roadmap", "Research", "h2, h3", "p, li"],
    "/misc/": [".talk-item[id], #leadership, #press", "Talk", ".talk-title, h2", ".talk-meta, .lede"],
    "/news/": [".news-item[id]", "News", "p", ".news-date"]
  };
  const cache = new Map();
  const normalize = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
  const plain = node => node?.textContent.replace(/\s+/g, " ").trim() || "";
  const pageEntries = pages.map(([href, title, summary]) => ({ href, title, summary, type: "Page" }));

  // Parse only our own static pages in inert templates. No document scripts or media run.
  async function readCollection(path) {
    const [selector, type, heading, summary, meta, authors] = collections[path];
    let source = document;
    if (location.pathname.replace(/index\.html$/, "") !== path) {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Cannot load " + path);
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      source = template.content;
    }
    return Array.from(source.querySelectorAll(selector), element => {
      const title = plain(element.querySelector(heading));
      const detail = plain(element.querySelector(summary));
      const venue = meta && plain(element.querySelector(meta));
      const byline = authors && plain(element.querySelector(authors));
      return {
        href: path + "#" + element.id, title, summary: detail, venue, byline,
        type: type === "Talk" && !element.matches(".talk-item") ? "Community" : type
      };
    });
  }

  function load(path) {
    if (!cache.has(path)) {
      cache.set(path, readCollection(path).catch(error => {
        cache.delete(path);
        throw error;
      }));
    }
    return cache.get(path);
  }

  const search = document.createElement("dialog");
  search.className = "site-search";
  search.setAttribute("aria-label", "Search this site");
  search.innerHTML = `
    <div class="search-head">
      <label class="search-box">
        <span class="sr-only">Search papers, talks, research and news</span>
        <input type="search" placeholder="Search papers, talks, news…" autocomplete="off" autofocus>
      </label>
      <button data-close type="button" aria-label="Close search"></button>
    </div>
    <p class="search-status" role="status"></p>
    <ul class="search-results"></ul>`;
  document.body.appendChild(search);
  const input = search.querySelector("input");
  const results = search.querySelector("ul");
  const status = search.querySelector(".search-status");
  let index = pageEntries;
  let loading = false;
  let partial = false;

  function drawResults() {
    const query = normalize(input.value);
    const words = query.split(" ");
    const items = query ? index.filter(item => {
      const label = normalize([item.title, item.summary, item.type, item.venue, item.byline].join(" "));
      return words.every(word => label.includes(word));
    }).sort((a, b) => Number(normalize(b.title).includes(query)) - Number(normalize(a.title).includes(query))) : pageEntries;
    let message = !query ? "Browse the site" : items.length ?
      items.length + (items.length === 1 ? " result" : " results") : "No results. Try another name, topic or year.";
    if (query && loading) message = "Searching…";
    if (partial) message += " Some sections couldn’t load.";
    status.textContent = message;
    const fragment = document.createDocumentFragment();
    for (const item of items) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = item.href;
      const caption = document.createElement("span");
      caption.className = "search-kind";
      caption.textContent = [item.type, item.venue || (["News", "Talk"].includes(item.type) && item.summary)].filter(Boolean).join(" · ");
      if (item.type !== "Page") link.appendChild(caption);
      link.append(item.title);
      li.appendChild(link);
      fragment.appendChild(li);
    }
    results.replaceChildren(fragment);
    results.scrollTop = 0;
  }

  async function openSearch() {
    if (document.querySelector("dialog[open]")) return;
    input.value = "";
    search.showModal();
    input.focus();
    loading = true;
    drawResults();
    const data = await Promise.allSettled(Object.keys(collections).map(load));
    partial = data.some(result => result.status === "rejected");
    index = pageEntries.concat(...data.map(result => result.value || []));
    loading = false;
    drawResults();
  }

  trigger.addEventListener("click", openSearch);
  input.addEventListener("input", drawResults);
  search.querySelector("[data-close]").addEventListener("click", () => search.close());
  search.addEventListener("click", event => {
    if (event.target === search || event.target.closest("a")) search.close();
  });
  search.addEventListener("keydown", event => {
    const links = Array.from(results.querySelectorAll("a"));
    const current = links.indexOf(document.activeElement);
    if (event.key === "Enter" && document.activeElement === input) {
      event.preventDefault();
      if (!loading) links[0]?.click();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = current + (event.key === "ArrowDown" ? 1 : -1);
      (links[next] || input).focus();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.key === "/" && !event.target.closest("input, textarea, select, [contenteditable]")) {
      event.preventDefault();
      openSearch();
    }
  });

  // Offer a paper summary on pointer hover or keyboard focus, never on a tap.
  const links = document.querySelectorAll('main a[href^="/publications/#"]');
  if (!links.length) return;
  const preview = document.createElement("div");
  preview.className = "paper-peek";
  preview.id = "paper-preview";
  preview.setAttribute("role", "tooltip");
  preview.hidden = true;
  document.body.appendChild(preview);
  let timer;
  let active;

  function dismiss() {
    clearTimeout(timer);
    preview.hidden = true;
    active?.removeAttribute("aria-describedby");
    active = null;
  }

  function inspect(link) {
    dismiss();
    active = link;
    timer = setTimeout(async () => {
      const papers = await load("/publications/").catch(() => []);
      const paper = papers.find(item => item.href === link.getAttribute("href"));
      if (link !== active || !paper || search.open) return;
      const title = document.createElement("strong");
      title.textContent = paper.title;
      const venue = document.createElement("small");
      venue.textContent = paper.venue || "Preprint";
      preview.replaceChildren(title, venue, paper.summary);
      preview.hidden = false;
      const rect = link.getBoundingClientRect();
      const space = window.innerHeight - rect.bottom;
      const height = preview.offsetHeight + 10;
      if (space < height && rect.top < height) return dismiss();
      preview.style.top = (space > height ? rect.bottom + 9 : rect.top - height) + "px";
      preview.style.left = Math.max(10, Math.min(rect.left, window.innerWidth - preview.offsetWidth - 18)) + "px";
      link.setAttribute("aria-describedby", preview.id);
    }, 240);
  }

  for (const link of links) {
    link.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") inspect(link); });
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) inspect(link); });
    link.addEventListener("pointerleave", dismiss);
    link.addEventListener("blur", dismiss);
    link.addEventListener("click", dismiss);
  }
  window.addEventListener("scroll", dismiss, { passive: true });
  window.addEventListener("resize", dismiss);
  document.addEventListener("keydown", event => { if (event.key === "Escape" || event.key === "/") dismiss(); });
})();
