import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import RepertorioClient from './RepertorioClient';
import { DEFAULT_REPERTORIO_DATA } from './defaultRepertorioData';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

function normalizeKey(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,]/g, '')
    .trim();
}

export default async function AdminRepertorioPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  // 1. Leer estado guardado en BD (o usar importación inicial de Excel)
  let initialData = DEFAULT_REPERTORIO_DATA;
  let updatedAt = null;
  try {
    const saved = await prisma.adminNote.findFirst({
      where: { category: 'RepertorioPlanificador' },
      orderBy: { updatedAt: 'desc' },
    });
    if (saved?.content) {
      const parsed = JSON.parse(saved.content);
      if (parsed && Array.isArray(parsed.canciones) && Array.isArray(parsed.recitados)) {
        initialData = parsed;
        updatedAt = saved.updatedAt.toISOString();
      }
    }
  } catch (err) {
    console.error('Error leyendo RepertorioPlanificador:', err);
  }

  // 2. Leer archivos reales publicados en la web para cruce automático en vivo
  const liveCatalog = {
    comunidadCanciones: [],
    comunidadRecitados: [],
    comunidadKaraokes: [],
    formacionesCanciones: [],
    formacionesRecitados: [],
    formacionesKaraokes: [],
  };

  try {
    const comPath = path.join(process.cwd(), 'public', 'audios', 'comunidad_titulos.json');
    if (fs.existsSync(comPath)) {
      const comData = JSON.parse(fs.readFileSync(comPath, 'utf8'));
      for (const [url, title] of Object.entries(comData)) {
        const key = normalizeKey(title);
        if (url.includes('canciones/')) liveCatalog.comunidadCanciones.push(key);
        else if (url.includes('recitados/')) liveCatalog.comunidadRecitados.push(key);
        else if (url.includes('karaokes/')) liveCatalog.comunidadKaraokes.push(key);
      }
    }

    const formPath = path.join(process.cwd(), 'public', 'audios', 'titulos.json');
    if (fs.existsSync(formPath)) {
      const formData = JSON.parse(fs.readFileSync(formPath, 'utf8'));
      for (const [url, title] of Object.entries(formData)) {
        const key = normalizeKey(title);
        if (url.includes('canciones/')) liveCatalog.formacionesCanciones.push(key);
        else if (url.includes('recitados/')) liveCatalog.formacionesRecitados.push(key);
        else if (url.includes('karaokes/')) liveCatalog.formacionesKaraokes.push(key);
      }
    }
  } catch (err) {
    console.error('Error leyendo JSONs de audios:', err);
  }

  return (
    <RepertorioClient
      initialData={initialData}
      initialUpdatedAt={updatedAt}
      liveCatalog={liveCatalog}
    />
  );
}
