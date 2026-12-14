export const DEFAULT_ESTRATEGIA_STATE = {
  metrics: {
    clasesObjetivo: 39500,
    clasesAcumuladoReal: 12500, // Sep + Oct + Nov + Dic (editable por Javi)
    clasesNota: 'Curso 26/27 (9,5 meses lectivos; julio y agosto parón sin clases ni alquiler)',
    talleresObjetivo: 2000,
    talleresExternos: 260, // Colegio Cehegín (sin IVA), se suma a los de Stripe
    talleresNota: 'Incluye +260 € taller Colegio Cehegín (dic)',
    formacionesObjetivo: 5500,
    formacionesAcumulado: 0,
    formacionesNota: 'En marcha: EMPI (febrero · Caso B) y Pequeñas Sonrisas (FUNDAE · Caso A)',
    tiendaObjetivo: 2000,
    tiendaExternos: 0, // Cajas vendidas en mano/Bizum en clases (se suma a Stripe)
    tiendaNota: 'Año 1 completo hasta octubre 2027 (crece con audiencia y renovaciones)',
    igFollowers: 1806,
    igObjetivo: 3000,
    alquilerAnualReal: 7647,
  },
  focoAhora: [
    {
      id: 'f1',
      text: 'Cerrar fechas y condiciones de las formaciones de febrero: EMPI (Caso B) y Pequeñas Sonrisas (FUNDAE)',
      done: false,
    },
    {
      id: 'f2',
      text: 'Impulsar ventas de Caja Regalo esta semana (muestra en clases + email Navidad + seguimiento Reel)',
      done: false,
    },
    {
      id: 'f3',
      text: 'Recoger respuestas de las educadoras de EMPI en «Guía de Aula» para cerrar juntas la versión fija',
      done: false,
    },
    {
      id: 'f4',
      text: 'Añadir la nueva sección de Karaokes en la Comunidad Musicabalú',
      done: false,
    },
  ],
  parkingProyectos: [
    {
      id: 'p1',
      titulo: 'Sesiones de audio guiadas para jugar en casa (25–30 min)',
      cuando: 'Sprint Semana Santa / Verano 2027',
      detalle: 'Canciones y recitados de la web + narraciones y propuestas de juego en casa. Paquete cerrado.',
    },
    {
      id: 'p2',
      titulo: 'Vídeos para Formación Online (B2B Educadores)',
      cuando: 'Sprint Verano 2027',
      detalle: 'Versión 100 % online grabada tras rodar las presenciales de EMPI y Pequeñas Sonrisas.',
    },
    {
      id: 'p3',
      titulo: 'Audio suelto de relajación para bebés',
      cuando: 'Sin prisa (poquito a poco)',
      detalle: 'Producto complementario para la tienda; sin prioridad urgente.',
    },
    {
      id: 'p4',
      titulo: 'Vídeos de guitarra aplicada a las canciones de Musicabalú',
      cuando: 'Sprint Verano / Año 2',
      detalle: 'Paquete cerrado práctico para familias y educadores con guitarra.',
    },
  ],
  roadmap: [
    {
      id: 't1',
      titulo: 'T1 · Sep – Dic 2026 (Arranque y Cimientos)',
      color: '#16a34a',
      badge: 'CASI COMPLETADO',
      items: [
        { id: 't1-1', text: 'Alta autónomo, Tarifa Plana y gestión Pago Único / cuotas SEPE', done: true },
        { id: 't1-2', text: 'Arrancar curso presencial con 9 grupos en EMPI (82 alumnos activos)', done: true },
        { id: 't1-3', text: 'Web operativa: Stripe, Brevo, Comunidad, Embudo 5 emails y Panel Admin', done: true },
        { id: 't1-4', text: 'Publicar bloque inicial de contenidos (30 canciones, 16 recitados y 11 píldoras)', done: true },
        { id: 't1-5', text: 'Primeros talleres familiares (Pequeñas Sonrisas nov + Colegio Cehegín dic = 940 €)', done: true },
        { id: 't1-6', text: 'Lanzamiento Caja Regalo Musicabalú + Piloto Entorno Musicabalú en EMPI', done: true },
        { id: 't1-7', text: 'Campaña Navidad / Reyes Caja Regalo + aviso automático fin de prueba talleres', done: false },
      ],
    },
    {
      id: 't2',
      titulo: 'T2 · Ene – Mar 2027 (Formaciones + Karaokes)',
      color: '#00B2E3',
      badge: 'PRÓXIMO TRIMESTRE',
      items: [
        { id: 't2-1', text: 'Lanzar sección Karaokes en la Comunidad Musicabalú (alivia la carga de los viernes)', done: false },
        { id: 't2-2', text: 'Impartir Formación presencial 8h en EMPI (febrero · Caso B)', done: false },
        { id: 't2-3', text: 'Impartir Formación claustro en Pequeñas Sonrisas (Caso A · FUNDAE) + Licencia de Centro', done: false },
        { id: 't2-4', text: 'Grabar los 10 vídeos cortos recordatorio (2–3 min) para la plataforma de Formaciones', done: false },
        { id: 't2-5', text: 'Cerrar versión definitiva de la Guía de Aula de EMPI (con buzón de mejora continua)', done: false },
        { id: 't2-6', text: 'Hacer 1 sábado al mes de Talleres Familiares en escuelas infantiles (ene, feb, mar)', done: false },
      ],
    },
    {
      id: 't3',
      titulo: 'T3 · Abr – Jun 2027 (Consolidación B2B y Cierre de Curso)',
      color: '#F4436C',
      badge: 'PRIMAVERA 2027',
      items: [
        { id: 't3-1', text: 'Cerrar 1–2 nuevas formaciones (8h o Monográficos 4h de 50 € para educadores y familias)', done: false },
        { id: 't3-2', text: 'Mantener 1 sábado al mes de Talleres Familiares (abr, may) como embudo presencial', done: false },
        { id: 't3-3', text: 'Campaña de renovaciones y matrículas para el curso presencial 2027/28', done: false },
        { id: 't3-4', text: 'Completar «hucha de verano» (~4.500 €) para cubrir julio y agosto con tranquilidad', done: false },
      ],
    },
    {
      id: 'verano',
      titulo: 'Verano · Jul – Ago 2027 (Sprints de Grabación y Descanso)',
      color: '#f59e0b',
      badge: 'ESCALABILIDAD',
      items: [
        { id: 'v-1', text: 'Sprint 1: Grabar paquete cerrado de Sesiones de Audio guiadas (25–30 min para casa)', done: false },
        { id: 'v-2', text: 'Sprint 2: Grabar los vídeos completos de la Formación Online (B2B Educadores)', done: false },
        { id: 'v-3', text: 'Avanzar audio suelto de relajación y/o pack de vídeos de guitarra según energía', done: false },
        { id: 'v-4', text: 'Descanso real sin clases presenciales ni alquiler EMPI', done: false },
      ],
    },
    {
      id: 'y2',
      titulo: 'Horizonte Año 2 · Sep 2027+',
      color: '#805ad5',
      badge: 'LARGO PLAZO',
      items: [
        { id: 'y2-1', text: 'Evolucionar el ritmo de la Comunidad a formato sostenible (2 entregas/mes + Ciclos Estacionales)', done: false },
        { id: 'y2-2', text: 'Escalar ventas de Formación Online y paquetes cerrados en España y Latinoamérica', done: false },
        { id: 'y2-3', text: 'Registrar marca «Musicabalú» en la OEPM y evaluar SL si se superan ~50.000 €/año sostenidos', done: false },
      ],
    },
  ],
};
