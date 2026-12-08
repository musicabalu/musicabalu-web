import Link from 'next/link';
import React from 'react';

export const metadata = {
  title: 'Borrador Formación 8h, Licencias y Guiones de Vídeo | Admin Musicabalú',
};

const VIDEO_SCRIPTS = [
  {
    num: 1,
    bloque: 'Fundamentos Prácticos',
    color: '#0284c7',
    bg: '#f0f9ff',
    border: '#bae6fd',
    titulo: 'Cómo aprenderte cualquier canción en 6 pasos (con los Karaokes)',
    duracion: '2:30 min',
    repertorio: 'Cualquier canción + pista de Karaoke de la plataforma (ej. Hello Elan o Semillita)',
    objetivo: 'Quitar el miedo a cantar afinado a educadoras sin formación musical previa.',
    guion: [
      'Gancho (15s): «No necesitas saber solfeo ni haber cantado nunca en un coro para ofrecer un buen modelo musical a tus peques. Solo necesitas estos 6 pasos.»',
      'Paso a paso en vivo (1:30 min): 1) Escucha la canción moviéndote con fluidez; 2) Siente el Macropulso (MP) con el cuerpo; 3) Siente el Micropulso (mp); 4) Localiza y canta la Nota de Reposo (NR) al final de las frases; 5) Canta encima de la pista de Karaoke (melodía al piano de guía); 6) Apaga el audio y cántala a capella.',
      'Error típico a evitar (30s): Intentar aprenderte la letra leyendo un papel en vez de escucharla primero en movimiento. La música entra por el oído y el cuerpo.',
    ],
  },
  {
    num: 2,
    bloque: 'Fundamentos Prácticos',
    color: '#0284c7',
    bg: '#f0f9ff',
    border: '#bae6fd',
    titulo: 'La voz de cantar, la mirada y el «silencio fértil»',
    duracion: '2:30 min',
    repertorio: 'La ranita quiere cantar · Me he escondido',
    objetivo: 'Recordar la diferencia entre voz de habla y voz de cantar, y cómo esperar la respuesta del peque.',
    guion: [
      'Gancho (15s): «El mejor instrumento de tu aula ya lo llevas puesto: tu voz cantada cara a cara y tu mirada.»',
      'Demostración comparada (1:30 min): Canta 1 frase con «voz de habla» plana y luego con «voz de cantar» ligera y expresiva. Muestra la inhalación visible antes de empezar (respirar invita al niño a atender) y la pausa de 3–5 segundos en silencio expectante al terminar la frase.',
      'Claves de aula (30s): Proponemos sin exigir respuesta. Si un peque balbucea un sonido, mírale a los ojos y devuélveselo con cariño.',
    ],
  },
  {
    num: 3,
    bloque: 'Fundamentos Prácticos',
    color: '#0284c7',
    bg: '#f0f9ff',
    border: '#bae6fd',
    titulo: 'Fluidez, peso y espacio: cómo moverte con los peques (Laban práctico)',
    duracion: '2:45 min',
    repertorio: 'Danza lidia · Soy un elefante · Soy muy grande, soy ligero',
    objetivo: 'Hacer tangibles los pilares del movimiento de Rudolf Laban aplicados a la primera infancia.',
    guion: [
      'Gancho (15s): «No hay mayor regalo musical para un niño pequeño que ver a un adulto moverse con fluidez.»',
      'Demostración corporal (1:45 min): 1) Fluidez continua (brazos, espalda y cadera sin cortes, como nadando en miel — Danza lidia); 2) Peso pesado vs. ligero (pisadas firmes de Soy un elefante frente a la ligereza de Soy muy grande, soy ligero); 3) Espacio (niveles alto/medio/bajo, trayectorias rectas/curvas, formas abiertas/cerradas).',
      'Error típico a evitar (30s): Marcar el ritmo rígido como un soldado o dirigir coreografías fijas con «ahora todos las manos arriba».',
    ],
  },
  {
    num: 4,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Asamblea y Bienvenida: abrir el círculo sin levantar la voz',
    duracion: '2:15 min',
    repertorio: 'Hello Elan · El sol · La ranita quiere cantar',
    objetivo: 'Usar la música como ancla afectiva para reunir al grupo en la alfombra por la mañana.',
    guion: [
      'Gancho (15s): «En lugar de repetir cinco veces "sentaos en el círculo", empieza a cantar mirando a un peque a los ojos.»',
      'Demostración en vivo (1:30 min): Cómo iniciar Hello Elan o El sol en la alfombra, saludando con la mirada uno a uno sin forzar a nadie a cantar. Cómo enlazar con La ranita quiere cantar dejando huecos claros de silencio para que surjan balbuceos y vocalizaciones libres.',
      'Adaptación 0–3 vs 3–6 (30s): En 0–3, cero explicaciones verbales previas; en 3–6, podemos invitarles a proponer a quién saludamos o cómo salta la ranita.',
    ],
  },
  {
    num: 5,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Juegos de regazo para bebés (0–18 meses): pulso en el cuerpo',
    duracion: '2:15 min',
    repertorio: 'Caballito · Bote irregular (recitado)',
    objetivo: 'Transmitir el macropulso, el micropulso y los cambios de métrica a bebés que aún no caminan.',
    guion: [
      'Gancho (15s): «Cuando el bebé aún no se desplaza solo, tu cuerpo es su puente hacia el ritmo.»',
      'Demostración en vivo (1:30 min): Sentado en el suelo con un muñeco/cojín sobre las piernas. Primero con Caballito (pequeños rebotes suaves en el micropulso y caída divertida hacia atrás al terminar). Luego contraste con el recitado Bote irregular, mostrando cómo el cuerpo se adapta a una métrica no habitual sin necesidad de contar.',
      'Clave de aula (30s): Respetar siempre si el bebé prefiere observar primero desde al lado antes de subirse al regazo.',
    ],
  },
  {
    num: 6,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Pañuelos: fluidez, respiración y permanencia del objeto',
    duracion: '2:30 min',
    repertorio: 'Me he escondido · Tarde de lluvia · Danza lidia',
    objetivo: 'Aprovechar un material económico y versátil para liberar brazos, tronco y escucha.',
    guion: [
      'Gancho (15s): «Un simple pañuelo ligero transforma al instante la calidad del movimiento en el aula.»',
      'Demostración en vivo (1:45 min): 1) Juego de cucú-tras con Me he escondido (cubrirse suavemente, esperar en silencio y destaparse sonriendo); 2) Movimiento fluido tridimensional con Tarde de lluvia o Danza lidia, acompañando la inhalación al elevar el pañuelo y dejándolo caer en silencio al llegar a la nota de reposo.',
      'Clave de aula (30s): Sostener el pañuelo con suavidad sin apretarlo; dejar que los niños exploren libremente cómo se mueve el suyo.',
    ],
  },
  {
    num: 7,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Recitados puros sin melodía: ritmo, peso y cuerpo',
    duracion: '2:30 min',
    repertorio: 'Marcha · La tabla de surf · Limpio, muevo, bailo · Soy muy grande, soy ligero',
    objetivo: 'Entender por qué separamos lo rítmico de lo tonal y cómo recitar con expresividad.',
    guion: [
      'Gancho (15s): «Un recitado no es una canción sin ganas: es un patrón rítmico vivo sin notas cantadas para que el cerebro se enfoque 100% en el ritmo.»',
      'Demostración en vivo (1:45 min): Muestra el contraste entre Marcha (métrica doble, paso con arraigo) y La tabla de surf o La esponja (fluidez y balanceo). Enseña cómo marcar macropulso en piernas/suelo y cómo usar la voz hablada expresiva (cambios de intensidad, articulación clara, pausas).',
      'Error típico a evitar (30s): Canturrear notas durante un recitado o recitar con voz monótona sin mover el cuerpo.',
    ],
  },
  {
    num: 8,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Contraste musical y juego simbólico (2 a 6 años)',
    duracion: '2:45 min',
    repertorio: 'Robots mariposa · El sol baila contento · La serpiente · Cubana (Huevos fritos)',
    objetivo: 'Trabajar el contraste entre movimiento pulsado/vertical y movimiento fluido/circular.',
    guion: [
      'Gancho (15s): «El cerebro aprende por comparación: nada fija mejor una sensación musical que contrastarla con su opuesto.»',
      'Demostración en vivo (1:45 min): 1) Robots mariposa (cuerpo articulado y marcado de robot frente a vuelo continuo y suave de mariposa); 2) Ejemplo de juego con objeto cotidiano (sartén/pandero y pelotitas con Cubana — «Huevos fritos musicales»).',
      'Clave de aula (30s): En 3–6 años, invita a los niños a proponer ellos mismos nuevos animales o personajes para cada parte musical.',
    ],
  },
  {
    num: 9,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Rutinas, orden, fila e higiene sin gritos',
    duracion: '2:30 min',
    repertorio: 'Cuenta atrás · A recoger · El trenecito · Camino · Limpio, muevo, bailo · Voy a vestirme',
    objetivo: 'Convertir los momentos de más caos del día en transiciones predecibles y agradables.',
    guion: [
      'Gancho (15s): «Las transiciones (recoger, hacer fila, lavarse las manos) son donde más se desgasta la voz de la educadora. Así las convierte la música en un juego.»',
      'Demostración en vivo (1:45 min): Secuencia encadenada real: avisar del cambio con Cuenta atrás → recoger juntos con A recoger → desplazarse al baño/patio con el recitado El trenecito o Camino → acompañar el aseo o el cambio con Limpio, muevo, bailo y Voy a vestirme.',
      'Clave de aula (30s): Usar siempre la misma pista para la misma rutina durante varias semanas para crear un ancla sonora automática.',
    ],
  },
  {
    num: 10,
    bloque: 'Actividades por Momento del Día',
    color: '#db2777',
    bg: '#fdf2f8',
    border: '#fbcfe8',
    titulo: 'Vuelta a la calma, siesta y despedida del día',
    duracion: '2:45 min',
    repertorio: 'Semillita · Cuando la luz se va · Duerme, sueña (recitado) · Duérmete · Ya nos decimos adiós',
    objetivo: 'Regular la energía del grupo tras el patio y crear rituales seguros de descanso y cierre.',
    guion: [
      'Gancho (15s): «No se puede pasar del patio a la siesta de golpe: el cuerpo necesita un puente musical que baje pulsaciones paso a paso.»',
      'Demostración en vivo (1:45 min): 1) Semillita para recoger el cuerpo en el suelo y estirarse despacio; 2) Cuando la luz se va o el recitado suave Duerme, sueña bajando progresivamente la intensidad vocal (sin susurrar con aire forzado); 3) Duérmete para la siesta y Ya nos decimos adiós como cierre afectivo antes de abrir la puerta a las familias.',
      'Clave de aula (30s): Tu propia respiración lenta y relajada es lo que calma al grupo antes que ninguna palabra.',
    ],
  },
];

export default function BorradorFormacion8hPage() {
  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '30px 20px 80px', color: '#1e293b' }}>
      {/* Volver */}
      <div style={{ marginBottom: '20px' }}>
        <Link
          href="/admin/formaciones"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--color-cyan, #00B2E3)',
            fontWeight: '700',
            textDecoration: 'none',
            fontSize: '0.95rem',
          }}
        >
          ← Volver a Formaciones
        </Link>
      </div>

      {/* Cabecera */}
      <header style={{ marginBottom: '32px', borderBottom: '2px solid #e2e8f0', paddingBottom: '24px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#fef3c7',
          color: '#92400e',
          fontWeight: '800',
          fontSize: '0.82rem',
          padding: '5px 14px',
          borderRadius: '999px',
          marginBottom: '12px',
          border: '1.5px solid #fde68a'
        }}>
          <span>📝</span>
          <span>BORRADOR DE TRABAJO · FEB 2027 · EMPI (CASO B) Y PEQUEÑAS SONRISAS (CASO A · FUNDAE)</span>
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '900', color: '#0f172a', margin: '0 0 10px 0', fontFamily: 'var(--font-heading)' }}>
          Diseño Integral: Formación Presencial 8h, Licencias y Videoteca
        </h1>
        <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: '1.6', margin: 0, maxWidth: '920px' }}>
          Documento borrador para alinear la formación presencial de 8 horas con tus 42 diapositivas reales (<code>apuntes.pdf</code>), tu repertorio de plataforma, la encuesta de la 1ª edición (febrero 2026), la arquitectura de renovación de la Licencia de Centro y los 10 vídeos recordatorio.
        </p>

        {/* Índice rápido */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
          {[
            { href: '#licencias', label: '1. Formación vs. Licencia de Centro' },
            { href: '#creciendomisol', label: '2. Análisis CrecienDoMiSol' },
            { href: '#guion-8h', label: '3. Guion Formación 8 Horas' },
            { href: '#videos', label: '4. Guiones de los 10 Vídeos' },
            { href: '#checklist', label: '5. Checklist y Entregables' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: '#f1f5f9',
                color: '#334155',
                fontSize: '0.84rem',
                fontWeight: '700',
                textDecoration: 'none',
                border: '1px solid #cbd5e1',
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      </header>

      {/* ================================================================= */}
      {/* SECCIÓN 1: FORMACIÓN VS LICENCIA DE CENTRO (SIN CANIBALIZACIÓN)   */}
      {/* ================================================================= */}
      <section id="licencias" style={{ marginBottom: '44px' }}>
        <h2 style={{ fontSize: '1.55rem', fontWeight: '900', color: '#0f172a', margin: '0 0 12px 0' }}>
          1. Cómo evitar la canibalización: Formación vs. Licencia de Centro
        </h2>

        <div style={{
          backgroundColor: '#fff7ed',
          border: '1.5px solid #fed7aa',
          borderRadius: '14px',
          padding: '18px 22px',
          marginBottom: '20px',
          fontSize: '0.95rem',
          lineHeight: '1.6',
          color: '#7c2d12',
        }}>
          <strong>⚠️ El problema que detectaste (muy bien visto):</strong> Si cada educadora formada recibe acceso vitalicio a <em>Formaciones</em> con todo el repertorio, el centro no tendrá ningún incentivo real para pagar una renovación anual de la <em>Licencia de Centro</em> al año siguiente.
        </div>

        <p style={{ color: '#334155', fontSize: '0.96rem', lineHeight: '1.65', marginBottom: '18px' }}>
          <strong>La solución limpia y natural:</strong> diferenciar entre el <strong>Kit Cerrado de la Formación</strong> (foto fija de lo trabajado ese día, uso personal de estudio) y la <strong>Licencia Viva de Centro («Entorno Musicabalú»)</strong> (servicio anual institucional del centro).
        </p>

        <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '14px', overflow: 'hidden', border: '1.5px solid #e2e8f0', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '14px 16px', color: '#0f172a' }}>Qué incluye</th>
                <th style={{ padding: '14px 16px', color: '#7e22ce' }}>🎓 Acceso Formación (Individual)</th>
                <th style={{ padding: '14px 16px', color: '#0284c7' }}>🏫 Licencia de Centro (Renovación Anual)</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Apuntes (Slides/PDF) + 10 Vídeos recordatorio</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí (material del curso)</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>Solo para educadoras que hicieron la formación</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fcfcfd' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Audios y Karaokes</td>
                <td style={{ padding: '12px 16px' }}><strong>Kit cerrado del curso</strong> (~17 canciones, 20 recitados y karaokes fijos; <em>no crece</em>)</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Catálogo COMPLETO + todas las novedades semanales/trimestrales (60+ canciones, 30+ recitados)</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Guía de Aula viva por rutinas + Píldoras</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ No (solo esquema del curso)</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí, actualizada con nuevas canciones cada trimestre</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fcfcfd' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Altas de nuevas educadoras del centro</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ Acceso personal e intransferible</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Cubre rotación de plantilla, bajas y nuevas contrataciones todo el curso sin pagar otra formación</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Sello «Centro con Entorno Musicabalú» + Cartel A4 + Ventaja Familias (29 €/año)</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ No</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí (reclamo comercial en puertas abiertas y matrículas de primavera)</td>
              </tr>
              <tr style={{ backgroundColor: '#fcfcfd' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Soporte / 1 sesión online anual de refresco (1h)</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ No</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí, al inicio de cada curso escolar (octubre) para dudas y nuevas incorporaciones</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
          <div style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '14px', padding: '16px 20px' }}>
            <strong style={{ color: '#166534', display: 'block', marginBottom: '6px' }}>💡 Decisión opcional sobre duración del acceso a Formaciones</strong>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155', lineHeight: '1.55' }}>
              Puedes elegir entre: <strong>A)</strong> Dejar el acceso a <em>Mis Formaciones</em> abierto siempre pero <strong>congelado</strong> al kit base del curso (lo más simpático y sin fricción), o <strong>B)</strong> Dar acceso a la web de Formaciones durante <strong>1 año</strong> + apuntes descargables en PDF para siempre (refuerza todavía más la renovación de la Licencia de Centro).
            </p>
          </div>
          <div style={{ backgroundColor: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '14px', padding: '16px 20px' }}>
            <strong style={{ color: '#1e40af', display: 'block', marginBottom: '6px' }}>🏫 Aplicación concreta a tus 2 próximos centros</strong>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155', lineHeight: '1.55' }}>
              • <strong>EMPI (Febrero · Caso B):</strong> Convocatoria abierta al público docente + plazas gratis para educadoras de EMPI a cambio de cesión del espacio.<br />
              • <strong>Pequeñas Sonrisas (Caso A · FUNDAE):</strong> Presupuesto cerrado de formación para sus ~15 educadoras (bonificable por FUNDAE con sus créditos de enero) + <strong>1º año de Licencia de Centro incluida</strong> + campaña de familias (29 €/año).
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 2: ANÁLISIS DE CRECIENDOMISOL                             */}
      {/* ================================================================= */}
      <section id="creciendomisol" style={{ marginBottom: '44px', backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '26px 28px' }}>
        <h2 style={{ fontSize: '1.55rem', fontWeight: '900', color: '#0f172a', margin: '0 0 10px 0' }}>
          2. Qué aprender de CrecienDoMiSol (Referencia del sector)
        </h2>
        <p style={{ color: '#475569', fontSize: '0.94rem', lineHeight: '1.6', margin: '0 0 16px 0' }}>
          Analizando <code>creciendomisol.com/formacion-para-profesionales</code>: <strong>NO trabajan solo con músicos</strong>. Su foco principal son exactamente <strong>educadoras de escuelas infantiles y maestras de 0 a 6 años sin conocimientos musicales previos</strong> (además de profesores de música que quieren pasar a primera infancia), combinando MLT de Gordon, Orff y Musica in culla.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <strong style={{ color: '#0f172a', display: 'block', marginBottom: '6px' }}>✅ 1. Dos escalones de producto (8h + 4h)</strong>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569', lineHeight: '1.55' }}>
              Ofrecen un <strong>curso troncal de 8h</strong> («La música en la etapa de infantil. Propuestas para el aula») y <strong>talleres monográficos de 4h (50 €)</strong> muy temáticos (rutinas, transiciones, cuentos musicados). Ideal para que tus exalumnas puedan repetir contigo en futuras ediciones cortas.
            </p>
          </div>
          <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <strong style={{ color: '#0f172a', display: 'block', marginBottom: '6px' }}>✅ 2. Lenguaje 100% de escuela infantil</strong>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569', lineHeight: '1.55' }}>
              No venden «teoría musical»; hablan de <em>periodos de adaptación/vinculación, transiciones, rutinas diarias y cuentos musicales</em>. Conecta al instante con el dolor real de las educadoras.
            </p>
          </div>
          <div style={{ backgroundColor: '#fdf2f8', padding: '16px', borderRadius: '12px', border: '1px solid #fbcfe8' }}>
            <strong style={{ color: '#9d174d', display: 'block', marginBottom: '6px' }}>🚀 3. Tu gran ventaja frente a ellas</strong>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569', lineHeight: '1.55' }}>
              Musicabalú cuenta con <strong>plataforma web propia</strong> con repertorio original de canciones, recitados, karaokes de piano, vídeos recordatorio y el puente real hacia las familias del centro. Eso te posiciona en una liga única.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 3: GUION DETALLADO DE LA FORMACIÓN DE 8 HORAS             */}
      {/* ================================================================= */}
      <section id="guion-8h" style={{ marginBottom: '44px' }}>
        <h2 style={{ fontSize: '1.55rem', fontWeight: '900', color: '#0f172a', margin: '0 0 8px 0' }}>
          3. Propuesta de Guion para la Formación Presencial de 8 Horas
        </h2>
        <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 18px 0' }}>
          Diseñada 100% sobre tus 42 diapositivas reales (<code>apuntes.pdf</code>), tu repertorio de plataforma y las 4 mejoras pedidas en las encuestas de febrero 2026 (valoración media 9,3/10): <strong>posibilidad de 2 mañanas de 4h+4h</strong> (o 1 sábado intensivo 4h+4h), <strong>envío previo de 4 audios</strong>, <strong>esquema impreso de mano</strong> y <strong>micro-práctica final guiada</strong>.
        </p>

        {/* Pre-calentamiento */}
        <div style={{
          backgroundColor: '#f0fdf4',
          border: '1.5px solid #86efac',
          borderRadius: '14px',
          padding: '14px 18px',
          marginBottom: '20px',
          fontSize: '0.9rem',
          color: '#166534',
        }}>
          <strong>🎧 Paso 0 (5 días antes del curso):</strong> Envías por email su acceso a la plataforma y 4 pistas recomendadas de calentamiento (<em>Hello Elan</em>, <em>A recoger</em>, <em>Soy un elefante</em> y el recitado <em>Marcha</em>) para que las hayan escuchado un par de veces antes de llegar y aprovechen al máximo la pedagogía ese día.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* BLOQUE 1 */}
          <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderLeft: '6px solid #F4436C', borderRadius: '16px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <strong style={{ fontSize: '1.15rem', color: '#0f172a' }}>BLOQUE 1 · Cómo aprende música el cerebro infantil (De la MLT a Musicabalú)</strong>
              <span style={{ backgroundColor: '#fdf2f8', color: '#be185d', fontWeight: '800', fontSize: '0.82rem', padding: '4px 12px', borderRadius: '999px' }}>⏱️ 2 horas · Mañana 1 (Parte 1)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
              <strong>Apoyo visual:</strong> Diapositivas 1–19 de <code>apuntes.pdf</code> · <strong>Repertorio en vivo:</strong> <em>Hello Elan</em>, <em>El sol</em>, <em>La ranita quiere cantar</em>.
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.92rem', color: '#334155', lineHeight: '1.65' }}>
              <li><strong>0:00–0:20 · Apertura 100% vivencial (sin hablar):</strong> Empiezas cantando <em>Hello Elan</em> y un juego breve de saludo y silencio con <em>La ranita quiere cantar</em>. Que sientan primero en su piel el clima no verbal y la energía antes de ver una sola diapositiva.</li>
              <li><strong>0:20–0:45 · Encuadre y alivio («Menos es más», Diap. 2–4):</strong> Qué ES y qué NO ES esta formación. Romper el síndrome del impostor: no necesitas ser músico profesional; mejor aplicar poco con seguridad y alegría que mucho con tensión.</li>
              <li><strong>0:45–1:30 · Edwin Gordon y la MLT (Diap. 5–15):</strong> Por qué no existe el «Método Gordon» (teoría vs. método). Potencial máximo al nacer, edad musical vs. cronológica, valor intrínseco de la música como comunicación y tabla comparativa <em>Lenguaje ↔ Música</em> (<em>Audiation</em>).</li>
              <li><strong>1:30–2:00 · La Propuesta Musicabalú (Diap. 16–19):</strong> El puente realista entre la MLT pura y la realidad del aula de 0–6 años. Separar tonal y rítmico, canciones sin letra o con letra funcional, variedad de modos y métricas.</li>
            </ul>
          </div>

          {/* BLOQUE 2 */}
          <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderLeft: '6px solid #00B2E3', borderRadius: '16px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <strong style={{ fontSize: '1.15rem', color: '#0f172a' }}>BLOQUE 2 · Pilares del aula, Voz Cantada y Movimiento (Laban)</strong>
              <span style={{ backgroundColor: '#f0f9ff', color: '#0369a1', fontWeight: '800', fontSize: '0.82rem', padding: '4px 12px', borderRadius: '999px' }}>⏱️ 2 horas · Mañana 1 (Parte 2)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
              <strong>Apoyo visual:</strong> Diapositivas 20–39 de <code>apuntes.pdf</code> · <strong>Repertorio en vivo:</strong> <em>Danza lidia</em>, <em>Tarde de lluvia</em>, <em>Soy un elefante</em>, <em>Soy muy grande, soy ligero</em>, <em>Robots mariposa</em>.
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.92rem', color: '#334155', lineHeight: '1.65' }}>
              <li><strong>2:00–2:35 · Los 6 principios que presiden todo (Diap. 20–30):</strong> La escucha, todos somos musicales, riqueza modal/rítmica (repaso sonoro en vivo de modos y métricas contrastadas), ¿cantar <em>para</em> o <em>con</em> los niños?, adaptación por franjas (0–3, 3–4, 5–6), soltar expectativas y <strong>nuestra energía</strong>.</li>
              <li><strong>2:35–3:10 · Laboratorio de Voz Cantada (Diap. 31–33):</strong> Descubrir la «voz de cantar» frente a la «voz de habla». Práctica grupal relajada con respiración, mirada, sílaba neutra y pausas de «silencio fértil».</li>
              <li><strong>3:10–4:00 · Laboratorio Corporal de Rudolf Laban (Diap. 34–39):</strong> Vivencia en movimiento (descalzas/ropa cómoda) de los 4 pilares con tus pistas reales: <em>Fluidez</em> (<em>Danza lidia</em>, <em>Tarde de lluvia</em>), <em>Peso</em> (<em>Soy un elefante</em> vs. <em>Soy muy grande, soy ligero</em>), <em>Espacio</em> (niveles alto/medio/bajo y formas abiertas/cerradas con <em>Robots mariposa</em>) y <em>Tempo</em>.</li>
            </ul>
            <div style={{ marginTop: '10px', fontSize: '0.84rem', color: '#0369a1', fontWeight: '700' }}>
              ☕ Si se imparte en 2 sábados de 4h: aquí termina la Sesión 1 (con el «deber ligero» de escuchar 2 canciones en casa).
            </div>
          </div>

          {/* BLOQUE 3 */}
          <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderLeft: '6px solid #84cc16', borderRadius: '16px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <strong style={{ fontSize: '1.15rem', color: '#0f172a' }}>BLOQUE 3 · Aprender canciones sin solfeo, Recitados y Materiales de Aula</strong>
              <span style={{ backgroundColor: '#f7fee7', color: '#3f6212', fontWeight: '800', fontSize: '0.82rem', padding: '4px 12px', borderRadius: '999px' }}>⏱️ 2 horas · Tarde / Mañana 2 (Parte 1)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
              <strong>Apoyo visual:</strong> Diapositivas 40–42 de <code>apuntes.pdf</code> + Karaokes de plataforma · <strong>Repertorio en vivo:</strong> <em>Me he escondido</em>, <em>Caballito</em>, <em>Bote irregular</em>, <em>Marcha</em>, <em>La tabla de surf</em>, <em>Limpio, muevo, bailo</em>, <em>Cubana</em>.
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.92rem', color: '#334155', lineHeight: '1.65' }}>
              <li><strong>4:00–4:45 · Cómo aprender cualquier canción en 6 pasos (Diap. 40–42):</strong> Práctica real paso a paso con 2 canciones de la plataforma (una mayor y otra en modo menos habitual, p. ej. <em>Semillita</em> o <em>Cuando la luz se va</em>): escucha en movimiento → Macropulso → Micropulso → Nota de Reposo → <strong>canto con el Karaoke de la web</strong> → canto a capella.</li>
              <li><strong>4:45–5:20 · El poder de los Recitados (trabajo rítmico puro):</strong> Cómo recitar sin cantar notas, usando el cuerpo y la articulación expresiva. Práctica con <em>Marcha</em> (doble), <em>La esponja</em> / <em>La tabla de surf</em> (triple) y <em>Bote irregular</em> (métrica irregular).</li>
              <li><strong>5:20–6:00 · Taller práctico con materiales sencillos:</strong> Pañuelos (<em>Me he escondido</em>, <em>Tarde de lluvia</em>), juego de regazo para 0–18m (<em>Caballito</em>), pelotas/saquitos y juego de contrastes con objetos cotidianos (<em>Huevos fritos</em> con <em>Cubana</em>).</li>
            </ul>
          </div>

          {/* BLOQUE 4 */}
          <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderLeft: '6px solid #f59e0b', borderRadius: '16px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <strong style={{ fontSize: '1.15rem', color: '#0f172a' }}>BLOQUE 4 · De la formación al lunes: Mapa de la Jornada Escolar y Micro-Prácticas</strong>
              <span style={{ backgroundColor: '#fffbeb', color: '#b45309', fontWeight: '800', fontSize: '0.82rem', padding: '4px 12px', borderRadius: '999px' }}>⏱️ 2 horas · Tarde / Mañana 2 (Parte 2)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
              <strong>Apoyo visual:</strong> Chuletario de Rutinas de Aula (A4 impreso) + acceso web en el móvil · <strong>Repertorio:</strong> <em>Cuenta atrás</em>, <em>A recoger</em>, <em>El trenecito</em>, <em>Semillita</em>, <em>Duerme, sueña</em>, <em>Duérmete</em>, <em>Ya nos decimos adiós</em>.
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.92rem', color: '#334155', lineHeight: '1.65' }}>
              <li><strong>6:00–6:40 · Recorrido vivo por los 6 momentos del día:</strong> Cómo sustituir órdenes y gritos por anclas sonoras en: 1) Asamblea → 2) Psicomotricidad/Juego → 3) Orden e Higiene (<em>Cuenta atrás</em>, <em>A recoger</em>, <em>El trenecito</em>, <em>Limpio, muevo, bailo</em>) → 4) Vuelta a la calma (<em>Semillita</em>) → 5) Siesta (<em>Duerme, sueña</em>, <em>Duérmete</em>) → 6) Despedida (<em>Ya nos decimos adiós</em>).</li>
              <li><strong>6:40–7:35 · Reto práctico en equipos (¡lo más pedido en la encuesta!):</strong> En grupos de 3–4, eligen un momento real de su aula (ej. «bajar revoluciones tras el patio en aula de 2 años» o «asamblea de bebés de 8 meses»), diseñan una micro-secuencia de 3–5 minutos con el repertorio Musicabalú, la ponen en práctica 3 minutos y reciben feedback cariñoso y concreto tuyo.</li>
              <li><strong>7:35–8:00 · Tour por la plataforma en sus móviles + Cierre:</strong> Todas entran en directo a <code>musicabalu.com/login</code> para verificar su acceso a apuntes, canciones, recitados, karaokes y vídeos recordatorio. Entrega del Chuletario A4 impreso, foto de grupo y cierre cantando <em>Ya nos decimos adiós</em>.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 4: GUIONES DE LOS 10 VÍDEOS RECORDATORIO                  */}
      {/* ================================================================= */}
      <section id="videos" style={{ marginBottom: '44px' }}>
        <h2 style={{ fontSize: '1.55rem', fontWeight: '900', color: '#0f172a', margin: '0 0 8px 0' }}>
          4. Plan de 10 Vídeos Recordatorio para la Plataforma de Formaciones
        </h2>
        <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 20px 0' }}>
          <strong>Número óptimo: 10 vídeos cortos de 2–3 minutos</strong> (3 de fundamentos prácticos + 7 de actividades arquetipo que cubren toda la jornada escolar). Son grabables en <strong>una sola tarde (2–3 horas)</strong> en el aula y resuelven el mayor miedo de las alumnas al salir del curso: <em>«¿Cómo era exactamente ese movimiento o ese juego?»</em>.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
          {VIDEO_SCRIPTS.map((v) => (
            <div
              key={v.num}
              style={{
                backgroundColor: 'white',
                border: '1.5px solid #e2e8f0',
                borderTop: `4px solid ${v.color}`,
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  backgroundColor: v.bg,
                  color: v.color,
                  border: `1px solid ${v.border}`,
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}>
                  VÍDEO {v.num} · {v.bloque.toUpperCase()}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>⏱️ {v.duracion}</span>
              </div>

              <h3 style={{ margin: 0, fontSize: '1.08rem', color: '#0f172a', fontWeight: '800', lineHeight: '1.35' }}>
                {v.titulo}
              </h3>

              <div style={{ fontSize: '0.83rem', color: '#475569', backgroundColor: '#f8fafc', padding: '8px 12px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <strong>🎵 Repertorio:</strong> {v.repertorio}<br />
                <strong>🎯 Objetivo:</strong> {v.objetivo}
              </div>

              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.85rem', color: '#334155', lineHeight: '1.55' }}>
                {v.guion.map((step, i) => (
                  <li key={i} style={{ marginBottom: '5px' }}>{step}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 5: CHECKLIST DE PREPARACIÓN Y ENTREGABLES                 */}
      {/* ================================================================= */}
      <section id="checklist" style={{ backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '24px 28px' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a', margin: '0 0 14px 0' }}>
          5. Checklist de Entregables para una Experiencia de 10
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', fontSize: '0.9rem', color: '#334155', lineHeight: '1.6' }}>
          <div>
            <strong style={{ color: '#0f172a', display: 'block', marginBottom: '6px' }}>📦 Antes de la formación</strong>
            <ul style={{ margin: 0, paddingLeft: '18px' }}>
              <li>Activar los emails de las asistentes 5 días antes + enviar 4 audios de calentamiento.</li>
              <li>Imprimir 1 <strong>Chuletario/Esquema A4</strong> por asistente (guion de bloques + tabla de rutinas) para que tomen notas en papel.</li>
              <li>Revisar materiales físicos de prueba: pañuelos, huevos sonoros, saquitos, pelotas y altavoz portátil.</li>
            </ul>
          </div>
          <div>
            <strong style={{ color: '#0f172a', display: 'block', marginBottom: '6px' }}>🎁 Después de la formación</strong>
            <ul style={{ margin: 0, paddingLeft: '18px' }}>
              <li>Activar la pestaña <strong>Vídeos Recordatorio</strong> en <code>/formaciones/plataforma</code> una vez grabados los 10 vídeos.</li>
              <li>Enviar encuesta breve de valoración + diploma de asistencia (8 horas).</li>
              <li>Si es centro (Pequeñas Sonrisas / EMPI): entregar Cartel A4 con QR y circular para familias con la oferta bonificada.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
