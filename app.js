(() => {
  "use strict";

  const FILE_KEYS = ["html", "css", "js"];
  const VOID_TAGS = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr"
  ]);

  const HELPER_LIBRARY = `/* PageLab helper functions */
function pageLabFind(selector) {
  return document.querySelector(selector);
}

function show(selector) {
  const element = pageLabFind(selector);
  if (element) element.style.display = "";
}

function hide(selector) {
  const element = pageLabFind(selector);
  if (element) element.style.display = "none";
}

function toggle(selector) {
  const element = pageLabFind(selector);
  if (!element) return;
  element.style.display = element.style.display === "none" ? "" : "none";
}

function changeText(selector, text) {
  const element = pageLabFind(selector);
  if (element) element.textContent = text;
}

function changeColor(selector, color) {
  const element = pageLabFind(selector);
  if (element) element.style.color = color;
}

function addClass(selector, className) {
  const element = pageLabFind(selector);
  if (element) element.classList.add(className);
}

function removeClass(selector, className) {
  const element = pageLabFind(selector);
  if (element) element.classList.remove(className);
}

function toggleClass(selector, className) {
  const element = pageLabFind(selector);
  if (element) element.classList.toggle(className);
}

function whenClicked(selector, action) {
  const element = pageLabFind(selector);
  if (element) element.addEventListener("click", action);
}

function counter(selector, startNumber) {
  let count = Number(startNumber) || 0;
  changeText(selector, count);
  return {
    up: function () {
      count += 1;
      changeText(selector, count);
    },
    down: function () {
      count -= 1;
      changeText(selector, count);
    },
    reset: function () {
      count = Number(startNumber) || 0;
      changeText(selector, count);
    }
  };
}

function swapImage(selector, imageUrl, altText) {
  const image = pageLabFind(selector);
  if (!image) return;
  image.src = imageUrl;
  if (altText) image.alt = altText;
}

function fadeIn(selector) {
  const element = pageLabFind(selector);
  if (!element) return;
  element.style.opacity = 0;
  element.style.display = "";
  element.style.transition = "opacity 250ms ease";
  requestAnimationFrame(function () {
    element.style.opacity = 1;
  });
}

function fadeOut(selector) {
  const element = pageLabFind(selector);
  if (!element) return;
  element.style.transition = "opacity 250ms ease";
  element.style.opacity = 0;
  setTimeout(function () {
    element.style.display = "none";
  }, 260);
}`;

  const STARTER_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My First Page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- Page heading -->
  <header>
    <h1>My First Page</h1>
  </header>

  <!-- Main content -->
  <main>
    <section>
      <h2>About this page</h2>
      <p id="message">Write your own content here.</p>
      <button id="changeMessage">Change message</button>
    </section>
  </main>

  <script src="script.js"></script>
</body>
</html>
`;

  const STARTER_CSS = `/* Page layout */
body {
  margin: 0;
  font-family: Arial, sans-serif;
  line-height: 1.5;
  background: #f5f7fb;
  color: #17202a;
}

/* Header */
header {
  padding: 32px;
  background: #0f766e;
  color: white;
}

/* Main section */
main {
  max-width: 760px;
  margin: 32px auto;
  padding: 0 20px;
}

button {
  padding: 10px 14px;
  border: 0;
  border-radius: 6px;
  background: #2563eb;
  color: white;
}
`;

  const STARTER_JS = `${HELPER_LIBRARY}

// Student interaction
whenClicked("#changeMessage", function () {
  changeText("#message", "You changed the page with JavaScript.");
});
`;

  const STARTERS = {
    html: STARTER_HTML,
    css: STARTER_CSS,
    js: STARTER_JS
  };

  const state = {
    active: "html",
    folderHandle: null,
    projectReady: false,
    projectName: "",
    previewVisible: true,
    previewError: null,
    saveTimer: null,
    previewTimer: null,
    files: {
      html: { name: "index.html", content: STARTER_HTML, handle: null, existed: false },
      css: { name: "style.css", content: STARTER_CSS, handle: null, existed: false },
      js: { name: "script.js", content: STARTER_JS, handle: null, existed: false }
    },
    settings: {
      theme: "light",
      editorSize: 16,
      uiSize: 16,
      previewZoom: 100,
      largeControls: false,
      reducedMotion: false,
      commentGate: true
    }
  };

  const els = {};

  const htmlTagHelp = {
    a: ["Link", "Creates a link to another page, file, or place on the page."],
    article: ["Article", "Groups content that could stand alone, such as a post or story."],
    aside: ["Aside", "Holds side information related to the main content."],
    button: ["Button", "Creates a clickable button for forms or JavaScript interactions."],
    div: ["Division", "Groups parts of the page when no more specific tag fits."],
    footer: ["Footer", "Marks the closing area of a page or section."],
    form: ["Form", "Collects input from a visitor."],
    h1: ["Main heading", "Use one main heading for the page title."],
    h2: ["Section heading", "Introduces a main section below the page title."],
    header: ["Header", "Marks the opening area of a page or section."],
    img: ["Image", "Adds an image. Remember alt text."],
    li: ["List item", "One item inside an ordered or unordered list."],
    main: ["Main", "Holds the unique main content of the page."],
    nav: ["Navigation", "Groups links used to move around the site."],
    ol: ["Numbered list", "Creates a list with numbers."],
    p: ["Paragraph", "Holds a block of normal text."],
    section: ["Section", "Groups a themed part of the page."],
    table: ["Table", "Shows information in rows and columns."],
    ul: ["Bullet list", "Creates a list with bullets."]
  };

  const cssHelp = {
    background: "Sets the background color or image.",
    border: "Draws a line around an element.",
    color: "Changes the text color.",
    display: "Controls layout type, such as block, flex, or grid.",
    "font-size": "Changes the size of text.",
    gap: "Sets space between flex or grid items.",
    margin: "Sets space outside an element.",
    padding: "Sets space inside an element.",
    width: "Sets how wide an element should be."
  };

  const helperHelp = {
    addClass: "Adds a CSS class to an element.",
    changeColor: "Changes the text color of an element.",
    changeText: "Changes the visible text inside an element.",
    counter: "Creates a small counter object with up, down, and reset actions.",
    fadeIn: "Shows an element with a fade effect.",
    fadeOut: "Hides an element with a fade effect.",
    hide: "Hides an element.",
    show: "Shows an element.",
    swapImage: "Changes an image source and optional alt text.",
    toggle: "Shows an element if hidden, hides it if shown.",
    toggleClass: "Adds or removes a CSS class.",
    whenClicked: "Runs code when an element is clicked."
  };

  const snippetGroups = {
    html: [
      { label: "<header>", hint: "page top", text: "<!-- Page heading -->\n<header>\n  <h1>Page title</h1>\n</header>\n" },
      { label: "<nav>", hint: "menu links", text: "<!-- Main menu -->\n<nav>\n  <a href=\"#\">Home</a>\n  <a href=\"#about\">About</a>\n</nav>\n" },
      { label: "<main>", hint: "main area", text: "<!-- Main content -->\n<main>\n  <section>\n    <h2>Section title</h2>\n    <p>Write your text here.</p>\n  </section>\n</main>\n" },
      { label: "<section>", hint: "content block", text: "<!-- Section purpose -->\n<section>\n  <h2>Section title</h2>\n  <p>Write your text here.</p>\n</section>\n" },
      { label: "<h1>", hint: "main heading", text: "<h1>Page title</h1>" },
      { label: "<p>", hint: "paragraph", text: "<p>Write a paragraph here.</p>" },
      { label: "<a>", hint: "link", text: "<a href=\"https://example.com\">Visit example</a>" },
      { label: "<img>", hint: "image", text: "<img src=\"image.jpg\" alt=\"Describe the image\">" },
      { label: "<ul>", hint: "bullet list", text: "<ul>\n  <li>First item</li>\n  <li>Second item</li>\n</ul>" },
      { label: "<button>", hint: "interaction", text: "<button id=\"myButton\">Click me</button>" },
      { label: "<form>", hint: "input", text: "<!-- Contact form -->\n<form>\n  <label for=\"name\">Name</label>\n  <input id=\"name\" type=\"text\">\n  <button type=\"submit\">Send</button>\n</form>\n" },
      { label: "<table>", hint: "rows", text: "<!-- Results table -->\n<table>\n  <tr>\n    <th>Name</th>\n    <th>Score</th>\n  </tr>\n  <tr>\n    <td>Ada</td>\n    <td>10</td>\n  </tr>\n</table>\n" }
    ],
    css: [
      { label: "/* */", hint: "comment", text: "/* Explain these styles */\n" },
      { label: "body", hint: "page style", text: "body {\n  font-family: Arial, sans-serif;\n  line-height: 1.5;\n}\n" },
      { label: ".class", hint: "class rule", text: ".card {\n  padding: 16px;\n  border: 1px solid #cccccc;\n  border-radius: 6px;\n}\n" },
      { label: "flex", hint: "row layout", text: ".row {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}\n" },
      { label: "grid", hint: "columns", text: ".grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}\n" },
      { label: "button", hint: "button style", text: "button {\n  padding: 10px 14px;\n  border: 0;\n  border-radius: 6px;\n  background: #2563eb;\n  color: white;\n}\n" },
      { label: ":hover", hint: "mouse over", text: "button:hover {\n  background: #1d4ed8;\n}\n" },
      { label: "@media", hint: "small screen", text: "@media (max-width: 600px) {\n  main {\n    padding: 12px;\n  }\n}\n" }
    ],
    js: [
      { label: "helpers", hint: "add library", text: "HELPERS" },
      { label: "click", hint: "button action", text: "whenClicked(\"#myButton\", function () {\n  changeText(\"#message\", \"The button was clicked.\");\n});\n" },
      { label: "toggle", hint: "show hide", text: "whenClicked(\"#myButton\", function () {\n  toggle(\"#menu\");\n});\n" },
      { label: "color", hint: "change color", text: "whenClicked(\"#myButton\", function () {\n  changeColor(\"#title\", \"crimson\");\n});\n" },
      { label: "class", hint: "toggle style", text: "whenClicked(\"#myButton\", function () {\n  toggleClass(\"#box\", \"highlight\");\n});\n" },
      { label: "counter", hint: "count clicks", text: "const myCounter = counter(\"#count\", 0);\n\nwhenClicked(\"#addButton\", function () {\n  myCounter.up();\n});\n" },
      { label: "image", hint: "swap image", text: "whenClicked(\"#myButton\", function () {\n  swapImage(\"#photo\", \"new-image.jpg\", \"New image description\");\n});\n" },
      { label: "form", hint: "check input", text: "whenClicked(\"#sendButton\", function () {\n  const name = document.querySelector(\"#name\").value;\n  if (name === \"\") {\n    changeText(\"#message\", \"Please enter your name.\");\n  } else {\n    changeText(\"#message\", \"Thanks, \" + name + \".\");\n  }\n});\n" }
    ]
  };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    mapElements();
    loadSettings();
    buildSnippets();
    bindEvents();
    hydrateEditors();
    applySettings();
    updateSupportMessage();
    updateActiveEditor();
    updateAllPanels();
  }

  function mapElements() {
    els.startScreen = document.querySelector("#startScreen");
    els.appShell = document.querySelector("#appShell");
    els.newProjectBtn = document.querySelector("#newProjectBtn");
    els.openProjectBtn = document.querySelector("#openProjectBtn");
    els.newProjectTopBtn = document.querySelector("#newProjectTopBtn");
    els.openProjectTopBtn = document.querySelector("#openProjectTopBtn");
    els.saveBtn = document.querySelector("#saveBtn");
    els.downloadBtn = document.querySelector("#downloadBtn");
    els.supportMessage = document.querySelector("#supportMessage");
    els.projectName = document.querySelector("#projectName");
    els.saveStatus = document.querySelector("#saveStatus");
    els.commentStatus = document.querySelector("#commentStatus");
    els.htmlEditor = document.querySelector("#htmlEditor");
    els.cssEditor = document.querySelector("#cssEditor");
    els.jsEditor = document.querySelector("#jsEditor");
    els.lineGutter = document.querySelector("#lineGutter");
    els.activeFileLabel = document.querySelector("#activeFileLabel");
    els.cursorLabel = document.querySelector("#cursorLabel");
    els.issuesPanel = document.querySelector("#issuesPanel");
    els.previewPanel = document.querySelector("#previewPanel");
    els.previewFrame = document.querySelector("#previewFrame");
    els.previewToggleBtn = document.querySelector("#previewToggleBtn");
    els.refreshPreviewBtn = document.querySelector("#refreshPreviewBtn");
    els.formatBtn = document.querySelector("#formatBtn");
    els.addCommentBtn = document.querySelector("#addCommentBtn");
    els.htmlSnippets = document.querySelector("#htmlSnippets");
    els.cssSnippets = document.querySelector("#cssSnippets");
    els.jsSnippets = document.querySelector("#jsSnippets");
    els.commentPrompts = document.querySelector("#commentPrompts");
    els.commentGateToggle = document.querySelector("#commentGateToggle");
    els.liveHelp = document.querySelector("#liveHelp");
    els.hintBadge = document.querySelector("#hintBadge");
    els.themeSelect = document.querySelector("#themeSelect");
    els.editorSizeRange = document.querySelector("#editorSizeRange");
    els.uiSizeRange = document.querySelector("#uiSizeRange");
    els.previewZoomRange = document.querySelector("#previewZoomRange");
    els.largeControlsToggle = document.querySelector("#largeControlsToggle");
    els.motionToggle = document.querySelector("#motionToggle");
    state.files.html.el = els.htmlEditor;
    state.files.css.el = els.cssEditor;
    state.files.js.el = els.jsEditor;
  }

  function bindEvents() {
    els.newProjectBtn.addEventListener("click", () => chooseProject("new"));
    els.openProjectBtn.addEventListener("click", () => chooseProject("open"));
    els.newProjectTopBtn.addEventListener("click", () => chooseProject("new"));
    els.openProjectTopBtn.addEventListener("click", () => chooseProject("open"));
    els.saveBtn.addEventListener("click", () => saveAll("Saved"));
    els.downloadBtn.addEventListener("click", downloadCopies);
    els.formatBtn.addEventListener("click", formatActiveFile);
    els.addCommentBtn.addEventListener("click", addCommentAtCursor);
    els.previewToggleBtn.addEventListener("click", togglePreview);
    els.refreshPreviewBtn.addEventListener("click", refreshPreview);
    els.commentGateToggle.addEventListener("change", () => {
      state.settings.commentGate = els.commentGateToggle.checked;
      persistSettings();
      updateAllPanels();
      refreshPreview();
    });

    document.querySelectorAll("[data-editor]").forEach((button) => {
      button.addEventListener("click", () => {
        state.active = button.dataset.editor;
        updateActiveEditor();
        updateAllPanels();
      });
    });

    document.querySelectorAll("[data-snippet-group]").forEach((button) => {
      button.addEventListener("click", () => {
        showSnippetGroup(button.dataset.snippetGroup);
      });
    });

    FILE_KEYS.forEach((key) => {
      const editor = state.files[key].el;
      editor.addEventListener("input", () => handleEditorInput(key));
      editor.addEventListener("keydown", (event) => handleEditorKeydown(event, key));
      editor.addEventListener("scroll", syncLineGutter);
      editor.addEventListener("keyup", updateCursorLabel);
      editor.addEventListener("click", updateCursorLabel);
    });

    els.themeSelect.addEventListener("change", () => updateSetting("theme", els.themeSelect.value));
    els.editorSizeRange.addEventListener("input", () => updateSetting("editorSize", Number(els.editorSizeRange.value)));
    els.uiSizeRange.addEventListener("input", () => updateSetting("uiSize", Number(els.uiSizeRange.value)));
    els.previewZoomRange.addEventListener("input", () => updateSetting("previewZoom", Number(els.previewZoomRange.value)));
    els.largeControlsToggle.addEventListener("change", () => updateSetting("largeControls", els.largeControlsToggle.checked));
    els.motionToggle.addEventListener("change", () => updateSetting("reducedMotion", els.motionToggle.checked));

    window.addEventListener("message", (event) => {
      if (!event.data || event.data.source !== "pagelab-preview") return;
      state.previewError = event.data;
      renderIssues();
    });
  }

  function hydrateEditors() {
    FILE_KEYS.forEach((key) => {
      state.files[key].el.value = state.files[key].content;
    });
  }

  function updateSupportMessage() {
    if ("showDirectoryPicker" in window) {
      els.supportMessage.textContent = "Chrome or Edge will ask for folder permission after your click.";
      els.newProjectBtn.disabled = false;
      els.openProjectBtn.disabled = false;
      return;
    }

    els.supportMessage.textContent = "This browser cannot choose project folders. Open this editor in Chrome or Edge.";
    els.newProjectBtn.disabled = true;
    els.openProjectBtn.disabled = true;
  }

  async function chooseProject(mode) {
    if (!("showDirectoryPicker" in window)) {
      setStatus("Folder picker unavailable", "error");
      return;
    }

    try {
      setStatus("Choosing folder...", "warning");
      const folderHandle = await window.showDirectoryPicker({ mode: "readwrite" });
      const permitted = await verifyPermission(folderHandle);
      if (!permitted) {
        setStatus("Folder permission needed", "error");
        return;
      }
      await loadProject(folderHandle, mode);
      unlockApp(folderHandle.name);
      setStatus(mode === "new" ? "Project ready" : "Project opened", "success");
      refreshPreview();
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus("Folder not chosen", "warning");
        return;
      }
      console.error(error);
      setStatus("Could not open folder", "error");
    }
  }

  async function verifyPermission(handle) {
    const options = { mode: "readwrite" };
    if (typeof handle.queryPermission === "function") {
      const current = await handle.queryPermission(options);
      if (current === "granted") return true;
    }
    if (typeof handle.requestPermission === "function") {
      const next = await handle.requestPermission(options);
      return next === "granted";
    }
    return true;
  }

  async function loadProject(folderHandle, mode) {
    state.folderHandle = folderHandle;

    for (const key of FILE_KEYS) {
      const fileInfo = state.files[key];
      let existed = true;
      let handle;

      try {
        handle = await folderHandle.getFileHandle(fileInfo.name, { create: false });
      } catch (error) {
        existed = false;
        handle = await folderHandle.getFileHandle(fileInfo.name, { create: true });
      }

      fileInfo.handle = handle;
      fileInfo.existed = existed;

      let text = "";
      if (existed) {
        const file = await handle.getFile();
        text = await file.text();
      }

      if (!existed || (mode === "new" && text.trim() === "")) {
        text = STARTERS[key];
        await writeFile(handle, text);
      }

      fileInfo.content = text;
      fileInfo.el.value = text;
    }

    saveLocalBackup();
  }

  function unlockApp(projectName) {
    state.projectReady = true;
    state.projectName = projectName;
    els.projectName.textContent = projectName;
    els.startScreen.classList.add("is-hidden");
    els.appShell.classList.remove("is-locked");
    updateActiveEditor();
    updateAllPanels();
  }

  async function saveAll(message) {
    if (!state.projectReady || !state.folderHandle) {
      saveLocalBackup();
      setStatus("Saved in browser", "warning");
      return;
    }

    try {
      setStatus("Saving...", "warning");
      for (const key of FILE_KEYS) {
        const fileInfo = state.files[key];
        await writeFile(fileInfo.handle, fileInfo.content);
      }
      saveLocalBackup();
      setStatus(message || "Saved", "success");
    } catch (error) {
      console.error(error);
      setStatus("Save failed", "error");
    }
  }

  async function writeFile(handle, text) {
    const writable = await handle.createWritable();
    await writable.write(text);
    await writable.close();
  }

  function saveLocalBackup() {
    const backup = {
      html: state.files.html.content,
      css: state.files.css.content,
      js: state.files.js.content,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem("pagelab.backup", JSON.stringify(backup));
  }

  function queueSave() {
    saveLocalBackup();
    window.clearTimeout(state.saveTimer);
    state.saveTimer = window.setTimeout(() => {
      if (state.projectReady) {
        saveAll("Auto-saved");
      }
    }, 900);
  }

  function setStatus(message, type) {
    els.saveStatus.textContent = message;
    els.saveStatus.classList.remove("is-success", "is-warning", "is-error");
    if (type === "success") els.saveStatus.classList.add("is-success");
    if (type === "warning") els.saveStatus.classList.add("is-warning");
    if (type === "error") els.saveStatus.classList.add("is-error");
  }

  function buildSnippets() {
    Object.entries(snippetGroups).forEach(([key, snippets]) => {
      const container = els[`${key}Snippets`];
      snippets.forEach((snippet) => {
        const button = document.createElement("button");
        button.className = "snippet-button";
        button.type = "button";
        button.innerHTML = `<strong></strong><span></span>`;
        button.querySelector("strong").textContent = snippet.label;
        button.querySelector("span").textContent = snippet.hint;
        button.addEventListener("click", () => insertSnippet(key, snippet.text));
        container.appendChild(button);
      });
    });
  }

  function showSnippetGroup(group) {
    document.querySelectorAll("[data-snippet-group]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.snippetGroup === group);
    });
    document.querySelectorAll(".snippet-group").forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === `${group}Snippets`);
    });
  }

  function insertSnippet(group, text) {
    if (group !== state.active) {
      state.active = group;
      updateActiveEditor();
    }

    if (text === "HELPERS") {
      ensureHelpersInScript();
      return;
    }

    insertAtCursor(state.files[group].el, text);
    handleEditorInput(group);
  }

  function ensureHelpersInScript() {
    state.active = "js";
    updateActiveEditor();
    const current = state.files.js.el.value;
    if (hasHelperLibrary(current)) {
      setStatus("Helpers already present", "success");
      return;
    }
    state.files.js.el.value = `${HELPER_LIBRARY}\n\n${current}`;
    handleEditorInput("js");
    setStatus("Helpers inserted", "success");
  }

  function handleEditorInput(key) {
    state.files[key].content = state.files[key].el.value;
    state.previewError = null;
    updateAllPanels();
    queueSave();
    schedulePreview();
  }

  function handleEditorKeydown(event, key) {
    const editor = state.files[key].el;

    if (event.key === "Tab") {
      event.preventDefault();
      insertAtCursor(editor, "  ");
      handleEditorInput(key);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      insertSmartNewLine(editor, key);
      handleEditorInput(key);
      return;
    }

    if (key === "html" && event.key === ">") {
      const result = tryAutoCloseTag(editor);
      if (result) {
        event.preventDefault();
        handleEditorInput(key);
      }
    }
  }

  function insertAtCursor(editor, text) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const before = editor.value.slice(0, start);
    const after = editor.value.slice(end);
    editor.value = before + text + after;
    const next = start + text.length;
    editor.focus();
    editor.setSelectionRange(next, next);
  }

  function insertSmartNewLine(editor, key) {
    const start = editor.selectionStart;
    const before = editor.value.slice(0, start);
    const lineStart = before.lastIndexOf("\n") + 1;
    const currentLine = before.slice(lineStart);
    const baseIndent = currentLine.match(/^\s*/)[0];
    const trimmed = currentLine.trim();
    let extraIndent = "";

    if (key === "css" || key === "js") {
      if (trimmed.endsWith("{") || trimmed.endsWith("(") || trimmed.endsWith("[")) extraIndent = "  ";
    }

    if (key === "html") {
      const openTag = trimmed.match(/<([a-z][\w:-]*)(?:\s[^<>]*)?>$/i);
      if (openTag && !VOID_TAGS.has(openTag[1].toLowerCase()) && !trimmed.startsWith("</")) {
        extraIndent = "  ";
      }
    }

    insertAtCursor(editor, `\n${baseIndent}${extraIndent}`);
  }

  function tryAutoCloseTag(editor) {
    const start = editor.selectionStart;
    const before = editor.value.slice(0, start);
    const after = editor.value.slice(editor.selectionEnd);
    const match = before.match(/<([a-z][\w:-]*)(?:\s[^<>]*)?$/i);
    if (!match) return false;
    const tag = match[1].toLowerCase();
    const opening = match[0];
    if (opening.startsWith("</") || opening.endsWith("/") || VOID_TAGS.has(tag)) return false;
    editor.value = `${before}></${tag}>${after}`;
    const next = start + 1;
    editor.focus();
    editor.setSelectionRange(next, next);
    return true;
  }

  function updateActiveEditor() {
    FILE_KEYS.forEach((key) => {
      state.files[key].el.classList.toggle("is-active", key === state.active);
    });
    document.querySelectorAll("[data-editor]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.editor === state.active);
    });
    els.activeFileLabel.textContent = state.files[state.active].name;
    showSnippetGroup(state.active);
    updateLineGutter();
    updateCursorLabel();
    state.files[state.active].el.focus();
  }

  function updateLineGutter() {
    const editor = state.files[state.active].el;
    const count = Math.max(1, editor.value.split("\n").length);
    let lines = "";
    for (let index = 1; index <= count; index += 1) {
      lines += `${index}\n`;
    }
    els.lineGutter.textContent = lines.trimEnd();
    syncLineGutter();
  }

  function syncLineGutter() {
    els.lineGutter.scrollTop = state.files[state.active].el.scrollTop;
  }

  function updateCursorLabel() {
    const editor = state.files[state.active].el;
    const before = editor.value.slice(0, editor.selectionStart);
    const lines = before.split("\n");
    const line = lines.length;
    const column = lines[lines.length - 1].length + 1;
    els.cursorLabel.textContent = `Line ${line}, column ${column}`;
  }

  function updateAllPanels() {
    updateLineGutter();
    updateCursorLabel();
    renderIssues();
    renderHelp();
    renderCommentPrompts();
    renderCommentStatus();
  }

  function formatActiveFile() {
    const key = state.active;
    const editor = state.files[key].el;
    if (key === "html") editor.value = formatHTML(editor.value);
    if (key === "css") editor.value = formatCSS(editor.value);
    if (key === "js") editor.value = formatJS(editor.value);
    handleEditorInput(key);
    setStatus(`${state.files[key].name} formatted`, "success");
  }

  function formatHTML(text) {
    const tokens = text
      .replace(/>\s*</g, ">\n<")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    let indent = 0;

    return tokens
      .map((token) => {
        const isClosing = /^<\//.test(token);
        const isComment = /^<!--/.test(token);
        const tag = token.match(/^<\/?([a-z][\w:-]*)/i);
        if (isClosing) indent = Math.max(indent - 1, 0);
        const line = `${"  ".repeat(indent)}${token}`;
        const isOpening = tag && !isClosing && !isComment && !VOID_TAGS.has(tag[1].toLowerCase()) && !/\/>$/.test(token);
        const hasClosingSameLine = tag && new RegExp(`</${tag[1]}>`, "i").test(token);
        if (isOpening && !hasClosingSameLine) indent += 1;
        return line;
      })
      .join("\n")
      .concat("\n");
  }

  function formatCSS(text) {
    const roughLines = text
      .replace(/\{/g, " {\n")
      .replace(/\}/g, "\n}\n")
      .replace(/;/g, ";\n")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    let indent = 0;
    const lines = roughLines.map((line) => {
      if (line.startsWith("}")) indent = Math.max(indent - 1, 0);
      const output = `${"  ".repeat(indent)}${line}`;
      if (line.endsWith("{")) indent += 1;
      return output;
    });
    return `${lines.join("\n")}\n`;
  }

  function formatJS(text) {
    const roughLines = text
      .replace(/\{/g, "{\n")
      .replace(/\}/g, "\n}\n")
      .replace(/;/g, ";\n")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    let indent = 0;
    const lines = roughLines.map((line) => {
      if (line.startsWith("}") || line.startsWith(");") || line.startsWith("]")) indent = Math.max(indent - 1, 0);
      const output = `${"  ".repeat(indent)}${line}`;
      if (line.endsWith("{") || line.endsWith("(") || line.endsWith("[")) indent += 1;
      return output;
    });
    return `${lines.join("\n")}\n`;
  }

  function addCommentAtCursor() {
    const key = state.active;
    const answer = window.prompt("What is this part for?");
    if (!answer || !answer.trim()) return;
    const comment = makeComment(key, answer);
    insertAtCursor(state.files[key].el, comment);
    handleEditorInput(key);
  }

  function renderCommentStatus() {
    const missing = getMissingCommentKeys();
    if (missing.length === 0) {
      els.commentStatus.textContent = "Comments ready";
      els.commentStatus.classList.remove("is-warning", "is-error");
      els.commentStatus.classList.add("is-success");
      return;
    }
    els.commentStatus.textContent = `${missing.length} comment${missing.length === 1 ? "" : "s"} needed`;
    els.commentStatus.classList.remove("is-success", "is-error");
    els.commentStatus.classList.add("is-warning");
  }

  function renderCommentPrompts() {
    els.commentPrompts.textContent = "";

    FILE_KEYS.forEach((key) => {
      if (!needsComment(key)) return;

      const item = document.createElement("div");
      item.className = `coach-item${hasComment(key) ? " is-done" : ""}`;

      const title = document.createElement("strong");
      title.textContent = hasComment(key)
        ? `${state.files[key].name} has comments`
        : `${state.files[key].name} needs a comment`;
      item.appendChild(title);

      if (!hasComment(key)) {
        if (key === "html") {
          const sectionLabel = document.createElement("label");
          sectionLabel.textContent = "Section";
          const sectionSelect = document.createElement("select");
          detectHtmlSections().forEach((section) => {
            const option = document.createElement("option");
            option.value = section;
            option.textContent = section;
            sectionSelect.appendChild(option);
          });
          sectionLabel.appendChild(sectionSelect);
          item.appendChild(sectionLabel);
          buildCoachInput(item, key, sectionSelect);
        } else {
          buildCoachInput(item, key, null);
        }
      }

      els.commentPrompts.appendChild(item);
    });
  }

  function buildCoachInput(item, key, sectionSelect) {
    const purposeLabel = document.createElement("label");
    purposeLabel.textContent = key === "js" ? "Interaction purpose" : "Purpose";
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = key === "css" ? "page colours and spacing" : "main menu";
    purposeLabel.appendChild(input);
    item.appendChild(purposeLabel);

    const button = document.createElement("button");
    button.className = "coach-button";
    button.type = "button";
    button.textContent = "Insert comment";
    button.addEventListener("click", () => {
      const purpose = input.value.trim();
      if (!purpose) {
        input.focus();
        return;
      }
      insertCoachComment(key, purpose, sectionSelect ? sectionSelect.value : "");
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") button.click();
    });
    item.appendChild(button);
  }

  function needsComment(key) {
    return state.files[key].content.trim().length > 0;
  }

  function hasComment(key) {
    const text = state.files[key].content;
    if (key === "html") return /<!--[\s\S]*?-->/.test(text);
    if (key === "css") return /\/\*[\s\S]*?\*\//.test(text);
    return /\/\/.+|\/\*[\s\S]*?\*\//.test(text);
  }

  function getMissingCommentKeys() {
    return FILE_KEYS.filter((key) => needsComment(key) && !hasComment(key));
  }

  function detectHtmlSections() {
    const found = [];
    const regex = /<(header|nav|main|section|article|aside|footer|form|div|ul|ol|table)\b/gi;
    let match = regex.exec(state.files.html.content);
    while (match) {
      if (!found.includes(match[1].toLowerCase())) found.push(match[1].toLowerCase());
      match = regex.exec(state.files.html.content);
    }
    return found.length ? found.slice(0, 8) : ["page"];
  }

  function insertCoachComment(key, purpose, section) {
    const comment = makeComment(key, purpose);
    const file = state.files[key];
    let text = file.content;

    if (key === "html" && section && section !== "page") {
      const index = text.search(new RegExp(`<${section}\\b`, "i"));
      if (index >= 0) {
        const beforeLine = text.lastIndexOf("\n", index) + 1;
        text = `${text.slice(0, beforeLine)}${comment}${text.slice(beforeLine)}`;
      } else {
        text = `${comment}${text}`;
      }
    } else {
      text = `${comment}${text}`;
    }

    file.el.value = text;
    handleEditorInput(key);
    state.active = key;
    updateActiveEditor();
  }

  function makeComment(key, text) {
    const clean = cleanCommentText(text);
    if (key === "html") return `<!-- ${clean} -->\n`;
    if (key === "css") return `/* ${clean} */\n`;
    return `// ${clean}\n`;
  }

  function cleanCommentText(text) {
    const clean = text.replace(/-->/g, "").replace(/\*\//g, "").replace(/\s+/g, " ").trim();
    if (!clean) return "Explain this part";
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  function renderHelp() {
    const hints = getLiveHints();
    els.liveHelp.textContent = "";
    hints.forEach((hint) => {
      const row = document.createElement("div");
      row.className = "hint-row";
      const title = document.createElement("strong");
      const body = document.createElement("span");
      title.textContent = hint.title;
      body.textContent = hint.body;
      row.appendChild(title);
      row.appendChild(body);
      els.liveHelp.appendChild(row);
    });
  }

  function getLiveHints() {
    const editor = state.files[state.active].el;
    const before = editor.value.slice(0, editor.selectionStart);
    const hints = [];

    if (state.active === "html") {
      const tagMatch = before.match(/<\/?([a-z][\w:-]*)[^<>]*$/i);
      if (tagMatch) {
        const tag = tagMatch[1].toLowerCase();
        if (htmlTagHelp[tag]) hints.push({ title: htmlTagHelp[tag][0], body: htmlTagHelp[tag][1] });
      }
      hints.push({ title: "HTML comments", body: "Use <!-- comment text --> before a section." });
    }

    if (state.active === "css") {
      const propertyMatch = before.match(/([a-z-]+)\s*:?[^{};]*$/i);
      if (propertyMatch && cssHelp[propertyMatch[1]]) {
        hints.push({ title: propertyMatch[1], body: cssHelp[propertyMatch[1]] });
      }
      hints.push({ title: "CSS comments", body: "Use /* comment text */ before a group of styles." });
    }

    if (state.active === "js") {
      const helperMatch = before.match(/\b([a-zA-Z]\w*)$/);
      if (helperMatch && helperHelp[helperMatch[1]]) {
        hints.push({ title: `${helperMatch[1]}()`, body: helperHelp[helperMatch[1]] });
      }
      hints.push({ title: "Click helper", body: "whenClicked(\"#button\", function () { ... }); runs code after a click." });
    }

    const issues = analyzeAll();
    if (issues.length) {
      hints.push({ title: "Check this", body: issues[0].message });
    }

    if (!hints.length) {
      hints.push({ title: "Start typing", body: "Hints will follow the current file and cursor." });
    }

    return hints.slice(0, 4);
  }

  function analyzeAll() {
    const issues = [];
    issues.push(...validateHTML(state.files.html.content));
    issues.push(...validateCSS(state.files.css.content));
    issues.push(...validateJS(state.files.js.content));

    getMissingCommentKeys().forEach((key) => {
      issues.push({
        file: state.files[key].name,
        line: 1,
        message: `${state.files[key].name} has no comments yet.`
      });
    });

    if (state.previewError) {
      issues.push({
        file: "preview",
        line: state.previewError.line || 1,
        message: state.previewError.message || "The preview reported a JavaScript error."
      });
    }

    return issues;
  }

  function validateHTML(text) {
    const issues = [];
    const withoutComments = text.replace(/<!--[\s\S]*?-->/g, "");
    if (withoutComments.lastIndexOf("<") > withoutComments.lastIndexOf(">")) {
      issues.push({ file: "index.html", line: lineForIndex(text, withoutComments.lastIndexOf("<")), message: "An HTML tag may be missing a closing >." });
    }

    const stack = [];
    const tagRegex = /<\/?([a-z][\w:-]*)(?:\s[^<>]*)?>/gi;
    let match = tagRegex.exec(withoutComments);
    while (match) {
      const full = match[0];
      const tag = match[1].toLowerCase();
      const isClosing = full.startsWith("</");
      const isSelfClosing = full.endsWith("/>") || VOID_TAGS.has(tag);

      if (!isClosing && !isSelfClosing) {
        stack.push({ tag, index: match.index });
      }

      if (isClosing) {
        const latest = stack.pop();
        if (!latest || latest.tag !== tag) {
          issues.push({ file: "index.html", line: lineForIndex(withoutComments, match.index), message: `The </${tag}> tag does not match the last open tag.` });
        }
      }

      match = tagRegex.exec(withoutComments);
    }

    stack.slice(-4).reverse().forEach((item) => {
      issues.push({ file: "index.html", line: lineForIndex(withoutComments, item.index), message: `The <${item.tag}> tag looks unfinished.` });
    });

    return issues;
  }

  function validateCSS(text) {
    const issues = [];
    const lines = text.split("\n");
    let depth = 0;

    lines.forEach((line, index) => {
      const clean = line.replace(/\/\*.*?\*\//g, "").trim();
      if (!clean) return;
      if (clean.includes("{")) depth += countChar(clean, "{");
      if (clean.includes("}")) depth -= countChar(clean, "}");
      if (depth > 0 && clean.endsWith(";") && !clean.includes(":")) {
        issues.push({ file: "style.css", line: index + 1, message: "This CSS line may need a colon, like color: blue;" });
      }
      if (depth < 0) {
        issues.push({ file: "style.css", line: index + 1, message: "There may be an extra closing } in the CSS." });
        depth = 0;
      }
    });

    if (depth > 0) {
      issues.push({ file: "style.css", line: lines.length, message: "A CSS block may need a closing }." });
    }

    return issues;
  }

  function validateJS(text) {
    const issues = [];
    const pairs = [
      ["{", "}"],
      ["(", ")"],
      ["[", "]"]
    ];

    pairs.forEach(([open, close]) => {
      const diff = countChar(text, open) - countChar(text, close);
      if (diff > 0) issues.push({ file: "script.js", line: 1, message: `JavaScript may need ${diff} more ${close} character${diff === 1 ? "" : "s"}.` });
      if (diff < 0) issues.push({ file: "script.js", line: 1, message: `JavaScript may have too many ${close} characters.` });
    });

    ["\"", "'", "`"].forEach((quote) => {
      if (countUnescaped(text, quote) % 2 !== 0) {
        issues.push({ file: "script.js", line: 1, message: `A ${quote} quote may not be closed.` });
      }
    });

    if (usesHelpers(text) && !hasHelperLibrary(text)) {
      issues.push({ file: "script.js", line: 1, message: "Helper functions are used but the helper library is not in script.js." });
    }

    return issues;
  }

  function countChar(text, char) {
    return text.split(char).length - 1;
  }

  function countUnescaped(text, quote) {
    let count = 0;
    for (let index = 0; index < text.length; index += 1) {
      if (text[index] === quote && text[index - 1] !== "\\") count += 1;
    }
    return count;
  }

  function lineForIndex(text, index) {
    return text.slice(0, Math.max(index, 0)).split("\n").length;
  }

  function usesHelpers(text) {
    return /\b(show|hide|toggle|changeText|changeColor|addClass|removeClass|toggleClass|whenClicked|counter|swapImage|fadeIn|fadeOut)\s*\(/.test(text);
  }

  function hasHelperLibrary(text) {
    return /function\s+pageLabFind\s*\(/.test(text) && /function\s+whenClicked\s*\(/.test(text);
  }

  function renderIssues() {
    const issues = analyzeAll();
    els.issuesPanel.textContent = "";

    if (!issues.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No obvious issues found.";
      els.issuesPanel.appendChild(empty);
      return;
    }

    const list = document.createElement("ul");
    list.className = "issue-list";
    issues.slice(0, 7).forEach((issue) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = `${issue.file}:${issue.line}`;
      item.appendChild(title);
      item.append(` ${issue.message}`);
      list.appendChild(item);
    });
    els.issuesPanel.appendChild(list);
  }

  function schedulePreview() {
    window.clearTimeout(state.previewTimer);
    state.previewTimer = window.setTimeout(refreshPreview, 250);
  }

  function togglePreview() {
    state.previewVisible = !state.previewVisible;
    els.previewPanel.classList.toggle("is-hidden", !state.previewVisible);
    els.previewToggleBtn.classList.toggle("is-active", state.previewVisible);
    if (state.previewVisible) refreshPreview();
  }

  function refreshPreview() {
    if (!state.previewVisible) return;
    const missing = state.settings.commentGate ? getMissingCommentKeys() : [];
    els.previewFrame.srcdoc = missing.length ? buildCommentGateDocument(missing) : buildPreviewDocument();
  }

  function buildCommentGateDocument(missing) {
    const items = missing.map((key) => `<li>${escapeHTML(state.files[key].name)}</li>`).join("");
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: Arial, sans-serif;
      background: #f8fafc;
      color: #17202a;
    }
    main {
      width: min(520px, calc(100% - 32px));
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 24px;
      background: white;
    }
    h1 { margin: 0 0 10px; font-size: 24px; }
    p, li { line-height: 1.5; }
  </style>
</head>
<body>
  <main>
    <h1>Comment check</h1>
    <p>Add a comment in these files, then the preview will run.</p>
    <ul>${items}</ul>
  </main>
</body>
</html>`;
  }

  function buildPreviewDocument() {
    const html = state.files.html.content || "<!doctype html><html><body></body></html>";
    const css = state.files.css.content || "";
    const js = state.files.js.content || "";
    const helper = hasHelperLibrary(js) ? "" : `${HELPER_LIBRARY}\n\n`;
    const errorBridge = `window.addEventListener("error", function (event) {
  parent.postMessage({ source: "pagelab-preview", message: event.message, line: event.lineno }, "*");
});
window.addEventListener("unhandledrejection", function (event) {
  parent.postMessage({ source: "pagelab-preview", message: String(event.reason || "Unhandled promise rejection"), line: 1 }, "*");
});`;

    let documentText = html
      .replace(/<link\b[^>]*href=["']style\.css["'][^>]*>/i, "")
      .replace(/<script\b[^>]*src=["']script\.js["'][^>]*>\s*<\/script>/i, "");

    const styleTag = `<style>\n${css}\n</style>`;
    const scriptTag = `<script>\n${escapeScript(errorBridge)}\n${escapeScript(helper)}${escapeScript(js)}\n<\/script>`;

    if (/<\/head>/i.test(documentText)) {
      documentText = documentText.replace(/<\/head>/i, `${styleTag}\n</head>`);
    } else {
      documentText = `${styleTag}\n${documentText}`;
    }

    if (/<\/body>/i.test(documentText)) {
      documentText = documentText.replace(/<\/body>/i, `${scriptTag}\n</body>`);
    } else {
      documentText = `${documentText}\n${scriptTag}`;
    }

    return documentText;
  }

  function escapeScript(text) {
    return text.replace(/<\/script/gi, "<\\/script");
  }

  function escapeHTML(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function downloadCopies() {
    const missing = getMissingCommentKeys();
    if (state.settings.commentGate && missing.length) {
      const proceed = window.confirm("Some files have no comments yet. Download copies anyway?");
      if (!proceed) return;
    }

    FILE_KEYS.forEach((key, index) => {
      window.setTimeout(() => {
        const file = state.files[key];
        const blob = new Blob([file.content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = file.name;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
      }, index * 160);
    });
    setStatus("Copies downloaded", "success");
  }

  function updateSetting(key, value) {
    state.settings[key] = value;
    applySettings();
    persistSettings();
    if (key === "previewZoom") refreshPreview();
  }

  function loadSettings() {
    const saved = localStorage.getItem("pagelab.settings");
    if (!saved) return;
    try {
      Object.assign(state.settings, JSON.parse(saved));
    } catch (error) {
      console.warn("Settings could not be loaded", error);
    }
  }

  function persistSettings() {
    localStorage.setItem("pagelab.settings", JSON.stringify(state.settings));
  }

  function applySettings() {
    document.body.dataset.theme = state.settings.theme;
    document.documentElement.style.setProperty("--editor-size", `${state.settings.editorSize}px`);
    document.documentElement.style.setProperty("--ui-size", `${state.settings.uiSize}px`);
    document.documentElement.style.setProperty("--control-scale", state.settings.largeControls ? "1.14" : "1");
    const zoom = state.settings.previewZoom / 100;
    document.documentElement.style.setProperty("--preview-zoom", String(zoom));
    els.previewFrame.style.width = `${100 / zoom}%`;
    els.previewFrame.style.height = `${100 / zoom}%`;
    document.body.classList.toggle("reduced-motion", state.settings.reducedMotion);

    els.themeSelect.value = state.settings.theme;
    els.editorSizeRange.value = state.settings.editorSize;
    els.uiSizeRange.value = state.settings.uiSize;
    els.previewZoomRange.value = state.settings.previewZoom;
    els.largeControlsToggle.checked = state.settings.largeControls;
    els.motionToggle.checked = state.settings.reducedMotion;
    els.commentGateToggle.checked = state.settings.commentGate;
  }
})();
