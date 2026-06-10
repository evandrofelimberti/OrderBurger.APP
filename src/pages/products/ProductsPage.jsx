import { useState, useEffect, useCallback } from 'react';
import { Plus, Package, Search, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsService } from '../../api/productsService';
import { CATEGORY_ENUM, CATEGORY_OPTIONS } from '../../constants/enums';
import { formatCurrency } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import styles from './ProductsPage.module.css';

const EMPTY_FORM = { code: '', name: '', description: '', price: '', category: '' };

const CATEGORY_COLORS = {
  0: '#e85d04',
  1: '#3b82f6',
  2: '#10b981',
  3: '#a855f7',
};

const ProductForm = ({ initial = EMPTY_FORM, onSubmit, loading }) => {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name) e.name = 'Nome obrigatório';
    if (!form.code) e.code = 'Código obrigatório';
    if (!form.price || Number(form.price) <= 0) e.price = 'Preço inválido';
    if (form.category === '') e.category = 'Categoria obrigatória';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length) { setErrors(v); return; }
    onSubmit({ ...form, price: Number(form.price), category: Number(form.category) });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGrid}>
        <Input label="Código" name="code" value={form.code} onChange={handleChange} error={errors.code} required />
        <Select label="Categoria" name="category" value={form.category} onChange={handleChange} options={CATEGORY_OPTIONS} error={errors.category} required />
        <Input label="Nome" name="name" value={form.name} onChange={handleChange} error={errors.name} className={styles.spanFull} required />
        <Input label="Descrição" name="description" value={form.description} onChange={handleChange} className={styles.spanFull} />
        <Input label="Preço (R$)" name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} error={errors.price} required />
      </div>
      <div className={styles.formActions}>
        <Button type="submit" loading={loading}>Salvar produto</Button>
      </div>
    </form>
  );
};

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productsService.getAll();
      setProducts(res.data ?? []);
    } catch {
      toast.error('Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.code?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => { setEditProduct(null); setModalOpen(true); };
  const openEdit = (product) => { setEditProduct(product); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditProduct(null); };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editProduct) {
        await productsService.update(editProduct.id, data);
        toast.success('Produto atualizado!');
      } else {
        await productsService.create(data);
        toast.success('Produto criado!');
      }
      closeModal();
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao salvar produto');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirma a exclusão deste produto?')) return;
    setDeletingId(id);
    try {
      await productsService.delete(id);
      toast.success('Produto removido');
      setProducts((p) => p.filter((x) => x.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao remover produto');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Produtos</h1>
          <p className={styles.pageSubtitle}>{products.length} produto(s) cadastrado(s)</p>
        </div>
        <Button icon={Plus} onClick={openCreate}>Novo produto</Button>
      </div>

      <Card padding="sm">
        <Input
          placeholder="Buscar por nome ou código..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={Search}
        />
      </Card>

      {loading ? (
        <Spinner fullPage />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Nenhum produto encontrado"
          description={search ? 'Tente outros termos de busca' : 'Cadastre o primeiro produto'}
          action={!search && <Button icon={Plus} onClick={openCreate}>Novo produto</Button>}
        />
      ) : (
        <div className={styles.grid}>
          {filtered.map((product) => (
            <Card key={product.id} className={styles.productCard}>
              <div className={styles.cardTop}>
                <Badge color={CATEGORY_COLORS[product.category]}>
                  {CATEGORY_ENUM[product.category] ?? 'Outro'}
                </Badge>
                <span className={styles.productCode}>{product.code}</span>
              </div>
              <h3 className={styles.productName}>{product.name}</h3>
              {product.description && (
                <p className={styles.productDesc}>{product.description}</p>
              )}
              <div className={styles.cardBottom}>
                <span className={styles.price}>{formatCurrency(product.price)}</span>
                <div className={styles.actions}>
                  <Button variant="ghost" size="sm" icon={Pencil} onClick={() => openEdit(product)}>
                    Editar
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    loading={deletingId === product.id}
                    onClick={() => handleDelete(product.id)}
                  >
                    Remover
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editProduct ? 'Editar produto' : 'Novo produto'}
      >
        <ProductForm
          initial={
            editProduct
              ? { ...editProduct, price: editProduct.price?.toString() ?? '', category: editProduct.category?.toString() ?? '' }
              : EMPTY_FORM
          }
          onSubmit={handleSave}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default ProductsPage;
