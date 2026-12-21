const FEEDS = [
  "https://news.google.com/rss/search?q=Formula+1+when:7d&hl=es-419&gl=AR&ceid=AR:es-419",
  "https://news.google.com/rss/search?q=F%C3%B3rmula+1+pilotos+equipos&hl=es-419&gl=AR&ceid=AR:es-419"
];

function decodeEntities(s="") {
  return s.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));
}
function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i"));
  return m ? decodeEntities(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]+>/g," ").trim()) : "";
}
function sourceFrom(title) {
  const m = title.match(/\s-\s([^-]+)$/);
  return m ? m[1].trim() : "Google News";
}
function cleanTitle(title) {
  return title.replace(/\s-\s[^-]+$/, "").trim();
}
export async function onRequestGet({ request }) {
  const headers = {
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"public, max-age=300, s-maxage=600",
    "Access-Control-Allow-Origin":"*"
  };
  try {
    const results = await Promise.all(FEEDS.map(async feed => {
      const r = await fetch(feed, { headers: { "User-Agent":"PipesGunF1/1.0 news-reader" } });
      if (!r.ok) throw new Error("RSS no disponible");
      return r.text();
    }));
    const seen = new Set();
    const articles = [];
    for (const xml of results) {
      const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) || [];
      for (const item of items) {
        const rawTitle = tag(item,"title");
        const title = cleanTitle(rawTitle);
        const url = tag(item,"link");
        const date = tag(item,"pubDate");
        const description = tag(item,"description").slice(0,260);
        if (!title || !url || seen.has(url)) continue;
        seen.add(url);
        articles.push({ title, url, date, description, source: sourceFrom(rawTitle) });
      }
    }
    articles.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return new Response(JSON.stringify({ articles: articles.slice(0,24), updatedAt:new Date().toISOString() }), { headers });
  } catch (error) {
    return new Response(JSON.stringify({ articles:[], error:"No se pudo actualizar el feed de noticias." }), { status:502, headers });
  }
}
