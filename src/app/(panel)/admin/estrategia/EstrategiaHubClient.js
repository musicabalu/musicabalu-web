'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import EstrategiaClient from './EstrategiaClient';
import { DEFAULT_ESTRATEGIA_STATE } from './defaultEstrategiaState';

function fmtEur(val) {
  return Number(val || 0).toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
}

function fmtEurExact(val) {
  return Number(val || 0).toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function pct(current, target) {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function ProgressBar({ percent, color }) {
  return (
    <div style={{ width: '100%', height: '10px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
      <div
        style={{
          width: `${Math.max(0, Math.min(100, percent))}%`,
          height: '100%',
          backgroundColor: color,
          borderRadius: '999px',
          transition: 'width 0.35s ease',
        }}
      />
    </div>
  );
}

export default function EstrategiaHubClient({
  initialState,
  initialUpdatedAt,
  liveMetrics,
  masterStyles,
  masterBody,
  initialTab = 'dashboard',
}) {
  const [activeTab, setActiveTab] = useState(
    ['dashboard', 'roadmap', 'master'].includes(initialTab) ? initialTab : 'dashboard'
  );
  const [state, setState] = useState(initialState);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Estados de edición
  const [editingMetrics, setEditingMetrics] = useState(false);
  const [metricsDraft, setMetricsDraft] = useState(initialState.metrics);
  const [newFocusText, setNewFocusText] = useState('');
  const [addingParking, setAddingParking] = useState(false);
  const [newParking, setNewParking] = useState({ titulo: '', cuando: '', detalle: '' });
  const [newMilestoneBySection, setNewMilestoneBySection] = useState({});
  const [editingItem, setEditingItem] = useState(null); // { scope: 'focus'|'roadmap', sectionId?, id, text }

  const persist = async (nextState, message = 'Guardado') => {
    setState(nextState);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/estrategia-viva', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: nextState }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Error guardando');
      setUpdatedAt(json.updatedAt);
      setToast({ type: 'ok', text: message });
      setTimeout(() => setToast(null), 2200);
    } catch (err) {
      setToast({ type: 'err', text: err.message || 'No se pudo guardar' });
    } finally {
      setSaving(false);
    }
  };

  // Cálculos combinados (Tiempo Real BD + Ajustes Manuales)
  const m = state.metrics;
  const totalTalleres = Number(liveMetrics.workshopStripeRevenue || 0) + Number(m.talleresExternos || 0);
  const totalTienda = Number(liveMetrics.storeStripeRevenue || 0) + Number(m.tiendaExternos || 0);
  const totalClases = Number(m.clasesAcumuladoReal || 0);
  const totalFormaciones = Number(m.formacionesAcumulado || 0);

  const totalIngresado = totalClases + totalTalleres + totalFormaciones + totalTienda;
  const totalObjetivo =
    Number(m.clasesObjetivo || 0) +
    Number(m.talleresObjetivo || 0) +
    Number(m.formacionesObjetivo || 0) +
    Number(m.tiendaObjetivo || 0);

  // Progreso global del roadmap
  const allRoadmapItems = (state.roadmap || []).flatMap((sec) => sec.items || []);
  const doneRoadmapItems = allRoadmapItems.filter((i) => i.done).length;
  const roadmapPct = pct(doneRoadmapItems, allRoadmapItems.length);

  // Handlers de Métricas Manuales
  const handleSaveMetrics = async () => {
    const cleaned = {
      ...metricsDraft,
      clasesObjetivo: Number(metricsDraft.clasesObjetivo) || 0,
      clasesAcumuladoReal: Number(metricsDraft.clasesAcumuladoReal) || 0,
      talleresObjetivo: Number(metricsDraft.talleresObjetivo) || 0,
      talleresExternos: Number(metricsDraft.talleresExternos) || 0,
      formacionesObjetivo: Number(metricsDraft.formacionesObjetivo) || 0,
      formacionesAcumulado: Number(metricsDraft.formacionesAcumulado) || 0,
      tiendaObjetivo: Number(metricsDraft.tiendaObjetivo) || 0,
      tiendaExternos: Number(metricsDraft.tiendaExternos) || 0,
      igFollowers: Number(metricsDraft.igFollowers) || 0,
      igObjetivo: Number(metricsDraft.igObjetivo) || 0,
      alquilerAnualReal: Number(metricsDraft.alquilerAnualReal) || 0,
    };
    setEditingMetrics(false);
    await persist({ ...state, metrics: cleaned }, 'Cifras actualizadas');
  };

  // Handlers Foco de Ahora
  const toggleFocus = (id) => {
    const focoAhora = state.focoAhora.map((f) => (f.id === id ? { ...f, done: !f.done } : f));
    persist({ ...state, focoAhora }, 'Prioridad actualizada');
  };

  const addFocus = (e) => {
    e.preventDefault();
    if (!newFocusText.trim()) return;
    const focoAhora = [...state.focoAhora, { id: `f-${Date.now()}`, text: newFocusText.trim(), done: false }];
    setNewFocusText('');
    persist({ ...state, focoAhora }, 'Prioridad añadida');
  };

  const deleteFocus = (id) => {
    const focoAhora = state.focoAhora.filter((f) => f.id !== id);
    persist({ ...state, focoAhora }, 'Prioridad eliminada');
  };

  // Handlers Parking
  const handleAddParking = (e) => {
    e.preventDefault();
    if (!newParking.titulo.trim()) return;
    const parkingProyectos = [
      ...state.parkingProyectos,
      { id: `p-${Date.now()}`, ...newParking },
    ];
    setNewParking({ titulo: '', cuando: '', detalle: '' });
    setAddingParking(false);
    persist({ ...state, parkingProyectos }, 'Proyecto añadido al parking');
  };

  const deleteParking = (id) => {
    const parkingProyectos = state.parkingProyectos.filter((p) => p.id !== id);
    persist({ ...state, parkingProyectos }, 'Proyecto eliminado del parking');
  };

  // Handlers Roadmap
  const toggleRoadmapItem = (secId, itemId) => {
    const roadmap = state.roadmap.map((sec) => {
      if (sec.id !== secId) return sec;
      return {
        ...sec,
        items: sec.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)),
      };
    });
    persist({ ...state, roadmap }, 'Hito actualizado');
  };

  const addRoadmapItem = (secId) => {
    const text = (newMilestoneBySection[secId] || '').trim();
    if (!text) return;
    const roadmap = state.roadmap.map((sec) => {
      if (sec.id !== secId) return sec;
      return {
        ...sec,
        items: [...sec.items, { id: `${secId}-${Date.now()}`, text, done: false }],
      };
    });
    setNewMilestoneBySection((prev) => ({ ...prev, [secId]: '' }));
    persist({ ...state, roadmap }, 'Hito añadido');
  };

  const deleteRoadmapItem = (secId, itemId) => {
    const roadmap = state.roadmap.map((sec) => {
      if (sec.id !== secId) return sec;
      return {
        ...sec,
        items: sec.items.filter((it) => it.id !== itemId),
      };
    });
    persist({ ...state, roadmap }, 'Hito eliminado');
  };

  const saveInlineEdit = () => {
    if (!editingItem || !editingItem.text.trim()) {
      setEditingItem(null);
      return;
    }
    if (editingItem.scope === 'focus') {
      const focoAhora = state.focoAhora.map((f) =>
        f.id === editingItem.id ? { ...f, text: editingItem.text.trim() } : f
      );
      setEditingItem(null);
      persist({ ...state, focoAhora }, 'Texto guardado');
    } else if (editingItem.scope === 'roadmap') {
      const roadmap = state.roadmap.map((sec) => {
        if (sec.id !== editingItem.sectionId) return sec;
        return {
          ...sec,
          items: sec.items.map((it) =>
            it.id === editingItem.id ? { ...it, text: editingItem.text.trim() } : it
          ),
        };
      });
      setEditingItem(null);
      persist({ ...state, roadmap }, 'Hito guardado');
    }
  };

  const handleReset = async () => {
    if (!window.confirm('¿Restaurar la Brújula Viva y Hoja de Ruta a los valores iniciales?')) return;
    setSaving(true);
    try {
      await fetch('/api/admin/estrategia-viva', { method: 'DELETE' });
      setState(DEFAULT_ESTRATEGIA_STATE);
      setMetricsDraft(DEFAULT_ESTRATEGIA_STATE.metrics);
      setUpdatedAt(null);
      setToast({ type: 'ok', text: 'Restaurado a versión inicial' });
      setTimeout(() => setToast(null), 2200);
    } finally {
      setSaving(false);
    }
  };

  const inputSt = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e1',
    fontSize: '0.9rem',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', paddingBottom: '60px', color: '#1e293b' }}>
      {/* Barra superior */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
        <Link
          href="/admin"
          style={{ display: 'inline-flex', alignItems: 'center', color: '#64748b', textDecoration: 'none', fontWeight: '600', fontSize: '0.92rem' }}
        >
          ← Volver al Panel de Control
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {saving && <span style={{ fontSize: '0.82rem', color: '#0284c7', fontWeight: '700' }}>Guardando...</span>}
          {toast && (
            <span
              style={{
                backgroundColor: toast.type === 'ok' ? '#dcfce7' : '#fee2e2',
                color: toast.type === 'ok' ? '#166534' : '#991b1b',
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: '800',
              }}
            >
              {toast.type === 'ok' ? '✅ ' : '⚠️ '}
              {toast.text}
            </span>
          )}
          {updatedAt && !saving && (
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Actualizado:{' '}
              {new Date(updatedAt).toLocaleString('es-ES', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
      </div>

      {/* Cabecera + 3 Pestañas */}
      <header style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0', fontFamily: 'var(--font-heading)' }}>
          🧭 Estrategia y Hoja de Ruta Viva
        </h1>
        <p style={{ color: '#475569', margin: '0 0 18px 0', fontSize: '0.98rem' }}>
          Tu cuadro de mando conectado en tiempo real con la web, tu cronograma editable y el documento maestro de <strong>Musicabalú</strong>.
        </p>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: '2px solid #e2e8f0', paddingBottom: '0' }}>
          {[
            { id: 'dashboard', label: '🧭 Cómo vamos hoy (Tiempo real)' },
            { id: 'roadmap', label: `🗓️ Hoja de Ruta Viva (${doneRoadmapItems}/${allRoadmapItems.length})` },
            { id: 'master', label: '📖 Documento Maestro' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '11px 18px',
                  borderRadius: '12px 12px 0 0',
                  border: active ? '2px solid #0f172a' : '1.5px solid #cbd5e1',
                  borderBottom: active ? '2px solid #0f172a' : 'none',
                  marginBottom: '-2px',
                  backgroundColor: active ? '#0f172a' : '#f8fafc',
                  color: active ? 'white' : '#334155',
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  cursor: active ? 'default' : 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* ================================================================= */}
      {/* PESTAÑA 1: CÓMO VAMOS HOY (TIEMPO REAL + EDITABLE)                */}
      {/* ================================================================= */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Banner de Progreso Global Año 1 */}
          <section
            style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: 'white',
              borderRadius: '20px',
              padding: '24px 28px',
              boxShadow: '0 10px 24px rgba(15, 23, 42, 0.14)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#7dd3fc', fontWeight: '800' }}>
                  Año 1 · Curso Sep 2026 – Oct 2027
                </span>
                <h2 style={{ margin: '4px 0 4px 0', fontSize: '1.85rem', fontWeight: '900', color: 'white' }}>
                  {fmtEur(totalIngresado)}{' '}
                  <span style={{ fontSize: '1rem', fontWeight: '600', color: '#94a3b8' }}>
                    / {fmtEur(totalObjetivo)} objetivo Año 1 ({pct(totalIngresado, totalObjetivo)}%)
                  </span>
                </h2>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1' }}>
                  Alquiler real previsto: <strong>{fmtEur(m.alquilerAnualReal)}/año</strong> (sep + oct–jun; jul y ago sin clases ni alquiler) · Cuotas autónomo cubiertas por SEPE.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMetricsDraft(state.metrics);
                  setEditingMetrics((prev) => !prev);
                }}
                style={{
                  backgroundColor: editingMetrics ? '#334155' : '#FED65E',
                  color: editingMetrics ? 'white' : '#451a03',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 16px',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                {editingMetrics ? 'Cerrar editor' : '✏️ Actualizar cifras manuales'}
              </button>
            </div>
            <ProgressBar percent={pct(totalIngresado, totalObjetivo)} color="#FED65E" />
          </section>

          {/* Panel rápido de edición de cifras externas */}
          {editingMetrics && (
            <section style={{ backgroundColor: '#fffbeb', border: '2px solid #f59e0b', borderRadius: '16px', padding: '20px 22px' }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', color: '#92400e', fontWeight: '800' }}>
                ✏️ Actualizar cifras manuales (ingresos fuera de Stripe y seguidores)
              </h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: '#78350f' }}>
                Lo de <strong>Stripe</strong> (Tienda: {fmtEurExact(liveMetrics.storeStripeRevenue)} y Talleres web: {fmtEurExact(liveMetrics.workshopStripeRevenue)}) se lee automáticamente en tiempo real. Aquí solo ajustas lo cobrado fuera de la web (clases, talleres externos como Cehegín, formaciones FUNDAE, cajas en mano e Instagram).
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', marginBottom: '4px' }}>Clases Presenciales acumuladas (€)</label>
                  <input type="number" style={inputSt} value={metricsDraft.clasesAcumuladoReal} onChange={(e) => setMetricsDraft({ ...metricsDraft, clasesAcumuladoReal: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', marginBottom: '4px' }}>Talleres externos a la web (€, ej. Cehegín)</label>
                  <input type="number" style={inputSt} value={metricsDraft.talleresExternos} onChange={(e) => setMetricsDraft({ ...metricsDraft, talleresExternos: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', marginBottom: '4px' }}>Formaciones cobradas (€)</label>
                  <input type="number" style={inputSt} value={metricsDraft.formacionesAcumulado} onChange={(e) => setMetricsDraft({ ...metricsDraft, formacionesAcumulado: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', marginBottom: '4px' }}>Cajas vendidas en mano / Bizum (€)</label>
                  <input type="number" style={inputSt} value={metricsDraft.tiendaExternos} onChange={(e) => setMetricsDraft({ ...metricsDraft, tiendaExternos: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', marginBottom: '4px' }}>Seguidores Instagram actuales</label>
                  <input type="number" style={inputSt} value={metricsDraft.igFollowers} onChange={(e) => setMetricsDraft({ ...metricsDraft, igFollowers: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', marginBottom: '4px' }}>Objetivo Seguidores IG Año 1</label>
                  <input type="number" style={inputSt} value={metricsDraft.igObjetivo} onChange={(e) => setMetricsDraft({ ...metricsDraft, igObjetivo: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleSaveMetrics}
                  style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '10px', padding: '9px 18px', fontWeight: '800', cursor: 'pointer' }}
                >
                  💾 Guardar cifras
                </button>
                <button
                  type="button"
                  onClick={() => setEditingMetrics(false)}
                  style={{ backgroundColor: 'white', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '9px 14px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancelar
                </button>
              </div>
            </section>
          )}

          {/* 4 LÍNEAS DE NEGOCIO (EN VIVO + OBJETIVO) */}
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {/* 1. Clases Presenciales */}
            <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderTop: '4px solid #16a34a', borderRadius: '16px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>🏫 Clases Presenciales</strong>
                <span style={{ fontSize: '0.76rem', fontWeight: '800', backgroundColor: '#dcfce7', color: '#166534', padding: '2px 9px', borderRadius: '999px' }}>
                  {liveMetrics.activeEnrolls}/{liveMetrics.totalCapacity} plazas ({liveMetrics.occupancyRate}%)
                </span>
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: '900', color: '#0f172a', marginBottom: '6px' }}>
                {fmtEur(totalClases)} <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>/ {fmtEur(m.clasesObjetivo)}</span>
              </div>
              <ProgressBar percent={pct(totalClases, m.clasesObjetivo)} color="#16a34a" />
              <p style={{ margin: '10px 0 0 0', fontSize: '0.8rem', color: '#64748b', lineHeight: '1.45' }}>
                <strong>{liveMetrics.activeEnrolls} alumnos activos</strong> en vivo · {liveMetrics.waitlistCount} en lista de espera.
              </p>
            </div>

            {/* 2. Talleres Familiares */}
            <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderTop: '4px solid #00B2E3', borderRadius: '16px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>🧸 Talleres Familiares</strong>
                <span style={{ fontSize: '0.76rem', fontWeight: '800', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '2px 9px', borderRadius: '999px' }}>
                  {pct(totalTalleres, m.talleresObjetivo)}% meta
                </span>
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: '900', color: '#0f172a', marginBottom: '6px' }}>
                {fmtEur(totalTalleres)} <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>/ {fmtEur(m.talleresObjetivo)}</span>
              </div>
              <ProgressBar percent={pct(totalTalleres, m.talleresObjetivo)} color="#00B2E3" />
              <p style={{ margin: '10px 0 0 0', fontSize: '0.8rem', color: '#64748b', lineHeight: '1.45' }}>
                Web: <strong>{fmtEur(liveMetrics.workshopStripeRevenue)}</strong> ({liveMetrics.workshopOrdersCount} plazas) + Externos: <strong>{fmtEur(m.talleresExternos)}</strong>.
              </p>
            </div>

            {/* 3. Formaciones B2B/B2C */}
            <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderTop: '4px solid #805ad5', borderRadius: '16px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>🎓 Formaciones</strong>
                <span style={{ fontSize: '0.76rem', fontWeight: '800', backgroundColor: '#faf5ff', color: '#6b21a8', padding: '2px 9px', borderRadius: '999px' }}>
                  {pct(totalFormaciones, m.formacionesObjetivo)}% meta
                </span>
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: '900', color: '#0f172a', marginBottom: '6px' }}>
                {fmtEur(totalFormaciones)} <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>/ {fmtEur(m.formacionesObjetivo)}</span>
              </div>
              <ProgressBar percent={pct(totalFormaciones, m.formacionesObjetivo)} color="#805ad5" />
              <p style={{ margin: '10px 0 0 0', fontSize: '0.8rem', color: '#64748b', lineHeight: '1.45' }}>
                {m.formacionesNota}
              </p>
            </div>

            {/* 4. Comunidad + Tienda */}
            <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderTop: '4px solid #F4436C', borderRadius: '16px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>⭐ Comunidad + Tienda</strong>
                <span style={{ fontSize: '0.76rem', fontWeight: '800', backgroundColor: '#fdf2f8', color: '#be185d', padding: '2px 9px', borderRadius: '999px' }}>
                  {pct(totalTienda, m.tiendaObjetivo)}% meta
                </span>
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: '900', color: '#0f172a', marginBottom: '6px' }}>
                {fmtEurExact(totalTienda)} <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>/ {fmtEur(m.tiendaObjetivo)}</span>
              </div>
              <ProgressBar percent={pct(totalTienda, m.tiendaObjetivo)} color="#F4436C" />
              <p style={{ margin: '10px 0 0 0', fontSize: '0.8rem', color: '#64748b', lineHeight: '1.45' }}>
                <strong>{liveMetrics.paidSubsCount}</strong> suscriptores pago · <strong>{liveMetrics.boxesCount}</strong> caja(s) web · <strong>{liveMetrics.activeTrialsCount}</strong> pruebas talleres.
              </p>
            </div>
          </section>

          {/* PULSO DE AUDIENCIA, CATÁLOGO Y EMPI EN TIEMPO REAL */}
          <section style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '16px', padding: '20px 24px' }}>
            <h3 style={{ margin: '0 0 14px 0', fontSize: '1.08rem', fontWeight: '800', color: '#0f172a' }}>
              📡 Pulso del Ecosistema (Tiempo Real)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '12px' }}>
              <div style={{ backgroundColor: '#fdf2f8', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#be185d' }}>INSTAGRAM</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '900', color: '#0f172a' }}>{m.igFollowers.toLocaleString('es-ES')}</div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: '6px' }}>Meta Año 1: {m.igObjetivo.toLocaleString('es-ES')} ({pct(m.igFollowers, m.igObjetivo)}%)</div>
                <ProgressBar percent={pct(m.igFollowers, m.igObjetivo)} color="#F4436C" />
              </div>
              <div style={{ backgroundColor: '#f0f9ff', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#0369a1' }}>CATÁLOGO COMUNIDAD</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a' }}>
                  {liveMetrics.songsCount} + {liveMetrics.recitadosCount} + {liveMetrics.pillsCount}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569' }}>Canciones · Recitados · Píldoras</div>
              </div>
              <div style={{ backgroundColor: '#f7fee7', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#3f6212' }}>ENTORNO EMPI</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a' }}>{liveMetrics.empiActive} / {liveMetrics.empiTotal}</div>
                <div style={{ fontSize: '0.78rem', color: '#475569' }}>Educadoras activas · <strong>{liveMetrics.empiFeedbackCount}</strong> fichas guía</div>
              </div>
              <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#475569' }}>USUARIOS WEB</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a' }}>{liveMetrics.totalUsers}</div>
                <div style={{ fontSize: '0.78rem', color: '#475569' }}>Cuentas registradas en plataforma</div>
              </div>
            </div>
          </section>

          {/* FOCO DE AHORA + PARKING DE PROYECTOS (2 COLUMNAS) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            {/* Foco de ahora */}
            <section style={{ backgroundColor: 'white', border: '2px solid #00B2E3', borderRadius: '16px', padding: '22px' }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.12rem', fontWeight: '800', color: '#0f172a' }}>
                🎯 Foco de Ahora (Prioridades Activas)
              </h3>
              <p style={{ margin: '0 0 14px 0', fontSize: '0.84rem', color: '#64748b' }}>
                Marca lo que vayas cumpliendo o añade nuevas prioridades. Se guarda al instante.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginBottom: '14px' }}>
                {state.focoAhora.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: f.done ? '#f0fdf4' : '#f8fafc',
                      border: `1px solid ${f.done ? '#bbf7d0' : '#e2e8f0'}`,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={f.done}
                      onChange={() => toggleFocus(f.id)}
                      style={{ marginTop: '3px', width: '17px', height: '17px', cursor: 'pointer', accentColor: '#16a34a' }}
                    />
                    {editingItem?.scope === 'focus' && editingItem.id === f.id ? (
                      <div style={{ flex: 1, display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          value={editingItem.text}
                          onChange={(e) => setEditingItem({ ...editingItem, text: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && saveInlineEdit()}
                          style={{ ...inputSt, padding: '5px 8px', fontSize: '0.86rem' }}
                          autoFocus
                        />
                        <button type="button" onClick={saveInlineEdit} style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', padding: '4px 10px', fontWeight: '700', cursor: 'pointer' }}>OK</button>
                      </div>
                    ) : (
                      <span
                        style={{
                          flex: 1,
                          fontSize: '0.9rem',
                          color: f.done ? '#64748b' : '#0f172a',
                          textDecoration: f.done ? 'line-through' : 'none',
                          lineHeight: '1.45',
                        }}
                      >
                        {f.text}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingItem({ scope: 'focus', id: f.id, text: f.text })}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', opacity: 0.65 }}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFocus(f.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', opacity: 0.55 }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={addFocus} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  value={newFocusText}
                  onChange={(e) => setNewFocusText(e.target.value)}
                  placeholder="+ Añadir prioridad para esta semana..."
                  style={{ ...inputSt, flex: 1 }}
                />
                <button
                  type="submit"
                  style={{ backgroundColor: '#00B2E3', color: 'white', border: 'none', borderRadius: '10px', padding: '8px 14px', fontWeight: '800', cursor: 'pointer' }}
                >
                  Añadir
                </button>
              </form>
            </section>

            {/* Parking de Proyectos */}
            <section style={{ backgroundColor: 'white', border: '1.5px solid #cbd5e1', borderRadius: '16px', padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: '800', color: '#0f172a' }}>
                  🧊 Parking de Proyectos (Semana Santa / Verano)
                </h3>
                <button
                  type="button"
                  onClick={() => setAddingParking((prev) => !prev)}
                  style={{ backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer' }}
                >
                  {addingParking ? 'Cerrar' : '+ Añadir'}
                </button>
              </div>
              <p style={{ margin: '0 0 14px 0', fontSize: '0.84rem', color: '#64748b' }}>
                Productos cerrados muy valiosos, aparcados para sprints intensivos de grabación sin robarte foco hoy.
              </p>

              {addingParking && (
                <form onSubmit={handleAddParking} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input type="text" placeholder="Nombre del proyecto" value={newParking.titulo} onChange={(e) => setNewParking({ ...newParking, titulo: e.target.value })} style={inputSt} required />
                  <input type="text" placeholder="Cuándo (ej. Verano 2027)" value={newParking.cuando} onChange={(e) => setNewParking({ ...newParking, cuando: e.target.value })} style={inputSt} />
                  <input type="text" placeholder="Descripción breve" value={newParking.detalle} onChange={(e) => setNewParking({ ...newParking, detalle: e.target.value })} style={inputSt} />
                  <button type="submit" style={{ backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', padding: '7px 12px', fontWeight: '700', cursor: 'pointer', alignSelf: 'flex-start' }}>
                    Guardar en Parking
                  </button>
                </form>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {state.parkingProyectos.map((p) => (
                  <div key={p.id} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{p.titulo}</strong>
                      <button type="button" onClick={() => deleteParking(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.78rem', opacity: 0.5 }} title="Eliminar">🗑️</button>
                    </div>
                    {p.cuando && (
                      <span style={{ display: 'inline-block', marginTop: '4px', marginBottom: '4px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '0.74rem', fontWeight: '800', padding: '2px 8px', borderRadius: '999px' }}>
                        ⏱️ {p.cuando}
                      </span>
                    )}
                    {p.detalle && <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#475569', lineHeight: '1.45' }}>{p.detalle}</p>}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PESTAÑA 2: HOJA DE RUTA VIVA (CRONOGRAMA EDITABLE)                */}
      {/* ================================================================= */}
      {activeTab === 'roadmap' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ backgroundColor: 'white', border: '1.5px solid #e2e8f0', borderRadius: '16px', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>
                  Progreso Global de la Hoja de Ruta: {doneRoadmapItems} de {allRoadmapItems.length} hitos ({roadmapPct}%)
                </strong>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                  Marca casillas, edita cualquier texto o añade nuevos hitos en cada trimestre. Todo se guarda automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                style={{ backgroundColor: 'transparent', color: '#64748b', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '5px 10px', fontSize: '0.76rem', fontWeight: '700', cursor: 'pointer' }}
              >
                Restaurar borrador inicial
              </button>
            </div>
            <ProgressBar percent={roadmapPct} color="#16a34a" />
          </div>

          {(state.roadmap || []).map((sec) => {
            const secDone = (sec.items || []).filter((i) => i.done).length;
            const secTotal = (sec.items || []).length;
            const secPct = pct(secDone, secTotal);

            return (
              <section
                key={sec.id}
                style={{
                  backgroundColor: 'white',
                  border: '1.5px solid #e2e8f0',
                  borderLeft: `6px solid ${sec.color || '#00B2E3'}`,
                  borderRadius: '16px',
                  padding: '20px 22px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0f172a' }}>{sec.titulo}</h3>
                    {sec.badge && (
                      <span style={{ backgroundColor: '#f1f5f9', color: '#334155', fontSize: '0.72rem', fontWeight: '800', padding: '3px 9px', borderRadius: '999px' }}>
                        {sec.badge}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.84rem', fontWeight: '800', color: sec.color || '#0f172a' }}>
                    {secDone}/{secTotal} ({secPct}%)
                  </span>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <ProgressBar percent={secPct} color={sec.color || '#00B2E3'} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                  {(sec.items || []).map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '9px 12px',
                        borderRadius: '10px',
                        backgroundColor: item.done ? '#f0fdf4' : '#f8fafc',
                        border: `1px solid ${item.done ? '#bbf7d0' : '#e2e8f0'}`,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleRoadmapItem(sec.id, item.id)}
                        style={{ marginTop: '3px', width: '17px', height: '17px', cursor: 'pointer', accentColor: sec.color || '#16a34a' }}
                      />
                      {editingItem?.scope === 'roadmap' && editingItem.id === item.id ? (
                        <div style={{ flex: 1, display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            value={editingItem.text}
                            onChange={(e) => setEditingItem({ ...editingItem, text: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && saveInlineEdit()}
                            style={{ ...inputSt, padding: '5px 8px', fontSize: '0.86rem' }}
                            autoFocus
                          />
                          <button type="button" onClick={saveInlineEdit} style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', padding: '4px 10px', fontWeight: '700', cursor: 'pointer' }}>OK</button>
                        </div>
                      ) : (
                        <span
                          style={{
                            flex: 1,
                            fontSize: '0.9rem',
                            color: item.done ? '#64748b' : '#1e293b',
                            textDecoration: item.done ? 'line-through' : 'none',
                            lineHeight: '1.45',
                          }}
                        >
                          {item.text}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingItem({ scope: 'roadmap', sectionId: sec.id, id: item.id, text: item.text })}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', opacity: 0.65 }}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRoadmapItem(sec.id, item.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', opacity: 0.5 }}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={newMilestoneBySection[sec.id] || ''}
                    onChange={(e) =>
                      setNewMilestoneBySection((prev) => ({ ...prev, [sec.id]: e.target.value }))
                    }
                    onKeyDown={(e) => e.key === 'Enter' && addRoadmapItem(sec.id)}
                    placeholder="+ Añadir hito a este bloque..."
                    style={{ ...inputSt, flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => addRoadmapItem(sec.id)}
                    style={{ backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '8px 14px', fontWeight: '800', fontSize: '0.84rem', cursor: 'pointer' }}
                  >
                    + Añadir
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ================================================================= */}
      {/* PESTAÑA 3: DOCUMENTO MAESTRO (PLAN ESTRATÉGICO COMPLETO)          */}
      {/* ================================================================= */}
      {activeTab === 'master' && (
        <div>
          <EstrategiaClient styles={masterStyles} body={masterBody} />
        </div>
      )}
    </div>
  );
}
