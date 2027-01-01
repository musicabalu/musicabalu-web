import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { PrismaClient } from "@prisma/client";
import fs from 'fs';
import path from 'path';
import styles from '../page.module.css';
import AudioList from '@/components/comunidad/AudioList';
import BibliotecaTabs from '@/components/comunidad/BibliotecaTabs';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export default async function CancionesPage() {
  const FREE_CANCIONES = ["Cumbia Balú", "Duérmete", "Bota la pelota", "El corro especial"];
  
  const session = await getServerSession(authOptions);
  
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { enrollments: { where: { status: { in: ['active', 'pending'] } } } }
  });

  const isSubExpired = user?.subExpiresAt && new Date(user.subExpiresAt) < new Date();
  const hasActiveSub = Boolean(user?.hasActiveSub && !isSubExpired);
  const isEntornoCentro = Boolean(user?.role?.includes('entorno_'));
  const hasFullAccess = hasActiveSub || user?.enrollments.some(e => e.status === 'active') || user?.role === 'admin' || isEntornoCentro;
  const isPresential = user?.enrollments.some(e => e.status === 'active' || e.status === 'pending');
  const role = user?.role;

  // Leer el comunidad_titulos.json
  const titulosPath = path.join(process.cwd(), 'public', 'audios', 'comunidad_titulos.json');
  let tracks = [];

  try {
    const fileContents = fs.readFileSync(titulosPath, 'utf8');
    const data = JSON.parse(fileContents);

    // Extraer las claves en el orden exacto en el que aparecen en el texto del archivo
    const keysInOrder = Array.from(fileContents.matchAll(/"([^"]+)"\s*:/g)).map(m => m[1]);

    // Filtrar solo canciones y mantener el orden estricto
    keysInOrder.forEach((url) => {
      if (url.includes('canciones/') && data[url]) {
        tracks.push({ title: data[url], url, type: 'Canción' });
      }
    });
  } catch (error) {
    console.error("Error leyendo titulos.json:", error);
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <BibliotecaTabs isPresential={isPresential} role={role} />

      <div style={{ paddingBottom: '120px', marginTop: '2rem' }}>
        <AudioList tracks={tracks} hasFullAccess={hasFullAccess} freeTitles={FREE_CANCIONES} />
      </div>
    </div>
  );
}
