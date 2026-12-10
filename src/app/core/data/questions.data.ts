import type { Question } from '../models/question.model';

/**
 * Cultura General. Para usar imágenes, agrega `image: 'https://…'` (y `imageAlt`)
 * a cualquier pregunta; si no existe o falla la carga, se muestra la ilustración con emoji.
 */
export const QUESTIONS: Question[] = [
  {
    id: 'q1', category: 'Geografía', emoji: '🌏', theme: 'geografia',
    text: '¿Cuál es la capital de Australia?',
    options: ['Sídney', 'Canberra', 'Melbourne', 'Perth'], correctIndex: 1,
    explanation: 'Canberra es la capital; Sídney y Melbourne son más grandes, pero no son la sede del gobierno.',
  },
  {
    id: 'q2', category: 'Ciencia', emoji: '🪐', theme: 'ciencia',
    text: '¿Qué planeta se conoce como el "planeta rojo"?',
    options: ['Venus', 'Júpiter', 'Mercurio', 'Marte'], correctIndex: 3,
    explanation: 'Marte se ve rojizo por el óxido de hierro presente en su superficie.',
  },
  {
    id: 'q3', category: 'Historia', emoji: '🚀', theme: 'historia',
    text: '¿En qué año llegó el ser humano a la Luna por primera vez?',
    options: ['1957', '1969', '1975', '1981'], correctIndex: 1,
    explanation: 'En 1969, con la misión Apolo 11, Neil Armstrong y Buzz Aldrin pisaron la Luna.',
  },
  {
    id: 'q4', category: 'Literatura', emoji: '📚', theme: 'literatura',
    text: '¿Quién escribió "Cien años de soledad"?',
    options: ['Mario Vargas Llosa', 'Julio Cortázar', 'Gabriel García Márquez', 'Pablo Neruda'], correctIndex: 2,
    explanation: 'Gabriel García Márquez lo publicó en 1967 y recibió el Nobel de Literatura en 1982.',
  },
  {
    id: 'q5', category: 'Colombia', emoji: '🇨🇴', theme: 'colombia',
    text: '¿Cuál es el río más importante de Colombia, que recorre el país de sur a norte?',
    options: ['Magdalena', 'Orinoco', 'Putumayo', 'Atrato'], correctIndex: 0,
    explanation: 'El río Magdalena nace en el sur del país y desemboca en el mar Caribe, cerca de Barranquilla.',
  },
  {
    id: 'q6', category: 'Arte', emoji: '🎨', theme: 'arte',
    text: '¿Quién pintó la Mona Lisa?',
    options: ['Pablo Picasso', 'Vincent van Gogh', 'Miguel Ángel', 'Leonardo da Vinci'], correctIndex: 3,
    explanation: 'Leonardo da Vinci la pintó a comienzos del siglo XVI; hoy se exhibe en el Louvre.',
  },
  {
    id: 'q7', category: 'Cuerpo humano', emoji: '🦴', theme: 'ciencia',
    text: '¿Cuál es el hueso más largo del cuerpo humano?',
    options: ['Húmero', 'Fémur', 'Tibia', 'Columna vertebral'], correctIndex: 1,
    explanation: 'El fémur, en el muslo, es el hueso más largo y resistente del cuerpo.',
  },
  {
    id: 'q8', category: 'Deportes', emoji: '🏅', theme: 'deportes',
    text: '¿Cada cuántos años se celebran los Juegos Olímpicos de verano?',
    options: ['Cada 2 años', 'Cada 3 años', 'Cada 4 años', 'Cada 5 años'], correctIndex: 2,
    explanation: 'Se celebran cada cuatro años, un ciclo conocido como olimpiada.',
  },
  {
    id: 'q9', category: 'Geografía', emoji: '🌊', theme: 'geografia',
    text: '¿Cuál es el océano más grande del mundo?',
    options: ['Pacífico', 'Atlántico', 'Índico', 'Ártico'], correctIndex: 0,
    explanation: 'El océano Pacífico cubre cerca de un tercio de la superficie del planeta.',
  },
  {
    id: 'q10', category: 'Historia de Colombia', emoji: '🔔', theme: 'colombia',
    text: '¿En qué año tuvo lugar el Grito de Independencia, que se recuerda cada 20 de julio?',
    options: ['1810', '1819', '1821', '1830'], correctIndex: 0,
    explanation: 'El 20 de julio de 1810 se dio el Grito de Independencia en Santafé de Bogotá.',
  },
  {
    id: 'q11', category: 'Ciencia', emoji: '🧪', theme: 'ciencia',
    text: '¿Cuál es el símbolo químico del oro?',
    options: ['Ag', 'Au', 'Or', 'Go'], correctIndex: 1,
    explanation: 'Au viene del latín «aurum».',
  },
  {
    id: 'q12', category: 'Ciencia', emoji: '🌡️', theme: 'ciencia',
    text: '¿A qué temperatura hierve el agua al nivel del mar?',
    options: ['90 °C', '100 °C', '110 °C', '120 °C'], correctIndex: 1,
    explanation: 'A nivel del mar el agua hierve a 100 grados Celsius.',
  },
  {
    id: 'q13', category: 'Ciencia', emoji: '☀️', theme: 'ciencia',
    text: '¿Qué gas necesitan las plantas para hacer la fotosíntesis?',
    options: ['Oxígeno', 'Nitrógeno', 'Dióxido de carbono', 'Hidrógeno'], correctIndex: 2,
    explanation: 'Absorben dióxido de carbono y liberan oxígeno.',
  },
  {
    id: 'q14', category: 'Ciencia', emoji: '🔭', theme: 'ciencia',
    text: '¿Cuál es el planeta más grande del sistema solar?',
    options: ['Saturno', 'Júpiter', 'Neptuno', 'Tierra'], correctIndex: 1,
    explanation: 'Júpiter es el mayor: cabrían más de mil Tierras en su volumen.',
  },
  {
    id: 'q15', category: 'Cuerpo humano', emoji: '❤️', theme: 'ciencia',
    text: '¿Cuántas cámaras tiene el corazón humano?',
    options: ['Dos', 'Tres', 'Cuatro', 'Cinco'], correctIndex: 2,
    explanation: 'Tiene dos aurículas y dos ventrículos.',
  },
  {
    id: 'q16', category: 'Cuerpo humano', emoji: '🫁', theme: 'ciencia',
    text: '¿Qué órgano se encarga principalmente de la respiración?',
    options: ['Hígado', 'Pulmones', 'Riñones', 'Estómago'], correctIndex: 1,
    explanation: 'Los pulmones intercambian oxígeno y dióxido de carbono con la sangre.',
  },
  {
    id: 'q17', category: 'Geografía', emoji: '🏔️', theme: 'geografia',
    text: '¿Cuál es la montaña más alta del mundo?',
    options: ['K2', 'Aconcagua', 'Everest', 'Kilimanjaro'], correctIndex: 2,
    explanation: 'El Everest mide unos 8.849 metros.',
  },
  {
    id: 'q18', category: 'Geografía', emoji: '🌍', theme: 'geografia',
    text: '¿En qué continente se encuentra Egipto?',
    options: ['Asia', 'África', 'Europa', 'Oceanía'], correctIndex: 1,
    explanation: 'Egipto está en el noreste de África.',
  },
  {
    id: 'q19', category: 'Geografía', emoji: '🗼', theme: 'geografia',
    text: '¿Cuál es la capital de Francia?',
    options: ['Lyon', 'Marsella', 'París', 'Niza'], correctIndex: 2,
    explanation: 'París es la capital y su ciudad más poblada.',
  },
  {
    id: 'q20', category: 'Geografía', emoji: '🌎', theme: 'geografia',
    text: '¿Cuál es el país más grande del mundo por superficie?',
    options: ['China', 'Canadá', 'Estados Unidos', 'Rusia'], correctIndex: 3,
    explanation: 'Rusia abarca más de 17 millones de km².',
  },
  {
    id: 'q21', category: 'Geografía', emoji: '🗽', theme: 'geografia',
    text: '¿Cuál es la capital de Japón?',
    options: ['Tokio', 'Osaka', 'Kioto', 'Nagoya'], correctIndex: 0,
    explanation: 'Tokio es la capital y una de las mayores áreas urbanas del mundo.',
  },
  {
    id: 'q22', category: 'Geografía', emoji: '🏜️', theme: 'geografia',
    text: '¿Cuál es el desierto cálido más grande del mundo?',
    options: ['Gobi', 'Sahara', 'Kalahari', 'Atacama'], correctIndex: 1,
    explanation: 'El Sahara ocupa gran parte del norte de África.',
  },
  {
    id: 'q23', category: 'Colombia', emoji: '🏙️', theme: 'colombia',
    text: '¿Cuál es la capital de Colombia?',
    options: ['Medellín', 'Cali', 'Bogotá', 'Cartagena'], correctIndex: 2,
    explanation: 'Bogotá es la capital y la ciudad más grande del país.',
  },
  {
    id: 'q24', category: 'Colombia', emoji: '☕', theme: 'colombia',
    text: '¿Con qué producto agrícola se identifica mundialmente a Colombia?',
    options: ['El cacao', 'El café', 'El trigo', 'El arroz'], correctIndex: 1,
    explanation: 'El Paisaje Cultural Cafetero es Patrimonio de la Humanidad.',
  },
  {
    id: 'q25', category: 'Colombia', emoji: '🌄', theme: 'colombia',
    text: '¿Cómo se llama la cordillera que se divide en tres ramales al entrar a Colombia?',
    options: ['Los Alpes', 'Los Himalayas', 'Los Andes', 'Las Rocosas'], correctIndex: 2,
    explanation: 'Los Andes se dividen en las cordilleras Occidental, Central y Oriental.',
  },
  {
    id: 'q26', category: 'Colombia', emoji: '🌴', theme: 'colombia',
    text: '¿Cuántos océanos bañan las costas de Colombia?',
    options: ['Uno', 'Dos', 'Tres', 'Ninguno'], correctIndex: 1,
    explanation: 'El Atlántico (mar Caribe) y el Pacífico.',
  },
  {
    id: 'q27', category: 'Colombia', emoji: '⚔️', theme: 'colombia',
    text: '¿Quién es conocido como «El Libertador» y lideró la independencia de Colombia?',
    options: ['José de San Martín', 'Simón Bolívar', 'Antonio Nariño', 'Francisco de Paula Santander'], correctIndex: 1,
    explanation: 'Simón Bolívar lideró la independencia de varios países suramericanos.',
  },
  {
    id: 'q28', category: 'Historia', emoji: '🏛️', theme: 'historia',
    text: '¿En qué año llegó Cristóbal Colón a América?',
    options: ['1392', '1492', '1592', '1692'], correctIndex: 1,
    explanation: 'Colón llegó a América el 12 de octubre de 1492.',
  },
  {
    id: 'q29', category: 'Historia', emoji: '🗿', theme: 'historia',
    text: '¿Qué civilización construyó las pirámides de Giza?',
    options: ['Romana', 'Griega', 'Egipcia', 'Maya'], correctIndex: 2,
    explanation: 'Los antiguos egipcios las construyeron como tumbas de faraones.',
  },
  {
    id: 'q30', category: 'Historia', emoji: '🧱', theme: 'historia',
    text: '¿En qué año cayó el Muro de Berlín?',
    options: ['1979', '1985', '1989', '1995'], correctIndex: 2,
    explanation: 'Cayó el 9 de noviembre de 1989.',
  },
  {
    id: 'q31', category: 'Historia', emoji: '⚓', theme: 'historia',
    text: '¿Qué conflicto mundial terminó en 1945?',
    options: ['La Primera Guerra Mundial', 'La Segunda Guerra Mundial', 'La Guerra Fría', 'La Guerra de Corea'], correctIndex: 1,
    explanation: 'La Segunda Guerra Mundial terminó en 1945.',
  },
  {
    id: 'q32', category: 'Literatura', emoji: '🛡️', theme: 'literatura',
    text: '¿Quién escribió «Don Quijote de la Mancha»?',
    options: ['Lope de Vega', 'Miguel de Cervantes', 'Quevedo', 'Calderón de la Barca'], correctIndex: 1,
    explanation: 'Miguel de Cervantes publicó la primera parte en 1605.',
  },
  {
    id: 'q33', category: 'Literatura', emoji: '🎭', theme: 'literatura',
    text: '¿Quién escribió «Romeo y Julieta»?',
    options: ['William Shakespeare', 'Charles Dickens', 'Oscar Wilde', 'Jane Austen'], correctIndex: 0,
    explanation: 'Es una tragedia de William Shakespeare.',
  },
  {
    id: 'q34', category: 'Arte', emoji: '🎼', theme: 'arte',
    text: '¿Quién compuso la «Novena Sinfonía», que incluye la «Oda a la alegría»?',
    options: ['Mozart', 'Bach', 'Beethoven', 'Chopin'], correctIndex: 2,
    explanation: 'Ludwig van Beethoven la estrenó en 1824.',
  },
  {
    id: 'q35', category: 'Arte', emoji: '🌻', theme: 'arte',
    text: '¿Quién pintó «La noche estrellada»?',
    options: ['Claude Monet', 'Vincent van Gogh', 'Salvador Dalí', 'Diego Velázquez'], correctIndex: 1,
    explanation: 'Vincent van Gogh la pintó en 1889.',
  },
  {
    id: 'q36', category: 'Arte', emoji: '💃', theme: 'arte',
    text: '¿Qué ritmo colombiano es Patrimonio Cultural Inmaterial de la Humanidad?',
    options: ['El tango', 'El vallenato', 'La samba', 'El flamenco'], correctIndex: 1,
    explanation: 'La música vallenata tradicional fue reconocida por la UNESCO.',
  },
  {
    id: 'q37', category: 'Deportes', emoji: '⚽', theme: 'deportes',
    text: '¿Cuántos jugadores de un equipo están en la cancha en un partido de fútbol?',
    options: ['9', '10', '11', '12'], correctIndex: 2,
    explanation: 'Cada equipo juega con once jugadores, incluido el portero.',
  },
  {
    id: 'q38', category: 'Deportes', emoji: '🏆', theme: 'deportes',
    text: '¿Cada cuántos años se juega la Copa Mundial de la FIFA?',
    options: ['Cada 2 años', 'Cada 3 años', 'Cada 4 años', 'Cada 5 años'], correctIndex: 2,
    explanation: 'Se disputa cada cuatro años.',
  },
  {
    id: 'q39', category: 'Deportes', emoji: '🚴', theme: 'deportes',
    text: '¿Cuál es la prueba de ciclismo por etapas más famosa de Francia?',
    options: ['Giro de Italia', 'Vuelta a España', 'Tour de Francia', 'Vuelta a Colombia'], correctIndex: 2,
    explanation: 'El Tour de Francia se celebra desde 1903.',
  },
  {
    id: 'q40', category: 'Tecnología', emoji: '💻', theme: 'ciencia',
    text: '¿Qué significan las siglas «WWW» en internet?',
    options: ['World Wide Web', 'Wide World Window', 'Web World Work', 'World Web Wire'], correctIndex: 0,
    explanation: 'Significa «World Wide Web», la red informática mundial.',
  },
  {
    id: 'q41', category: 'Tecnología', emoji: '📱', theme: 'ciencia',
    text: '¿Qué dispositivo se usa para apuntar y hacer clic en la pantalla de un computador?',
    options: ['Teclado', 'Ratón', 'Monitor', 'Parlante'], correctIndex: 1,
    explanation: 'El ratón o mouse mueve el cursor en pantalla.',
  },
  {
    id: 'q42', category: 'Naturaleza', emoji: '🐋', theme: 'geografia',
    text: '¿Cuál es el animal más grande del planeta?',
    options: ['Elefante africano', 'Tiburón ballena', 'Ballena azul', 'Jirafa'], correctIndex: 2,
    explanation: 'La ballena azul puede superar los 25 metros de largo.',
  },
  {
    id: 'q43', category: 'Naturaleza', emoji: '🐝', theme: 'ciencia',
    text: '¿Qué producen las abejas?',
    options: ['Seda', 'Miel', 'Leche', 'Aceite'], correctIndex: 1,
    explanation: 'Las abejas elaboran miel a partir del néctar de las flores.',
  },
  {
    id: 'q44', category: 'Naturaleza', emoji: '🌳', theme: 'geografia',
    text: '¿Cuál es el pulmón verde del planeta, la selva tropical más grande del mundo?',
    options: ['El Congo', 'La Amazonía', 'Borneo', 'Los Everglades'], correctIndex: 1,
    explanation: 'La selva amazónica abarca varios países, entre ellos Colombia.',
  },
  {
    id: 'q45', category: 'Matemáticas', emoji: '➗', theme: 'ciencia',
    text: '¿Cuánto es 12 × 12?',
    options: ['122', '124', '144', '164'], correctIndex: 2,
    explanation: '12 por 12 es 144.',
  },
  {
    id: 'q46', category: 'Matemáticas', emoji: '📐', theme: 'ciencia',
    text: '¿Cuántos grados suman los ángulos internos de un triángulo?',
    options: ['90°', '180°', '270°', '360°'], correctIndex: 1,
    explanation: 'Siempre suman 180 grados.',
  },
  {
    id: 'q47', category: 'Idiomas', emoji: '🗣️', theme: 'literatura',
    text: '¿Cuál es el idioma más hablado del mundo como lengua materna?',
    options: ['Inglés', 'Español', 'Chino mandarín', 'Hindi'], correctIndex: 2,
    explanation: 'El chino mandarín tiene el mayor número de hablantes nativos.',
  },
];

/** Cantidad de preguntas por intento. Cada intento sortea preguntas que el estudiante aún no ha visto. */
export const ROUND_SIZE = 10;

function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Devuelve la pregunta con las opciones en otro orden (y el índice correcto ajustado). */
export function shuffleOptions(q: Question): Question {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), correctIndex: order.indexOf(q.correctIndex) };
}

/** Sortea hasta `size` preguntas no vistas, en orden y con opciones mezcladas. */
export function pickRound(seen: ReadonlySet<string>, size = ROUND_SIZE, bank: readonly Question[] = QUESTIONS): Question[] {
  return shuffle(bank.filter((q) => !seen.has(q.id))).slice(0, size).map(shuffleOptions);
}

export interface CategoryTheme {
  /** Clases de degradado para la tarjeta de ilustración. */
  gradient: string;
  /** Color de acento para la insignia de categoría. */
  badge: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  geografia: { gradient: 'from-sky-500/40 via-emerald-500/30 to-teal-700/40', badge: 'bg-sky-400/20 text-sky-200' },
  ciencia: { gradient: 'from-violet-500/40 via-fuchsia-500/20 to-indigo-700/40', badge: 'bg-violet-400/20 text-violet-200' },
  historia: { gradient: 'from-amber-500/40 via-orange-500/25 to-rose-700/40', badge: 'bg-amber-400/20 text-amber-200' },
  literatura: { gradient: 'from-rose-500/35 via-pink-500/20 to-purple-700/40', badge: 'bg-rose-400/20 text-rose-200' },
  colombia: { gradient: 'from-yellow-400/40 via-blue-500/25 to-red-600/35', badge: 'bg-yellow-300/20 text-yellow-200' },
  arte: { gradient: 'from-fuchsia-500/35 via-orange-400/25 to-yellow-500/30', badge: 'bg-fuchsia-400/20 text-fuchsia-200' },
  deportes: { gradient: 'from-lime-400/35 via-emerald-500/30 to-green-700/40', badge: 'bg-lime-400/20 text-lime-200' },
};

export const DEFAULT_THEME: CategoryTheme = {
  gradient: 'from-uco-emerald/40 via-uco-green/30 to-slate-900/60',
  badge: 'bg-uco-gold/20 text-uco-gold',
};

/** Pregunta de respaldo para que la vista nunca falle si la lista llegara vacía. */
export const EMPTY_QUESTION: Question = {
  id: 'empty', category: 'Cultura General', text: '', options: [], correctIndex: -1, explanation: '',
};
