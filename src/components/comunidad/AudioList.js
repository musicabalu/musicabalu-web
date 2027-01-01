'use client';

import { useState } from 'react';
import Link from 'next/link';
import AudioPlayer from '@/components/AudioPlayer';

export default function AudioList({ tracks, hasFullAccess, freeTitles = [] }) {
  const [currentIndex, setCurrentIndex] = useState(null);

  const isTrackLocked = (track, index) =>
    !hasFullAccess && (freeTitles.length > 0 ? !freeTitles.includes(track.title) : index >= 2);

  // Para usuarios gratuitos, mostrar primero las pistas desbloqueadas para que las encuentren al instante
  const orderedTracks = hasFullAccess
    ? tracks
    : [
        ...tracks.filter((t, i) => !isTrackLocked(t, i)),
        ...tracks.filter((t, i) => isTrackLocked(t, i)),
      ];

  const handlePlayPause = (index) => {
    const isLocked = isTrackLocked(orderedTracks[index], index);
    if (isLocked) {
      alert("Para escuchar esta pista necesitas estar matriculado o suscribirte a La Comunidad.");
      return;
    }
    setCurrentIndex(index);
    
    // Registrar actividad
    if (orderedTracks[index]) {
      const logDetails = orderedTracks[index].type === 'Karaoke'
        ? `Karaoke: ${orderedTracks[index].title}`
        : orderedTracks[index].title;
      fetch('/api/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REPRODUCIR_AUDIO', details: logDetails })
      }).catch(e => console.error(e));
    }
  };

  const handleNext = () => {
    if (currentIndex !== null && orderedTracks.length > 0) {
      let nextIndex = (currentIndex + 1) % orderedTracks.length;
      const isNextLocked = isTrackLocked(orderedTracks[nextIndex], nextIndex);
      if (isNextLocked) {
        nextIndex = orderedTracks.findIndex((t, i) => !isTrackLocked(t, i));
      }
      setCurrentIndex(nextIndex);
    }
  };

  const handlePrev = () => {
    if (currentIndex !== null && orderedTracks.length > 0) {
      let prevIndex = (currentIndex - 1 + orderedTracks.length) % orderedTracks.length;
      const isPrevLocked = isTrackLocked(orderedTracks[prevIndex], prevIndex);
      if (isPrevLocked) {
        // Encontrar el último desbloqueado
        for (let i = orderedTracks.length - 1; i >= 0; i--) {
          if (!isTrackLocked(orderedTracks[i], i)) {
            prevIndex = i;
            break;
          }
        }
      }
      setCurrentIndex(prevIndex);
    }
  };

  return (
    <div style={{ animation: 'fadeInUp 0.6s ease-out' }}>
      {!hasFullAccess && (
        <div style={{
          background: 'var(--color-yellow-light, #FEF9E7)',
          border: '1px solid var(--color-yellow, #FED65E)',
          padding: '1.5rem',
          borderRadius: '16px',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div>
            <h4 style={{ color: 'var(--color-dark, #2C3333)', margin: '0 0 0.5rem 0', fontSize: '1.2rem', fontWeight: '800' }}>Versión Gratuita 🔓</h4>
            <p style={{ margin: 0, color: '#92400e', fontSize: '0.95rem' }}>Estás escuchando las pistas de prueba. Suscríbete para desbloquear toda la biblioteca y disfrutar sin límites.</p>
          </div>
          <Link href="/tienda" className="btn btn-cyan">
            Suscribirme
          </Link>
        </div>
      )}

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
        gap: '15px' 
      }}>
        {orderedTracks.map((track, index) => {
          const isLocked = isTrackLocked(track, index);
          const isActive = currentIndex === index;

          return (
            <div 
              key={index}
              onClick={() => {
                if (!isLocked) handlePlayPause(index);
                else handlePlayPause(index); // para que salte el alert
              }}
              style={{
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '12px',
                border: `2px solid ${isActive ? 'var(--color-cyan)' : 'var(--color-border)'}`,
                cursor: isLocked ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                transition: 'var(--transition-fast)',
                boxShadow: 'var(--shadow-sm)',
                opacity: isLocked ? 0.6 : 1
              }}
              onMouseEnter={(e) => !isActive && !isLocked && (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => !isActive && !isLocked && (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: isLocked ? '#E2E8F0' : (isActive ? 'var(--color-cyan)' : 'var(--color-cyan-light)'),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isLocked ? '#718096' : (isActive ? 'white' : 'var(--color-cyan)'),
                fontSize: '18px',
                transition: 'var(--transition-fast)',
                flexShrink: 0
              }}>
                {isLocked ? '🔒' : (isActive ? '▶' : (track.type === 'Karaoke' ? '🎤' : '🎵'))}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1rem', margin: 0, color: isActive ? 'var(--color-cyan)' : 'var(--color-dark)' }}>{track.title}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)' }}>
                  {isLocked ? 'Bloqueado' : (isActive ? 'Reproduciendo...' : 'Click para reproducir')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {currentIndex !== null && orderedTracks[currentIndex] && (
        <AudioPlayer 
          src={`/${orderedTracks[currentIndex].url}`} 
          title={orderedTracks[currentIndex].title} 
          onClose={() => setCurrentIndex(null)}
          onNext={handleNext}
          onPrev={handlePrev}
        />
      )}
    </div>
  );
}
