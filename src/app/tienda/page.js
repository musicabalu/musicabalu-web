import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PrismaClient } from "@prisma/client";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export default async function Tienda() {
  const session = await getServerSession(authOptions);
  let hasFullAccess = false;

  if (session?.user?.email) {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { enrollments: { where: { status: 'active' } } }
    });
    hasFullAccess = user?.hasActiveSub || (user?.enrollments && user.enrollments.length > 0) || user?.role === 'admin' || Boolean(user?.role?.includes('entorno_'));
  }

  const dbProducts = await prisma.product.findMany({
    where: { 
      isActive: true,
      NOT: { id: "sub_anual_empi" }
    },
  });

  const orderRank = {
    paquete_regalo: 1,
    sub_mensual: 2,
    sub_anual: 3,
    regala_musicabalu: 4,
  };

  dbProducts.sort((a, b) => (orderRank[a.id] || 99) - (orderRank[b.id] || 99));

  const formatPrice = (cents) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(cents / 100);

  const getColor = (type) => {
    if (type === "subscription") return "var(--color-cyan)";
    if (type === "gift") return "var(--color-pink)";
    if (type === "gift_box" || type === "physical") return "#e11d48";
    return "var(--color-text-light)";
  };

  const getLabel = (type) => {
    if (type === "subscription") return "Suscripción Digital";
    if (type === "gift") return "Tarjeta Regalo";
    if (type === "gift_box" || type === "physical") return "Caja Regalo Física";
    return "Material";
  };

  const productos = dbProducts.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description || "",
    price: formatPrice(p.price),
    rawPrice: p.price,
    type: getLabel(p.type),
    isSubscription: p.type === "subscription",
    emoji: p.imageUrl || "🎵",
    color: getColor(p.type),
    hasFullAccess,
  }));

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      <main style={{ flex: 1, padding: "40px 20px", maxWidth: "1320px", margin: "0 auto", width: "100%" }}>
        {/* Banner si el usuario ya tiene acceso completo */}
        {hasFullAccess && (
          <div style={{
            backgroundColor: "#f0fdf4",
            border: "2px solid #86efac",
            borderRadius: "20px",
            padding: "24px 30px",
            textAlign: "center",
            maxWidth: "750px",
            margin: "0 auto 35px",
            boxShadow: "0 4px 20px rgba(34, 197, 94, 0.12)"
          }}>
            <span style={{ fontSize: "2.4rem", display: "block", marginBottom: "8px" }}>🎉</span>
            <h2 style={{ color: "#166534", fontSize: "1.35rem", fontWeight: "800", marginBottom: "6px", fontFamily: "var(--font-heading)" }}>
              ¡Ya formas parte de la Comunidad Musicabalú!
            </h2>
            <p style={{ color: "#15803d", fontSize: "0.98rem", lineHeight: "1.5", margin: "0 0 18px" }}>
              Tu cuenta tiene acceso completo e ilimitado a todas nuestras canciones, recitados y píldoras en vídeo incluido con tus clases presenciales o tu suscripción activa.
            </p>
            <Link 
              href="/comunidad/canciones" 
              className="btn btn-cyan" 
              style={{ padding: "10px 26px", fontWeight: "700", textDecoration: "none", display: "inline-block" }}
            >
              Ir a mi Biblioteca de Canciones 🎵
            </Link>
          </div>
        )}

        <div style={{ textAlign: "center", marginBottom: "35px" }}>
          <h1 style={{ fontSize: "2.3rem", color: "var(--color-dark)", marginBottom: "8px", fontFamily: "var(--font-heading)", fontWeight: "800" }}>
            Tienda Musicabalú
          </h1>
          <p style={{ color: "var(--color-text-light)", fontSize: "1.05rem", maxWidth: "600px", margin: "0 auto" }}>
            Recursos musicales e instrumentos para crecer jugando en familia
          </p>
        </div>

        <div className="tienda-grid">
          {productos.map((producto) => (
            <ProductCard key={producto.id} producto={producto} />
          ))}
        </div>

        {/* Aviso de licencia para escuelas y centros educativos */}
        <div style={{
          marginTop: "50px",
          backgroundColor: "#f8fafc",
          border: "1.5px dashed #cbd5e1",
          borderRadius: "20px",
          padding: "26px 30px",
          textAlign: "center",
          maxWidth: "1320px",
          margin: "50px auto 0"
        }}>
          <h3 style={{ fontSize: "1.15rem", color: "var(--color-dark)", fontWeight: "700", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>
            🏫 ¿Perteneces a una Escuela Infantil, Colegio o Centro Educativo?
          </h3>
          <p style={{ color: "var(--color-text-light)", fontSize: "0.95rem", lineHeight: "1.6", maxWidth: "680px", margin: "0 auto 12px" }}>
            Las opciones anteriores disponen de <strong>licencia individual para uso familiar</strong>. Si te interesa incorporar la música y recursos de Musicabalú en las aulas de tu centro, el uso colectivo requiere una licencia especial. Escríbenos para solicitar una propuesta adaptada a tu equipo docente.
          </p>
          <a 
            href="mailto:hola@musicabalu.com?subject=Consulta%20Licencia%20para%20Centros%20Educativos" 
            style={{ 
              display: "inline-flex", 
              alignItems: "center", 
              gap: "6px", 
              color: "var(--color-cyan, #00B2E3)", 
              fontWeight: "700", 
              fontSize: "0.95rem", 
              textDecoration: "underline" 
            }}
          >
            Escríbenos a hola@musicabalu.com →
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
