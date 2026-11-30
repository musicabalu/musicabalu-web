import React, { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClearCartOnSuccess from "./ClearCartOnSuccess";

export const metadata = {
  title: "¡Gracias por tu compra! | Musicabalú",
  description: "Confirmación de compra en la tienda de Musicabalú.",
  robots: "noindex, nofollow",
};

export default function TiendaGraciasPage() {
  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "var(--font-body)" }}>
      <ClearCartOnSuccess />
      <Header />

      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px 80px" }}>
        <div style={{
          maxWidth: "640px",
          width: "100%",
          backgroundColor: "white",
          borderRadius: "24px",
          padding: "48px 32px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
          border: "1px solid #e2e8f0",
          textAlign: "center"
        }}>
          <span style={{ fontSize: "3.5rem", display: "block", marginBottom: "16px" }}>🎁</span>
          
          <h1 style={{ color: "var(--color-dark)", fontSize: "clamp(1.8rem, 4vw, 2.3rem)", margin: "0 0 12px 0", fontFamily: "var(--font-heading)", fontWeight: "900" }}>
            ¡Muchas gracias por tu compra!
          </h1>
          
          <p style={{ color: "#475569", fontSize: "1.1rem", lineHeight: "1.6", margin: "0 auto 28px auto", maxWidth: "520px" }}>
            Hemos recibido tu pedido en <strong>Musicabalú</strong> correctamente. ¡Qué ilusión nos hace compartir este momento musical con vosotros!
          </p>

          <div style={{
            backgroundColor: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: "16px",
            padding: "20px 24px",
            textAlign: "left",
            marginBottom: "28px"
          }}>
            <div style={{ fontWeight: "800", color: "#166534", marginBottom: "8px", fontSize: "1.02rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>📬</span> Te hemos enviado un email de confirmación
            </div>
            <p style={{ margin: "0 0 10px 0", color: "#334155", fontSize: "0.95rem", lineHeight: "1.55" }}>
              En tu bandeja de entrada encontrarás el comprobante de tu compra y todos los detalles de tu método de entrega seleccionado.
            </p>
            <p style={{ margin: 0, color: "#15803d", fontSize: "0.85rem", fontWeight: "600" }}>
              💡 Si no lo ves en tu bandeja principal en un par de minutos, revisa tu carpeta de promociones o correo no deseado.
            </p>
          </div>

          <div style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "20px 24px",
            textAlign: "left",
            marginBottom: "32px",
            fontSize: "0.95rem",
            color: "#475569",
            lineHeight: "1.6"
          }}>
            <strong style={{ color: "#0f172a", display: "block", marginBottom: "6px" }}>
              ℹ️ Información sobre tu pedido:
            </strong>
            <ul style={{ margin: 0, paddingLeft: "20px" }}>
              <li style={{ marginBottom: "6px" }}>
                <strong>Caja Regalo física:</strong> Prepararemos artesanalmente tu caja con los 6 instrumentos y la tarjeta dedicatoria con el código QR para acceder de por vida al reproductor web con las canciones y el recitado exclusivos.
              </li>
              <li>
                <strong>Punto acordado en Murcia / Dudas:</strong> Si tienes cualquier duda o necesitas coordinar la entrega, puedes escribirnos a <a href="mailto:hola@musicabalu.com" style={{ color: "var(--color-cyan)", fontWeight: "bold" }}>hola@musicabalu.com</a> o por WhatsApp al <strong>633 715 302</strong>.
              </li>
            </ul>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
            <Link
              href="/tienda"
              style={{
                display: "inline-block",
                backgroundColor: "var(--color-cyan)",
                color: "white",
                fontWeight: "800",
                padding: "14px 34px",
                borderRadius: "999px",
                textDecoration: "none",
                fontSize: "1.02rem",
                boxShadow: "0 4px 14px rgba(0, 178, 227, 0.35)"
              }}
            >
              Volver a la tienda
            </Link>

            <Link
              href="/"
              style={{ color: "#64748b", textDecoration: "underline", fontSize: "0.92rem", marginTop: "4px" }}
            >
              Ir a la página principal de Musicabalú
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
