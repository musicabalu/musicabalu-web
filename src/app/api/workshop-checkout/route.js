import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import Stripe from "stripe";
import { getWorkshopCapacity } from "@/lib/workshopCapacity";

const prisma = new PrismaClient();

const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY || "sk_test_dummy_key_until_configured",
  {
    apiVersion: "2023-10-16",
  }
);

function parseBirthDateHelper(input) {
  if (!input) return null;
  const trimmed = String(input).trim();
  const dmy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const day = parseInt(dmy[1], 10);
    const month = parseInt(dmy[2], 10) - 1;
    const year = parseInt(dmy[3], 10);
    const d = new Date(year, month, day);
    if (!isNaN(d.getTime())) return d;
  }
  const iso = new Date(trimmed);
  if (!isNaN(iso.getTime())) return iso;
  return null;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      workshopId,
      adultName,
      email,
      phone,
      childName,
      childBirthDate,
      acceptedTerms,
    } = body;

    if (!workshopId || !adultName || !email || !phone || !childName || !childBirthDate) {
      return NextResponse.json(
        { error: "Todos los campos marcados con asterisco (*) son obligatorios." },
        { status: 400 }
      );
    }

    if (!acceptedTerms) {
      return NextResponse.json(
        { error: "Debes aceptar las normas del aula y la política de privacidad." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanAdultName = adultName.trim();
    const cleanChildName = childName.trim();
    const cleanBirthDate = childBirthDate.trim();
    const cleanPhone = phone.trim();

    // 1. Validar edad del peque (0 a 36 meses estricto)
    const parsedBirth = parseBirthDateHelper(cleanBirthDate);
    if (!parsedBirth) {
      return NextResponse.json(
        { error: "Por favor, introduce una fecha de nacimiento válida." },
        { status: 400 }
      );
    }

    const today = new Date();
    if (parsedBirth > today) {
      return NextResponse.json(
        { error: "La fecha de nacimiento no puede ser en el futuro." },
        { status: 400 }
      );
    }

    let ageMonths = (today.getFullYear() - parsedBirth.getFullYear()) * 12;
    ageMonths -= parsedBirth.getMonth();
    ageMonths += today.getMonth();
    if (today.getDate() < parsedBirth.getDate()) {
      ageMonths -= 1;
    }

    if (ageMonths > 36) {
      return NextResponse.json(
        {
          error:
            "Este taller está diseñado exclusivamente para peques de 0 a 36 meses (hasta 3 años). Para niños mayores, consúltanos por nuestros grupos regulares de mayores.",
        },
        { status: 400 }
      );
    }

    // 2. Comprobar taller y aforo disponible
    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
    });

    if (!workshop || !workshop.isActive || workshop.isSoldOut) {
      return NextResponse.json(
        { error: "Este taller ya no se encuentra disponible o está completo." },
        { status: 400 }
      );
    }

    const soldCount = await prisma.order.count({
      where: {
        productType: "workshop",
        productId: workshop.id,
        status: "completed",
      },
    });

    const maxCapacity = getWorkshopCapacity(workshop);
    if (soldCount >= maxCapacity) {
      await prisma.workshop.update({
        where: { id: workshop.id },
        data: { isSoldOut: true },
      });
      return NextResponse.json(
        { error: "Lo sentimos, se acaban de agotar las plazas para este taller." },
        { status: 400 }
      );
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      `https://${request.headers.get("host")}`;

    const locationAndSession = (workshop.title || "").replace(/^Taller en\s+/i, "");
    const cleanDescription = locationAndSession
      ? `${locationAndSession} — ${workshop.dateText}`
      : workshop.dateText;

    // 3. Crear sesión de pago en Stripe con metadatos ya validados
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: cleanEmail,
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Taller: Un peque (0-36 meses) + un adulto",
              description: cleanDescription,
            },
            unit_amount: 2000, // 20,00 €
          },
          quantity: 1,
        },
      ],
      metadata: {
        type: "workshop",
        productType: "workshop",
        workshopId: workshop.id,
        productName: `Taller: Un peque + un adulto · ${workshop.title} (${workshop.dateText})`,
        adultName: cleanAdultName,
        email: cleanEmail,
        phone: cleanPhone,
        childName: cleanChildName,
        childBirthDate: cleanBirthDate,
        childAgeMonths: String(ageMonths),
      },
      success_url: `${origin}/inscripcion/exito?taller=1`,
      cancel_url: `${origin}/talleres`,
    });

    return NextResponse.json({ checkoutUrl: checkoutSession.url });
  } catch (error) {
    console.error("Error creando sesión de Stripe para taller:", error);
    return NextResponse.json(
      { error: "Hubo un error al preparar el pago. Por favor, inténtalo de nuevo." },
      { status: 500 }
    );
  }
}

// GET de compatibilidad: Si alguien hace clic directo en el endpoint, lo llevamos a la página con el formulario validado
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const workshopId = searchParams.get("workshopId");
  const target = workshopId ? `/talleres?taller=${workshopId}` : "/talleres";
  return NextResponse.redirect(new URL(target, request.url));
}
