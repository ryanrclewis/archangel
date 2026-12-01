import { normalizeIdentifier } from "@/app/data/project_catalog";

export type PrincipleCitation = {
  documentTitle: string;
  author: string;
  publicationYear: string;
  sourceUrl: string;
  description: string;
};

const CITATIONS_BY_PRINCIPLE_IDENTIFIER: Record<string, PrincipleCitation> = {
  "magnificent-humanity": {
    documentTitle: "Magnifica Humanitas",
    author: "Pope Leo XIV",
    publicationYear: "2026",
    sourceUrl:
      "https://www.vaticannews.va/en/pope/news/2026-05/pope-leo-xiv-first-encyclical-magnifica-humanitas.html",
    description:
      "Projects associated with Pope Leo XIV's encyclical Magnifica Humanitas (2026), which addresses the dignity of the human person in relation to technological systems.",
  },
  "the-human-heart": {
    documentTitle: "Dilexit Nos",
    author: "Pope Francis",
    publicationYear: "2024",
    sourceUrl:
      "https://www.vatican.va/content/francesco/en/encyclicals/documents/20241024-enciclica-dilexit-nos.html",
    description:
      "Projects associated with Pope Francis's encyclical Dilexit Nos (2024), concerning interiority, personal memory, and interpersonal relationships.",
  },
  fraternity: {
    documentTitle: "Fratelli Tutti",
    author: "Pope Francis",
    publicationYear: "2020",
    sourceUrl:
      "https://www.vatican.va/content/francesco/en/encyclicals/documents/papa-francesco_20201003_enciclica-fratelli-tutti.html",
    description:
      "Projects associated with Pope Francis's encyclical Fratelli Tutti (2020), concerning civic association, mutual obligation, and public cooperation.",
  },
  "our-common-home": {
    documentTitle: "Laudato Si'",
    author: "Pope Francis",
    publicationYear: "2015",
    sourceUrl:
      "https://www.vatican.va/content/francesco/en/encyclicals/documents/papa-francesco_20150524_enciclica-laudato-si.html",
    description:
      "Projects associated with Pope Francis's encyclical Laudato Si' (2015), concerning environmental administration, water resources, and forest management.",
  },
  light: {
    documentTitle: "Lumen Fidei",
    author: "Pope Francis",
    publicationYear: "2013",
    sourceUrl:
      "https://www.vatican.va/content/francesco/en/encyclicals/documents/papa-francesco_20130629_enciclica-lumen-fidei.html",
    description:
      "Projects associated with Pope Francis's encyclical Lumen Fidei (2013), concerning intelligibility, public knowledge, and faith.",
  },
  truth: {
    documentTitle: "Caritas in Veritate",
    author: "Pope Benedict XVI",
    publicationYear: "2009",
    sourceUrl:
      "https://www.vatican.va/content/benedict-xvi/en/encyclicals/documents/hf_ben-xvi_enc_20090629_caritas-in-veritate.html",
    description:
      "Projects associated with Pope Benedict XVI's encyclical Caritas in Veritate (2009), concerning verifiable information, institutional transparency, and human development.",
  },
  hope: {
    documentTitle: "Spe Salvi",
    author: "Pope Benedict XVI",
    publicationYear: "2007",
    sourceUrl:
      "https://www.vatican.va/content/benedict-xvi/en/encyclicals/documents/hf_ben-xvi_enc_20071130_spe-salvi.html",
    description:
      "Projects associated with Pope Benedict XVI's encyclical Spe Salvi (2007), which distinguishes technical progress from moral and historical hope.",
  },
  love: {
    documentTitle: "Deus Caritas Est",
    author: "Pope Benedict XVI",
    publicationYear: "2005",
    sourceUrl:
      "https://www.vatican.va/content/benedict-xvi/en/encyclicals/documents/hf_ben-xvi_enc_20051225_deus-caritas-est.html",
    description:
      "Projects associated with Pope Benedict XVI's encyclical Deus Caritas Est (2005), concerning direct service and institutional charity.",
  },
  faith: {
    documentTitle: "Fides et Ratio",
    author: "Pope St. John Paul II",
    publicationYear: "1998",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_14091998_fides-et-ratio.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Fides et Ratio (1998), concerning historical preservation, religious scholarship, and open inquiry.",
  },
  reason: {
    documentTitle: "Fides et Ratio",
    author: "Pope St. John Paul II",
    publicationYear: "1998",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_14091998_fides-et-ratio.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Fides et Ratio (1998), concerning empirical investigation, structured analysis, and formal reasoning.",
  },
  unity: {
    documentTitle: "Ut Unum Sint",
    author: "Pope St. John Paul II",
    publicationYear: "1995",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_25051995_ut-unum-sint.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Ut Unum Sint (1995), concerning shared standards and institutional coherence.",
  },
  life: {
    documentTitle: "Evangelium Vitae",
    author: "Pope St. John Paul II",
    publicationYear: "1995",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_25031995_evangelium-vitae.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Evangelium Vitae (1995), concerning human life, maternal and infant health, and physical safety.",
  },
  labor: {
    documentTitle: "Centesimus Annus",
    author: "Pope St. John Paul II",
    publicationYear: "1991",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_01051991_centesimus-annus.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Centesimus Annus (1991), concerning occupational tools, organizational structure, and human work.",
  },
  capital: {
    documentTitle: "Rerum Novarum",
    author: "Pope Leo XIII",
    publicationYear: "1891",
    sourceUrl:
      "https://www.vatican.va/content/leo-xiii/en/encyclicals/documents/hf_l-xiii_enc_15051891_rerum-novarum.html",
    description:
      "Projects associated with Pope Leo XIII's encyclical Rerum Novarum (1891), concerning industrial production, commerce, and the obligations between enterprise and labor.",
  },
  evangelization: {
    documentTitle: "Redemptoris Missio",
    author: "Pope St. John Paul II",
    publicationYear: "1990",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_07121990_redemptoris-missio.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Redemptoris Missio (1990), concerning public communication of Christian texts, history, and ministry.",
  },
  charity: {
    documentTitle: "Sollicitudo Rei Socialis",
    author: "Pope St. John Paul II",
    publicationYear: "1987",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_30121987_sollicitudo-rei-socialis.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Sollicitudo Rei Socialis (1987), concerning social interdependence and public service.",
  },
  dignity: {
    documentTitle: "Laborem Exercens",
    author: "Pope St. John Paul II",
    publicationYear: "1981",
    sourceUrl:
      "https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_14091981_laborem-exercens.html",
    description:
      "Projects associated with Pope St. John Paul II's encyclical Laborem Exercens (1981), concerning accessibility conformance and equal usability across physical and sensory capabilities.",
  },
  "our-posterity": {
    documentTitle: "Humanae Vitae",
    author: "Pope St. Paul VI",
    publicationYear: "1968",
    sourceUrl:
      "https://www.vatican.va/content/paul-vi/en/encyclicals/documents/hf_p-vi_enc_25071968_humanae-vitae.html",
    description:
      "Projects associated with Pope St. Paul VI's encyclical Humanae Vitae (1968), concerning family life, fertility observation, and intergenerational record keeping.",
  },
  prosperity: {
    documentTitle: "Populorum Progressio",
    author: "Pope St. Paul VI",
    publicationYear: "1967",
    sourceUrl:
      "https://www.vatican.va/content/paul-vi/en/encyclicals/documents/hf_p-vi_enc_26031967_populorum.html",
    description:
      "Projects associated with Pope St. Paul VI's encyclical Populorum Progressio (1967), concerning household stewardship, resource conservation, and economic self-reliance.",
  },
  "peace-on-earth": {
    documentTitle: "Pacem in Terris",
    author: "Pope St. John XXIII",
    publicationYear: "1963",
    sourceUrl:
      "https://www.vatican.va/content/john-xxiii/en/encyclicals/documents/hf_j-xxiii_enc_11041963_pacem.html",
    description:
      "Projects associated with Pope St. John XXIII's encyclical Pacem in Terris (1963), concerning public order, civic rights, and institutional stability.",
  },
  subsidiarity: {
    documentTitle: "Quadragesimo Anno",
    author: "Pope Pius XI",
    publicationYear: "1931",
    sourceUrl:
      "https://www.vatican.va/content/pius-xi/en/encyclicals/documents/hf_p-xi_enc_19310515_quadragesimo-anno.html",
    description:
      "Projects associated with Pope Pius XI's encyclical Quadragesimo Anno (1931), under which data custody and operational authority remain at the most local capable level.",
  },
  liberty: {
    documentTitle: "Declaration of Independence",
    author: "Second Continental Congress",
    publicationYear: "1776",
    sourceUrl: "https://www.archives.gov/founding-docs/declaration-transcript",
    description:
      "Projects associated with the Declaration of Independence (1776), concerning individual agency, speech, and self-governance.",
  },
  "the-pursuit-of-happiness": {
    documentTitle: "Declaration of Independence",
    author: "Second Continental Congress",
    publicationYear: "1776",
    sourceUrl: "https://www.archives.gov/founding-docs/declaration-transcript",
    description:
      "Projects associated with the Declaration of Independence (1776), concerning domestic life, cultural participation, and voluntary association.",
  },
  justice: {
    documentTitle: "Constitution of the United States",
    author: "Constitutional Convention",
    publicationYear: "1787",
    sourceUrl:
      "https://www.senate.gov/about/origins-foundations/senate-and-constitution/constitution.htm",
    description:
      "Projects associated with the Preamble to the Constitution of the United States (1787), concerning regulatory administration, public accountability, and equal access to public records.",
  },
  "domestic-tranquility": {
    documentTitle: "Constitution of the United States",
    author: "Constitutional Convention",
    publicationYear: "1787",
    sourceUrl:
      "https://www.senate.gov/about/origins-foundations/senate-and-constitution/constitution.htm",
    description:
      "Projects associated with the Preamble to the Constitution of the United States (1787), concerning public safety, civil preparedness, and municipal administration.",
  },
  "the-common-defense": {
    documentTitle: "Constitution of the United States",
    author: "Constitutional Convention",
    publicationYear: "1787",
    sourceUrl:
      "https://www.senate.gov/about/origins-foundations/senate-and-constitution/constitution.htm",
    description:
      "Projects associated with the Preamble to the Constitution of the United States (1787), concerning defense engineering and infrastructure resilience.",
  },
  "the-general-welfare": {
    documentTitle: "Constitution of the United States",
    author: "Constitutional Convention",
    publicationYear: "1787",
    sourceUrl:
      "https://www.senate.gov/about/origins-foundations/senate-and-constitution/constitution.htm",
    description:
      "Projects associated with the Preamble to the Constitution of the United States (1787), concerning public health, sanitation inspection, and public utilities.",
  },
  "the-united-states-of-america": {
    documentTitle: "Constitution of the United States",
    author: "Constitutional Convention",
    publicationYear: "1787",
    sourceUrl:
      "https://www.senate.gov/about/origins-foundations/senate-and-constitution/constitution.htm",
    description:
      "Projects associated with the Constitution of the United States (1787), concerning American public institutions and civic infrastructure.",
  },
};

export function getPrincipleCitation(
  principleIdentifierOrName: string,
): PrincipleCitation | undefined {
  return CITATIONS_BY_PRINCIPLE_IDENTIFIER[
    normalizeIdentifier(principleIdentifierOrName)
  ];
}
