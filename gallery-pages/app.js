const FOLDERS = [
  { key: "images", label: "images", extensions: ["jpg","jpeg","png","gif","webp","avif","svg"] },
  { key: "videos", label: "videos", extensions: ["mp4","webm","mov","m4v","ogg"] },
  { key: "downloads", label: "downloads", extensions: [] }
];

const statusEl = document.getElementById("status");
const updatedEl = document.getElementById("updated");

function repoInfo() {
  const host = location.hostname;
  if (!host.endsWith(".github.io")) throw new Error("Open this site through GitHub Pages.");
  const owner = host.split(".")[0];
  const parts = location.pathname.split("/").filter(Boolean);
  const repo = parts[0] || `${owner}.github.io`;
  return { owner, repo };
}

function apiUrl(folder) {
  const { owner, repo } = repoInfo();
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${folder}?ref=main`;
}

function rawUrl(path) {
  const { owner, repo } = repoInfo();
  return `https://raw.githubusercontent.com/${owner}/${repo}/main/${path.split("/").map(encodeURIComponent).join("/")}`;
}

function formatBytes(bytes) {
  if (!bytes) return "";
  const units = ["B","KB","MB","GB"];
  let i = 0, n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function ext(name) {
  return name.split(".").pop().toLowerCase();
}

async function listFolder(folder) {
  const res = await fetch(apiUrl(folder), {
    headers: { "Accept": "application/vnd.github+json" },
    cache: "no-store"
  });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data.filter(x => x.type === "file") : [];
}

function renderImages(files) {
  const grid = document.getElementById("images-grid");
  grid.innerHTML = "";
  files.forEach(file => {
    const card = document.createElement("a");
    card.className = "image-card";
    card.href = rawUrl(file.path);
    card.target = "_blank";
    card.rel = "noopener";
    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = file.name;
    img.src = rawUrl(file.path);
    const label = document.createElement("div");
    label.className = "image-label";
    label.textContent = file.name;
    card.append(img, label);
    grid.appendChild(card);
  });
  document.getElementById("images-count").textContent = `${files.length} ${files.length === 1 ? "FILE" : "FILES"}`;
  document.getElementById("images-empty").hidden = files.length !== 0;
}

function renderVideos(files) {
  const grid = document.getElementById("videos-grid");
  grid.innerHTML = "";
  files.forEach(file => {
    const card = document.createElement("div");
    card.className = "video-card";
    const video = document.createElement("video");
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    video.src = rawUrl(file.path);
    const meta = document.createElement("div");
    meta.className = "video-meta";
    meta.innerHTML = `<div class="video-name">${escapeHtml(file.name)}</div><div class="video-size">${formatBytes(file.size)}</div>`;
    card.append(video, meta);
    grid.appendChild(card);
  });
  document.getElementById("videos-count").textContent = `${files.length} ${files.length === 1 ? "FILE" : "FILES"}`;
  document.getElementById("videos-empty").hidden = files.length !== 0;
}

function renderDownloads(files) {
  const list = document.getElementById("downloads-list");
  list.innerHTML = "";
  files.forEach(file => {
    const a = document.createElement("a");
    a.className = "download-item";
    a.href = rawUrl(file.path);
    a.download = file.name;
    targetDownload(a, file.name);
    const icon = document.createElement("div");
    icon.className = "file-icon";
    icon.textContent = ext(file.name).slice(0,5).toUpperCase() || "FILE";
    const info = document.createElement("div");
    info.className = "file-info";
    info.innerHTML = `<div class="file-name">${escapeHtml(file.name)}</div><div class="file-size">${formatBytes(file.size)}</div>`;
    const arrow = document.createElement("div");
    arrow.className = "arrow";
    arrow.textContent = "↗";
    a.append(icon, info, arrow);
    list.appendChild(a);
  });
  document.getElementById("downloads-count").textContent = `${files.length} ${files.length === 1 ? "FILE" : "FILES"}`;
  document.getElementById("downloads-empty").hidden = files.length !== 0;
}

function targetDownload(a, name) {
  // GitHub's raw host may ignore the HTML download attribute for cross-origin files,
  // so open in a new tab if the browser cannot force a download.
  a.target = "_blank";
  a.rel = "noopener";
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[c]));
}

async function load() {
  try {
    statusEl.classList.remove("error");
    statusEl.querySelector("span:last-child").textContent = "Syncing…";
    const [images, videos, downloads] = await Promise.all([
      listFolder("images"), listFolder("videos"), listFolder("downloads")
    ]);
    renderImages(images.filter(x => FOLDERS[0].extensions.includes(ext(x.name))));
    renderVideos(videos.filter(x => FOLDERS[1].extensions.includes(ext(x.name))));
    renderDownloads(downloads);
    statusEl.querySelector("span:last-child").textContent = "Live · synced with GitHub";
    updatedEl.textContent = `Updated ${new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}`;
  } catch (err) {
    console.error(err);
    statusEl.classList.add("error");
    statusEl.querySelector("span:last-child").textContent = "Unable to sync";
    updatedEl.textContent = "Check the repository and Pages URL";
  }
}

load();
setInterval(load, 60000);
