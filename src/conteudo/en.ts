// English content (translated from pt.ts; same shape and order).

import type { Versao, Publicos, Experiencia } from './pt';

export const versoes: { id: Versao; rotulo: string; caminho: string }[] = [
  { id: 'geral', rotulo: 'Overview', caminho: '/en/' },
  { id: 'dados', rotulo: 'Data science', caminho: '/en/data/' },
  { id: 'bioinfo', rotulo: 'Bioinformatics', caminho: '/en/bioinfo/' },
  { id: 'biodiv', rotulo: 'Biodiversity', caminho: '/en/biodiversity/' },
];

export const perfil = {
  nome: 'Alef Janguas da Costa',
  frase: 'I turn biological data into decisions — from genome to ecosystem.',
  local: 'São Paulo, Brazil',
  titulo: {
    geral: 'Bioinformatician and life sciences data scientist',
    dados: 'Data scientist in health and life sciences',
    bioinfo: 'Bioinformatician · genomics and genomic surveillance',
    biodiv: 'Biological data in service of biodiversity',
  } satisfies Record<Versao, string>,
  apresentacao: {
    geral:
      'Bioinformatician trained at the University of São Paulo (USP), with experience at the Brazilian Ministry of Health, Fundação Butantan and Instituto Adolfo Lutz. I currently apply bioinformatics and artificial intelligence to the life sciences at Marie.AI, and I run @biodiverbrasil, a science communication project about Brazilian biodiversity.',
    dados:
      'I work with health and laboratory data end to end: quality control, cross-team integration, statistical analysis and reporting for decision-makers. I have done this for AI training datasets (Marie.AI), respiratory virus surveillance (Butantan) and national SARS-CoV-2 variant reports (Brazilian Ministry of Health).',
    bioinfo:
      'Ten years working with omics data: RNA-Seq, microarrays, gene panels, bacterial genomes and viral genomic surveillance. MSc in Bioinformatics from IME-USP, founding member of the Genomas Brasil Program and member of the GA4GH plenary program committee.',
    biodiv:
      'I bring what I learned from biological data and public policy to Brazilian biodiversity: open data, good practices for data access and use, and science communication. @biodiverbrasil is where all of this becomes content for the public.',
  } satisfies Record<Versao, string>,
};

export const destaques: { valor: string; texto: string; publicos: Publicos }[] = [
  { valor: 'Founder', texto: 'founding member of the Brazilian National Program for Genomics and Precision Health — Genomas Brasil', publicos: { bioinfo: 1, dados: 2, biodiv: 2 } },
  { valor: '37', texto: 'editions of the reports on SARS-CoV-2 variants circulating in Brazil and worldwide', publicos: { dados: 1, bioinfo: 3 } },
  { valor: 'GA4GH', texto: 'program committee of the 10th Plenary of the Global Alliance for Genomics and Health (2022)', publicos: { bioinfo: 2, dados: 3 } },
  { valor: 'WHO', texto: 'Brazil’s representative in the global consultation on SARS-CoV-2 variants of concern', publicos: { bioinfo: 4, dados: 5 } },
  { valor: '3 viruses', texto: 'SARS-CoV-2, influenza and dengue in a single integrated data workflow at Butantan', publicos: { dados: 4 } },
  { valor: '5', texto: 'scientific publications, including articles in international journals such as Antibiotics (2024)', publicos: { bioinfo: 5, biodiv: 3 } },
  { valor: '@biodiverbrasil', texto: 'science communication project about Brazilian biodiversity, built on open data', publicos: { biodiv: 1 } },
];

export const experiencias: Experiencia[] = [
  {
    periodo: '2024 — present',
    org: 'Marie.AI',
    cargo: 'Senior Bioinformatics and Data Insights Analyst',
    itens: [
      'Data quality control for artificial intelligence training datasets.',
      'Transcriptomic analysis (RNA-Seq) to identify biomarkers and candidate genes in ovarian cancer, including biological network analysis.',
      'Statistical methods and bioinformatics pipelines to extract insights from genomic and life sciences data.',
    ],
    publicos: { dados: 1, bioinfo: 1, biodiv: 3 },
  },
  {
    periodo: '2023 — 2024',
    org: 'Fundação Butantan · CeVIVAS',
    cargo: 'Administrative Analyst (mid-level) — data and bioinformatics',
    itens: [
      'Quality control of the database of the Center for Viral Surveillance and Serological Assessment (CeVIVAS).',
      'Integration of the data flow across diagnostics, sequencing, bioinformatics and analysis, covering SARS-CoV-2, influenza and dengue samples.',
      'Reports and presentations for internal management and external partners; process optimization.',
    ],
    publicos: { dados: 2, bioinfo: 3 },
  },
  {
    periodo: '2022 — 2023',
    org: 'Instituto Adolfo Lutz',
    cargo: 'Bioinformatician',
    itens: [
      'Genomic surveillance of respiratory viruses at the São Paulo State Central Public Health Laboratory.',
      'Support for bioinformatics software and update of the genomic surveillance workflow of the Strategic Laboratory.',
      'Consulting on bacterial genome software and pipelines for the Microorganism Collection Unit and the Bacteriology Center.',
    ],
    publicos: { bioinfo: 2, dados: 4 },
  },
  {
    periodo: '2020 — 2021',
    org: 'Brazilian Ministry of Health · Decit/SCTIE',
    cargo: 'Technical Consultant in bioinformatics and genomic data science',
    itens: [
      'Founding member and member of the coordination team of the Genomas Brasil Program.',
      'Policies and technical guidelines on research ethics involving the human genome and on the generation, security, access and use of genomic data.',
      'Genomas Brasil cloud database for linked genomic and health data.',
      'Weekly reports on circulating SARS-CoV-2 variants (37 editions).',
      'Representative in the BRICS SARS-CoV-2 sequencing network and in the WHO global consultation on variants of concern.',
      'Design of multiprofessional residency programs in Genetics and Genomics and in Genetic Counseling.',
    ],
    publicos: { bioinfo: 4, dados: 3, biodiv: 1 },
  },
  {
    periodo: '2017 — 2019',
    org: 'Hospital das Clínicas da FMRP-USP · HC Criança',
    cargo: 'Bioinformatics contractor',
    itens: ['Microarray-based diagnosis of childhood leukemia and pediatric adrenal tumors.'],
    publicos: { bioinfo: 5 },
  },
  {
    periodo: '2016 — 2018',
    org: 'Hemocentro de Ribeirão Preto',
    cargo: 'Bioinformatics research intern',
    itens: ['Endometriosis and cancer: RNA-Seq, gene panels, microarray expression and comparative analysis.'],
    publicos: { bioinfo: 6 },
  },
  {
    periodo: '2013 — 2016',
    org: 'USP Ribeirão Preto',
    cargo: 'Web and mobile developer',
    itens: [
      'MieloFórum (Mielo+): online forum for people with spina bifida and their families, certified with the international HONcode seal.',
      'GuiaTB: Android app of the Brazilian Manual of Recommendations for Tuberculosis Control, built for the Ministry of Health.',
    ],
    publicos: { dados: 5 },
  },
];

export const projetos: { nome: string; texto: string; links: { rotulo: string; url: string }[]; publicos: Publicos }[] = [
  {
    nome: '@biodiverbrasil',
    texto: 'Science communication about Brazilian biodiversity using open data: species, fun facts and science, posted on social media by an open-source bot.',
    links: [
      { rotulo: 'Bluesky', url: 'https://bsky.app/profile/biodiverbrasil.bsky.social' },
      { rotulo: 'GitHub', url: 'https://github.com/biodiverbrasil' },
    ],
    publicos: { biodiv: 1, dados: 1, bioinfo: 1 },
  },
];

export const publicacoes: { ref: string; ano: number; publicos: Publicos }[] = [
  { ano: 2024, ref: 'Vieira T. et al. (including Da Costa A. J.). Polymyxin Resistance in Salmonella: Exploring Mutations and Genetic Determinants of Non-Human Isolates. Antibiotics, v. 13, p. 110.', publicos: { bioinfo: 1, dados: 3, biodiv: 2 } },
  { ano: 2024, ref: 'Veronez L. C.; Janguas A.; Santos P. Potential Epigenetic Candidates for Early Biomarkers in Ovarian Cancer: A Literature Review. International Journal of Health Science, v. 4.', publicos: { bioinfo: 2, dados: 2 } },
  { ano: 2024, ref: 'Santos P.; Veronez L. C.; Janguas A. Analysis and Comparison of the ROMA Index with Hemogram Data and Clinical Signs and Symptoms in Brazilian Women with Ovarian Cancer. International Journal of Health Science, v. 4.', publicos: { bioinfo: 3, dados: 1 } },
  { ano: 2023, ref: 'Janguas A. C.; Meola J.; Silva Junior W. A. Aplicação de ferramentas de Bioinformática para análise de expressão gênica por RNA-seq de células-tronco mesenquimais endometriais no fluxo menstrual (MenSCs) de mulheres com e sem endometriose [Application of bioinformatics tools to RNA-seq gene expression analysis of endometrial mesenchymal stem cells from menstrual blood (MenSCs) of women with and without endometriosis]. Atena Editora (book, 54 pp.).', publicos: { bioinfo: 4, biodiv: 3 } },
  { ano: 2019, ref: 'Marcossi Cintra M. et al. Análise da acessibilidade, acessos e certificações das informações de um fórum virtual de saúde [Analysis of the accessibility, access and information certification of an online health forum]. Revista Portuguesa de Enfermagem de Reabilitação, v. 2, p. 12–19.', publicos: { dados: 4 } },
];

export const formacao = [
  { periodo: '2018 — 2021', titulo: 'MSc in Bioinformatics', inst: 'IME — Universidade de São Paulo', detalhe: 'A methodology for the computational characterization of genes encoding hypothetical proteins in Leishmania braziliensis.' },
  { periodo: '2013 — 2017', titulo: 'BSc in Biomedical Informatics', inst: 'FMRP — Universidade de São Paulo', detalhe: 'Differential transcript profile of menstrual blood mesenchymal stem cells from women with endometriosis (FAPESP scholarship). Three undergraduate research projects.' },
];

export const competencias: { grupo: string; itens: string[]; publicos: Publicos }[] = [
  { grupo: 'Languages and environment', itens: ['Python (pandas)', 'R', 'Bash', 'Linux', 'Jupyter', 'Conda'], publicos: { dados: 1, bioinfo: 2, biodiv: 2 } },
  { grupo: 'Bioinformatics', itens: ['RNA-Seq', 'Bioconductor', 'Microarray', 'Gene panels', 'Bacterial genomes', 'Genomic surveillance', 'Biological networks'], publicos: { bioinfo: 1, dados: 3 } },
  { grupo: 'Data', itens: ['Quality control', 'Data integration', 'Databases', 'Statistics', 'Cloud (GCP)', 'Management reporting'], publicos: { dados: 2, bioinfo: 3, biodiv: 1 } },
  { grupo: 'Policy and governance', itens: ['Ethics in genomic research', 'Data security and access', 'Precision health'], publicos: { bioinfo: 4, dados: 4, biodiv: 3 } },
];

export const idiomas = ['Portuguese — native', 'English — fluent', 'Spanish — basic'];

export const premios = [
  '2015 · Honorable Mention at the 23rd SIICUSP (USP International Symposium of Undergraduate Research) — accessibility and certification analysis of an online health forum',
  '2015 · Recognition at the 9th REABILIDADES Congress (Porto, Portugal) — MieloFórum',
];

export const contato = {
  email: 'alefjcosta [at] gmail [dot] com',
  links: [
    { rotulo: 'LinkedIn', url: 'https://www.linkedin.com/in/alefjan/' },
    { rotulo: 'Lattes', url: 'http://lattes.cnpq.br/3300321290493784' },
    { rotulo: 'GitHub', url: 'https://github.com/alefjan' },
  ],
};

export const textos = {
  verComo: 'View as',
  destaques: 'Highlights',
  experiencia: 'Experience',
  projetos: 'Projects',
  publicacoes: 'Publications',
  formacao: 'Education',
  competencias: 'Skills',
  idiomas: 'Languages',
  premios: 'Awards',
  contato: 'Contact',
  inicio: 'start',
  fim: 'stop',
  idioma: 'Language',
  fotoDe: 'Photo of',
};

// Language of this page (HTML lang attribute).
export const lang = 'en';
