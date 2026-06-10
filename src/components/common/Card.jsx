import styles from './Card.module.css';

const Card = ({ children, className = '', padding = 'md', ...props }) => {
  const classes = [styles.card, styles[padding], className].filter(Boolean).join(' ');
  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;
