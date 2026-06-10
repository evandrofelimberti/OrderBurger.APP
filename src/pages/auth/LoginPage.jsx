import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import styles from './Auth.module.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!form.email) newErrors.email = 'E-mail obrigatório';
    if (!form.password) newErrors.password = 'Senha obrigatória';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      console.error('Erro no login:', err.response?.data ?? err.message);
      setApiError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.response?.data?.title ||
        err.message ||
        'Credenciais inválidas. Verifique e-mail e senha.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logoArea}>
          <span className={styles.logoEmoji}>🍔</span>
          <h1 className={styles.logoName}>OrderBurger</h1>
          <p className={styles.subtitle}>Faça login para continuar</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.fields}>
            {apiError && (
              <div className={styles.apiError}>{apiError}</div>
            )}
            <Input
              label="E-mail"
              name="email"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              icon={Mail}
              autoComplete="email"
              required
            />
            <Input
              label="Senha"
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              icon={Lock}
              autoComplete="current-password"
              required
            />
          </div>

          <Button
            type="submit"
            size="lg"
            loading={loading}
            style={{ width: '100%', marginTop: '20px' }}
          >
            Entrar
          </Button>
        </form>

        <p className={styles.switchLink}>
          Não tem conta?{' '}
          <Link to="/register" className={styles.link}>
            Criar conta
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
