import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import RepertorioClient from './RepertorioClient';
import { DEFAULT_REPERTORIO_DATA } from './defaultRepertorioData';
import { VIDEO_PILLS } from '@/data/videoPills';
import { BLOG_POSTS } from '@/data/blogPosts';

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

  // 1. Leer estado guardado en BD (o usar importación inicial)
  let initialData = {
    ...DEFAULT_REPERTORIO_DATA,
    karaokePlan: {},
    pildoraPlan: {},
    blogIdeas: [],
  };
  let updatedAt = null;
  try {
    const saved = await prisma.adminNote.findFirst({
      where: { category: 'RepertorioPlanificador' },
      orderBy: { updatedAt: 'desc' },
    });
    if (saved?.content) {
      const parsed = JSON.parse(saved.content);
      if (parsed && Array.isArray(parsed.canciones) && Array.isArray(parsed.recitados)) {
        initialData = {
          canciones: parsed.canciones,
          recitados: parsed.recitados,
          karaokePlan: parsed.karaokePlan || {},
          pildoraPlan: parsed.pildoraPlan || {},
          blogIdeas: Array.isArray(parsed.blogIdeas) ? parsed.blogIdeas : [],
        };
        updatedAt = saved.updatedAt.toISOString();
      }
    }
  } catch (err) {
    console.error('Error leyendo RepertorioPlanificador:', err);
  }

  // 2. Leer guiones de /admin/guiones en vivo (próximas píldoras)
  let liveScripts = [];
  try {
    const rows = await prisma.videoScript.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        title: true,
        status: true,
        order: true,
      },
    });
    liveScripts = rows;
  } catch (err) {
    console.error('Error leyendo VideoScript:', err);
  }

  // 3. Leer archivos reales publicados en la web para cruce automático en vivo
  const liveCatalog = {
    comunidadCanciones: [],
    comunidadRecitados: [],
    comunidadKaraokes: [],
    formacionesCanciones: [],
    formacionesRecitados: [],
    formacionesKaraokes: [],
    allKaraokes: [], // lista completa con título real y estado en Comunidad / Formaciones
  };

  try {
    const karaokeMap = new Map();
    const comPath = path.join(process.cwd(), 'public', 'audios', 'comunidad_titulos.json');
    if (fs.existsSync(comPath)) {
      const comData = JSON.parse(fs.readFileSync(comPath, 'utf8'));
      for (const [url, title] of Object.entries(comData)) {
        const key = normalizeKey(title);
        if (url.includes('canciones/')) liveCatalog.comunidadCanciones.push(key);
        else if (url.includes('recitados/')) liveCatalog.comunidadRecitados.push(key);
        else if (url.includes('karaokes/')) {
          liveCatalog.comunidadKaraokes.push(key);
          karaokeMap.set(key, {
            key,
            titulo: title,
            url,
            enComunidad: true,
            enFormaciones: false,
          });
        }
      }
    }

    const formPath = path.join(process.cwd(), 'public', 'audios', 'titulos.json');
    if (fs.existsSync(formPath)) {
      const formData = JSON.parse(fs.readFileSync(formPath, 'utf8'));
      for (const [url, title] of Object.entries(formData)) {
        const key = normalizeKey(title);
        if (url.includes('canciones/')) liveCatalog.formacionesCanciones.push(key);
        else if (url.includes('recitados/')) liveCatalog.formacionesRecitados.push(key);
        else if (url.includes('karaokes/')) {
          liveCatalog.formacionesKaraokes.push(key);
          if (karaokeMap.has(key)) {
            karaokeMap.get(key).enFormaciones = true;
          } else {
            karaokeMap.set(key, {
              key,
              titulo: title,
              url,
              enComunidad: false,
              enFormaciones: true,
            });
          }
        }
      }
    }

    liveCatalog.allKaraokes = Array.from(karaokeMap.values());
  } catch (err) {
    console.error('Error leyendo JSONs de audios:', err);
  }

  // 4. Píldoras publicadas y Artículos de Blog publicados (resumen limpio sin HTML pesado)
  const publishedPills = VIDEO_PILLS.map((p) => ({
    id: p.id,
    numero: p.numero,
    title: p.title,
    categoriaLabel: p.categoriaLabel,
    categoriaIcon: p.categoriaIcon,
    youtubeUrl: p.youtubeUrl,
    isFree: Boolean(p.isFree),
  }));

  const publishedBlogs = BLOG_POSTS.map((b) => ({
    slug: b.slug,
    title: b.title,
    category: b.category,
    categoryColor: b.categoryColor,
    publishedAt: b.publishedAt,
    readTime: b.readTime,
  }));

  return (
    <RepertorioClient
      initialData={initialData}
      initialUpdatedAt={updatedAt}
      liveCatalog={liveCatalog}
      publishedPills={publishedPills}
      initialScripts={liveScripts}
      publishedBlogs={publishedBlogs}
    />
  );
}
