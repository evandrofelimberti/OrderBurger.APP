import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  ArrowLeftRight,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Produtos', icon: Package },
  { to: '/orders', label: 'Pedidos', icon: ShoppingBag },
  { to: '/business-partners', label: 'Parceiros', icon: Users },
  { to: '/inventory', label: 'Estoque', icon: ArrowLeftRight },
];

const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>🍔</span>
        <span className={styles.brandName}>OrderBurger</span>
      </div>

      <nav className={styles.nav} aria-label="Navegação principal">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <Icon size={18} className={styles.navIcon} />
            <span className={styles.navLabel}>{label}</span>
            <ChevronRight size={14} className={styles.chevron} />
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        {user && (
          <div className={styles.userInfo}>
            <div className={styles.avatar}>
              {(user.userName || user.email || 'U')[0].toUpperCase()}
            </div>
            <div className={styles.userDetails}>
              <span className={styles.userName}>{user.userName || 'Usuário'}</span>
              <span className={styles.userEmail}>{user.email || ''}</span>
            </div>
          </div>
        )}
        <button className={styles.logoutBtn} onClick={logout} title="Sair">
          <LogOut size={16} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
