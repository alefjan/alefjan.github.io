// Contenido en español (traducido de pt.ts; misma forma y orden).

import type { Versao, Publicos, Experiencia } from './pt';

export const versoes: { id: Versao; rotulo: string; caminho: string }[] = [
  { id: 'geral', rotulo: 'General', caminho: '/es/' },
  { id: 'dados', rotulo: 'Ciencia de datos', caminho: '/es/datos/' },
  { id: 'bioinfo', rotulo: 'Bioinformática', caminho: '/es/bioinfo/' },
  { id: 'biodiv', rotulo: 'Biodiversidad', caminho: '/es/biodiversidad/' },
];

export const perfil = {
  nome: 'Alef Janguas da Costa',
  frase: 'Convierto datos biológicos en decisiones — del genoma al ecosistema.',
  local: 'São Paulo, Brasil',
  titulo: {
    geral: 'Bioinformático y científico de datos en ciencias de la vida',
    dados: 'Científico de datos en salud y ciencias de la vida',
    bioinfo: 'Bioinformático · genómica y vigilancia genómica',
    biodiv: 'Datos biológicos al servicio de la biodiversidad',
  } satisfies Record<Versao, string>,
  apresentacao: {
    geral:
      'Bioinformático formado en la Universidad de São Paulo (USP), con experiencia en el Ministerio de Salud de Brasil, la Fundação Butantan y el Instituto Adolfo Lutz. Hoy aplico bioinformática e inteligencia artificial a las ciencias de la vida en Marie.AI y mantengo @biodiverbrasil, un proyecto de divulgación sobre la biodiversidad brasileña.',
    dados:
      'Trabajo con datos de salud y de laboratorio de principio a fin: control de calidad, integración entre áreas, análisis estadístico e informes para la toma de decisiones. Lo he hecho con bases de datos para entrenar IA (Marie.AI), en la vigilancia de virus respiratorios (Butantan) y en informes nacionales de variantes (Ministerio de Salud de Brasil).',
    bioinfo:
      'Diez años trabajando con datos ómicos: RNA-Seq, microarrays, paneles de genes, genomas bacterianos y vigilancia genómica de virus. Máster en Bioinformática por el IME-USP, miembro fundador del Programa Genomas Brasil y del comité de programa de la plenaria de la GA4GH.',
    biodiv:
      'Llevo a la biodiversidad brasileña lo que aprendí con datos biológicos y políticas públicas: datos abiertos, buenas prácticas de acceso y uso de datos, y comunicación científica. @biodiverbrasil es donde todo esto se convierte en contenido para el público.',
  } satisfies Record<Versao, string>,
};

export const destaques: { valor: string; texto: string; publicos: Publicos }[] = [
  { valor: 'Fundador', texto: 'miembro fundador del Programa Nacional de Genómica y Salud de Precisión de Brasil — Genomas Brasil', publicos: { bioinfo: 1, dados: 2, biodiv: 2 } },
  { valor: '37', texto: 'ediciones de los Informes de Variantes de SARS-CoV-2 en circulación en Brasil y en el mundo', publicos: { dados: 1, bioinfo: 3 } },
  { valor: 'GA4GH', texto: 'comité de programa de la 10.ª plenaria de la Global Alliance for Genomics and Health (2022)', publicos: { bioinfo: 2, dados: 3 } },
  { valor: 'OMS', texto: 'representante en la consulta mundial sobre variantes de preocupación del SARS-CoV-2', publicos: { bioinfo: 4, dados: 5 } },
  { valor: '3 virus', texto: 'SARS-CoV-2, influenza y dengue en un flujo de datos integrado en el Butantan', publicos: { dados: 4 } },
  { valor: '5', texto: 'publicaciones científicas, con artículos en revistas internacionales como Antibiotics (2024)', publicos: { bioinfo: 5, biodiv: 3 } },
  { valor: '@biodiverbrasil', texto: 'proyecto de divulgación sobre la biodiversidad brasileña con datos abiertos', publicos: { biodiv: 1 } },
];

export const experiencias: Experiencia[] = [
  {
    periodo: '2024 — actualidad',
    org: 'Marie.AI',
    cargo: 'Analista Sénior de Bioinformática e Insights de Datos',
    itens: [
      'Control de calidad de datos para bases de entrenamiento de inteligencia artificial.',
      'Análisis transcriptómico (RNA-Seq) para identificar biomarcadores y genes candidatos en el cáncer de ovario, con análisis de redes biológicas.',
      'Métodos estadísticos y pipelines de bioinformática para extraer insights de datos genómicos y de ciencias de la vida.',
    ],
    publicos: { dados: 1, bioinfo: 1, biodiv: 3 },
  },
  {
    periodo: '2023 — 2024',
    org: 'Fundação Butantan · CeVIVAS',
    cargo: 'Analista Administrativo (nivel intermedio) — datos y bioinformática',
    itens: [
      'Control de calidad de la base de datos del Centro de Vigilancia Viral y Evaluación Serológica (CeVIVAS).',
      'Integración del flujo de datos entre diagnóstico, secuenciación, bioinformática y análisis, con muestras de SARS-CoV-2, influenza y dengue.',
      'Informes y presentaciones para la dirección interna y socios externos; optimización de procesos.',
    ],
    publicos: { dados: 2, bioinfo: 3 },
  },
  {
    periodo: '2022 — 2023',
    org: 'Instituto Adolfo Lutz',
    cargo: 'Bioinformático',
    itens: [
      'Vigilancia genómica de virus respiratorios en el Laboratorio Central de Salud Pública del Estado de São Paulo.',
      'Soporte a software de bioinformática y actualización del flujo de vigilancia genómica del Laboratorio Estratégico.',
      'Consultoría en software y pipelines de genomas bacterianos para el Núcleo de Colección de Microorganismos y el Centro de Bacteriología.',
    ],
    publicos: { bioinfo: 2, dados: 4 },
  },
  {
    periodo: '2020 — 2021',
    org: 'Ministerio de Salud de Brasil · Decit/SCTIE',
    cargo: 'Consultor técnico en bioinformática y ciencia de datos genómicos',
    itens: [
      'Miembro fundador y del equipo de coordinación del Programa Genomas Brasil.',
      'Políticas y directrices técnicas sobre ética en la investigación con el genoma humano y sobre la generación, seguridad, acceso y uso de datos genómicos.',
      'Base de datos Genomas Brasil en la nube, para datos genómicos y de salud vinculados.',
      'Informes semanales de las variantes de SARS-CoV-2 en circulación (37 ediciones).',
      'Representante en la red BRICS de secuenciación de SARS-CoV-2 y en la consulta mundial de la OMS sobre variantes de preocupación.',
      'Diseño de las Residencias Multiprofesionales en Genética y Genómica y en Asesoramiento Genético.',
    ],
    publicos: { bioinfo: 4, dados: 3, biodiv: 1 },
  },
  {
    periodo: '2017 — 2019',
    org: 'Hospital das Clínicas da FMRP-USP · HC Criança',
    cargo: 'Prestador de servicios en bioinformática',
    itens: ['Diagnóstico por microarrays en leucemia infantil y en tumores suprarrenales pediátricos.'],
    publicos: { bioinfo: 5 },
  },
  {
    periodo: '2016 — 2018',
    org: 'Hemocentro de Ribeirão Preto',
    cargo: 'Pasantía de investigación en bioinformática',
    itens: ['Endometriosis y cáncer: RNA-Seq, panel de genes, expresión por microarrays y análisis comparativo.'],
    publicos: { bioinfo: 6 },
  },
  {
    periodo: '2013 — 2016',
    org: 'USP Ribeirão Preto',
    cargo: 'Desarrollador web y móvil',
    itens: [
      'MieloFórum (Mielo+): foro virtual para personas con espina bífida y sus familias, con el sello internacional HONcode.',
      'GuiaTB: app Android del Manual de Recomendaciones para el Control de la Tuberculosis, para el Ministerio de Salud de Brasil.',
    ],
    publicos: { dados: 5 },
  },
];

export const projetos: { nome: string; texto: string; links: { rotulo: string; url: string }[]; publicos: Publicos }[] = [
  {
    nome: '@biodiverbrasil',
    texto: 'Divulgación sobre la biodiversidad brasileña con datos abiertos: especies, curiosidades y ciencia, publicadas en redes sociales por un bot de código abierto.',
    links: [
      { rotulo: 'Bluesky', url: 'https://bsky.app/profile/biodiverbrasil.bsky.social' },
      { rotulo: 'GitHub', url: 'https://github.com/biodiverbrasil' },
    ],
    publicos: { biodiv: 1, dados: 1, bioinfo: 1 },
  },
];

export const publicacoes: { ref: string; ano: number; publicos: Publicos }[] = [
  { ano: 2024, ref: 'Vieira T. et al. (incluye a Da Costa A. J.). Polymyxin Resistance in Salmonella: Exploring Mutations and Genetic Determinants of Non-Human Isolates. Antibiotics, v. 13, p. 110.', publicos: { bioinfo: 1, dados: 3, biodiv: 2 } },
  { ano: 2024, ref: 'Veronez L. C.; Janguas A.; Santos P. Potential Epigenetic Candidates for Early Biomarkers in Ovarian Cancer: A Literature Review. International Journal of Health Science, v. 4.', publicos: { bioinfo: 2, dados: 2 } },
  { ano: 2024, ref: 'Santos P.; Veronez L. C.; Janguas A. Analysis and Comparison of the ROMA Index with Hemogram Data and Clinical Signs and Symptoms in Brazilian Women with Ovarian Cancer. International Journal of Health Science, v. 4.', publicos: { bioinfo: 3, dados: 1 } },
  { ano: 2023, ref: 'Janguas A. C.; Meola J.; Silva Junior W. A. Aplicação de ferramentas de Bioinformática para análise de expressão gênica por RNA-seq de células-tronco mesenquimais endometriais no fluxo menstrual (MenSCs) de mulheres com e sem endometriose [Aplicación de herramientas de bioinformática al análisis de expresión génica por RNA-seq de células madre mesenquimales endometriales del flujo menstrual (MenSCs) de mujeres con y sin endometriosis]. Atena Editora (libro, 54 p.).', publicos: { bioinfo: 4, biodiv: 3 } },
  { ano: 2019, ref: 'Marcossi Cintra M. et al. Análise da acessibilidade, acessos e certificações das informações de um fórum virtual de saúde [Análisis de la accesibilidad, los accesos y las certificaciones de la información de un foro virtual de salud]. Revista Portuguesa de Enfermagem de Reabilitação, v. 2, p. 12–19.', publicos: { dados: 4 } },
];

export const formacao = [
  { periodo: '2018 — 2021', titulo: 'Máster en Bioinformática', inst: 'IME — Universidade de São Paulo', detalhe: 'Metodología para la caracterización computacional de genes que codifican proteínas hipotéticas de Leishmania braziliensis.' },
  { periodo: '2013 — 2017', titulo: 'Grado en Informática Biomédica', inst: 'FMRP — Universidade de São Paulo', detalhe: 'Perfil diferencial de transcritos en células madre mesenquimales del flujo menstrual de mujeres con endometriosis (beca FAPESP). Tres proyectos de iniciación científica.' },
];

export const competencias: { grupo: string; itens: string[]; publicos: Publicos }[] = [
  { grupo: 'Lenguajes y entorno', itens: ['Python (pandas)', 'R', 'Bash', 'Linux', 'Jupyter', 'Conda'], publicos: { dados: 1, bioinfo: 2, biodiv: 2 } },
  { grupo: 'Bioinformática', itens: ['RNA-Seq', 'Bioconductor', 'Microarrays', 'Paneles de genes', 'Genomas bacterianos', 'Vigilancia genómica', 'Redes biológicas'], publicos: { bioinfo: 1, dados: 3 } },
  { grupo: 'Datos', itens: ['Control de calidad', 'Integración de datos', 'Bases de datos', 'Estadística', 'Nube (GCP)', 'Informes para la dirección'], publicos: { dados: 2, bioinfo: 3, biodiv: 1 } },
  { grupo: 'Políticas y gobernanza', itens: ['Ética en investigación genómica', 'Seguridad y acceso a datos', 'Salud de precisión'], publicos: { bioinfo: 4, dados: 4, biodiv: 3 } },
];

export const idiomas = ['Portugués — nativo', 'Inglés — fluido', 'Español — básico'];

export const premios = [
  '2015 · Mención Honorífica en el 23.º SIICUSP (Simposio Internacional de Iniciación Científica de la USP) — análisis de la accesibilidad y certificación de un foro virtual de salud',
  '2015 · Reconocimiento en el IX Congreso REABILIDADES (Oporto, Portugal) — MieloFórum',
];

export const contato = {
  email: 'alefjcosta [arroba] gmail [punto] com',
  links: [
    { rotulo: 'LinkedIn', url: 'https://www.linkedin.com/in/alefjan/' },
    { rotulo: 'Lattes', url: 'http://lattes.cnpq.br/3300321290493784' },
    { rotulo: 'GitHub', url: 'https://github.com/alefjan' },
  ],
};

export const textos = {
  verComo: 'Ver como',
  destaques: 'Destacados',
  experiencia: 'Experiencia',
  projetos: 'Proyectos',
  publicacoes: 'Publicaciones',
  formacao: 'Formación',
  competencias: 'Competencias',
  idiomas: 'Idiomas',
  premios: 'Premios',
  contato: 'Contacto',
  inicio: 'inicio',
  fim: 'fin',
  idioma: 'Idioma',
  fotoDe: 'Foto de',
};

// Idioma de esta página (atributo lang del HTML).
export const lang = 'es';
