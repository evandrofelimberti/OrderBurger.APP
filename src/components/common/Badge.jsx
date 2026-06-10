import styles from './Badge.module.css';

const Badge = ({ children, color, variant = 'default' }) => {
  const inlineStyle = color ? { '--badge-color': color } : {};

  return (
    <span
      className={`${styles.badge} ${styles[variant]}`}
      style={inlineStyle}
    >
      {children}
    </span>
  );
};

export default Badge;
