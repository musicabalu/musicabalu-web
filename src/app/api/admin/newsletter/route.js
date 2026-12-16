import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { PrismaClient } from "@prisma/client";
import { createTransport } from "nodemailer";
import { getNewsletterFooterHtml } from "@/lib/emailUnsubscribe";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const prisma = new PrismaClient();

async function buildRecipientLists() {
  // 1. Obtener bajas voluntarias de boletines (AdminNote category="EmailBaja")
  const unsubNotes = await prisma.adminNote.findMany({
    where: { category: "EmailBaja" },
  });
  const unsubSet = new Set(unsubNotes.map((n) => (n.title || "").trim().toLowerCase()));

  // 2. Obtener inscripciones activas en clases presenciales
  const enrollments = await prisma.enrollment.findMany({
    where: {
      status: "active",
      email: { not: "jamusanchez@gmail.com" },
    },
    include: { group: true },
  });

  // 3. Obtener suscriptores activos de la Comunidad (3,90€/mes o 39€/año)
  const subUsers = await prisma.user.findMany({
    where: {
      hasActiveSub: true,
      email: { not: "jamusanchez@gmail.com" },
    },
  });

  // Mapear familias presenciales (para avisos exclusivos de clase: no filtramos por baja de boletín web)
  const presencialMap = new Map();
  for (const e of enrollments) {
    const email = (e.email || "").trim().toLowerCase();
    if (!email) continue;
    if (!presencialMap.has(email)) {
      presencialMap.set(email, {
        email,
        name: e.parentName || "Familia",
        type: "Clase Presencial",
        acceptedComms: e.acceptedComms,
      });
    }
  }

  // Mapear todos los miembros de la Comunidad que reciben el correo de los viernes
  const comunidadMap = new Map();

  for (const e of enrollments) {
    const email = (e.email || "").trim().toLowerCase();
    if (!email) continue;
    if (unsubSet.has(email) || e.acceptedComms === false) {
      unsubSet.add(email);
      continue;
    }
    comunidadMap.set(email, {
      email,
      name: e.parentName || "Familia",
      source: "Clase Presencial",
    });
  }

  for (const u of subUsers) {
    const email = (u.email || "").trim().toLowerCase();
    if (!email) continue;
    if (unsubSet.has(email)) continue;
    if (!comunidadMap.has(email)) {
      comunidadMap.set(email, {
        email,
        name: u.name || "Familia",
        source: "Suscriptor Online",
      });
    }
  }

  // 4. Obtener familias inscritas en Talleres Pop-up
  const workshopOrders = await prisma.order.findMany({
    where: {
      productType: "workshop",
      status: "completed",
    },
    include: { user: true },
  });

  const talleresMap = new Map();
  for (const o of workshopOrders) {
    let extra = {};
    try { extra = o.shippingData ? JSON.parse(o.shippingData) : {}; } catch {}
    const email = (extra.email || o.user?.email || "").trim().toLowerCase();
    if (!email || email === "jamusanchez@gmail.com" || unsubSet.has(email)) continue;
    if (!talleresMap.has(email)) {
      talleresMap.set(email, {
        email,
        name: extra.adultName || o.user?.name || "Familia",
        source: "Taller Familiar",
      });
    }
  }

  // 5. Obtener leads del embudo /regalo (que no son cajas físicas, no se dieron de baja y aún no están en la Comunidad)
  const adminTestEmails = new Set([
    "musicabalu@gmail.com",
    "hola@musicabalu.com",
    "jamusanchez@gmail.com",
  ]);
  const funnelLogs = await prisma.activityLog.findMany({
    where: {
      details: { contains: "desde /regalo" },
      NOT: [
        { details: { contains: "caja" } },
        { action: { contains: "Caja" } },
        { details: { contains: "paquete" } },
      ],
    },
    include: {
      user: {
        include: {
          activityLogs: {
            select: { action: true, details: true },
          },
        },
      },
    },
  });

  const embudoMap = new Map();
  for (const log of funnelLogs) {
    const user = log.user;
    if (!user?.email) continue;
    const email = user.email.trim().toLowerCase();
    if (!email || adminTestEmails.has(email) || unsubSet.has(email)) continue;

    // Excluir usuarios que activaron un paquete/caja regalo físico
    const isCajaUser = (user.activityLogs || []).some(
      (l) => /caja|paquete-regalo/i.test(l.details || "") || /caja|paquete-regalo/i.test(l.action || "")
    );
    if (isCajaUser) continue;

    // Excluir quienes ya forman parte activa de la Comunidad
    if (comunidadMap.has(email)) continue;

    if (!embudoMap.has(email)) {
      embudoMap.set(email, {
        email,
        name: user.name || "Familia",
        source: "Embudo /regalo",
      });
    }
  }

  // 6. Lista global con todos los contactos (Comunidad + Talleres + Embudo sin duplicados)
  const todosMap = new Map();
  for (const item of comunidadMap.values()) {
    todosMap.set(item.email, item);
  }
  for (const item of talleresMap.values()) {
    if (!todosMap.has(item.email)) {
      todosMap.set(item.email, item);
    }
  }
  for (const item of embudoMap.values()) {
    if (!todosMap.has(item.email)) {
      todosMap.set(item.email, item);
    }
  }

  // 6b. Lista de todos los contactos EXCEPTO familias de clases presenciales (Talleres + Embudo + Suscriptores online)
  const sinPresencialMap = new Map();
  for (const item of todosMap.values()) {
    if (!presencialMap.has(item.email)) {
      sinPresencialMap.set(item.email, item);
    }
  }

  // 7. Últimos envíos registrados (NewsletterLog)
  const recentLogsRaw = await prisma.adminNote.findMany({
    where: { category: "NewsletterLog" },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const recentLogs = recentLogsRaw.map((n) => {
    let parsed = {};
    try { parsed = JSON.parse(n.content || "{}"); } catch {}
    return {
      id: n.id,
      subject: n.title,
      date: n.createdAt,
      audience: parsed.audience || "comunidad",
      sentCount: parsed.sentCount ?? 0,
      totalTargets: parsed.totalTargets ?? 0,
      failedCount: parsed.failedCount ?? 0,
    };
  });

  return {
    comunidad: Array.from(comunidadMap.values()),
    talleres: Array.from(talleresMap.values()),
    embudo: Array.from(embudoMap.values()),
    sinPresencial: Array.from(sinPresencialMap.values()),
    todos: Array.from(todosMap.values()),
    presencial: Array.from(presencialMap.values()),
    unsubscribed: Array.from(unsubSet),
    unsubscribedDetails: unsubNotes.map((n) => ({
      id: n.id,
      email: (n.title || "").trim().toLowerCase(),
      date: n.createdAt,
      content: n.content,
    })),
    recentLogs,
  };
}

function createPooledTransport() {
  const serverStr = process.env.EMAIL_SERVER;
  if (serverStr && (serverStr.startsWith("smtp://") || serverStr.startsWith("smtps://"))) {
    try {
      const parsed = new URL(serverStr);
      const port = parsed.port ? parseInt(parsed.port, 10) : (parsed.protocol === "smtps:" ? 465 : 587);
      return createTransport({
        host: parsed.hostname,
        port,
        secure: parsed.protocol === "smtps:" || port === 465,
        auth: {
          user: decodeURIComponent(parsed.username),
          pass: decodeURIComponent(parsed.password),
        },
        pool: true,
        maxConnections: 2,
        maxMessages: 25,
      });
    } catch {
      return createTransport(serverStr);
    }
  }
  return createTransport(serverStr);
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const lists = await buildRecipientLists();
    return NextResponse.json(lists);
  } catch (error) {
    console.error("Error obteniendo destinatarios:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function POST(request) {
  let transport = null;
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { action, subject, bodyText, audience, testEmail, batchRecipients } = body;

    // Guardar resumen final del envío por lotes en base de datos
    if (action === "log_summary") {
      await prisma.adminNote.create({
        data: {
          category: "NewsletterLog",
          title: (subject || "Boletín Musicabalú").slice(0, 200),
          content: JSON.stringify({
            audience: audience || "comunidad",
            totalTargets: body.totalTargets || 0,
            sentCount: body.sentCount || 0,
            failedCount: (body.failedEmails || []).length,
            sentEmails: body.sentEmails || [],
            failedEmails: body.failedEmails || [],
          }),
        },
      });
      return NextResponse.json({ success: true });
    }

    if (!subject || !bodyText) {
      return NextResponse.json(
        { error: "El asunto y el mensaje son obligatorios." },
        { status: 400 }
      );
    }

    transport = createPooledTransport();

    // Convertir saltos de línea en párrafos HTML limpios si el texto no viene ya con etiquetas <p>
    const formattedHtmlBody = bodyText.includes("<p>")
      ? bodyText
      : bodyText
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

    // Si es envío de prueba
    if (audience === "test") {
      const target = (testEmail || "hola@musicabalu.com").trim();
      const html = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          ${formattedHtmlBody}
          ${getNewsletterFooterHtml(target, true)}
        </div>
      `;
      await transport.sendMail({
        from: process.env.EMAIL_FROM,
        to: target,
        subject: `[PRUEBA] ${subject}`,
        html,
      });
      return NextResponse.json({ success: true, sentCount: 1, mode: "test" });
    }

    // Si es un aviso operativo exclusivo de clases presenciales, no lleva enlace de baja de boletines, solo LOPD
    const includeUnsubscribeLink = audience !== "presencial";

    let recipients = [];
    if (Array.isArray(batchRecipients) && batchRecipients.length > 0) {
      // Modo lote controlado desde cliente (evita 100% los timeouts de Vercel)
      const unsubNotes = await prisma.adminNote.findMany({ where: { category: "EmailBaja" } });
      const unsubSet = new Set(unsubNotes.map((n) => (n.title || "").trim().toLowerCase()));
      recipients = batchRecipients.filter((r) => {
        const em = (r?.email || "").trim().toLowerCase();
        return em && (audience === "presencial" || !unsubSet.has(em));
      });
    } else {
      const lists = await buildRecipientLists();
      recipients = lists.comunidad;
      if (audience === "presencial") recipients = lists.presencial;
      else if (audience === "talleres") recipients = lists.talleres;
      else if (audience === "embudo") recipients = lists.embudo;
      else if (audience === "sin_presencial") recipients = lists.sinPresencial;
      else if (audience === "todos") recipients = lists.todos;
    }

    const sentEmails = [];
    const failedEmails = [];

    // Enviar secuencialmente con conexión SMTP reutilizada (pool) dentro del lote pequeño (máx. 2-3s por lote de 5)
    for (const recipient of recipients) {
      try {
        const personalizedBody = formattedHtmlBody.replace(
          /\[Nombre\]/gi,
          recipient.name || "familia"
        );
        const html = `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            ${personalizedBody}
            ${getNewsletterFooterHtml(recipient.email, includeUnsubscribeLink)}
          </div>
        `;
        await transport.sendMail({
          from: process.env.EMAIL_FROM,
          to: recipient.email,
          subject,
          html,
        });
        sentEmails.push(recipient.email);
      } catch (err) {
        console.error(`Error enviando a ${recipient.email}:`, err);
        failedEmails.push(recipient.email);
      }
    }

    return NextResponse.json({
      success: true,
      sentCount: sentEmails.length,
      totalTargets: recipients.length,
      sentEmails,
      failedEmails,
      errors: failedEmails,
    });
  } catch (error) {
    console.error("Error enviando boletín:", error);
    return NextResponse.json(
      { error: "Error al enviar los correos" },
      { status: 500 }
    );
  } finally {
    if (transport && typeof transport.close === "function") {
      try { transport.close(); } catch {}
    }
  }
}
