import { PrismaClient } from '@prisma/client';
import Link from 'next/link';
import styles from '../dashboard.module.css';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export default async function VentasDashboard() {
  // Mostrar ÚNICAMENTE ventas de la tienda (cajas regalo, suscripciones digitales, tarjetas regalo, físicos)
  // Excluimos talleres (que tienen su propia sección en /admin/talleres) e inscripciones presenciales.
  const orders = await prisma.order.findMany({
    where: {
      productType: { not: 'workshop' },
      status: 'completed',
    },
    orderBy: { createdAt: 'desc' },
    include: { user: true },
  });

  const sales = orders.map((o) => {
    let typeLabel = '🎁 Caja Regalo / Físico';
    let typeColor = { bg: '#FFF5F7', text: '#BE123C' };
    let category = 'fisico';

    if (o.productType === 'subscription') {
      typeLabel = '⭐ Suscripción Digital';
      typeColor = { bg: '#FAF5FF', text: '#805AD5' };
      category = 'suscripcion';
    } else if (o.productType === 'gift') {
      typeLabel = '🎟️ Tarjeta Regalo';
      typeColor = { bg: '#FEF3C7', text: '#B45309' };
      category = 'regalo';
    } else if (o.productType === 'digital') {
      typeLabel = '🎧 Tienda (Digital)';
      typeColor = { bg: '#E0F6FD', text: '#00B2E3' };
      category = 'digital';
    }

    let shippingData = null;
    if (o.shippingData) {
      try {
        shippingData = JSON.parse(o.shippingData);
      } catch {
        shippingData = null;
      }
    }

    return {
      id: o.id,
      date: new Date(o.createdAt),
      productName: o.productName,
      category,
      type: typeLabel,
      typeColor,
      user: o.user || { name: shippingData?.name || 'Invitado', email: shippingData?.email || '' },
      amountCents: o.amountTotal,
      amount: (o.amountTotal / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }),
      status: o.status === 'completed' ? 'Completado' : o.status,
      shippingData,
    };
  });

  const totalRevenue = sales.reduce((acc, s) => acc + s.amountCents, 0) / 100;
  const boxesSales = sales.filter((s) => s.category === 'fisico');
  const boxesRevenue = boxesSales.reduce((acc, s) => acc + s.amountCents, 0) / 100;
  const subSales = sales.filter((s) => s.category === 'suscripcion' || s.category === 'regalo' || s.category === 'digital');
  const subRevenue = subSales.reduce((acc, s) => acc + s.amountCents, 0) / 100;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>🛍️ Ventas de la Tienda</h1>
        <p className={styles.subtitle}>
          Solo pedidos de la tienda online: Cajas Regalo, Suscripciones digitales y Tarjetas Regalo (sin talleres ni clases presenciales).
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

      {/* Tarjetas resumen */}
      <div className={styles.statsGrid} style={{ marginBottom: '2rem' }}>
        <div className={styles.statCard} style={{ borderTop: '4px solid #38A169' }}>
          <h3 className={styles.statTitle}>Total Ingresado Tienda</h3>
          <p className={styles.statValue} style={{ color: '#38A169' }}>
            {totalRevenue.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
          </p>
          <p className={styles.statDetail}>{sales.length} pedidos completados en tienda</p>
        </div>

        <div className={styles.statCard} style={{ borderTop: '4px solid #F4436C' }}>
          <h3 className={styles.statTitle}>Cajas Regalo / Físicos</h3>
          <p className={styles.statValue} style={{ color: '#F4436C' }}>{boxesSales.length}</p>
          <p className={styles.statDetail}>
            {boxesRevenue.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })} ingresados
          </p>
        </div>

        <div className={styles.statCard} style={{ borderTop: '4px solid #805AD5' }}>
          <h3 className={styles.statTitle}>Suscripciones / Digital</h3>
          <p className={styles.statValue} style={{ color: '#805AD5' }}>{subSales.length}</p>
          <p className={styles.statDetail}>
            {subRevenue.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })} ingresados
          </p>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        {sales.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay ventas de tienda registradas todavía.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '750px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                <th style={{ padding: '12px', color: '#4A5568' }}>Fecha</th>
                <th style={{ padding: '12px', color: '#4A5568' }}>Producto</th>
                <th style={{ padding: '12px', color: '#4A5568' }}>Tipo</th>
                <th style={{ padding: '12px', color: '#4A5568' }}>Cliente</th>
                <th style={{ padding: '12px', color: '#4A5568' }}>Importe</th>
                <th style={{ padding: '12px', color: '#4A5568' }}>Estado</th>
                <th style={{ padding: '12px', color: '#4A5568' }}>Detalles de Envío</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => {
                const shipping = sale.shippingData;
                return (
                  <tr key={sale.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '12px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                      {sale.date.toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{sale.productName}</td>
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          background: sale.typeColor.bg,
                          color: sale.typeColor.text,
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {sale.type}
                      </span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.9rem' }}>
                      {sale.user?.name || 'Cliente'}
                      <br />
                      <span style={{ color: '#718096', fontSize: '0.8rem' }}>{sale.user?.email}</span>
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: '#2C3333', whiteSpace: 'nowrap' }}>
                      {sale.amount}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          background: '#C6F6D5',
                          color: '#22543D',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                        }}
                      >
                        {sale.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem', color: '#4A5568' }}>
                      {shipping?.address ? (
                        <>
                          <div>{shipping.name}</div>
                          <div>
                            {shipping.address?.line1} {shipping.address?.line2}
                          </div>
                          <div>
                            {shipping.address?.postal_code} {shipping.address?.city}
                          </div>
                          <div>
                            {shipping.address?.state}, {shipping.address?.country}
                          </div>
                        </>
                      ) : (
                        <span style={{ color: '#A0AEC0' }}>-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
