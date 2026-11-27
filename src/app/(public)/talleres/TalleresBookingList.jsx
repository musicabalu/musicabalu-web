"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getWorkshopCapacity } from "@/lib/workshopCapacity";

function calculateAgeInMonths(birthDateStr) {
  if (!birthDateStr) return null;
  const birth = new Date(birthDateStr);
  if (isNaN(birth.getTime())) return null;

  const today = new Date();
  if (birth > today) return -1; // Futuro

  let m = (today.getFullYear() - birth.getFullYear()) * 12;
  m -= birth.getMonth();
  m += today.getMonth();
  if (today.getDate() < birth.getDate()) {
    m -= 1;
  }
  return m;
}

export default function TalleresBookingList({ workshops = [], countByWorkshopId = {} }) {
  const searchParams = useSearchParams();
  const [selectedWorkshop, setSelectedWorkshop] = useState(null);

  // Form states
  const [adultName, setAdultName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [childName, setChildName] = useState("");
  const [childBirthDate, setChildBirthDate] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date();
  const maxBirthDate = today.toISOString().split("T")[0];
  const minBirthDateObj = new Date(today.getFullYear() - 3, today.getMonth(), today.getDate());
  const minBirthDate = minBirthDateObj.toISOString().split("T")[0];

  // Si viene con ?taller=ID en la URL, preseleccionar
  useEffect(() => {
    const preId = searchParams.get("taller");
    if (preId) {
      const match = workshops.find((w) => w.id === preId);
      if (match) setSelectedWorkshop(match);
    }
  }, [searchParams, workshops]);

  const ageMonths = calculateAgeInMonths(childBirthDate);
  const isTooOld = ageMonths !== null && ageMonths > 36;
  const isFuture = ageMonths !== null && ageMonths < 0;

  const handleOpenModal = (workshop) => {
    setSelectedWorkshop(workshop);
    setError("");
  };

  const handleCloseModal = () => {
    setSelectedWorkshop(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!adultName || !phone || !email || !childName || !childBirthDate) {
      setError("Por favor, rellena todos los campos obligatorios.");
      return;
    }

    if (isTooOld) {
      setError("Este taller está diseñado exclusivamente para peques de 0 a 36 meses (hasta 3 años).");
      return;
    }

    if (isFuture) {
      setError("La fecha de nacimiento no puede ser en el futuro.");
      return;
    }

    if (!acceptedTerms) {
      setError("Debes aceptar las normas del aula y la política de privacidad para continuar.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/workshop-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workshopId: selectedWorkshop.id,
          adultName,
          phone,
          email,
          childName,
          childBirthDate,
          acceptedTerms,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Error al preparar la pasarela de pago.");
      }

      // Redirigir a la pasarela de pago segura de Stripe
      window.location.href = data.checkoutUrl;
    } catch (err) {
      console.error(err);
      setError(err.message || "Error al conectar con la pasarela. Inténtalo de nuevo.");
      setLoading(false);
    }
  };

  return (
    <div>
      {workshops.length === 0 ? (
        <p style={{ margin: "0 0 20px 0", color: "#64748b", fontStyle: "italic", textAlign: "center" }}>
          Ahora mismo no hay talleres programados. Síguenos en Instagram para enterarte de los próximos.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "560px", margin: "0 auto 32px auto" }}>
          {workshops.map((w) => {
            const parts = (w.dateText || "").split("|").map((s) => s.trim());
            const schedulePart = parts[0] || w.dateText;
            const addressPart = parts[1] || null;
            const capacity = getWorkshopCapacity(w);
            const soldCount = countByWorkshopId[w.id] || 0;
            const isFull = w.isSoldOut || soldCount >= capacity;
            const remainingSpots = Math.max(0, capacity - soldCount);

            if (isFull) {
              return (
                <a
                  key={w.id}
                  href={`https://wa.me/34633715302?text=Hola%20Musicabalú,%20quería%20apuntarme%20a%20la%20lista%20de%20espera%20del%20taller%20${encodeURIComponent(w.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "#f1f5f9",
                    color: "#64748b",
                    padding: "18px 20px",
                    borderRadius: "14px",
                    textDecoration: "none",
                    border: "2px dashed #cbd5e1",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontWeight: "800", fontSize: "1.12rem", marginBottom: "6px", textDecoration: "line-through", color: "#94a3b8" }}>
                    {w.title}
                  </span>
                  <span style={{ fontSize: "0.95rem", marginBottom: addressPart ? "4px" : "10px", color: "#94a3b8" }}>
                    🗓️ {schedulePart}
                  </span>
                  {addressPart && (
                    <span style={{ fontSize: "0.88rem", marginBottom: "10px", color: "#94a3b8" }}>
                      {addressPart}
                    </span>
                  )}
                  <span style={{ backgroundColor: "#e2e8f0", color: "#475569", padding: "5px 14px", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "bold" }}>
                    Taller Completo - Apuntarse a la lista de espera
                  </span>
                </a>
              );
            }

            return (
              <div
                key={w.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "var(--color-cyan, #00B2E3)",
                  color: "white",
                  padding: "20px 22px",
                  borderRadius: "16px",
                  boxShadow: "0 6px 18px rgba(0, 178, 227, 0.22)",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <span style={{ fontWeight: "800", fontSize: "1.2rem", marginBottom: "6px" }}>
                  {w.title}
                </span>
                <span style={{ fontSize: "0.96rem", fontWeight: "600", marginBottom: addressPart ? "4px" : "10px" }}>
                  🗓️ {schedulePart}
                </span>
                {addressPart && (
                  <span style={{ fontSize: "0.88rem", opacity: "0.95", marginBottom: "12px" }}>
                    {addressPart}
                  </span>
                )}

                {remainingSpots <= 3 ? (
                  <span
                    style={{
                      backgroundColor: "#fee2e2",
                      color: "#991b1b",
                      border: "1.5px solid #f87171",
                      padding: "3px 12px",
                      borderRadius: "999px",
                      fontSize: "0.82rem",
                      fontWeight: "800",
                      marginBottom: "10px",
                    }}
                  >
                    🔴 {remainingSpots === 1 ? "Queda 1 última plaza" : `Quedan solo ${remainingSpots} plazas`}
                  </span>
                ) : remainingSpots <= 5 ? (
                  <span
                    style={{
                      backgroundColor: "#fef3c7",
                      color: "#92400e",
                      border: "1.5px solid #fbbf24",
                      padding: "3px 12px",
                      borderRadius: "999px",
                      fontSize: "0.82rem",
                      fontWeight: "800",
                      marginBottom: "10px",
                    }}
                  >
                    🟡 Quedan {remainingSpots} plazas
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => handleOpenModal(w)}
                  style={{
                    backgroundColor: "white",
                    color: "var(--color-dark, #0f172a)",
                    border: "none",
                    padding: "10px 22px",
                    borderRadius: "999px",
                    fontSize: "0.95rem",
                    fontWeight: "800",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    transition: "transform 0.15s ease",
                  }}
                >
                  Reservar plaza (20 €) →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL DE RESERVA CON VALIDACIÓN ESTRICTA DE EDAD */}
      {selectedWorkshop && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "16px",
            overflowY: "auto",
          }}
          onClick={handleCloseModal}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "20px",
              maxWidth: "540px",
              width: "100%",
              padding: "28px 24px",
              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
              position: "relative",
              maxHeight: "92vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón cerrar */}
            <button
              onClick={handleCloseModal}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                fontSize: "1.1rem",
                cursor: "pointer",
                color: "#64748b",
              }}
            >
              ✕
            </button>

            {/* Cabecera del modal */}
            <div style={{ marginBottom: "16px" }}>
              <span
                style={{
                  backgroundColor: "#e0f2fe",
                  color: "#0284c7",
                  fontSize: "0.78rem",
                  fontWeight: "800",
                  padding: "3px 10px",
                  borderRadius: "999px",
                  textTransform: "uppercase",
                }}
              >
                Inscripción de Taller
              </span>
              <h3
                style={{
                  margin: "8px 0 4px 0",
                  fontSize: "1.3rem",
                  fontWeight: "900",
                  color: "#0f172a",
                }}
              >
                {selectedWorkshop.title}
              </h3>
              <p style={{ margin: 0, fontSize: "0.9rem", color: "#64748b" }}>
                🗓️ {selectedWorkshop.dateText}
              </p>
            </div>

            {/* Aviso estricto de edad */}
            <div
              style={{
                backgroundColor: "#fffbeb",
                border: "1.5px solid #fde68a",
                borderRadius: "12px",
                padding: "12px 14px",
                marginBottom: "20px",
                fontSize: "0.88rem",
                color: "#92400e",
                lineHeight: "1.45",
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>👶</span>
              <div>
                <strong>Requisito de edad:</strong> Este taller está diseñado exclusivamente para peques de{" "}
                <strong>0 a 36 meses</strong> (hasta 3 años) acompañados por un adulto.
              </div>
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: "#fef2f2",
                  border: "1.5px solid #fecaca",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  color: "#991b1b",
                  fontSize: "0.88rem",
                  marginBottom: "16px",
                  lineHeight: "1.45",
                }}
              >
                ⚠️ {error}
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {/* Adulto */}
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "700", color: "#334155", marginBottom: "4px" }}>
                    Nombre del adulto acompañante *
                  </label>
                  <input
                    type="text"
                    required
                    value={adultName}
                    onChange={(e) => setAdultName(e.target.value)}
                    placeholder="Ej. Carmen López"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.92rem",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                {/* Teléfono y Email */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "700", color: "#334155", marginBottom: "4px" }}>
                      Teléfono móvil *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="654 321 987"
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        border: "1.5px solid #cbd5e1",
                        fontSize: "0.92rem",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "700", color: "#334155", marginBottom: "4px" }}>
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        border: "1.5px solid #cbd5e1",
                        fontSize: "0.92rem",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>

                {/* Datos del peque con VALIDACIÓN DE EDAD */}
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "14px",
                  }}
                >
                  <div style={{ fontWeight: "800", fontSize: "0.9rem", color: "#0f172a", marginBottom: "10px" }}>
                    👶 Datos del peque
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.83rem", fontWeight: "700", color: "#475569", marginBottom: "4px" }}>
                        Nombre del peque *
                      </label>
                      <input
                        type="text"
                        required
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        placeholder="Ej. Mateo"
                        style={{
                          width: "100%",
                          padding: "9px 11px",
                          borderRadius: "8px",
                          border: "1.5px solid #cbd5e1",
                          fontSize: "0.9rem",
                          boxSizing: "border-box",
                          backgroundColor: "white",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.83rem", fontWeight: "700", color: "#475569", marginBottom: "4px" }}>
                        Fecha de nacimiento del peque * (0 a 36 meses)
                      </label>
                      <input
                        type="date"
                        required
                        value={childBirthDate}
                        max={maxBirthDate}
                        min={minBirthDate}
                        onChange={(e) => {
                          setChildBirthDate(e.target.value);
                          setError("");
                        }}
                        style={{
                          width: "100%",
                          padding: "9px 11px",
                          borderRadius: "8px",
                          border: isTooOld ? "2px solid #ef4444" : "1.5px solid #cbd5e1",
                          fontSize: "0.9rem",
                          boxSizing: "border-box",
                          backgroundColor: isTooOld ? "#fef2f2" : "white",
                        }}
                      />

                      {/* Feedback inmediato de la edad */}
                      {childBirthDate && !isTooOld && !isFuture && ageMonths !== null && (
                        <span style={{ fontSize: "0.8rem", color: "#16a34a", fontWeight: "700", display: "block", marginTop: "4px" }}>
                          ✓ Edad: {ageMonths} meses (Apto para el taller)
                        </span>
                      )}

                      {isTooOld && (
                        <div
                          style={{
                            marginTop: "8px",
                            padding: "8px 10px",
                            backgroundColor: "#fef2f2",
                            border: "1px solid #f87171",
                            borderRadius: "8px",
                            fontSize: "0.82rem",
                            color: "#991b1b",
                            lineHeight: "1.4",
                          }}
                        >
                          ⛔ <strong>Límite de edad superado ({ageMonths} meses):</strong> Las dinámicas de este taller están diseñadas específicamente para bebés y primera infancia hasta los 36 meses. Para niños mayores, consúltanos por nuestros grupos regulares de mayores de 3 años.
                        </div>
                      )}

                      {isFuture && (
                        <span style={{ fontSize: "0.8rem", color: "#dc2626", fontWeight: "700", display: "block", marginTop: "4px" }}>
                          ⚠️ La fecha no puede ser en el futuro.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Términos */}
                <label
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    fontSize: "0.82rem",
                    color: "#475569",
                    lineHeight: "1.4",
                    cursor: "pointer",
                    marginTop: "4px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    required
                    style={{ marginTop: "2px", accentColor: "#00B2E3" }}
                  />
                  <span>
                    He leído y acepto las{" "}
                    <Link href="/talleres" target="_blank" style={{ color: "#00B2E3", textDecoration: "underline" }}>
                      normas de funcionamiento del aula
                    </Link>{" "}
                    y la política de privacidad.
                  </span>
                </label>

                {/* Botón de envío */}
                <button
                  type="submit"
                  disabled={loading || isTooOld || isFuture || !acceptedTerms}
                  style={{
                    backgroundColor: isTooOld ? "#94a3b8" : "var(--color-cyan, #00B2E3)",
                    color: "white",
                    border: "none",
                    padding: "13px 20px",
                    borderRadius: "999px",
                    fontWeight: "800",
                    fontSize: "0.98rem",
                    cursor: isTooOld || loading ? "not-allowed" : "pointer",
                    boxShadow: isTooOld ? "none" : "0 4px 14px rgba(0, 178, 227, 0.35)",
                    marginTop: "8px",
                    transition: "all 0.2s ease",
                  }}
                >
                  {loading
                    ? "⏳ Conectando con Stripe..."
                    : isTooOld
                    ? "Límite de edad superado (Máx. 36 meses)"
                    : "💳 Ir al Pago Seguro con Tarjeta (20,00 €) →"}
                </button>

                <p style={{ margin: 0, textAlign: "center", fontSize: "0.78rem", color: "#94a3b8" }}>
                  🔒 Pago encriptado gestionado a través de Stripe. Entrada válida para un peque + un adulto.
                </p>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
