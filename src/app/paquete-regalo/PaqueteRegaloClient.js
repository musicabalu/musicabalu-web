'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { VIDEO_PILLS } from '@/data/videoPills';
import styles from './PaqueteRegalo.module.css';

// Audios exclusivos diseñados para los instrumentos de la caja física
const BOX_TRACKS = [
  {
    id: 'cancion-panuelo-sonoro',
    title: 'Canción 1: Pañuelo sonoro',
    subtitle: 'Movimiento continuo y marcado, fluidez y contraste',
    instrument: '2 Pañuelos',
    instrumentIcon: '🧣',
    badgeBg: '#fdf2f8',
    badgeColor: '#be185d',
    borderColor: '#f472b6',
    src: '/audios/paquete-regalo/panuelo-sonoro.mp3',
    guideIntro: 'Canción frigia sin letra con dos partes muy diferenciadas que invitan a mezclar un movimiento ondulante con otro más marcado y vertical.',
    guide: 'Sostened un pañuelo trazando ondas suaves en el aire en la primera parte… acompañad ese movimiento con todo el cuerpo de la manera más fluida posible. En la parte intermedia, que cambia de métrica y es mucho más rítmica, haced en el aire movimientos más verticales y secos.',
  },
  {
    id: 'cancion-mi-saquito',
    title: 'Canción 2: Mi saquito',
    subtitle: 'Pulsación rítmica, contrastes dinámicos y parada',
    instrument: '2 Saquitos de psicomotricidad',
    instrumentIcon: '🧸',
    badgeBg: '#fef3c7',
    badgeColor: '#b45309',
    borderColor: '#fbbf24',
    src: '/audios/paquete-regalo/mi-saquito.mp3',
    guideIntro: 'Canción eólica con letra que sugiere un juego con diferentes movimientos, desde saltitos de conejito a “rodar” por el suelo o cualquier superficie. Además, también se pueden convertir en avioncitos o en cualquier animal o vehículo que se nos ocurra.',
    guide: 'Cuando el saquito se mueve como un conejito va dando saltos al ritmo de la música por el suelo, por el cuerpo de nuestro bebé, por nuestra cabeza, etc. Cuando se convierte en cochecito, va rodando por la alfombra, por la cama, por la pared. Tumbaros en el suelo y jugad como niños… y recordad que cuando los coches se chocan hacen “Piii”.',
  },
  {
    id: 'recitado-con-gracia-y-con-salero',
    title: 'Recitado: Con gracia y con salero',
    subtitle: 'Métrica rítmica pura, propiocepción y peso corporal',
    instrument: '2 Huevos sonoros',
    instrumentIcon: '🥚',
    badgeBg: '#eff6ff',
    badgeColor: '#1d4ed8',
    borderColor: '#60a5fa',
    src: '/audios/paquete-regalo/con-gracia-y-con-salero.mp3',
    guideIntro: 'Recitado de métrica doble con letra que sugiere diferentes tipos de movimientos.',
    guide: 'Haced sonar los dos huevitos juntos siguiendo el pulso de la música. Recordad que los huevitos pueden sonar diferentes si se mueven en el aire, se golpean el uno con el otro, se “masajeen” en el suelo… o incluso pueden ser silenciosos si las manos se mueven por el aire muy lentamente. Probad y sed creativos jugando. La letra del recitado os va a dar pie a realizar muchos tipos de movimiento y de sonidos.',
  },
];

// Canciones y recitados de muestra gratuitos de la Comunidad Musicabalú
const FREE_TITLES = ['Cumbia Balú', 'Duérmete', 'Chiqui Pan', 'Cuando te diga'];

function PaqueteRegaloContent({ allTracks }) {
  const searchParams = useSearchParams();
  const urlEmail = searchParams.get('email') || '';
  const urlName = searchParams.get('name') || '';

  const [isMounted, setIsMounted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Tabs: 'caja' | 'canciones' | 'recitados' | 'pildoras'
  const [activeTab, setActiveTab] = useState('caja');

  // Reproductor unificado
  const [currentAudio, setCurrentAudio] = useState(null); // { id, title, src, type }
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Modales
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [activeVideoModal, setActiveVideoModal] = useState(null);

  const audioRef = useRef(null);

  // Comprobar si ya está registrado en este dispositivo
  useEffect(() => {
    setIsMounted(true);

    const savedUnlocked = localStorage.getItem('musicabalu_caja_unlocked') === 'true';
    const savedEmail = localStorage.getItem('musicabalu_caja_email') || '';
    const savedName = localStorage.getItem('musicabalu_caja_name') || '';

    if (urlEmail || savedUnlocked || savedEmail) {
      setIsUnlocked(true);
      setEmail(urlEmail || savedEmail || '');
      setName(urlName || savedName || '');

      // Registrar visita si viene con email
      if (urlEmail) {
        fetch('/api/activity', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'VISITA_PAQUETE_REGALO',
            details: 'Acceso a /paquete-regalo desde email',
            email: urlEmail
          })
        }).catch(() => {});
      }
    }
  }, [urlEmail, urlName]);

  const handleUnlockSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setSubmitting(true);
    try {
      await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, source: 'paquete-regalo' }),
      });

      await fetch('/api/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'DESBLOQUEO_PAQUETE_REGALO',
          details: `Activó su caja regalo (${name || 'Sin nombre'})`,
          email
        })
      }).catch(() => {});

      localStorage.setItem('musicabalu_caja_unlocked', 'true');
      localStorage.setItem('musicabalu_caja_email', email);
      if (name) localStorage.setItem('musicabalu_caja_name', name);

      setIsUnlocked(true);
    } catch (err) {
      console.error(err);
      setIsUnlocked(true); // Permitir acceso aunque falle la red
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time) || !time) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Reproducción de cualquier audio (caja o comunidad gratuita)
  const playAudio = (audioObj) => {
    if (!audioObj || !audioObj.src) return;
    setCurrentAudio(audioObj);

    if (audioRef.current) {
      audioRef.current.src = audioObj.src;
      audioRef.current.currentTime = 0;
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.warn('Error al reproducir:', err);
            setIsPlaying(false);
          });
      }
    }

    if (email) {
      fetch('/api/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'REPRODUCIR_PAQUETE_REGALO',
          details: audioObj.title,
          email
        })
      }).catch(() => {});
    }
  };

  const togglePlayAudio = (audioObj) => {
    if (currentAudio?.id === audioObj.id && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      }
      return;
    }
    playAudio(audioObj);
  };

  const toggleBottomPlay = () => {
    if (!audioRef.current || !currentAudio) {
      const first = BOX_TRACKS[0];
      playAudio({ id: first.id, title: first.title, src: first.src, type: 'Caja' });
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  };

  const handleNext = () => {
    // Si la pista actual es de la caja, pasa a la siguiente de la caja
    const boxIdx = BOX_TRACKS.findIndex((t) => t.id === currentAudio?.id);
    if (boxIdx !== -1) {
      const nextIdx = (boxIdx + 1) % BOX_TRACKS.length;
      const nextTrack = BOX_TRACKS[nextIdx];
      playAudio({ id: nextTrack.id, title: nextTrack.title, src: nextTrack.src, type: 'Caja' });
      return;
    }

    // Si es una pista gratuita de la comunidad
    const freeCommunityTracks = (allTracks || []).filter((t) => FREE_TITLES.includes(t.title));
    const commIdx = freeCommunityTracks.findIndex((t) => t.title === currentAudio?.title);
    if (commIdx !== -1 && freeCommunityTracks.length > 0) {
      const nextIdx = (commIdx + 1) % freeCommunityTracks.length;
      const nextT = freeCommunityTracks[nextIdx];
      playAudio({ id: nextT.title, title: nextT.title, src: nextT.url, type: nextT.type });
    }
  };

  const handlePrev = () => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }

    const boxIdx = BOX_TRACKS.findIndex((t) => t.id === currentAudio?.id);
    if (boxIdx !== -1) {
      const prevIdx = (boxIdx - 1 + BOX_TRACKS.length) % BOX_TRACKS.length;
      const prevTrack = BOX_TRACKS[prevIdx];
      playAudio({ id: prevTrack.id, title: prevTrack.title, src: prevTrack.src, type: 'Caja' });
      return;
    }

    const freeCommunityTracks = (allTracks || []).filter((t) => FREE_TITLES.includes(t.title));
    const commIdx = freeCommunityTracks.findIndex((t) => t.title === currentAudio?.title);
    if (commIdx !== -1 && freeCommunityTracks.length > 0) {
      const prevIdx = (commIdx - 1 + freeCommunityTracks.length) % freeCommunityTracks.length;
      const prevT = freeCommunityTracks[prevIdx];
      playAudio({ id: prevT.title, title: prevT.title, src: prevT.url, type: prevT.type });
    }
  };

  const handleSeek = (e) => {
    const target = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = target;
      setCurrentTime(target);
    }
  };

  // Filtrado de canciones y recitados
  const cancionesList = (allTracks || []).filter((t) => t.type === 'Canción');
  const recitadosList = (allTracks || []).filter((t) => t.type === 'Recitado');

  // Loading preventivo de hidratación
  if (!isMounted) {
    return (
      <div style={{ maxWidth: '540px', margin: '60px auto', textAlign: 'center', color: '#64748b' }}>
        🎁 Cargando tu espacio de música...
      </div>
    );
  }

  // PANTALLA 1: Puerta de Entrada Exprés (Formulario Nombre + Email para activar la caja)
  if (!isUnlocked) {
    return (
      <div style={{ maxWidth: '640px', margin: '40px auto 80px' }}>
        <div className={styles.gateCard}>
          <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>🎁</div>
          <div className={styles.badgeRegalo}>Tu Caja de Música Familiar</div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: '900', color: '#0f172a', margin: '0 0 12px 0' }}>
            ¡Te damos la bienvenida a Musicabalú!
          </h1>
          <p style={{ color: '#475569', fontSize: '1rem', lineHeight: '1.6', margin: '0 0 24px 0' }}>
            Introduce tu nombre y correo electrónico para activar las <strong>2 canciones y 1 recitado</strong> de tu caja, junto a las <strong>muestras gratuitas</strong> de nuestra comunidad.
          </p>

          <form onSubmit={handleUnlockSubmit}>
            <input
              type="text"
              placeholder="Tu nombre (o el de tu peque)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.inputField}
            />
            <input
              type="email"
              placeholder="Tu correo electrónico *"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.inputField}
            />
            <button type="submit" disabled={submitting} className={styles.btnSubmitGate}>
              {submitting ? 'Abriendo tu caja...' : '✨ Entrar y Escuchar mi Música'}
            </button>
          </form>

          <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '16px', marginBottom: 0 }}>
            🔒 Acceso directo sin contraseñas. Guardamos tu espacio para que siempre puedas volver desde este dispositivo.
          </p>
        </div>
      </div>
    );
  }

  // PANTALLA 2: Plataforma Completa Desbloqueada
  return (
    <div>
      {/* Elemento de audio nativo */}
      <audio
        ref={audioRef}
        preload="auto"
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) setDuration(audioRef.current.duration);
        }}
        onEnded={handleNext}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Hero Bienvenida */}
      <div className={styles.heroBox}>
        <div className={styles.badgeRegalo}>🎁 Tu Espacio Musicabalú</div>
        <h1 className={styles.heroTitle}>
          {name ? `¡Hola, ${name}!` : '¡Hola, familia!'}
        </h1>
        <p className={styles.heroSub}>
          Aquí tienes las <strong>2 canciones y 1 recitado</strong> diseñados para jugar con los pañuelos, huevos sonoros y saquitos de tu caja, más las <strong>canciones, recitados y píldora en vídeo gratuitos de nuestra Comunidad</strong>.
        </p>

        {/* Explicación Pedagógica Gordon MLT */}
        <div className={styles.gordonCard}>
          <div className={styles.gordonIcon}>💡</div>
          <div>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem', color: '#1e293b', fontWeight: '800' }}>
              ¿Por qué estas melodías no tienen letras con historias?
            </h3>
            <p style={{ margin: 0, fontSize: '0.92rem', color: '#475569', lineHeight: '1.55' }}>
              En Musicabalú componemos toda la música basándonos en la <strong>Teoría del Aprendizaje Musical (MLT) de Edwin Gordon</strong>. Al liberar al cerebro infantil de la sobrecarga de la palabra el peque absorbe la melodía y el ritmo con total naturalidad, exactamente igual que aprende su idioma materno.
            </p>
          </div>
        </div>
      </div>

      {/* Pestañas de Navegación */}
      <div className={styles.tabsContainer}>
        <button
          onClick={() => setActiveTab('caja')}
          className={`${styles.tabBtn} ${activeTab === 'caja' ? styles.tabBtnActive : ''}`}
        >
          🎁 Mi Caja de Música (3 pistas)
        </button>
        <button
          onClick={() => setActiveTab('canciones')}
          className={`${styles.tabBtn} ${activeTab === 'canciones' ? styles.tabBtnActive : ''}`}
        >
          🎵 Canciones (+25)
        </button>
        <button
          onClick={() => setActiveTab('recitados')}
          className={`${styles.tabBtn} ${activeTab === 'recitados' ? styles.tabBtnActive : ''}`}
        >
          🗣️ Recitados (+14)
        </button>
        <button
          onClick={() => setActiveTab('pildoras')}
          className={`${styles.tabBtn} ${activeTab === 'pildoras' ? styles.tabBtnActive : ''}`}
        >
          🎬 Píldoras MLT
        </button>
      </div>

      {/* CONTENIDO SEGÚN PESTAÑA */}

      {/* 1. PESTAÑA: MI CAJA DE MÚSICA */}
      {activeTab === 'caja' && (
        <div>
          {/* Aviso / Truco para instalar como App */}
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '1.5px solid #86efac',
            borderRadius: '16px',
            padding: '14px 18px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.9rem',
            color: '#166534',
            lineHeight: '1.5'
          }}>
            <span style={{ fontSize: '1.4rem' }}>📱</span>
            <div>
              <strong>Consejo para el día a día:</strong> Añade esta página a la pantalla de inicio de tu móvil (tocando <em>Compartir → Añadir a pantalla de inicio</em>) para abrir tu reproductor de Musicabalú con 1 solo toque siempre que vayáis a jugar.
            </div>
          </div>

          {/* Recomendaciones didácticas de juego */}
          <div style={{
            backgroundColor: '#f8fafc',
            border: '1.5px solid #e2e8f0',
            borderRadius: '16px',
            padding: '18px 20px',
            marginBottom: '26px',
            color: '#334155',
            fontSize: '0.93rem',
            lineHeight: '1.6'
          }}>
            <p style={{ margin: '0 0 10px 0' }}>
              Recomendamos escuchar tranquilamente las canciones y el recitado varias veces hasta aprenderlas y, si se siente seguridad con la melodía y el ritmo, cantarlas al jugar con los materiales (ya sea con los audios de fondo o sin ellos).
            </p>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.88rem' }}>
              Aquí os lanzamos algunas sugerencias de juego acompañados de cada audio, aunque os invitamos a ser creativos y adaptarlos a la edad, el momento y los gustos de cada peque.
            </p>
          </div>

          {/* Grilla de las 3 pistas de la caja */}
          <div className={styles.boxTracksGrid}>
            {BOX_TRACKS.map((track) => {
              const isThisPlaying = currentAudio?.id === track.id && isPlaying;
              const isSelected = currentAudio?.id === track.id;

              return (
                <div
                  key={track.id}
                  className={`${styles.boxTrackCard} ${isSelected ? styles.boxTrackCardPlaying : ''}`}
                  style={{ borderLeft: `6px solid ${track.borderColor}` }}
                >
                  <div className={styles.boxTrackHeader}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span
                          className={styles.instrumentBadge}
                          style={{ backgroundColor: track.badgeBg, color: track.badgeColor }}
                        >
                          <span>{track.instrumentIcon}</span>
                          <span>{track.instrument}</span>
                        </span>
                        {isSelected && (
                          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#00B2E3' }}>
                            {isThisPlaying ? '▶️ Sonando' : '⏸️ En pausa'}
                          </span>
                        )}
                      </div>
                      <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', color: '#0f172a', fontWeight: '900' }}>
                        {track.title}
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                        {track.subtitle}
                      </p>
                    </div>

                    <button
                      onClick={() => togglePlayAudio({ id: track.id, title: track.title, src: track.src, type: 'Caja' })}
                      className={`${styles.playActionBtn} ${isThisPlaying ? styles.playActionBtnActive : ''}`}
                    >
                      <span>{isThisPlaying ? '⏸️' : '▶️'}</span>
                      <span>{isThisPlaying ? 'Pausar' : 'Reproducir'}</span>
                    </button>
                  </div>

                  {/* Guía Pedagógica de Juego */}
                  <div className={styles.guideCard}>
                    <span style={{ fontSize: '1.2rem', lineHeight: '1' }}>✨</span>
                    <div>
                      <strong style={{ fontSize: '0.88rem', color: '#1e293b', display: 'block', marginBottom: '6px' }}>
                        Idea para jugar en casa con {track.instrument.toLowerCase()}:
                      </strong>
                      {track.guideIntro && (
                        <p style={{ margin: '0 0 8px 0', fontSize: '0.88rem', color: '#334155', lineHeight: '1.5', fontStyle: 'italic' }}>
                          {track.guideIntro}
                        </p>
                      )}
                      <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: '1.5' }}>
                        {track.guide}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* MUESTRAS GRATUITAS DE LA COMUNIDAD */}
          <div style={{ marginTop: '36px', paddingTop: '28px', borderTop: '2px dashed #e2e8f0' }}>
            <div style={{ marginBottom: '18px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 12px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '800', marginBottom: '8px' }}>
                ✨ Muestras Abiertas Adicionales
              </div>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.25rem', color: '#0f172a', fontWeight: '900' }}>
                Audios y vídeo de la Comunidad incluidos en tu acceso
              </h3>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#64748b', lineHeight: '1.5' }}>
                Además de las 3 pistas de tu caja, tienes acceso libre a estas 2 canciones, 2 recitados y 1 píldora en vídeo:
              </p>
            </div>

            <div className={styles.tracksGrid} style={{ marginBottom: '20px' }}>
              {/* Canciones de muestra */}
              {cancionesList.filter((t) => FREE_TITLES.includes(t.title)).map((track) => {
                const isThisPlaying = currentAudio?.title === track.title && isPlaying;
                const isSelected = currentAudio?.title === track.title;
                return (
                  <div
                    key={track.title}
                    onClick={() => togglePlayAudio({ id: track.title, title: track.title, src: track.url, type: 'Canción' })}
                    className={`${styles.trackCard} ${styles.trackCardFree} ${isSelected ? styles.trackCardPlaying : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#00B2E3', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        🎵 Canción
                      </span>
                      <span className={styles.freeBadge}>
                        {isThisPlaying ? '▶️ Sonando' : '✨ Muestra Gratuita'}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 14px 0', fontSize: '1.15rem', color: '#0f172a', fontWeight: '800' }}>
                      {track.title}
                    </h4>
                    <span style={{ fontSize: '0.85rem', color: '#00B2E3', fontWeight: '700' }}>
                      {isThisPlaying ? 'Pausar audio ⏸️' : 'Toca para reproducir ▶️'}
                    </span>
                  </div>
                );
              })}

              {/* Recitados de muestra */}
              {recitadosList.filter((t) => FREE_TITLES.includes(t.title)).map((track) => {
                const isThisPlaying = currentAudio?.title === track.title && isPlaying;
                const isSelected = currentAudio?.title === track.title;
                return (
                  <div
                    key={track.title}
                    onClick={() => togglePlayAudio({ id: track.title, title: track.title, src: track.url, type: 'Recitado' })}
                    className={`${styles.trackCard} ${styles.trackCardFree} ${isSelected ? styles.trackCardPlaying : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#00B2E3', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        🗣️ Recitado
                      </span>
                      <span className={styles.freeBadge}>
                        {isThisPlaying ? '▶️ Sonando' : '✨ Muestra Gratuita'}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 14px 0', fontSize: '1.15rem', color: '#0f172a', fontWeight: '800' }}>
                      {track.title}
                    </h4>
                    <span style={{ fontSize: '0.85rem', color: '#00B2E3', fontWeight: '700' }}>
                      {isThisPlaying ? 'Pausar audio ⏸️' : 'Toca para reproducir ▶️'}
                    </span>
                  </div>
                );
              })}

              {/* Píldora de muestra */}
              {VIDEO_PILLS.filter((p) => p.isFree).map((p) => (
                <div
                  key={p.numero}
                  onClick={() => setActiveVideoModal(p)}
                  className={`${styles.trackCard} ${styles.trackCardFree}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '800', color: '#00B2E3', fontSize: '0.85rem' }}>
                      🎬 Píldora #{p.numero}
                    </span>
                    <span className={styles.freeBadge}>✨ Vídeo Gratuito</span>
                  </div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', color: '#0f172a', fontWeight: '800' }}>
                    {p.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                    {p.ideaClave ? `${p.ideaClave.substring(0, 95)}...` : 'Consejos y pedagogía MLT'}
                  </p>
                  <div style={{ marginTop: '12px', fontSize: '0.82rem', fontWeight: '700', color: '#00B2E3' }}>
                    ▶ Ver vídeo y consejos prácticos
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.88rem', color: '#64748b' }}>
              💡 <em>Puedes explorar todo el repertorio en las pestañas superiores (<strong>Canciones</strong>, <strong>Recitados</strong> y <strong>Píldoras</strong>).</em>
            </div>
          </div>
        </div>
      )}

      {/* 2. PESTAÑA: CANCIONES DE LA COMUNIDAD */}
      {activeTab === 'canciones' && (
        <div>
          <div style={{ marginBottom: '18px', padding: '12px 16px', backgroundColor: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe', fontSize: '0.88rem', color: '#1e40af' }}>
            💡 <strong>Muestras abiertas:</strong> Puedes escuchar gratis <em>Cumbia Balú</em> y <em>Duérmete</em>. El resto de canciones se desbloquean con la suscripción a la comunidad.
          </div>
          <div className={styles.tracksGrid}>
            {cancionesList.map((track) => {
              const isFree = FREE_TITLES.includes(track.title);
              const isThisPlaying = currentAudio?.title === track.title && isPlaying;
              const isSelected = currentAudio?.title === track.title;

              return (
                <div
                  key={track.title}
                  onClick={() => {
                    if (isFree) {
                      togglePlayAudio({ id: track.title, title: track.title, src: track.url, type: 'Canción' });
                    } else {
                      setModalTitle(track.title);
                      setShowModal(true);
                    }
                  }}
                  className={`${styles.trackCard} ${isFree ? styles.trackCardFree : styles.trackCardLocked} ${isSelected && isFree ? styles.trackCardPlaying : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: isFree ? '#00B2E3' : '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      🎵 Canción
                    </span>
                    {isFree ? (
                      <span className={styles.freeBadge}>
                        {isThisPlaying ? '▶️ Sonando' : '✨ Muestra Gratuita'}
                      </span>
                    ) : (
                      <span className={styles.lockedBadge}>🔒 Comunidad</span>
                    )}
                  </div>

                  <h4 style={{ margin: '0 0 14px 0', fontSize: '1.15rem', color: isFree ? '#0f172a' : '#64748b', fontWeight: '800' }}>
                    {track.title}
                  </h4>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: isFree ? '#00B2E3' : '#94a3b8', fontWeight: '700' }}>
                      {isFree ? (isThisPlaying ? 'Pausar audio ⏸️' : 'Toca para reproducir ▶️') : 'Toca para desbloquear 🔒'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. PESTAÑA: RECITADOS DE LA COMUNIDAD */}
      {activeTab === 'recitados' && (
        <div>
          <div style={{ marginBottom: '18px', padding: '12px 16px', backgroundColor: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe', fontSize: '0.88rem', color: '#1e40af' }}>
            💡 <strong>Muestras abiertas:</strong> Puedes escuchar gratis <em>Chiqui Pan</em> y <em>Cuando te diga</em>. El resto de recitados se desbloquean con la comunidad.
          </div>
          <div className={styles.tracksGrid}>
            {recitadosList.map((track) => {
              const isFree = FREE_TITLES.includes(track.title);
              const isThisPlaying = currentAudio?.title === track.title && isPlaying;
              const isSelected = currentAudio?.title === track.title;

              return (
                <div
                  key={track.title}
                  onClick={() => {
                    if (isFree) {
                      togglePlayAudio({ id: track.title, title: track.title, src: track.url, type: 'Recitado' });
                    } else {
                      setModalTitle(track.title);
                      setShowModal(true);
                    }
                  }}
                  className={`${styles.trackCard} ${isFree ? styles.trackCardFree : styles.trackCardLocked} ${isSelected && isFree ? styles.trackCardPlaying : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: isFree ? '#00B2E3' : '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      🗣️ Recitado
                    </span>
                    {isFree ? (
                      <span className={styles.freeBadge}>
                        {isThisPlaying ? '▶️ Sonando' : '✨ Muestra Gratuita'}
                      </span>
                    ) : (
                      <span className={styles.lockedBadge}>🔒 Comunidad</span>
                    )}
                  </div>

                  <h4 style={{ margin: '0 0 14px 0', fontSize: '1.15rem', color: isFree ? '#0f172a' : '#64748b', fontWeight: '800' }}>
                    {track.title}
                  </h4>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: isFree ? '#00B2E3' : '#94a3b8', fontWeight: '700' }}>
                      {isFree ? (isThisPlaying ? 'Pausar audio ⏸️' : 'Toca para reproducir ▶️') : 'Toca para desbloquear 🔒'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. PESTAÑA: PÍLDORAS MLT */}
      {activeTab === 'pildoras' && (
        <div>
          <div style={{ marginBottom: '18px', padding: '12px 16px', backgroundColor: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe', fontSize: '0.88rem', color: '#1e40af' }}>
            💡 <strong>Muestra abierta:</strong> Puedes ver gratis la Píldora #5 <em>«Ritmo en brazos»</em> con su vídeo y consejos prácticos para casa.
          </div>
          <div className={styles.tracksGrid}>
            {VIDEO_PILLS.map((p) => {
              const isFree = p.isFree;

              return (
                <div
                  key={p.numero}
                  onClick={() => {
                    if (isFree) {
                      setActiveVideoModal(p);
                    } else {
                      setModalTitle(`Píldora #${p.numero}: ${p.title}`);
                      setShowModal(true);
                    }
                  }}
                  className={`${styles.trackCard} ${isFree ? styles.trackCardFree : styles.trackCardLocked}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '800', color: isFree ? '#00B2E3' : '#64748b', fontSize: '0.85rem' }}>
                      🎬 Píldora #{p.numero}
                    </span>
                    {isFree ? (
                      <span className={styles.freeBadge}>✨ Vídeo Gratuito</span>
                    ) : (
                      <span className={styles.lockedBadge}>🔒 Comunidad</span>
                    )}
                  </div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', color: isFree ? '#0f172a' : '#1e293b', fontWeight: '800' }}>
                    {p.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                    {p.ideaClave ? `${p.ideaClave.substring(0, 95)}...` : 'Consejos y pedagogía MLT'}
                  </p>
                  <div style={{ marginTop: '12px', fontSize: '0.82rem', fontWeight: '700', color: isFree ? '#00B2E3' : '#94a3b8' }}>
                    {isFree ? '▶ Ver vídeo y consejos' : 'Toca para desbloquear 🔒'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Banner de desbloqueo Comunidad al pie de la página */}
      <div className={styles.unlockBanner} style={{ marginTop: '40px', marginBottom: '80px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '1.3rem' }}>✨</span>
            <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>Comunidad Familiar Musicabalú</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#475569', lineHeight: '1.45' }}>
            ¿Queréis más música para vuestra rutina? Desbloquea más de 40 canciones, nanas, recitados y píldoras en vídeo para disfrutar sin pantallas.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: '900', color: 'var(--color-cyan, #00B2E3)' }}>3,90 €</span>
            <small style={{ color: '#64748b', fontSize: '0.85rem' }}> / mes</small>
          </div>
          <Link href="/tienda/sub_mensual" className={styles.btnDesbloquear}>
            Desbloquear Todo →
          </Link>
        </div>
      </div>

      {/* Reproductor Flotante Inferior */}
      {currentAudio && (
        <div className={styles.playerBar}>
          <div className={styles.playerControls}>
            <button onClick={handlePrev} className={styles.playerNavBtn} title="Anterior">
              ⏮
            </button>
            <button onClick={toggleBottomPlay} className={styles.playerMainPlayBtn} title={isPlaying ? 'Pausar' : 'Reproducir'}>
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button onClick={handleNext} className={styles.playerNavBtn} title="Siguiente">
              ⏭
            </button>
          </div>

          <div className={styles.playerTrackInfo}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <strong style={{ fontSize: '0.98rem', color: '#0f172a' }}>{currentAudio.title}</strong>
              <button
                onClick={() => {
                  if (audioRef.current) audioRef.current.pause();
                  setIsPlaying(false);
                  setCurrentAudio(null);
                }}
                className={styles.playerCloseBtn}
              >
                ✖ Cerrar
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', minWidth: '32px' }}>{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                style={{ flex: 1, accentColor: '#00B2E3' }}
              />
              <span style={{ fontSize: '11px', color: '#64748b', minWidth: '32px' }}>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Vídeo Gratuito para la Píldora MLT */}
      {activeVideoModal && (
        <div className={styles.modalOverlay} onClick={() => setActiveVideoModal(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
            <button className={styles.modalCloseBtn} onClick={() => setActiveVideoModal(null)}>×</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className={styles.freeBadge}>🎬 Píldora #{activeVideoModal.numero}</span>
              <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '700' }}>{activeVideoModal.categoriaLabel}</span>
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a', margin: '0 0 14px 0' }}>
              {activeVideoModal.title}
            </h3>

            {/* Video Embed */}
            {activeVideoModal.youtubeId && (
              <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: '14px', overflow: 'hidden', marginBottom: '18px', backgroundColor: '#0f172a' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideoModal.youtubeId}?autoplay=1`}
                  title={activeVideoModal.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                />
              </div>
            )}

            <div style={{ textAlign: 'left', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '4px', fontSize: '0.9rem' }}>
                💡 Idea clave:
              </div>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.88rem', color: '#475569', lineHeight: '1.5' }}>
                {activeVideoModal.ideaClave}
              </p>
              <div style={{ fontWeight: '800', color: '#00B2E3', marginBottom: '4px', fontSize: '0.9rem' }}>
                🎯 Aplicación práctica en casa:
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: '1.5' }}>
                {activeVideoModal.aplicacionPractica}
              </p>
            </div>

            <button onClick={() => setActiveVideoModal(null)} className={styles.btnSubmitGate} style={{ padding: '12px' }}>
              Entendido, volver a las canciones
            </button>
          </div>
        </div>
      )}

      {/* Modal de Bloqueo al tocar una pista cerrada */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalCloseBtn} onClick={() => setShowModal(false)}>×</button>
            <div style={{ fontSize: '2.8rem', marginBottom: '10px' }}>🔒</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '900', color: '#0f172a', margin: '0 0 10px 0' }}>
              {modalTitle ? `"${modalTitle}"` : 'Contenido Exclusivo'}
            </h3>
            <p style={{ color: '#475569', fontSize: '0.98rem', lineHeight: '1.55', margin: '0 0 20px 0' }}>
              Esta pista forma parte de la <strong>Comunidad Familiar Musicabalú</strong>. Únete hoy para acceder a todas las canciones, nanas, recitados y píldoras pedagógicas creadas para tu peque.
            </p>

            <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '16px', marginBottom: '22px', textAlign: 'left' }}>
              <div style={{ fontWeight: '800', color: '#1e293b', marginBottom: '8px', fontSize: '0.92rem' }}>
                Con tu suscripción tienes:
              </div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.88rem', color: '#475569', lineHeight: '1.6' }}>
                <li>Acceso ilimitado a más de 40 canciones y recitados (MLT).</li>
                <li>Nuevos audios y materiales añadidos cada semana.</li>
                <li>Píldoras formativas para guiar el desarrollo musical en casa.</li>
                <li>Sin permanencia: cancelas en 1 clic cuando quieras.</li>
              </ul>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link href="/tienda/sub_mensual" className={styles.modalPrimaryBtn}>
                ✨ Unirme por solo 3,90 € / mes
              </Link>
              <Link href="/tienda/sub_anual" className={styles.modalSecondaryLink}>
                O elige el plan anual por 39 €/año (ahorras 2 meses)
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PaqueteRegaloClient({ allTracks }) {
  return (
    <Suspense fallback={<div style={{ padding: '60px', textAlign: 'center' }}>Cargando tu paquete de música...</div>}>
      <PaqueteRegaloContent allTracks={allTracks} />
    </Suspense>
  );
}
