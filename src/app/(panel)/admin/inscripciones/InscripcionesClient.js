'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './inscripciones.module.css';

export default function InscripcionesClient({ initialGroups, initialCancelled = [], initialSearch = '' }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('activos'); // 'activos' | 'bajas'
  const [cancelledList, setCancelledList] = useState(initialCancelled);
  // Aplanar todos los alumnos en una sola lista
  const allEnrollments = initialGroups.flatMap(g => 
    g.enrollments.map(e => ({
      ...e,
      groupName: g.name,
      groupSchedule: g.schedule
    }))
  );

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortConfig, setSortConfig] = useState({ key: 'childName', direction: 'asc' });
  const [selectedNote, setSelectedNote] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleReactivate = async (item) => {
    if (!window.confirm(`¿Reactivar a ${item.childName} en su grupo (${item.groupName})?`)) return;
    try {
      const res = await fetch(`/api/admin/enrollments/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' }),
      });
      if (res.ok) {
        setCancelledList((prev) => prev.filter((c) => c.id !== item.id));
        router.refresh();
      } else {
        alert('No se pudo reactivar');
      }
    } catch {
      alert('Error de conexión');
    }
  };

  const handlePermanentDelete = async (item) => {
    if (!window.confirm(`¿Borrar definitivamente el registro de ${item.childName}? Esta acción no se puede deshacer.`)) return;
    try {
      const res = await fetch(`/api/admin/enrollments/${item.id}?permanent=true`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCancelledList((prev) => prev.filter((c) => c.id !== item.id));
        router.refresh();
      } else {
        alert('No se pudo eliminar');
      }
    } catch {
      alert('Error de conexión');
    }
  };
  
  const handleSavePayment = async () => {
    if (!editingPayment) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/enrollments/${editingPayment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod: editingPayment.paymentMethod,
          paymentFrequency: editingPayment.paymentFrequency
        })
      });
      if (res.ok) {
        setEditingPayment(null);
        router.refresh();
      } else {
        alert('Error al guardar');
      }
    } catch (error) {
      console.error(error);
      alert('Error de conexión');
    } finally {
      setIsSaving(false);
    }
  };

  // Filtrar
  const filteredEnrollments = allEnrollments.filter(e => 
    e.childName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.email && e.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Ordenar
  const sortedEnrollments = [...filteredEnrollments].sort((a, b) => {
    let aVal = a[sortConfig.key];
    let bVal = b[sortConfig.key];
    
    // Tratamiento especial para booleanos o strings nulos
    if (aVal === null || aVal === undefined) aVal = '';
    if (bVal === null || bVal === undefined) bVal = '';
    
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();

    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'asc' ? '🔽' : '🔼';
  };

  return (
    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
      {/* Pestañas Activos / Historial de Bajas */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', borderBottom: '1px solid #edf2f7', paddingBottom: '14px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('activos')}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '800',
            fontSize: '0.92rem',
            backgroundColor: activeTab === 'activos' ? 'var(--color-pink, #F4436C)' : '#f1f5f9',
            color: activeTab === 'activos' ? 'white' : '#475569',
          }}
        >
          🔍 Alumnos Activos ({allEnrollments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bajas')}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '800',
            fontSize: '0.92rem',
            backgroundColor: activeTab === 'bajas' ? '#0f172a' : '#f1f5f9',
            color: activeTab === 'bajas' ? 'white' : '#475569',
          }}
        >
          📁 Historial de Bajas ({cancelledList.length})
        </button>
      </div>

      {activeTab === 'bajas' ? (
        <div style={{ overflowX: 'auto' }}>
          {cancelledList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
              <p style={{ fontSize: '1.05rem', marginBottom: '6px' }}>Todavía no hay bajas archivadas.</p>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                A partir de ahora, cada vez que des de baja a un alumno desde su grupo, quedará guardado automáticamente aquí (en lugar de borrarse) con su fecha y datos de contacto.
              </p>
            </div>
          ) : (
            <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #edf2f7', backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '0.9rem', color: '#4a5568' }}>Alumno</th>
                  <th style={{ padding: '0.9rem', color: '#4a5568' }}>Madre / Padre</th>
                  <th style={{ padding: '0.9rem', color: '#4a5568' }}>Último Grupo</th>
                  <th style={{ padding: '0.9rem', color: '#4a5568' }}>Fecha de Baja</th>
                  <th style={{ padding: '0.9rem', color: '#4a5568', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cancelledList.map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                    <td style={{ padding: '0.9rem', fontWeight: '700', color: '#334155' }}>
                      {c.childName}
                    </td>
                    <td style={{ padding: '0.9rem', fontSize: '0.88rem', color: '#475569' }}>
                      <div>{c.parentName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{c.email} · {c.phone}</div>
                    </td>
                    <td style={{ padding: '0.9rem', fontSize: '0.86rem', color: '#475569' }}>
                      <div>{c.groupName?.split(' (')[0]}</div>
                      <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{c.groupSchedule}</div>
                    </td>
                    <td style={{ padding: '0.9rem', fontSize: '0.86rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                      {new Date(c.updatedAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '0.9rem', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleReactivate(c)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#dcfce7',
                          color: '#166534',
                          border: '1px solid #86efac',
                          borderRadius: '8px',
                          fontWeight: '700',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          marginRight: '8px',
                        }}
                      >
                        ♻️ Reactivar
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePermanentDelete(c)}
                        style={{
                          padding: '6px 10px',
                          backgroundColor: '#fee2e2',
                          color: '#991b1b',
                          border: 'none',
                          borderRadius: '8px',
                          fontWeight: '700',
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                        }}
                        title="Eliminar definitivamente"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
      <>
      <div style={{ marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Buscar por nombre, apellidos o email..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '12px 20px', width: '100%', maxWidth: '500px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '1rem' }}
        />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: '800px', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #edf2f7', backgroundColor: '#f7fafc' }}>
              <th onClick={() => handleSort('childName')} style={{ padding: '1rem', cursor: 'pointer', color: '#4a5568' }}>
                Alumno {getSortIcon('childName')}
              </th>
              <th onClick={() => handleSort('parentName')} style={{ padding: '1rem', cursor: 'pointer', color: '#4a5568' }}>
                Madre/Padre {getSortIcon('parentName')}
              </th>
              <th onClick={() => handleSort('groupName')} style={{ padding: '1rem', cursor: 'pointer', color: '#4a5568' }}>
                Grupo {getSortIcon('groupName')}
              </th>
              <th style={{ padding: '1rem', color: '#4a5568', textAlign: 'center' }}>
                Nota
              </th>
              <th onClick={() => handleSort('isEmpi')} style={{ padding: '1rem', cursor: 'pointer', color: '#4a5568', textAlign: 'center' }}>
                EMPI {getSortIcon('isEmpi')}
              </th>
              <th onClick={() => handleSort('hasSiblings')} style={{ padding: '1rem', cursor: 'pointer', color: '#4a5568', textAlign: 'center' }}>
                Hermano(s) {getSortIcon('hasSiblings')}
              </th>
              <th onClick={() => handleSort('paymentMethod')} style={{ padding: '1rem', cursor: 'pointer', color: '#4a5568', textAlign: 'center' }}>
                Pago {getSortIcon('paymentMethod')}
              </th>
              <th style={{ padding: '1rem', color: '#4a5568', textAlign: 'center' }}>Contacto</th>
            </tr>
          </thead>
          <tbody>
            {sortedEnrollments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#718096' }}>No hay inscripciones que coincidan con la búsqueda.</td>
              </tr>
            ) : (
              sortedEnrollments.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid #edf2f7', transition: 'background-color 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fbfbfc'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 'bold', color: '#2d3748' }}>{e.childName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#718096' }}>Nac: {e.childBirthDate ? e.childBirthDate.split('-')[0] : '?'}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '500', color: '#4a5568' }}>{e.parentName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#718096' }}>{e.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 'bold', color: 'var(--color-pink)' }}>{e.groupName?.split(' (')[0]}</div>
                    <div style={{ fontSize: '0.8rem', color: '#718096' }}>{e.groupSchedule?.split(' -')[0]}</div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {e.notes ? (
                      <button 
                        onClick={() => setSelectedNote({ child: e.childName, note: e.notes })}
                        style={{ background: '#fef3c7', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        title="Ver nota"
                      >
                        📝
                      </button>
                    ) : (
                      <span style={{ color: '#cbd5e0' }}>-</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {e.isEmpi ? (
                      <span style={{ padding: '4px 8px', borderRadius: '12px', backgroundColor: '#e0e7ff', color: '#4338ca', fontSize: '0.8rem', fontWeight: 'bold' }}>SÍ</span>
                    ) : (
                      <span style={{ padding: '4px 8px', borderRadius: '12px', backgroundColor: '#f3f4f6', color: '#6b7280', fontSize: '0.8rem' }}>No</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {e.hasSiblings ? (
                      <span style={{ padding: '4px 8px', borderRadius: '12px', backgroundColor: '#fbcfe8', color: '#9d174d', fontSize: '0.8rem', fontWeight: 'bold' }}>SÍ</span>
                    ) : (
                      <span style={{ padding: '4px 8px', borderRadius: '12px', backgroundColor: '#f3f4f6', color: '#6b7280', fontSize: '0.8rem' }}>No</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '12px', 
                        backgroundColor: e.paymentMethod === 'stripe' ? '#dcfce7' : '#fef3c7', 
                        color: e.paymentMethod === 'stripe' ? '#166534' : '#b45309', 
                        fontSize: '0.8rem', 
                        fontWeight: 'bold' 
                      }}>
                        {e.paymentMethod === 'stripe' ? '💳 STRIPE' : '💵 EFECTIVO'}
                        {(e.paymentFrequency === 'monthly' || e.paymentFrequency === 'mensual') && ' · M'}
                        {(e.paymentFrequency === 'quarterly' || e.paymentFrequency === 'trimestral') && ' · T'}
                      </span>
                      <button 
                        onClick={() => setEditingPayment({ ...e })}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
                        title="Editar pago"
                      >
                        ✏️
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                        <a 
                          href={`https://wa.me/34${e.phone.replace(/\s+/g, '')}?text=Hola%20${e.parentName},%20te%20escribo%20desde%20Musicabalú...`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ padding: '6px 12px', backgroundColor: '#25D366', color: 'white', borderRadius: '8px', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 'bold', display: 'inline-block' }}
                        >
                          WhatsApp
                        </a>
                        <span style={{ fontSize: '0.75rem', color: '#718096' }}>{e.phone}</span>
                      </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </>
      )}

      {/* Modal para Editar Pago */}
      {editingPayment && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setEditingPayment(null)}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '400px', width: '90%', boxShadow: '0 10px 15px rgba(0,0,0,0.1)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#2d3748' }}>Editar Pago de {editingPayment.childName}</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#4a5568' }}>Método de Pago</label>
              <select 
                value={editingPayment.paymentMethod} 
                onChange={e => setEditingPayment({...editingPayment, paymentMethod: e.target.value})}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0' }}
              >
                <option value="stripe">Stripe</option>
                <option value="efectivo">Efectivo</option>
              </select>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#4a5568' }}>Frecuencia</label>
              <select 
                value={editingPayment.paymentFrequency === 'mensual' ? 'monthly' : (editingPayment.paymentFrequency === 'trimestral' ? 'quarterly' : editingPayment.paymentFrequency)} 
                onChange={e => setEditingPayment({...editingPayment, paymentFrequency: e.target.value})}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0' }}
              >
                <option value="monthly">Mensual</option>
                <option value="quarterly">Trimestral</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => setEditingPayment(null)} 
                style={{ padding: '10px', backgroundColor: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', flex: 1 }}
              >
                Cancelar
              </button>
              <button 
                onClick={handleSavePayment} 
                disabled={isSaving}
                style={{ padding: '10px', backgroundColor: 'var(--color-pink)', color: 'white', border: 'none', borderRadius: '8px', cursor: isSaving ? 'not-allowed' : 'pointer', fontWeight: 'bold', flex: 1, opacity: isSaving ? 0.7 : 1 }}
              >
                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Notas */}
      {selectedNote && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setSelectedNote(null)}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '400px', width: '90%', boxShadow: '0 10px 15px rgba(0,0,0,0.1)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#2d3748' }}>Nota de {selectedNote.child}</h3>
            <p style={{ color: '#4a5568', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{selectedNote.note}</p>
            <button onClick={() => setSelectedNote(null)} style={{ marginTop: '1.5rem', padding: '8px 16px', backgroundColor: 'var(--color-pink)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', width: '100%' }}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
