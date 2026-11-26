'use client';

import React, { useState, useMemo } from 'react';

export const centrosDiana = [
  // MADRID
  {
    id: 'reggio-madrid',
    nombre: 'Escuela Infantil Reggio',
    ciudad: 'Madrid (Las Tablas)',
    provincia: 'Madrid',
    region: 'Madrid',
    direccion: 'C/ San Juan de Ortega, 20, 28055 Madrid',
    enfoque: 'Reggio Emilia pura · Movimiento Libre Pikler',
    instalaciones: 'Arquitectura concebida como "tercer educador", grandes salas diáfanas de psicomotricidad, ateliers de luz y patio naturalizado.',
    telefono: '914 275 527',
    telefonoRaw: '34914275527',
    whatsapp: '681 263 676',
    whatsappRaw: '34681263676',
    email: 'informacion@escuelainfantilreggio.es',
    web: 'https://escuelainfantilreggio.es',
    instagram: '@colegioreggiomadrid',
    pitch: 'Referente insignia de Reggio Emilia en España. Máxima sensibilidad hacia la expresión artística y sonora de los peques.',
    etapa: '0 a 6 años',
  },
  {
    id: 'mozart-madrid',
    nombre: 'El Mundo de Mozart',
    ciudad: 'Madrid (San Blas / Canillejas)',
    provincia: 'Madrid',
    region: 'Madrid',
    direccion: 'C/ Nanclares de Oca, 14, 28022 Madrid',
    enfoque: 'Estimulación Musical Temprana · Inteligencias Múltiples · Reggio',
    instalaciones: 'Espacios diáfanos con suelo amortiguado, luz natural, aulas sensoriales y salas de estimulación psicomotriz de vanguardia.',
    telefono: '91 747 09 71',
    telefonoRaw: '34917470971',
    whatsapp: '605 81 20 80',
    whatsappRaw: '34605812080',
    email: 'info@elmundodemozart.com',
    web: 'https://elmundodemozart.com',
    instagram: '@elmundodemozart',
    pitch: 'Llevan la música en su propio ADN. Alianza perfecta para implantar el Entorno Musicabalú y formar a sus educadoras en la MLT de Gordon.',
    etapa: '0 a 3 años',
  },
  {
    id: 'rayuela-madrid',
    nombre: 'Espacio Rayuela',
    ciudad: 'Madrid (Centro)',
    provincia: 'Madrid',
    region: 'Madrid',
    direccion: 'C/ Noblejas, 7, 28013 Madrid',
    enfoque: 'Movimiento Autónomo Pikler · Reggio Emilia · Apego Seguro',
    instalaciones: 'Espacios diáfanos serenos con mobiliario y materiales de madera natural, sin sobreestimulación comercial ni pantallas.',
    telefono: '699 828 690',
    telefonoRaw: '34699828690',
    whatsapp: '699 828 690',
    whatsappRaw: '34699828690',
    email: 'info@espaciorayuela.com',
    web: 'https://espaciorayuela.com',
    instagram: '@espacio_rayuela',
    pitch: 'Comunidad de familias muy comprometida con la crianza respetuosa. Modelo idóneo de "Espacio por Plazas" en fin de semana.',
    etapa: '0 a 3 años',
  },

  // CATALUÑA
  {
    id: 'kinder-barcelona',
    nombre: 'Montessori Kinder Barcelona',
    ciudad: 'Barcelona (Poblenou)',
    provincia: 'Barcelona',
    region: 'Cataluña',
    direccion: 'Carrer del Llatzeret, 9, 08005 Barcelona',
    enfoque: 'Montessori · Pikler · Reggio Emilia (Multilingüe)',
    instalaciones: 'Amplias salas diáfanas con luz natural, tarima de madera cálida, mobiliario a escala y talleres de arte y sonido.',
    telefono: '93 179 17 57',
    telefonoRaw: '34931791757',
    whatsapp: '640 673 262',
    whatsappRaw: '34640673262',
    email: 'informacionkinder@gmail.com',
    web: 'https://kinderbarcelona.com',
    instagram: '@kinderbarcelona',
    pitch: 'Comunidad cosmopolita e innovadora. Interés directo en estimulación musical temprana basada en neurodesarrollo.',
    etapa: '0 a 6 años',
  },
  {
    id: 'mafalda-barcelona',
    nombre: 'Escola Infantil Mafalda',
    ciudad: 'Barcelona (Sarrià - Sant Gervasi)',
    provincia: 'Barcelona',
    region: 'Cataluña',
    direccion: 'Zona Sarrià-Sant Gervasi, Barcelona',
    enfoque: 'Neurociencia · Cultura de Pensamiento · Reggio Emilia',
    instalaciones: 'Espacios de asombro y laboratorio, gran sala motriz y jardín exterior arbolado.',
    telefono: '93 203 14 50',
    telefonoRaw: '34932031450',
    whatsapp: '93 203 14 50',
    whatsappRaw: '34932031450',
    email: 'info@escolamafalda.cat',
    web: 'https://escolamafalda.cat',
    instagram: '@escolamafalda',
    pitch: 'Escuela de gran prestigio pedagógico con claustro activo en continua formación docente avanzada.',
    etapa: '0 a 6 años',
  },
  {
    id: 'petit-kinder-barcelona',
    nombre: 'Petit Kinder',
    ciudad: 'Barcelona (Sarrià / Vallcarca)',
    provincia: 'Barcelona',
    region: 'Cataluña',
    direccion: 'Avinguda República Argentina, 08023 Barcelona',
    enfoque: 'Naturaleza · Multilingüismo · Pikler & Reggio Emilia',
    instalaciones: 'Aulas con luz natural tamizada, materiales nobles desestructurados y suelo continuo.',
    telefono: '93 218 84 12',
    telefonoRaw: '34932188412',
    whatsapp: '608 72 31 16',
    whatsappRaw: '34608723116',
    email: 'info@petitkinder.eu',
    web: 'https://petitkinder.eu',
    instagram: '@petitkinder',
    pitch: 'Filosofía respetuosa y sensorial. Proponer formación de claustro bonificable FUNDAE o taller abierto.',
    etapa: '0 a 3 años',
  },

  // COMUNIDAD VALENCIANA
  {
    id: 'piccolo-alicante',
    nombre: 'Piccolo Montessori & Active School',
    ciudad: 'Torrevieja / Alicante Sur',
    provincia: 'Alicante',
    region: 'C. Valenciana',
    direccion: 'Av. Ramón del Valle Inclán, 23, 03184 Torrevieja',
    enfoque: 'Montessori · Reggio Emilia · Pikler · Waldorf',
    instalaciones: 'Instalaciones excepcionales con luz natural, salas diáfanas de psicomotricidad relacional y amplios jardines exteriores.',
    telefono: '966 704 802',
    telefonoRaw: '34966704802',
    whatsapp: '640 619 909',
    whatsappRaw: '34640619909',
    email: 'info@escuelainfantilpiccolo.com',
    web: 'https://escuelainfantilpiccolo.com',
    instagram: '@escuelainfantilpiccolo',
    pitch: 'A solo 45 min de Murcia. El centro más gemelo a EMPI de todo el Levante: infraestructura prémium y pedagogías vivas combinadas.',
    etapa: '0 a 6 años',
  },
  {
    id: 'garabatos-alicante',
    nombre: 'Nuestra Escuela Garabatos',
    ciudad: 'Alicante (San Blas)',
    provincia: 'Alicante',
    region: 'C. Valenciana',
    direccion: 'C/ de Jávea, 15, 03009 Alicante',
    enfoque: 'Pedagogía Respetuosa y Activa 0-3 · Apego Seguro',
    instalaciones: 'Aulas diáfanas con suelo de tarima, sala de psicomotricidad amplia y espacios limpios sin sobreestimulación.',
    telefono: '965 173 001',
    telefonoRaw: '34965173001',
    whatsapp: '647 793 117',
    whatsappRaw: '34647793117',
    email: 'direccion@nuestraescuelagarabatos.com',
    web: 'https://nuestraescuelagarabatos.es',
    instagram: '@nuestraescuelagarabatos',
    pitch: 'Referente histórico en educación infantil respetuosa en Alicante. Claustro muy involucrado en formación continua.',
    etapa: '0 a 3 años',
  },
  {
    id: 'waldorf-alicante',
    nombre: 'Colegio Waldorf Alicante',
    ciudad: 'Mutxamel (Alicante)',
    provincia: 'Alicante',
    region: 'C. Valenciana',
    direccion: 'Partida Manyar, Mutxamel, Alicante',
    enfoque: 'Waldorf oficial · Canto, ritmo y voz sin tecnología',
    instalaciones: 'Salas con acústica de madera, materiales nobles (lana, seda) y amplios jardines al aire libre.',
    telefono: '965 95 38 72',
    telefonoRaw: '34965953872',
    whatsapp: '638 95 01 23',
    whatsappRaw: '34638950123',
    email: 'info@waldorfalicante.com',
    web: 'https://waldorfalicante.com',
    instagram: '@waldorfalicante',
    pitch: 'Afinidad máxima con el trabajo de la voz cantada y modos musicales de Gordon. Gran apertura a formaciones de claustro.',
    etapa: '0 a 6 años',
  },
  {
    id: 'les-petits-valencia',
    nombre: 'CEI Les Petits',
    ciudad: 'Valencia (Ciutat Vella / El Carmen)',
    provincia: 'Valencia',
    region: 'C. Valenciana',
    direccion: 'C/ Quart, 24, 46001 Valencia',
    enfoque: 'Reggio Emilia · Enfoque Pikler · Plurilingüe',
    instalaciones: 'Aulas abiertas y luminosas con suelo continuo, talleres de luz y sombras y espacios de investigación infantil.',
    telefono: '673 809 645',
    telefonoRaw: '34673809645',
    whatsapp: '673 809 645',
    whatsappRaw: '34673809645',
    email: 'info@lespetits.es',
    web: 'https://lespetits.es',
    instagram: '@ceilespetits',
    pitch: 'Escuela de referencia en el corazón de Valencia para familias que buscan una educación respetuosa y estética.',
    etapa: '0 a 3 años',
  },
  {
    id: 'montessori-valencia',
    nombre: 'Valencia Montessori School',
    ciudad: 'La Cañada (Paterna / Valencia)',
    provincia: 'Valencia',
    region: 'C. Valenciana',
    direccion: 'La Cañada, Paterna, Valencia',
    enfoque: 'Montessori acreditado 0-6 años · Educación Activa',
    instalaciones: 'Aulas de madera en un pinar natural, materiales Montessori completos y salas de suelo cálido.',
    telefono: '961 82 86 64',
    telefonoRaw: '34961828664',
    whatsapp: '961 82 86 64',
    whatsappRaw: '34961828664',
    email: 'info@valenciamontessori.org',
    web: 'https://valenciamontessori.org',
    instagram: '@valenciamontessori',
    pitch: 'Punto de encuentro ideal para convocar jornadas de formación de educadoras o talleres familiares de fin de semana.',
    etapa: '0 a 6 años',
  },
  {
    id: 'waldorf-valencia',
    nombre: 'Escuela Infantil Waldorf El Farol',
    ciudad: 'Valencia capital',
    provincia: 'Valencia',
    region: 'C. Valenciana',
    direccion: 'Valencia capital',
    enfoque: 'Waldorf oficial · Música y rimas diarias',
    instalaciones: 'Ambiente hogareño y acogedor con suelo cálido, telas orgánicas y juego desestructurado.',
    telefono: '963 84 55 12',
    telefonoRaw: '34963845512',
    whatsapp: '638 41 87 23',
    whatsappRaw: '34638418723',
    email: 'info@escuelawaldorfvalencia.com',
    web: 'https://escuelawaldorfvalencia.com',
    instagram: '@escuelawaldorfvalencia',
    pitch: 'Su rutina diaria gira en torno al ritmo y la voz de la educadora. Formación técnica en MLT de alto impacto.',
    etapa: '0 a 6 años',
  },

  // ANDALUCÍA
  {
    id: 'reggio-sevilla',
    nombre: 'Sevilla Reggio Emilia School',
    ciudad: 'Sevilla (Centro / Torneo)',
    provincia: 'Sevilla',
    region: 'Andalucía',
    direccion: 'C/ Torneo, 21 (Acc.), 41002 Sevilla',
    enfoque: 'Filosofía Reggio Emilia · Movimiento Libre Pikler',
    instalaciones: 'Espacio singular con ateliers de investigación artística, salas diáfanas y luz natural.',
    telefono: '611 620 403',
    telefonoRaw: '34611620403',
    whatsapp: '611 620 403',
    whatsappRaw: '34611620403',
    email: 'info@sevillareggioemiliaschool.es',
    web: 'https://sevillareggioemiliaschool.es',
    instagram: '@sevillareggioemiliaschool',
    pitch: 'El proyecto Reggio más consolidado de Sevilla capital. Gran receptividad para talleres de asombro sonoro.',
    etapa: '0 a 6 años',
  },
  {
    id: 'simon-verde-sevilla',
    nombre: 'CEI Simón Verde',
    ciudad: 'Gelves (Aljarafe / Sevilla)',
    provincia: 'Sevilla',
    region: 'Andalucía',
    direccion: 'C/ Cornisa del Aljarafe s/n, 41120 Gelves',
    enfoque: 'Reggio Emilia · Pikler · Montessori · Waldorf',
    instalaciones: 'Chalet independiente en parcela ajardinada con árboles centenarios, aulas diáfanas de madera y patio natural.',
    telefono: '954 183 890',
    telefonoRaw: '34954183890',
    whatsapp: '690 626 168',
    whatsappRaw: '34690626168',
    email: 'lourdes@eisimonverde.com',
    web: 'https://eisimonverde.com',
    instagram: '@ceisimonverde',
    pitch: 'Enclave prémium en el Aljarafe sevillano con familias de altísimo compromiso con la educación temprana de calidad.',
    etapa: '0 a 3 años',
  },
  {
    id: 'montessori-malaga',
    nombre: 'Centro Internacional María Montessori (CIMM)',
    ciudad: 'Málaga (Centro / Godino)',
    provincia: 'Málaga',
    region: 'Andalucía',
    direccion: 'Calle Godino, 3, 29009 Málaga',
    enfoque: 'Montessori oficial (Comunidad Infantil 0-3 años)',
    instalaciones: 'Espacios diáfanos con mobiliario bajo de madera clara a escala, ambientes preparados y patio exterior.',
    telefono: '952 91 21 05',
    telefonoRaw: '34952912105',
    whatsapp: '640 33 60 63',
    whatsappRaw: '34640336063',
    email: 'secretaria@cimm.es',
    web: 'https://montessorimalaga.com',
    instagram: '@montessorimalaga',
    pitch: 'Referente Montessori de la Costa del Sol. Idóneo para convocar formación abierta de fin de semana o acuerdo de centro.',
    etapa: '0 a 6 años',
  },
  {
    id: 'waldorf-granada',
    nombre: 'Escuela Waldorf Granada (El Sendero)',
    ciudad: 'Ogíjares (Granada)',
    provincia: 'Granada',
    region: 'Andalucía',
    direccion: 'Ogíjares, Granada',
    enfoque: 'Waldorf oficial · Importancia vital de la música viva',
    instalaciones: 'Finca con vistas a Sierra Nevada, salas diáfanas de madera con excelente acústica y jardín botánico.',
    telefono: '958 59 86 52',
    telefonoRaw: '34958598652',
    whatsapp: '651 89 27 34',
    whatsappRaw: '34651892734',
    email: 'info@waldorfgranada.org',
    web: 'https://waldorfgranada.org',
    instagram: '@waldorfgranada',
    pitch: 'A solo 2 horas de Murcia. Proponer formación presencial de sábado en su centro para su claustro de infantil.',
    etapa: '0 a 6 años',
  },
  {
    id: 'duna-almeria',
    nombre: 'Escuela Infantil Duna',
    ciudad: 'Almería capital',
    provincia: 'Almería',
    region: 'Andalucía',
    direccion: 'Almería capital',
    enfoque: 'Apego Seguro · Psicomotricidad Relacional · Metodología Activa',
    instalaciones: 'Aulas sin barreras visuales, suelo continuo acolchado, zonas de estimulación multisensorial y luz.',
    telefono: '950 22 71 82',
    telefonoRaw: '34950227182',
    whatsapp: '622 14 88 50',
    whatsappRaw: '34622148850',
    email: 'info@escueladuna.es',
    web: 'https://escueladuna.es',
    instagram: '@escueladuna',
    pitch: 'Almería limita con Murcia. Es la escuela infantil respetuosa de referencia para abrir mercado en Andalucía oriental.',
    etapa: '0 a 3 años',
  },

  // ARAGÓN
  {
    id: 'educando-zaragoza',
    nombre: 'Educando Contigo',
    ciudad: 'Zaragoza (Centro)',
    provincia: 'Zaragoza',
    region: 'Aragón',
    direccion: 'C/ Mayores de Aragón, 1, 50008 Zaragoza',
    enfoque: 'Montessori · Disciplina Positiva · Movimiento Libre Pikler',
    instalaciones: 'Espacio cuidado, luminoso y sosegado, pensado al detalle para el respeto de los ritmos evolutivos del bebé.',
    telefono: '637 01 56 17',
    telefonoRaw: '34637015617',
    whatsapp: '687 72 92 05',
    whatsappRaw: '34687729205',
    email: 'info@educandocontigo.es',
    web: 'https://educandocontigo.es',
    instagram: '@educando_contigo',
    pitch: 'Gran cultura de crianza consciente sin pantallas. Encaja como sede piloto para Musicabalú en Aragón.',
    etapa: '0 a 3 años',
  },
  {
    id: 'endara-zaragoza',
    nombre: 'enDARA Escuela Infantil Inclusiva',
    ciudad: 'Zaragoza (Baluarte)',
    provincia: 'Zaragoza',
    region: 'Aragón',
    direccion: 'C/ Baluarte Aragonés, 7, 50014 Zaragoza',
    enfoque: 'Reggio Emilia · Pikler · Montessori · Inclusión',
    instalaciones: 'Aulas diáfanas con mesas de luz, elementos sensoriales naturales y zonas de motricidad amplia.',
    telefono: '639 65 48 44',
    telefonoRaw: '34639654844',
    whatsapp: '639 65 48 44',
    whatsappRaw: '34639654844',
    email: 'info@endara.es',
    web: 'https://endara.es',
    instagram: '@escuelaendara',
    pitch: 'Proyecto con profunda vocación pedagógica. Beneficio demostrado de la música de Gordon en neurodesarrollo temprano.',
    etapa: '0 a 3 años',
  },

  // PAÍS VASCO
  {
    id: 'kabia-donostia',
    nombre: 'Kabia Haur Eskola',
    ciudad: 'Donostia - San Sebastián',
    provincia: 'Gipuzkoa',
    region: 'País Vasco',
    direccion: 'Pablo Sarasate Kalea, 1 (Riberas de Loiola), 20014 San Sebastián',
    enfoque: 'Montessori · Emmi Pikler · Reflejos Primitivos y Movimiento',
    instalaciones: 'Diseño nórdico de gran calidez, madera clara, suelo cálido continuo y atmósfera de absoluta calma.',
    telefono: '625 556 981',
    telefonoRaw: '34625556981',
    whatsapp: '625 556 981',
    whatsappRaw: '34625556981',
    email: 'info@kabiahaurreskola.eus',
    web: 'https://kabiahaurreskola.eus',
    instagram: '@kabiahaurreskola',
    pitch: 'El centro privado 0-3 más respetuoso e innovador de Donostia. Educadoras con altísima formación y familias implicadas.',
    etapa: '0 a 3 años',
  },
  {
    id: 'montessori-bilbao',
    nombre: 'Montessori Gran Bilbao',
    ciudad: 'Bilbao (Monte Artxanda)',
    provincia: 'Bizkaia',
    region: 'País Vasco',
    direccion: 'Artxandamendi Bidea, 1, 48015 Bilbao',
    enfoque: 'Montessori Internacional 0-6 años · Escuela Bosque',
    instalaciones: 'Finca en la naturaleza en Artxanda, salas amplias preparadas de madera y ausencia total de ruido urbano.',
    telefono: '944 45 32 10',
    telefonoRaw: '34944453210',
    whatsapp: '688 85 41 23',
    whatsappRaw: '34688854123',
    email: 'info@montessorigranbilbao.com',
    web: 'https://montessorigranbilbao.com',
    instagram: '@montessorigranbilbao',
    pitch: 'Espacio singular idóneo para convocar un intensivo presencial de sábado para educadores de todo el País Vasco.',
    etapa: '0 a 6 años',
  },

  // REGIÓN DE MURCIA (SEDE Y PROXIMIDAD)
  {
    id: 'empi-murcia',
    nombre: 'Escuela Infantil EMPI (Sede Oficial)',
    ciudad: 'Murcia (La Flota)',
    provincia: 'Murcia',
    region: 'Murcia',
    direccion: 'C/ Abenarabi, 14, 30007 Murcia',
    enfoque: 'Centro Piloto de Referencia · Psicomotricidad Relacional · Metodologías Activas',
    instalaciones: 'Instalaciones de máxima calidad con gran sala de psicomotricidad relacional equipada con suelo blando continuo.',
    telefono: '968 20 40 40',
    telefonoRaw: '34968204040',
    whatsapp: '633 60 40 40',
    whatsappRaw: '34633604040',
    email: 'info@escuelainfantilempi.com',
    web: 'https://escuelainfantilempi.com',
    instagram: '@escuelainfantilempi',
    pitch: 'Colaborador principal y sede de clases regulares de Musicabalú. Modelo de éxito replicable en toda España.',
    etapa: '0 a 3 años',
  },
  {
    id: 'enredadera-murcia',
    nombre: 'La Enredadera Vivencial School',
    ciudad: 'Puente Tocinos (Huerta de Murcia)',
    provincia: 'Murcia',
    region: 'Murcia',
    direccion: 'Huerta de Murcia, Puente Tocinos',
    enfoque: 'Educación Viva · Finca Huerta · Wild & Montessori',
    instalaciones: 'Finca huertana con huerto, salas de madera y espacios exteriores abiertos para juego libre en la naturaleza.',
    telefono: '652 09 23 88',
    telefonoRaw: '34652092388',
    whatsapp: '652 09 23 88',
    whatsappRaw: '34652092388',
    email: 'info@laenredaderavivencialschool.com',
    web: 'https://laenredaderavivencialschool.com',
    instagram: '@laenredaderavivencialschool',
    pitch: 'Espacio en la huerta perfecto para talleres pop-up de temporada o formación a claustros que valoran la naturaleza.',
    etapa: '0 a 6 años',
  },
  {
    id: 'waldorf-murcia',
    nombre: 'Jardín Waldorf Murcia',
    ciudad: 'La Alberca (Murcia)',
    provincia: 'Murcia',
    region: 'Murcia',
    direccion: 'C/ de los Caños, 3, 30150 La Alberca',
    enfoque: 'Pedagogía Waldorf · Música acústica, ritmo y materiales nobles',
    instalaciones: 'Gran jardín natural, suelo de madera, materiales orgánicos (lana, seda) y ambiente sereno sin pantallas.',
    telefono: '646 97 67 90',
    telefonoRaw: '34646976790',
    whatsapp: '646 97 67 90',
    whatsappRaw: '34646976790',
    email: 'asociacionwaldorfmurcia@gmail.com',
    web: 'https://waldorfmurcia.com',
    instagram: '@waldorfmurcia',
    pitch: 'Comunidad de familias muy fiel a las experiencias sensoriales y al canto. Talleres de fin de semana y formación.',
    etapa: '0 a 6 años',
  },
];

const REGIONES = [
  'Todas',
  'Madrid',
  'Cataluña',
  'C. Valenciana',
  'Andalucía',
  'Aragón',
  'País Vasco',
  'Murcia',
];

export default function CentrosDianaList() {
  const [selectedRegion, setSelectedRegion] = useState('Todas');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const filteredCentros = useMemo(() => {
    return centrosDiana.filter((centro) => {
      const matchRegion =
        selectedRegion === 'Todas' || centro.region === selectedRegion;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        centro.nombre.toLowerCase().includes(q) ||
        centro.ciudad.toLowerCase().includes(q) ||
        centro.enfoque.toLowerCase().includes(q) ||
        centro.provincia.toLowerCase().includes(q);
      return matchRegion && matchSearch;
    });
  }, [selectedRegion, search]);

  const handleCopyEmail = (id, email) => {
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const getEmailSubject = (nombreCentro) => {
    return encodeURIComponent(`Propuesta de Formación Presencial y Alianza · Entorno Musicabalú (${nombreCentro})`);
  };

  const getEmailBody = (nombreCentro) => {
    const texto = `Hola equipo de ${nombreCentro},

Mi nombre es Javier Muñoz Sánchez, fundador de Musicabalú (Educación Musical Temprana basada en la Teoría del Aprendizaje Musical de Edwin Gordon, con sede en EMPI Murcia).

Os contacto porque conozco y admiro vuestro proyecto pedagógico y vuestras instalaciones activas y respetuosas. Considero que vuestro centro y vuestras familias comparten plenamente la filosofía de Musicabalú: educar a través del asombro, el movimiento libre y la música viva, sin pantallas ni ruidos comerciales.

Nos gustaría presentaros nuestra propuesta de Formación Presencial Intensiva (8 horas) para vuestro claustro docente ("Música y Movimiento 0 a 3 años"), 100% bonificable a través de FUNDAE o articulable mediante cesión de espacio a cambio de plazas. Asimismo, ofrecemos la posibilidad de certificar vuestro centro como "Centro con Entorno Musicabalú" con acceso docente a todo nuestro repertorio de rutinas de aula y ventajas exclusivas para vuestras familias.

¿Podríamos agendar una breve llamada de 10 minutos esta semana para contaros los detalles y ver si encaja con vuestro calendario?

Un saludo afectuoso,

Javier Muñoz Sánchez
Director y Fundador de Musicabalú
Tel / WhatsApp: +34 601 27 67 22
Web: https://musicabalu.com`;
    return encodeURIComponent(texto);
  };

  const getWhatsAppMessage = (nombreCentro) => {
    const texto = `Hola equipo de ${nombreCentro}, soy Javier Muñoz de Musicabalú (Murcia). Os escribo porque sigo con admiración vuestro centro y vuestra metodología activa. Me encantaría enviaros una propuesta de formación presencial 0-3 sin pantallas para vuestro equipo o valorar una alianza para vuestro centro y familias. ¿A qué email o persona de coordinación pedagógica os puedo hacer llegar la información? ¡Muchas gracias!`;
    return encodeURIComponent(texto);
  };

  return (
    <section
      id="directorio-centros"
      style={{
        backgroundColor: '#ffffff',
        border: '2px solid #00B2E3',
        borderRadius: '20px',
        padding: '30px 28px',
        marginBottom: '40px',
        boxShadow: '0 10px 30px rgba(0, 178, 227, 0.08)',
      }}
    >
      {/* Cabecera del Directorio */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.8rem' }}>🏫</span>
            <div>
              <span style={{
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                fontSize: '0.75rem',
                fontWeight: '800',
                padding: '3px 10px',
                borderRadius: '999px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Prospección Nacional B2B
              </span>
              <h2 style={{ fontSize: '1.5rem', color: '#0f172a', margin: '4px 0 0 0', fontWeight: '900' }}>
                Directorio Estratégico de Centros Diana (Perfil EMPI)
              </h2>
            </div>
          </div>
          <span style={{
            fontSize: '0.88rem',
            fontWeight: '700',
            color: '#0284c7',
            backgroundColor: '#f0f9ff',
            padding: '6px 14px',
            borderRadius: '10px',
            border: '1px solid #bae6fd'
          }}>
            {filteredCentros.length} centros seleccionados
          </span>
        </div>
        <p style={{ margin: 0, color: '#475569', fontSize: '0.96rem', lineHeight: '1.6' }}>
          Centros educativos de referencia en España con <strong>metodología activa (Reggio Emilia, Pikler, Montessori, pedagogía de la luz), salas diáfanas de calidad, estética cuidada y familias implicadas</strong>. Listos con accesos directos para contactar por WhatsApp, teléfono, email o web con un solo clic.
        </p>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        marginBottom: '26px',
        backgroundColor: '#f8fafc',
        padding: '16px 18px',
        borderRadius: '14px',
        border: '1px solid #e2e8f0'
      }}>
        {/* Input de búsqueda */}
        <div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Buscar por nombre de escuela, ciudad, provincia o metodología..."
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.95rem',
              outline: 'none',
              backgroundColor: 'white',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Píldoras de Región */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: '800', color: '#64748b', marginRight: '4px' }}>
            Filtrar CCAA:
          </span>
          {REGIONES.map((reg) => {
            const isActive = selectedRegion === reg;
            return (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                style={{
                  backgroundColor: isActive ? '#00B2E3' : '#ffffff',
                  color: isActive ? '#ffffff' : '#334155',
                  border: isActive ? '1.5px solid #00B2E3' : '1.5px solid #cbd5e1',
                  borderRadius: '999px',
                  padding: '5px 14px',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {reg}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid de Centros */}
      {filteredCentros.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
          <p style={{ fontSize: '1.1rem', margin: '0 0 8px 0' }}>No se han encontrado centros con ese filtro de búsqueda.</p>
          <button
            onClick={() => { setSelectedRegion('Todas'); setSearch(''); }}
            style={{
              backgroundColor: '#00B2E3',
              color: 'white',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '8px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
          gap: '20px'
        }}>
          {filteredCentros.map((c) => {
            const isEmpi = c.id === 'empi-murcia';
            return (
              <div
                key={c.id}
                style={{
                  backgroundColor: isEmpi ? '#fffbeb' : '#ffffff',
                  border: isEmpi ? '2px solid #FED65E' : '1.5px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
              >
                <div>
                  {/* Encabezado tarjeta */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <span style={{
                      backgroundColor: isEmpi ? '#fef3c7' : '#eff6ff',
                      color: isEmpi ? '#92400e' : '#1d4ed8',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      textTransform: 'uppercase'
                    }}>
                      {c.provincia} · {c.etapa}
                    </span>
                    {isEmpi ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#b45309' }}>
                        ⭐ SEDE CORE
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b' }}>
                        📍 {c.ciudad}
                      </span>
                    )}
                  </div>

                  {/* Nombre y dirección */}
                  <h3 style={{ fontSize: '1.2rem', color: '#0f172a', margin: '0 0 4px 0', fontWeight: '800' }}>
                    {c.nombre}
                  </h3>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: '#64748b' }}>
                    {c.direccion}
                  </p>

                  {/* Enfoque pedagógico */}
                  <div style={{
                    backgroundColor: '#f1f5f9',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: '700',
                    color: '#334155',
                    marginBottom: '10px'
                  }}>
                    🌱 {c.enfoque}
                  </div>

                  {/* Instalaciones */}
                  <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.5', margin: '0 0 12px 0' }}>
                    <strong>Instalaciones:</strong> {c.instalaciones}
                  </p>

                  {/* Gancho / Pitch */}
                  <div style={{
                    backgroundColor: '#faf5ff',
                    borderLeft: '3px solid #a855f7',
                    padding: '8px 10px',
                    borderRadius: '4px 8px 8px 4px',
                    fontSize: '0.8rem',
                    color: '#581c87',
                    lineHeight: '1.45',
                    marginBottom: '16px'
                  }}>
                    💡 <strong>Ángulo de contacto:</strong> {c.pitch}
                  </div>
                </div>

                {/* Botones de acción directa */}
                <div style={{ paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    {/* Botón WhatsApp */}
                    {c.whatsappRaw ? (
                      <a
                        href={`https://wa.me/${c.whatsappRaw}?text=${getWhatsAppMessage(c.nombre)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          backgroundColor: '#25D366',
                          color: 'white',
                          fontWeight: '800',
                          fontSize: '0.8rem',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          textAlign: 'center'
                        }}
                      >
                        <span>💬</span> WhatsApp
                      </a>
                    ) : null}

                    {/* Botón Llamar */}
                    {c.telefonoRaw ? (
                      <a
                        href={`tel:${c.telefonoRaw}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          backgroundColor: '#00B2E3',
                          color: 'white',
                          fontWeight: '800',
                          fontSize: '0.8rem',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          textAlign: 'center'
                        }}
                      >
                        <span>📞</span> {c.telefono}
                      </a>
                    ) : null}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {/* Botón Email */}
                    {c.email ? (
                      <a
                        href={`mailto:${c.email}?subject=${getEmailSubject(c.nombre)}&body=${getEmailBody(c.nombre)}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          backgroundColor: '#f8fafc',
                          color: '#0f172a',
                          border: '1.5px solid #cbd5e1',
                          fontWeight: '700',
                          fontSize: '0.78rem',
                          padding: '7px 8px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          textAlign: 'center'
                        }}
                      >
                        <span>✉️</span> Enviar Email
                      </a>
                    ) : null}

                    {/* Botón Web */}
                    {c.web ? (
                      <a
                        href={c.web}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          backgroundColor: '#f8fafc',
                          color: '#0284c7',
                          border: '1.5px solid #cbd5e1',
                          fontWeight: '700',
                          fontSize: '0.78rem',
                          padding: '7px 8px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          textAlign: 'center'
                        }}
                      >
                        <span>🌐</span> Ver Web ↗
                      </a>
                    ) : null}
                  </div>

                  {/* Acceso rápido copiar email */}
                  {c.email && (
                    <div style={{ marginTop: '8px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(c.id, c.email)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#94a3b8',
                          fontSize: '0.72rem',
                          cursor: 'pointer',
                          textDecoration: 'underline'
                        }}
                      >
                        {copiedId === c.id ? '✓ ¡Email copiado!' : `Copiar: ${c.email}`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
