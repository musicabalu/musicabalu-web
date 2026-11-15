import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { PrismaClient } from "@prisma/client";
import { createTransport } from "nodemailer";
import { getNewsletterFooterHtml } from "@/lib/emailUnsubscribe";

const prisma = new PrismaClient();

// Plantilla por defecto de Recordatorio Previo
function getReminderDefault(workshop) {
  const parts = (workshop.dateText || "").split("|").map((s) => s.trim());
  const schedulePart = parts[0] || workshop.dateText;
  const addressPart = parts[1] || "";

  return {
    subject: "🧸 Este sábado nos vemos en el taller (¡y tenéis un mes de regalo en Musicabalú!) 🎵",
    body: `¡Hola, [Nombre Madre/Padre]!

Quedan ya pocos días para compartir nuestro ratito de música en familia en ${workshop.title.replace(/^Taller en\s+/i, "")} con [Nombre del peque]. ¡Tengo muchísimas ganas de recibiros y vivir esta experiencia juntos!

Te escribo este mensaje con 3 cosas muy importantes para vuestra sesión:

---

🎁 1. Vuestro Regalo: 1 Mes Completo en la Comunidad Musicabalú
Para ir calentando motores y que vuestro peque empiece a familiarizarse con algunas de las melodías que cantaremos y jugaremos el sábado, os acabo de activar 1 MES GRATIS de acceso ilimitado a toda la plataforma familiar de Musicabalú (con todas las canciones, nanas, recitados y píldoras en vídeo).

Podéis entrar desde hoy mismo con este correo ([Email]) en:
👉 https://musicabalu.com/login

---

🗓️ 2. Recordatorio de los datos de vuestro taller
• Cuándo: ${schedulePart}
• Dónde: ${addressPart.replace(/^📍\s*/, "")}
• Peque: [Nombre del peque]

---

⚠️ 3. Indicaciones importantes para la sesión (Aviso acompañante)
Recordad que cada peque viene acompañado de un solo adulto (mamá, papá, abuelo/a o alguien con quien tenga un vínculo afectivo cercano). 

Si al final viene otra persona diferente a quien realizó la inscripción, por favor reenvíale este correo antes del sábado, ya que es fundamental que quien entre al aula conozca estas pautas básicas:

• Puntualidad: Llegad unos 5-10 minutos antes para entrar con calma y quitarnos los zapatos sin prisas.
• Ropa cómoda y sin calzado: Entraremos al aula descalzos (en calcetines), tanto peques como adultos.
• Clima de escucha (espacio no verbal): Dentro del aula intentamos no hablar entre nosotros ni con el peque salvo que sea totalmente imprescindible. El habla distrae el oído musical infantil. Nos comunicamos cantando, con miradas, silencios y gestos.
• Respeto al ritmo de cada niño: No forzamos a los peques a hacer nada, ni les movemos brazos o piernas para seguir ritmos ni les corregimos. Si quieren moverse libremente o quedarse observando, les dejamos su espacio.
• Atención plena (sin móviles ni juguetes): Los teléfonos deben permanecer guardados y en silencio, y no está permitido hacer fotos ni vídeos durante la sesión para proteger la intimidad de los peques y mantener la magia del momento. Tampoco se introducen juguetes de casa.

---

Venid con muchas ganas de jugar, cantar y dejaros llevar. ¡Nos vemos este sábado!

Un abrazo grande,
Javi.`
  };
}

// Plantilla por defecto de Post-Taller (con la modificación aprobada por Javi)
function getPostWorkshopDefault(workshop) {
  return {
    subject: "💛 ¡Gracias por este sábado! (y cómo seguir jugando con la música en casa)",
    body: `¡Hola, [Nombre Madre/Padre]!

Quería darte las gracias de corazón por venir a compartir el taller de música este sábado con [Nombre del peque].

Para mí fue un momento muy especial ver cómo los peques reaccionan al silencio, a los recitados y a las canciones cuando les damos ese espacio libre de pantallas y de ruido verbal. Espero que disfrutarais de ese ratito juntos tanto como yo disfruté compartiéndolo con vosotros.

¿Os habéis quedado con ganas de seguir jugando en casa?
Recordad que tenéis todavía prácticamente todo vuestro MES DE REGALO activo en la Comunidad Musicabalú para seguir haciendo estas mismas canciones en vuestra rutina diaria:
👉 https://musicabalu.com/login (con tu correo: [Email])

Allí tenéis todas las canciones que cantamos el sábado, nanas para la hora de dormir y pequeños juegos musicales en vídeo para hacer con pañuelos o masajes.

Fue un auténtico placer compartir música con vosotros. ¡Espero que nos volvamos a encontrar muy pronto en el aula!

Un abrazo con mucho ritmo,
Javi.`
  };
}

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const workshopId = searchParams.get("workshopId");

    if (!workshopId) {
      return NextResponse.json({ error: "Falta workshopId" }, { status: 400 });
    }

    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
    });

    if (!workshop) {
      return NextResponse.json({ error: "Taller no encontrado" }, { status: 404 });
    }

    let reminder = getReminderDefault(workshop);
    let postWorkshop = getPostWorkshopDefault(workshop);

    // Cargar plantillas personalizadas guardadas si existen
    const savedTemplates = await prisma.adminNote.findMany({
      where: {
        category: "workshop_comms",
        title: {
          in: [
            `${workshopId}_reminder`,
            `${workshopId}_post_workshop`,
            "default_reminder",
            "default_post_workshop",
          ],
        },
      },
    });

    const savedReminder =
      savedTemplates.find((t) => t.title === `${workshopId}_reminder`) ||
      savedTemplates.find((t) => t.title === "default_reminder");
    if (savedReminder) {
      try {
        const parsed = JSON.parse(savedReminder.content);
        if (parsed.subject && parsed.bodyText) {
          reminder = { subject: parsed.subject, body: parsed.bodyText };
        }
      } catch {}
    }

    const savedPost =
      savedTemplates.find((t) => t.title === `${workshopId}_post_workshop`) ||
      savedTemplates.find((t) => t.title === "default_post_workshop");
    if (savedPost) {
      try {
        const parsed = JSON.parse(savedPost.content);
        if (parsed.subject && parsed.bodyText) {
          postWorkshop = { subject: parsed.subject, body: parsed.bodyText };
        }
      } catch {}
    }

    const orders = await prisma.order.findMany({
      where: {
        productType: "workshop",
        productId: workshopId,
        status: "completed",
      },
      include: { user: true },
    });

    const attendees = orders.map((o) => {
      let extra = {};
      try { extra = o.shippingData ? JSON.parse(o.shippingData) : {}; } catch {}
      return {
        orderId: o.id,
        adultName: extra.adultName || o.user?.name || "Familia",
        childName: extra.childName || extra.childInfo || "tu peque",
        email: extra.email || o.user?.email || "",
      };
    }).filter((a) => a.email);

    return NextResponse.json({
      workshop,
      attendees,
      templates: {
        reminder,
        postWorkshop,
      },
    });
  } catch (error) {
    console.error("Error en GET workshop-comms:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();

    // Guardar plantilla si la acción es save_template
    if (body.action === "save_template") {
      const { workshopId, type, subject, bodyText, saveAsDefault } = body;
      if (!workshopId || !type || !subject || !bodyText) {
        return NextResponse.json({ error: "Faltan campos para guardar" }, { status: 400 });
      }

      const noteTitle = `${workshopId}_${type}`;
      const payload = JSON.stringify({ subject, bodyText });

      const existing = await prisma.adminNote.findFirst({
        where: { category: "workshop_comms", title: noteTitle },
      });

      if (existing) {
        await prisma.adminNote.update({
          where: { id: existing.id },
          data: { content: payload },
        });
      } else {
        await prisma.adminNote.create({
          data: {
            title: noteTitle,
            category: "workshop_comms",
            content: payload,
          },
        });
      }

      if (saveAsDefault) {
        const defaultTitle = `default_${type}`;
        const existingDefault = await prisma.adminNote.findFirst({
          where: { category: "workshop_comms", title: defaultTitle },
        });
        if (existingDefault) {
          await prisma.adminNote.update({
            where: { id: existingDefault.id },
            data: { content: payload },
          });
        } else {
          await prisma.adminNote.create({
            data: {
              title: defaultTitle,
              category: "workshop_comms",
              content: payload,
            },
          });
        }
      }

      return NextResponse.json({ success: true, message: "Plantilla guardada correctamente" });
    }

    const { workshopId, type, subject, bodyText, isTest, testEmail } = body;

    if (!workshopId || !subject || !bodyText) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios (workshopId, subject, bodyText)" },
        { status: 400 }
      );
    }

    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
    });

    if (!workshop) {
      return NextResponse.json({ error: "Taller no encontrado" }, { status: 404 });
    }

    const transport = createTransport(process.env.EMAIL_SERVER);

    const formatToHtml = (rawText) => {
      return rawText
        .split(/\n\s*\n/)
        .map(
          (para) =>
            `<p style="margin: 0 0 16px 0; line-height: 1.65; color: #2d3748; font-size: 16px;">${para
              .trim()
              .replace(/\n/g, "<br/>")
              .replace(
                /(https?:\/\/[^\s<]+)/g,
                '<a href="$1" style="color: #00B2E3; font-weight: bold; text-decoration: underline;">$1</a>'
              )}</p>`
        )
        .join("");
    };

    // Caso de prueba
    if (isTest) {
      const target = (testEmail || "hola@musicabalu.com").trim();
      const previewText = bodyText
        .replace(/\[Nombre Madre\/Padre\]/gi, "Familia (Prueba)")
        .replace(/\[Nombre del peque\]/gi, "Peque (Prueba)")
        .replace(/\[Email\]/gi, target);

      const html = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          ${formatToHtml(previewText)}
          ${getNewsletterFooterHtml(target, true)}
        </div>
      `;

      await transport.sendMail({
        from: process.env.EMAIL_FROM,
        to: target,
        subject: `[PRUEBA] ${subject}`,
        html,
      });

      return NextResponse.json({ success: true, mode: "test", sentCount: 1 });
    }

    // Envío real a las familias de este taller
    const orders = await prisma.order.findMany({
      where: {
        productType: "workshop",
        productId: workshopId,
        status: "completed",
      },
      include: { user: true },
    });

    // Si es recordatorio, activar automáticamente 1 mes gratis de suscripción completa (hasActiveSub = true, subExpiresAt = +30 días)
    if (type === "reminder") {
      const userIds = orders.map((o) => o.userId).filter(Boolean);
      const emailsToActivate = orders
        .map((o) => {
          let extra = {};
          try { extra = o.shippingData ? JSON.parse(o.shippingData) : {}; } catch {}
          return (extra.email || o.user?.email || "").trim().toLowerCase();
        })
        .filter(Boolean);

      const expiresDate = new Date();
      expiresDate.setDate(expiresDate.getDate() + 30);

      try {
        if (userIds.length > 0) {
          await prisma.user.updateMany({
            where: { id: { in: userIds } },
            data: {
              hasActiveSub: true,
              subExpiresAt: expiresDate,
            },
          });
        }
        if (emailsToActivate.length > 0) {
          await prisma.user.updateMany({
            where: { email: { in: emailsToActivate } },
            data: {
              hasActiveSub: true,
              subExpiresAt: expiresDate,
            },
          });
        }
        console.log(`✅ Activado 1 mes de suscripción de regalo a ${emailsToActivate.length} familias del taller ${workshopId}`);
      } catch (subErr) {
        console.error("⚠️ Error activando suscripción de regalo a familias del taller:", subErr);
      }
    }

    let sentCount = 0;
    const errors = [];

    for (const ord of orders) {
      let extra = {};
      try { extra = ord.shippingData ? JSON.parse(ord.shippingData) : {}; } catch {}

      const adultName = extra.adultName || ord.user?.name || "Familia";
      const childName = extra.childName || extra.childInfo || "tu peque";
      const email = (extra.email || ord.user?.email || "").trim().toLowerCase();

      if (!email || email === "jamusanchez@gmail.com") continue;

      try {
        const personalizedText = bodyText
          .replace(/\[Nombre Madre\/Padre\]/gi, adultName)
          .replace(/\[Nombre del peque\]/gi, childName)
          .replace(/\[Email\]/gi, email);

        const html = `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            ${formatToHtml(personalizedText)}
            ${getNewsletterFooterHtml(email, true)}
          </div>
        `;

        await transport.sendMail({
          from: process.env.EMAIL_FROM,
          to: email,
          subject,
          html,
        });

        sentCount++;
      } catch (err) {
        console.error(`Error enviando email a ${email}:`, err);
        errors.push(email);
      }
    }

    // Registrar en ActivityLog
    try {
      if (session.user?.id) {
        await prisma.activityLog.create({
          data: {
            userId: session.user.id,
            action: type === "reminder" ? "Recordatorio Taller Enviado" : "Post-Taller Enviado",
            details: `Enviado a ${sentCount} familias del taller: ${workshop.title} (Asunto: ${subject})`,
          },
        });
      }
    } catch (logErr) {
      console.error("Error guardando ActivityLog de workshop-comms:", logErr);
    }

    return NextResponse.json({
      success: true,
      sentCount,
      totalTargets: orders.length,
      errors,
    });
  } catch (error) {
    console.error("Error en POST workshop-comms:", error);
    return NextResponse.json({ error: "Error interno al enviar" }, { status: 500 });
  }
}
