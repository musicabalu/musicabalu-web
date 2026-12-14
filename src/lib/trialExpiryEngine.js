import { PrismaClient } from "@prisma/client";
import { createTransport } from "nodemailer";
import { getNewsletterFooterHtml } from "./emailUnsubscribe.js";

const prisma = new PrismaClient();

// Ventana de aviso: entre 3 días antes y 2 días después de la caducidad
const DAYS_BEFORE = 3;
const DAYS_AFTER = 2;

export function buildTrialExpiryEmail({ firstName, expiresAt, isAnnualGift }) {
  const formattedDate = new Date(expiresAt).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
  });

  const subject = isAnnualGift
    ? "Tu año de regalo en Musicabalú termina muy pronto 💛🎶"
    : "Tu mes gratis en Musicabalú termina muy pronto 💛🎶";

  const periodDesc = isAnnualGift
    ? "el año de tu tarjeta regalo"
    : "el mes incluido con tu taller";

  const bodyHtml = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #2C3333; max-width: 600px; margin: 0 auto; line-height: 1.65; padding: 20px;">
      <div style="text-align: center; margin-bottom: 22px;">
        <h1 style="color: #F4436C; margin: 0; font-size: 1.8rem;">Musicabalú</h1>
        <p style="color: #718096; margin: 4px 0 0 0; font-size: 0.9rem;">Estimulación musical temprana</p>
      </div>

      <div style="background-color: #ffffff; border: 1px solid #E2E8F0; border-radius: 14px; padding: 26px;">
        <p style="font-size: 1.05rem; margin-top: 0;">¡Hola <strong>${firstName}</strong>!</p>

        <p>Te escribo solo para avisarte con cariño de que tu acceso de regalo a la <strong>Biblioteca Familiar Musicabalú</strong> (${periodDesc}) finaliza el próximo <strong>${formattedDate}</strong>.</p>

        <p>Ojalá hayáis disfrutado en casa de las canciones, los <strong>recitados</strong> y las píldoras prácticas. Si te apetece seguir teniendo Musicabalú en el salón —cada viernes seguimos añadiendo nuevo contenido musical y propuestas de juego—, puedes continuar fácilmente eligiendo el plan que mejor te venga:</p>

        <ul style="color: #334155; padding-left: 20px; margin: 16px 0;">
          <li style="margin-bottom: 6px;"><strong>Plan Mensual:</strong> 3,90 €/mes <em>(sin permanencia, cancelas con un clic cuando quieras)</em>.</li>
          <li><strong>Plan Anual:</strong> 39 €/año <em>(te ahorras 2 meses al año)</em>.</li>
        </ul>

        <div style="text-align: center; margin: 26px 0;">
          <a href="https://musicabalu.com/tienda" style="background-color: #F4436C; color: white; padding: 13px 28px; text-decoration: none; border-radius: 999px; font-weight: bold; display: inline-block; font-size: 1rem;">
            Seguir en la Biblioteca Familiar →
          </a>
        </div>

        <p style="font-size: 0.92rem; color: #64748b;">Si prefieres no continuar, no tienes que hacer nada: al llegar la fecha no se realizará ningún cobro y mantendrás tu acceso gratuito a nuestras muestras abiertas siempre que quieras.</p>

        <p style="margin-top: 24px; margin-bottom: 0;">
          Un abrazo enorme,<br/>
          <strong>Javi · Musicabalú</strong>
        </p>
      </div>
    </div>
  `;

  return { subject, bodyHtml };
}

/**
 * Procesa avisos automáticos de fin de acceso gratuito/regalo (talleres 1 mes o tarjetas regalo 1 año).
 * NUNCA envía a suscriptores de pago (renovación automática en Stripe), ni a alumnos presenciales activos,
 * ni a centros colaboradores (entorno_*).
 */
export async function processTrialExpiryEmails({ sendNow = false } = {}) {
  const now = new Date();
  const minWindow = new Date(now.getTime() - DAYS_AFTER * 24 * 60 * 60 * 1000);
  const maxWindow = new Date(now.getTime() + DAYS_BEFORE * 24 * 60 * 60 * 1000);

  const unsubs = await prisma.adminNote.findMany({
    where: { category: "EmailBaja" },
    select: { title: true },
  });
  const unsubSet = new Set(unsubs.map((u) => (u.title || "").toLowerCase().trim()));

  const candidates = await prisma.user.findMany({
    where: {
      hasActiveSub: true,
      subExpiresAt: {
        gte: minWindow,
        lte: maxWindow,
      },
      role: { not: "admin" },
      email: {
        notIn: ["musicabalu@gmail.com", "hola@musicabalu.com", "jamusanchez@gmail.com"],
      },
      orders: {
        none: { productType: "subscription", status: "completed" },
      },
    },
    include: {
      enrollments: { where: { status: "active" } },
      giftCodesRedeemed: { orderBy: { redeemedAt: "desc" }, take: 1 },
      activityLogs: {
        where: { action: "Trial Expiry Email" },
        take: 1,
      },
    },
  });

  const eligible = [];
  for (const user of candidates) {
    if (!user.email) continue;
    const email = user.email.toLowerCase().trim();
    if (unsubSet.has(email)) continue;
    if (user.role?.includes("entorno_")) continue;
    if (user.enrollments.length > 0) continue; // Ya es alumno presencial activo
    if (user.activityLogs.length > 0) continue; // Ya recibió este aviso

    const isAnnualGift = Boolean(
      user.giftCodesRedeemed[0] && user.giftCodesRedeemed[0].durationMonths >= 6
    );
    const firstName = (user.name || "familia").split(" ")[0];

    eligible.push({
      user,
      email,
      firstName,
      expiresAt: user.subExpiresAt,
      isAnnualGift,
    });
  }

  const summary = {
    mode: sendNow ? "live" : "preview_only",
    eligibleCount: eligible.length,
    eligibleEmails: eligible.map((e) => ({
      email: e.email,
      expiresAt: e.expiresAt,
      isAnnualGift: e.isAnnualGift,
    })),
    sentResults: [],
  };

  if (!sendNow || eligible.length === 0) {
    return summary;
  }

  if (!process.env.EMAIL_SERVER) {
    throw new Error("EMAIL_SERVER no configurado");
  }

  const transport = createTransport(process.env.EMAIL_SERVER);
  const fromAddress = process.env.EMAIL_FROM || "Musicabalú <hola@musicabalu.com>";

  for (const item of eligible) {
    try {
      const { subject, bodyHtml } = buildTrialExpiryEmail({
        firstName: item.firstName,
        expiresAt: item.expiresAt,
        isAnnualGift: item.isAnnualGift,
      });

      const fullHtml = `${bodyHtml}${getNewsletterFooterHtml(item.email, true)}`;

      await transport.sendMail({
        from: fromAddress,
        to: item.email,
        replyTo: "hola@musicabalu.com",
        subject,
        html: fullHtml,
      });

      await prisma.activityLog.create({
        data: {
          userId: item.user.id,
          action: "Trial Expiry Email",
          details: `Aviso de fin de acceso gratuito enviado (${subject})`,
        },
      });

      summary.sentResults.push({ email: item.email, status: "sent" });
    } catch (err) {
      console.error(`Error enviando aviso caducidad a ${item.email}:`, err);
      summary.sentResults.push({ email: item.email, status: "error", error: err.message });
    }
  }

  return summary;
}
