'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { DEFAULT_BORRADOR_DATA } from './defaultData';

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '10px',
  border: '1.5px solid #cbd5e1',
  fontSize: '0.9rem',
  color: '#0f172a',
  backgroundColor: '#ffffff',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const textareaStyle = {
  ...inputStyle,
  lineHeight: '1.55',
  resize: 'vertical',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: '800',
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: '0.4px',
  marginBottom: '5px',
};

function formatDateEs(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
}

export default function BorradorFormacionClient({ initialData, initialUpdatedAt }) {
  const [data, setData] = useState(initialData);
  const [savedSnapshot, setSavedSnapshot] = useState(initialData);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [editingSection, setEditingSection] = useState(null); // 'guion8h' | 'monograficoEducadores4h' | 'monograficoFamilias4h' | 'videos'
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const persistData = async (nextData, successMessage = 'Cambios guardados correctamente.') => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/formaciones-borrador', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: nextData }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo guardar');
      }
      setData(nextData);
      setSavedSnapshot(nextData);
      setUpdatedAt(json.updatedAt);
      setEditingSection(null);
      setFeedback({ type: 'ok', text: successMessage });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error al guardar los cambios.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setData(savedSnapshot);
    setEditingSection(null);
    setFeedback(null);
  };

  const handleResetAll = async () => {
    if (!window.confirm('¿Seguro que quieres restaurar todos los guiones a la versión original? Se perderán tus ediciones guardadas.')) {
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/formaciones-borrador', { method: 'DELETE' });
      if (!res.ok) throw new Error('No se pudo restaurar');
      setData(DEFAULT_BORRADOR_DATA);
      setSavedSnapshot(DEFAULT_BORRADOR_DATA);
      setUpdatedAt(null);
      setEditingSection(null);
      setFeedback({ type: 'ok', text: 'Borrador restaurado a la versión inicial.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Helpers para editar secciones tipo curso (guion8h, monograficoEducadores4h, monograficoFamilias4h)
  const updateCourseField = (sectionKey, field, value) => {
    setData((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        [field]: value,
      },
    }));
  };

  const updateCourseBloque = (sectionKey, idx, field, value) => {
    setData((prev) => {
      const bloques = [...prev[sectionKey].bloques];
      bloques[idx] = { ...bloques[idx], [field]: value };
      return {
        ...prev,
        [sectionKey]: { ...prev[sectionKey], bloques },
      };
    });
  };

  const addCourseBloque = (sectionKey) => {
    setData((prev) => {
      const bloques = [...prev[sectionKey].bloques];
      bloques.push({
        id: `${sectionKey}-${Date.now()}`,
        color: '#00B2E3',
        badgeBg: '#f0f9ff',
        badgeColor: '#0369a1',
        titulo: `BLOQUE ${bloques.length + 1} · Nuevo bloque`,
        horario: '⏱️ 1 hora',
        apoyo: 'Repertorio en vivo: ',
        puntos: ['Escribe aquí los puntos del bloque (una línea por viñeta).'],
        nota: '',
      });
      return {
        ...prev,
        [sectionKey]: { ...prev[sectionKey], bloques },
      };
    });
  };

  const removeCourseBloque = (sectionKey, idx) => {
    setData((prev) => {
      const bloques = prev[sectionKey].bloques.filter((_, i) => i !== idx);
      return {
        ...prev,
        [sectionKey]: { ...prev[sectionKey], bloques },
      };
    });
  };

  // Helpers para vídeos
  const updateVideoField = (idx, field, value) => {
    setData((prev) => {
      const videos = [...prev.videos];
      videos[idx] = { ...videos[idx], [field]: value };
      return { ...prev, videos };
    });
  };

  const addVideo = () => {
    setData((prev) => {
      const nextNum = prev.videos.length + 1;
      const videos = [
        ...prev.videos,
        {
          num: nextNum,
          bloque: 'Actividades por Momento del Día',
          color: '#db2777',
          bg: '#fdf2f8',
          border: '#fbcfe8',
          titulo: 'Nuevo vídeo recordatorio',
          duracion: '2:30 min',
          repertorio: '',
          objetivo: '',
          guion: [
            'Gancho (15s): ',
            'Demostración en vivo (1:45 min): ',
            'Clave de aula (30s): ',
          ],
        },
      ];
      return { ...prev, videos };
    });
  };

  const removeVideo = (idx) => {
    setData((prev) => {
      const videos = prev.videos
        .filter((_, i) => i !== idx)
        .map((v, i) => ({ ...v, num: i + 1 }));
      return { ...prev, videos };
    });
  };

  const renderSectionActionBar = (sectionKey, accentColor = '#0284c7') => {
    const isEditing = editingSection === sectionKey;
    if (!isEditing) {
      return (
        <button
          type="button"
          onClick={() => {
            setData(savedSnapshot);
            setEditingSection(sectionKey);
            setFeedback(null);
          }}
          style={{
            backgroundColor: '#f8fafc',
            color: accentColor,
            border: `1.5px solid ${accentColor}`,
            borderRadius: '10px',
            padding: '7px 14px',
            fontWeight: '800',
            fontSize: '0.84rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          ✏️ Editar esta sección
        </button>
      );
    }

    return (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          disabled={saving}
          onClick={() => persistData(data)}
          style={{
            backgroundColor: '#16a34a',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            padding: '8px 16px',
            fontWeight: '800',
            fontSize: '0.85rem',
            cursor: saving ? 'wait' : 'pointer',
          }}
        >
          {saving ? 'Guardando...' : '💾 Guardar cambios'}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleCancelEdit}
          style={{
            backgroundColor: '#f1f5f9',
            color: '#475569',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            padding: '8px 14px',
            fontWeight: '700',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Cancelar
        </button>
      </div>
    );
  };

  const renderCourseSection = ({ sectionKey, sectionId, sectionNumber, accentColor, isMonografico }) => {
    const course = data[sectionKey];
    const isEditing = editingSection === sectionKey;

    return (
      <section
        id={sectionId}
        style={{
          marginBottom: '44px',
          backgroundColor: isEditing ? '#f8fafc' : 'transparent',
          border: isEditing ? `2px solid ${accentColor}` : 'none',
          borderRadius: isEditing ? '20px' : '0',
          padding: isEditing ? '22px' : '0',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '10px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              {sectionNumber}. {course.titulo}
            </h2>
            {isMonografico && course.precioBadge && !isEditing && (
              <span
                style={{
                  display: 'inline-block',
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
                  border: '1px solid #fde68a',
                  fontSize: '0.82rem',
                  fontWeight: '800',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  marginBottom: '6px',
                }}
              >
                {course.precioBadge}
              </span>
            )}
          </div>
          {renderSectionActionBar(sectionKey, accentColor)}
        </div>

        {isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
            <div>
              <label style={labelStyle}>Título de la sección</label>
              <input
                type="text"
                value={course.titulo}
                onChange={(e) => updateCourseField(sectionKey, 'titulo', e.target.value)}
                style={inputStyle}
              />
            </div>

            {isMonografico && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Precio y formato</label>
                  <input
                    type="text"
                    value={course.precioBadge || ''}
                    onChange={(e) => updateCourseField(sectionKey, 'precioBadge', e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Subtítulo comercial</label>
                  <input
                    type="text"
                    value={course.subtitulo || ''}
                    onChange={(e) => updateCourseField(sectionKey, 'subtitulo', e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={labelStyle}>Introducción / Enfoque</label>
              <textarea
                rows={3}
                value={course.intro || ''}
                onChange={(e) => updateCourseField(sectionKey, 'intro', e.target.value)}
                style={textareaStyle}
              />
            </div>

            {!isMonografico && (
              <div>
                <label style={labelStyle}>Paso 0 (antes de la formación)</label>
                <textarea
                  rows={2}
                  value={course.pasoCero || ''}
                  onChange={(e) => updateCourseField(sectionKey, 'pasoCero', e.target.value)}
                  style={textareaStyle}
                />
              </div>
            )}

            {isMonografico && (
              <div>
                <label style={labelStyle}>Qué incluye la inscripción</label>
                <textarea
                  rows={2}
                  value={course.queIncluye || ''}
                  onChange={(e) => updateCourseField(sectionKey, 'queIncluye', e.target.value)}
                  style={textareaStyle}
                />
              </div>
            )}
          </div>
        ) : (
          <>
            {isMonografico && course.subtitulo && (
              <p style={{ fontWeight: '800', color: accentColor, fontSize: '1.02rem', margin: '0 0 8px 0' }}>
                {course.subtitulo}
              </p>
            )}
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 16px 0' }}>
              {course.intro}
            </p>
            {!isMonografico && course.pasoCero && (
              <div
                style={{
                  backgroundColor: '#f0fdf4',
                  border: '1.5px solid #86efac',
                  borderRadius: '14px',
                  padding: '14px 18px',
                  marginBottom: '20px',
                  fontSize: '0.9rem',
                  color: '#166534',
                }}
              >
                <strong>🎧 Paso 0 (antes del curso):</strong> {course.pasoCero}
              </div>
            )}
            {isMonografico && course.queIncluye && (
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  marginBottom: '18px',
                  fontSize: '0.88rem',
                  color: '#334155',
                }}
              >
                <strong>🎁 Qué incluye:</strong> {course.queIncluye}
              </div>
            )}
          </>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {course.bloques.map((bloque, idx) => (
            <div
              key={bloque.id || idx}
              style={{
                backgroundColor: 'white',
                border: '1.5px solid #e2e8f0',
                borderLeft: `6px solid ${bloque.color || accentColor}`,
                borderRadius: '16px',
                padding: '20px 22px',
              }}
            >
              {isEditing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                    <strong style={{ fontSize: '0.85rem', color: '#64748b' }}>Bloque #{idx + 1}</strong>
                    {course.bloques.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCourseBloque(sectionKey, idx)}
                        style={{
                          backgroundColor: '#fee2e2',
                          color: '#b91c1c',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '4px 10px',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        🗑️ Quitar bloque
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={labelStyle}>Título del bloque</label>
                      <input
                        type="text"
                        value={bloque.titulo}
                        onChange={(e) => updateCourseBloque(sectionKey, idx, 'titulo', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Horario / Duración</label>
                      <input
                        type="text"
                        value={bloque.horario}
                        onChange={(e) => updateCourseBloque(sectionKey, idx, 'horario', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Apoyo visual y Repertorio</label>
                    <input
                      type="text"
                      value={bloque.apoyo}
                      onChange={(e) => updateCourseBloque(sectionKey, idx, 'apoyo', e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Puntos del bloque (una línea por viñeta)</label>
                    <textarea
                      rows={Math.max(4, (bloque.puntos || []).length + 1)}
                      value={(bloque.puntos || []).join('\n')}
                      onChange={(e) =>
                        updateCourseBloque(
                          sectionKey,
                          idx,
                          'puntos',
                          e.target.value.split('\n')
                        )
                      }
                      style={textareaStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Nota adicional opcional</label>
                    <input
                      type="text"
                      value={bloque.nota || ''}
                      placeholder="Ej. Pausa café, puente comercial..."
                      onChange={(e) => updateCourseBloque(sectionKey, idx, 'nota', e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>{bloque.titulo}</strong>
                    <span
                      style={{
                        backgroundColor: bloque.badgeBg || '#f1f5f9',
                        color: bloque.badgeColor || '#334155',
                        fontWeight: '800',
                        fontSize: '0.8rem',
                        padding: '4px 12px',
                        borderRadius: '999px',
                      }}
                    >
                      {bloque.horario}
                    </span>
                  </div>
                  {bloque.apoyo && (
                    <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
                      {bloque.apoyo}
                    </p>
                  )}
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.92rem', color: '#334155', lineHeight: '1.65' }}>
                    {(bloque.puntos || [])
                      .filter((p) => p.trim() !== '')
                      .map((punto, pIdx) => (
                        <li key={pIdx} style={{ marginBottom: '4px' }}>
                          {punto}
                        </li>
                      ))}
                  </ul>
                  {bloque.nota && (
                    <div style={{ marginTop: '10px', fontSize: '0.85rem', color: bloque.badgeColor || '#0369a1', fontWeight: '700' }}>
                      {bloque.nota}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        {isEditing && (
          <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              onClick={() => addCourseBloque(sectionKey)}
              style={{
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                border: '1.5px solid #7dd3fc',
                borderRadius: '10px',
                padding: '8px 14px',
                fontWeight: '800',
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              + Añadir bloque
            </button>
            {renderSectionActionBar(sectionKey, accentColor)}
          </div>
        )}
      </section>
    );
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '30px 20px 80px', color: '#1e293b' }}>
      {/* Volver */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {updatedAt && (
            <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>
              💾 Último guardado: {formatDateEs(updatedAt)}
            </span>
          )}
          {updatedAt && (
            <button
              type="button"
              onClick={handleResetAll}
              disabled={saving}
              style={{
                backgroundColor: 'transparent',
                color: '#64748b',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '0.76rem',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Restaurar versión original
            </button>
          )}
        </div>
      </div>

      {/* Aviso de guardado */}
      {feedback && (
        <div
          style={{
            backgroundColor: feedback.type === 'ok' ? '#dcfce7' : '#fee2e2',
            color: feedback.type === 'ok' ? '#166534' : '#991b1b',
            border: `1.5px solid ${feedback.type === 'ok' ? '#86efac' : '#fca5a5'}`,
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '20px',
            fontWeight: '700',
            fontSize: '0.9rem',
          }}
        >
          {feedback.type === 'ok' ? '✅ ' : '⚠️ '}
          {feedback.text}
        </div>
      )}

      {/* Cabecera */}
      <header style={{ marginBottom: '32px', borderBottom: '2px solid #e2e8f0', paddingBottom: '24px' }}>
        <div
          style={{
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
            border: '1.5px solid #fde68a',
          }}
        >
          <span>📝</span>
          <span>BORRADOR EDITABLE · FEB 2027 · EMPI (CASO B), PEQUEÑAS SONRISAS (FUNDAE) Y MONOGRÁFICOS 4H</span>
        </div>
        <h1 style={{ fontSize: '2.15rem', fontWeight: '900', color: '#0f172a', margin: '0 0 10px 0', fontFamily: 'var(--font-heading)' }}>
          Diseño Integral: Formación 8h, Monográficos 4h (50 €), Licencias y Vídeos
        </h1>
        <p style={{ color: '#475569', fontSize: '1.02rem', lineHeight: '1.6', margin: 0, maxWidth: '920px' }}>
          Pulsa <strong>✏️ Editar esta sección</strong> en el Guion de 8h, en los Monográficos de 4h (educadores y mamás/papás) o en los Vídeos recordatorio para modificar el texto a tu gusto y guardar los cambios directamente en la base de datos.
        </p>

        {/* Índice rápido */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
          {[
            { href: '#licencias', label: '1. Formación vs. Licencia' },
            { href: '#creciendomisol', label: '2. Análisis CrecienDoMiSol' },
            { href: '#guion-8h', label: '3. Guion 8h (Editable)' },
            { href: '#monografico-educadores', label: '4. Monográfico 4h Educadores · 50 €' },
            { href: '#monografico-familias', label: '5. Monográfico 4h Mamás/Papás · 50 €' },
            { href: '#videos', label: '6. Vídeos Recordatorio (Editable)' },
            { href: '#checklist', label: '7. Checklist' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: '#f1f5f9',
                color: '#334155',
                fontSize: '0.82rem',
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
        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#0f172a', margin: '0 0 12px 0' }}>
          1. Cómo evitar la canibalización: Formación vs. Licencia de Centro
        </h2>

        <div
          style={{
            backgroundColor: '#fff7ed',
            border: '1.5px solid #fed7aa',
            borderRadius: '14px',
            padding: '16px 20px',
            marginBottom: '18px',
            fontSize: '0.94rem',
            lineHeight: '1.6',
            color: '#7c2d12',
          }}
        >
          <strong>⚠️ El problema que detectaste:</strong> Si cada educadora formada recibe acceso vitalicio a <em>Formaciones</em> con todo el repertorio, el centro no tendrá ningún incentivo real para renovar la <em>Licencia de Centro</em> al año siguiente.
        </div>

        <p style={{ color: '#334155', fontSize: '0.95rem', lineHeight: '1.65', marginBottom: '16px' }}>
          <strong>La solución limpia y natural:</strong> diferenciar entre el <strong>Kit Cerrado de la Formación</strong> (foto fija de lo trabajado ese día, uso personal de estudio) y la <strong>Licencia Viva de Centro («Entorno Musicabalú»)</strong> (servicio anual institucional del centro).
        </p>

        <div style={{ overflowX: 'auto', marginBottom: '18px' }}>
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
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Apuntes (Slides/PDF) + Vídeos recordatorio</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí (material del curso)</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>Solo para educadoras que hicieron la formación</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fcfcfd' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Audios y Karaokes</td>
                <td style={{ padding: '12px 16px' }}><strong>Kit cerrado del curso</strong> (~17 canciones, 20 recitados y karaokes fijos; <em>no crece</em>)</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Catálogo COMPLETO + todas las novedades del curso (60+ canciones, 30+ recitados)</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Guía de Aula viva por rutinas + Píldoras</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ No (solo esquema del curso)</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí, actualizada con nuevas canciones cada trimestre</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fcfcfd' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Altas de nuevas educadoras del centro</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ Acceso personal e intransferible</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Cubre rotación de plantilla, bajas y nuevas contrataciones todo el curso</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Sello «Centro con Entorno Musicabalú» + Cartel A4 + Ventaja Familias (29 €/año)</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ No</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí (reclamo comercial en puertas abiertas y matrículas)</td>
              </tr>
              <tr style={{ backgroundColor: '#fcfcfd' }}>
                <td style={{ padding: '12px 16px', fontWeight: '700' }}>Soporte / 1 sesión online anual de refresco (1h)</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>❌ No</td>
                <td style={{ padding: '12px 16px', color: '#166534', fontWeight: '700' }}>✅ Sí, al inicio de cada curso escolar (octubre)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 2: ANÁLISIS DE CRECIENDOMISOL                             */}
      {/* ================================================================= */}
      <section id="creciendomisol" style={{ marginBottom: '44px', backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '24px 26px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#0f172a', margin: '0 0 10px 0' }}>
          2. Qué aprender de CrecienDoMiSol (Referencia del sector)
        </h2>
        <p style={{ color: '#475569', fontSize: '0.94rem', lineHeight: '1.6', margin: '0 0 16px 0' }}>
          <strong>NO trabajan solo con músicos</strong>: su público principal son educadoras de infantil (0–6) sin conocimientos musicales previos. Ofrecen un curso troncal de 8h + monográficos temáticos de 4h (50 €) + formación FUNDAE. La ventaja única de <strong>Musicabalú</strong> es nuestra <strong>plataforma propia</strong> (canciones, recitados, karaokes al piano, vídeos recordatorio y puente con las familias).
        </p>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 3: GUION 8 HORAS (EDITABLE)                               */}
      {/* ================================================================= */}
      {renderCourseSection({
        sectionKey: 'guion8h',
        sectionId: 'guion-8h',
        sectionNumber: 3,
        accentColor: '#F4436C',
        isMonografico: false,
      })}

      {/* ================================================================= */}
      {/* SECCIÓN 4: MONOGRÁFICO 4H EDUCADORES · 50 € (EDITABLE)            */}
      {/* ================================================================= */}
      {renderCourseSection({
        sectionKey: 'monograficoEducadores4h',
        sectionId: 'monografico-educadores',
        sectionNumber: 4,
        accentColor: '#0284c7',
        isMonografico: true,
      })}

      {/* ================================================================= */}
      {/* SECCIÓN 5: MONOGRÁFICO 4H MAMÁS Y PAPÁS · 50 € (EDITABLE)         */}
      {/* ================================================================= */}
      {renderCourseSection({
        sectionKey: 'monograficoFamilias4h',
        sectionId: 'monografico-familias',
        sectionNumber: 5,
        accentColor: '#805ad5',
        isMonografico: true,
      })}

      {/* ================================================================= */}
      {/* SECCIÓN 6: GUIONES DE LOS VÍDEOS RECORDATORIO (EDITABLE)          */}
      {/* ================================================================= */}
      <section
        id="videos"
        style={{
          marginBottom: '44px',
          backgroundColor: editingSection === 'videos' ? '#f8fafc' : 'transparent',
          border: editingSection === 'videos' ? '2px solid #db2777' : 'none',
          borderRadius: editingSection === 'videos' ? '20px' : '0',
          padding: editingSection === 'videos' ? '22px' : '0',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '10px',
          }}
        >
          <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#0f172a', margin: 0 }}>
            6. Plan de {data.videos.length} Vídeos Recordatorio (Plataforma Formaciones)
          </h2>
          {renderSectionActionBar('videos', '#db2777')}
        </div>

        <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 20px 0' }}>
          Vídeos cortos de 2–3 minutos grabables en una sola tarde para que las asistentes no olviden cómo dinamizar cada actividad. Pulsa <strong>✏️ Editar esta sección</strong> para ajustar cualquier guion, añadir vídeos o quitar los que no necesites.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: editingSection === 'videos' ? '1fr' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
          {data.videos.map((v, idx) => (
            <div
              key={`${v.num}-${idx}`}
              style={{
                backgroundColor: 'white',
                border: '1.5px solid #e2e8f0',
                borderTop: `4px solid ${v.color || '#db2777'}`,
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              {editingSection === 'videos' ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                    <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>Vídeo #{idx + 1}</strong>
                    {data.videos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVideo(idx)}
                        style={{
                          backgroundColor: '#fee2e2',
                          color: '#b91c1c',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '4px 10px',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        🗑️ Quitar vídeo
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={labelStyle}>Título del vídeo</label>
                      <input
                        type="text"
                        value={v.titulo}
                        onChange={(e) => updateVideoField(idx, 'titulo', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Bloque</label>
                      <input
                        type="text"
                        value={v.bloque}
                        onChange={(e) => updateVideoField(idx, 'bloque', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Duración</label>
                      <input
                        type="text"
                        value={v.duracion}
                        onChange={(e) => updateVideoField(idx, 'duracion', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={labelStyle}>Repertorio</label>
                      <input
                        type="text"
                        value={v.repertorio}
                        onChange={(e) => updateVideoField(idx, 'repertorio', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Objetivo</label>
                      <input
                        type="text"
                        value={v.objetivo}
                        onChange={(e) => updateVideoField(idx, 'objetivo', e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Guion (una línea por paso)</label>
                    <textarea
                      rows={Math.max(4, (v.guion || []).length + 1)}
                      value={(v.guion || []).join('\n')}
                      onChange={(e) => updateVideoField(idx, 'guion', e.target.value.split('\n'))}
                      style={textareaStyle}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        backgroundColor: v.bg || '#fdf2f8',
                        color: v.color || '#db2777',
                        border: `1px solid ${v.border || '#fbcfe8'}`,
                        fontSize: '0.75rem',
                        fontWeight: '800',
                        padding: '3px 10px',
                        borderRadius: '999px',
                      }}
                    >
                      VÍDEO {v.num} · {(v.bloque || '').toUpperCase()}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>⏱️ {v.duracion}</span>
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.06rem', color: '#0f172a', fontWeight: '800', lineHeight: '1.35' }}>
                    {v.titulo}
                  </h3>

                  <div style={{ fontSize: '0.83rem', color: '#475569', backgroundColor: '#f8fafc', padding: '8px 12px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                    <strong>🎵 Repertorio:</strong> {v.repertorio}
                    <br />
                    <strong>🎯 Objetivo:</strong> {v.objetivo}
                  </div>

                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.85rem', color: '#334155', lineHeight: '1.55' }}>
                    {(v.guion || [])
                      .filter((g) => g.trim() !== '')
                      .map((step, i) => (
                        <li key={i} style={{ marginBottom: '5px' }}>
                          {step}
                        </li>
                      ))}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>

        {editingSection === 'videos' && (
          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              onClick={addVideo}
              style={{
                backgroundColor: '#fdf2f8',
                color: '#be185d',
                border: '1.5px solid #f9a8d4',
                borderRadius: '10px',
                padding: '8px 14px',
                fontWeight: '800',
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              + Añadir vídeo
            </button>
            {renderSectionActionBar('videos', '#db2777')}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 7: CHECKLIST DE PREPARACIÓN Y ENTREGABLES                 */}
      {/* ================================================================= */}
      <section id="checklist" style={{ backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '18px', padding: '24px 28px' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a', margin: '0 0 14px 0' }}>
          7. Checklist de Entregables para una Experiencia de 10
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
              <li>Activar la pestaña <strong>Vídeos Recordatorio</strong> en <code>/formaciones/plataforma</code> una vez grabados los vídeos.</li>
              <li>Enviar encuesta breve de valoración + diploma de asistencia.</li>
              <li>Si es centro (Pequeñas Sonrisas / EMPI): entregar Cartel A4 con QR y circular para familias con la oferta bonificada.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
