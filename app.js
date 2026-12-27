"use strict";

// Lojas prontas. Cor só no ponto do selo: nada de logo oficial.
const LOJAS = {
  "tiktok-shop":   { nome: "TikTok Shop",   cor: "#FF3B5C" },
  "mercado-livre": { nome: "Mercado Livre", cor: "#FFE14D" },
  "shopee":        { nome: "Shopee",        cor: "#FF7A45" },
  "amazon":        { nome: "Amazon",        cor: "#FFA41C" },
  "magalu":        { nome: "Magalu",        cor: "#3D8BFF" }
};
const CATEGORIAS = ["Casa", "Limpeza", "Eletrônicos", "Cozinha", "Beleza", "Automotivo", "Ferramentas", "Moda"];
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Fonte dos produtos. Para o Supabase, troque só o corpo desta função
// (ex.: buscar a tabela e devolver a mesma lista de objetos). O resto não muda.
async function carregarProdutos() {
  return Array.isArray(window.PRODUTOS) ? window.PRODUTOS : [];
}

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const loja = (p) => LOJAS[p.loja] || { nome: p.loja || "Loja", cor: "#FFB300" };
const temLink = (p) => /^https:\/\//.test(p.link || ""); // placeholder ou link estranho = "Em breve"

function filtrar(lista, f) {
  const q = norm(f.q).trim();
  return lista.filter((p) =>
    (f.cat === "Todos" || p.categoria === f.cat) &&
    (f.loja === "todas" || p.loja === f.loja) &&
    (!q || q.split(/\s+/).every((t) => norm([p.nome, p.categoria, loja(p).nome, ...(p.destaques || [])].join(" ")).includes(t))));
}

// ---------- peças da interface ----------
const selo = (p) => `<span class="selo" style="--c:${loja(p).cor}">${esc(loja(p).nome)}</span>`;

function botao(p, curto) {
  const texto = curto ? "Comprar" : `Comprar no ${esc(loja(p).nome)}`;
  if (!temLink(p)) return `<button class="comprar" type="button" disabled>Em breve</button>`;
  return `<a class="comprar" href="${esc(p.link)}" rel="sponsored nofollow noopener" aria-label="Comprar ${esc(p.nome)} no ${esc(loja(p).nome)}"><span>${texto}</span><svg aria-hidden="true"><use href="#i-seta"/></svg></a>`;
}

const midia = (p) =>
  `<div class="midia"><video muted loop playsinline preload="none" poster="${esc(p.capa)}" data-src="${esc(p.video)}" width="720" height="900" aria-hidden="true"></video></div>`;

const destaques = (p) =>
  `<ul class="destaques">${(p.destaques || []).map((d) => `<li><svg aria-hidden="true"><use href="#i-ok"/></svg>${esc(d)}</li>`).join("")}</ul>`;

const cartao = (p) => `
  <article class="cartao anima">
    <a class="abre" href="#p/${esc(p.id)}">
      ${midia(p)}${selo(p)}
      <h3>${esc(p.nome)}</h3>
    </a>
    ${botao(p, true)}
  </article>`;

const cartaoFebre = (p) => `
  <article class="febre-cartao anima">
    <a class="abre" href="#p/${esc(p.id)}">
      ${midia(p)}${selo(p)}
      <h3>${esc(p.nome)}</h3>
    </a>
    ${destaques(p)}
    ${botao(p)}
  </article>`;

// ---------- vídeo só toca na tela; cartões entram ao rolar ----------
const olhoVideo = new IntersectionObserver((itens) => {
  for (const { target: v, isIntersecting } of itens) {
    if (isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else v.pause();
  }
}, { threshold: 0.35 });

const olhoEntrada = new IntersectionObserver((itens) => {
  for (const i of itens) if (i.isIntersecting) { i.target.classList.add("visto"); olhoEntrada.unobserve(i.target); }
}, { rootMargin: "0px 0px -8% 0px" });

function ligar(raiz) {
  if (!calmo) raiz.querySelectorAll("video[data-src]").forEach((v) => olhoVideo.observe(v));
  raiz.querySelectorAll(".anima").forEach((c) => olhoEntrada.observe(c));
}

// ---------- estado e desenho ----------
let produtos = [];
const f = { cat: "Todos", loja: "todas", q: "" };

function desenharFiltros() {
  const cats = CATEGORIAS.filter((c) => produtos.some((p) => p.categoria === c));
  const lojas = Object.keys(LOJAS).filter((l) => produtos.some((p) => p.loja === l));
  const chip = (tipo, valor, rotulo, cor) =>
    `<button type="button" class="chip${cor ? " chip-loja" : ""}" data-${tipo}="${esc(valor)}" aria-pressed="${f[tipo] === valor}"${cor ? ` style="--c:${cor}"` : ""}>${esc(rotulo)}</button>`;
  $("#filtros").innerHTML =
    chip("cat", "Todos", "Todos") + cats.map((c) => chip("cat", c, c)).join("") +
    `<span class="divisor" aria-hidden="true"></span>` +
    chip("loja", "todas", "Todas as lojas") + lojas.map((l) => chip("loja", l, LOJAS[l].nome, LOJAS[l].cor)).join("");
  $("#vazio-cats").innerHTML = cats.map((c) => chip("cat", c, c)).join("");
}

function desenhar() {
  const filtrando = f.q.trim() || f.cat !== "Todos" || f.loja !== "todas";
  const achados = filtrar(produtos, f);
  const febre = produtos.filter((p) => p.destaque).slice(0, 3);

  $("#febre").hidden = filtrando || !febre.length;
  $("#febre-lista").innerHTML = febre.map(cartaoFebre).join("");
  $("#t-lista").firstChild.textContent = filtrando ? (f.cat !== "Todos" ? f.cat + " " : "Resultados ") : "Todos os achados ";
  $("#conta").textContent = achados.length;
  $("#lista").innerHTML = achados.map(cartao).join("");
  $("#vazio").hidden = achados.length > 0;
  $("#anuncio").textContent = achados.length ? `${achados.length} achado(s)` : "Nada por aqui ainda";
  document.querySelectorAll("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === f.cat));
  document.querySelectorAll("[data-loja]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.loja === f.loja));
  ligar(document);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat],[data-loja]");
  if (!b) return;
  if (b.dataset.cat) { f.cat = b.dataset.cat; if (b.closest("#vazio")) { f.q = ""; $("#q").value = ""; } }
  else f.loja = b.dataset.loja;
  desenhar();
  b.scrollIntoView({ block: "nearest", inline: "center", behavior: calmo ? "auto" : "smooth" });
});
$("#q").addEventListener("input", (e) => { f.q = e.target.value; desenhar(); });

// ---------- detalhe com link próprio: #p/<id> (e o antigo #<id>) ----------
const dlg = $("#detalhe");

function abrir(p) {
  const mesmos = produtos.filter((x) => x.id !== p.id && x.categoria === p.categoria);
  const mais = mesmos.length ? mesmos : produtos.filter((x) => x.id !== p.id);
  $("#d-corpo").innerHTML = `
    <div class="d-produto">
      <div class="d-midia">${midia(p)}</div>
      <div class="d-info">
        <div class="d-selos">${selo(p)}<span class="d-cat">${esc(p.categoria)}</span></div>
        <h2 id="d-nome">${esc(p.nome)}</h2>
        ${destaques(p)}
        ${botao(p)}
        <p class="d-nota">O preço e o frete estão na loja: mudam todo dia.</p>
      </div>
    </div>
    ${mais.length ? `<h3 class="titulo">${mesmos.length ? "Mais achados de " + esc(p.categoria) : "Mais achados"}</h3><div class="grade">${mais.map(cartao).join("")}</div>` : ""}`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  const v = dlg.querySelector(".d-midia video");
  v.src = v.dataset.src;
  if (!calmo) v.play().catch(() => {});
  ligar(dlg);
  document.title = `${p.nome} · Febre dos Achados`;
}

function rotear() {
  const id = decodeURIComponent(location.hash.replace(/^#(p\/)?/, ""));
  const p = id && produtos.find((x) => x.id === id);
  if (p) abrir(p);
  else if (dlg.open) dlg.close();
}

window.addEventListener("hashchange", rotear);
dlg.addEventListener("close", () => {
  document.title = "Febre dos Achados · os achados dos vídeos";
  dlg.querySelectorAll("video").forEach((v) => v.pause());
  // Limpa o #p/<id> sem history.back(): quem chegou pelo link direto não sai do site ao fechar.
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
});
$("#fechar").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

// ---------- brasas subindo no fundo ----------
function brasas() {
  const cv = $("#brasas"), cx = cv.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  let w, h, ps = [];
  const nova = (inicio) => ({ x: Math.random() * w, y: inicio ? Math.random() * h : h + 10, r: 0.8 + Math.random() * 2, vy: 0.25 + Math.random() * 0.7, fase: Math.random() * 6.28, vida: 1 });
  const medir = () => {
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ps = Array.from({ length: w < 700 ? 34 : 60 }, () => nova(true));
  };
  medir(); addEventListener("resize", medir);
  (function quadro(t) {
    if (!document.hidden) {
      cx.clearRect(0, 0, w, h);
      cx.globalCompositeOperation = "lighter";
      for (const p of ps) {
        p.y -= p.vy; p.x += Math.sin(t / 900 + p.fase) * 0.3; p.vida = Math.min(1, p.y / h + 0.15);
        if (p.y < -10) Object.assign(p, nova(false));
        const a = p.vida * (0.55 + 0.45 * Math.sin(t / 200 + p.fase));
        const cor = p.r > 1.6 ? "255,179,0" : "255,90,0";
        cx.fillStyle = `rgba(${cor},${a * 0.18})`; // halo barato, sem shadowBlur
        cx.beginPath(); cx.arc(p.x, p.y, p.r * 3.2, 0, 6.28); cx.fill();
        cx.fillStyle = `rgba(${cor},${a})`;
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.28); cx.fill();
      }
    }
    requestAnimationFrame(quadro);
  })(0);
}

// ---------- topo: "DOS ACHADOS" com a largura de "FEBRE" (como na logo) e chama parada se pedirem menos movimento ----------
function ajustarTitulo() {
  const a = $(".lock .l1"), b = $(".lock .l2");
  b.style.fontSize = "";
  b.style.fontSize = parseFloat(getComputedStyle(b).fontSize) * a.getBoundingClientRect().width / b.getBoundingClientRect().width + "px";
}
document.fonts.ready.then(ajustarTitulo);
addEventListener("resize", ajustarTitulo);
if (calmo) $("#simbolo").pauseAnimations();

// ---------- início ----------
(async () => {
  produtos = await carregarProdutos();
  desenharFiltros();
  desenhar();
  rotear();
  if (!calmo) brasas();
})();

// Autoconferência barata (silenciosa quando tudo certo).
console.assert(norm("Limpadora Á Vapor") === "limpadora a vapor", "norm acento");
console.assert(!temLink({ link: "[INSERIR LINK AFILIADO]" }) && temLink({ link: "https://x" }), "temLink");
console.assert(filtrar([{ nome: "Ventilador", categoria: "Casa", loja: "tiktok-shop", destaques: [] }], { cat: "Todos", loja: "todas", q: "ventilador tiktok" }).length === 1, "filtrar");
