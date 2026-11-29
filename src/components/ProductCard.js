"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function ProductCard({ producto }) {
  const [hovered, setHovered] = useState(false);

  // Parse images if it's a comma-separated string
  const images = producto.emoji ? producto.emoji.split(',').map(s => s.trim()) : [];
  const hasImages = images.length > 0 && images[0].includes('/');
  const mainImage = images[0];
  const hoverImage = images.length > 1 ? images[1] : mainImage;

  const isMensual = producto.id === 'sub_mensual';
  const isAnual = producto.id === 'sub_anual';
  const isGift = producto.id === 'regala_musicabalu';
  const isPackage = producto.id === 'paquete_regalo';
  const isSub = producto.isSubscription;
  const alreadySubscribed = producto.hasFullAccess && isSub && !isGift && !isPackage;

  const targetUrl = alreadySubscribed ? "/comunidad/canciones" : `/tienda/${producto.id}`;

  return (
    <Link href={targetUrl} style={{ textDecoration: 'none' }}>
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "24px",
          padding: "32px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
          transform: hovered ? "translateY(-6px)" : "translateY(0)",
          border: alreadySubscribed 
            ? "2px solid #86efac" 
            : isPackage
              ? "2px solid #fb7185"
              : isGift
                ? "2px solid var(--color-pink, #F4436C)"
                : isMensual 
                  ? "2px solid var(--color-cyan, #00B2E3)" 
                  : "1.5px solid var(--color-border, #e2e8f0)",
          boxShadow: hovered
            ? "0 16px 40px rgba(0,0,0,0.1)"
            : "0 8px 24px rgba(0,0,0,0.04)",
          position: "relative"
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Etiqueta de tipo / estado */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isPackage && hasImages ? "14px" : "20px" }}>
          {alreadySubscribed ? (
            <span style={{
              padding: "6px 14px",
              borderRadius: "20px",
              backgroundColor: "#dcfce7",
              color: "#15803d",
              fontSize: "0.85rem",
              fontWeight: "bold",
            }}>
              ✅ Incluido en tu cuenta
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
              🎁 Caja Física · Edición Limitada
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
              🎉 Oferta Fundadores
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
              🎁 Regalo · 1 Año Completo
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
              ⭐ Máximo Ahorro (Anual)
            </span>
          ) : (
            <span style={{
              padding: "6px 14px",
              borderRadius: "20px",
              backgroundColor: `${producto.color}22`,
              color: producto.color,
              fontSize: "0.85rem",
              fontWeight: "bold",
            }}>
              {producto.type}
            </span>
          )}

          {!isPackage && hasImages ? (
            <div style={{ position: "relative", width: "42px", height: "42px", flexShrink: 0 }}>
              <Image src={mainImage} alt={producto.name} fill style={{ objectFit: "contain" }} sizes="42px" />
            </div>
          ) : !isPackage ? (
            <span style={{ fontSize: "1.8rem" }}>
              {producto.emoji}
            </span>
          ) : null}
        </div>

        {isPackage && hasImages && (
          <div style={{ position: "relative", width: "100%", height: "200px", borderRadius: "16px", overflow: "hidden", marginBottom: "16px", backgroundColor: "#f8fafc" }}>
            <Image src={mainImage} alt={producto.name} fill style={{ objectFit: "cover" }} sizes="(max-width: 768px) 100vw, 360px" />
          </div>
        )}

        <h2 style={{ fontSize: "1.45rem", color: "var(--color-dark)", marginBottom: "8px", fontFamily: "var(--font-heading)", fontWeight: "800", lineHeight: "1.25" }}>
          {producto.name}
        </h2>

        {isPackage ? (
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            backgroundColor: "#fff1f2",
            border: "1.5px solid #fecdd3",
            padding: "6px 12px",
            borderRadius: "10px",
            fontSize: "0.83rem",
            color: "#9f1239",
            fontWeight: "700",
            marginBottom: "16px",
            alignSelf: "flex-start"
          }}>
            <span>📦</span>
            <span>6 Instrumentos + 3 Pistas Exclusivas + Tarjeta QR</span>
          </div>
        ) : (isSub || isGift) ? (
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            backgroundColor: "#f8fafc",
            border: "1.5px solid #cbd5e1",
            padding: "6px 12px",
            borderRadius: "10px",
            fontSize: "0.85rem",
            color: "#1e293b",
            fontWeight: "700",
            marginBottom: "16px",
            alignSelf: "flex-start"
          }}>
            <span>🏡</span>
            <span>Licencia individual para uso familiar</span>
          </div>
        ) : null}

        <p style={{
          color: "var(--color-text-light)",
          fontSize: "0.95rem",
          flex: 1,
          marginBottom: "24px",
          lineHeight: "1.6",
        }}>
          {producto.description}
        </p>

        {/* Sección de Precio */}
        <div style={{ borderTop: "1px solid var(--color-border, #e2e8f0)", paddingTop: "20px", marginTop: "auto" }}>
          {alreadySubscribed ? (
            <div>
              <span style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#16a34a" }}>
                Acceso Activo e Ilimitado
              </span>
              <span style={{ display: "block", fontSize: "0.85rem", color: "var(--color-text-light)", marginTop: "4px" }}>
                Disfruta de todas las canciones y píldoras
              </span>
            </div>
          ) : isMensual ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                <span style={{ fontSize: "1.2rem", color: "#94a3b8", textDecoration: "line-through" }}>5,90 €</span>
                <span style={{ fontSize: "2.3rem", fontWeight: "bold", color: "var(--color-dark)" }}>3,90 €</span>
                <span style={{ fontSize: "1rem", color: "var(--color-text-light)" }}>/ mes</span>
              </div>
              <span style={{ display: "block", fontSize: "0.85rem", color: "var(--color-cyan, #00B2E3)", fontWeight: "bold", marginTop: "4px" }}>
                Precio congelado de por vida
              </span>
            </div>
          ) : isPackage ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                <span style={{ fontSize: "2.3rem", fontWeight: "bold", color: "var(--color-dark)" }}>29,90 €</span>
                <span style={{ fontSize: "1rem", color: "var(--color-text-light)" }}>/ caja física</span>
              </div>
              <span style={{ display: "block", fontSize: "0.85rem", color: "#e11d48", fontWeight: "bold", marginTop: "4px" }}>
                Sin cuotas · Acceso de por vida
              </span>
            </div>
          ) : isGift ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                <span style={{ fontSize: "2.3rem", fontWeight: "bold", color: "#db2777" }}>39,00 €</span>
                <span style={{ fontSize: "1rem", color: "var(--color-text-light)" }}>/ pago único</span>
              </div>
              <span style={{ display: "block", fontSize: "0.85rem", color: "#db2777", fontWeight: "bold", marginTop: "4px" }}>
                1 año completo · Sin renovaciones
              </span>
            </div>
          ) : isAnual ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                <span style={{ fontSize: "2.3rem", fontWeight: "bold", color: "var(--color-dark)" }}>39,00 €</span>
                <span style={{ fontSize: "1rem", color: "var(--color-text-light)" }}>/ año</span>
              </div>
              <span style={{ display: "block", fontSize: "0.85rem", color: "#16a34a", fontWeight: "bold", marginTop: "4px" }}>
                Equivale a 3,25 €/mes (Ahorras 2 meses)
              </span>
            </div>
          ) : (
            <div style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-dark)" }}>
              {producto.price}
            </div>
          )}

          {/* Botón CTA dentro de la tarjeta */}
          <div style={{ marginTop: "18px" }}>
            <span
              className={`btn ${
                alreadySubscribed ? "btn-outline" :
                (isGift || isPackage) ? "btn-primary" :
                isMensual ? "btn-cyan" : "btn-dark"
              }`}
              style={{
                width: "100%",
                padding: "12px",
                display: "block",
                textAlign: "center",
                fontWeight: "bold",
                borderRadius: "30px",
                fontSize: "1rem",
                background: isPackage 
                  ? "linear-gradient(135deg, #e11d48 0%, #be123c 100%)" 
                  : isGift 
                    ? "linear-gradient(135deg, #ec4899 0%, #db2777 100%)" 
                    : undefined,
                color: (isGift || isPackage) ? "#fff" : undefined,
                border: (isGift || isPackage) ? "none" : undefined,
              }}
            >
              {alreadySubscribed ? "Ir a la Biblioteca 🎵" : isPackage ? "Ver la Caja de Regalo 🎁 →" : isGift ? "Regalar Suscripción 🎁 →" : "Ver detalles y suscribirme →"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
