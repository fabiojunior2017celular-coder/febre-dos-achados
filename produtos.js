// Todos os achados do site saem desta lista. O primeiro é o mais novo e aparece primeiro.
// Produto novo: copie um bloco, troque os campos e ponha no começo da lista.
//   id        palavra curta, sem espaço nem acento: vira o link direto (site/#p/<id>)
//   categoria Casa, Limpeza, Eletrônicos, Cozinha, Beleza, Automotivo, Ferramentas ou Moda
//   loja      tiktok-shop, mercado-livre, shopee, amazon ou magalu
//   destaque  true = entra na faixa "Em febre" (no máximo 3 aparecem)
//   link      o link de afiliado (começa com https://). Sem ele, o botão fica "Em breve".
// Fatos só da loja ou das peças aprovadas. Nada de preço: muda todo dia.
window.PRODUTOS = [
  {
    id: "mop",
    nome: "Mop Spray 3 em 1",
    categoria: "Limpeza",
    loja: "tiktok-shop",
    destaque: true,
    destaques: [
      "Reservatório de 380 ml no próprio cabo",
      "Gatilho que borrifa só o que precisa",
      "Borrifa, limpa e seca, sem balde"
    ],
    link: "https://vt.tiktok.com/ZS9mhPNkaofSS-EQa85/",
    video: "midia/mop-spray.mp4",
    capa: "midia/mop-spray-capa.jpg"
  },
  {
    id: "copotermico",
    nome: "Kit 2 Copos Térmicos Inox",
    categoria: "Cozinha",
    loja: "tiktok-shop",
    destaque: true,
    destaques: [
      "Gelado por até 24 h, quente por até 12 h",
      "Copos de 1200 ml e 600 ml",
      "Canudo de inox, capinha e escovinha"
    ],
    link: "https://vt.tiktok.com/ZS9mhPdp6BbfC-3Crqz/",
    video: "midia/copo-termico.mp4",
    capa: "midia/copo-termico-capa.jpg"
  },
  {
    id: "ventilador",
    nome: "Ventilador Lâmpada E27",
    categoria: "Casa",
    loja: "tiktok-shop",
    destaque: true,
    destaques: [
      "Luz e ventilador num aparelho só",
      "Rosqueia no bocal E27",
      "Controle remoto com 3 tons de luz e 3 velocidades"
    ],
    link: "https://vt.tiktok.com/ZS9m2swbVdyG2-e8BZD/",
    video: "midia/ventilador.mp4",
    capa: "midia/ventilador-capa.jpg"
  },
  {
    id: "limpadora",
    nome: "Limpadora a Vapor Portátil",
    categoria: "Limpeza",
    loja: "tiktok-shop",
    destaque: true,
    destaques: [
      "Vapor a até 100°C",
      "Amolece gordura e solta a sujeira do rejunte",
      "Vem com 6 acessórios"
    ],
    link: "https://vt.tiktok.com/ZS9m2GJJ6DCPD-pVLUE/",
    video: "midia/limpadora.mp4",
    capa: "midia/limpadora-capa.jpg"
  }
];
