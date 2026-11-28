import Link from "next/link";
import Image from "next/image";

export const metadata = {
  title: "Paquete Regalo | Admin Musicabalú",
};

export default function PackagingAdminPage() {
  return (
    <div style={{ maxWidth: "1050px", margin: "0 auto", padding: "30px 20px" }}>
      {/* Navegación */}
      <div style={{ marginBottom: "20px" }}>
        <Link
          href="/admin"
          style={{
            color: "var(--color-cyan, #00B2E3)",
            fontWeight: "700",
            textDecoration: "none",
            fontSize: "0.95rem",
          }}
        >
          ← Volver al Panel de Control
        </Link>
      </div>

      {/* Cabecera */}
      <div style={{ marginBottom: "32px" }}>
        <div style={{ display: "inline-block", backgroundColor: "#e0f2fe", color: "#0369a1", fontWeight: "800", fontSize: "0.85rem", padding: "4px 12px", borderRadius: "999px", marginBottom: "8px" }}>
          📦 Producción Física & Estrategia Digital · Campaña Navidad
        </div>
        <h1 style={{ fontSize: "2.2rem", fontWeight: "900", color: "#0f172a", margin: "0 0 10px 0" }}>
          🎁 Paquete Regalo
        </h1>
        <p style={{ color: "#64748b", fontSize: "1.05rem", lineHeight: "1.6", margin: 0 }}>
          Estrategia completa de la caja de regalo física de Musicabalú: tarjeta con QR, contenido musical exclusivo (2 canciones + 1 recitado), landing de desbloqueo, manual de producción y escandallo real de costes.
        </p>
      </div>

      {/* Acceso Rápido a la Página de los Audios */}
      <div style={{
        backgroundColor: "#f0f9ff",
        border: "2px solid #bae6fd",
        borderRadius: "20px",
        padding: "22px 26px",
        marginBottom: "36px",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px"
      }}>
        <div>
          <span style={{ backgroundColor: "#0284c7", color: "white", fontSize: "0.75rem", fontWeight: "800", padding: "3px 10px", borderRadius: "999px", textTransform: "uppercase" }}>
            Página Pública en Producción
          </span>
          <h3 style={{ margin: "6px 0 4px 0", color: "#0369a1", fontSize: "1.25rem", fontWeight: "900" }}>
            Landing de Desbloqueo: <code style={{ fontSize: "1.05rem", backgroundColor: "white", padding: "2px 8px", borderRadius: "6px", border: "1px solid #7dd3fc" }}>/paquete-regalo</code>
          </h3>
          <p style={{ margin: 0, color: "#0c4a6e", fontSize: "0.9rem", lineHeight: "1.5" }}>
            La página a la que llega la familia al escanear el QR. Incluye bienvenida pedagógica, reproductor interactivo con las 3 pistas exclusivas más el repertorio gratuito de la Comunidad, y sugerencias de juego para cada instrumento.
          </p>
        </div>
        <Link
          href="/paquete-regalo"
          target="_blank"
          style={{
            backgroundColor: "#0284c7",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            fontWeight: "800",
            fontSize: "0.95rem",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 4px 12px rgba(2, 132, 199, 0.25)"
          }}
        >
          <span>Abrir Landing de la Caja</span>
          <span>↗</span>
        </Link>
      </div>

      {/* Estrategia Tarjeta Regalo + Audios + QR */}
      <div style={{
        backgroundColor: "white",
        borderRadius: "20px",
        padding: "28px",
        border: "1.5px solid #e2e8f0",
        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        marginBottom: "36px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
          <span style={{ fontSize: "1.8rem" }}>🎫</span>
          <div>
            <h2 style={{ fontSize: "1.4rem", fontWeight: "900", color: "#0f172a", margin: 0 }}>
              Estrategia de la Tarjeta Regalo: Modelo Plataforma / Embudo
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
              Cómo convertimos a los receptores del regalo en usuarios habituales de Musicabalú y la Tienda
            </p>
          </div>
        </div>

        <p style={{ fontSize: "0.98rem", color: "#334155", lineHeight: "1.65", marginBottom: "20px" }}>
          El regalo físico (la caja con los pañuelos, huevos y saquitos) suele comprarlo un abuelo, tío o amigo de la familia. <strong>Quien abre la caja no es quien la compró</strong>. Por tanto, la tarjeta regalo actúa como un <strong>&ldquo;Caballo de Troya&rdquo; de captación de leads de altísima calidad</strong> que entran a vivir la experiencia dentro de nuestra plataforma.
        </p>

        {/* Los 3 pasos del flujo */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px", marginBottom: "24px" }}>
          <div style={{ backgroundColor: "#f8fafc", padding: "18px", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span style={{ backgroundColor: "#00B2E3", color: "white", width: "24px", height: "24px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: "800" }}>1</span>
              <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>Escaneo del QR en la tarjeta</strong>
            </div>
            <p style={{ fontSize: "0.88rem", color: "#64748b", margin: 0, lineHeight: "1.5" }}>
              El código QR de la tarjeta lleva directamente a <code style={{ color: "#0369a1" }}>musicabalu.com/paquete-regalo</code>. Sin contraseñas complejas: introducen su <strong>Nombre y Email</strong> para acceder directamente al reproductor personalizado.
            </p>
          </div>

          <div style={{ backgroundColor: "#f8fafc", padding: "18px", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span style={{ backgroundColor: "#00B2E3", color: "white", width: "24px", height: "24px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: "800" }}>2</span>
              <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>Reproductor Web Integrado</strong>
            </div>
            <p style={{ fontSize: "0.88rem", color: "#64748b", margin: 0, lineHeight: "1.5" }}>
              Para escuchar la música abren la plataforma web de Musicabalú (que pueden anclar con un toque a la pantalla de inicio del móvil). Así regresan a nuestra web cada vez que juegan en casa en lugar de almacenar archivos sueltos.
            </p>
          </div>

          <div style={{ backgroundColor: "#f8fafc", padding: "18px", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span style={{ backgroundColor: "#00B2E3", color: "white", width: "24px", height: "24px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: "800" }}>3</span>
              <strong style={{ color: "#0f172a", fontSize: "0.95rem" }}>Efecto Escaparate: Comunidad + Tienda</strong>
            </div>
            <p style={{ fontSize: "0.88rem", color: "#64748b", margin: 0, lineHeight: "1.5" }}>
              Disfrutan de sus piezas exclusivas y de las canciones gratuitas de cortesía, conociendo de primera mano la metodología Gordon y viendo el acceso para unirse a la Comunidad completa y a la tienda de instrumentos.
            </p>
          </div>
        </div>

        {/* Las 3 Piezas Musicales Reales */}
        <h3 style={{ fontSize: "1.15rem", fontWeight: "900", color: "#0f172a", marginBottom: "14px" }}>
          🎵 Contenido Musical Real del Paquete (2 Canciones + 1 Recitado)
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "26px" }}>
          <div style={{ borderLeft: "4px solid #fbbf24", backgroundColor: "#fffbeb", padding: "16px", borderRadius: "0 12px 12px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
              <span style={{ fontSize: "1.1rem" }}>🧸</span>
              <strong style={{ color: "#92400e", fontSize: "0.95rem" }}>Canción 1: Mi saquito</strong>
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#78350f", lineHeight: "1.5" }}>
              Canción eólica con letra para <strong>2 Saquitos de psicomotricidad</strong>. Juegos de movimiento: el saquito salta como conejito por el cuerpo o rueda como un cochecito por el suelo haciendo <em>&ldquo;Piii&rdquo;</em> al chocar.
            </p>
          </div>

          <div style={{ borderLeft: "4px solid #f472b6", backgroundColor: "#fff1f2", padding: "16px", borderRadius: "0 12px 12px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
              <span style={{ fontSize: "1.1rem" }}>🧣</span>
              <strong style={{ color: "#9f1239", fontSize: "0.95rem" }}>Canción 2: Pañuelo sonoro</strong>
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#881337", lineHeight: "1.5" }}>
              Canción frigia sin letra para <strong>2 Pañuelos</strong>. Dos partes muy contrastadas: primera parte fluida con ondas suaves en el aire y parte intermedia rítmica con movimientos más verticales y secos.
            </p>
          </div>

          <div style={{ borderLeft: "4px solid #60a5fa", backgroundColor: "#eff6ff", padding: "16px", borderRadius: "0 12px 12px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
              <span style={{ fontSize: "1.1rem" }}>🥚</span>
              <strong style={{ color: "#1e40af", fontSize: "0.95rem" }}>Recitado: Con gracia y con salero</strong>
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#1e3a8a", lineHeight: "1.5" }}>
              Recitado de métrica doble con letra para <strong>2 Huevos sonoros</strong>. Exploración sonora: hacer sonar al pulso, golpes entre sí, deslizar o masajear en el suelo, y movimiento silencioso lento.
            </p>
          </div>
        </div>

        {/* Guía de Diseño e Impresión de la Tarjeta Física */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
          <h3 style={{ fontSize: "1.15rem", fontWeight: "900", color: "#0f172a", margin: 0 }}>
            📐 Tarjeta Física: Formato Octavilla (4 en 1 A4 a doble cara)
          </h3>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <a
              href="/tarjeta_octavilla_paquete_regalo.pdf"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.82rem",
                fontWeight: "700",
                color: "#e11d48",
                backgroundColor: "#ffe4e6",
                padding: "6px 12px",
                borderRadius: "10px",
                textDecoration: "none",
                border: "1px solid #fecdd3",
              }}
            >
              📄 Descargar PDF Octavilla
            </a>
          </div>
        </div>
        <div style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px" }}>
            <div>
              <strong style={{ color: "#0f172a", display: "block", marginBottom: "6px", fontSize: "0.92rem" }}>
                📄 Formato y Papel Utilizado
              </strong>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.87rem", color: "#475569", lineHeight: "1.6" }}>
                <li>Formato final: <strong>Octavilla (105 × 148 mm aprox.)</strong>. Se montan 4 octavillas por cada hoja A4 impresa a doble cara y luego se guillotina en cruz.</li>
                <li>Gramaje: <strong>Cartulina de 180 gramos</strong> (Librería Soledad). Suficiente cuerpo y rigidez para una tarjeta interior sin abultar en la caja.</li>
                <li>Acabado: Mate antihuellas para que los familiares puedan escribir a mano con cualquier bolígrafo sin que resbale ni manche.</li>
                <li>Coste real de imprenta: <strong>14,70 € en total para las 50 cajas</strong> (apenas 0,29 € por tarjeta).</li>
              </ul>
            </div>

            <div>
              <strong style={{ color: "#0f172a", display: "block", marginBottom: "6px", fontSize: "0.92rem" }}>
                🎨 Cara A (Anverso: Emoción y Dedicatoria)
              </strong>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.87rem", color: "#475569", lineHeight: "1.6" }}>
                <li>Logo de Musicabalú con lema: <em>&ldquo;Música para compartir y crecer juntos&rdquo;</em>.</li>
                <li>Campos para rellenar a mano con bolígrafo: <strong>Para:</strong> _______ / <strong>De:</strong> _______</li>
                <li>Espacio despejado para que quien regala escriba su mensaje personal con cariño.</li>
              </ul>
            </div>

            <div>
              <strong style={{ color: "#0f172a", display: "block", marginBottom: "6px", fontSize: "0.92rem" }}>
                📲 Cara B (Reverso: Desbloqueo y Seguridad)
              </strong>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.87rem", color: "#475569", lineHeight: "1.6" }}>
                <li><strong>Código QR central grande y nítido</strong> generado para contraste óptimo.</li>
                <li>Dirección web directa: <code style={{ color: "#00B2E3", fontWeight: "700" }}>musicabalu.com/paquete-regalo</code></li>
                <li>Instrucción clara: enfocar con la cámara del móvil para entrar a los audios y recursos.</li>
                <li>Pie legal informativo: marcado CE y advertencia de uso bajo supervisión adulta.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Seguridad, Marcado CE y Facturas de Compra */}
      <div style={{
        backgroundColor: "#f0fdf4",
        border: "1.5px solid #bbf7d0",
        borderRadius: "20px",
        padding: "24px 28px",
        marginBottom: "36px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <span style={{ fontSize: "1.5rem" }}>🛡️</span>
          <h3 style={{ fontSize: "1.2rem", fontWeight: "900", color: "#166534", margin: 0 }}>
            Seguridad Legal y Materiales: ¿Qué documentación conservar?
          </h3>
        </div>
        <p style={{ fontSize: "0.95rem", color: "#14532d", lineHeight: "1.6", margin: "0 0 12px 0" }}>
          <strong>Solo necesitas conservar las facturas de compra de los proveedores de los materiales</strong> (huevos, saquitos y pañuelos), ya que acreditan legalmente que eres distribuidor y no el fabricante industrial. <strong>NO es necesario guardar las bolsas de plástico ni el empaquetado vacío original</strong>, puedes tirarlas o reciclarlas tranquilamente para ahorrar espacio.
        </p>
        <div style={{ backgroundColor: "white", padding: "14px 18px", borderRadius: "12px", border: "1px solid #86efac", fontSize: "0.88rem", color: "#15803d", lineHeight: "1.5" }}>
          💡 <em>Recomendación práctica:</em> Guarda las facturas en tu carpeta de contabilidad y, si la bolsa traía una pegatina con el marcado CE o número de lote del fabricante, hazle una foto rápida con el móvil antes de reciclarla para tenerla digitalizada por si algún día necesitas consultar la referencia exacta.
        </div>
      </div>

      {/* Comparativa Visual: Caja Real */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "24px",
        marginBottom: "36px"
      }}>
        {/* Tu caja real */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "20px",
          border: "1.5px solid #e2e8f0",
          boxShadow: "0 4px 14px rgba(0,0,0,0.04)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontWeight: "800", color: "#0f172a", fontSize: "1rem" }}>📦 Tu Caja Real (Cerrada)</span>
            <span style={{ backgroundColor: "#dcfce7", color: "#15803d", fontSize: "0.75rem", fontWeight: "800", padding: "3px 8px", borderRadius: "999px" }}>Impresa y lista</span>
          </div>
          <div style={{ position: "relative", width: "100%", height: "260px", borderRadius: "14px", overflow: "hidden", backgroundColor: "#f8fafc" }}>
            <Image
              src="/imagenes/packaging/caja_real_musicabalu.jpg"
              alt="Caja real Musicabalú"
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <p style={{ fontSize: "0.88rem", color: "#64748b", marginTop: "12px", marginBottom: 0, lineHeight: "1.5" }}>
            Caja automontable postal en cartón blanco puro con la marca frontal <em>&ldquo;Musicabalú · canta aprende juega crece&rdquo;</em>. Formato perfecto y rígido.
          </p>
        </div>

        {/* Presentación Interior */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "20px",
          border: "2px solid #00B2E3",
          boxShadow: "0 8px 24px rgba(0, 178, 227, 0.12)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontWeight: "800", color: "#0f172a", fontSize: "1rem" }}>✨ Experiencia Unboxing</span>
            <span style={{ backgroundColor: "#e0f2fe", color: "#0369a1", fontSize: "0.75rem", fontWeight: "800", padding: "3px 8px", borderRadius: "999px" }}>Presentación</span>
          </div>
          <div style={{ position: "relative", width: "100%", height: "260px", borderRadius: "14px", overflow: "hidden", backgroundColor: "#f8fafc" }}>
            <Image
              src="/imagenes/packaging/unboxing_ejemplo.jpg"
              alt="Ejemplo de unboxing de regalo"
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <p style={{ fontSize: "0.88rem", color: "#64748b", marginTop: "12px", marginBottom: 0, lineHeight: "1.5" }}>
            Al levantar la solapa de la caja, el papel de seda envuelve los materiales musicales y, reposando encima, la tarjeta octavilla con la dedicatoria y el código QR de desbloqueo.
          </p>
        </div>
      </div>

      {/* Escandallo Financiero Real de las 50 cajas */}
      <div style={{
        backgroundColor: "white",
        borderRadius: "20px",
        padding: "28px",
        border: "1.5px solid #e2e8f0",
        boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
          <div>
            <h2 style={{ fontSize: "1.35rem", fontWeight: "900", color: "#0f172a", margin: 0 }}>
              💰 Escandallo de Coste Real (Lote 50 Cajas de Navidad)
            </h2>
            <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: "0.88rem" }}>
              Cifras reales definitivas basadas en las facturas y pedidos de compra cerrados.
            </p>
          </div>
          <span style={{ backgroundColor: "#dcfce7", color: "#166534", fontSize: "0.8rem", fontWeight: "800", padding: "4px 12px", borderRadius: "999px" }}>
            Costes 100% Reales
          </span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                <th style={{ padding: "12px 14px" }}>Concepto</th>
                <th style={{ padding: "12px 14px" }}>Coste Unitario (por caja)</th>
                <th style={{ padding: "12px 14px" }}>Total (50 cajas)</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 14px", color: "#1e293b" }}>
                  <strong>Cajas postales automontables</strong> (blancas con impresión frontal)
                </td>
                <td style={{ padding: "12px 14px" }}>1,91 €</td>
                <td style={{ padding: "12px 14px", fontWeight: "600" }}>95,50 €</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 14px", color: "#1e293b" }}>
                  <strong>Pañuelos de gasa</strong> (2 unidades por caja · 100 pañuelos)
                </td>
                <td style={{ padding: "12px 14px" }}>1,12 €</td>
                <td style={{ padding: "12px 14px", fontWeight: "600" }}>55,96 €</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 14px", color: "#1e293b" }}>
                  <strong>Huevos sonoros</strong> (2 unidades por caja · 100 huevos de calidad)
                </td>
                <td style={{ padding: "12px 14px" }}>4,18 €</td>
                <td style={{ padding: "12px 14px", fontWeight: "600" }}>209,04 €</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 14px", color: "#1e293b" }}>
                  <strong>Saquitos de psicomotricidad</strong> (2 unidades por caja · 100 saquitos)
                </td>
                <td style={{ padding: "12px 14px" }}>2,45 €</td>
                <td style={{ padding: "12px 14px", fontWeight: "600" }}>122,39 €</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 14px", color: "#1e293b" }}>
                  <strong>Papel de seda</strong> (envoltorio interior)
                </td>
                <td style={{ padding: "12px 14px" }}>0,18 €</td>
                <td style={{ padding: "12px 14px", fontWeight: "600" }}>8,99 €</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #f1f5f9", backgroundColor: "#f0fdf4" }}>
                <td style={{ padding: "12px 14px", color: "#166534" }}>
                  <strong>Tarjetas con QR y dedicatoria</strong> (Librería Soledad · 180 g)
                </td>
                <td style={{ padding: "12px 14px", fontWeight: "700", color: "#166534" }}>0,29 €</td>
                <td style={{ padding: "12px 14px", fontWeight: "700", color: "#166534" }}>14,70 €</td>
              </tr>
              <tr style={{ backgroundColor: "#f0f9ff", fontWeight: "800", color: "#0369a1", fontSize: "1rem" }}>
                <td style={{ padding: "14px" }}>COSTE TOTAL REAL</td>
                <td style={{ padding: "14px" }}>10,13 €</td>
                <td style={{ padding: "14px" }}>506,58 €</td>
              </tr>
              <tr style={{ backgroundColor: "#ecfdf5", fontWeight: "800", color: "#065f46", fontSize: "1rem" }}>
                <td style={{ padding: "14px" }}>PVP VENTA RECOMENDADO</td>
                <td style={{ padding: "14px" }}>29,90 €</td>
                <td style={{ padding: "14px" }}>1.495,00 €</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: "18px", padding: "16px 20px", backgroundColor: "#faf5ff", border: "1px solid #e9d5ff", borderRadius: "14px", color: "#6b21a8", fontSize: "0.95rem", fontWeight: "700", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <span>🎉 Beneficio neto real estimado: <strong>988,42 € de margen limpio</strong> en las 50 cajas</span>
          <span style={{ backgroundColor: "#8b5cf6", color: "white", padding: "4px 12px", borderRadius: "999px", fontSize: "0.85rem" }}>
            66,1% Margen Bruto
          </span>
        </div>
      </div>
    </div>
  );
}
