import { PrismaClient } from '@prisma/client';
import Link from 'next/link';
import styles from '../dashboard.module.css';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

function formatLastActive(lastLog) {
  if (!lastLog) return 'Sin actividad registrada';
  const logDate = new Date(lastLog.createdAt);
  const isToday = new Date().toDateString() === logDate.toDateString();
  const timeStr = logDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  return isToday
    ? `Hoy a las ${timeStr}`
    : `${logDate.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })} ${timeStr}`;
}

export default async function SuscriptoresPage() {
  const now = new Date();
  const excludedEmails = ['musicabalu@gmail.com', 'hola@musicabalu.com', 'jamusanchez@gmail.com'];

  const allSubUsers = await prisma.user.findMany({
    where: {
      OR: [
        { hasActiveSub: true },
        { orders: { some: { productType: 'subscription', status: 'completed' } } },
      ],
      email: { notIn: excludedEmails },
    },
    include: {
      orders: {
        where: { status: 'completed' },
        orderBy: { createdAt: 'desc' },
      },
      activityLogs: {
        orderBy: { createdAt: 'desc' },
        take: 15,
      },
      enrollments: {
        select: { id: true, status: true, childName: true },
      },
      giftCodesRedeemed: {
        orderBy: { redeemedAt: 'desc' },
        take: 1,
      },
    },
  });

  // Separar SUSCRIPTORES DE PAGO vs PRUEBAS / ACCESOS TEMPORALES (Talleres / Tarjeta Regalo)
  const paidSubscribers = [];
  const tempAccessUsers = [];

  for (const u of allSubUsers) {
    const subOrders = u.orders.filter((o) => o.productType === 'subscription');
    if (subOrders.length > 0) {
      paidSubscribers.push({ ...u, subOrders });
    } else if (u.hasActiveSub) {
      tempAccessUsers.push(u);
    }
  }

  // Ordenar suscriptores de pago por pedido más reciente
  paidSubscribers.sort((a, b) => {
    const tA = a.subOrders[0]?.createdAt ? new Date(a.subOrders[0].createdAt).getTime() : 0;
    const tB = b.subOrders[0]?.createdAt ? new Date(b.subOrders[0].createdAt).getTime() : 0;
    return tB - tA;
  });

  // Ordenar accesos temporales por fecha de caducidad más próxima
  tempAccessUsers.sort((a, b) => {
    const eA = a.subExpiresAt ? new Date(a.subExpiresAt).getTime() : Number.MAX_SAFE_INTEGER;
    const eB = b.subExpiresAt ? new Date(b.subExpiresAt).getTime() : Number.MAX_SAFE_INTEGER;
    return eA - eB;
  });

  // Métricas REALES (solo suscriptores de pago)
  let activePaidCount = 0;
  let anualCount = 0;
  let mensualCount = 0;
  let totalRealRevenueCents = 0;

  for (const s of paidSubscribers) {
    const subTotal = s.subOrders.reduce((acc, o) => acc + o.amountTotal, 0);
    totalRealRevenueCents += subTotal;
    const isExpired = s.subExpiresAt && new Date(s.subExpiresAt) < now;
    if (s.hasActiveSub && !isExpired) {
      activePaidCount += 1;
      const latestOrder = s.subOrders[0];
      const isAnual =
        latestOrder?.productName?.toLowerCase().includes('anual') ||
        (latestOrder?.amountTotal || 0) >= 2500;
      if (isAnual) anualCount += 1;
      else mensualCount += 1;
    }
  }

  const totalRealRevenue = totalRealRevenueCents / 100;
  const activeTempCount = tempAccessUsers.filter(
    (u) => !u.subExpiresAt || new Date(u.subExpiresAt) >= now
  ).length;
  const expiredTempCount = tempAccessUsers.length - activeTempCount;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>⭐ Suscriptores de la Comunidad</h1>
        <p className={styles.subtitle}>
          Separación clara entre suscriptores de pago (con ingresos reales registrados) y accesos temporales gratuitos de talleres o tarjetas regalo.
        </p>
      </header>

      <Link
        href="/admin"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          color: '#718096',
          textDecoration: 'none',
          marginBottom: '1.5rem',
          fontWeight: '500',
          fontSize: '0.9rem',
        }}
      >
        <span style={{ marginRight: '8px' }}>←</span> Volver al Panel de Control
      </Link>

      {/* Tarjetas de métricas REALES */}
      <div className={styles.statsGrid} style={{ marginBottom: '2rem' }}>
        <div className={styles.statCard} style={{ borderTop: '4px solid #805AD5' }}>
          <h3 className={styles.statTitle}>Suscriptores de Pago</h3>
          <p className={styles.statValue} style={{ color: '#805AD5' }}>{activePaidCount}</p>
          <p className={styles.statDetail}>Suscripciones de pago activas</p>
        </div>

        <div className={styles.statCard} style={{ borderTop: '4px solid #D69E2E' }}>
          <h3 className={styles.statTitle}>Plan Anual</h3>
          <p className={styles.statValue} style={{ color: '#D69E2E' }}>{anualCount}</p>
          <p className={styles.statDetail}>39 €/año o tarifa EMPI (29 €)</p>
        </div>

        <div className={styles.statCard} style={{ borderTop: '4px solid #3182CE' }}>
          <h3 className={styles.statTitle}>Plan Mensual</h3>
          <p className={styles.statValue} style={{ color: '#3182CE' }}>{mensualCount}</p>
          <p className={styles.statDetail}>Renovación automática (3,90 €/mes)</p>
        </div>

        <div className={styles.statCard} style={{ borderTop: '4px solid #38A169' }}>
          <h3 className={styles.statTitle}>Ingresado Real</h3>
          <p className={styles.statValue} style={{ color: '#38A169' }}>
            {totalRealRevenue.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
          </p>
          <p className={styles.statDetail}>Cobros registrados en pedidos (sin estimaciones)</p>
        </div>
      </div>

      {/* TABLA 1: SUSCRIPTORES DE PAGO */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#2D3748', margin: 0 }}>
            💳 Suscriptores de Pago ({paidSubscribers.length})
          </h2>
          <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
            Renovación automática en Stripe
          </span>
        </div>

        {paidSubscribers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 20px', color: '#718096' }}>
            Todavía no hay suscriptores de pago registrados.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '720px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                  <th style={{ padding: '12px 14px', color: '#4A5568', fontSize: '0.82rem', textTransform: 'uppercase' }}>Suscriptor</th>
                  <th style={{ padding: '12px 14px', color: '#4A5568', fontSize: '0.82rem', textTransform: 'uppercase' }}>Plan</th>
                  <th style={{ padding: '12px 14px', color: '#4A5568', fontSize: '0.82rem', textTransform: 'uppercase' }}>Fecha de Alta</th>
                  <th style={{ padding: '12px 14px', color: '#4A5568', fontSize: '0.82rem', textTransform: 'uppercase' }}>Ingresado</th>
                  <th style={{ padding: '12px 14px', color: '#4A5568', fontSize: '0.82rem', textTransform: 'uppercase' }}>Estado</th>
                  <th style={{ padding: '12px 14px', color: '#4A5568', fontSize: '0.82rem', textTransform: 'uppercase' }}>Última Actividad</th>
                </tr>
              </thead>
              <tbody>
                {paidSubscribers.map((sub) => {
                  const latestOrder = sub.subOrders[0];
                  const isAnual =
                    latestOrder?.productName?.toLowerCase().includes('anual') ||
                    (latestOrder?.amountTotal || 0) >= 2500;
                  const totalPaid = sub.subOrders.reduce((acc, o) => acc + o.amountTotal, 0) / 100;
                  const lastLog = sub.activityLogs.find((l) => !/Funnel|Email/i.test(l.action)) || sub.activityLogs[0];
                  const formattedDate = latestOrder?.createdAt
                    ? new Date(latestOrder.createdAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '-';

                  return (
                    <tr key={sub.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: '600', color: '#2D3748' }}>{sub.name || 'Sin nombre'}</div>
                        <div style={{ color: '#718096', fontSize: '0.84rem' }}>{sub.email}</div>
                      </td>
                      <td style={{ padding: '14px' }}>
                        {isAnual ? (
                          <span style={{ background: '#FEFCBF', color: '#975A16', border: '1px solid #ECC94B', padding: '4px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                            👑 {latestOrder?.productName?.toLowerCase().includes('empi') ? 'Anual EMPI (29€)' : 'Plan Anual (39€)'}
                          </span>
                        ) : (
                          <span style={{ background: '#EBF8FF', color: '#2B6CB0', border: '1px solid #BEE3F8', padding: '4px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                            ⚡ Plan Mensual (3,90€)
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '14px', fontSize: '0.88rem', color: '#4A5568', whiteSpace: 'nowrap' }}>
                        {formattedDate}
                      </td>
                      <td style={{ padding: '14px', fontWeight: 'bold', color: '#166534', whiteSpace: 'nowrap' }}>
                        {totalPaid.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                      </td>
                      <td style={{ padding: '14px' }}>
                        {sub.hasActiveSub ? (
                          <span style={{ background: '#C6F6D5', color: '#22543D', padding: '4px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 'bold' }}>
                            ✓ Activa
                          </span>
                        ) : (
                          <span style={{ background: '#FED7D7', color: '#742A2A', padding: '4px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 'bold' }}>
                            Inactiva
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '14px', fontSize: '0.84rem', color: '#4A5568' }}>
                        <div>{formatLastActive(lastLog)}</div>
                        {lastLog && (
                          <div style={{ color: '#A0AEC0', fontSize: '0.74rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {lastLog.action}: {lastLog.details}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* TABLA 2: ACCESOS TEMPORALES GRATUITOS (TALLERES Y TARJETAS REGALO) */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1.5px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2D3748', margin: 0 }}>
              🎟️ Pruebas y Accesos Temporales ({tempAccessUsers.length})
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748b' }}>
              Familias con 1 mes incluido por taller o código regalo (no suman a ingresos). Activas: <strong>{activeTempCount}</strong> · Caducadas: <strong>{expiredTempCount}</strong>.
            </p>
          </div>
        </div>

        {tempAccessUsers.length === 0 ? (
          <p style={{ color: '#718096', fontSize: '0.9rem' }}>No hay accesos temporales registrados.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '720px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E2E8F0', backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '10px 14px', color: '#4A5568', fontSize: '0.8rem', textTransform: 'uppercase' }}>Familia</th>
                  <th style={{ padding: '10px 14px', color: '#4A5568', fontSize: '0.8rem', textTransform: 'uppercase' }}>Origen</th>
                  <th style={{ padding: '10px 14px', color: '#4A5568', fontSize: '0.8rem', textTransform: 'uppercase' }}>Caduca</th>
                  <th style={{ padding: '10px 14px', color: '#4A5568', fontSize: '0.8rem', textTransform: 'uppercase' }}>Uso en Web</th>
                  <th style={{ padding: '10px 14px', color: '#4A5568', fontSize: '0.8rem', textTransform: 'uppercase' }}>Aviso Renovación</th>
                </tr>
              </thead>
              <tbody>
                {tempAccessUsers.map((u) => {
                  const expDate = u.subExpiresAt ? new Date(u.subExpiresAt) : null;
                  const isExpired = expDate ? expDate < now : false;
                  const hasWorkshop = u.orders.some((o) => o.productType === 'workshop');
                  const hasGift = u.giftCodesRedeemed.length > 0;
                  const originLabel = hasGift
                    ? `🎁 Tarjeta Regalo (${u.giftCodesRedeemed[0].durationMonths}m)`
                    : hasWorkshop
                      ? '🧸 Mes gratis Taller'
                      : '🎟️ Acceso temporal';

                  const realLogs = u.activityLogs.filter((l) => !/Funnel|Email|Trial Expiry/i.test(l.action));
                  const lastUse = realLogs[0];
                  const expiryEmailLog = u.activityLogs.find((l) => l.action === 'Trial Expiry Email');

                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}>{u.name || 'Sin nombre'}</div>
                        <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{u.email}</div>
                      </td>
                      <td style={{ padding: '11px 14px', fontSize: '0.84rem', color: '#334155' }}>
                        {originLabel}
                      </td>
                      <td style={{ padding: '11px 14px', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
                        {expDate ? (
                          <span
                            style={{
                              padding: '3px 9px',
                              borderRadius: '999px',
                              fontWeight: '700',
                              fontSize: '0.78rem',
                              backgroundColor: isExpired ? '#fee2e2' : '#fef3c7',
                              color: isExpired ? '#991b1b' : '#92400e',
                            }}
                          >
                            {isExpired ? 'Caducó ' : ''}
                            {expDate.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>Sin fecha</span>
                        )}
                      </td>
                      <td style={{ padding: '11px 14px', fontSize: '0.82rem', color: '#475569' }}>
                        {lastUse ? formatLastActive(lastUse) : <span style={{ color: '#94a3b8' }}>No ha entrado</span>}
                      </td>
                      <td style={{ padding: '11px 14px', fontSize: '0.8rem' }}>
                        {expiryEmailLog ? (
                          <span style={{ color: '#166534', fontWeight: '700' }}>
                            ✅ Enviado ({new Date(expiryEmailLog.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })})
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>Pendiente</span>
                        )}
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
  );
}
