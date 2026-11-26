import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { createTransport } from "nodemailer";
import { getNewsletterFooterHtml } from "@/lib/emailUnsubscribe";

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const { email, name, source } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email es requerido" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (name || "").trim();
    const isPaqueteRegalo = source === "paquete-regalo" || source === "caja-regalo";

    // 1. Guardar o actualizar usuario en la base de datos
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: cleanEmail,
          name: cleanName || (isPaqueteRegalo ? "Familia" : ""),
          role: "familia",
          hasActiveSub: false,
        },
      });
      console.log(`✅ Nuevo usuario creado en DB (${isPaqueteRegalo ? 'Caja Regalo' : 'Lead'}): ${cleanName} (${cleanEmail})`);
    } else if (cleanName && !user.name) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { name: cleanName },
      });
    }

    // 2. Registrar en ActivityLog (sin poner "/regalo" si es de la caja física, para no activar el embudo)
    try {
      if (isPaqueteRegalo) {
        await prisma.activityLog.create({
          data: {
            userId: user.id,
            action: "Activación Caja Física",
            details: `Activó su espacio desde la caja de regalo física`,
          },
        });
      } else {
        await prisma.activityLog.create({
          data: {
            userId: user.id,
            action: "Lead Magnet (Regalo Redes)",
            details: `Solicitó 2 canciones y 2 recitados desde /regalo`,
          },
        });
      }
    } catch (logErr) {
      console.error("Error guardando ActivityLog:", logErr);
    }

    // 3. Enviar Email según procedencia
    try {
      const transport = createTransport(process.env.EMAIL_SERVER);
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://musicabalu.com";
      const displayName = cleanName || "familia";

      if (isPaqueteRegalo) {
        // Email de bienvenida exclusivo para familias con Caja Regalo física
        const emailHtml = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 20px; color: #2d3748; line-height: 1.65; font-size: 16px;">
            <p style="font-size: 18px; font-weight: 700; color: #1a202c; margin-bottom: 20px;">
              ¡Hola, ${displayName}! Soy Javi de Musicabalú 🎵
            </p>

            <p>
              ¡Qué alegría que ya tengáis con vosotras la <strong>Caja Regalo de Musicabalú</strong>!
            </p>

            <p>
              Para que no tengáis que preocuparos de contraseñas ni complicaciones técnicas, aquí tienes tu enlace directo para volver a tu reproductor siempre que queráis jugar con vuestro peque:
            </p>

            <div style="text-align: center; margin: 28px 0;">
              <a href="${siteUrl}/paquete-regalo?email=${encodeURIComponent(cleanEmail)}&name=${encodeURIComponent(cleanName)}" style="background-color: #00B2E3; color: white; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: 800; font-size: 16px; display: inline-block; box-shadow: 0 4px 14px rgba(0, 178, 227, 0.35);">
                🎁 Abrir mi Reproductor de Musicabalú →
              </a>
            </div>

            <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px 20px; margin: 24px 0; font-size: 15px; color: #166534;">
              <strong>💡 Consejo para el día a día:</strong><br/>
              Abre el enlace en el navegador de tu móvil y toca en <em>Compartir → Añadir a pantalla de inicio</em>. Así tendrás un icono en tu móvil como una app para poner la música en un solo toque cuando vayáis a jugar.
            </div>

            <p>
              Dentro de tu espacio tienes disponibles las <strong>canciones y recitados diseñados para los pañuelos de seda, huevos sonoros y saquitos de peso</strong> de tu caja, además de muestras de canciones, recitados y una píldora formativa en vídeo de nuestra comunidad.
            </p>

            <p>
              Esperamos de corazón que disfrutéis muchísimo de estos momentos de juego, vínculo y música en familia.
            </p>

            <p style="margin-top: 28px; margin-bottom: 4px;">
              Un abrazo grande,
            </p>
            <p style="font-weight: 700; color: #1a202c; margin-top: 0;">
              Javi Balú.<br/>
              <span style="font-weight: 400; color: #718096; font-size: 14px;">Musicabalú</span>
            </p>

            ${getNewsletterFooterHtml(cleanEmail, true)}
          </div>
        `;

        await transport.sendMail({
          from: process.env.EMAIL_FROM,
          to: cleanEmail,
          subject: "🎁 ¡Te damos la bienvenida a tu espacio de Musicabalú!",
          html: emailHtml,
        });

        console.log(`✅ Email de bienvenida de caja regalo enviado a: ${cleanEmail}`);

        // Notificación al admin
        await transport.sendMail({
          from: process.env.EMAIL_FROM,
          to: "hola@musicabalu.com",
          subject: `🎁 Activación de Caja Regalo: ${cleanName || cleanEmail}`,
          text: `¡Una familia ha activado su caja regalo física!\n\nNombre: ${cleanName || 'No indicado'}\nEmail: ${cleanEmail}\nFecha: ${new Date().toLocaleString("es-ES")}`,
        });

      } else {
        // Enviar Email 1: Entrega de las canciones y recitados (Lead Magnet desde /regalo)
        const emailHtml = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 20px; color: #2d3748; line-height: 1.65; font-size: 16px;">
            <p style="font-size: 18px; font-weight: 700; color: #1a202c; margin-bottom: 20px;">
              ¡Hola, ${cleanName}! Soy Javi de Musicabalú 🎵
            </p>

            <p>
              Como te comentaba en el vídeo, aquí tienes tu acceso directo a las <strong>dos canciones</strong>, <strong>dos recitados</strong> y píldoras formativas de regalo para que podáis usarlas desde hoy mismo en casa:
            </p>

            <div style="text-align: center; margin: 28px 0;">
              <a href="${siteUrl}/regalo/escuchar?email=${encodeURIComponent(cleanEmail)}&name=${encodeURIComponent(cleanName)}" style="background-color: #00B2E3; color: white; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: 800; font-size: 16px; display: inline-block; box-shadow: 0 4px 14px rgba(0, 178, 227, 0.35);">
                🎵 Escuchar mis canciones y recitados ahora →
              </a>
            </div>

            <div style="background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 16px 20px; margin: 24px 0; font-size: 15px;">
              <strong>💡 Acceso directo en 1 clic:</strong><br/>
              Pulsa en el botón azul para abrir directamente el reproductor en tu móvil, tablet u ordenador. No necesitas recordar contraseñas ni esperas complicadas.
            </div>

            <p>
              Te invito a que escuches las dos canciones abiertas. He elegido dos muy distintas a propósito para que notes el contraste: una está pensada específicamente para momentos de calma y relajación, y la otra es más dinámica, con ritmos diferentes para fomentar el movimiento.
            </p>

            <p>
              Quizá notes algo curioso al escucharlas: <strong>no tienen letras que cuenten historias complejas</strong>, ni instrumentaciones digitales sobrecargadas.
            </p>

            <p>
              ¿Por qué? Porque en Musicabalú compongo todas las canciones basándome en la <strong>Teoría del Aprendizaje Musical (MLT) de Edwin Gordon</strong>. Esta pedagogía nos enseña que los bebés aprenden música igual que aprenden a hablar: absorbiendo un vocabulario rico en diferentes modos y métricas a través de la escucha activa.
            </p>

            <p>
              Al eliminar la sobrecarga de la letra y los sonidos sintéticos, el cerebro de tu peque no se distrae intentando procesar el lenguaje verbal, lo que favorece un estado de atención y conexión únicos.
            </p>

            <p>
              Pruébalas hoy en casa y me cuentas qué tal os ha ido respondiendo directamente a este correo.
            </p>

            <p style="margin-top: 28px; margin-bottom: 4px;">
              Un abrazo grande,
            </p>
            <p style="font-weight: 700; color: #1a202c; margin-top: 0;">
              Javi Balú.<br/>
              <span style="font-weight: 400; color: #718096; font-size: 14px;">Educador musical y creador de Musicabalú</span>
            </p>

            ${getNewsletterFooterHtml(cleanEmail, true)}
          </div>
        `;

        await transport.sendMail({
          from: process.env.EMAIL_FROM,
          to: cleanEmail,
          subject: "🎵 Tu acceso a las canciones y recitados de Musicabalú está listo",
          html: emailHtml,
        });

        console.log(`✅ Email 1 de regalo enviado a: ${cleanEmail}`);

        // Notificación al admin
        await transport.sendMail({
          from: process.env.EMAIL_FROM,
          to: "hola@musicabalu.com",
          subject: `🎁 Nuevo contacto del vídeo (Regalo): ${cleanName}`,
          text: `¡Nuevo lead captado desde /regalo!\n\nNombre: ${cleanName}\nEmail: ${cleanEmail}\nFecha: ${new Date().toLocaleString("es-ES")}`,
        });
      }
    } catch (emailErr) {
      console.error("Error enviando email:", emailErr);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error en /api/subscribe:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
