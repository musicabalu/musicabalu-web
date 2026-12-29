import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import { CAJA_REGALO_OUT_OF_STOCK } from '@/lib/storeStatus';

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || null;
    const userEmail = session?.user?.email || null;

    const { items, deliveryOption } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío' }, { status: 400 });
    }

    // Comprobar si hay suscripciones mezcladas
    const hasSubscription = items.some(item => item.type === 'subscription');
    if (hasSubscription && items.length > 1) {
      return NextResponse.json({ error: 'Las suscripciones deben comprarse de forma individual.' }, { status: 400 });
    }

    const isSubscription = hasSubscription;
    const hasPhysical = items.some(item => 
      item.type === 'printful_merch' || 
      item.type === 'physical_kit' || 
      item.type === 'gift_box' || 
      item.type === 'Caja Regalo Física' || 
      item.id === 'paquete_regalo'
    );
    const hasGiftCard = items.some(item =>
      item.id === 'regala_musicabalu' ||
      item.type === 'gift' ||
      item.type === 'Tarjeta Regalo'
    );
    const giftQuantity = items
      .filter(item =>
        item.id === 'regala_musicabalu' ||
        item.type === 'gift' ||
        item.type === 'Tarjeta Regalo'
      )
      .reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);
    const isGiftOnly = hasGiftCard && !hasPhysical && !isSubscription;

    if (CAJA_REGALO_OUT_OF_STOCK && hasPhysical) {
      return NextResponse.json(
        { error: 'La Caja Regalo física se encuentra temporalmente sin existencias. Retírala del carrito para continuar.' },
        { status: 400 }
      );
    }

    // Mapear productos del carrito a line_items de Stripe
    const line_items = items.map(item => {
      const metadataStr = Object.entries(item.metadata || {}).map(([k,v]) => `${k}: ${v}`).join(', ');
      const desc = metadataStr ? `${item.name} (${metadataStr})` : item.name;

      // Calcular precio en céntimos (asegurándonos de quitar formato si es necesario, aunque en el contexto pasamos price como number/string de euros?)
      // Wait, let's verify what `item.price` is. In tiend/page.js we pass formattedPrice!
      // We must fetch from DB to be secure.
      return {
        id: item.id,
        desc,
        quantity: item.quantity
      };
    });

    // Fetchear los precios reales de la BD por seguridad
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: items.map(i => i.id) } }
    });

    let cartTotalCents = 0;

    const stripeLineItems = line_items.map(clientItem => {
      const dbProd = dbProducts.find(p => p.id === clientItem.id);
      if (!dbProd) throw new Error("Producto no encontrado");

      cartTotalCents += dbProd.price * clientItem.quantity;

      const priceData = {
        currency: 'eur',
        product_data: {
          name: clientItem.desc,
        },
        unit_amount: dbProd.price, // Precio real en céntimos
      };

      if (isSubscription) {
        const isAnnual = dbProd.id === 'sub_anual' || dbProd.id === 'sub_anual_empi' || dbProd.name.toLowerCase().includes('anual') || dbProd.price >= 3000;
        priceData.recurring = { interval: isAnnual ? 'year' : 'month' };
      }

      return {
        price_data: priceData,
        quantity: clientItem.quantity,
      };
    });

    const cartSummary = items.map(i => `${i.quantity}x ${i.name}`).join(' + ');
    
    const isFreeShipping = cartTotalCents >= 5500;

    const rateClase = {
      shipping_rate_data: {
        type: 'fixed_amount',
        fixed_amount: { amount: 0, currency: 'eur' },
        display_name: 'Recoger en clase (Familias de clases presenciales)',
        delivery_estimate: { minimum: { unit: 'business_day', value: 1 }, maximum: { unit: 'business_day', value: 3 } },
      },
    };

    const rateMurcia = {
      shipping_rate_data: {
        type: 'fixed_amount',
        fixed_amount: { amount: 0, currency: 'eur' },
        display_name: 'Murcia (Punto acordado - contactar previamente)',
        delivery_estimate: { minimum: { unit: 'business_day', value: 1 }, maximum: { unit: 'business_day', value: 5 } },
      },
    };

    const rateDomicilio = {
      shipping_rate_data: {
        type: 'fixed_amount',
        fixed_amount: { amount: isFreeShipping ? 0 : 490, currency: 'eur' },
        display_name: isFreeShipping ? 'Envío a domicilio GRATIS' : 'Envío a domicilio (Península)',
        delivery_estimate: { minimum: { unit: 'business_day', value: 3 }, maximum: { unit: 'business_day', value: 7 } },
      },
    };

    let shippingOptionsList = [rateClase, rateMurcia, rateDomicilio];
    if (deliveryOption === 'murcia') {
      shippingOptionsList = [rateMurcia, rateClase, rateDomicilio];
    } else if (deliveryOption === 'domicilio') {
      shippingOptionsList = [rateDomicilio, rateClase, rateMurcia];
    }

    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'https://musicabalu.com';

    const thanksType = isSubscription
      ? 'subscription'
      : isGiftOnly
        ? 'gift'
        : (hasPhysical && hasGiftCard)
          ? 'mixed'
          : hasPhysical
            ? 'gift_box'
            : 'digital';

    // Crear la sesión de Stripe
    const sessionConfig = {
      payment_method_types: ['card'],
      mode: isSubscription ? 'subscription' : 'payment',
      allow_promotion_codes: true,
      customer_email: userEmail || undefined,
      phone_number_collection: { enabled: true },
      line_items: stripeLineItems,
      shipping_address_collection: hasPhysical ? { allowed_countries: ['ES'] } : undefined,
      shipping_options: hasPhysical ? shippingOptionsList : undefined,
      custom_fields: hasGiftCard ? [
        {
          key: "para_quien",
          label: {
            type: "custom",
            custom: "¿Para quién es el regalo? (ej. Lucas, Familia Pérez)",
          },
          type: "text",
          optional: true,
        },
        {
          key: "de_parte_de",
          label: {
            type: "custom",
            custom: "¿De parte de quién? (ej. Los abuelos Carmen y Juan)",
          },
          type: "text",
          optional: true,
        },
      ] : undefined,
      
      metadata: {
        userId: userId || "",
        isCart: "true",
        productId: isGiftOnly ? "regala_musicabalu" : ("cart_" + Date.now()),
        productType: isSubscription
          ? 'subscription'
          : isGiftOnly
            ? 'gift'
            : hasPhysical
              ? 'gift_box'
              : 'digital',
        productName: cartSummary.substring(0, 499), // Stripe tiene límite
        hasPhysical: hasPhysical ? 'true' : 'false',
        hasGiftCard: hasGiftCard ? 'true' : 'false',
        giftQuantity: String(giftQuantity),
        deliveryOption: hasPhysical
          ? (deliveryOption === 'murcia' 
              ? 'Murcia (Punto acordado)' 
              : deliveryOption === 'domicilio' 
                ? 'Envío a domicilio' 
                : 'Recoger en clase')
          : 'Entrega digital (Email)',
      },

      success_url: `${origin}/tienda/gracias?session_id={CHECKOUT_SESSION_ID}&type=${thanksType}`,
      cancel_url: `${origin}/tienda?openCart=true`,
    };

    if (isSubscription) {
      sessionConfig.subscription_data = {
        metadata: {
          userId: userId || "",
          isCart: "true"
        }
      };
    }

    const stripeSession = await stripe.checkout.sessions.create(sessionConfig);

    return NextResponse.json({ url: stripeSession.url });

  } catch (error) {
    console.error('Error creando sesión de carrito:', error);
    return NextResponse.json({ error: 'Error interno procesando el carrito' }, { status: 500 });
  }
}
