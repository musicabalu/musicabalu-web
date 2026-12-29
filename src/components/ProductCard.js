"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CAJA_REGALO_OUT_OF_STOCK } from "@/lib/storeStatus";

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
  const isPackageUnavailable = isPackage && CAJA_REGALO_OUT_OF_STOCK;
  const isSub = producto.isSubscription;
  const alreadySubscribed = producto.hasFullAccess && isSub && !isGift && !isPackage;

  const targetUrl = alreadySubscribed ? "/comunidad/canciones" : `/tienda/${producto.id}`;

  return (
    <Link href={targetUrl} style={{ textDecoration: 'none' }}>
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
          transform: hovered ? "translateY(-5px)" : "translateY(0)",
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
            ? "0 14px 32px rgba(0,0,0,0.08)"
            : "0 4px 16px rgba(0,0,0,0.03)",
          position: "relative"
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Etiqueta de tipo / estado */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          {alreadySubscribed ? (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: "#dcfce7",
              color: "#15803d",
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              ✅ Incluido en tu cuenta
            </span>
          ) : isPackageUnavailable ? (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: "#fef3c7",
              color: "#92400e",
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              ⏳ Temporalmente sin existencias
            </span>
          ) : isPackage ? (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: "#ffe4e6",
              color: "#be123c",
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              🎁 Caja física · Edición limitada
            </span>
          ) : isMensual ? (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: "rgba(0, 178, 227, 0.12)",
              color: "var(--color-cyan, #00B2E3)",
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              🎉 Oferta Fundadores
            </span>
          ) : isGift ? (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: "#fdf2f8",
              color: "#be185d",
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              🎁 Tarjeta Regalo · 1 Año
            </span>
          ) : isAnual ? (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: "#fef3c7",
              color: "#b45309",
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              ⭐ Máximo Ahorro
            </span>
          ) : (
            <span style={{
              padding: "4px 10px",
              borderRadius: "16px",
              backgroundColor: `${producto.color}22`,
              color: producto.color,
              fontSize: "0.78rem",
              fontWeight: "bold",
            }}>
              {producto.type}
            </span>
          )}
        </div>

        {/* Bloque visual / Imagen o icono destacado (135px uniforme para todos) */}
        <div style={{ 
          position: "relative", 
          width: "100%", 
          height: "135px", 
          borderRadius: "14px", 
          overflow: "hidden", 
          marginBottom: "12px", 
          backgroundColor: isPackage 
            ? "#f8fafc" 
            : isMensual 
              ? "rgba(0, 178, 227, 0.08)" 
              : isAnual 
                ? "#f0fdf4" 
                : isGift 
                  ? "#fdf2f8" 
                  : "#f8fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(0,0,0,0.04)"
        }}>
          {hasImages ? (
            <Image 
              src={mainImage} 
              alt={producto.name} 
              fill 
              style={{ 
                objectFit: isPackage ? "cover" : "contain", 
                padding: isPackage ? "0" : "18px",
                transition: "transform 0.25s ease",
                transform: hovered && !isPackage ? "scale(1.06)" : "scale(1)"
              }} 
              sizes="(max-width: 768px) 100vw, 300px" 
            />
          ) : (
            <span style={{ fontSize: "3.5rem" }}>
              {producto.emoji}
            </span>
          )}
        </div>

        <h2 style={{ fontSize: "1.15rem", color: "var(--color-dark)", marginBottom: "8px", fontFamily: "var(--font-heading)", fontWeight: "800", lineHeight: "1.3", minHeight: "2.8em" }}>
          {producto.name}
        </h2>

        {isPackage ? (
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            backgroundColor: "#fff1f2",
            border: "1px solid #fecdd3",
            padding: "4px 8px",
            borderRadius: "8px",
            fontSize: "0.76rem",
            color: "#9f1239",
            fontWeight: "700",
            marginBottom: "12px",
            alignSelf: "flex-start"
          }}>
            <span>📦</span>
            <span>6 instrumentos + 3 audios exclusivos + tarjeta QR</span>
          </div>
        ) : (isSub || isGift) ? (
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            backgroundColor: "#f8fafc",
            border: "1px solid #cbd5e1",
            padding: "4px 8px",
            borderRadius: "8px",
            fontSize: "0.76rem",
            color: "#1e293b",
            fontWeight: "700",
            marginBottom: "12px",
            alignSelf: "flex-start"
          }}>
            <span>🏡</span>
            <span>Licencia individual para uso familiar</span>
          </div>
        ) : null}

        <p style={{
          color: "var(--color-text-light)",
          fontSize: "0.85rem",
          lineHeight: "1.5",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          textOverflow: "ellipsis",
          minHeight: "4.5em",
          marginBottom: "16px",
        }}>
          {producto.description}
        </p>

        {/* Sección de Precio */}
        <div style={{ borderTop: "1px solid var(--color-border, #e2e8f0)", paddingTop: "14px", marginTop: "auto" }}>
          {alreadySubscribed ? (
            <div>
              <span style={{ fontSize: "1.15rem", fontWeight: "bold", color: "#16a34a" }}>
                Acceso Activo e Ilimitado
              </span>
              <span style={{ display: "block", fontSize: "0.78rem", color: "var(--color-text-light)", marginTop: "2px" }}>
                Disfruta de todas las canciones y píldoras
              </span>
            </div>
          ) : isMensual ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                <span style={{ fontSize: "1.05rem", color: "#94a3b8", textDecoration: "line-through" }}>5,90 €</span>
                <span style={{ fontSize: "1.9rem", fontWeight: "bold", color: "var(--color-dark)" }}>3,90 €</span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-text-light)" }}>/ mes</span>
              </div>
              <span style={{ display: "block", fontSize: "0.78rem", color: "var(--color-cyan, #00B2E3)", fontWeight: "bold", marginTop: "2px" }}>
                Precio congelado de por vida
              </span>
            </div>
          ) : isPackage ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                <span style={{ fontSize: "1.9rem", fontWeight: "bold", color: "var(--color-dark)" }}>29,90 €</span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-text-light)" }}>/ caja física</span>
              </div>
              <span style={{ display: "block", fontSize: "0.78rem", color: "#e11d48", fontWeight: "bold", marginTop: "2px" }}>
                Acceso de por vida a los audios incluidos
              </span>
            </div>
          ) : isGift ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                <span style={{ fontSize: "1.9rem", fontWeight: "bold", color: "#db2777" }}>39,00 €</span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-text-light)" }}>/ pago único</span>
              </div>
              <span style={{ display: "block", fontSize: "0.78rem", color: "#db2777", fontWeight: "bold", marginTop: "2px" }}>
                1 año completo · Sin renovaciones
              </span>
            </div>
          ) : isAnual ? (
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                <span style={{ fontSize: "1.9rem", fontWeight: "bold", color: "var(--color-dark)" }}>39,00 €</span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-text-light)" }}>/ año</span>
              </div>
              <span style={{ display: "block", fontSize: "0.78rem", color: "#16a34a", fontWeight: "bold", marginTop: "2px" }}>
                Equivale a 3,25 €/mes (Ahorras 2 meses)
              </span>
            </div>
          ) : (
            <div style={{ fontSize: "1.7rem", fontWeight: "bold", color: "var(--color-dark)" }}>
              {producto.price}
            </div>
          )}

          {/* Botón CTA dentro de la tarjeta */}
          <div style={{ marginTop: "14px" }}>
            <span
              className={`btn ${
                alreadySubscribed ? "btn-outline" :
                (isGift || isPackage) ? "btn-primary" :
                isMensual ? "btn-cyan" : "btn-dark"
              }`}
              style={{
                width: "100%",
                padding: "10px",
                display: "block",
                textAlign: "center",
                fontWeight: "bold",
                borderRadius: "24px",
                fontSize: "0.92rem",
                background: isPackageUnavailable
                  ? "#cbd5e1"
                  : isPackage 
                    ? "linear-gradient(135deg, #e11d48 0%, #be123c 100%)" 
                    : isGift 
                      ? "linear-gradient(135deg, #ec4899 0%, #db2777 100%)" 
                      : undefined,
                color: isPackageUnavailable ? "#475569" : (isGift || isPackage) ? "#fff" : undefined,
                border: (isGift || isPackage) ? "none" : undefined,
              }}
            >
              {alreadySubscribed ? "Ir a la Biblioteca 🎵" : isPackageUnavailable ? "Temporalmente sin existencias" : isPackage ? "Ver la Caja de Regalo 🎁 →" : isGift ? "Regalar Suscripción 🎁 →" : "Ver detalles →"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
