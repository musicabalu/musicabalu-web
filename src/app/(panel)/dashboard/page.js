import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { PrismaClient } from "@prisma/client";
import Link from "next/link";
import PortalButton from "@/components/PortalButton";

const prisma = new PrismaClient();

export default async function DashboardPage({ searchParams }) {
  const params = await searchParams;
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { enrollments: true, orders: true },
  });

  const isPresential = user?.enrollments.some(e => e.status === 'active' || e.status === 'pending');
  const isSubExpired = user?.subExpiresAt && new Date(user.subExpiresAt) < new Date();
  const hasActiveSub = Boolean(user?.hasActiveSub && !isSubExpired);
  const isB2B = user?.role === 'educador' || Boolean(user?.role?.startsWith('educador_')) || user?.role === 'admin';
  const isEntornoOnly = Boolean(user?.role?.includes('entorno_')) && !isPresential;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      {/* Cabecera */}
      <div style={{ marginBottom: "40px", paddingBottom: "24px", borderBottom: "2px solid var(--color-border)" }}>
        {params?.success === 'true' && (
          <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #bbf7d0' }}>
            <strong style={{ fontSize: '1.1rem' }}>¡Compra completada con éxito! 🎉</strong><br/><br/>
            Acabamos de enviarte un email con la confirmación. Tu pedido aparecerá en tu historial de compras y, si has adquirido una suscripción, ya tienes acceso a los contenidos desbloqueados.
          </div>
        )}
        <p style={{ color: "var(--color-text-light)", marginBottom: "6px", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px" }}>
          {user?.role?.includes('entorno_') ? '🏫 Entorno Musicabalú en el Aula' : 'Panel personal'}
        </p>
        <h1 style={{ fontSize: "2rem", color: "var(--color-dark)" }}>
          Hola, {user.name || user.email.split("@")[0]} 👋
        </h1>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: "24px",
      }}>

        {user?.role === 'admin' ? (
          <>
            {/* 1. Comunidad Musicabalú (Admin) */}
            <Link href="/comunidad/mi-clase" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-pink)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  🧸 Comunidad Musicabalú
                </h2>
                <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  Acceso a todas las clases, canciones y recursos.
                </p>
              </section>
            </Link>

            {/* 1.5 Entorno Musicabalú en el Aula (Admin) */}
            <Link href="/comunidad/canciones" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-green)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  🏫 Entorno Musicabalú
                </h2>
                <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  Acceso de centros colaboradores (educadoras EMPI): canciones, recitados y píldoras.
                </p>
              </section>
            </Link>

            {/* 2. Mis Formaciones (Admin) */}
            <Link href="/formaciones/plataforma" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid #d97706", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  🎓 Mis Formaciones
                </h2>
                <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  Módulos y recursos para educadores.
                </p>
              </section>
            </Link>

            {/* 3. Administrador (Admin) */}
            <Link href="/admin" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-dark)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  ⚙️ Administrador
                </h2>
                <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  Panel de control, inscripciones y grupos.
                </p>
              </section>
            </Link>

            {/* 4. Estrategia y Hoja de Ruta Viva (Admin) */}
            <Link href="/admin/estrategia" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-green)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  🧭 Estrategia y Hoja de Ruta
                </h2>
                <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  Cuadro de mando en tiempo real, cronograma editable y plan maestro.
                </p>
              </section>
            </Link>
            
            {/* 6. Auditoría (Admin) */}
            <Link href="/admin/auditoria" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-text-light)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  🧹 Auditoría
                </h2>
                <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  Mantenimiento de bases de datos.
                </p>
              </section>
            </Link>
          </>
        ) : (
          <>
            {/* 1. Mi Clase (Solo presenciales) */}
            {isPresential && (
              <>
                <Link href="/comunidad/mi-clase" style={{ textDecoration: 'none' }}>
                  <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-green)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                    <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                      👩‍🏫 Mi Clase
                    </h2>
                    <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                      Información y pautas de tu grupo presencial.
                    </p>
                  </section>
                </Link>

                {/* 1.5 Calendario (Solo presenciales) */}
                <Link href="/comunidad/calendario" style={{ textDecoration: 'none' }}>
                  <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-yellow)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                    <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                      📅 Calendario
                    </h2>
                    <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                      Calendario escolar del curso actual.
                    </p>
                  </section>
                </Link>
              </>
            )}

            {/* Sección Comunidad (Pública para Freemium) */}
            <>
                {/* 2. Canciones */}
                <Link href="/comunidad/canciones" style={{ textDecoration: 'none' }}>
                  <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-pink)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                    <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", justifyContent: 'space-between', color: "var(--color-dark)" }}>
                      <span>🎵 Canciones</span>
                    </h2>
                    <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                      {isEntornoOnly
                        ? "Repertorio musical para cantar y disfrutar en el aula."
                        : "Música para cantar y bailar en familia."}
                    </p>
                  </section>
                </Link>

                {/* 3. Recitados */}
                <Link href="/comunidad/recitados" style={{ textDecoration: 'none' }}>
                  <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-cyan)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                    <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", justifyContent: 'space-between', color: "var(--color-dark)" }}>
                      <span>🗣️ Recitados</span>
                    </h2>
                    <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                      Juegos rítmicos y vocales sin melodía.
                    </p>
                  </section>
                </Link>

                {/* 3.5 Karaokes */}
                <Link href="/comunidad/karaokes" style={{ textDecoration: 'none' }}>
                  <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid #805ad5", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                    <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", justifyContent: 'space-between', color: "var(--color-dark)" }}>
                      <span>🎤 Karaokes</span>
                    </h2>
                    <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                      Aprende las melodías para cantarlas en vivo con tu propia voz.
                    </p>
                  </section>
                </Link>

                {/* 4. Píldoras y FAQs */}
                <Link href="/comunidad/pildoras" style={{ textDecoration: 'none' }}>
                  <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-yellow)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                    <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", justifyContent: 'space-between', color: "var(--color-dark)" }}>
                      <span>🎬 Píldoras</span>
                    </h2>
                    <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                      Respuestas rápidas y consejos prácticos.
                    </p>
                  </section>
                </Link>

                {/* 4.5 Guía de Aula colaborativa (Solo centros Entorno Musicabalú) */}
                {user?.role?.includes('entorno_') && (
                  <Link href="/comunidad/guia-aula" style={{ textDecoration: 'none' }}>
                    <section style={{ backgroundColor: "#f7fee7", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", border: "2px solid #aadb1e", borderLeft: "6px solid #84cc16", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                      <h2 style={{ fontSize: "1.22rem", margin: 0, display: "flex", alignItems: "center", justifyContent: 'space-between', color: "var(--color-dark)" }}>
                        <span>📝 Guía de Aula (2 min)</span>
                      </h2>
                      <p style={{ color: "#3f6212", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5", fontWeight: "500" }}>
                        Cuéntanos en qué momentos del día usas música para crear juntas vuestra guía de aula.
                      </p>
                    </section>
                  </Link>
                )}
              </>

            {/* 5. Formaciones (B2B) */}
            {isB2B && (
              <Link href="/formaciones/plataforma" style={{ textDecoration: 'none' }}>
                <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid #d97706", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                  <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                    🎓 Mis Formaciones
                  </h2>
                  <p style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                    Acceso a los módulos y recursos para educadores.
                  </p>
                </section>
              </Link>
            )}

            {/* 6. Historial de compras e inscripciones */}
            <Link href="/dashboard/compras" style={{ textDecoration: 'none' }}>
              <section style={{ backgroundColor: "white", padding: "28px", borderRadius: "16px", boxShadow: "var(--shadow-md)", borderLeft: "4px solid var(--color-text-light)", height: '100%', transition: 'transform 0.2s' }} className="hover-lift">
                <h2 style={{ fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "10px", color: "var(--color-dark)" }}>
                  📦 Mis Compras
                </h2>
                <div style={{ color: "var(--color-text-light)", marginTop: "12px", fontSize: "0.9rem", lineHeight: "1.5" }}>
                  {user.orders.length > 0 || user.enrollments.length > 0 ? (
                    <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--color-dark)' }}>
                      {user.orders.length > 0 && <li>{user.orders.length} compra(s) en la tienda.</li>}
                      {user.enrollments.length > 0 && <li>{user.enrollments.length} inscripción(es) a clases.</li>}
                    </ul>
                  ) : (
                    <p style={{ margin: 0 }}>Consulta tus pedidos y detalles de inscripción.</p>
                  )}
                </div>
              </section>
            </Link>

            {/* 7. Gestión de suscripción Stripe (Solo para suscriptores digitales de pago) */}
            {user?.stripeId && hasActiveSub && !isPresential && (
              <PortalButton />
            )}

          </>
        )}
      </div>

      {/* Bloque de Ayuda y Soporte por Email */}
      <div style={{ marginTop: '40px', padding: '24px 28px', backgroundColor: 'white', borderRadius: '16px', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--color-dark)', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>💌</span> ¿Necesitas ayuda o tienes alguna duda?
          </h3>
          <p style={{ color: 'var(--color-text-light)', margin: 0, fontSize: '0.9rem', lineHeight: '1.5' }}>
            Escríbenos con total confianza a <strong style={{ color: 'var(--color-dark)' }}>hola@musicabalu.com</strong> y te responderemos en 24-48h laborables.
          </p>
        </div>
        <a 
          href="mailto:hola@musicabalu.com?subject=Consulta%20desde%20el%20Panel%20Musicabalú" 
          style={{ 
            backgroundColor: 'var(--color-cyan)', 
            color: 'white', 
            padding: '10px 22px', 
            borderRadius: '25px', 
            textDecoration: 'none', 
            fontWeight: 'bold', 
            fontSize: '0.92rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 8px rgba(0, 178, 227, 0.25)'
          }}
        >
          ✉️ Enviar un correo
        </a>
      </div>
    </div>
  );
}
