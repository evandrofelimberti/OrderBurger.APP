import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { USER_ROLE_OPTIONS } from '../../constants/enums';
import styles from './Auth.module.css';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    userName: '',
    email: '',
    password: '',
    role: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!form.userName) newErrors.userName = 'Nome obrigatório';
    if (!form.email) newErrors.email = 'E-mail obrigatório';
    if (!form.password || form.password.length < 6)
      newErrors.password = 'Mínimo 6 caracteres';
    if (form.role === '') newErrors.role = 'Selecione um perfil';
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
      await register({ ...form, role: Number(form.role) });
      navigate('/login');
    } catch (err) {
      setApiError(
        err.response?.data?.detail ||
        err.response?.data?.title ||
        'Erro ao criar conta. Tente novamente.'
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
          <p className={styles.subtitle}>Crie sua conta</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.fields}>
            {apiError && (
              <div className={styles.apiError}>{apiError}</div>
            )}
            <Input
              label="Nome de usuário"
              name="userName"
              placeholder="seunome"
              value={form.userName}
              onChange={handleChange}
              error={errors.userName}
              icon={User}
              required
            />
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
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              icon={Lock}
              autoComplete="new-password"
              required
            />
            <Select
              label="Perfil"
              name="role"
              value={form.role}
              onChange={handleChange}
              options={USER_ROLE_OPTIONS}
              error={errors.role}
              placeholder="Selecione um perfil"
              required
            />
          </div>

          <Button
            type="submit"
            size="lg"
            loading={loading}
            style={{ width: '100%', marginTop: '20px' }}
          >
            Criar conta
          </Button>
        </form>

        <p className={styles.switchLink}>
          Já tem conta?{' '}
          <Link to="/login" className={styles.link}>
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
