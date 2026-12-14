import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import InscripcionesClient from "./InscripcionesClient";
import BackButton from "@/components/BackButton";

export const dynamic = 'force-dynamic';

export default async function InscripcionesPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const q = resolvedParams?.q || '';

  let groups = await prisma.group.findMany({
    include: {
      enrollments: {
        where: {
          status: 'active',
          email: { not: 'jamusanchez@gmail.com' }
        },
        orderBy: {
          createdAt: 'asc'
        }
      }
    }
  });

  const cancelledEnrollments = await prisma.enrollment.findMany({
    where: {
      status: 'cancelled',
      email: { not: 'jamusanchez@gmail.com' }
    },
    include: {
      group: true
    },
    orderBy: {
      updatedAt: 'desc'
    }
  });

  const days = { 'Lunes': 1, 'Martes': 2, 'Miércoles': 3, 'Jueves': 4, 'Viernes': 5, 'Sábado': 6, 'Domingo': 7 };
  groups.sort((a, b) => {
    const dayA = a.schedule.split(' ')[0];
    const dayB = b.schedule.split(' ')[0];
    if (days[dayA] !== days[dayB]) {
      return (days[dayA] || 99) - (days[dayB] || 99);
    }
    const timeA = a.schedule.split(' ')[1] || '';
    const timeB = b.schedule.split(' ')[1] || '';
    return timeA.localeCompare(timeB);
  });

  const serializedCancelled = cancelledEnrollments.map((e) => ({
    ...e,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
    groupName: e.group?.name || 'Grupo',
    groupSchedule: e.group?.schedule || '',
  }));

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <BackButton href="/admin" />
      <h1 style={{ fontSize: '2rem', marginBottom: '8px', color: '#333' }}>Buscador de Alumnos e Historial de Bajas</h1>
      <p style={{ color: '#666', marginBottom: '26px' }}>
        Encuentra rápidamente a cualquier familia activa por nombre o consulta el registro histórico de alumnos dados de baja.
      </p>
      
      <InscripcionesClient
        initialGroups={groups}
        initialCancelled={serializedCancelled}
        initialSearch={q}
      />
    </div>
  );
}
