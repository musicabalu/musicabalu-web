import React, { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClearCartOnSuccess from "./ClearCartOnSuccess";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "¡Gracias por tu compra! | Musicabalú",
  description: "Confirmación de compra en la tienda de Musicabalú.",
  robots: "noindex, nofollow",
};

export default async function TiendaGraciasPage({ searchParams }) {
  const params = await searchParams;
  const orderType = params?.type || "gift_box";
  const isGiftOnly = orderType === "gift";
  const isMixed = orderType === "mixed";
  const isSubscription = orderType === "subscription";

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
          <span style={{ fontSize: "3.5rem", display: "block", marginBottom: "16px" }}>
            {isSubscription ? "🎵" : "🎁"}
          </span>
          
          <h1 style={{ color: "var(--color-dark)", fontSize: "clamp(1.8rem, 4vw, 2.3rem)", margin: "0 0 12px 0", fontFamily: "var(--font-heading)", fontWeight: "900" }}>
            ¡Muchas gracias por tu compra!
          </h1>
          
          <p style={{ color: "#475569", fontSize: "1.1rem", lineHeight: "1.6", margin: "0 auto 28px auto", maxWidth: "520px" }}>
            {isGiftOnly
              ? <>Tu <strong>Tarjeta Regalo Anual de Musicabalú</strong> se ha procesado correctamente. ¡Qué ilusión nos hace que regales música en familia!</>
              : isSubscription
                ? <>¡Bienvenido/a a la <strong>Comunidad Musicabalú</strong>! Tu suscripción ya está activa.</>
                : <>Hemos recibido tu pedido en <strong>Musicabalú</strong> correctamente. ¡Qué ilusión nos hace compartir este momento musical con vosotros!</>}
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
              <span>📬</span>
              <span>
                {isGiftOnly
                  ? "Te hemos enviado tu Vale Regalo por email"
                  : isMixed
                    ? "Te hemos enviado tu confirmación y tu Vale Regalo por email"
                    : "Te hemos enviado un email de confirmación"}
              </span>
            </div>
            <p style={{ margin: "0 0 10px 0", color: "#334155", fontSize: "0.95rem", lineHeight: "1.55" }}>
              {isGiftOnly
                ? "En tu bandeja de entrada encontrarás el código único de activación junto con el vale en PDF (para imprimir) y en imagen PNG (para reenviar por WhatsApp)."
                : isSubscription
                  ? "Ya tienes acceso completo a todas las canciones, recitados, karaokes y píldoras en vídeo desde tu panel privado."
                  : "En tu bandeja de entrada encontrarás el comprobante de tu compra y todos los detalles de tu método de entrega seleccionado."}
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
              {isGiftOnly ? (
                <>
                  <li style={{ marginBottom: "6px" }}>
                    <strong>Regalo 100 % digital (sin envío ni recogida física):</strong> Puedes imprimir el vale PDF adjunto en el correo o reenviar la imagen PNG con el código de activación por WhatsApp.
                  </li>
                  <li style={{ marginBottom: "6px" }}>
                    <strong>Efecto sorpresa garantizado:</strong> La persona a la que se lo regales no recibirá ningún email nuestro; el año de acceso empezará a contar el día que active su código en <a href="/activar" style={{ color: "var(--color-cyan)", fontWeight: "bold" }}>musicabalu.com/activar</a>.
                  </li>
                  <li>
                    <strong>¿Alguna duda?</strong> Escríbenos a <a href="mailto:hola@musicabalu.com" style={{ color: "var(--color-cyan)", fontWeight: "bold" }}>hola@musicabalu.com</a> o por WhatsApp al <strong>633 715 302</strong>.
                  </li>
                </>
              ) : isSubscription ? (
                <>
                  <li style={{ marginBottom: "6px" }}>
                    <strong>Acceso inmediato:</strong> Entra en tu biblioteca para disfrutar de las canciones, recitados, karaokes y píldoras en vídeo.
                  </li>
                  <li>
                    <strong>¿Alguna duda?</strong> Escríbenos a <a href="mailto:hola@musicabalu.com" style={{ color: "var(--color-cyan)", fontWeight: "bold" }}>hola@musicabalu.com</a>.
                  </li>
                </>
              ) : (
                <>
                  <li style={{ marginBottom: "6px" }}>
                    <strong>Caja Regalo física:</strong> Prepararemos artesanalmente tu caja con los 6 instrumentos y la tarjeta dedicatoria con el código QR para acceder de por vida al reproductor web con las canciones y el recitado exclusivos.
                  </li>
                  {isMixed && (
                    <li style={{ marginBottom: "6px" }}>
                      <strong>Tarjeta Regalo Anual (digital):</strong> Recibirás además un correo aparte con tu código único de activación y el vale en PDF/PNG para regalar.
                    </li>
                  )}
                  <li>
                    <strong>Punto acordado en Murcia / Dudas:</strong> Si tienes cualquier duda o necesitas coordinar la entrega, puedes escribirnos a <a href="mailto:hola@musicabalu.com" style={{ color: "var(--color-cyan)", fontWeight: "bold" }}>hola@musicabalu.com</a> o por WhatsApp al <strong>633 715 302</strong>.
                  </li>
                </>
              )}
            </ul>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
            <Link
              href={isSubscription ? "/comunidad/canciones" : "/tienda"}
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
              {isSubscription ? "Ir a mi Biblioteca Musicabalú 🎵" : "Volver a la tienda"}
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
