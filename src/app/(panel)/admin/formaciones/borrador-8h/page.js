import React from 'react';
import { PrismaClient } from '@prisma/client';
import { DEFAULT_BORRADOR_DATA } from './defaultData';
import BorradorFormacionClient from './BorradorFormacionClient';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Borrador Formación 8h, Monográficos 4h y Vídeos | Admin Musicabalú',
};

export default async function BorradorFormacion8hPage() {
  let initialData = DEFAULT_BORRADOR_DATA;
  let initialUpdatedAt = null;

  try {
    const record = await prisma.adminNote.findFirst({
      where: { category: 'FormacionBorrador8h' },
      orderBy: { updatedAt: 'desc' },
    });

    if (record?.content) {
      const parsed = JSON.parse(record.content);
      initialData = {
        guion8h: parsed.guion8h || DEFAULT_BORRADOR_DATA.guion8h,
        monograficoEducadores4h:
          parsed.monograficoEducadores4h || DEFAULT_BORRADOR_DATA.monograficoEducadores4h,
        monograficoFamilias4h:
          parsed.monograficoFamilias4h || DEFAULT_BORRADOR_DATA.monograficoFamilias4h,
        videos: Array.isArray(parsed.videos) && parsed.videos.length > 0
          ? parsed.videos
          : DEFAULT_BORRADOR_DATA.videos,
      };
      initialUpdatedAt = record.updatedAt.toISOString();
    }
  } catch (err) {
    console.error('Error cargando borrador de formaciones:', err);
  }

  return (
    <BorradorFormacionClient
      initialData={initialData}
      initialUpdatedAt={initialUpdatedAt}
    />
  );
}
