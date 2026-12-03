"use client";

import React, { useState, useEffect } from 'react';
import AudioPlayer from '@/components/AudioPlayer';
import { ACTIVIDADES_FORMACION } from '@/data/formacionesActividades';

export default function FormacionesPlataforma() {
  const [titulos, setTitulos] = useState({});
  const [activeTab, setActiveTab] = useState('apuntes');
  const [currentIndex, setCurrentIndex] = useState(null);
  const [categoriaActividad, setCategoriaActividad] = useState('todas');

  useEffect(() => {
    // Leer el JSON estático de la carpeta public
    fetch('/audios/titulos.json')
      .then(res => res.json())
      .then(data => setTitulos(data))
      .catch(err => console.error("Error cargando títulos:", err));
  }, []);

  // Obtener la playlist actual en base a la pestaña
  const currentPlaylist = Object.entries(titulos).filter(([path]) => path.includes(`/${activeTab}/`));

  const handleNext = () => {
    if (currentIndex !== null && currentPlaylist.length > 0) {
      setCurrentIndex((currentIndex + 1) % currentPlaylist.length);
    }
  };

  const handlePrev = () => {
    if (currentIndex !== null && currentPlaylist.length > 0) {
      setCurrentIndex((currentIndex - 1 + currentPlaylist.length) % currentPlaylist.length);
    }
  };

  // Al cambiar de pestaña, cerramos el reproductor por simplicidad
  useEffect(() => {
    setCurrentIndex(null);
  }, [activeTab]);

  // Sección "Actividades en Vídeo" oculta de momento (guardada como guión/borrador hasta grabar los vídeos)
  const SHOW_ACTIVIDADES_TAB = false;

  const tabs = [
    { id: 'apuntes', label: 'Apuntes', color: 'var(--color-green)' },
    ...(SHOW_ACTIVIDADES_TAB ? [{ id: 'actividades', label: '🎥 Actividades en Vídeo', color: '#805ad5' }] : []),
    { id: 'canciones', label: 'Canciones', color: 'var(--color-pink)' },
    { id: 'recitados', label: 'Recitados', color: 'var(--color-cyan)' },
    { id: 'karaokes', label: 'Karaokes', color: 'var(--color-yellow)' }
  ];

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'apuntes' || tabId === 'actividades') {
      const details = tabId === 'apuntes' ? 'Visualizó los Apuntes' : 'Visualizó Vídeos de Actividades';
      fetch('/api/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'Plataforma', details })
      }).catch(err => console.error(err));
    }
  };

  const actividadesFiltradas = categoriaActividad === 'todas'
    ? ACTIVIDADES_FORMACION
    : ACTIVIDADES_FORMACION.filter(a => a.categoria === categoriaActividad);

  return (
    <div style={{ paddingBottom: currentIndex !== null ? '120px' : '40px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '30px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--color-dark)', marginBottom: '10px' }}>Plataforma Formaciones</h1>
        <p style={{ color: 'var(--color-text-light)' }}>Acceso a la biblioteca musical y recursos pedagógicos.</p>
      </div>

      {/* Pestañas (Tabs) */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '30px', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            style={{
              padding: '12px 24px',
              borderRadius: '30px',
              border: 'none',
              backgroundColor: activeTab === tab.id ? tab.color : 'var(--color-bg-alt)',
              color: activeTab === tab.id ? (tab.id === 'karaokes' ? 'var(--color-dark)' : 'white') : 'var(--color-text)',
              fontFamily: 'var(--font-heading)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition-fast)',
              boxShadow: activeTab === tab.id ? 'var(--shadow-md)' : 'none'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Renderizado Condicional: Apuntes, Actividades en Vídeo o Lista de Audios */}
      {activeTab === 'apuntes' ? (
        <div style={{ marginTop: '20px', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
            <iframe 
              src="https://docs.google.com/presentation/d/e/2PACX-1vSBbTDbABS3112rgENthbpN_JbxJGiiMv4Bi2cZ9aO_Xha7s-38a6ogygcF_RmzKw/pubembed?start=false&loop=false&delayms=3000" 
              frameBorder="0" 
              width="100%" 
              height="100%" 
              allowFullScreen={true} 
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            ></iframe>
          </div>
        </div>
      ) : SHOW_ACTIVIDADES_TAB && activeTab === 'actividades' ? (
        <div style={{ marginTop: '20px' }}>
          {/* Banner explicativo del dolor real y valor pedagógico */}
          <div style={{
            backgroundColor: '#faf5ff',
            border: '2px solid #e9d8fd',
            borderRadius: '16px',
            padding: '20px 24px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '16px'
          }}>
            <span style={{ fontSize: '2rem', lineHeight: 1 }}>💡</span>
            <div>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', color: '#581c87', fontWeight: '800' }}>
                Videoteca de Actividades Prácticas de Aula
              </h3>
              <p style={{ margin: 0, color: '#6b21a8', fontSize: '0.92rem', lineHeight: '1.6' }}>
                Sabemos que después del taller lo que más cuesta recordar es el detalle vivo de <strong>cómo se ejecutan las actividades</strong> con los niños (el movimiento, la colocación, los silencios y los apoyos), aunque estén escritas en los apuntes. Aquí tienes el paso a paso en vídeo de cada dinámica trabajada en la formación para consultar siempre que quieras antes de tus sesiones.
              </p>
            </div>
          </div>

          {/* Filtros por categoría */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
            {[
              { id: 'todas', label: 'Todas las dinámicas' },
              { id: 'movimiento', label: 'Movimiento y Espacio' },
              { id: 'vocal', label: 'Exploración Vocal' },
              { id: 'ritmo', label: 'Ritmo y Métrica' },
              { id: 'rutinas', label: 'Rutinas de Aula' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategoriaActividad(cat.id)}
                style={{
                  padding: '7px 16px',
                  borderRadius: '20px',
                  border: '1.5px solid',
                  borderColor: categoriaActividad === cat.id ? '#805ad5' : '#e2e8f0',
                  backgroundColor: categoriaActividad === cat.id ? '#805ad5' : 'white',
                  color: categoriaActividad === cat.id ? 'white' : '#475569',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid de Actividades */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {actividadesFiltradas.map(act => (
              <div
                key={act.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '16px',
                  border: '1.5px solid #e2e8f0',
                  padding: '22px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.15s ease'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#f3e8ff',
                      color: '#6b21a8',
                      fontSize: '0.78rem',
                      fontWeight: '800',
                      padding: '4px 10px',
                      borderRadius: '999px'
                    }}>
                      <span>{act.categoriaIcon}</span>
                      <span>{act.categoriaLabel}</span>
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>
                      ⏱️ {act.duracion}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', color: '#0f172a', margin: '0 0 10px 0', fontWeight: '800' }}>
                    {act.numero}. {act.titulo}
                  </h3>

                  <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: '1.5', margin: '0 0 14px 0' }}>
                    {act.descripcion}
                  </p>

                  <div style={{
                    backgroundColor: '#f8fafc',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    marginBottom: '14px',
                    border: '1px solid #f1f5f9'
                  }}>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>
                      <strong>Material:</strong> {act.materiales}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      <strong>Referencia:</strong> {act.cancionAsociada}
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <strong style={{ fontSize: '0.82rem', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                      Paso a paso clave:
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: '#475569', lineHeight: '1.5' }}>
                      {act.puntosClave.map((punto, i) => (
                        <li key={i} style={{ marginBottom: '4px' }}>{punto}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Área de Reproductor o Estado del Vídeo */}
                <div style={{ marginTop: '10px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                  {act.youtubeId ? (
                    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: '10px', overflow: 'hidden' }}>
                      <iframe
                        src={`https://www.youtube.com/embed/${act.youtubeId}`}
                        title={act.titulo}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                      />
                    </div>
                  ) : (
                    <div style={{
                      backgroundColor: '#f8fafc',
                      border: '1px dashed #cbd5e1',
                      borderRadius: '10px',
                      padding: '14px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '1.4rem', marginBottom: '4px' }}>🎬</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#334155', marginBottom: '2px' }}>
                        Cápsula en vídeo en preparación
                      </div>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>
                        Estamos grabando y editando este contenido específico para formaciones. Consulta mientras tanto la guía y los apuntes.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Lista de Audios */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gap: '15px' 
          }}>
            {currentPlaylist.map(([path, title], index) => {
              const isActive = currentIndex === index;
              
              const handlePlayAudio = () => {
                setCurrentIndex(index);
                fetch('/api/activity', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'Reproducción', details: `Escuchó: ${title}` })
                }).catch(err => console.error(err));
              };

              return (
                <div 
                  key={path}
                  onClick={handlePlayAudio}
                  style={{
                    backgroundColor: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    border: `2px solid ${isActive ? 'var(--color-cyan)' : 'var(--color-border)'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    transition: 'var(--transition-fast)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                  onMouseEnter={(e) => !isActive && (e.currentTarget.style.transform = 'translateY(-2px)')}
                  onMouseLeave={(e) => !isActive && (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: isActive ? 'var(--color-cyan)' : 'var(--color-cyan-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isActive ? 'white' : 'var(--color-cyan)',
                    fontSize: '18px',
                    transition: 'var(--transition-fast)'
                  }}>
                    {isActive ? '▶' : '🎵'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', margin: 0, color: isActive ? 'var(--color-cyan)' : 'var(--color-dark)' }}>{title}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)' }}>
                      {isActive ? 'Reproduciendo...' : 'Click para reproducir'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reproductor Fijo en el Footer */}
          {currentIndex !== null && currentPlaylist[currentIndex] && (
            <AudioPlayer 
              src={`/${currentPlaylist[currentIndex][0]}`} 
              title={currentPlaylist[currentIndex][1]} 
              onClose={() => setCurrentIndex(null)}
              onNext={handleNext}
              onPrev={handlePrev}
            />
          )}
        </>
      )}
    </div>
  );
}
