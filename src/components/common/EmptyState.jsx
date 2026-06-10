import styles from './EmptyState.module.css';

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className={styles.wrapper}>
    {Icon && (
      <div className={styles.iconWrapper}>
        <Icon size={32} />
      </div>
    )}
    <h3 className={styles.title}>{title}</h3>
    {description && <p className={styles.description}>{description}</p>}
    {action && <div className={styles.action}>{action}</div>}
  </div>
);

export default EmptyState;
