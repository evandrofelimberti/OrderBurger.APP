import styles from './Input.module.css';

const Input = ({
  label,
  error,
  hint,
  icon: Icon,
  className = '',
  required,
  ...props
}) => {
  const id = props.id || props.name;

  return (
    <div className={`${styles.wrapper} ${className}`}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={styles.inputWrapper}>
        {Icon && (
          <span className={styles.iconLeft}>
            <Icon size={15} />
          </span>
        )}
        <input
          id={id}
          className={`${styles.input} ${Icon ? styles.withIcon : ''} ${error ? styles.hasError : ''}`}
          {...props}
        />
      </div>
      {error && <span className={styles.error}>{error}</span>}
      {hint && !error && <span className={styles.hint}>{hint}</span>}
    </div>
  );
};

export default Input;
