import React from "react";
import Link from "next/link";
import Image from "next/image";
import { PrismaClient } from "@prisma/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Carousel from "@/components/Carousel";
import GoogleReviews from "@/components/GoogleReviews";
import { REVIEWS } from "@/data/reviews";
import { getWorkshopCapacity } from "@/lib/workshopCapacity";
import styles from "./talleres.module.css";

const prisma = new PrismaClient();

export const metadata = {
  title: "Talleres de Música para Bebés 0-3 años en Murcia | Musicabalú",
  description: "Sesiones puntuales de educación musical temprana en familia en Murcia. Basadas en la Teoría del Aprendizaje Musical (MLT) de Edwin Gordon. Grupos muy reducidos.",
  openGraph: {
    title: "Talleres de Música en Familia en Murcia | Musicabalú",
    description: "Una experiencia musical única para conectar y disfrutar con tu bebé (0 a 3 años). Grupos muy reducidos en Murcia.",
    url: "https://musicabalu.com/talleres",
    images: [
      {
        url: "https://musicabalu.com/imagenes/clases/foto%20clases%202.jpg",
        width: 1200,
        height: 630,
        alt: "Taller de música en familia Musicabalú en Murcia",
      },
    ],
    type: "website",
  },
};

export const revalidate = 0; // Fresh data on each visit

export default async function TalleresPage() {
  let activeWorkshops = [];
  let countByWorkshopId = {};

  try {
    activeWorkshops = await prisma.workshop.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    const workshopOrders = await prisma.order.findMany({
      where: {
        productType: "workshop",
        status: "completed",
      },
      select: { productId: true },
    });

    for (const o of workshopOrders) {
      countByWorkshopId[o.productId] = (countByWorkshopId[o.productId] || 0) + 1;
    }
  } catch (err) {
    console.error("Error cargando talleres en /talleres:", err);
  }

  return (
    <div className={styles.container}>
      <Header />

      <main className={styles.main}>
        {/* HERO MOTIVADOR */}
        <section className={styles.hero}>
          <span className={styles.badge}>
            👶 Para peques de 0 a 3 años · Acompañados de un adulto
          </span>
          <h1 className={styles.title}>
            Talleres de Música en Familia en Murcia
          </h1>
          <p className={styles.subtitle}>
            Una experiencia musical única de unos 40-45 minutos para conectar, disfrutar y aprender jugando en familia a través del lenguaje de la música.
          </p>

          <div className={styles.heroImageContainer}>
            <img
              src="/imagenes/clases/foto clases 2.jpg"
              alt="Taller de música en familia Musicabalú en Murcia"
              className={styles.heroImage}
            />
          </div>
        </section>

        {/* CONTENIDO PRINCIPAL */}
        <div className={styles.content}>
          {/* EXPLICACIÓN DE LA ACTIVIDAD */}
          <section className={styles.textContent}>
            <h2>¿Cómo es un taller de Musicabalú?</h2>
            <p className={styles.paragraph}>
              Nuestros talleres son sesiones vivenciales y puntuales de educación musical temprana inspiradas en la <strong>Teoría del Aprendizaje Musical (MLT) de Edwin Gordon</strong>. Es exactamente la misma esencia pedagógica y afectiva de nuestras clases presenciales regulares en Murcia, pero en un formato puntual perfecto para compartir un momento inolvidable en familia.
            </p>
            <p className={styles.paragraph}>
              Durante unos 40-45 minutos, los peques vivencian el lenguaje de la música de forma totalmente natural y espontánea, tal y como aprenden su lengua materna: a través de la escucha activa, melodías en diversos modos y recitados cantados en riguroso directo, el movimiento libre guiado y el juego compartido.
            </p>
            <p className={styles.paragraph}>
              Sin música grabada, sin pantallas y sin presiones: un ambiente relajado, seguro y respetuoso donde cada niño explora a su propio ritmo rodeado de estímulos musicales de la más alta calidad.
            </p>

            <div style={{ marginTop: "2.5rem" }}>
              <Carousel
                images={[
                  "/imagenes/clases/foto clases 1.jpg",
                  "/imagenes/clases/foto clases 2.jpg",
                  "/imagenes/clases/foto clases 3.jpg",
                  "/imagenes/clases/foto clases 4.jpg",
                ]}
                altPrefix="Sesiones de música en familia en Musicabalú"
              />
            </div>
          </section>

          {/* VÍDEO REAL Y REDES */}
          <section className={styles.videoSection}>
            <h2>Así vivimos la música en clase</h2>
            <p style={{ color: "#64748b", fontSize: "1.05rem", marginTop: "-0.5rem", marginBottom: "1.8rem" }}>
              Echa un vistazo a un fragmento real de cómo interactuamos a través de la voz, el movimiento y el juego:
            </p>
            <div className={styles.videoWrapper}>
              <iframe
                src="https://www.youtube.com/embed/LLZF-6BB14U"
                title="Clase y Taller de música en familia Musicabalú"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className={styles.socialLinks}>
              <p>O mira más momentos y vídeos reales de nuestras sesiones en:</p>
              <div className={styles.socialButtons}>
                <a
                  href="https://www.instagram.com/tv/B5HxPENHIf7/?igsh=bXB6b2hvN3U0eGRi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtnInsta}
                >
                  Ver en Instagram
                </a>
                <a
                  href="https://www.facebook.com/watch/?v=544114412981060&ref=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtnFb}
                >
                  Ver en Facebook
                </a>
              </div>
            </div>
          </section>

          {/* INFORMACIÓN PRÁCTICA: DINÁMICA Y DÓNDE ESTAMOS */}
          <section className={styles.infoGrid}>
            <div className={styles.infoCard}>
              <h2>Dinámica y Grupos</h2>
              <ul className={styles.detailsList}>
                <li><strong>Grupos muy reducidos:</strong> Aforo estrictamente limitado para cuidar cada detalle y ofrecer un entorno que favorezca la sesión.</li>
                <li><strong>Bebés y peques de 0 a 3 años (0-36 meses):</strong> Actividades y materiales adaptados a su momento madurativo.</li>
                <li><strong>Acompañados de un adulto:</strong> Cada peque asiste con un adulto (mamá, papá o figura de referencia) que participa activamente.</li>
                <li><strong>Una sesión puntual (40-45 min):</strong> La duración idónea para respetar su ventana de atención natural sin fatiga.</li>
              </ul>
              <div className={styles.highlightNotice}>
                🎁 <strong>Acceso web de regalo:</strong> La inscripción a cualquier taller incluye acceso a nuestra plataforma online para seguir escuchando las canciones y recitados en casa.
              </div>
            </div>

            <div className={styles.infoCard}>
              <h2>¿Dónde se realizan?</h2>
              <p style={{ color: "#334155", lineHeight: "1.6", margin: "0 0 1rem 0" }}>
                Celebramos nuestros talleres en diferentes puntos de Murcia, siempre en instalaciones acondicionadas especialmente para la primera infancia (tatami, suelo cálido y espacio sin calzado).
              </p>
              <div className={styles.mapWrapper}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3145.260793455163!2d-1.1305068248636576!3d37.97104270083118!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd6379058e19716b%3A0x3acb35d1b3cc30c1!2sMusicabal%C3%BA!5e0!3m2!1ses!2suk!4v1787331250308!5m2!1ses!2suk"
                  width="100%"
                  height="220"
                  style={{ border: 0, display: "block" }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </section>

          {/* RESEÑAS REALES DE FAMILIAS */}
          <section className={styles.reviewsSection}>
            <GoogleReviews reviews={REVIEWS} variant="slider" />
          </section>

          {/* LISTADO DE TALLERES DISPONIBLES O AVISO DE PRÓXIMAS FECHAS */}
          <section id="proximos-talleres" className={styles.workshopsSection}>
            <div className={styles.workshopsHeader}>
              <h2>Inscripciones</h2>
              <p>
                {activeWorkshops.length > 0
                  ? "Selecciona tu sesión para consultar las normas del aula y formalizar tu plaza."
                  : "Ahora mismo no hay ningún taller disponible."}
              </p>
            </div>

            {activeWorkshops.length === 0 ? (
              <div className={styles.emptyWorkshopsCard}>
                <div className={styles.emptyIcon}>🗓️</div>
                <h3 className={styles.emptyTitle}>
                  Ahora mismo no hay ningún taller disponible
                </h3>
                <p className={styles.emptyText}>
                  Nuestros talleres de música en familia se programan en fechas puntuales durante el curso escolar. Al contar con aforos muy reducidos, las plazas suelen agotarse con rapidez una vez anunciadas.
                </p>
                <div className={styles.emptyActions}>
                  <a
                    href="https://wa.me/34633715302?text=Hola%20Musicabalú,%20me%20gustaría%20que%20me%20avisarais%20cuando%20programéis%20un%20nuevo%20taller%20de%20música%20en%20familia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.whatsappBtn}
                  >
                    <span>💬</span> Avisadme del próximo taller por WhatsApp
                  </a>

                  <p style={{ margin: "8px 0 0 0", color: "#64748b", fontSize: "0.95rem" }}>
                    ¿Buscas una actividad continua para venir cada semana?{" "}
                    <Link href="/presencial" className={styles.presencialLink}>
                      Conoce nuestras Clases Presenciales semanales en Murcia →
                    </Link>
                  </p>
                </div>
              </div>
            ) : (
              <div className={styles.workshopsGrid}>
                {activeWorkshops.map((w) => {
                  const parts = (w.dateText || "").split("|").map((s) => s.trim());
                  const schedulePart = parts[0] || w.dateText;
                  const addressPart = parts[1] || null;
                  const capacity = getWorkshopCapacity(w);
                  const soldCount = countByWorkshopId[w.id] || 0;
                  const isFull = w.isSoldOut || soldCount >= capacity;
                  const remainingSpots = Math.max(0, capacity - soldCount);

                  return (
                    <div key={w.id} className={styles.workshopCard}>
                      <div>
                        <h3 className={styles.workshopTitle}>{w.title}</h3>
                        <div className={styles.workshopDate}>
                          <span>🗓️</span> {schedulePart}
                        </div>
                        {addressPart && (
                          <div className={styles.workshopLocation}>
                            <span>📍</span> {addressPart}
                          </div>
                        )}

                        {isFull ? (
                          <span className={`${styles.spotsBadge} ${styles.spotsUrgent}`}>
                            🔒 Completo
                          </span>
                        ) : remainingSpots <= 3 ? (
                          <span className={`${styles.spotsBadge} ${styles.spotsUrgent}`}>
                            🔴 {remainingSpots === 1 ? "Última plaza disponible" : `Quedan solo ${remainingSpots} plazas`}
                          </span>
                        ) : remainingSpots <= 5 ? (
                          <span className={`${styles.spotsBadge} ${styles.spotsNormal}`}>
                            🟡 Quedan {remainingSpots} plazas
                          </span>
                        ) : (
                          <span className={`${styles.spotsBadge} ${styles.spotsAvailable}`}>
                            🟢 Plazas disponibles
                          </span>
                        )}
                      </div>

                      <div style={{ marginTop: "1.5rem" }}>
                        {isFull ? (
                          <a
                            href={`https://wa.me/34633715302?text=Hola%20Musicabalú,%20quería%20apuntarme%20a%20la%20lista%20de%20espera%20del%20taller%20${encodeURIComponent(w.title)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.soldOutBtn}
                          >
                            Taller Completo · Lista de espera
                          </a>
                        ) : (
                          <Link
                            href={`/talleres/reserva?taller=${w.id}`}
                            className={styles.bookBtn}
                          >
                            Reservar plaza →
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PROPUESTA PARA CENTROS Y ESCUELAS */}
            <div style={{
              marginTop: "2.5rem",
              backgroundColor: "#f0fdf4",
              border: "1.5px solid #bbf7d0",
              borderRadius: "18px",
              padding: "24px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "18px"
            }}>
              <div style={{ maxWidth: "620px" }}>
                <strong style={{ color: "#166534", fontSize: "1.08rem", display: "block", marginBottom: "6px" }}>
                  🏫 ¿Eres un centro y te gustaría ofrecer uno de nuestros talleres?
                </strong>
                <p style={{ margin: 0, color: "#334155", fontSize: "0.95rem", lineHeight: "1.55" }}>
                  Colaboramos con escuelas infantiles, colegios y centros educativos de Murcia llevando talleres vivenciales de educación musical temprana en familia.
                </p>
              </div>
              <a
                href="mailto:hola@musicabalu.com?subject=Propuesta%20de%20taller%20Musicabalú%20para%20centro"
                style={{
                  backgroundColor: "#16a34a",
                  color: "white",
                  fontWeight: "800",
                  padding: "11px 24px",
                  borderRadius: "999px",
                  textDecoration: "none",
                  fontSize: "0.95rem",
                  whiteSpace: "nowrap",
                  boxShadow: "0 2px 10px rgba(22, 163, 74, 0.25)"
                }}
              >
                Escríbenos →
              </a>
            </div>
          </section>
        </div>
      </main>

      <Footer />

      {/* Structured data SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            "name": "Musicabalú",
            "alternateName": "Musicabalu",
            "description": "Talleres y clases de educación musical temprana de 0 a 3 años en Murcia siguiendo la Teoría del Aprendizaje Musical (MLT) de Edwin Gordon.",
            "url": "https://musicabalu.com/talleres",
            "telephone": "+34633715302",
            "email": "hola@musicabalu.com",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "EMPI, Escuela Murciana de Primera Infancia",
              "addressLocality": "Murcia",
              "addressRegion": "Región de Murcia",
              "addressCountry": "ES"
            }
          })
        }}
      />
    </div>
  );
}
