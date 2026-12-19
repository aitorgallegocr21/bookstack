import { SupportedLocale } from '../../core/i18n/i18n.types';

export interface ReadingSpeedQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly [string, string, string];
  readonly correctIndex: 0 | 1 | 2;
}

export interface ReadingSpeedPassage {
  readonly id: string;
  readonly locale: SupportedLocale;
  readonly title: string;
  readonly category: string;
  readonly paragraphs: readonly string[];
  readonly wordCount: number;
  readonly questions: readonly [ReadingSpeedQuestion, ReadingSpeedQuestion, ReadingSpeedQuestion];
}

function countWords(paragraphs: readonly string[]): number {
  return paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
}

function createPassage(passage: Omit<ReadingSpeedPassage, 'wordCount'>): ReadingSpeedPassage {
  return {
    ...passage,
    wordCount: countWords(passage.paragraphs),
  };
}

export const READING_SPEED_PASSAGES: readonly ReadingSpeedPassage[] = [
  createPassage({
    id: 'es-lighthouse-library',
    locale: 'es',
    title: 'La biblioteca del faro',
    category: 'Ficción',
    paragraphs: [
      'Cada otoño, cuando las mareas subían por encima del muelle de piedra, Clara abría el sótano del viejo faro y sacaba las cajas de madera donde guardaba los libros que nadie reclamaba. No eran ejemplares raros ni primeras ediciones firmadas, sino novelas gastadas por la sal, manuales de navegación con mapas doblados en las esquinas y diarios de viaje escritos a lápiz.',
      'Su abuelo había construido aquellas estanterías treinta años atrás, convencido de que un pueblo sin biblioteca termina olvidando el nombre de sus propios vientos. Durante las tardes de lluvia, los vecinos subían por la escalera de caracol para intercambiar historias y tomar té de menta junto a la ventana que miraba hacia el norte.',
      'Aquel noviembre, sin embargo, un joven cartógrafo llegó buscando un cuaderno concreto: el registro de faros de mil novecientos veinte. Entre sus páginas encontró una nota doblada que describía un pequeño islote cubierto de pinos donde, décadas atrás, se plantaba un árbol por cada barco que regresaba a salvo. Desde entonces, Clara reserva un estante junto a la puerta para que cualquiera pueda dejar una línea sobre su último viaje.',
    ],
    questions: [
      {
        id: 'es-ll-q1',
        prompt: '¿Qué tipo de libros guardaba Clara en el sótano del faro?',
        options: [
          'Primeras ediciones firmadas y manuscritos antiguos',
          'Novelas gastadas, manuales de navegación y diarios de viaje',
          'Únicamente enciclopedias y diccionarios de historia',
        ],
        correctIndex: 1,
      },
      {
        id: 'es-ll-q2',
        prompt: '¿Qué estaba buscando el joven cartógrafo en noviembre?',
        options: [
          'Un mapa del muelle de piedra',
          'Una novela escrita por el abuelo de Clara',
          'Un registro de faros de mil novecientos veinte',
        ],
        correctIndex: 2,
      },
      {
        id: 'es-ll-q3',
        prompt: '¿Qué se hacía en el pequeño islote descrito en la nota?',
        options: [
          'Se plantaba un árbol por cada barco que regresaba a salvo',
          'Se guardaban las cajas de madera durante el invierno',
          'Se celebraban reuniones de vecinos cada domingo',
        ],
        correctIndex: 0,
      },
    ],
  }),
  createPassage({
    id: 'es-paper-history',
    locale: 'es',
    title: 'La memoria del papel',
    category: 'Ensayo',
    paragraphs: [
      'Antes de que el papel se convirtiera en un objeto cotidiano, escribir exigía paciencia y recursos que pocos podían permitirse. Los primeros escribas trabajaban sobre tablillas de arcilla húmeda, rollos de papiro o pieles de animal preparadas con esmero durante semanas. Cada frase ocupaba un espacio valioso, lo que obligaba a elegir las palabras con cuidado.',
      'La llegada de la imprenta cambió para siempre la relación entre las personas y el conocimiento. Lo que antes permanecía encerrado en bibliotecas monásticas comenzó a viajar en bolsas de tela, a prestarse entre estudiantes y a anotarse en los márgenes. Un libro dejaba de ser un monumento inmóvil para convertirse en una conversación abierta a través de los siglos.',
      'Hoy convivimos con pantallas retroiluminadas y archivos digitales que caben en el bolsillo, pero el gesto de leer sigue dependiendo de lo mismo: atención sostenida, ritmo propio y curiosidad. Ya sea pasando una hoja de algodón o deslizando un capítulo en formato electrónico, detenerse a comprender una idea continúa siendo un pequeño acto de calma en mitad del ruido diario.',
    ],
    questions: [
      {
        id: 'es-ph-q1',
        prompt: '¿Por qué los primeros escribas elegían sus palabras con tanto cuidado?',
        options: [
          'Porque cada frase ocupaba un espacio valioso en soportes costosos',
          'Porque estaba prohibido escribir más de diez líneas al día',
          'Porque solo se permitía copiar textos de navegación',
        ],
        correctIndex: 0,
      },
      {
        id: 'es-ph-q2',
        prompt: '¿Qué transformó la llegada de la imprenta según el texto?',
        options: [
          'Hizo que los libros se guardaran únicamente en monasterios',
          'Sustituyó el papel por tablillas de arcilla',
          'Permitió que los libros viajaran, se prestaran y se anotaran en los márgenes',
        ],
        correctIndex: 2,
      },
      {
        id: 'es-ph-q3',
        prompt: '¿De qué sigue dependiendo la lectura hoy en día según el autor?',
        options: [
          'De leer lo más rápido posible sin detenerse',
          'De atención sostenida, ritmo propio y curiosidad',
          'Del peso físico del volumen en papel',
        ],
        correctIndex: 1,
      },
    ],
  }),
  createPassage({
    id: 'en-lighthouse-library',
    locale: 'en',
    title: 'The Lighthouse Library',
    category: 'Fiction',
    paragraphs: [
      'Every autumn, when the tides rose above the stone pier, Clara unlocked the cellar of the old lighthouse and carried out the wooden crates filled with unclaimed books. They were not rare collectibles or signed first editions, but salt-worn novels, navigation manuals with folded corners, and travel journals written neatly in pencil.',
      'Her grandfather had built those cedar shelves thirty years earlier, convinced that a coastal town without a library eventually forgets the names of its own winds. On rainy afternoons, neighbors climbed the spiral staircase to swap stories and sip mint tea beside the north-facing window overlooking the harbor.',
      'That November, however, a young cartographer arrived looking for one specific notebook: the nineteen-twenty lighthouse ledger. Tucked between its yellowed pages, he found a folded note describing a small pine-covered islet where, decades before, residents planted a tree for every vessel that returned safely. Ever since that evening, Clara keeps a narrow shelf by the doorway so visitors can leave a single line about their latest journey.',
    ],
    questions: [
      {
        id: 'en-ll-q1',
        prompt: 'What kinds of books did Clara keep in the lighthouse cellar?',
        options: [
          'Signed first editions and rare collectibles',
          'Salt-worn novels, navigation manuals, and travel journals',
          'Only encyclopedias and historical dictionaries',
        ],
        correctIndex: 1,
      },
      {
        id: 'en-ll-q2',
        prompt: 'What did the young cartographer come looking for in November?',
        options: [
          'A sketch of the stone pier',
          'A novel written by Clara’s grandfather',
          'The nineteen-twenty lighthouse ledger',
        ],
        correctIndex: 2,
      },
      {
        id: 'en-ll-q3',
        prompt: 'What happened on the small islet mentioned in the folded note?',
        options: [
          'Residents planted a tree for every vessel that returned safely',
          'Wooden book crates were stored during winter storms',
          'Neighbors met every Sunday morning for tea',
        ],
        correctIndex: 0,
      },
    ],
  }),
  createPassage({
    id: 'en-memory-of-paper',
    locale: 'en',
    title: 'The Memory of Paper',
    category: 'Essay',
    paragraphs: [
      'Long before paper became an everyday material, recording a thought demanded patience and resources few could spare. Early scribes pressed symbols into damp clay tablets, unrolled fragile papyrus scrolls, or scraped parchment prepared over several weeks. Every sentence claimed precious space, encouraging writers to weigh each phrase with remarkable discipline.',
      'The arrival of the printing press permanently reshaped how people interacted with knowledge. Works once locked inside monastic rooms began traveling inside canvas satchels, passing from student to student, and accumulating handwritten notes along their margins. A book stopped being a motionless monument and became an open conversation stretching across centuries.',
      'Today we read beside backlit screens and pocket-sized digital libraries, yet the underlying habit remains unchanged: sustained attention, personal pace, and steady curiosity. Whether turning a cotton page or advancing a chapter on an electronic reader, pausing to absorb an idea is still a quiet refuge from everyday noise.',
    ],
    questions: [
      {
        id: 'en-mp-q1',
        prompt: 'Why did early scribes weigh each phrase carefully?',
        options: [
          'Because every sentence claimed precious space on scarce materials',
          'Because laws forbade writing more than ten lines per day',
          'Because only navigation logs were allowed to be preserved',
        ],
        correctIndex: 0,
      },
      {
        id: 'en-mp-q2',
        prompt: 'How did the printing press change books according to the essay?',
        options: [
          'It locked more works inside monastic libraries',
          'It replaced paper with clay tablets',
          'It let books travel, pass between readers, and collect margin notes',
        ],
        correctIndex: 2,
      },
      {
        id: 'en-mp-q3',
        prompt: 'What does reading still depend on today?',
        options: [
          'Skimming as fast as possible without pausing',
          'Sustained attention, personal pace, and steady curiosity',
          'Reading only physical cotton pages',
        ],
        correctIndex: 1,
      },
    ],
  }),
];

export function getReadingSpeedPassagesForLocale(
  locale: SupportedLocale
): readonly ReadingSpeedPassage[] {
  return READING_SPEED_PASSAGES.filter((passage) => passage.locale === locale);
}
