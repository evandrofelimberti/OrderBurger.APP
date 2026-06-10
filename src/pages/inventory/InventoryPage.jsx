import { useState, useEffect, useCallback } from 'react';
import { Plus, ArrowLeftRight, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { inventoryService } from '../../api/inventoryService';
import { productsService } from '../../api/productsService';
import { businessPartnersService } from '../../api/businessPartnersService';
import {
  TRANSACTION_TYPE,
  TRANSACTION_TYPE_OPTIONS,
} from '../../constants/enums';
import { formatCurrency } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import styles from './InventoryPage.module.css';

const TRANSACTION_COLORS = { 0: '#10b981', 1: '#ef4444', 2: '#f59e0b' };

const TransactionForm = ({ onSubmit, loading }) => {
  const [products, setProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loadingDeps, setLoadingDeps] = useState(true);
  const [form, setForm] = useState({
    transactionType: '',
    businessPartnerId: '',
    observations: '',
    discount: 0,
    items: [{ productId: '', quantity: 1 }],
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    Promise.allSettled([
      productsService.getAll(),
      businessPartnersService.getAll(),
    ]).then(([pr, bp]) => {
      setProducts(pr.status === 'fulfilled' ? pr.value.data ?? [] : []);
      setPartners(bp.status === 'fulfilled' ? bp.value.data ?? [] : []);
    }).finally(() => setLoadingDeps(false));
  }, []);

  const productOptions = products.map((p) => ({ value: p.id, label: p.name }));
  const partnerOptions = partners.map((p) => ({ value: p.id, label: p.name }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleItemChange = (idx, field, value) => {
    setForm((p) => {
      const items = [...p.items];
      items[idx] = { ...items[idx], [field]: value };
      return { ...p, items };
    });
  };

  const addItem = () => setForm((p) => ({ ...p, items: [...p.items, { productId: '', quantity: 1 }] }));
  const removeItem = (idx) => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }));

  const validate = () => {
    const e = {};
    if (form.transactionType === '') e.transactionType = 'Tipo obrigatório';
    if (!form.items.length || form.items.some((i) => !i.productId)) e.items = 'Adicione ao menos 1 item válido';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length) { setErrors(v); return; }
    onSubmit({
      transactionType: Number(form.transactionType),
      businessPartnerId: form.businessPartnerId || undefined,
      observations: form.observations || undefined,
      discount: Number(form.discount) || 0,
      items: form.items.map((i) => ({ productId: i.productId, quantity: Number(i.quantity) })),
    });
  };

  if (loadingDeps) return <Spinner />;

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGrid}>
        <Select
          label="Tipo de transação"
          name="transactionType"
          value={form.transactionType}
          onChange={handleChange}
          options={TRANSACTION_TYPE_OPTIONS}
          error={errors.transactionType}
          required
        />
        <Select
          label="Parceiro (opcional)"
          name="businessPartnerId"
          value={form.businessPartnerId}
          onChange={handleChange}
          options={partnerOptions}
          placeholder="Selecione..."
        />
        <Input
          label="Desconto"
          name="discount"
          type="number"
          min="0"
          step="0.01"
          value={form.discount}
          onChange={handleChange}
        />
        <Input
          label="Observações"
          name="observations"
          value={form.observations}
          onChange={handleChange}
          className={styles.spanFull}
        />
      </div>

      <div className={styles.itemsSection}>
        <div className={styles.itemsHeader}>
          <span className={styles.itemsTitle}>Itens</span>
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={addItem}>
            Item
          </Button>
        </div>
        {errors.items && <span className={styles.errorText}>{errors.items}</span>}
        {form.items.map((item, idx) => (
          <div key={idx} className={styles.itemRow}>
            <Select
              name="productId"
              value={item.productId}
              onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
              options={productOptions}
              placeholder="Produto"
              className={styles.itemProduct}
            />
            <Input
              name="quantity"
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
              className={styles.itemQty}
            />
            {form.items.length > 1 && (
              <Button type="button" variant="danger" size="sm" icon={Trash2} onClick={() => removeItem(idx)} />
            )}
          </div>
        ))}
      </div>

      <div className={styles.formActions}>
        <Button type="submit" loading={loading}>Registrar transação</Button>
      </div>
    </form>
  );
};

const InventoryPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await inventoryService.getAll();
      setTransactions(res.data ?? []);
    } catch {
      toast.error('Erro ao carregar transações');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      await inventoryService.create(data);
      toast.success('Transação registrada!');
      setModalOpen(false);
      fetchTransactions();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao registrar transação');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Estoque</h1>
          <p className={styles.pageSubtitle}>{transactions.length} transação(ões)</p>
        </div>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>Nova transação</Button>
      </div>

      {loading ? (
        <Spinner fullPage />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Nenhuma transação registrada"
          description="Registre entradas, saídas e ajustes de estoque"
          action={<Button icon={Plus} onClick={() => setModalOpen(true)}>Nova transação</Button>}
        />
      ) : (
        <div className={styles.list}>
          {transactions.map((tx) => (
            <Card key={tx.id} className={styles.txCard}>
              <div className={styles.txHeader}>
                <Badge color={TRANSACTION_COLORS[tx.transactionType]}>
                  {TRANSACTION_TYPE[tx.transactionType] ?? 'Desconhecido'}
                </Badge>
                {tx.discount > 0 && (
                  <span className={styles.txDiscount}>Desconto: {formatCurrency(tx.discount)}</span>
                )}
              </div>
              {tx.observations && <p className={styles.txObs}>{tx.observations}</p>}
              {tx.items && tx.items.length > 0 && (
                <div className={styles.txItems}>
                  {tx.items.map((item, i) => (
                    <span key={i} className={styles.txItem}>
                      {item.productId} × {item.quantity}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nova transação de estoque" size="lg">
        <TransactionForm onSubmit={handleSave} loading={saving} />
      </Modal>
    </div>
  );
};

export default InventoryPage;
