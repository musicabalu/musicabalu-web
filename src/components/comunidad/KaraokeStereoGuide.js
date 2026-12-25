import styles from './KaraokeStereoGuide.module.css';

export default function KaraokeStereoGuide() {
  return (
    <section className={styles.guideCard} aria-label="Cómo aprovechar los karaokes de Musicabalú">
      <div className={styles.intro}>
        <span className={styles.badge}>🎤 Canta con tu propia voz</span>
        <h2 className={styles.title}>Pensados para que te aprendas las melodías y las cantes en vivo</h2>
        <p className={styles.subtitle}>
          Poner la música en casa y jugar con ella está genial, pero siempre que te sientas cómodo,{' '}
          <strong>tu propia voz en vivo es lo más valioso para tu peque</strong>. Aquí tienes audios
          especiales con acompañamiento y melodía para aprender cada canción poco a poco y cantarla
          en cualquier momento.
        </p>
      </div>

      <div className={styles.stereoBox}>
        <div className={styles.stereoHeader}>
          <span>🎧</span>
          <span>Truco con auriculares: cada oído tiene una función</span>
        </div>

        <div className={styles.stereoGrid}>
          {/* Oído Izquierdo */}
          <div className={`${styles.channelCard} ${styles.channelLeft}`}>
            <div className={styles.channelTop}>
              <span className={`${styles.earTag} ${styles.earTagLeft}`}>L</span>
              <span className={`${styles.earLabel} ${styles.earLabelLeft}`}>Oído izquierdo</span>
            </div>
            <p className={styles.channelRole}>🎸 Acompañamiento</p>
            <p className={styles.channelInstrument}>Normalmente con guitarra</p>
            <p className={styles.channelTip}>
              Quítate el auricular derecho si quieres probarte a cantar solo con el acompañamiento.
            </p>
          </div>

          {/* Ilustración SVG Auriculares Estéreo */}
          <div className={styles.headphonesWrap} aria-hidden="true">
            <svg
              width="148"
              height="120"
              viewBox="0 0 148 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Ondas izquierda (Cyan) */}
              <path
                d="M19 62C15 67 15 79 19 84"
                stroke="#00B2E3"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.9"
              />
              <path
                d="M11 56C5 64 5 82 11 90"
                stroke="#00B2E3"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* Ondas derecha (Rosa) */}
              <path
                d="M129 62C133 67 133 79 129 84"
                stroke="#F4436C"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.9"
              />
              <path
                d="M137 56C143 64 143 82 137 90"
                stroke="#F4436C"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* Diadema */}
              <path
                d="M34 62V54C34 31.9086 51.9086 14 74 14C96.0914 14 114 31.9086 114 54V62"
                stroke="#2C3333"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Almohadilla superior */}
              <path
                d="M57 17.5C62.2 15.2 67.9 14 74 14C80.1 14 85.8 15.2 91 17.5"
                stroke="#FED65E"
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Copa izquierda (Cyan - L) */}
              <rect x="24" y="54" width="22" height="38" rx="11" fill="#00B2E3" />
              <rect x="42" y="59" width="7" height="28" rx="3.5" fill="#2C3333" />
              <text
                x="35"
                y="78"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14"
                fontWeight="800"
                fontFamily="Quicksand, sans-serif"
              >
                L
              </text>

              {/* Copa derecha (Rosa - R) */}
              <rect x="102" y="54" width="22" height="38" rx="11" fill="#F4436C" />
              <rect x="99" y="59" width="7" height="28" rx="3.5" fill="#2C3333" />
              <text
                x="113"
                y="78"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14"
                fontWeight="800"
                fontFamily="Quicksand, sans-serif"
              >
                R
              </text>

              {/* Nota musical central */}
              <circle cx="71" cy="76" r="5" fill="#2C3333" opacity="0.16" />
              <path
                d="M75 76V57L86 54V71"
                stroke="#2C3333"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.22"
              />
              <circle cx="82" cy="72" r="5" fill="#2C3333" opacity="0.16" />

              {/* Etiquetas inferiores sutiles */}
              <text
                x="35"
                y="108"
                textAnchor="middle"
                fill="#0369A1"
                fontSize="11"
                fontWeight="700"
                fontFamily="Quicksand, sans-serif"
              >
                Guitarra
              </text>
              <text
                x="113"
                y="108"
                textAnchor="middle"
                fill="#BE123C"
                fontSize="11"
                fontWeight="700"
                fontFamily="Quicksand, sans-serif"
              >
                Piano
              </text>
            </svg>
          </div>

          {/* Oído Derecho */}
          <div className={`${styles.channelCard} ${styles.channelRight}`}>
            <div className={styles.channelTop}>
              <span className={`${styles.earTag} ${styles.earTagRight}`}>R</span>
              <span className={`${styles.earLabel} ${styles.earLabelRight}`}>Oído derecho</span>
            </div>
            <p className={styles.channelRole}>🎹 Melodía</p>
            <p className={styles.channelInstrument}>Normalmente con piano</p>
            <p className={styles.channelTip}>
              Escucha solo el auricular derecho cuando quieras terminar de aclarar la melodía.
            </p>
          </div>
        </div>

        <div className={styles.footerTip}>
          💡 <strong>Tip práctico:</strong> Empieza escuchando los dos auriculares a la vez; cuando la
          melodía te resulte familiar, quítate el derecho y canta solo con la guitarra.
        </div>
      </div>
    </section>
  );
}
