import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';
import { redirect } from 'next/navigation';
import fs from 'fs';
import path from 'path';
import BibliotecaTabs from '@/components/comunidad/BibliotecaTabs';
import GuiaAulaColaborativaClient from './GuiaAulaColaborativaClient';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Guía de Aula Colaborativa | Entorno Musicabalú',
};

export default async function GuiaAulaColaborativaPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { enrollments: { where: { status: { in: ['active', 'pending'] } } } },
  });

  const isEntornoCentro = Boolean(user?.role?.includes('entorno_'));
  const isAdmin = user?.role === 'admin';
  if (!isEntornoCentro && !isAdmin) {
    redirect('/dashboard');
  }

  const isPresential = Boolean(user?.enrollments?.some((e) => e.status === 'active' || e.status === 'pending'));

  // Cargar aportación previa de esta educadora si existe
  let initialResponse = null;
  let initialUpdatedAt = null;
  try {
    const own = await prisma.adminNote.findFirst({
      where: { category: 'GuiaEmpiFeedback', title: user.email },
      orderBy: { updatedAt: 'desc' },
    });
    if (own?.content) {
      initialResponse = JSON.parse(own.content);
      initialUpdatedAt = own.updatedAt.toISOString();
    }
  } catch (err) {
    console.error('Error leyendo aportación previa guía aula:', err);
  }

  // Cargar catálogo real de canciones y recitados
  const canciones = [];
  const recitados = [];
  try {
    const titulosPath = path.join(process.cwd(), 'public', 'audios', 'comunidad_titulos.json');
    const fileContents = fs.readFileSync(titulosPath, 'utf8');
    const data = JSON.parse(fileContents);
    const keysInOrder = Array.from(fileContents.matchAll(/"([^"]+)"\s*:/g)).map((m) => m[1]);
    keysInOrder.forEach((url) => {
      if (url.includes('canciones/') && data[url]) canciones.push(data[url]);
      if (url.includes('recitados/') && data[url]) recitados.push(data[url]);
    });
  } catch (err) {
    console.error('Error leyendo comunidad_titulos.json:', err);
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <BibliotecaTabs isPresential={isPresential} role={user.role} />
      <div style={{ marginTop: '1.5rem' }}>
        <GuiaAulaColaborativaClient
          defaultName={user.name || user.email.split('@')[0]}
          initialResponse={initialResponse}
          initialUpdatedAt={initialUpdatedAt}
          canciones={canciones}
          recitados={recitados}
        />
      </div>
    </div>
  );
}
