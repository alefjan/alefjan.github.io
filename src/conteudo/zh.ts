// 简体中文内容（译自 pt.ts，结构与顺序相同）。

import type { Versao, Publicos, Experiencia } from './pt';

export const versoes: { id: Versao; rotulo: string; caminho: string }[] = [
  { id: 'geral', rotulo: '概览', caminho: '/zh/' },
  { id: 'dados', rotulo: '数据科学', caminho: '/zh/data/' },
  { id: 'bioinfo', rotulo: '生物信息学', caminho: '/zh/bioinfo/' },
  { id: 'biodiv', rotulo: '生物多样性', caminho: '/zh/biodiversity/' },
];

export const perfil = {
  nome: 'Alef Janguas da Costa',
  frase: '我把生物数据转化为决策——从基因组到生态系统。',
  local: '巴西圣保罗',
  titulo: {
    geral: '生物信息学家 · 生命科学数据科学家',
    dados: '健康与生命科学领域数据科学家',
    bioinfo: '生物信息学家 · 基因组学与基因组监测',
    biodiv: '让生物数据服务于生物多样性',
  } satisfies Record<Versao, string>,
  apresentacao: {
    geral:
      '毕业于圣保罗大学（USP）的生物信息学家，曾任职于巴西卫生部、Fundação Butantan（布坦坦基金会）和 Instituto Adolfo Lutz（阿道夫·卢茨研究所）。目前在 Marie.AI 将生物信息学和人工智能应用于生命科学，并运营 @biodiverbrasil——一个介绍巴西生物多样性的科普项目。',
    dados:
      '我端到端地处理健康与实验室数据：质量控制、跨部门数据整合、统计分析，以及面向决策者的报告。相关经验包括：AI 训练数据集（Marie.AI）、呼吸道病毒监测（Butantan）以及全国新冠病毒变异株报告（巴西卫生部）。',
    bioinfo:
      '十年组学数据经验：RNA-Seq、基因芯片、基因检测板、细菌基因组以及病毒基因组监测。圣保罗大学数学与统计研究所（IME-USP）生物信息学硕士，Genomas Brasil 计划创始成员，GA4GH 全体大会项目委员会成员。',
    biodiv:
      '我把在生物数据和公共政策领域积累的经验带到巴西生物多样性工作中：开放数据、数据获取与使用的良好实践，以及科学传播。@biodiverbrasil 正是将这些转化为大众内容的地方。',
  } satisfies Record<Versao, string>,
};

export const destaques: { valor: string; texto: string; publicos: Publicos }[] = [
  { valor: '创始成员', texto: '巴西国家基因组学与精准健康计划（Genomas Brasil）创始成员', publicos: { bioinfo: 1, dados: 2, biodiv: 2 } },
  { valor: '37 期', texto: '《巴西及全球流行的 SARS-CoV-2 变异株报告》', publicos: { dados: 1, bioinfo: 3 } },
  { valor: 'GA4GH', texto: '全球基因组学与健康联盟（GA4GH）第十届全体大会项目委员会成员（2022）', publicos: { bioinfo: 2, dados: 3 } },
  { valor: 'WHO', texto: '世界卫生组织 SARS-CoV-2 关切变异株全球磋商的巴西代表', publicos: { bioinfo: 4, dados: 5 } },
  { valor: '3 种病毒', texto: '在 Butantan 将 SARS-CoV-2、流感和登革热纳入同一个整合的数据流程', publicos: { dados: 4 } },
  { valor: '5 篇', texto: '科学出版物，包括在《Antibiotics》（2024）等国际期刊发表的论文', publicos: { bioinfo: 5, biodiv: 3 } },
  { valor: '@biodiverbrasil', texto: '基于开放数据的巴西生物多样性科普项目', publicos: { biodiv: 1 } },
];

export const experiencias: Experiencia[] = [
  {
    periodo: '2024 — 至今',
    org: 'Marie.AI',
    cargo: '高级生物信息学与数据洞察分析师',
    itens: [
      '为人工智能训练数据集进行数据质量控制。',
      '开展转录组（RNA-Seq）分析，结合生物网络分析，识别卵巢癌的生物标志物和候选基因。',
      '运用统计方法和生物信息学流程，从基因组及生命科学数据中提炼洞察。',
    ],
    publicos: { dados: 1, bioinfo: 1, biodiv: 3 },
  },
  {
    periodo: '2023 — 2024',
    org: 'Fundação Butantan · CeVIVAS',
    cargo: '行政分析师（中级）——数据与生物信息学',
    itens: [
      '负责病毒监测与血清学评估中心（CeVIVAS）数据库的质量控制。',
      '整合诊断、测序、生物信息学和分析各环节的数据流程，涵盖 SARS-CoV-2、流感和登革热样本。',
      '为内部管理层和外部合作伙伴编写报告和演示材料；优化工作流程。',
    ],
    publicos: { dados: 2, bioinfo: 3 },
  },
  {
    periodo: '2022 — 2023',
    org: 'Instituto Adolfo Lutz',
    cargo: '生物信息学家',
    itens: [
      '在圣保罗州中央公共卫生实验室开展呼吸道病毒基因组监测。',
      '为生物信息学软件提供支持，并更新战略实验室的基因组监测流程。',
      '为微生物保藏中心和细菌学中心提供细菌基因组软件与分析流程方面的咨询。',
    ],
    publicos: { bioinfo: 2, dados: 4 },
  },
  {
    periodo: '2020 — 2021',
    org: '巴西卫生部 · Decit/SCTIE',
    cargo: '生物信息学与基因组数据科学技术顾问',
    itens: [
      'Genomas Brasil 计划创始成员及协调组成员。',
      '制定人类基因组研究伦理以及基因组数据生成、安全、获取和使用方面的政策与技术指南。',
      '建设 Genomas Brasil 云端数据库，用于存储相互关联的基因组数据与健康数据。',
      '编写流行中的 SARS-CoV-2 变异株周报（共 37 期）。',
      '担任金砖国家 SARS-CoV-2 测序网络代表，以及世卫组织关切变异株全球磋商的代表。',
      '参与设计遗传学与基因组学、遗传咨询两个多专业住院医师培训项目。',
    ],
    publicos: { bioinfo: 4, dados: 3, biodiv: 1 },
  },
  {
    periodo: '2017 — 2019',
    org: 'Hospital das Clínicas da FMRP-USP · HC Criança',
    cargo: '生物信息学服务提供者',
    itens: ['利用基因芯片对儿童白血病和儿童肾上腺肿瘤进行诊断。'],
    publicos: { bioinfo: 5 },
  },
  {
    periodo: '2016 — 2018',
    org: 'Hemocentro de Ribeirão Preto',
    cargo: '生物信息学研究实习生',
    itens: ['子宫内膜异位症与癌症研究：RNA-Seq、基因检测板、基因芯片表达谱及比较分析。'],
    publicos: { bioinfo: 6 },
  },
  {
    periodo: '2013 — 2016',
    org: 'USP Ribeirão Preto',
    cargo: 'Web 与移动端开发者',
    itens: [
      'MieloFórum（Mielo+）：面向脊柱裂患者及其家属的在线论坛，获得国际 HONcode 认证。',
      'GuiaTB：为巴西卫生部开发的《结核病控制建议手册》Android 应用。',
    ],
    publicos: { dados: 5 },
  },
];

export const projetos: { nome: string; texto: string; links: { rotulo: string; url: string }[]; publicos: Publicos }[] = [
  {
    nome: '@biodiverbrasil',
    texto: '基于开放数据的巴西生物多样性科普：物种、趣闻与科学知识，由一个开源机器人发布到社交媒体。',
    links: [
      { rotulo: 'Bluesky', url: 'https://bsky.app/profile/biodiverbrasil.bsky.social' },
      { rotulo: 'GitHub', url: 'https://github.com/biodiverbrasil' },
    ],
    publicos: { biodiv: 1, dados: 1, bioinfo: 1 },
  },
];

export const publicacoes: { ref: string; ano: number; publicos: Publicos }[] = [
  { ano: 2024, ref: 'Vieira T. et al.（含 Da Costa A. J.）. Polymyxin Resistance in Salmonella: Exploring Mutations and Genetic Determinants of Non-Human Isolates. Antibiotics, v. 13, p. 110.', publicos: { bioinfo: 1, dados: 3, biodiv: 2 } },
  { ano: 2024, ref: 'Veronez L. C.; Janguas A.; Santos P. Potential Epigenetic Candidates for Early Biomarkers in Ovarian Cancer: A Literature Review. International Journal of Health Science, v. 4.', publicos: { bioinfo: 2, dados: 2 } },
  { ano: 2024, ref: 'Santos P.; Veronez L. C.; Janguas A. Analysis and Comparison of the ROMA Index with Hemogram Data and Clinical Signs and Symptoms in Brazilian Women with Ovarian Cancer. International Journal of Health Science, v. 4.', publicos: { bioinfo: 3, dados: 1 } },
  { ano: 2023, ref: 'Janguas A. C.; Meola J.; Silva Junior W. A. Aplicação de ferramentas de Bioinformática para análise de expressão gênica por RNA-seq de células-tronco mesenquimais endometriais no fluxo menstrual (MenSCs) de mulheres com e sem endometriose [应用生物信息学工具，通过 RNA-seq 分析有无子宫内膜异位症女性经血来源子宫内膜间充质干细胞（MenSCs）的基因表达]. Atena Editora（专著，54 页）.', publicos: { bioinfo: 4, biodiv: 3 } },
  { ano: 2019, ref: 'Marcossi Cintra M. et al. Análise da acessibilidade, acessos e certificações das informações de um fórum virtual de saúde [在线健康论坛信息的可及性、访问量与认证分析]. Revista Portuguesa de Enfermagem de Reabilitação, v. 2, p. 12–19.', publicos: { dados: 4 } },
];

export const formacao = [
  { periodo: '2018 — 2021', titulo: '生物信息学硕士', inst: 'IME — Universidade de São Paulo（圣保罗大学数学与统计研究所）', detalhe: '巴西利什曼原虫（Leishmania braziliensis）假定蛋白编码基因的计算表征方法。' },
  { periodo: '2013 — 2017', titulo: '生物医学信息学学士', inst: 'FMRP — Universidade de São Paulo（圣保罗大学里贝朗普雷图医学院）', detalhe: '子宫内膜异位症女性经血间充质干细胞的差异转录本谱（获 FAPESP 奖学金）。完成三项本科科研项目。' },
];

export const competencias: { grupo: string; itens: string[]; publicos: Publicos }[] = [
  { grupo: '编程语言与环境', itens: ['Python (pandas)', 'R', 'Bash', 'Linux', 'Jupyter', 'Conda'], publicos: { dados: 1, bioinfo: 2, biodiv: 2 } },
  { grupo: '生物信息学', itens: ['RNA-Seq', 'Bioconductor', '基因芯片', '基因检测板', '细菌基因组', '基因组监测', '生物网络'], publicos: { bioinfo: 1, dados: 3 } },
  { grupo: '数据', itens: ['质量控制', '数据整合', '数据库', '统计学', '云计算（GCP）', '管理报告'], publicos: { dados: 2, bioinfo: 3, biodiv: 1 } },
  { grupo: '政策与治理', itens: ['基因组研究伦理', '数据安全与访问', '精准健康'], publicos: { bioinfo: 4, dados: 4, biodiv: 3 } },
];

export const idiomas = ['葡萄牙语——母语', '英语——流利', '西班牙语——基础'];

export const premios = [
  '2015 · 第 23 届 SIICUSP（圣保罗大学国际本科科研研讨会）荣誉提名——在线健康论坛的可及性与认证分析',
  '2015 · 第九届 REABILIDADES 大会（葡萄牙波尔图）获表彰——MieloFórum',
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
  verComo: '查看版本',
  destaques: '亮点',
  experiencia: '工作经历',
  projetos: '项目',
  publicacoes: '出版物',
  formacao: '教育背景',
  competencias: '技能',
  idiomas: '语言',
  premios: '奖项',
  contato: '联系方式',
  inicio: '起始',
  fim: '终止',
  idioma: '语言',
  fotoDe: '照片：',
};

// 本页语言（HTML 的 lang 属性）。
export const lang = 'zh-Hans';
