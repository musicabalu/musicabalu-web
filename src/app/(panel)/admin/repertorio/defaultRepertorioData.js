export const MODOS_MLT = [
  'Mayor',
  'Armónico menor',
  'Eólico',
  'Mixolidio',
  'Dórico',
  'Lidio',
  'Frigio',
  'Locrio',
];

export const METRICAS_MLT = [
  'doble',
  'triple',
  'irregular par',
  'irregular impar',
  'multimétrica',
];

export const ESTADOS_PRODUCCION = [
  { id: 'publicada', label: 'Publicada en Comunidad', short: 'Publicada', bg: '#dcfce7', color: '#166534', border: '#86efac' },
  { id: 'grabada', label: 'Compuesta y grabada (lista para subir)', short: 'Grabada · Lista', bg: '#e0f2fe', color: '#075985', border: '#7dd3fc' },
  { id: 'compuesta', label: 'Compuesta (pendiente de grabar)', short: 'Compuesta', bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  { id: 'hueco', label: 'Por componer / Hueco por cubrir', short: 'Por componer', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
];

// Calendario escolar oficial Musicabalú 2026/2027 (sincronizado con calendario_26_27.html)
export const CALENDARIO_ESCOLAR_26_27 = {
  inicioCurso: '2026-09-16',
  finCurso: '2027-06-22',
  vacaciones: [
    { id: 'navidad', label: 'Vacaciones de Navidad', start: '2026-12-24', end: '2027-01-06', tipo: 'vacacion', nota: 'Sin clases presenciales · Ideal para descanso o sprint' },
    { id: 'semana-santa', label: 'Semana Santa + Primavera', start: '2027-03-22', end: '2027-04-04', tipo: 'vacacion', nota: '2 semanas sin clases presenciales · Ideal para sprint de grabación' },
    { id: 'verano', label: 'Verano (sin clases presenciales)', start: '2027-06-23', end: '2027-08-31', tipo: 'verano', nota: 'Parón presencial · Descanso y planificación del curso 27/28' },
  ],
  eventosPuntuales: [
    { date: '2026-09-15', label: 'Romería de la Fuensanta (sesiones pasan al 16 sept)', tipo: 'festivo' },
    { date: '2026-12-07', label: 'Puente de la Constitución (no lectivo)', tipo: 'festivo' },
    { date: '2026-12-08', label: 'Puente de la Constitución (no lectivo)', tipo: 'festivo' },
    { date: '2027-02-19', label: 'Puertas abiertas EMPI (clases del viernes pasan al miércoles 17 feb)', tipo: 'cambio' },
    { date: '2027-03-19', label: 'San José (clases del viernes pasan al miércoles 17 mar)', tipo: 'cambio' },
    { date: '2027-05-14', label: 'EMPI Festival (clases del viernes pasan al miércoles 12 may)', tipo: 'cambio' },
    { date: '2027-06-22', label: 'Último día de curso presencial 26/27', tipo: 'hito' },
  ],
};

// Datos importados íntegramente desde database/contenidos Comunidad MB.xlsx
export const DEFAULT_REPERTORIO_DATA = {
  canciones: [
    // ── PUBLICADAS (31) ──
    { id: 'c-1', titulo: 'Tarde de lluvia', modo: 'Mayor', metrica: 'triple', letra: 'sl', tono: 'D', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-2', titulo: 'A recoger', modo: 'Mayor', metrica: 'irregular par', letra: 'cl', tono: 'E', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-3', titulo: 'Hello Elan', modo: 'Armónico menor', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-4', titulo: 'Ya nos decimos adiós', modo: 'Eólico', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-5', titulo: 'Me he escondido', modo: 'Mixolidio', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-6', titulo: 'El sol', modo: 'Dórico', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-7', titulo: 'La ranita quiere cantar', modo: 'Mayor', metrica: 'triple', letra: 'cl', tono: 'D', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-8', titulo: 'Caballito', modo: 'Locrio', metrica: 'doble', letra: 'cl', tono: 'A', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-9', titulo: 'Bota la pelota', modo: 'Armónico menor', metrica: 'doble', letra: 'cl', tono: 'A', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: 'En hoja: Bota la pelota cuando cante' },
    { id: 'c-10', titulo: 'Cumbia Balú', modo: 'Eólico', metrica: 'doble', letra: 'sl', tono: 'D', comunidad: true, formaciones: false, gratuito: true, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-11', titulo: 'El tren sale ya', modo: 'Eólico', metrica: 'doble', letra: 'sl', tono: 'F#', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-12', titulo: 'El oso bailarín', modo: 'Armónico menor', metrica: 'doble', letra: 'cl', tono: 'E', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-13', titulo: 'Gira cinta', modo: 'Mixolidio', metrica: 'triple', letra: 'cl', tono: 'F', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-14', titulo: 'El corro especial', modo: 'Mayor', metrica: 'doble', letra: 'cl', tono: 'E', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-15', titulo: 'Pañuelos', modo: 'Dórico', metrica: 'multimétrica', letra: 'sl', tono: 'G', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-16', titulo: 'Yo me llamo Paf', modo: 'Armónico menor', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-17', titulo: 'El gatito', modo: 'Mixolidio', metrica: 'triple', letra: 'cl', tono: 'G', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-18', titulo: 'Pizza familiar', modo: 'Armónico menor', metrica: 'doble', letra: 'sl', tono: 'E', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-19', titulo: 'Luna del mar', modo: 'Eólico', metrica: 'triple', letra: 'cl', tono: 'E', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-20', titulo: 'Duérmete', modo: 'Frigio', metrica: 'triple', letra: 'cl', tono: '', comunidad: true, formaciones: true, gratuito: true, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-21', titulo: 'Cuenta atrás', modo: 'Lidio', metrica: 'doble', letra: 'cl', tono: '', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-22', titulo: 'Semillita', modo: 'Eólico', metrica: 'doble', letra: 'cl', tono: '', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-23', titulo: 'Me encanta jugar', modo: 'Mayor', metrica: 'doble', letra: 'cl', tono: '', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-24', titulo: 'Cubana', modo: 'Dórico', metrica: 'doble', letra: 'sl', tono: 'D', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-25', titulo: 'Tengo un patinete', modo: 'Locrio', metrica: 'doble', letra: 'cl', tono: 'E', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-26', titulo: 'Danza lidia', modo: 'Lidio', metrica: 'triple', letra: 'sl', tono: 'Eb', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-27', titulo: 'Soy un elefante', modo: 'Eólico', metrica: 'doble', letra: '', tono: '', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-28', titulo: 'Robots mariposa', modo: 'Armónico menor', metrica: 'multimétrica', letra: 'sl', tono: '', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-29', titulo: '¿Dónde estoy?', modo: 'Lidio', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-30', titulo: 'El sol baila contento', modo: 'Armónico menor', metrica: 'triple', letra: 'cl', tono: '', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'c-31', titulo: 'Navidad', modo: 'Eólico', metrica: 'doble', letra: 'cl', tono: 'E', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },

    // ── PRÓXIMAS (17) ──
    { id: 'c-32', titulo: 'El momento ya llegó', modo: 'Mayor', metrica: 'doble', letra: 'cl', tono: 'D', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: '' },
    { id: 'c-33', titulo: 'La hora de comer', modo: 'Frigio', metrica: 'multimétrica', letra: 'cl', tono: 'E', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: '' },
    { id: 'c-34', titulo: 'Mi pulsera', modo: 'Locrio', metrica: 'doble', letra: 'sl', tono: 'D', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Tiene karaoke en Formaciones' },
    { id: 'c-35', titulo: 'La Peraleja', modo: 'Frigio', metrica: 'triple', letra: 'sl', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Revisar tono · Tiene karaoke en Formaciones' },
    { id: 'c-36', titulo: 'En la terraza', modo: 'Mixolidio', metrica: 'multimétrica', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Tiene karaoke en Formaciones' },
    { id: 'c-37', titulo: 'Ñam ñam', modo: 'Lidio', metrica: 'multimétrica', letra: 'cl', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: '' },
    { id: 'c-38', titulo: 'Cuando conduzo', modo: 'Lidio', metrica: 'triple', letra: 'cl', tono: 'Eb', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: '' },
    { id: 'c-39', titulo: 'Balancín', modo: 'Lidio', metrica: 'doble', letra: 'sl', tono: 'D', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Tiene karaoke en Formaciones' },
    { id: 'c-40', titulo: 'Canta conmigo adiós', modo: '', metrica: 'doble', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: '' },
    { id: 'c-41', titulo: 'Danza de los Longuis', modo: '', metrica: 'triple', letra: 'sl', tono: 'D', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Revisar modo (????) · Tiene karaoke en Formaciones' },
    { id: 'c-42', titulo: 'El búho', modo: 'Armónico menor', metrica: 'triple', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Tiene karaoke en Formaciones' },
    { id: 'c-43', titulo: 'Cuando la luz se va', modo: 'Eólico', metrica: 'triple', letra: '', tono: '', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabada en Formaciones (canción + karaoke)' },
    { id: 'c-44', titulo: 'Columpio', modo: '', metrica: '', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'hueco', fechaPrevista: '', notas: '' },
    { id: 'c-45', titulo: 'Me gusta comer', modo: 'Lidio', metrica: 'triple', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Tiene karaoke en Formaciones' },
    { id: 'c-46', titulo: 'La serpiente', modo: 'Armónico menor', metrica: 'doble', letra: '', tono: '', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabada en Formaciones (canción + karaoke)' },
    { id: 'c-47', titulo: 'El cofre', modo: 'Locrio', metrica: 'doble', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'compuesta', fechaPrevista: '', notas: 'Tiene karaoke en Formaciones' },
    { id: 'c-48', titulo: 'Imitación (haz lo que hago)', modo: 'Mayor', metrica: '', letra: '', tono: '', comunidad: false, formaciones: false, gratuito: false, estado: 'hueco', fechaPrevista: '', notas: '' },
  ],
  recitados: [
    // ── PUBLICADOS EN COMUNIDAD (17) ──
    { id: 'r-1', titulo: 'Limpio, muevo, bailo', metrica: 'triple', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-2', titulo: 'Camino', metrica: 'triple', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-3', titulo: 'El trenecito', metrica: 'triple', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-4', titulo: 'Soy muy grande, soy ligero', metrica: 'irregular par', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-5', titulo: 'Bote irregular', metrica: 'irregular par', letra: 'sl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-6', titulo: 'Me muevo', metrica: 'doble', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-7', titulo: 'Cuando te diga', metrica: 'doble', letra: 'cl', comunidad: true, formaciones: false, gratuito: true, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-8', titulo: 'Salto como un saltamontes', metrica: 'doble', letra: 'cl', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-9', titulo: 'Duerme, sueña', metrica: 'irregular impar', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-10', titulo: 'Chiqui Pan', metrica: 'irregular impar', letra: 'sl', comunidad: true, formaciones: false, gratuito: true, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-11', titulo: 'Mirando el reloj', metrica: 'triple', letra: 'cl', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-12', titulo: 'Chucu va', metrica: 'doble', letra: 'sl', comunidad: true, formaciones: false, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-13', titulo: 'Me asomo por la ventana', metrica: 'triple', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-14', titulo: 'Tortuguita', metrica: 'doble', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-15', titulo: 'La tabla de surf', metrica: 'doble', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-16', titulo: 'La esponja', metrica: 'triple', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },
    { id: 'r-17', titulo: 'Marcha', metrica: 'doble', letra: 'cl', comunidad: true, formaciones: true, gratuito: false, estado: 'publicada', fechaPrevista: '', notas: '' },

    // ── YA GRABADOS EN FORMACIONES / PRÓXIMOS PARA COMUNIDAD (8) ──
    { id: 'r-18', titulo: 'Limpito el lugar', metrica: 'irregular par', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones · Listo para subir a Comunidad' },
    { id: 'r-19', titulo: 'Voy caminando', metrica: 'irregular impar', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones · Listo para subir a Comunidad' },
    { id: 'r-20', titulo: 'Pico y pala', metrica: 'triple', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones' },
    { id: 'r-21', titulo: 'El lobo y la loba', metrica: 'triple', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones' },
    { id: 'r-22', titulo: 'Soy un espagueti', metrica: 'triple', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones' },
    { id: 'r-23', titulo: 'Parto y reparto', metrica: 'triple', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones' },
    { id: 'r-24', titulo: 'La luna saltando', metrica: 'irregular par', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones' },
    { id: 'r-25', titulo: 'Voy a vestirme', metrica: 'irregular impar', letra: 'cl', comunidad: false, formaciones: true, gratuito: false, estado: 'grabada', fechaPrevista: '', notas: 'Ya grabado en Formaciones' },
  ],
};
