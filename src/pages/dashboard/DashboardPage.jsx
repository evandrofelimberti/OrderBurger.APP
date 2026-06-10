import { useState, useEffect } from 'react';
import { ShoppingBag, Package, Users, ArrowLeftRight } from 'lucide-react';
import Card from '../../components/common/Card';
import Spinner from '../../components/common/Spinner';
import { ordersService } from '../../api/ordersService';
import { productsService } from '../../api/productsService';
import { businessPartnersService } from '../../api/businessPartnersService';
import { formatCurrency } from '../../utils/formatters';
import { ORDER_STATUS, ORDER_STATUS_COLORS } from '../../constants/enums';
import styles from './DashboardPage.module.css';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <Card className={styles.statCard}>
    <div className={styles.statIcon} style={{ '--icon-color': color }}>
      <Icon size={22} />
    </div>
    <div>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value}</p>
    </div>
  </Card>
);

const DashboardPage = () => {
  const [data, setData] = useState({ orders: [], products: [], partners: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [ordersRes, productsRes, partnersRes] = await Promise.allSettled([
          ordersService.getAll(),
          productsService.getAll(),
          businessPartnersService.getAll(),
        ]);

        setData({
          orders: ordersRes.status === 'fulfilled' ? ordersRes.value.data ?? [] : [],
          products: productsRes.status === 'fulfilled' ? productsRes.value.data ?? [] : [],
          partners: partnersRes.status === 'fulfilled' ? partnersRes.value.data ?? [] : [],
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <Spinner fullPage />;

  const totalRevenue = data.orders.reduce((sum, o) => sum + (o.total ?? 0), 0);
  const recentOrders = [...data.orders].slice(0, 6);

  const ordersByStatus = data.orders.reduce((acc, order) => {
    const key = order.status ?? 0;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <p className={styles.pageSubtitle}>Visão geral do sistema</p>
      </div>

      <div className={styles.statsGrid}>
        <StatCard
          icon={ShoppingBag}
          label="Total de Pedidos"
          value={data.orders.length}
          color="var(--color-primary)"
        />
        <StatCard
          icon={Package}
          label="Produtos"
          value={data.products.length}
          color="var(--color-info)"
        />
        <StatCard
          icon={Users}
          label="Parceiros"
          value={data.partners.length}
          color="var(--color-success)"
        />
        <StatCard
          icon={ArrowLeftRight}
          label="Receita Total"
          value={formatCurrency(totalRevenue)}
          color="var(--color-warning)"
        />
      </div>

      <div className={styles.grid2}>
        <Card>
          <h2 className={styles.sectionTitle}>Pedidos por Status</h2>
          <div className={styles.statusList}>
            {Object.entries(ORDER_STATUS).map(([key, label]) => (
              <div key={key} className={styles.statusRow}>
                <span
                  className={styles.statusDot}
                  style={{ background: ORDER_STATUS_COLORS[key] }}
                />
                <span className={styles.statusLabel}>{label}</span>
                <span className={styles.statusCount}>
                  {ordersByStatus[key] ?? 0}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className={styles.sectionTitle}>Últimos Pedidos</h2>
          {recentOrders.length === 0 ? (
            <p className={styles.emptyText}>Nenhum pedido registrado</p>
          ) : (
            <div className={styles.ordersList}>
              {recentOrders.map((order) => (
                <div key={order.id} className={styles.orderRow}>
                  <div>
                    <p className={styles.orderName}>{order.customerName || 'Cliente'}</p>
                    <p className={styles.orderItems}>
                      {order.items?.length ?? 0} iten(s)
                    </p>
                  </div>
                  <div className={styles.orderRight}>
                    <span
                      className={styles.orderStatus}
                      style={{ color: ORDER_STATUS_COLORS[order.status ?? 0] }}
                    >
                      {ORDER_STATUS[order.status ?? 0]}
                    </span>
                    <span className={styles.orderTotal}>
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
