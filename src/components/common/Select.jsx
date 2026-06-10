import styles from './Select.module.css';

const Select = ({
  label,
  error,
  options = [],
  className = '',
  required,
  placeholder = 'Selecione...',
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
      <select
        id={id}
        className={`${styles.select} ${error ? styles.hasError : ''}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
};

export default Select;
