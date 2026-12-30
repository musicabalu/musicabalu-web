'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  MODOS_MLT,
  METRICAS_MLT,
  ESTADOS_PRODUCCION,
  CALENDARIO_ESCOLAR_26_27,
  DEFAULT_REPERTORIO_DATA,
} from './defaultRepertorioData';

function normalizeKey(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,]/g, '')
    .trim();
}

function getEstadoMeta(estado) {
  return ESTADOS_PRODUCCION.find((e) => e.id === estado) || ESTADOS_PRODUCCION[3];
}

const BLOG_ESTADOS = [
  { id: 'idea', label: 'Idea', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  { id: 'borrador', label: 'En borrador', bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  { id: 'listo', label: 'Listo para publicar', bg: '#e0f2fe', color: '#075985', border: '#7dd3fc' },
  { id: 'publicado', label: 'Publicado', bg: '#dcfce7', color: '#166534', border: '#86efac' },
];

const BLOG_CATEGORIAS = [
  'Juegos en Casa',
  'Pedagogía MLT',
  'Recursos y Materiales',
  'Familias 0–3 años',
  'Aula y Educadores',
];

const SCRIPT_STATUS_META = {
  Pendiente: { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
  Próxima: { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  Grabada: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
};

// Generar todos los viernes desde diciembre 2026 hasta agosto 2027 sincronizados con el calendario escolar
function buildFridaysCalendar() {
  const weeks = [];
  const start = new Date('2026-12-25T12:00:00');
  const end = new Date('2027-08-27T12:00:00');

  const cur = new Date(start);
  while (cur <= end) {
    const iso = cur.toISOString().slice(0, 10);
    const mon = new Date(cur);
    mon.setDate(cur.getDate() - 4);
    const sun = new Date(cur);
    sun.setDate(cur.getDate() + 2);
    const monIso = mon.toISOString().slice(0, 10);
    const sunIso = sun.toISOString().slice(0, 10);

    let periodo = null;
    for (const v of CALENDARIO_ESCOLAR_26_27.vacaciones) {
      if (iso >= v.start && iso <= v.end) {
        periodo = v;
        break;
      }
    }

    const eventosSemana = CALENDARIO_ESCOLAR_26_27.eventosPuntuales.filter(
      (ev) => ev.date >= monIso && ev.date <= sunIso
    );

    const monthLabel = cur.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    const dayLabel = cur.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });

    let trimestre = 'Verano 2027';
    if (iso <= '2026-12-31') trimestre = '1er Trimestre · Navidad 2026';
    else if (iso <= '2027-03-31') trimestre = '2º Trimestre (Ene – Mar 2027)';
    else if (iso <= '2027-06-22') trimestre = '3er Trimestre (Abr – Jun 2027)';

    weeks.push({
      iso,
      dayLabel,
      monthLabel: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
      trimestre,
      periodo,
      eventosSemana,
      isLectiva: !periodo,
    });

    cur.setDate(cur.getDate() + 7);
  }
  return weeks;
}

const ALL_FRIDAYS = buildFridaysCalendar();

const EMPTY_FORM_CANCION = {
  titulo: '',
  modo: '',
  metrica: '',
  letra: 'cl',
  tono: '',
  comunidad: false,
  formaciones: false,
  gratuito: false,
  estado: 'hueco',
  fechaPrevista: '',
  notas: '',
};

const EMPTY_FORM_RECITADO = {
  titulo: '',
  metrica: '',
  letra: 'cl',
  comunidad: false,
  formaciones: false,
  gratuito: false,
  estado: 'hueco',
  fechaPrevista: '',
  notas: '',
};

const EMPTY_FORM_BLOG = {
  titulo: '',
  categoria: 'Juegos en Casa',
  estado: 'idea',
  fechaPrevista: '',
  notas: '',
};

export default function RepertorioClient({
  initialData,
  initialUpdatedAt,
  liveCatalog,
  publishedPills = [],
  initialScripts = [],
  publishedBlogs = [],
}) {
  const [data, setData] = useState({
    canciones: initialData.canciones || [],
    recitados: initialData.recitados || [],
    karaokePlan: initialData.karaokePlan || {},
    pildoraPlan: initialData.pildoraPlan || {},
    blogIdeas: initialData.blogIdeas || [],
  });
  const [scripts, setScripts] = useState(initialScripts);
  const [activeTab, setActiveTab] = useState('canciones'); // canciones | recitados | karaokes | pildoras | blog | calendario | radar
  const [saveState, setSaveState] = useState('saved'); // saved | saving | error
  const [lastSaved, setLastSaved] = useState(initialUpdatedAt);
  const saveTimerRef = useRef(null);

  // Filtros Canciones
  const [searchC, setSearchC] = useState('');
  const [filterEstadoC, setFilterEstadoC] = useState('todos');
  const [filterModoC, setFilterModoC] = useState('todos');
  const [filterMetricaC, setFilterMetricaC] = useState('todos');
  const [filterLetraC, setFilterLetraC] = useState('todos');

  // Filtros Recitados
  const [searchR, setSearchR] = useState('');
  const [filterEstadoR, setFilterEstadoR] = useState('todos');
  const [filterMetricaR, setFilterMetricaR] = useState('todos');
  const [filterLetraR, setFilterLetraR] = useState('todos');

  // Filtros Karaokes
  const [searchK, setSearchK] = useState('');
  const [filterEstadoK, setFilterEstadoK] = useState('todos'); // todos | comunidad | pendientes

  // Filtros Píldoras (guiones)
  const [searchP, setSearchP] = useState('');
  const [filterEstadoP, setFilterEstadoP] = useState('todos'); // todos | Próxima | Grabada | Pendiente

  // Filtro Calendario
  const [calFilter, setCalFilter] = useState('curso'); // curso | todo | con_plan

  // Modal Crear / Editar
  const [modalOpen, setModalOpen] = useState(false);
  const [modalKind, setModalKind] = useState('cancion'); // cancion | recitado | blog
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM_CANCION);

  // Sets en vivo desde JSONs reales de la web
  const liveSets = useMemo(
    () => ({
      comC: new Set(liveCatalog?.comunidadCanciones || []),
      comR: new Set(liveCatalog?.comunidadRecitados || []),
      comK: new Set(liveCatalog?.comunidadKaraokes || []),
      formC: new Set(liveCatalog?.formacionesCanciones || []),
      formR: new Set(liveCatalog?.formacionesRecitados || []),
      formK: new Set(liveCatalog?.formacionesKaraokes || []),
    }),
    [liveCatalog]
  );

  // Mapa rápido canción normalizada -> metadata musical (para enriquecer Karaokes)
  const cancionMetaByKey = useMemo(() => {
    const map = {};
    for (const c of data.canciones || []) {
      map[normalizeKey(c.titulo)] = c;
    }
    return map;
  }, [data.canciones]);

  // Lista completa de Karaokes (25 reales) combinada con su planificación
  const karaokesList = useMemo(() => {
    const raw = liveCatalog?.allKaraokes || [];
    return raw.map((k) => {
      const plan = data.karaokePlan?.[k.key] || {};
      const songMeta = cancionMetaByKey[k.key] || null;
      const cancionEnComunidad = liveSets.comC.has(k.key) || Boolean(songMeta?.comunidad);
      return {
        ...k,
        modo: songMeta?.modo || '',
        metrica: songMeta?.metrica || '',
        tono: songMeta?.tono || '',
        cancionEnComunidad,
        fechaPrevista: plan.fechaPrevista || '',
        notas: plan.notas || '',
      };
    });
  }, [liveCatalog, data.karaokePlan, cancionMetaByKey, liveSets]);

  // Guardado automático con debounce suave en Supabase (AdminNote)
  const persistData = (nextData) => {
    setData(nextData);
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/admin/repertorio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: nextData }),
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setSaveState('saved');
          setLastSaved(json.updatedAt);
        } else {
          setSaveState('error');
        }
      } catch {
        setSaveState('error');
      }
    }, 450);
  };

  // Actualizar estado de un guion en /api/admin/scripts en tiempo real
  const updateScriptStatus = async (scriptId, newStatus) => {
    setScripts((prev) => prev.map((s) => (s.id === scriptId ? { ...s, status: newStatus } : s)));
    setSaveState('saving');
    try {
      const res = await fetch('/api/admin/scripts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: scriptId, status: newStatus }),
      });
      if (res.ok) {
        setSaveState('saved');
        setLastSaved(new Date().toISOString());
      } else {
        setSaveState('error');
      }
    } catch {
      setSaveState('error');
    }
  };

  const updateKaraokePlan = (key, patch) => {
    const nextPlan = {
      ...(data.karaokePlan || {}),
      [key]: { ...(data.karaokePlan?.[key] || {}), ...patch },
    };
    persistData({ ...data, karaokePlan: nextPlan });
  };

  const updatePildoraPlan = (scriptId, patch) => {
    const nextPlan = {
      ...(data.pildoraPlan || {}),
      [scriptId]: { ...(data.pildoraPlan?.[scriptId] || {}), ...patch },
    };
    persistData({ ...data, pildoraPlan: nextPlan });
  };

  // Estadísticas Canciones
  const statsCanciones = useMemo(() => {
    const list = data.canciones || [];
    const publicadas = list.filter((c) => c.comunidad || c.estado === 'publicada');
    const proximas = list.filter((c) => !c.comunidad && c.estado !== 'publicada');
    const grabadas = proximas.filter((c) => c.estado === 'grabada');
    const compuestas = proximas.filter((c) => c.estado === 'compuesta');
    const huecos = proximas.filter((c) => c.estado === 'hueco');

    const byModo = {};
    for (const m of MODOS_MLT) {
      byModo[m] = {
        pub: publicadas.filter((c) => c.modo === m).length,
        prox: proximas.filter((c) => c.modo === m).length,
      };
    }

    const byMetrica = {};
    for (const mt of METRICAS_MLT) {
      byMetrica[mt] = {
        pub: publicadas.filter((c) => c.metrica === mt).length,
        prox: proximas.filter((c) => c.metrica === mt).length,
      };
    }

    return {
      total: list.length,
      publicadas: publicadas.length,
      proximas: proximas.length,
      grabadas: grabadas.length,
      compuestas: compuestas.length,
      huecos: huecos.length,
      byModo,
      byMetrica,
      clPub: publicadas.filter((c) => c.letra === 'cl').length,
      slPub: publicadas.filter((c) => c.letra === 'sl').length,
      clProx: proximas.filter((c) => c.letra === 'cl').length,
      slProx: proximas.filter((c) => c.letra === 'sl').length,
    };
  }, [data.canciones]);

  // Estadísticas Recitados
  const statsRecitados = useMemo(() => {
    const list = data.recitados || [];
    const publicadas = list.filter((r) => r.comunidad || r.estado === 'publicada');
    const proximas = list.filter((r) => !r.comunidad && r.estado !== 'publicada');
    const grabadas = proximas.filter((r) => r.estado === 'grabada');
    const compuestas = proximas.filter((r) => r.estado === 'compuesta');
    const huecos = proximas.filter((r) => r.estado === 'hueco');

    const byMetrica = {};
    for (const mt of METRICAS_MLT) {
      byMetrica[mt] = {
        pub: publicadas.filter((r) => r.metrica === mt).length,
        prox: proximas.filter((r) => r.metrica === mt).length,
      };
    }

    return {
      total: list.length,
      publicadas: publicadas.length,
      proximas: proximas.length,
      grabadas: grabadas.length,
      compuestas: compuestas.length,
      huecos: huecos.length,
      byMetrica,
      clPub: publicadas.filter((r) => r.letra === 'cl').length,
      slPub: publicadas.filter((r) => r.letra === 'sl').length,
      clProx: proximas.filter((r) => r.letra === 'cl').length,
      slProx: proximas.filter((r) => r.letra === 'sl').length,
    };
  }, [data.recitados]);

  // Estadísticas Karaokes
  const statsKaraokes = useMemo(() => {
    const enCom = karaokesList.filter((k) => k.enComunidad).length;
    const pendientes = karaokesList.filter((k) => !k.enComunidad).length;
    const listosConCancion = karaokesList.filter((k) => !k.enComunidad && k.cancionEnComunidad).length;
    return { total: karaokesList.length, enCom, pendientes, listosConCancion };
  }, [karaokesList]);

  // Listas filtradas
  const filteredCanciones = useMemo(() => {
    return (data.canciones || []).filter((c) => {
      if (searchC.trim() && !normalizeKey(c.titulo).includes(normalizeKey(searchC))) return false;
      if (filterEstadoC === 'publicada' && !c.comunidad && c.estado !== 'publicada') return false;
      if (filterEstadoC === 'proximas' && (c.comunidad || c.estado === 'publicada')) return false;
      if (filterEstadoC === 'grabada' && c.estado !== 'grabada') return false;
      if (filterEstadoC === 'compuesta' && c.estado !== 'compuesta') return false;
      if (filterEstadoC === 'hueco' && c.estado !== 'hueco') return false;
      if (filterEstadoC === 'solo_formaciones' && !(c.formaciones && !c.comunidad)) return false;
      if (filterModoC !== 'todos' && c.modo !== filterModoC) return false;
      if (filterMetricaC !== 'todos' && c.metrica !== filterMetricaC) return false;
      if (filterLetraC !== 'todos' && c.letra !== filterLetraC) return false;
      return true;
    });
  }, [data.canciones, searchC, filterEstadoC, filterModoC, filterMetricaC, filterLetraC]);

  const filteredRecitados = useMemo(() => {
    return (data.recitados || []).filter((r) => {
      if (searchR.trim() && !normalizeKey(r.titulo).includes(normalizeKey(searchR))) return false;
      if (filterEstadoR === 'publicada' && !r.comunidad && r.estado !== 'publicada') return false;
      if (filterEstadoR === 'proximas' && (r.comunidad || r.estado === 'publicada')) return false;
      if (filterEstadoR === 'grabada' && r.estado !== 'grabada') return false;
      if (filterEstadoR === 'compuesta' && r.estado !== 'compuesta') return false;
      if (filterEstadoR === 'hueco' && r.estado !== 'hueco') return false;
      if (filterEstadoR === 'solo_formaciones' && !(r.formaciones && !r.comunidad)) return false;
      if (filterMetricaR !== 'todos' && r.metrica !== filterMetricaR) return false;
      if (filterLetraR !== 'todos' && r.letra !== filterLetraR) return false;
      return true;
    });
  }, [data.recitados, searchR, filterEstadoR, filterMetricaR, filterLetraR]);

  const filteredKaraokes = useMemo(() => {
    return karaokesList.filter((k) => {
      if (searchK.trim() && !normalizeKey(k.titulo).includes(normalizeKey(searchK))) return false;
      if (filterEstadoK === 'comunidad' && !k.enComunidad) return false;
      if (filterEstadoK === 'pendientes' && k.enComunidad) return false;
      if (filterEstadoK === 'listos_cancion' && (k.enComunidad || !k.cancionEnComunidad)) return false;
      return true;
    });
  }, [karaokesList, searchK, filterEstadoK]);

  const filteredScripts = useMemo(() => {
    return scripts.filter((s) => {
      if (searchP.trim() && !normalizeKey(s.title).includes(normalizeKey(searchP))) return false;
      if (filterEstadoP !== 'todos' && s.status !== filterEstadoP) return false;
      return true;
    });
  }, [scripts, searchP, filterEstadoP]);

  // Acciones CRUD (Canción, Recitado, Blog)
  const openCreateModal = (kind, preset = {}) => {
    setModalKind(kind);
    setEditingId(null);
    const base = kind === 'cancion' ? EMPTY_FORM_CANCION : kind === 'recitado' ? EMPTY_FORM_RECITADO : EMPTY_FORM_BLOG;
    setFormState({ ...base, ...preset });
    setModalOpen(true);
  };

  const openEditModal = (kind, item) => {
    setModalKind(kind);
    setEditingId(item.id);
    setFormState({ ...item });
    setModalOpen(true);
  };

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!formState.titulo.trim()) return;

    if (modalKind === 'blog') {
      const nextBlogs = [...(data.blogIdeas || [])];
      const cleanBlog = { ...formState, titulo: formState.titulo.trim() };
      if (editingId) {
        const idx = nextBlogs.findIndex((b) => b.id === editingId);
        if (idx !== -1) nextBlogs[idx] = { ...nextBlogs[idx], ...cleanBlog };
      } else {
        nextBlogs.push({ ...cleanBlog, id: `b-${Date.now()}` });
      }
      persistData({ ...data, blogIdeas: nextBlogs });
      setModalOpen(false);
      return;
    }

    const listKey = modalKind === 'cancion' ? 'canciones' : 'recitados';
    const nextList = [...(data[listKey] || [])];
    const cleanItem = {
      ...formState,
      titulo: formState.titulo.trim(),
      comunidad: formState.estado === 'publicada' ? true : Boolean(formState.comunidad),
    };

    if (editingId) {
      const idx = nextList.findIndex((x) => x.id === editingId);
      if (idx !== -1) nextList[idx] = { ...nextList[idx], ...cleanItem };
    } else {
      const prefix = modalKind === 'cancion' ? 'c' : 'r';
      nextList.push({ ...cleanItem, id: `${prefix}-${Date.now()}` });
    }

    persistData({ ...data, [listKey]: nextList });
    setModalOpen(false);
  };

  const handleDeleteItem = (kind, id, titulo) => {
    if (!window.confirm(`¿Eliminar "${titulo}" del planificador?`)) return;
    if (kind === 'blog') {
      persistData({ ...data, blogIdeas: (data.blogIdeas || []).filter((x) => x.id !== id) });
      return;
    }
    const listKey = kind === 'cancion' ? 'canciones' : 'recitados';
    persistData({
      ...data,
      [listKey]: (data[listKey] || []).filter((x) => x.id !== id),
    });
  };

  const updateItemField = (kind, id, patch) => {
    if (kind === 'blog') {
      const nextBlogs = (data.blogIdeas || []).map((b) => (b.id === id ? { ...b, ...patch } : b));
      persistData({ ...data, blogIdeas: nextBlogs });
      return;
    }
    const listKey = kind === 'cancion' ? 'canciones' : 'recitados';
    const nextList = (data[listKey] || []).map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, ...patch };
      if (patch.estado === 'publicada') updated.comunidad = true;
      if (patch.comunidad === true && updated.estado !== 'publicada') updated.estado = 'publicada';
      return updated;
    });
    persistData({ ...data, [listKey]: nextList });
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('¿Seguro que quieres restaurar los datos originales? Se perderán las fechas, ideas de blog y cambios manuales añadidos.')) return;
    await fetch('/api/admin/repertorio', { method: 'DELETE' });
    setData({ ...DEFAULT_REPERTORIO_DATA, karaokePlan: {}, pildoraPlan: {}, blogIdeas: [] });
    setSaveState('saved');
    setLastSaved(null);
  };

  // Calendario UNIFICADO: agrupar los 5 tipos por fecha ISO
  const scheduledByDate = useMemo(() => {
    const map = {};
    const ensure = (iso) => {
      if (!map[iso]) map[iso] = { canciones: [], recitados: [], karaokes: [], pildoras: [], blogs: [] };
      return map[iso];
    };

    for (const c of data.canciones || []) {
      if (c.fechaPrevista) ensure(c.fechaPrevista).canciones.push(c);
    }
    for (const r of data.recitados || []) {
      if (r.fechaPrevista) ensure(r.fechaPrevista).recitados.push(r);
    }
    for (const k of karaokesList) {
      if (k.fechaPrevista) ensure(k.fechaPrevista).karaokes.push(k);
    }
    for (const s of scripts) {
      const plan = data.pildoraPlan?.[s.id];
      if (plan?.fechaPrevista) {
        ensure(plan.fechaPrevista).pildoras.push({ ...s, fechaPrevista: plan.fechaPrevista, notas: plan.notas || '' });
      }
    }
    for (const b of data.blogIdeas || []) {
      if (b.fechaPrevista) ensure(b.fechaPrevista).blogs.push(b);
    }
    return map;
  }, [data.canciones, data.recitados, data.pildoraPlan, data.blogIdeas, karaokesList, scripts]);

  const unscheduled = useMemo(() => ({
    canciones: (data.canciones || []).filter((c) => !c.comunidad && c.estado !== 'publicada' && !c.fechaPrevista),
    recitados: (data.recitados || []).filter((r) => !r.comunidad && r.estado !== 'publicada' && !r.fechaPrevista),
    karaokes: karaokesList.filter((k) => !k.enComunidad && !k.fechaPrevista),
    pildoras: scripts.filter((s) => !data.pildoraPlan?.[s.id]?.fechaPrevista),
    blogs: (data.blogIdeas || []).filter((b) => b.estado !== 'publicado' && !b.fechaPrevista),
  }), [data.canciones, data.recitados, data.pildoraPlan, data.blogIdeas, karaokesList, scripts]);

  const handleQuickAssign = (iso, packedValue) => {
    if (!packedValue) return;
    const sepIdx = packedValue.indexOf('::');
    if (sepIdx === -1) return;
    const type = packedValue.slice(0, sepIdx);
    const id = packedValue.slice(sepIdx + 2);
    if (type === 'cancion') updateItemField('cancion', id, { fechaPrevista: iso });
    else if (type === 'recitado') updateItemField('recitado', id, { fechaPrevista: iso });
    else if (type === 'karaoke') updateKaraokePlan(id, { fechaPrevista: iso });
    else if (type === 'pildora') updatePildoraPlan(id, { fechaPrevista: iso });
    else if (type === 'blog') updateItemField('blog', id, { fechaPrevista: iso });
  };

  const visibleFridays = useMemo(() => {
    return ALL_FRIDAYS.filter((w) => {
      if (calFilter === 'curso') return w.iso >= '2027-01-01' && w.iso <= '2027-06-25';
      if (calFilter === 'con_plan') {
        const s = scheduledByDate[w.iso];
        return Boolean(
          s &&
            (s.canciones.length + s.recitados.length + s.karaokes.length + s.pildoras.length + s.blogs.length > 0)
        );
      }
      return true;
    });
  }, [calFilter, scheduledByDate]);

  // Recomendaciones automáticas para Radar MLT
  const recommendations = useMemo(() => {
    const recs = [];
    const sortedModos = [...MODOS_MLT].sort(
      (a, b) => (statsCanciones.byModo[a]?.pub || 0) - (statsCanciones.byModo[b]?.pub || 0)
    );
    const lowModos = sortedModos.filter((m) => (statsCanciones.byModo[m]?.pub || 0) <= 2);
    if (lowModos.length > 0) {
      const details = lowModos.map((m) => {
        const info = statsCanciones.byModo[m];
        return `${m} (${info.pub} pub${info.prox > 0 ? ` · ${info.prox} en prep.` : ''})`;
      });
      recs.push({
        icon: '🎹',
        color: '#b45309',
        bg: '#fef3c7',
        border: '#fcd34d',
        text: `Modos con menos canciones en Comunidad: ${details.join(', ')}.`,
      });
    }

    const readyC = (data.canciones || []).filter((c) => !c.comunidad && c.estado === 'grabada');
    if (readyC.length > 0) {
      recs.push({
        icon: '⚡',
        color: '#075985',
        bg: '#e0f2fe',
        border: '#7dd3fc',
        text: `Tienes ${readyC.length} canción(es) ya grabadas en Formaciones listas para subir a Comunidad sin grabar nada nuevo: ${readyC.map((c) => c.titulo).join(', ')}.`,
      });
    }

    const readyR = (data.recitados || []).filter((r) => !r.comunidad && r.estado === 'grabada');
    if (readyR.length > 0) {
      recs.push({
        icon: '🗣️',
        color: '#166534',
        bg: '#dcfce7',
        border: '#86efac',
        text: `Tienes ${readyR.length} recitados ya grabados en Formaciones listos para dosificar en Comunidad (incluye 2 en irregular par y 2 en irregular impar).`,
      });
    }

    if (statsKaraokes.listosConCancion > 0) {
      recs.push({
        icon: '🎤',
        color: '#6b21a8',
        bg: '#f3e8ff',
        border: '#d8b4fe',
        text: `Tienes ${statsKaraokes.listosConCancion} karaokes ya grabados cuyas canciones YA están en Comunidad — perfectos para dosificar los viernes sin trabajo extra.`,
      });
    }

    if (statsRecitados.slPub <= 3) {
      recs.push({
        icon: '💡',
        color: '#92400e',
        bg: '#fffbeb',
        border: '#fde68a',
        text: `En Recitados publicados predominan los con letra (${statsRecitados.clPub} cl vs. ${statsRecitados.slPub} sl). Conviene planificar algún recitado nuevo sin letra (sl).`,
      });
    }

    const irregCanciones =
      (statsCanciones.byMetrica['irregular par']?.pub || 0) +
      (statsCanciones.byMetrica['irregular impar']?.pub || 0);
    if (irregCanciones <= 2) {
      recs.push({
        icon: '🥁',
        color: '#991b1b',
        bg: '#fee2e2',
        border: '#fca5a5',
        text: `Solo tienes ${irregCanciones} canción publicada en métrica irregular (par o impar). Es un buen objetivo para próximas composiciones.`,
      });
    }

    return recs;
  }, [statsCanciones, statsRecitados, statsKaraokes, data.canciones, data.recitados]);

  const selectStyle = {
    padding: '7px 10px',
    borderRadius: '10px',
    border: '1.5px solid #cbd5e1',
    backgroundColor: 'white',
    fontSize: '0.84rem',
    color: '#1e293b',
    fontWeight: '600',
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '10px 16px 80px' }}>
      {/* Cabecera */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
        <div>
          <Link href="/admin" style={{ color: 'var(--color-cyan)', fontWeight: '700', textDecoration: 'none', fontSize: '0.9rem' }}>
            ← Volver al Panel de Control
          </Link>
          <h1 style={{ fontSize: '2rem', color: 'var(--color-dark)', fontWeight: '900', margin: '8px 0 6px 0' }}>
            🎼 Repertorio y Calendario de Contenidos
          </h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: '0.94rem' }}>
            Centro editorial único: canciones, recitados, karaokes, píldoras (conectadas con Guiones), blog y calendario 2026/2027.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{
            padding: '7px 14px',
            borderRadius: '999px',
            fontSize: '0.82rem',
            fontWeight: '700',
            backgroundColor: saveState === 'saving' ? '#fef3c7' : saveState === 'error' ? '#fee2e2' : '#dcfce7',
            color: saveState === 'saving' ? '#92400e' : saveState === 'error' ? '#991b1b' : '#166534',
            border: `1px solid ${saveState === 'saving' ? '#fcd34d' : saveState === 'error' ? '#fca5a5' : '#86efac'}`,
          }}>
            {saveState === 'saving'
              ? '⏳ Guardando...'
              : saveState === 'error'
                ? '⚠️ Error al guardar'
                : lastSaved
                  ? `✓ Guardado (${new Date(lastSaved).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })})`
                  : '✓ Sincronizado'}
          </span>

          <button
            onClick={() =>
              openCreateModal(
                activeTab === 'recitados' ? 'recitado' : activeTab === 'blog' ? 'blog' : 'cancion'
              )
            }
            style={{
              padding: '9px 18px',
              borderRadius: '25px',
              border: 'none',
              backgroundColor: 'var(--color-pink)',
              color: 'white',
              fontWeight: '800',
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(244, 67, 108, 0.28)',
            }}
          >
            + Nuevo contenido / idea
          </button>
        </div>
      </div>

      {/* KPIs rápidos (los 5 pilares) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '12px', marginBottom: '22px' }}>
        <div onClick={() => setActiveTab('canciones')} style={{ background: 'white', borderRadius: '14px', padding: '14px 16px', border: '1.5px solid #e2e8f0', borderTop: '4px solid var(--color-pink)', cursor: 'pointer' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>🎵 Canciones</div>
          <div style={{ fontSize: '1.65rem', fontWeight: '900', color: 'var(--color-dark)' }}>{statsCanciones.publicadas}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>+{statsCanciones.proximas} en cartera</div>
        </div>

        <div onClick={() => setActiveTab('recitados')} style={{ background: 'white', borderRadius: '14px', padding: '14px 16px', border: '1.5px solid #e2e8f0', borderTop: '4px solid var(--color-cyan)', cursor: 'pointer' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>🗣️ Recitados</div>
          <div style={{ fontSize: '1.65rem', fontWeight: '900', color: 'var(--color-dark)' }}>{statsRecitados.publicadas}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>+{statsRecitados.proximas} listos en Form.</div>
        </div>

        <div onClick={() => setActiveTab('karaokes')} style={{ background: 'white', borderRadius: '14px', padding: '14px 16px', border: '1.5px solid #e2e8f0', borderTop: '4px solid #805ad5', cursor: 'pointer' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>🎤 Karaokes</div>
          <div style={{ fontSize: '1.65rem', fontWeight: '900', color: '#6b21a8' }}>{statsKaraokes.enCom}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>+{statsKaraokes.pendientes} grabados listos</div>
        </div>

        <div onClick={() => setActiveTab('pildoras')} style={{ background: 'white', borderRadius: '14px', padding: '14px 16px', border: '1.5px solid #e2e8f0', borderTop: '4px solid #f59e0b', cursor: 'pointer' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>🎬 Píldoras</div>
          <div style={{ fontSize: '1.65rem', fontWeight: '900', color: '#b45309' }}>{publishedPills.length}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{scripts.length} guiones en /guiones</div>
        </div>

        <div onClick={() => setActiveTab('blog')} style={{ background: 'white', borderRadius: '14px', padding: '14px 16px', border: '1.5px solid #e2e8f0', borderTop: '4px solid #10b981', cursor: 'pointer' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>📝 Blog</div>
          <div style={{ fontSize: '1.65rem', fontWeight: '900', color: '#047857' }}>{publishedBlogs.length}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>+{data.blogIdeas.length} ideas / borradores</div>
        </div>
      </div>

      {/* Pestañas */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '22px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
        {[
          { id: 'canciones', label: `🎵 Canciones (${statsCanciones.total})`, color: 'var(--color-pink)' },
          { id: 'recitados', label: `🗣️ Recitados (${statsRecitados.total})`, color: 'var(--color-cyan)' },
          { id: 'karaokes', label: `🎤 Karaokes (${statsKaraokes.enCom}/${statsKaraokes.total})`, color: '#805ad5' },
          { id: 'pildoras', label: `🎬 Píldoras (${publishedPills.length} + ${scripts.length})`, color: '#d97706' },
          { id: 'blog', label: `📝 Blog (${publishedBlogs.length + data.blogIdeas.length})`, color: '#10b981' },
          { id: 'calendario', label: '📅 Calendario 26/27', color: '#16a34a' },
          { id: 'radar', label: '⚖️ Equilibrio MLT', color: '#334155' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              padding: '9px 16px',
              borderRadius: '22px',
              border: 'none',
              backgroundColor: activeTab === t.id ? t.color : '#f1f5f9',
              color: activeTab === t.id ? 'white' : '#334155',
              fontWeight: '800',
              fontSize: '0.86rem',
              cursor: 'pointer',
              boxShadow: activeTab === t.id ? '0 4px 12px rgba(0,0,0,0.12)' : 'none',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: CANCIONES                                                      */}
      {/* ===================================================================== */}
      {activeTab === 'canciones' && (
        <div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px 18px', border: '1.5px solid #e2e8f0', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <strong style={{ fontSize: '0.9rem', color: 'var(--color-dark)' }}>
                Equilibrio por Modo (pulsa un modo para filtrar · <span style={{ color: '#166534' }}>Publicadas</span> / <span style={{ color: '#b45309' }}>+Próximas</span>)
              </strong>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Con letra: <strong>{statsCanciones.clPub}</strong> (+{statsCanciones.clProx}) · Sin letra: <strong>{statsCanciones.slPub}</strong> (+{statsCanciones.slProx})
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setFilterModoC('todos')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid',
                  borderColor: filterModoC === 'todos' ? 'var(--color-dark)' : '#e2e8f0',
                  backgroundColor: filterModoC === 'todos' ? 'var(--color-dark)' : '#f8fafc',
                  color: filterModoC === 'todos' ? 'white' : '#334155',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Todos ({statsCanciones.total})
              </button>
              {MODOS_MLT.map((m) => {
                const info = statsCanciones.byModo[m] || { pub: 0, prox: 0 };
                const isLow = info.pub <= 2;
                const active = filterModoC === m;
                return (
                  <button
                    key={m}
                    onClick={() => setFilterModoC(active ? 'todos' : m)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '10px',
                      border: '1.5px solid',
                      borderColor: active ? 'var(--color-pink)' : isLow ? '#fca5a5' : '#cbd5e1',
                      backgroundColor: active ? 'var(--color-pink)' : isLow ? '#fff1f2' : 'white',
                      color: active ? 'white' : '#1e293b',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {m}: <span>{info.pub}</span>
                    {info.prox > 0 && <span style={{ opacity: 0.75 }}> (+{info.prox})</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="🔎 Buscar canción..."
              value={searchC}
              onChange={(e) => setSearchC(e.target.value)}
              style={{ ...selectStyle, minWidth: '210px', fontWeight: '500' }}
            />
            <select value={filterEstadoC} onChange={(e) => setFilterEstadoC(e.target.value)} style={selectStyle}>
              <option value="todos">Estado: Todos ({statsCanciones.total})</option>
              <option value="publicada">✅ Publicadas en Comunidad ({statsCanciones.publicadas})</option>
              <option value="proximas">🚀 Próximas por subir ({statsCanciones.proximas})</option>
              <option value="grabada">🔵 Grabadas · Listas ({statsCanciones.grabadas})</option>
              <option value="compuesta">🟡 Compuestas (por grabar) ({statsCanciones.compuestas})</option>
              <option value="hueco">🔴 Huecos por componer ({statsCanciones.huecos})</option>
              <option value="solo_formaciones">🎓 Solo en Formaciones</option>
            </select>
            <select value={filterMetricaC} onChange={(e) => setFilterMetricaC(e.target.value)} style={selectStyle}>
              <option value="todos">Métrica: Todas</option>
              {METRICAS_MLT.map((mt) => (
                <option key={mt} value={mt}>{mt}</option>
              ))}
            </select>
            <select value={filterLetraC} onChange={(e) => setFilterLetraC(e.target.value)} style={selectStyle}>
              <option value="todos">Letra: Todas</option>
              <option value="cl">Con letra (cl)</option>
              <option value="sl">Sin letra (sl)</option>
            </select>
            <button
              onClick={() => openCreateModal('cancion', { estado: 'hueco' })}
              style={{ ...selectStyle, backgroundColor: '#fff1f2', borderColor: '#fda4af', color: '#be123c', cursor: 'pointer', marginLeft: 'auto' }}
            >
              + Añadir canción o hueco
            </button>
          </div>

          <div style={{ background: 'white', borderRadius: '16px', border: '1.5px solid #e2e8f0', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '12px 14px' }}>Canción</th>
                  <th style={{ padding: '12px 10px' }}>Modo</th>
                  <th style={{ padding: '12px 10px' }}>Métrica</th>
                  <th style={{ padding: '12px 8px' }}>CL/SL</th>
                  <th style={{ padding: '12px 8px' }}>Tono</th>
                  <th style={{ padding: '12px 10px' }}>Plataformas</th>
                  <th style={{ padding: '12px 10px' }}>Estado</th>
                  <th style={{ padding: '12px 10px' }}>Viernes previsto</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredCanciones.map((c) => {
                  const est = getEstadoMeta(c.estado);
                  const nKey = normalizeKey(c.titulo);
                  const inLiveCom = liveSets.comC.has(nKey);
                  const inLiveForm = liveSets.formC.has(nKey);
                  const hasKaraokeCom = liveSets.comK.has(nKey);
                  const hasKaraokeForm = liveSets.formK.has(nKey);

                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '11px 14px', minWidth: '190px' }}>
                        <div style={{ fontWeight: '800', color: 'var(--color-dark)' }}>{c.titulo}</div>
                        {c.notas && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{c.notas}</div>}
                      </td>
                      <td style={{ padding: '10px', fontWeight: '700', color: c.modo ? '#1e293b' : '#94a3b8' }}>{c.modo || '—'}</td>
                      <td style={{ padding: '10px', color: '#475569' }}>{c.metrica || '—'}</td>
                      <td style={{ padding: '10px 8px' }}>
                        {c.letra ? (
                          <span style={{ padding: '2px 8px', borderRadius: '8px', fontSize: '0.74rem', fontWeight: '800', backgroundColor: c.letra === 'sl' ? '#ede9fe' : '#f1f5f9', color: c.letra === 'sl' ? '#6d28d9' : '#475569' }}>
                            {c.letra}
                          </span>
                        ) : '—'}
                      </td>
                      <td style={{ padding: '10px 8px', fontWeight: '700', color: '#334155' }}>{c.tono || '—'}</td>
                      <td style={{ padding: '10px' }}>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {(c.comunidad || inLiveCom) && (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#fce7f3', color: '#be185d' }}>Comunidad</span>
                          )}
                          {(c.formaciones || inLiveForm) && (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#fef3c7', color: '#92400e' }}>Formaciones</span>
                          )}
                          {hasKaraokeCom ? (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#f3e8ff', color: '#6b21a8' }}>🎤 K. Com.</span>
                          ) : hasKaraokeForm ? (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700', backgroundColor: '#f1f5f9', color: '#64748b' }}>🎤 K. Form.</span>
                          ) : null}
                          {c.gratuito && (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#dcfce7', color: '#166534' }}>Gratis</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <select
                          value={c.estado}
                          onChange={(e) => updateItemField('cancion', c.id, { estado: e.target.value })}
                          style={{ padding: '4px 8px', borderRadius: '8px', border: `1px solid ${est.border}`, backgroundColor: est.bg, color: est.color, fontSize: '0.76rem', fontWeight: '800', cursor: 'pointer' }}
                        >
                          {ESTADOS_PRODUCCION.map((opt) => (
                            <option key={opt.id} value={opt.id}>{opt.short}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <select
                          value={c.fechaPrevista || ''}
                          onChange={(e) => updateItemField('cancion', c.id, { fechaPrevista: e.target.value })}
                          style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', maxWidth: '155px' }}
                        >
                          <option value="">Sin fecha</option>
                          {ALL_FRIDAYS.map((w) => (
                            <option key={w.iso} value={w.iso}>
                              {w.dayLabel} {w.periodo ? '(Vac.)' : ''}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button onClick={() => openEditModal('cancion', c)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem', marginRight: '6px' }}>✏️ Editar</button>
                        <button onClick={() => handleDeleteItem('cancion', c.id, c.titulo)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }} title="Eliminar">🗑️</button>
                      </td>
                    </tr>
                  );
                })}
                {filteredCanciones.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ padding: '28px', textAlign: 'center', color: '#94a3b8' }}>No hay canciones que coincidan con los filtros seleccionados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: RECITADOS                                                      */}
      {/* ===================================================================== */}
      {activeTab === 'recitados' && (
        <div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px 18px', border: '1.5px solid #e2e8f0', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <strong style={{ fontSize: '0.9rem', color: 'var(--color-dark)' }}>
                Equilibrio de Recitados por Métrica (pulsa para filtrar · <span style={{ color: '#166534' }}>Publicados</span> / <span style={{ color: '#0369a1' }}>+Próximos</span>)
              </strong>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Con letra (cl): <strong>{statsRecitados.clPub}</strong> (+{statsRecitados.clProx}) · Sin letra (sl): <strong>{statsRecitados.slPub}</strong> (+{statsRecitados.slProx})
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setFilterMetricaR('todos')}
                style={{ padding: '6px 12px', borderRadius: '10px', border: '1.5px solid', borderColor: filterMetricaR === 'todos' ? 'var(--color-dark)' : '#e2e8f0', backgroundColor: filterMetricaR === 'todos' ? 'var(--color-dark)' : '#f8fafc', color: filterMetricaR === 'todos' ? 'white' : '#334155', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
              >
                Todas ({statsRecitados.total})
              </button>
              {METRICAS_MLT.map((mt) => {
                const info = statsRecitados.byMetrica[mt] || { pub: 0, prox: 0 };
                const active = filterMetricaR === mt;
                return (
                  <button
                    key={mt}
                    onClick={() => setFilterMetricaR(active ? 'todos' : mt)}
                    style={{ padding: '6px 12px', borderRadius: '10px', border: '1.5px solid', borderColor: active ? 'var(--color-cyan)' : '#cbd5e1', backgroundColor: active ? 'var(--color-cyan)' : 'white', color: active ? 'white' : '#1e293b', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                  >
                    {mt}: {info.pub}
                    {info.prox > 0 && <span style={{ opacity: 0.75 }}> (+{info.prox})</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'center' }}>
            <input type="text" placeholder="🔎 Buscar recitado..." value={searchR} onChange={(e) => setSearchR(e.target.value)} style={{ ...selectStyle, minWidth: '210px', fontWeight: '500' }} />
            <select value={filterEstadoR} onChange={(e) => setFilterEstadoR(e.target.value)} style={selectStyle}>
              <option value="todos">Estado: Todos ({statsRecitados.total})</option>
              <option value="publicada">✅ Publicados en Comunidad ({statsRecitados.publicadas})</option>
              <option value="proximas">🚀 Próximos por subir ({statsRecitados.proximas})</option>
              <option value="grabada">🔵 Grabados · Listos ({statsRecitados.grabadas})</option>
              <option value="compuesta">🟡 Compuestos (por grabar) ({statsRecitados.compuestas})</option>
              <option value="hueco">🔴 Huecos por componer ({statsRecitados.huecos})</option>
              <option value="solo_formaciones">🎓 Solo en Formaciones</option>
            </select>
            <select value={filterLetraR} onChange={(e) => setFilterLetraR(e.target.value)} style={selectStyle}>
              <option value="todos">Letra: Todos</option>
              <option value="cl">Con letra (cl)</option>
              <option value="sl">Sin letra (sl)</option>
            </select>
            <button onClick={() => openCreateModal('recitado', { estado: 'hueco' })} style={{ ...selectStyle, backgroundColor: '#e0f6fd', borderColor: '#7dd3fc', color: '#0369a1', cursor: 'pointer', marginLeft: 'auto' }}>
              + Añadir recitado o hueco
            </button>
          </div>

          <div style={{ background: 'white', borderRadius: '16px', border: '1.5px solid #e2e8f0', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '12px 14px' }}>Recitado</th>
                  <th style={{ padding: '12px 10px' }}>Métrica</th>
                  <th style={{ padding: '12px 8px' }}>CL/SL</th>
                  <th style={{ padding: '12px 10px' }}>Plataformas</th>
                  <th style={{ padding: '12px 10px' }}>Estado</th>
                  <th style={{ padding: '12px 10px' }}>Viernes previsto</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecitados.map((r) => {
                  const est = getEstadoMeta(r.estado);
                  const nKey = normalizeKey(r.titulo);
                  const inLiveCom = liveSets.comR.has(nKey);
                  const inLiveForm = liveSets.formR.has(nKey);

                  return (
                    <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '11px 14px', minWidth: '210px' }}>
                        <div style={{ fontWeight: '800', color: 'var(--color-dark)' }}>{r.titulo}</div>
                        {r.notas && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{r.notas}</div>}
                      </td>
                      <td style={{ padding: '10px', fontWeight: '700', color: '#334155' }}>{r.metrica || '—'}</td>
                      <td style={{ padding: '10px 8px' }}>
                        {r.letra ? (
                          <span style={{ padding: '2px 8px', borderRadius: '8px', fontSize: '0.74rem', fontWeight: '800', backgroundColor: r.letra === 'sl' ? '#ede9fe' : '#f1f5f9', color: r.letra === 'sl' ? '#6d28d9' : '#475569' }}>
                            {r.letra}
                          </span>
                        ) : '—'}
                      </td>
                      <td style={{ padding: '10px' }}>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {(r.comunidad || inLiveCom) && (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#e0f6fd', color: '#0369a1' }}>Comunidad</span>
                          )}
                          {(r.formaciones || inLiveForm) && (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#fef3c7', color: '#92400e' }}>Formaciones</span>
                          )}
                          {r.gratuito && (
                            <span style={{ padding: '2px 7px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#dcfce7', color: '#166534' }}>Gratis</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <select
                          value={r.estado}
                          onChange={(e) => updateItemField('recitado', r.id, { estado: e.target.value })}
                          style={{ padding: '4px 8px', borderRadius: '8px', border: `1px solid ${est.border}`, backgroundColor: est.bg, color: est.color, fontSize: '0.76rem', fontWeight: '800', cursor: 'pointer' }}
                        >
                          {ESTADOS_PRODUCCION.map((opt) => (
                            <option key={opt.id} value={opt.id}>{opt.short}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <select
                          value={r.fechaPrevista || ''}
                          onChange={(e) => updateItemField('recitado', r.id, { fechaPrevista: e.target.value })}
                          style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', maxWidth: '155px' }}
                        >
                          <option value="">Sin fecha</option>
                          {ALL_FRIDAYS.map((w) => (
                            <option key={w.iso} value={w.iso}>{w.dayLabel} {w.periodo ? '(Vac.)' : ''}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button onClick={() => openEditModal('recitado', r)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem', marginRight: '6px' }}>✏️ Editar</button>
                        <button onClick={() => handleDeleteItem('recitado', r.id, r.titulo)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }} title="Eliminar">🗑️</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: KARAOKES (4 en Comunidad + 21 grabados listos)                 */}
      {/* ===================================================================== */}
      {activeTab === 'karaokes' && (
        <div>
          <div style={{ background: '#faf5ff', border: '1.5px solid #e9d8fd', borderRadius: '16px', padding: '16px 20px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <strong style={{ color: '#581c87', fontSize: '1rem' }}>🎤 Banco de Karaokes sincronizado en vivo con la web</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#6b21a8' }}>
                Tienes <strong>{statsKaraokes.enCom}</strong> publicados en Comunidad y <strong>{statsKaraokes.pendientes}</strong> ya grabados en Formaciones ({statsKaraokes.listosConCancion} de ellos ya tienen su canción cantada publicada en Comunidad).
              </p>
            </div>
            <Link href="/comunidad/karaokes" style={{ padding: '8px 16px', borderRadius: '20px', backgroundColor: '#805ad5', color: 'white', fontWeight: '800', fontSize: '0.82rem', textDecoration: 'none' }}>
              Ver sección Karaokes →
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <input type="text" placeholder="🔎 Buscar karaoke..." value={searchK} onChange={(e) => setSearchK(e.target.value)} style={{ ...selectStyle, minWidth: '210px', fontWeight: '500' }} />
            <select value={filterEstadoK} onChange={(e) => setFilterEstadoK(e.target.value)} style={selectStyle}>
              <option value="todos">Todos los karaokes ({statsKaraokes.total})</option>
              <option value="comunidad">✅ Publicados en Comunidad ({statsKaraokes.enCom})</option>
              <option value="listos_cancion">⚡ Listos (canción ya en Comunidad) ({statsKaraokes.listosConCancion})</option>
              <option value="pendientes">🚀 Pendientes de subir a Comunidad ({statsKaraokes.pendientes})</option>
            </select>
          </div>

          <div style={{ background: 'white', borderRadius: '16px', border: '1.5px solid #e2e8f0', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '12px 14px' }}>Karaoke</th>
                  <th style={{ padding: '12px 10px' }}>Modo / Métrica</th>
                  <th style={{ padding: '12px 10px' }}>Estado en web</th>
                  <th style={{ padding: '12px 10px' }}>Canción cantada</th>
                  <th style={{ padding: '12px 10px' }}>Viernes previsto</th>
                  <th style={{ padding: '12px 10px' }}>Notas</th>
                </tr>
              </thead>
              <tbody>
                {filteredKaraokes.map((k) => (
                  <tr key={k.key} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', fontWeight: '800', color: 'var(--color-dark)' }}>
                      🎤 {k.titulo}
                    </td>
                    <td style={{ padding: '10px', color: '#475569' }}>
                      {[k.modo, k.metrica, k.tono ? `Tono ${k.tono}` : ''].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td style={{ padding: '10px' }}>
                      {k.enComunidad ? (
                        <span style={{ padding: '3px 9px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '800', backgroundColor: '#dcfce7', color: '#166534' }}>
                          ✅ En Comunidad
                        </span>
                      ) : (
                        <span style={{ padding: '3px 9px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '800', backgroundColor: '#e0f2fe', color: '#075985' }}>
                          🔵 Grabado (Formaciones)
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '10px' }}>
                      {k.cancionEnComunidad ? (
                        <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#166534' }}>✓ Ya en Comunidad</span>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Aún no en Comunidad</span>
                      )}
                    </td>
                    <td style={{ padding: '10px' }}>
                      {k.enComunidad ? (
                        <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Publicado</span>
                      ) : (
                        <select
                          value={k.fechaPrevista || ''}
                          onChange={(e) => updateKaraokePlan(k.key, { fechaPrevista: e.target.value })}
                          style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', maxWidth: '160px' }}
                        >
                          <option value="">Sin fecha</option>
                          {ALL_FRIDAYS.map((w) => (
                            <option key={w.iso} value={w.iso}>{w.dayLabel} {w.periodo ? '(Vac.)' : ''}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td style={{ padding: '10px' }}>
                      <input
                        type="text"
                        defaultValue={k.notas || ''}
                        onBlur={(e) => updateKaraokePlan(k.key, { notas: e.target.value })}
                        placeholder="Añadir nota..."
                        style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', width: '100%', minWidth: '150px', fontWeight: '500' }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: PÍLDORAS (11 publicadas + conexión viva con /admin/guiones)    */}
      {/* ===================================================================== */}
      {activeTab === 'pildoras' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Bloque A: Ya publicadas */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '900', color: 'var(--color-dark)' }}>
                ✅ Píldoras ya publicadas en Comunidad ({publishedPills.length})
              </h2>
              <Link href="/comunidad/pildoras" style={{ fontSize: '0.84rem', fontWeight: '700', color: 'var(--color-cyan)', textDecoration: 'none' }}>
                Ver en Comunidad →
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
              {publishedPills.map((p) => (
                <div key={p.id} style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#fafafa', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <div>
                    <div style={{ fontSize: '0.74rem', fontWeight: '800', color: '#64748b' }}>
                      #{p.numero} · {p.categoriaIcon} {p.categoriaLabel} {p.isFree ? '· 🔓 Gratis' : ''}
                    </div>
                    <div style={{ fontWeight: '800', color: 'var(--color-dark)', fontSize: '0.9rem', marginTop: '2px' }}>{p.title}</div>
                  </div>
                  <a href={p.youtubeUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.76rem', fontWeight: '800', color: '#db2777', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                    ▶ Short
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Bloque B: Conectado en vivo con /admin/guiones */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #fcd34d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '900', color: 'var(--color-dark)' }}>
                  🎬 Guiones y próximas píldoras (conectado en vivo con /admin/guiones)
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  Cualquier cambio de estado se sincroniza directamente con <strong>Guiones y Píldoras</strong>, y las fechas que asignes aparecen en tu <strong>Calendario 26/27</strong>.
                </p>
              </div>
              <Link
                href="/admin/guiones"
                style={{ padding: '8px 16px', borderRadius: '20px', backgroundColor: '#d97706', color: 'white', fontWeight: '800', fontSize: '0.82rem', textDecoration: 'none' }}
              >
                Abrir editor de Guiones →
              </Link>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <input type="text" placeholder="🔎 Buscar guion de píldora..." value={searchP} onChange={(e) => setSearchP(e.target.value)} style={{ ...selectStyle, minWidth: '220px', fontWeight: '500' }} />
              <select value={filterEstadoP} onChange={(e) => setFilterEstadoP(e.target.value)} style={selectStyle}>
                <option value="todos">Todos los guiones ({scripts.length})</option>
                <option value="Próxima">🟡 Próxima ({scripts.filter((s) => s.status === 'Próxima').length})</option>
                <option value="Grabada">🟢 Grabada ({scripts.filter((s) => s.status === 'Grabada').length})</option>
                <option value="Pendiente">⚪ Pendiente ({scripts.filter((s) => s.status === 'Pendiente').length})</option>
              </select>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                    <th style={{ padding: '10px 12px' }}>#</th>
                    <th style={{ padding: '10px 12px' }}>Título del guion</th>
                    <th style={{ padding: '10px 10px' }}>Estado (sincronizado)</th>
                    <th style={{ padding: '10px 10px' }}>Viernes previsto</th>
                    <th style={{ padding: '10px 10px' }}>Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredScripts.map((s, idx) => {
                    const meta = SCRIPT_STATUS_META[s.status] || SCRIPT_STATUS_META.Pendiente;
                    const plan = data.pildoraPlan?.[s.id] || {};
                    return (
                      <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 12px', color: '#94a3b8', fontWeight: '700' }}>{idx + 1}</td>
                        <td style={{ padding: '10px 12px', fontWeight: '800', color: 'var(--color-dark)' }}>{s.title}</td>
                        <td style={{ padding: '10px' }}>
                          <select
                            value={s.status}
                            onChange={(e) => updateScriptStatus(s.id, e.target.value)}
                            style={{ padding: '4px 8px', borderRadius: '8px', border: `1px solid ${meta.border}`, backgroundColor: meta.bg, color: meta.color, fontSize: '0.78rem', fontWeight: '800', cursor: 'pointer' }}
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Próxima">Próxima</option>
                            <option value="Grabada">Grabada</option>
                          </select>
                        </td>
                        <td style={{ padding: '10px' }}>
                          <select
                            value={plan.fechaPrevista || ''}
                            onChange={(e) => updatePildoraPlan(s.id, { fechaPrevista: e.target.value })}
                            style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', maxWidth: '160px' }}
                          >
                            <option value="">Sin fecha</option>
                            {ALL_FRIDAYS.map((w) => (
                              <option key={w.iso} value={w.iso}>{w.dayLabel} {w.periodo ? '(Vac.)' : ''}</option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: '10px' }}>
                          <input
                            type="text"
                            defaultValue={plan.notas || ''}
                            onBlur={(e) => updatePildoraPlan(s.id, { notas: e.target.value })}
                            placeholder="Nota rápida..."
                            style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', width: '100%', minWidth: '140px', fontWeight: '500' }}
                          />
                        </td>
                      </tr>
                    );
                  })}
                  {filteredScripts.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>No hay guiones con ese filtro.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: BLOG (4 artículos publicados + ideas / borradores)             */}
      {/* ===================================================================== */}
      {activeTab === 'blog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Artículos publicados */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '900', color: 'var(--color-dark)' }}>
                ✅ Artículos publicados en el Blog ({publishedBlogs.length})
              </h2>
              <Link href="/blog" style={{ fontSize: '0.84rem', fontWeight: '700', color: 'var(--color-cyan)', textDecoration: 'none' }}>
                Ver Blog público →
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
              {publishedBlogs.map((b) => (
                <div key={b.slug} style={{ padding: '14px 16px', borderRadius: '12px', border: '1.5px solid #e2e8f0', borderLeft: `4px solid ${b.categoryColor || '#10b981'}`, backgroundColor: '#fafafa' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: '800', color: '#64748b', marginBottom: '4px' }}>
                    {b.category} · {b.publishedAt} · {b.readTime}
                  </div>
                  <div style={{ fontWeight: '800', color: 'var(--color-dark)', fontSize: '0.94rem', marginBottom: '8px' }}>{b.title}</div>
                  <Link href={`/blog/${b.slug}`} style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--color-cyan)', textDecoration: 'none' }}>
                    Leer artículo →
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Ideas y próximos artículos */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #a7f3d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '900', color: 'var(--color-dark)' }}>
                  📝 Próximos artículos e ideas de Blog ({data.blogIdeas.length})
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  Apunta aquí tus ideas de artículos (SEO / familias / pedagogía MLT) y asígnales fecha en el calendario cuando quieras escribirlos.
                </p>
              </div>
              <button
                onClick={() => openCreateModal('blog')}
                style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', backgroundColor: '#10b981', color: 'white', fontWeight: '800', fontSize: '0.84rem', cursor: 'pointer' }}
              >
                + Añadir idea de artículo
              </button>
            </div>

            {data.blogIdeas.length === 0 ? (
              <div style={{ padding: '28px', textAlign: 'center', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                Todavía no has apuntado próximos artículos de blog. Pulsa <strong>«+ Añadir idea de artículo»</strong> cuando se te ocurra uno para incluirlo en tu calendario.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                      <th style={{ padding: '10px 12px' }}>Título / Idea</th>
                      <th style={{ padding: '10px 10px' }}>Categoría</th>
                      <th style={{ padding: '10px 10px' }}>Estado</th>
                      <th style={{ padding: '10px 10px' }}>Viernes previsto</th>
                      <th style={{ padding: '10px 10px', textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.blogIdeas.map((b) => {
                      const est = BLOG_ESTADOS.find((e) => e.id === b.estado) || BLOG_ESTADOS[0];
                      return (
                        <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 12px' }}>
                            <div style={{ fontWeight: '800', color: 'var(--color-dark)' }}>{b.titulo}</div>
                            {b.notas && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{b.notas}</div>}
                          </td>
                          <td style={{ padding: '10px', fontWeight: '600', color: '#475569' }}>{b.categoria}</td>
                          <td style={{ padding: '10px' }}>
                            <select
                              value={b.estado}
                              onChange={(e) => updateItemField('blog', b.id, { estado: e.target.value })}
                              style={{ padding: '4px 8px', borderRadius: '8px', border: `1px solid ${est.border}`, backgroundColor: est.bg, color: est.color, fontSize: '0.78rem', fontWeight: '800', cursor: 'pointer' }}
                            >
                              {BLOG_ESTADOS.map((opt) => (
                                <option key={opt.id} value={opt.id}>{opt.label}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: '10px' }}>
                            <select
                              value={b.fechaPrevista || ''}
                              onChange={(e) => updateItemField('blog', b.id, { fechaPrevista: e.target.value })}
                              style={{ ...selectStyle, padding: '4px 8px', fontSize: '0.78rem', maxWidth: '160px' }}
                            >
                              <option value="">Sin fecha</option>
                              {ALL_FRIDAYS.map((w) => (
                                <option key={w.iso} value={w.iso}>{w.dayLabel} {w.periodo ? '(Vac.)' : ''}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <button onClick={() => openEditModal('blog', b)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem', marginRight: '6px' }}>✏️ Editar</button>
                            <button onClick={() => handleDeleteItem('blog', b.id, b.titulo)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}>🗑️</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: CALENDARIO EDITORIAL 26/27 UNIFICADO (5 TIPOS DE CONTENIDO)    */}
      {/* ===================================================================== */}
      {activeTab === 'calendario' && (
        <div>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '16px 20px',
            border: '1.5px solid #e2e8f0',
            marginBottom: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.8rem' }}>
              <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#dcfce7', color: '#166534', fontWeight: '700' }}>🟢 Lectiva</span>
              <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#92400e', fontWeight: '700' }}>🟡 Festivo / cambio EMPI</span>
              <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#ffe4e6', color: '#be123c', fontWeight: '700' }}>🔴 Vacaciones</span>
              <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#e0f2fe', color: '#075985', fontWeight: '700' }}>🏖️ Verano</span>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'curso', label: 'Curso Ene–Jun 2027' },
                { id: 'todo', label: 'Todo (Dic 26 – Ago 27)' },
                { id: 'con_plan', label: 'Solo con contenido' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setCalFilter(opt.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '10px',
                    border: '1.5px solid',
                    borderColor: calFilter === opt.id ? '#16a34a' : '#cbd5e1',
                    backgroundColor: calFilter === opt.id ? '#16a34a' : 'white',
                    color: calFilter === opt.id ? 'white' : '#334155',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {visibleFridays.map((w, idx) => {
              const prevTrim = idx > 0 ? visibleFridays[idx - 1].trimestre : null;
              const showTrimHeader = w.trimestre !== prevTrim;
              const assigned = scheduledByDate[w.iso] || { canciones: [], recitados: [], karaokes: [], pildoras: [], blogs: [] };
              const totalWeek =
                assigned.canciones.length +
                assigned.recitados.length +
                assigned.karaokes.length +
                assigned.pildoras.length +
                assigned.blogs.length;

              const isVac = w.periodo?.tipo === 'vacacion';
              const isVerano = w.periodo?.tipo === 'verano';
              const hasEvent = w.eventosSemana.length > 0;

              const rowBg = isVac ? '#fff1f2' : isVerano ? '#f0f9ff' : hasEvent ? '#fffbeb' : 'white';
              const rowBorder = isVac ? '#fda4af' : isVerano ? '#7dd3fc' : hasEvent ? '#fcd34d' : '#e2e8f0';

              return (
                <div key={w.iso}>
                  {showTrimHeader && (
                    <div style={{ marginTop: idx === 0 ? '0' : '18px', marginBottom: '8px', fontSize: '0.92rem', fontWeight: '900', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                      📆 {w.trimestre}
                    </div>
                  )}

                  <div style={{
                    backgroundColor: rowBg,
                    border: `1.5px solid ${rowBorder}`,
                    borderRadius: '14px',
                    padding: '14px 16px',
                    display: 'grid',
                    gridTemplateColumns: 'minmax(170px, 205px) 1fr auto',
                    gap: '14px',
                    alignItems: 'center',
                  }}>
                    {/* Fecha */}
                    <div>
                      <div style={{ fontWeight: '900', fontSize: '0.98rem', color: 'var(--color-dark)', textTransform: 'capitalize' }}>
                        {w.dayLabel}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>{w.iso}</div>
                      {w.periodo && (
                        <div style={{ marginTop: '6px', display: 'inline-block', padding: '3px 8px', borderRadius: '8px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: isVac ? '#ffe4e6' : '#e0f2fe', color: isVac ? '#be123c' : '#075985' }}>
                          {isVac ? '🔴' : '🏖️'} {w.periodo.label}
                        </div>
                      )}
                      {w.eventosSemana.map((ev) => (
                        <div key={ev.date + ev.label} style={{ marginTop: '6px', fontSize: '0.73rem', fontWeight: '700', color: '#92400e', backgroundColor: '#fef3c7', padding: '3px 8px', borderRadius: '8px' }}>
                          🟡 {ev.label}
                        </div>
                      ))}
                    </div>

                    {/* Contenidos programados */}
                    <div>
                      {totalWeek === 0 ? (
                        <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontStyle: 'italic' }}>
                          {w.periodo ? w.periodo.nota : 'Sin contenido asignado todavía para este viernes'}
                        </span>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {assigned.canciones.map((c) => {
                            const est = getEstadoMeta(c.estado);
                            return (
                              <div key={c.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: 'white', border: `1.5px solid ${est.border}`, borderLeft: '4px solid var(--color-pink)', borderRadius: '10px', padding: '5px 10px', fontSize: '0.81rem' }}>
                                <span>🎵</span>
                                <strong style={{ color: 'var(--color-dark)' }}>{c.titulo}</strong>
                                <span style={{ color: '#64748b', fontSize: '0.74rem' }}>{[c.modo, c.metrica].filter(Boolean).join(' · ')}</span>
                                <span style={{ padding: '1px 6px', borderRadius: '6px', fontSize: '0.69rem', fontWeight: '800', backgroundColor: est.bg, color: est.color }}>{est.short}</span>
                                <button onClick={() => updateItemField('cancion', c.id, { fechaPrevista: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontWeight: 'bold' }} title="Quitar">×</button>
                              </div>
                            );
                          })}
                          {assigned.recitados.map((r) => {
                            const est = getEstadoMeta(r.estado);
                            return (
                              <div key={r.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: 'white', border: `1.5px solid ${est.border}`, borderLeft: '4px solid var(--color-cyan)', borderRadius: '10px', padding: '5px 10px', fontSize: '0.81rem' }}>
                                <span>🗣️</span>
                                <strong style={{ color: 'var(--color-dark)' }}>{r.titulo}</strong>
                                <span style={{ color: '#64748b', fontSize: '0.74rem' }}>{[r.metrica, r.letra].filter(Boolean).join(' · ')}</span>
                                <span style={{ padding: '1px 6px', borderRadius: '6px', fontSize: '0.69rem', fontWeight: '800', backgroundColor: est.bg, color: est.color }}>{est.short}</span>
                                <button onClick={() => updateItemField('recitado', r.id, { fechaPrevista: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontWeight: 'bold' }} title="Quitar">×</button>
                              </div>
                            );
                          })}
                          {assigned.karaokes.map((k) => (
                            <div key={k.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: 'white', border: '1.5px solid #d8b4fe', borderLeft: '4px solid #805ad5', borderRadius: '10px', padding: '5px 10px', fontSize: '0.81rem' }}>
                              <span>🎤</span>
                              <strong style={{ color: 'var(--color-dark)' }}>Karaoke: {k.titulo}</strong>
                              <span style={{ padding: '1px 6px', borderRadius: '6px', fontSize: '0.69rem', fontWeight: '800', backgroundColor: '#f3e8ff', color: '#6b21a8' }}>Grabado</span>
                              <button onClick={() => updateKaraokePlan(k.key, { fechaPrevista: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontWeight: 'bold' }} title="Quitar">×</button>
                            </div>
                          ))}
                          {assigned.pildoras.map((p) => {
                            const meta = SCRIPT_STATUS_META[p.status] || SCRIPT_STATUS_META.Pendiente;
                            return (
                              <div key={p.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: 'white', border: `1.5px solid ${meta.border}`, borderLeft: '4px solid #f59e0b', borderRadius: '10px', padding: '5px 10px', fontSize: '0.81rem' }}>
                                <span>🎬</span>
                                <strong style={{ color: 'var(--color-dark)' }}>{p.title}</strong>
                                <span style={{ padding: '1px 6px', borderRadius: '6px', fontSize: '0.69rem', fontWeight: '800', backgroundColor: meta.bg, color: meta.color }}>{p.status}</span>
                                <button onClick={() => updatePildoraPlan(p.id, { fechaPrevista: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontWeight: 'bold' }} title="Quitar">×</button>
                              </div>
                            );
                          })}
                          {assigned.blogs.map((b) => {
                            const est = BLOG_ESTADOS.find((e) => e.id === b.estado) || BLOG_ESTADOS[0];
                            return (
                              <div key={b.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: 'white', border: `1.5px solid ${est.border}`, borderLeft: '4px solid #10b981', borderRadius: '10px', padding: '5px 10px', fontSize: '0.81rem' }}>
                                <span>📝</span>
                                <strong style={{ color: 'var(--color-dark)' }}>Blog: {b.titulo}</strong>
                                <span style={{ padding: '1px 6px', borderRadius: '6px', fontSize: '0.69rem', fontWeight: '800', backgroundColor: est.bg, color: est.color }}>{est.label}</span>
                                <button onClick={() => updateItemField('blog', b.id, { fechaPrevista: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontWeight: 'bold' }} title="Quitar">×</button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Desplegable único limpio con los 5 tipos */}
                    <div style={{ minWidth: '215px' }}>
                      <select
                        value=""
                        onChange={(e) => handleQuickAssign(w.iso, e.target.value)}
                        style={{ ...selectStyle, padding: '6px 10px', fontSize: '0.78rem', width: '100%' }}
                      >
                        <option value="">+ Programar en este viernes...</option>
                        {unscheduled.canciones.length > 0 && (
                          <optgroup label={`🎵 Canciones pendientes (${unscheduled.canciones.length})`}>
                            {unscheduled.canciones.map((c) => (
                              <option key={c.id} value={`cancion::${c.id}`}>
                                {c.estado === 'grabada' ? '🔵 ' : c.estado === 'compuesta' ? '🟡 ' : '🔴 '}
                                {c.titulo} {c.modo ? `(${c.modo})` : ''}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {unscheduled.recitados.length > 0 && (
                          <optgroup label={`🗣️ Recitados pendientes (${unscheduled.recitados.length})`}>
                            {unscheduled.recitados.map((r) => (
                              <option key={r.id} value={`recitado::${r.id}`}>
                                {r.estado === 'grabada' ? '🔵 ' : r.estado === 'compuesta' ? '🟡 ' : '🔴 '}
                                {r.titulo} {r.metrica ? `(${r.metrica})` : ''}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {unscheduled.karaokes.length > 0 && (
                          <optgroup label={`🎤 Karaokes listos (${unscheduled.karaokes.length})`}>
                            {unscheduled.karaokes.map((k) => (
                              <option key={k.key} value={`karaoke::${k.key}`}>
                                {k.cancionEnComunidad ? '⚡ ' : '🎤 '}
                                {k.titulo}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {unscheduled.pildoras.length > 0 && (
                          <optgroup label={`🎬 Píldoras / Guiones (${unscheduled.pildoras.length})`}>
                            {unscheduled.pildoras.map((s) => (
                              <option key={s.id} value={`pildora::${s.id}`}>
                                [{s.status}] {s.title}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {unscheduled.blogs.length > 0 && (
                          <optgroup label={`📝 Ideas de Blog (${unscheduled.blogs.length})`}>
                            {unscheduled.blogs.map((b) => (
                              <option key={b.id} value={`blog::${b.id}`}>
                                {b.titulo}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 7: RADAR DE EQUILIBRIO MLT                                        */}
      {/* ===================================================================== */}
      {activeTab === 'radar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {recommendations.length > 0 && (
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.15rem', margin: '0 0 12px 0', color: 'var(--color-dark)', fontWeight: '900' }}>
                🧭 Pistas rápidas para equilibrar tu repertorio
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {recommendations.map((rec, idx) => (
                  <div key={idx} style={{ backgroundColor: rec.bg, border: `1px solid ${rec.border}`, color: rec.color, borderRadius: '12px', padding: '12px 15px', fontSize: '0.9rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem' }}>{rec.icon}</span>
                    <span>{rec.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 14px 0', fontSize: '1.1rem', fontWeight: '900', color: 'var(--color-dark)' }}>
                🎵 Canciones por Modo (Comunidad + Próximas)
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {MODOS_MLT.map((m) => {
                  const info = statsCanciones.byModo[m] || { pub: 0, prox: 0 };
                  const maxVal = 10;
                  const pubPct = Math.min(100, (info.pub / maxVal) * 100);
                  const proxPct = Math.min(100 - pubPct, (info.prox / maxVal) * 100);
                  return (
                    <div key={m}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                        <strong style={{ color: info.pub <= 2 ? '#be123c' : '#1e293b' }}>{m}</strong>
                        <span style={{ color: '#475569' }}>
                          <strong>{info.pub}</strong> publicadas {info.prox > 0 ? `· +${info.prox} próximas` : ''}
                        </span>
                      </div>
                      <div style={{ height: '12px', backgroundColor: '#f1f5f9', borderRadius: '6px', overflow: 'hidden', display: 'flex' }}>
                        <div style={{ width: `${pubPct}%`, backgroundColor: info.pub <= 2 ? '#f43f5e' : 'var(--color-pink)' }} />
                        <div style={{ width: `${proxPct}%`, backgroundColor: '#fde68a' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1.5px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 14px 0', fontSize: '1.1rem', fontWeight: '900', color: 'var(--color-dark)' }}>
                🥁 Métricas (Canciones vs. Recitados)
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                    <th style={{ padding: '8px 6px' }}>Métrica</th>
                    <th style={{ padding: '8px 6px' }}>🎵 Canciones</th>
                    <th style={{ padding: '8px 6px' }}>🗣️ Recitados</th>
                  </tr>
                </thead>
                <tbody>
                  {METRICAS_MLT.map((mt) => {
                    const cInfo = statsCanciones.byMetrica[mt] || { pub: 0, prox: 0 };
                    const rInfo = statsRecitados.byMetrica[mt] || { pub: 0, prox: 0 };
                    return (
                      <tr key={mt} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 6px', fontWeight: '700', textTransform: 'capitalize' }}>{mt}</td>
                        <td style={{ padding: '10px 6px' }}>
                          <strong style={{ color: cInfo.pub === 0 ? '#be123c' : '#1e293b' }}>{cInfo.pub}</strong>
                          {cInfo.prox > 0 && <span style={{ color: '#64748b' }}> (+{cInfo.prox})</span>}
                        </td>
                        <td style={{ padding: '10px 6px' }}>
                          <strong style={{ color: rInfo.pub === 0 ? '#be123c' : '#1e293b' }}>{rInfo.pub}</strong>
                          {rInfo.prox > 0 && <span style={{ color: '#64748b' }}> (+{rInfo.prox})</span>}
                        </td>
                      </tr>
                    );
                  })}
                  <tr style={{ backgroundColor: '#f8fafc', fontWeight: '800' }}>
                    <td style={{ padding: '10px 6px' }}>Con letra / Sin letra</td>
                    <td style={{ padding: '10px 6px' }}>{statsCanciones.clPub} cl · {statsCanciones.slPub} sl</td>
                    <td style={{ padding: '10px 6px' }}>{statsRecitados.clPub} cl · {statsRecitados.slPub} sl</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <button onClick={handleResetDefaults} style={{ background: 'none', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '7px 14px', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer' }}>
              ↺ Restaurar datos base originales
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL CREAR / EDITAR (Canción, Recitado o Idea de Blog)               */}
      {/* ===================================================================== */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 1200 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: 'white', borderRadius: '20px', padding: '26px', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '1.28rem', color: 'var(--color-dark)', fontWeight: '900' }}>
                {editingId ? '✏️ Editar' : '+ Añadir'} {modalKind === 'cancion' ? 'Canción' : modalKind === 'recitado' ? 'Recitado' : 'Artículo de Blog'}
              </h2>
              {!editingId && (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" onClick={() => { setModalKind('cancion'); setFormState(EMPTY_FORM_CANCION); }} style={{ padding: '5px 10px', borderRadius: '10px', border: 'none', backgroundColor: modalKind === 'cancion' ? 'var(--color-pink)' : '#f1f5f9', color: modalKind === 'cancion' ? 'white' : '#475569', fontWeight: '700', cursor: 'pointer', fontSize: '0.78rem' }}>🎵 Canción</button>
                  <button type="button" onClick={() => { setModalKind('recitado'); setFormState(EMPTY_FORM_RECITADO); }} style={{ padding: '5px 10px', borderRadius: '10px', border: 'none', backgroundColor: modalKind === 'recitado' ? 'var(--color-cyan)' : '#f1f5f9', color: modalKind === 'recitado' ? 'white' : '#475569', fontWeight: '700', cursor: 'pointer', fontSize: '0.78rem' }}>🗣️ Recitado</button>
                  <button type="button" onClick={() => { setModalKind('blog'); setFormState(EMPTY_FORM_BLOG); }} style={{ padding: '5px 10px', borderRadius: '10px', border: 'none', backgroundColor: modalKind === 'blog' ? '#10b981' : '#f1f5f9', color: modalKind === 'blog' ? 'white' : '#475569', fontWeight: '700', cursor: 'pointer', fontSize: '0.78rem' }}>📝 Blog</button>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveModal} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={formState.titulo}
                  onChange={(e) => setFormState({ ...formState, titulo: e.target.value })}
                  placeholder={modalKind === 'cancion' ? 'Ej. Nueva canción Frigia sin letra' : modalKind === 'recitado' ? 'Ej. Nuevo recitado irregular impar' : 'Ej. Cómo usar los karaokes para cantar con tu bebé'}
                  style={{ ...selectStyle, width: '100%', fontWeight: '600' }}
                />
              </div>

              {modalKind === 'blog' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Categoría</label>
                    <select value={formState.categoria || 'Juegos en Casa'} onChange={(e) => setFormState({ ...formState, categoria: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                      {BLOG_CATEGORIAS.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Estado</label>
                    <select value={formState.estado || 'idea'} onChange={(e) => setFormState({ ...formState, estado: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                      {BLOG_ESTADOS.map((opt) => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {modalKind === 'cancion' && (
                      <div>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Modo</label>
                        <select value={formState.modo || ''} onChange={(e) => setFormState({ ...formState, modo: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                          <option value="">Sin definir</option>
                          {MODOS_MLT.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                    )}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Métrica</label>
                      <select value={formState.metrica || ''} onChange={(e) => setFormState({ ...formState, metrica: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                        <option value="">Sin definir</option>
                        {METRICAS_MLT.map((mt) => <option key={mt} value={mt}>{mt}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Con / Sin letra</label>
                      <select value={formState.letra || ''} onChange={(e) => setFormState({ ...formState, letra: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                        <option value="">Sin definir</option>
                        <option value="cl">Con letra (cl)</option>
                        <option value="sl">Sin letra (sl)</option>
                      </select>
                    </div>
                    {modalKind === 'cancion' && (
                      <div>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Tono</label>
                        <input type="text" value={formState.tono || ''} onChange={(e) => setFormState({ ...formState, tono: e.target.value })} placeholder="Ej. D, E, Eb, F#..." style={{ ...selectStyle, width: '100%' }} />
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Estado de producción</label>
                    <select value={formState.estado} onChange={(e) => setFormState({ ...formState, estado: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                      {ESTADOS_PRODUCCION.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}>
                      <input type="checkbox" checked={Boolean(formState.comunidad)} onChange={(e) => setFormState({ ...formState, comunidad: e.target.checked, estado: e.target.checked ? 'publicada' : formState.estado })} />
                      Subida en Comunidad
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}>
                      <input type="checkbox" checked={Boolean(formState.formaciones)} onChange={(e) => setFormState({ ...formState, formaciones: e.target.checked })} />
                      Subida en Formaciones
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}>
                      <input type="checkbox" checked={Boolean(formState.gratuito)} onChange={(e) => setFormState({ ...formState, gratuito: e.target.checked })} />
                      Audio gratuito (muestra)
                    </label>
                  </div>
                </>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Viernes previsto</label>
                <select value={formState.fechaPrevista || ''} onChange={(e) => setFormState({ ...formState, fechaPrevista: e.target.value })} style={{ ...selectStyle, width: '100%' }}>
                  <option value="">Sin asignar</option>
                  {ALL_FRIDAYS.map((w) => (
                    <option key={w.iso} value={w.iso}>{w.dayLabel} {w.periodo ? `(${w.periodo.label})` : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#334155', marginBottom: '5px' }}>Notas</label>
                <input type="text" value={formState.notas || ''} onChange={(e) => setFormState({ ...formState, notas: e.target.value })} placeholder="Ej. Revisar tono, enfoque SEO, grabar en Semana Santa..." style={{ ...selectStyle, width: '100%', fontWeight: '500' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setModalOpen(false)} style={{ padding: '10px 18px', borderRadius: '20px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontWeight: '700', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 22px', borderRadius: '20px', border: 'none', backgroundColor: 'var(--color-cyan)', color: 'white', fontWeight: '800', cursor: 'pointer' }}>Guardar cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
