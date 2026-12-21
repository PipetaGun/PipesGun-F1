const grid = document.querySelector("#newsGrid");
const statusEl = document.querySelector("#updateStatus");
let articles = [];
let activeFilter = "all";

function cleanText(value="") {
  const doc = new DOMParser().parseFromString(value, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}
function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "RECIENTE";
  return new Intl.DateTimeFormat("es-AR", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit", timeZone:"America/Argentina/Buenos_Aires" }).format(date).toUpperCase();
}
function categoryFor(article) {
  const text = `${article.title} ${article.source}`.toLowerCase();
  if (/verstappen|hamilton|leclerc|norris|piastri|alonso|sainz|russell|piloto|driver/.test(text)) return "drivers";
  if (/ferrari|mclaren|mercedes|red bull|williams|alpine|aston martin|haas|sauber|audi|cadillac|equipo|team/.test(text)) return "teams";
  return "f1";
}
function render() {
  const filtered = activeFilter === "all" ? articles : articles.filter(a => categoryFor(a) === activeFilter);
  if (!filtered.length) {
    grid.innerHTML = '<div class="loading-card"><p>No hay noticias en esta categoría por ahora. Probá con “Todas”.</p></div>';
    return;
  }
  grid.innerHTML = filtered.map((a, i) => `
    <article class="news-card">
      <div class="card-meta"><span>${categoryFor(a)==="drivers"?"PILOTOS":categoryFor(a)==="teams"?"EQUIPOS":"FÓRMULA 1"}</span><span class="card-date">${formatDate(a.date)}</span></div>
      <h3>${escapeHtml(a.title)}</h3>
      <p>${escapeHtml(a.description || "Leé la cobertura completa en el medio que publicó esta información.")}</p>
      <div class="card-bottom"><span>${escapeHtml(a.source || "FUENTE EXTERNA")}</span><a href="${safeUrl(a.url)}" target="_blank" rel="noopener noreferrer">LEER EN FUENTE ↗</a></div>
    </article>`).join("");
}
function escapeHtml(s="") { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function safeUrl(url) { try { const u = new URL(url); return ["https:","http:"].includes(u.protocol) ? u.href : "#"; } catch { return "#"; } }

async function loadNews() {
  try {
    const response = await fetch("/api/news", { headers: { "Accept":"application/json" } });
    if (!response.ok) throw new Error("No se pudo consultar el feed");
    const data = await response.json();
    articles = (data.articles || []).slice(0, 18);
    if (!articles.length) throw new Error("El feed no devolvió noticias");
    statusEl.textContent = `ACTUALIZADO ${new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",timeZone:"America/Argentina/Buenos_Aires"})} · ARG`;
    render();
  } catch (error) {
    statusEl.textContent = "ACTUALIDAD NO DISPONIBLE";
    grid.innerHTML = `<div class="loading-card"><p>No pudimos cargar las noticias en este momento. Volvé a intentarlo más tarde.</p></div>`;
  }
}
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active"); activeFilter = button.dataset.filter; render();
}));
document.querySelector("#year").textContent = new Date().getFullYear();

// Reemplazar este enlace por la URL exacta del canal cuando esté confirmada.
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@PipesGun";
document.querySelector("#youtubeLink").href = YOUTUBE_CHANNEL_URL;
document.querySelector("#youtubeCta").href = YOUTUBE_CHANNEL_URL;
loadNews();
setInterval(loadNews, 10 * 60 * 1000);
