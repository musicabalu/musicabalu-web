import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const CATEGORY = 'GuiaEmpiFeedback';

function isAllowedEntorno(role) {
  return role === 'admin' || Boolean(role?.includes('entorno_'));
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { email: true, name: true, role: true },
    });

    if (!user || !isAllowedEntorno(user.role)) {
      return NextResponse.json({ error: 'Acceso restringido a centros colaboradores' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const fetchAll = searchParams.get('all') === 'true';

    if (fetchAll) {
      if (user.role !== 'admin') {
        return NextResponse.json({ error: 'Solo administrador' }, { status: 403 });
      }
      const notes = await prisma.adminNote.findMany({
        where: { category: CATEGORY },
        orderBy: { updatedAt: 'desc' },
      });
      const responses = notes.map((n) => {
        let data = {};
        try {
          data = JSON.parse(n.content);
        } catch {
          data = {};
        }
        return {
          id: n.id,
          email: n.title,
          updatedAt: n.updatedAt,
          createdAt: n.createdAt,
          ...data,
        };
      });
      return NextResponse.json({ success: true, responses });
    }

    const own = await prisma.adminNote.findFirst({
      where: { category: CATEGORY, title: user.email },
      orderBy: { updatedAt: 'desc' },
    });

    if (!own) {
      return NextResponse.json({ success: true, response: null });
    }

    let data = null;
    try {
      data = JSON.parse(own.content);
    } catch {
      data = null;
    }

    return NextResponse.json({
      success: true,
      response: data,
      updatedAt: own.updatedAt,
    });
  } catch (error) {
    console.error('Error leyendo feedback guía EMPI:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { email: true, name: true, role: true },
    });

    if (!user || !isAllowedEntorno(user.role)) {
      return NextResponse.json({ error: 'Acceso restringido a centros colaboradores' }, { status: 403 });
    }

    const body = await req.json();
    const payload = {
      nombre: String(body.nombre || user.name || user.email.split('@')[0]).trim().slice(0, 120),
      email: user.email,
      rol: user.role,
      aula: String(body.aula || '').trim().slice(0, 80),
      momentos: Array.isArray(body.momentos) ? body.momentos.map((m) => String(m).slice(0, 80)) : [],
      otrosMomentos: String(body.otrosMomentos || '').trim().slice(0, 400),
      momentoPrioritario: String(body.momentoPrioritario || '').trim().slice(0, 400),
      cancionesFavoritas: Array.isArray(body.cancionesFavoritas)
        ? body.cancionesFavoritas.map((c) => String(c).slice(0, 120))
        : [],
      cancionesExperiencia: String(body.cancionesExperiencia || '').trim().slice(0, 1000),
      queFalta: String(body.queFalta || '').trim().slice(0, 1000),
      formatosUtiles: Array.isArray(body.formatosUtiles)
        ? body.formatosUtiles.map((f) => String(f).slice(0, 120))
        : [],
      otrosFormatos: String(body.otrosFormatos || '').trim().slice(0, 400),
      comentarios: String(body.comentarios || '').trim().slice(0, 1200),
    };

    const existing = await prisma.adminNote.findFirst({
      where: { category: CATEGORY, title: user.email },
      orderBy: { updatedAt: 'desc' },
    });

    let saved;
    if (existing) {
      saved = await prisma.adminNote.update({
        where: { id: existing.id },
        data: { content: JSON.stringify(payload) },
      });
    } else {
      saved = await prisma.adminNote.create({
        data: {
          title: user.email,
          category: CATEGORY,
          content: JSON.stringify(payload),
        },
      });
    }

    return NextResponse.json({
      success: true,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error('Error guardando feedback guía EMPI:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 });
    }

    await prisma.adminNote.deleteMany({
      where: { id, category: CATEGORY },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error eliminando feedback guía EMPI:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
