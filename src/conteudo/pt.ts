// Conteúdo em português (fonte das traduções).
// Nível 1: só o que já é público no CV, no Lattes e no LinkedIn.
// `publicos` diz em quais versões o item aparece e em que ordem (1 = primeiro).
// Na versão "geral" tudo aparece, na ordem em que está aqui.

export type Versao = 'geral' | 'dados' | 'bioinfo' | 'biodiv';
export type Publicos = Partial<Record<Exclude<Versao, 'geral'>, number>>;

export const versoes: { id: Versao; rotulo: string; caminho: string }[] = [
  { id: 'geral', rotulo: 'Geral', caminho: '/' },
  { id: 'dados', rotulo: 'Ciência de dados', caminho: '/dados/' },
  { id: 'bioinfo', rotulo: 'Bioinformática', caminho: '/bioinfo/' },
  { id: 'biodiv', rotulo: 'Biodiversidade', caminho: '/biodiversidade/' },
];

export const perfil = {
  nome: 'Alef Janguas da Costa',
  frase: 'Transformo dados biológicos em decisão — do genoma ao ecossistema.',
  local: 'São Paulo, Brasil',
  // Título curto (cargo) e apresentação por versão.
  titulo: {
    geral: 'Bioinformata e cientista de dados em ciências da vida',
    dados: 'Cientista de dados em saúde e ciências da vida',
    bioinfo: 'Bioinformata · genômica e vigilância genômica',
    biodiv: 'Dados biológicos a serviço da biodiversidade',
  } satisfies Record<Versao, string>,
  apresentacao: {
    geral:
      'Bioinformata formado pela USP, com passagem pelo Ministério da Saúde, pela Fundação Butantan e pelo Instituto Adolfo Lutz. Hoje aplico bioinformática e inteligência artificial às ciências da vida na Marie.AI e mantenho o @biodiverbrasil, projeto de divulgação sobre a biodiversidade brasileira.',
    dados:
      'Trabalho com dados de saúde e de laboratório de ponta a ponta: controle de qualidade, integração entre setores, análise estatística e relatórios para quem decide. Já fiz isso em bases para treino de IA (Marie.AI), na vigilância de vírus respiratórios (Butantan) e em informes nacionais de variantes (Ministério da Saúde).',
    bioinfo:
      'Dez anos com dados ômicos: RNA-Seq, microarray, painéis de genes, genomas de bactérias e vigilância genômica de vírus. Mestre em Bioinformática pelo IME-USP, membro fundador do Programa Genomas Brasil e do comitê de programa da plenária do GA4GH.',
    biodiv:
      'Levo para a biodiversidade brasileira o que aprendi com dados biológicos e políticas públicas: dados abertos, boas práticas de acesso e uso de dados e comunicação científica. O @biodiverbrasil é onde isso vira conteúdo para o público.',
  } satisfies Record<Versao, string>,
};

export const destaques: { valor: string; texto: string; publicos: Publicos }[] = [
  { valor: 'Fundador', texto: 'membro fundador do Programa Nacional de Genômica e Saúde de Precisão — Genomas Brasil', publicos: { bioinfo: 1, dados: 2, biodiv: 2 } },
  { valor: '37', texto: 'edições dos Informes de Variantes de SARS-CoV-2 circulantes no Brasil e no mundo', publicos: { dados: 1, bioinfo: 3 } },
  { valor: 'GA4GH', texto: 'comitê de programa da 10ª plenária da Global Alliance for Genomics and Health (2022)', publicos: { bioinfo: 2, dados: 3 } },
  { valor: 'OMS', texto: 'representante na consulta global sobre variantes de preocupação do SARS-CoV-2', publicos: { bioinfo: 4, dados: 5 } },
  { valor: '3 vírus', texto: 'SARS-CoV-2, influenza e dengue em um fluxo de dados integrado no Butantan', publicos: { dados: 4 } },
  { valor: '5', texto: 'publicações científicas, com artigos em periódicos internacionais como a Antibiotics (2024)', publicos: { bioinfo: 5, biodiv: 3 } },
  { valor: '@biodiverbrasil', texto: 'projeto de divulgação sobre a biodiversidade brasileira, com dados abertos', publicos: { biodiv: 1 } },
];

export type Experiencia = {
  periodo: string;
  org: string;
  cargo: string;
  itens: string[];
  publicos: Publicos;
};

export const experiencias: Experiencia[] = [
  {
    periodo: '2024 — atual',
    org: 'Marie.AI',
    cargo: 'Analista Sênior de Bioinformática e Insights de Dados',
    itens: [
      'Controle de qualidade de dados para bases de treino de inteligência artificial.',
      'Análise de transcriptômica (RNA-Seq) para identificar biomarcadores e genes candidatos no câncer de ovário, com análise de redes biológicas.',
      'Métodos estatísticos e pipelines de bioinformática para extrair insights de dados genômicos e de ciências da vida.',
    ],
    publicos: { dados: 1, bioinfo: 1, biodiv: 3 },
  },
  {
    periodo: '2023 — 2024',
    org: 'Fundação Butantan · CeVIVAS',
    cargo: 'Analista Administrativo Pleno — dados e bioinformática',
    itens: [
      'Controle de qualidade do banco de dados do Centro para Vigilância Viral e Avaliação Sorológica (CeVIVAS).',
      'Integração do fluxo de dados entre diagnóstico, sequenciamento, bioinformática e análise, com amostras de SARS-CoV-2, influenza e dengue.',
      'Relatórios e apresentações para a gestão interna e parceiros externos; otimização de processos.',
    ],
    publicos: { dados: 2, bioinfo: 3 },
  },
  {
    periodo: '2022 — 2023',
    org: 'Instituto Adolfo Lutz',
    cargo: 'Bioinformata',
    itens: [
      'Vigilância genômica de vírus respiratórios no Laboratório Central de Saúde Pública do Estado de São Paulo.',
      'Suporte a softwares de bioinformática e atualização do fluxo de vigilância genômica do Laboratório Estratégico.',
      'Consultoria em softwares e pipelines de genomas de bactérias para o Núcleo de Coleção de Micro-organismos e o Centro de Bacteriologia.',
    ],
    publicos: { bioinfo: 2, dados: 4 },
  },
  {
    periodo: '2020 — 2021',
    org: 'Ministério da Saúde · Decit/SCTIE',
    cargo: 'Consultor técnico de bioinformática e ciência de dados genômicos',
    itens: [
      'Membro fundador e da coordenação do Programa Genomas Brasil.',
      'Políticas e diretrizes técnicas sobre ética em pesquisa com o genoma humano, geração, segurança, acesso e uso de dados genômicos.',
      'Banco de dados Genomas Brasil em nuvem, para dados genômicos e de saúde vinculados.',
      'Informes semanais das variantes de SARS-CoV-2 em circulação (37 edições).',
      'Representante na rede BRICS de sequenciamento de SARS-CoV-2 e na consulta global da OMS sobre variantes de preocupação.',
      'Elaboração da Residência Multiprofissional em Genética e Genômica e em Aconselhamento Genético.',
    ],
    publicos: { bioinfo: 4, dados: 3, biodiv: 1 },
  },
  {
    periodo: '2017 — 2019',
    org: 'Hospital das Clínicas da FMRP-USP · HC Criança',
    cargo: 'Prestador de serviços em bioinformática',
    itens: ['Diagnóstico por microarray em leucemia infantil e em tumores adrenais em crianças.'],
    publicos: { bioinfo: 5 },
  },
  {
    periodo: '2016 — 2018',
    org: 'Hemocentro de Ribeirão Preto',
    cargo: 'Estágio de pesquisa em bioinformática',
    itens: ['Endometriose e câncer: RNA-Seq, painel de genes, expressão por microarray e análise comparativa.'],
    publicos: { bioinfo: 6 },
  },
  {
    periodo: '2013 — 2016',
    org: 'USP Ribeirão Preto',
    cargo: 'Desenvolvedor web e mobile',
    itens: [
      'MieloFórum (Mielo+): fórum virtual para pessoas com espinha bífida e famílias, com o selo internacional HONcode.',
      'GuiaTB: app Android do Manual de Recomendações para o Controle da Tuberculose, para o Ministério da Saúde.',
    ],
    publicos: { dados: 5 },
  },
];

export const projetos: { nome: string; texto: string; links: { rotulo: string; url: string }[]; publicos: Publicos }[] = [
  {
    nome: '@biodiverbrasil',
    texto: 'Divulgação sobre a biodiversidade brasileira com dados abertos: espécies, curiosidades e ciência, publicadas nas redes por um bot de código aberto.',
    links: [
      { rotulo: 'Bluesky', url: 'https://bsky.app/profile/biodiverbrasil.bsky.social' },
      { rotulo: 'GitHub', url: 'https://github.com/biodiverbrasil' },
    ],
    publicos: { biodiv: 1, dados: 1, bioinfo: 1 },
  },
];

export const publicacoes: { ref: string; ano: number; publicos: Publicos }[] = [
  { ano: 2024, ref: 'Vieira T. et al. (inclui Da Costa A. J.). Polymyxin Resistance in Salmonella: Exploring Mutations and Genetic Determinants of Non-Human Isolates. Antibiotics, v. 13, p. 110.', publicos: { bioinfo: 1, dados: 3, biodiv: 2 } },
  { ano: 2024, ref: 'Veronez L. C.; Janguas A.; Santos P. Potential Epigenetic Candidates for Early Biomarkers in Ovarian Cancer: A Literature Review. International Journal of Health Science, v. 4.', publicos: { bioinfo: 2, dados: 2 } },
  { ano: 2024, ref: 'Santos P.; Veronez L. C.; Janguas A. Analysis and Comparison of the ROMA Index with Hemogram Data and Clinical Signs and Symptoms in Brazilian Women with Ovarian Cancer. International Journal of Health Science, v. 4.', publicos: { bioinfo: 3, dados: 1 } },
  { ano: 2023, ref: 'Janguas A. C.; Meola J.; Silva Junior W. A. Aplicação de ferramentas de Bioinformática para análise de expressão gênica por RNA-seq de células-tronco mesenquimais endometriais no fluxo menstrual (MenSCs) de mulheres com e sem endometriose. Atena Editora (livro, 54 p.).', publicos: { bioinfo: 4, biodiv: 3 } },
  { ano: 2019, ref: 'Marcossi Cintra M. et al. Análise da acessibilidade, acessos e certificações das informações de um fórum virtual de saúde. Revista Portuguesa de Enfermagem de Reabilitação, v. 2, p. 12–19.', publicos: { dados: 4 } },
];

export const formacao = [
  { periodo: '2018 — 2021', titulo: 'Mestrado em Bioinformática', inst: 'IME — Universidade de São Paulo', detalhe: 'Metodologia para caracterização computacional de genes codificadores de proteínas hipotéticas da Leishmania braziliensis.' },
  { periodo: '2013 — 2017', titulo: 'Bacharelado em Informática Biomédica', inst: 'FMRP — Universidade de São Paulo', detalhe: 'Perfil diferencial de transcritos em células-tronco mesenquimais do fluxo menstrual de mulheres com endometriose (bolsa FAPESP). Três iniciações científicas.' },
];

export const competencias: { grupo: string; itens: string[]; publicos: Publicos }[] = [
  { grupo: 'Linguagens e ambiente', itens: ['Python (pandas)', 'R', 'Bash', 'Linux', 'Jupyter', 'Conda'], publicos: { dados: 1, bioinfo: 2, biodiv: 2 } },
  { grupo: 'Bioinformática', itens: ['RNA-Seq', 'Bioconductor', 'Microarray', 'Painéis de genes', 'Genomas bacterianos', 'Vigilância genômica', 'Redes biológicas'], publicos: { bioinfo: 1, dados: 3 } },
  { grupo: 'Dados', itens: ['Controle de qualidade', 'Integração de dados', 'Bancos de dados', 'Estatística', 'Nuvem (GCP)', 'Relatórios para gestão'], publicos: { dados: 2, bioinfo: 3, biodiv: 1 } },
  { grupo: 'Políticas e governança', itens: ['Ética em pesquisa genômica', 'Segurança e acesso a dados', 'Saúde de precisão'], publicos: { bioinfo: 4, dados: 4, biodiv: 3 } },
];

export const idiomas = ['Português — nativo', 'Inglês — fluente', 'Espanhol — básico'];

export const premios = [
  '2015 · Menção Honrosa no 23º SIICUSP — análise da acessibilidade e certificação de um fórum virtual de saúde',
  '2015 · Reconhecimento no IX Congresso REABILIDADES (Porto, Portugal) — MieloFórum',
];

export const contato = {
  email: 'alefjcosta [arroba] gmail [ponto] com',
  links: [
    { rotulo: 'LinkedIn', url: 'https://www.linkedin.com/in/alefjan/' },
    { rotulo: 'Lattes', url: 'http://lattes.cnpq.br/3300321290493784' },
    { rotulo: 'GitHub', url: 'https://github.com/alefjan' },
  ],
};

export const textos = {
  verComo: 'Ver como',
  destaques: 'Destaques',
  experiencia: 'Experiência',
  projetos: 'Projetos',
  publicacoes: 'Publicações',
  formacao: 'Formação',
  competencias: 'Competências',
  idiomas: 'Idiomas',
  premios: 'Prêmios',
  contato: 'Contato',
  inicio: 'início',
  fim: 'fim',
  idioma: 'Idioma',
  fotoDe: 'Foto de',
};

// Idioma desta página (atributo lang do HTML).
export const lang = 'pt-BR';
