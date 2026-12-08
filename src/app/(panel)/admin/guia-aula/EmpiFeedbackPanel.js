'use client';

import Link from 'next/link';
import React, { useState, useMemo } from 'react';

export default function EmpiFeedbackPanel({ initialResponses, totalEducadoras }) {
  const [responses, setResponses] = useState(initialResponses || []);
  const [copied, setCopied] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const summary = useMemo(() => {
    const momentosCount = {};
    const formatosCount = {};
    const cancionesCount = {};

    responses.forEach((r) => {
      (r.momentos || []).forEach((m) => {
        momentosCount[m] = (momentosCount[m] || 0) + 1;
      });
      (r.formatosUtiles || []).forEach((f) => {
        formatosCount[f] = (formatosCount[f] || 0) + 1;
      });
      (r.cancionesFavoritas || []).forEach((c) => {
        cancionesCount[c] = (cancionesCount[c] || 0) + 1;
      });
    });

    const sortEntries = (obj) =>
      Object.entries(obj).sort((a, b) => b[1] - a[1]);

    return {
      momentos: sortEntries(momentosCount),
      formatos: sortEntries(formatosCount),
      canciones: sortEntries(cancionesCount),
    };
  }, [responses]);

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Borrar la respuesta de ${nombre || 'esta educadora'}?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/entorno/guia-feedback?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setResponses((prev) => prev.filter((r) => r.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopySummary = () => {
    const lines = [
      `APORTACIONES EDUCADORAS EMPI (${responses.length}/${totalEducadoras})`,
      '========================================',
      '',
      'MOMENTOS MÁS VOTADOS:',
      ...summary.momentos.map(([k, v]) => `- ${k}: ${v}`),
      '',
      'FORMATOS PREFERIDOS:',
      ...summary.formatos.map(([k, v]) => `- ${k}: ${v}`),
      '',
      'DETALLE INDIVIDUAL:',
      ...responses.flatMap((r) => [
        `\n• ${r.nombre || r.email} (${r.aula || 'Sin aula'})`,
        r.momentos?.length ? `  Momentos: ${r.momentos.join(', ')}` : null,
        r.otrosMomentos ? `  Otros momentos: ${r.otrosMomentos}` : null,
        r.momentoPrioritario ? `  Prioridad ahora: ${r.momentoPrioritario}` : null,
        r.cancionesFavoritas?.length ? `  Pistas marcadas: ${r.cancionesFavoritas.join(', ')}` : null,
        r.cancionesExperiencia ? `  Experiencia con pistas: ${r.cancionesExperiencia}` : null,
        r.queFalta ? `  Qué echa en falta: ${r.queFalta}` : null,
        r.formatosUtiles?.length ? `  Formatos: ${r.formatosUtiles.join(', ')}` : null,
        r.otrosFormatos ? `  Otros formatos: ${r.otrosFormatos}` : null,
        r.comentarios ? `  Comentarios: ${r.comentarios}` : null,
      ].filter(Boolean)),
    ];
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <section
      style={{
        backgroundColor: 'white',
        border: '2px solid #84cc16',
        borderRadius: '18px',
        padding: '1.75rem',
        marginBottom: '2rem',
        boxShadow: '0 6px 18px rgba(132, 204, 22, 0.12)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-block',
              backgroundColor: '#f7fee7',
              color: '#3f6212',
              border: '1px solid #bef264',
              fontSize: '0.76rem',
              fontWeight: 800,
              padding: '3px 11px',
              borderRadius: '999px',
              marginBottom: '6px',
            }}
          >
            📥 RECOGIDA COLABORATIVA EMPI · {responses.length} DE {totalEducadoras} CUENTAS
          </span>
          <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#0f172a', fontWeight: 800 }}>
            Aportaciones recibidas de las educadoras
          </h2>
          <p style={{ margin: '4px 0 0 0', color: '#475569', fontSize: '0.9rem' }}>
            Las educadoras de EMPI tienen en su acceso la pestaña <strong>«📝 Guía de Aula»</strong> para responder en 2 minutos. Sus respuestas aparecen aquí al instante.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link
            href="/comunidad/guia-aula"
            style={{
              backgroundColor: '#f0f9ff',
              color: '#0369a1',
              border: '1.5px solid #bae6fd',
              padding: '8px 14px',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '0.84rem',
              textDecoration: 'none',
            }}
          >
            👀 Ver formulario (vista educadora)
          </Link>
          {responses.length > 0 && (
            <button
              type="button"
              onClick={handleCopySummary}
              style={{
                backgroundColor: copied ? '#16a34a' : '#0f172a',
                color: 'white',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              {copied ? '✅ Resumen copiado' : '📋 Copiar resumen'}
            </button>
          )}
        </div>
      </div>

      {responses.length === 0 ? (
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1.5px dashed #cbd5e1',
            borderRadius: '12px',
            padding: '18px',
            color: '#64748b',
            fontSize: '0.9rem',
          }}
        >
          Todavía no se ha recibido ninguna respuesta. Cuando les avises (por ejemplo por WhatsApp o en la escuela) de que entren a su acceso y pulsen en <strong>«📝 Guía de Aula (2 min)»</strong>, aquí irán apareciendo todas las fichas y el resumen automático.
        </div>
      ) : (
        <>
          {/* Resumen agregado */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px' }}>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '8px' }}>
                🔥 Momentos del día más votados
              </strong>
              {summary.momentos.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Sin marcas todavía</span>
              ) : (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.84rem', color: '#334155', lineHeight: 1.6 }}>
                  {summary.momentos.map(([label, count]) => (
                    <li key={label}>
                      {label}: <strong>{count}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px' }}>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '8px' }}>
                📦 Formatos que prefieren
              </strong>
              {summary.formatos.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Sin marcas todavía</span>
              ) : (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.84rem', color: '#334155', lineHeight: 1.6 }}>
                  {summary.formatos.map(([label, count]) => (
                    <li key={label}>
                      {label}: <strong>{count}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px' }}>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '8px' }}>
                🎵 Pistas ya probadas / favoritas
              </strong>
              {summary.canciones.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Ninguna marcada aún</span>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {summary.canciones.map(([title, count]) => (
                    <span
                      key={title}
                      style={{
                        backgroundColor: '#fdf2f8',
                        color: '#be185d',
                        border: '1px solid #fbcfe8',
                        borderRadius: '999px',
                        padding: '2px 9px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      {title} ({count})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tarjetas individuales */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {responses.map((r) => (
              <div
                key={r.id}
                style={{
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  backgroundColor: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div>
                    <strong style={{ color: '#0f172a', fontSize: '1rem' }}>{r.nombre || r.email}</strong>
                    {r.aula && (
                      <span
                        style={{
                          marginLeft: '8px',
                          backgroundColor: '#e0f2fe',
                          color: '#0369a1',
                          fontSize: '0.76rem',
                          fontWeight: 800,
                          padding: '2px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        {r.aula}
                      </span>
                    )}
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                      {r.email} · {new Date(r.updatedAt).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={deletingId === r.id}
                    onClick={() => handleDelete(r.id, r.nombre)}
                    style={{
                      backgroundColor: 'transparent',
                      color: '#94a3b8',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '4px 9px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    🗑️ Borrar
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem', color: '#334155', lineHeight: 1.55 }}>
                  {r.momentos?.length > 0 && (
                    <div>
                      <strong>Momentos:</strong> {r.momentos.join(' · ')}
                      {r.otrosMomentos ? ` (${r.otrosMomentos})` : ''}
                    </div>
                  )}
                  {!r.momentos?.length && r.otrosMomentos && (
                    <div>
                      <strong>Otros momentos:</strong> {r.otrosMomentos}
                    </div>
                  )}
                  {r.momentoPrioritario && (
                    <div>
                      <strong>⚡ Prioridad ahora mismo:</strong> {r.momentoPrioritario}
                    </div>
                  )}
                  {r.cancionesFavoritas?.length > 0 && (
                    <div>
                      <strong>🎵 Pistas marcadas:</strong> {r.cancionesFavoritas.join(', ')}
                    </div>
                  )}
                  {r.cancionesExperiencia && (
                    <div>
                      <strong>💬 Experiencia con las pistas:</strong> {r.cancionesExperiencia}
                    </div>
                  )}
                  {r.queFalta && (
                    <div style={{ backgroundColor: '#fffbeb', padding: '8px 12px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                      <strong>✨ Qué echa en falta:</strong> {r.queFalta}
                    </div>
                  )}
                  {r.formatosUtiles?.length > 0 && (
                    <div>
                      <strong>📦 Formato preferido:</strong> {r.formatosUtiles.join(' · ')}
                      {r.otrosFormatos ? ` (${r.otrosFormatos})` : ''}
                    </div>
                  )}
                  {!r.formatosUtiles?.length && r.otrosFormatos && (
                    <div>
                      <strong>📦 Otro formato:</strong> {r.otrosFormatos}
                    </div>
                  )}
                  {r.comentarios && (
                    <div>
                      <strong>📝 Comentarios:</strong> {r.comentarios}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
