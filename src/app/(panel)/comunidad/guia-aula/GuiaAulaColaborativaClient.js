'use client';

import React, { useState } from 'react';

const AULAS = [
  'Bebés (0–1 año)',
  '1–2 años',
  '2–3 años',
  '3–6 años',
  'Apoyo / Dirección',
];

const MOMENTOS = [
  '☀️ Llegada y acogida',
  '⭕ Asamblea de la mañana',
  '🧣 Psicomotricidad y juego activo',
  '🧺 Recogida de juguetes',
  '🧼 Higiene y lavado de manos',
  '🍽️ Antes o después de comer',
  '🌿 Vuelta a la calma / relajación',
  '🌙 Siesta / descanso',
  '👋 Despedida con las familias',
  '➕ Otros',
];

const SUGERENCIAS_PRIORIDAD = [
  'Para recoger sin tener que levantar la voz',
  'Para bajar revoluciones después del patio',
  'Para crear rutina en la asamblea',
  'Para relajar antes de la siesta',
];

const FORMATOS = [
  '📄 Chuletario de 1 página (A4) para pegar en el aula',
  '📱 Organizada por momentos del día aquí en la web',
  '🎬 Vídeos muy cortos (1–2 min) viendo cómo se hace cada juego',
  '➕ Otros',
];

function toggleItem(list, item) {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export default function GuiaAulaColaborativaClient({
  defaultName,
  initialResponse,
  initialUpdatedAt,
  canciones,
  recitados,
}) {
  const [nombre, setNombre] = useState(initialResponse?.nombre || defaultName || '');
  const [aula, setAula] = useState(initialResponse?.aula || '');
  const [momentos, setMomentos] = useState(initialResponse?.momentos || []);
  const [otrosMomentos, setOtrosMomentos] = useState(initialResponse?.otrosMomentos || '');
  const [momentoPrioritario, setMomentoPrioritario] = useState(initialResponse?.momentoPrioritario || '');
  const [cancionesFavoritas, setCancionesFavoritas] = useState(initialResponse?.cancionesFavoritas || []);
  const [cancionesExperiencia, setCancionesExperiencia] = useState(initialResponse?.cancionesExperiencia || '');
  const [queFalta, setQueFalta] = useState(initialResponse?.queFalta || '');
  const [formatosUtiles, setFormatosUtiles] = useState(initialResponse?.formatosUtiles || []);
  const [otrosFormatos, setOtrosFormatos] = useState(initialResponse?.otrosFormatos || '');
  const [comentarios, setComentarios] = useState(initialResponse?.comentarios || '');
  const [showCatalogo, setShowCatalogo] = useState((initialResponse?.cancionesFavoritas || []).length > 0);

  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(initialUpdatedAt || null);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/entorno/guia-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          aula,
          momentos,
          otrosMomentos,
          momentoPrioritario,
          cancionesFavoritas,
          cancionesExperiencia,
          queFalta,
          formatosUtiles,
          otrosFormatos,
          comentarios,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo enviar tu aportación.');
      }
      setSavedAt(json.updatedAt);
      setStatusMsg({
        type: 'ok',
        text: '¡Muchísimas gracias! Tu aportación se ha guardado correctamente. Puedes volver y actualizarla siempre que quieras.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', paddingBottom: '70px' }}>
      {/* Cabecera amable */}
      <div
        style={{
          background: 'linear-gradient(135deg, #fff5f7 0%, #f0f9ff 100%)',
          border: '1.5px solid #e0f2fe',
          borderRadius: '20px',
          padding: '24px 26px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#fef3c7',
            color: '#92400e',
            fontWeight: '800',
            fontSize: '0.78rem',
            padding: '4px 12px',
            borderRadius: '999px',
            marginBottom: '10px',
          }}
        >
          <span>⏱️</span>
          <span>Solo te llevará 2 minutos</span>
        </div>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '1.5rem', color: '#0f172a', fontWeight: '800' }}>
          Construyamos juntas vuestra Guía de Aula Musicabalú 🎶
        </h2>
        <p style={{ margin: 0, color: '#475569', fontSize: '0.95rem', lineHeight: '1.6' }}>
          Para que la guía de rutinas sea realmente útil en vuestro día a día en la escuela, queremos partir de vuestra experiencia real. Marca las opciones que mejor encajen con tu aula y cuéntame qué os ayudaría más. ¡No hace falta rellenar todo!
        </p>
      </div>

      {/* Aviso de guardado previo o reciente */}
      {statusMsg && (
        <div
          style={{
            backgroundColor: statusMsg.type === 'ok' ? '#dcfce7' : '#fee2e2',
            color: statusMsg.type === 'ok' ? '#166534' : '#991b1b',
            border: `1.5px solid ${statusMsg.type === 'ok' ? '#86efac' : '#fca5a5'}`,
            borderRadius: '14px',
            padding: '14px 18px',
            marginBottom: '20px',
            fontWeight: '700',
            fontSize: '0.92rem',
          }}
        >
          {statusMsg.type === 'ok' ? '✅ ' : '⚠️ '}
          {statusMsg.text}
        </div>
      )}

      {savedAt && !statusMsg && (
        <div
          style={{
            backgroundColor: '#f0fdf4',
            color: '#166534',
            border: '1.5px solid #bbf7d0',
            borderRadius: '14px',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '0.88rem',
          }}
        >
          ✅ <strong>Ya hemos recibido tu aportación</strong> (última actualización:{' '}
          {new Date(savedAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}). Si se te ocurre algo más, puedes modificar tus respuestas aquí mismo y volver a guardar.
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Bloque Datos básicos */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 14px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            👩‍🏫 Sobre ti y tu aula
          </h3>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
              Tu nombre
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. María"
              style={{
                width: '100%',
                maxWidth: '380px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1.5px solid #cbd5e1',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
              ¿Con qué franja de edad trabajas principalmente?
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {AULAS.map((opcion) => {
                const active = aula === opcion;
                return (
                  <button
                    key={opcion}
                    type="button"
                    onClick={() => setAula(opcion)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '999px',
                      border: active ? '2px solid #00B2E3' : '1.5px solid #cbd5e1',
                      backgroundColor: active ? '#e0f2fe' : '#f8fafc',
                      color: active ? '#0369a1' : '#334155',
                      fontWeight: active ? '800' : '600',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                    }}
                  >
                    {active ? '✓ ' : ''}
                    {opcion}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pregunta 1: Momentos del día */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            1. ¿En qué momentos del día usáis (o os gustaría usar) música en el aula?
          </h3>
          <p style={{ margin: '0 0 14px 0', fontSize: '0.86rem', color: '#64748b' }}>
            Marca todos los que quieras tocando encima:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '9px' }}>
            {MOMENTOS.map((m) => {
              const active = momentos.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMomentos(toggleItem(momentos, m))}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '12px',
                    border: active ? '2px solid #F4436C' : '1.5px solid #e2e8f0',
                    backgroundColor: active ? '#fdf2f8' : '#f8fafc',
                    color: active ? '#be123c' : '#334155',
                    fontWeight: active ? '800' : '600',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  {active ? '✓ ' : ''}
                  {m}
                </button>
              );
            })}
          </div>
          {momentos.includes('➕ Otros') && (
            <div style={{ marginTop: '12px' }}>
              <input
                type="text"
                value={otrosMomentos}
                onChange={(e) => setOtrosMomentos(e.target.value)}
                placeholder="¿Qué otros momentos del día? (ej. cambio de pañal, patio, talleres, cumpleaños...)"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #f9a8d4',
                  fontSize: '0.92rem',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}
        </section>

        {/* Pregunta 2: Momento más prioritario */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            2. ¿En qué momento del día os vendría MEJOR una ayuda musical ahora mismo?
          </h3>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.86rem', color: '#64748b' }}>
            Puedes pulsar una sugerencia rápida o escribir tu caso concreto:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '12px' }}>
            {SUGERENCIAS_PRIORIDAD.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() =>
                  setMomentoPrioritario((prev) => (prev ? `${prev}. ${sug}` : sug))
                }
                style={{
                  padding: '5px 11px',
                  borderRadius: '999px',
                  border: '1px solid #bae6fd',
                  backgroundColor: '#f0f9ff',
                  color: '#0369a1',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                + {sug}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={momentoPrioritario}
            onChange={(e) => setMomentoPrioritario(e.target.value)}
            placeholder="Ej. Al volver del patio nos cuesta mucho bajar el ritmo antes de comer..."
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.94rem',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
        </section>

        {/* Pregunta 3: Canciones y recitados probados / favoritos */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            3. ¿Qué canciones o recitados de Musicabalú habéis probado ya o creéis que tienen una aplicación práctica más sencilla o útil?
          </h3>
          <p style={{ margin: '0 0 12px 0', fontSize: '0.86rem', color: '#64748b' }}>
            Opcional: despliega la lista para marcar con un toque las pistas que ya usáis o veis más prácticas ({cancionesFavoritas.length} marcadas).
          </p>

          <button
            type="button"
            onClick={() => setShowCatalogo((prev) => !prev)}
            style={{
              backgroundColor: '#f8fafc',
              border: '1.5px solid #cbd5e1',
              color: '#0f172a',
              padding: '8px 14px',
              borderRadius: '10px',
              fontWeight: '700',
              fontSize: '0.86rem',
              cursor: 'pointer',
              marginBottom: '12px',
            }}
          >
            {showCatalogo ? '▲ Ocultar lista de canciones y recitados' : '▼ Elegir del catálogo de Musicabalú'}
          </button>

          {showCatalogo && (
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', marginBottom: '14px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#be185d', marginBottom: '8px' }}>
                🎵 CANCIONES
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                {canciones.map((title) => {
                  const active = cancionesFavoritas.includes(title);
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setCancionesFavoritas(toggleItem(cancionesFavoritas, title))}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '999px',
                        border: active ? '1.5px solid #F4436C' : '1px solid #cbd5e1',
                        backgroundColor: active ? '#fdf2f8' : 'white',
                        color: active ? '#be123c' : '#334155',
                        fontWeight: active ? '800' : '600',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      {active ? '✓ ' : ''}
                      {title}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0369a1', marginBottom: '8px' }}>
                🗣️ RECITADOS
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {recitados.map((title) => {
                  const active = cancionesFavoritas.includes(title);
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setCancionesFavoritas(toggleItem(cancionesFavoritas, title))}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '999px',
                        border: active ? '1.5px solid #00B2E3' : '1px solid #cbd5e1',
                        backgroundColor: active ? '#e0f2fe' : 'white',
                        color: active ? '#0369a1' : '#334155',
                        fontWeight: active ? '800' : '600',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      {active ? '✓ ' : ''}
                      {title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <textarea
            rows={2}
            value={cancionesExperiencia}
            onChange={(e) => setCancionesExperiencia(e.target.value)}
            placeholder="Cuéntanos brevemente: ¿cómo la usáis, cuál ha funcionado genial o con cuál tenéis dudas de cómo dinamizarla?"
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.94rem',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
        </section>

        {/* Pregunta 4: Qué echáis en falta */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            4. ¿Qué tipo de canciones, recitados o cualquier otro contenido musical/explicativo echáis en falta en la plataforma?
          </h3>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.86rem', color: '#64748b' }}>
            Si hay algún momento del día, temática o explicación práctica que os vendría bien tener, dínoslo aquí:
          </p>
          <textarea
            rows={3}
            value={queFalta}
            onChange={(e) => setQueFalta(e.target.value)}
            placeholder="Ej. Una canción cortita para lavarse las manos, alguna nana más para la siesta, ideas prácticas para el cambio de pañal o vídeos explicando cómo hacer algún juego..."
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.94rem',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
        </section>

        {/* Pregunta 5: Formato preferido */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            5. ¿Qué formato de Guía os resultaría más cómodo en el aula?
          </h3>
          <p style={{ margin: '0 0 12px 0', fontSize: '0.86rem', color: '#64748b' }}>
            Puedes marcar varios:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {FORMATOS.map((f) => {
              const active = formatosUtiles.includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormatosUtiles(toggleItem(formatosUtiles, f))}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: active ? '2px solid #84cc16' : '1.5px solid #e2e8f0',
                    backgroundColor: active ? '#f7fee7' : '#f8fafc',
                    color: active ? '#3f6212' : '#334155',
                    fontWeight: active ? '800' : '600',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  {active ? '✓ ' : ''}
                  {f}
                </button>
              );
            })}
          </div>
          {formatosUtiles.includes('➕ Otros') && (
            <div style={{ marginTop: '12px' }}>
              <input
                type="text"
                value={otrosFormatos}
                onChange={(e) => setOtrosFormatos(e.target.value)}
                placeholder="Cuéntanos qué otro formato os resultaría más práctico en clase..."
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #bef264',
                  fontSize: '0.92rem',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}
        </section>

        {/* Pregunta 6: Comentario libre */}
        <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem', color: '#0f172a', fontWeight: '800' }}>
            6. ¿Alguna otra idea, duda o comentario para Javi? (Opcional)
          </h3>
          <textarea
            rows={2}
            value={comentarios}
            onChange={(e) => setComentarios(e.target.value)}
            placeholder="Cualquier cosa que quieras comentarnos..."
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.94rem',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
        </section>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '6px' }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: 'var(--color-pink, #F4436C)',
              color: 'white',
              border: 'none',
              borderRadius: '999px',
              padding: '14px 34px',
              fontWeight: '800',
              fontSize: '1.02rem',
              cursor: saving ? 'wait' : 'pointer',
              boxShadow: '0 6px 18px rgba(244, 67, 108, 0.28)',
            }}
          >
            {saving
              ? 'Guardando...'
              : savedAt
                ? '💾 Actualizar mi aportación'
                : '💌 Enviar mi aportación a Javi'}
          </button>
        </div>
      </form>
    </div>
  );
}
