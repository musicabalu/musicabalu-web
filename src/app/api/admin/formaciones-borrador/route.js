import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const CATEGORY = 'FormacionBorrador8h';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const record = await prisma.adminNote.findFirst({
      where: { category: CATEGORY },
      orderBy: { updatedAt: 'desc' },
    });

    if (!record) {
      return NextResponse.json({ success: true, data: null, updatedAt: null });
    }

    let parsed = null;
    try {
      parsed = JSON.parse(record.content);
    } catch {
      parsed = null;
    }

    return NextResponse.json({
      success: true,
      data: parsed,
      updatedAt: record.updatedAt,
    });
  } catch (error) {
    console.error('Error leyendo borrador de formaciones:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { data } = await req.json();
    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
    }

    const serialized = JSON.stringify(data);
    const existing = await prisma.adminNote.findFirst({
      where: { category: CATEGORY },
      orderBy: { updatedAt: 'desc' },
    });

    let saved;
    if (existing) {
      saved = await prisma.adminNote.update({
        where: { id: existing.id },
        data: { content: serialized },
      });
    } else {
      saved = await prisma.adminNote.create({
        data: {
          title: 'Borrador Formación 8h, Monográficos 4h y Vídeos',
          category: CATEGORY,
          content: serialized,
        },
      });
    }

    return NextResponse.json({
      success: true,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error('Error guardando borrador de formaciones:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    await prisma.adminNote.deleteMany({
      where: { category: CATEGORY },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error restaurando borrador de formaciones:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
