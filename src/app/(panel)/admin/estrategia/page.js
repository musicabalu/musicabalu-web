import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { estrategiaHtml } from './estrategiaData';
import { DEFAULT_ESTRATEGIA_STATE } from './defaultEstrategiaState';
import { VIDEO_PILLS } from '@/data/videoPills';
import EstrategiaHubClient from './EstrategiaHubClient';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Estrategia y Hoja de Ruta Viva | Admin Musicabalú',
};

export default async function EstrategiaPage({ searchParams }) {
  const params = await searchParams;
  const initialTab = params?.tab || 'dashboard';

  // 1. Extraer estilos y cuerpo del Documento Maestro
  const htmlContent = estrategiaHtml || '';
  const styleMatch = htmlContent.match(/<style>([\s\S]*?)<\/style>/);
  let masterStyles = styleMatch ? styleMatch[1] : '';
  const genericSelectors = ['body', 'h3', 'h4', 'p', 'table', 'th', 'td'];
  genericSelectors.forEach((sel) => {
    const regex = new RegExp(`(^|\\})\\s*(${sel})\\s*\\{`, 'g');
    masterStyles = masterStyles.replace(regex, `$1 .estrategia-doc $2 {`);
  });
  const bodyMatch = htmlContent.match(/<div class="page">([\s\S]*?)<\/div><!-- \/page -->/);
  const masterBody = bodyMatch ? bodyMatch[1] : '';

  // 2. Leer métricas en tiempo real desde Prisma + catálogo real
  const now = new Date();
  const excludedEmails = ['musicabalu@gmail.com', 'hola@musicabalu.com', 'jamusanchez@gmail.com'];

  const [
    groups,
    activeEnrolls,
    waitlistCount,
    completedOrders,
    paidSubsCount,
    activeTrialsCount,
    empiUsers,
    empiFeedbackCount,
    totalUsers,
    savedNote,
  ] = await Promise.all([
    prisma.group.findMany({ select: { capacity: true } }),
    prisma.enrollment.count({
      where: { status: 'active', email: { not: 'jamusanchez@gmail.com' } },
    }),
    prisma.waitlist.count({ where: { status: 'pending' } }),
    prisma.order.findMany({
      where: { status: 'completed' },
      select: { productType: true, amountTotal: true },
    }),
    prisma.user.count({
      where: {
        hasActiveSub: true,
        email: { notIn: excludedEmails },
        orders: { some: { productType: 'subscription', status: 'completed' } },
        OR: [{ subExpiresAt: null }, { subExpiresAt: { gte: now } }],
      },
    }),
    prisma.user.count({
      where: {
        hasActiveSub: true,
        email: { notIn: excludedEmails },
        orders: { none: { productType: 'subscription', status: 'completed' } },
        OR: [{ subExpiresAt: null }, { subExpiresAt: { gte: now } }],
      },
    }),
    prisma.user.findMany({
      where: {
        role: { contains: 'entorno_' },
        email: { notIn: excludedEmails },
      },
      include: { activityLogs: { take: 1 } },
    }),
    prisma.adminNote.count({ where: { category: 'GuiaEmpiFeedback' } }),
    prisma.user.count(),
    prisma.adminNote.findFirst({
      where: { category: 'EstrategiaViva' },
      orderBy: { updatedAt: 'desc' },
    }),
  ]);

  const totalCapacity = groups.reduce((acc, g) => acc + g.capacity, 0);
  const occupancyRate = totalCapacity > 0 ? Math.round((activeEnrolls / totalCapacity) * 100) : 0;

  let workshopStripeCents = 0;
  let workshopOrdersCount = 0;
  let storeStripeCents = 0;
  let boxesCount = 0;

  for (const o of completedOrders) {
    if (o.productType === 'workshop') {
      workshopStripeCents += o.amountTotal;
      workshopOrdersCount += 1;
    } else {
      storeStripeCents += o.amountTotal;
      if (o.productType !== 'subscription' && o.productType !== 'gift' && o.productType !== 'digital') {
        boxesCount += 1;
      }
    }
  }

  // Contar catálogo real (comunidad_titulos.json)
  let songsCount = 0;
  let recitadosCount = 0;
  try {
    const titulosPath = path.join(process.cwd(), 'public', 'audios', 'comunidad_titulos.json');
    const data = JSON.parse(fs.readFileSync(titulosPath, 'utf8'));
    Object.keys(data).forEach((k) => {
      if (k.includes('canciones/')) songsCount += 1;
      if (k.includes('recitados/')) recitadosCount += 1;
    });
  } catch {}

  const liveMetrics = {
    activeEnrolls,
    totalCapacity,
    occupancyRate,
    waitlistCount,
    workshopStripeRevenue: workshopStripeCents / 100,
    workshopOrdersCount,
    storeStripeRevenue: storeStripeCents / 100,
    boxesCount,
    paidSubsCount,
    activeTrialsCount,
    empiTotal: empiUsers.length,
    empiActive: empiUsers.filter((u) => u.activityLogs.length > 0).length,
    empiFeedbackCount,
    totalUsers,
    songsCount,
    recitadosCount,
    pillsCount: VIDEO_PILLS.length,
  };

  let initialState = DEFAULT_ESTRATEGIA_STATE;
  let initialUpdatedAt = null;
  if (savedNote?.content) {
    try {
      const parsed = JSON.parse(savedNote.content);
      initialState = {
        metrics: { ...DEFAULT_ESTRATEGIA_STATE.metrics, ...(parsed.metrics || {}) },
        focoAhora: Array.isArray(parsed.focoAhora) ? parsed.focoAhora : DEFAULT_ESTRATEGIA_STATE.focoAhora,
        parkingProyectos: Array.isArray(parsed.parkingProyectos)
          ? parsed.parkingProyectos
          : DEFAULT_ESTRATEGIA_STATE.parkingProyectos,
        roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : DEFAULT_ESTRATEGIA_STATE.roadmap,
      };
      initialUpdatedAt = savedNote.updatedAt.toISOString();
    } catch {}
  }

  return (
    <div style={{ padding: '10px 20px 20px 20px' }}>
      <EstrategiaHubClient
        initialState={initialState}
        initialUpdatedAt={initialUpdatedAt}
        liveMetrics={liveMetrics}
        masterStyles={masterStyles}
        masterBody={masterBody}
        initialTab={initialTab}
      />
    </div>
  );
}
