"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { CAJA_REGALO_OUT_OF_STOCK } from "@/lib/storeStatus";

export default function ProductDetailClient({ product }) {
  const { addToCart } = useCart();
  const images = product.imageUrl ? product.imageUrl.split(",").map(s => s.trim()) : [];
  const hasImages = images.length > 0 && images[0].includes("/");
  const [activeImage, setActiveImage] = useState(0);
  const [zoomedImage, setZoomedImage] = useState(null);

  const getYouTubeId = (url) => {
    if (!url || typeof url !== 'string') return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : null;
  };

  const isMensual = product.id === 'sub_mensual';
  const isAnual = product.id === 'sub_anual';
  const isGift = product.id === 'regala_musicabalu' || product.type === 'gift';
  const isPackage = product.id === 'paquete_regalo' || product.type === 'gift_box';
  const isPackageUnavailable = isPackage && CAJA_REGALO_OUT_OF_STOCK;
  const isSub = product.type === "subscription";
  const alreadySubscribed = product.hasFullAccess && isSub && !isGift && !isPackage;

  const currentMedia = images[activeImage] || images[0];
  const currentVideoId = getYouTubeId(currentMedia);
  const isCurrentVideo = !!currentVideoId;

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "50px", alignItems: "start" }}>
        {/* Columna Izquierda: Galería de Imágenes y Vídeo */}
        <div>
          {isCurrentVideo ? (
            <div style={{ 
              width: "100%", 
              height: isPackage ? "420px" : "360px", 
              backgroundColor: "#000",
              borderRadius: "24px",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
              border: "2px solid rgba(225, 29, 72, 0.35)"
            }}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${currentVideoId}?autoplay=1&rel=0`}
                title="Vídeo presentación de la Caja Regalo Musicabalú"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                }}
              />
            </div>
          ) : (
            <div 
              onClick={() => {
                if (hasImages && !isCurrentVideo) {
                  setZoomedImage(currentMedia);
                }
              }}
              style={{ 
                width: "100%", 
                height: isPackage ? "420px" : "360px", 
                backgroundColor: isPackage ? "#fff1f2" : isGift ? "#fdf2f8" : isMensual ? "rgba(0, 178, 227, 0.08)" : "#fef3c7", 
                borderRadius: "24px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "8rem",
                boxShadow: "0 8px 30px rgba(0,0,0,0.06)",
                border: isPackage 
                  ? "2px solid rgba(225, 29, 72, 0.25)" 
                  : isGift 
                    ? "2px solid rgba(236, 72, 153, 0.25)" 
                    : isMensual 
                      ? "2px solid rgba(0, 178, 227, 0.2)" 
                      : "2px solid rgba(245, 158, 11, 0.2)",
                cursor: hasImages ? "zoom-in" : "default"
              }}
              title={hasImages ? "Haz clic para ampliar la foto" : ""}
            >
              {hasImages ? (
                <>
                  <Image 
                    src={currentMedia} 
                    alt={product.name} 
                    fill 
                    style={{ objectFit: isPackage ? "cover" : "contain", padding: isPackage ? "0" : "40px" }} 
                    sizes="(max-width: 768px) 100vw, 550px"
                    priority
                  />
                  <span style={{
                    position: "absolute",
                    bottom: "12px",
                    right: "12px",
                    backgroundColor: "rgba(0,0,0,0.55)",
                    color: "white",
                    fontSize: "0.75rem",
                    padding: "4px 10px",
                    borderRadius: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    backdropFilter: "blur(4px)"
                  }}>
                    🔍 Toca para ampliar
                  </span>
                </>
              ) : (
                product.imageUrl || (isGift || isPackage ? "🎁" : "✨")
              )}
            </div>
          )}

          {/* Miniaturas si hay múltiples fotos o vídeos */}
          {hasImages && images.length > 1 && (
            <div style={{ display: "flex", gap: "12px", marginTop: "14px", justifyContent: "center" }}>
              {images.map((img, idx) => {
                const imgVideoId = getYouTubeId(img);
                const isImgVideo = !!imgVideoId;
                const thumbSrc = isImgVideo 
                  ? "/imagenes/tienda/paquete_regalo_video_thumb.jpg" 
                  : img;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    style={{
                      position: "relative",
                      width: "82px",
                      height: "82px",
                      borderRadius: "16px",
                      overflow: "hidden",
                      border: activeImage === idx ? "3px solid #e11d48" : "2px solid #e2e8f0",
                      cursor: "pointer",
                      padding: 0,
                      backgroundColor: "#000",
                      boxShadow: activeImage === idx ? "0 4px 14px rgba(225, 29, 72, 0.25)" : "none",
                      transform: activeImage === idx ? "scale(1.04)" : "scale(1)",
                      transition: "all 0.15s ease",
                    }}
                    aria-label={isImgVideo ? "Ver vídeo demostración" : `Ver imagen ${idx + 1}`}
                  >
                    <Image src={thumbSrc} alt={isImgVideo ? "Vídeo demostración" : `Miniatura ${idx + 1}`} fill style={{ objectFit: "cover" }} />
                    {isImgVideo && (
                      <div style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.35)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "2px"
                      }}>
                        <div style={{
                          width: "26px",
                          height: "26px",
                          borderRadius: "50%",
                          backgroundColor: "#e11d48",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.75rem",
                          paddingLeft: "2px",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.4)"
                        }}>
                          ▶
                        </div>
                        <span style={{ color: "white", fontSize: "0.62rem", fontWeight: "800", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                          Vídeo
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna Derecha: Información y Compra */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Badge */}
          <div style={{ marginBottom: "15px" }}>
            {alreadySubscribed ? (
              <span style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "#dcfce7",
                color: "#15803d",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}>
                ✅ Ya tienes acceso activo
              </span>
            ) : isPackage ? (
              <span style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "#ffe4e6",
                color: "#be123c",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}>
                🎁 Caja Regalo física · Edición limitada
              </span>
            ) : isGift ? (
              <span style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "#fdf2f8",
                color: "#be185d",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}>
                🎁 Regalo Especial · 1 Año Completo
              </span>
            ) : isMensual ? (
              <span style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "rgba(0, 178, 227, 0.12)",
                color: "var(--color-cyan, #00B2E3)",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}>
                🎉 Oferta Especial Familias Fundadoras
              </span>
            ) : isAnual ? (
              <span style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "#fef3c7",
                color: "#b45309",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}>
                ⭐ Máximo Ahorro (2 meses gratis)
              </span>
            ) : (
              <span style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "var(--color-bg-alt)",
                color: "var(--color-dark)",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}>
                Producto Musicabalú
              </span>
            )}
          </div>

          <h1 style={{ fontSize: "2.2rem", color: "var(--color-dark)", marginBottom: "8px", fontFamily: "var(--font-heading)", fontWeight: "800", lineHeight: "1.25" }}>
            {product.name}
          </h1>

          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            backgroundColor: isPackage ? "#fff1f2" : "#f8fafc",
            border: isPackage ? "1.5px solid #fecdd3" : "1.5px solid #cbd5e1",
            padding: "6px 14px",
            borderRadius: "10px",
            fontSize: "0.88rem",
            color: isPackage ? "#9f1239" : "#1e293b",
            fontWeight: "700",
            marginBottom: "20px",
            alignSelf: "flex-start"
          }}>
            <span>{isPackage ? "📦" : "🏡"}</span>
            <span>{isPackage ? "6 instrumentos + 3 audios exclusivos con tarjeta QR" : "Licencia individual para uso familiar"}</span>
          </div>

          {/* Sección de Precio */}
          <div style={{ marginBottom: "25px" }}>
            {isPackage ? (
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                  <span style={{ fontSize: "2.8rem", fontWeight: "bold", color: "var(--color-dark)" }}>29,90 €</span>
                  <span style={{ fontSize: "1.2rem", color: "var(--color-text-light)" }}>la caja física</span>
                </div>
                <p style={{ margin: "6px 0 0", color: "#e11d48", fontWeight: "bold", fontSize: "0.95rem" }}>
                  🎁 Pago único sin suscripciones obligatorias ni renovaciones.
                </p>
                {!isPackageUnavailable && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "10px", fontSize: "0.88rem", color: "#64748b" }}>
                    <span>📍 <strong>¿Vives en Murcia?</strong> Escríbenos para acordar un punto de recogida.</span>
                    <span>🚚 <strong>Envío a domicilio:</strong> Toda España peninsular (+4,90 €).</span>
                  </div>
                )}
              </div>
            ) : isGift ? (
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                  <span style={{ fontSize: "2.8rem", fontWeight: "bold", color: "var(--color-dark)" }}>39,00 €</span>
                  <span style={{ fontSize: "1.2rem", color: "var(--color-text-light)" }}>/ pago único (1 año)</span>
                </div>
                <p style={{ margin: "6px 0 0", color: "#db2777", fontWeight: "bold", fontSize: "0.95rem" }}>
                  🎁 Pago único sin renovaciones. Recibes un vale imprimible con código para regalar.
                </p>
              </div>
            ) : isMensual ? (
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
                  <span style={{ fontSize: "1.4rem", color: "#94a3b8", textDecoration: "line-through" }}>5,90 €</span>
                  <span style={{ fontSize: "2.8rem", fontWeight: "bold", color: "var(--color-dark)" }}>3,90 €</span>
                  <span style={{ fontSize: "1.2rem", color: "var(--color-text-light)" }}>/ mes</span>
                </div>
                <p style={{ margin: "6px 0 0", color: "var(--color-cyan, #00B2E3)", fontWeight: "bold", fontSize: "0.95rem" }}>
                  🔒 Precio congelado para siempre mientras mantengas la suscripción.
                </p>
              </div>
            ) : isAnual ? (
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                  <span style={{ fontSize: "2.8rem", fontWeight: "bold", color: "var(--color-dark)" }}>39,00 €</span>
                  <span style={{ fontSize: "1.2rem", color: "var(--color-text-light)" }}>/ año</span>
                </div>
                <p style={{ margin: "6px 0 0", color: "#16a34a", fontWeight: "bold", fontSize: "0.95rem" }}>
                  ✨ Equivale a 3,25 €/mes (Ahorras más de 2 meses enteros).
                </p>
              </div>
            ) : (
              <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--color-dark)" }}>
                {product.formattedPrice}
              </div>
            )}
          </div>

          {/* Botón de Compra o Estado de Acceso */}
          {alreadySubscribed ? (
            <div style={{
              backgroundColor: "#f0fdf4",
              border: "2px solid #86efac",
              borderRadius: "18px",
              padding: "24px",
              textAlign: "center",
              marginBottom: "25px"
            }}>
              <p style={{ color: "#166534", fontWeight: "800", fontSize: "1.15rem", margin: "0 0 8px", fontFamily: "var(--font-heading)" }}>
                ✅ Ya tienes acceso completo a la Comunidad Musicabalú
              </p>
              <p style={{ color: "#15803d", fontSize: "0.95rem", lineHeight: "1.5", margin: "0 0 18px" }}>
                Tu cuenta ya tiene todas las canciones, recitados y píldoras incluidas con tus clases presenciales o tu suscripción activa.
              </p>
              <Link 
                href="/comunidad/canciones" 
                className="btn btn-cyan" 
                style={{ padding: "12px 28px", fontWeight: "bold", textDecoration: "none", display: "inline-block", borderRadius: "30px" }}
              >
                Ir a mis canciones 🎵
              </Link>
            </div>
          ) : isPackage ? (
            <div style={{ marginBottom: "25px" }}>
              {isPackageUnavailable ? (
                <div style={{
                  backgroundColor: "#fffbeb",
                  border: "2px solid #fcd34d",
                  borderRadius: "18px",
                  padding: "20px 22px",
                  textAlign: "center",
                  marginBottom: "14px"
                }}>
                  <div style={{ fontSize: "1.15rem", fontWeight: "800", color: "#92400e", marginBottom: "6px", fontFamily: "var(--font-heading)" }}>
                    ⏳ Temporalmente sin existencias
                  </div>
                  <p style={{ margin: "0 0 14px", fontSize: "0.92rem", color: "#78350f", lineHeight: "1.5" }}>
                    La Caja Regalo física no está disponible en estos momentos y volverá a estar a la venta muy pronto.
                  </p>
                  <button
                    type="button"
                    disabled
                    style={{
                      width: "100%",
                      padding: "14px",
                      fontSize: "1.05rem",
                      fontWeight: "800",
                      borderRadius: "30px",
                      backgroundColor: "#cbd5e1",
                      color: "#475569",
                      border: "none",
                      cursor: "not-allowed",
                    }}
                  >
                    Temporalmente sin existencias
                  </button>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => addToCart(product, 1, {})}
                    className="btn btn-primary"
                    style={{
                      width: "100%",
                      padding: "16px",
                      fontSize: "1.2rem",
                      fontWeight: "800",
                      borderRadius: "30px",
                      background: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      boxShadow: "0 4px 18px rgba(225, 29, 72, 0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px"
                    }}
                  >
                    <span>Añadir al carrito · 29,90 € 🎁</span>
                  </button>
                  <div style={{
                    marginTop: "12px",
                    padding: "12px 14px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "0.82rem",
                    color: "#475569",
                    lineHeight: "1.45"
                  }}>
                    <strong style={{ color: "#0f172a", display: "block", marginBottom: "4px" }}>
                      📦 Opciones de entrega (a elegir en el carrito o en el pago):
                    </strong>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span>• <strong>Recoger en clase (0 €):</strong> Para familias presenciales. Te la entregamos directamente en mano en tu próxima sesión (no hace falta ni que nos escribas).</span>
                      <span>• <strong>Murcia · Punto acordado (0 €):</strong> Por favor, escribe a <a href="mailto:hola@musicabalu.com" style={{ color: "#00B2E3", fontWeight: "bold" }}>hola@musicabalu.com</a> o al WhatsApp <a href="https://wa.me/34633715302" target="_blank" rel="noopener noreferrer" style={{ color: "#00B2E3", fontWeight: "bold" }}>633 715 302</a> para acordar un punto de recogida antes de realizar tu compra.</span>
                      <span>• <strong>Envío a domicilio (+4,90 €):</strong> Toda España peninsular (gratis a partir de 55 €).</span>
                    </div>
                  </div>
                </>
              )}

              {/* Sugerencia Cross-sell: Regala Musicabalú */}
              <div style={{
                marginTop: "16px",
                backgroundColor: "#fdf2f8",
                border: "1.5px dashed #f472b6",
                borderRadius: "14px",
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "1.8rem" }}>🎁</span>
                  <div>
                    <strong style={{ color: "#9d174d", fontSize: "0.86rem", display: "block" }}>
                      ¿Quieres hacer otro regalo a familiares o amigos?
                    </strong>
                    <span style={{ color: "#64748b", fontSize: "0.78rem", display: "block", lineHeight: "1.3" }}>
                      Añade <strong>Regala Musicabalú</strong> (39 € · 1 año sin renovaciones con vale imprimible al instante).
                    </span>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <Link
                    href="/tienda/regala_musicabalu"
                    style={{
                      padding: "8px 14px",
                      backgroundColor: "white",
                      color: "#db2777",
                      border: "1.5px solid #f472b6",
                      borderRadius: "20px",
                      fontSize: "0.8rem",
                      fontWeight: "700",
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                      display: "inline-block",
                      transition: "all 0.15s ease"
                    }}
                  >
                    Ver producto
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart({
                      id: 'regala_musicabalu',
                      name: 'Regala Musicabalú · Tarjeta Regalo Anual',
                      price: 3900,
                      type: 'gift',
                      imageUrl: '/logos/png/rosa-corazon-01.png'
                    }, 1, {})}
                    style={{
                      padding: "8px 14px",
                      backgroundColor: "#db2777",
                      color: "white",
                      border: "none",
                      borderRadius: "20px",
                      fontSize: "0.8rem",
                      fontWeight: "800",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      boxShadow: "0 2px 8px rgba(219, 39, 119, 0.25)"
                    }}
                  >
                    + Añadir (39 €)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ marginBottom: "25px" }}>
              <button 
                onClick={() => addToCart(product, 1, {})}
                className={isGift ? "btn btn-primary" : "btn btn-cyan"}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: "1.25rem",
                  fontWeight: "800",
                  borderRadius: "30px",
                  background: isGift ? "linear-gradient(135deg, #ec4899 0%, #db2777 100%)" : undefined,
                  color: isGift ? "#fff" : undefined,
                  border: "none",
                  cursor: "pointer",
                  boxShadow: isGift ? "0 4px 18px rgba(219, 39, 119, 0.35)" : "0 4px 18px rgba(0, 178, 227, 0.3)"
                }}
              >
                {isGift ? "Regalar Suscripción Anual 🎁" : "Suscribirme ahora ✨"}
              </button>
              <p style={{ textAlign: "center", color: "var(--color-text-light)", fontSize: "0.85rem", marginTop: "10px" }}>
                {isGift 
                  ? "Pago 100% seguro con Stripe · Recibirás al instante el vale imprimible con el código de regalo" 
                  : "Pago 100% seguro con Stripe · Cancela cuando quieras en 1 clic"}
              </p>
            </div>
          )}

          {/* Descripción detallada */}
          <div style={{ 
            backgroundColor: "white", 
            borderRadius: "18px", 
            padding: "26px", 
            border: "1.5px solid var(--color-border, #e2e8f0)",
            marginBottom: "25px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.03)"
          }}>
            <h3 style={{ fontSize: "1.2rem", color: "var(--color-dark)", marginBottom: "14px", fontFamily: "var(--font-heading)", fontWeight: "800" }}>
              {isPackage 
                ? "🎁 ¿Qué incluye la Caja Regalo de Musicabalú?" 
                : isGift 
                  ? "🎁 ¿Cómo funciona el regalo?" 
                  : "¿Qué incluye la suscripción?"}
            </h3>

            {isPackage ? (
              <div>
                <p style={{ color: "#334155", fontSize: "0.98rem", lineHeight: "1.65", marginBottom: "18px" }}>
                  Una experiencia musical y sensorial completa pensada para familias. Aúna el placer del objeto físico con música creada específicamente para interactuar con cada instrumento.
                </p>

                <h4 style={{ fontSize: "1rem", color: "#be123c", fontWeight: "800", marginBottom: "10px" }}>
                  📦 6 instrumentos seleccionados para manos pequeñas:
                </h4>
                <ul style={{ margin: "0 0 16px", paddingLeft: "20px", color: "var(--color-text)", fontSize: "0.95rem", lineHeight: "1.7" }}>
                  <li><strong>2 Pañuelos:</strong> Ligeros, translúcidos y de tacto suave para juegos de movimiento continuo, seguimiento visual y sorpresa.</li>
                  <li><strong>2 Huevos sonoros:</strong> Sonido dulce, tamaño ergonómico ideal para manos de bebé y marcaje de seguridad CE.</li>
                  <li><strong>2 Saquitos de psicomotricidad:</strong> Con peso equilibrado para estimulación táctil, propiocepción y juegos de equilibrio corporal.</li>
                  <li><strong>Tarjeta interior con código QR y dedicatoria:</strong> Con espacio manuscrito para escribir una dedicatoria y código QR para acceder al reproductor al instante.</li>
                </ul>

                <div style={{
                  backgroundColor: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  marginBottom: "20px",
                  fontSize: "0.86rem",
                  color: "#475569",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  lineHeight: "1.5"
                }}>
                  <span style={{ fontSize: "1.2rem", flexShrink: 0, marginTop: "-2px" }}>🎨</span>
                  <span>
                    <strong>Nota sobre los colores:</strong> Los pañuelos, huevos sonoros y saquitos vienen en colores alegres y variados. Cada caja se prepara de forma artesanal con combinaciones sorpresa (los colores no son seleccionables).
                  </span>
                </div>

                <h4 style={{ fontSize: "1rem", color: "#0284c7", fontWeight: "800", marginBottom: "10px" }}>
                  🎵 3 pistas musicales exclusivas compuestas para estos materiales:
                </h4>
                <ul style={{ margin: "0 0 10px", paddingLeft: "20px", color: "var(--color-text)", fontSize: "0.95rem", lineHeight: "1.7" }}>
                  <li><strong>Canción 1: «Mi saquito»</strong> (canción eólica con letra): El saquito cobra vida dando saltitos de conejito por el cuerpo o rodando como un cochecito haciendo <em>«Piii»</em>.</li>
                  <li><strong>Canción 2: «Pañuelo sonoro»</strong> (canción frigia sin letra): Invita a fluir con ondas suaves en el aire y contrastar con golpes verticales marcados.</li>
                  <li><strong>Recitado: «Con gracia y con salero»</strong> (métrica doble con letra): Propiocepción, balanceo corporal y exploración del pulso sonoro y silencioso.</li>
                  <li><strong>Bonus Comunidad:</strong> Acceso a canciones y píldoras en vídeo gratuitas de cortesía dentro de tu reproductor.</li>
                </ul>
              </div>
            ) : isGift ? (
              <ul style={{ margin: "0 0 16px", paddingLeft: "20px", color: "var(--color-text)", fontSize: "0.98rem", lineHeight: "1.7" }}>
                <li><strong>Efecto sorpresa 100% garantizado:</strong> La persona a la que le regales NO recibirá ningún correo electrónico ni notificación de nuestra parte hasta que tú decidas entregarle el vale.</li>
                <li><strong>Vale regalo listo para entregar:</strong> Tras completar el pago, recibirás de inmediato por email tu tarjeta/vale regalo en alta resolución (para imprimir en papel o reenviar por WhatsApp).</li>
                <li><strong>Licencia individual para uso familiar:</strong> Válida para que una familia disfrute de todo el contenido desde cualquier dispositivo durante 1 año completo desde la activación.</li>
                <li><strong>Activación fácil y sin prisas:</strong> El vale incluye un código único y las instrucciones para que la familia afortunada active su año cuando lo desee.</li>
                <li><strong>Acceso ilimitado durante 1 año:</strong> Todas nuestras canciones, recitados, píldoras pedagógicas en vídeo y nuevo contenido semanal.</li>
                <li><strong>Sin renovaciones automáticas:</strong> Es un pago único. No se le cobrará nada a ellos ni a ti al terminar el año.</li>
              </ul>
            ) : (
              <ul style={{ margin: "0 0 16px", paddingLeft: "20px", color: "var(--color-text)", fontSize: "0.98rem", lineHeight: "1.7" }}>
                <li><strong>Licencia individual:</strong> Para uso estrictamente familiar y doméstico en casa.</li>
                <li><strong>Repertorio completo:</strong> Más de 30 canciones y recitados en diversos modos y métricas.</li>
                <li><strong>Píldoras en vídeo:</strong> Explicaciones pedagógicas y consejos prácticos para jugar en casa.</li>
                <li><strong>Goteo semanal continuo:</strong> Cada semana incorporamos nuevos contenidos.</li>
                <li><strong>Acceso multidispositivo:</strong> Desde el móvil, tablet o cualquier ordenador en cualquier momento.</li>
              </ul>
            )}

            {!isPackage && (
              <p style={{ color: "var(--color-text-light)", fontSize: "0.95rem", lineHeight: "1.6", margin: 0, whiteSpace: "pre-wrap" }}>
                {product.description}
              </p>
            )}

            {!isPackage && (
              <div style={{
                marginTop: "20px",
                padding: "16px",
                backgroundColor: "#f8fafc",
                border: "1.5px dashed #cbd5e1",
                borderRadius: "12px",
                fontSize: "0.88rem",
                color: "var(--color-text-light)",
                lineHeight: "1.55"
              }}>
                🏫 <strong>¿Perteneces a una Escuela Infantil, Colegio o Centro Educativo?</strong><br />
                Los materiales y música de Musicabalú disponen de <strong>licencia para uso familiar</strong>. Si te interesa incorporar nuestros recursos en las aulas de tu centro, el uso colectivo requiere una propuesta institucional. Escríbenos a <a href="mailto:hola@musicabalu.com?subject=Consulta%20Licencia%20para%20Centros%20Educativos" style={{ color: "var(--color-cyan, #00B2E3)", fontWeight: "bold" }}>hola@musicabalu.com</a>.
              </div>
            )}
          </div>

          {isPackage && (
            <div style={{
              marginBottom: "16px",
              padding: "14px 16px",
              backgroundColor: "#f8fafc",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              fontSize: "0.82rem",
              color: "#64748b",
              lineHeight: "1.55"
            }}>
              <strong style={{ color: "#334155" }}>🔄 Política de devoluciones:</strong> Dispones de <strong>14 días naturales</strong> desde la recepción para devolver tu Caja Regalo, siempre que se encuentre completa, sin usar y con su embalaje/precinto original intacto (por motivos de higiene al ser material de uso infantil y por incluir tarjeta de acceso digital). Los gastos de envío de la devolución corren a cargo del comprador, salvo en caso de producto defectuoso o error en el envío. Más información en nuestro <Link href="/legal/aviso-legal" style={{ color: "var(--color-cyan, #00B2E3)", textDecoration: "underline" }}>Aviso Legal</Link>.
            </div>
          )}

          <div style={{
            padding: "16px",
            backgroundColor: "var(--color-bg-alt)",
            borderRadius: "12px",
            fontSize: "0.88rem",
            color: "var(--color-text-light)",
            textAlign: "center"
          }}>
            ¿Tienes alguna duda sobre la caja o el envío? Escríbenos con total confianza a <a href="mailto:hola@musicabalu.com" style={{ textDecoration: "underline", color: "var(--color-dark)", fontWeight: "bold" }}>hola@musicabalu.com</a>
          </div>
        </div>
      </div>

      {/* Modal / Lightbox de Foto Ampliada */}
      {zoomedImage && (
        <div 
          onClick={() => setZoomedImage(null)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            cursor: "zoom-out"
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            style={{
              position: "relative",
              maxWidth: "92vw",
              maxHeight: "92vh",
              width: "800px",
              height: "560px",
            }}
          >
            <Image 
              src={zoomedImage} 
              alt="Foto ampliada" 
              fill 
              style={{ objectFit: "contain" }} 
              sizes="92vw"
            />
            <button 
              type="button"
              onClick={() => setZoomedImage(null)}
              style={{
                position: "absolute",
                top: "-15px",
                right: "-15px",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                backgroundColor: "#ffffff",
                color: "#1e293b",
                border: "none",
                fontSize: "1.3rem",
                fontWeight: "bold",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 16px rgba(0,0,0,0.35)",
              }}
              aria-label="Cerrar foto ampliada"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
