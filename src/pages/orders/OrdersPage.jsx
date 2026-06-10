import { useState, useEffect, useCallback } from 'react';
import { Plus, ShoppingBag, Trash2, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersService } from '../../api/ordersService';
import { productsService } from '../../api/productsService';
import { ORDER_STATUS, ORDER_STATUS_COLORS } from '../../constants/enums';
import { formatCurrency } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import styles from './OrdersPage.module.css';

const EMPTY_ORDER = { customerName: '' };

const CreateOrderModal = ({ onSave, loading }) => {
  const [form, setForm] = useState(EMPTY_ORDER);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerName.trim()) { setError('Nome do cliente obrigatório'); return; }
    onSave({ customerName: form.customerName, items: [] });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input
        label="Nome do cliente"
        name="customerName"
        value={form.customerName}
        onChange={handleChange}
        error={error}
        placeholder="Nome do cliente"
        required
      />
      <div className={styles.formActions}>
        <Button type="submit" loading={loading}>Criar pedido</Button>
      </div>
    </form>
  );
};

const AddItemModal = ({ orderId, onSave, loading }) => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ productId: '', quantity: 1 });
  const [errors, setErrors] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    productsService.getAll()
      .then((r) => setProducts(r.data ?? []))
      .finally(() => setLoadingProducts(false));
  }, []);

  const productOptions = products.map((p) => ({
    value: p.id,
    label: `${p.name} — ${formatCurrency(p.price)}`,
  }));

  const validate = () => {
    const e = {};
    if (!form.productId) e.productId = 'Selecione um produto';
    if (!form.quantity || Number(form.quantity) <= 0) e.quantity = 'Quantidade inválida';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length) { setErrors(v); return; }
    onSave({ productId: form.productId, quantity: Number(form.quantity) });
  };

  if (loadingProducts) return <Spinner />;

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Select
        label="Produto"
        name="productId"
        value={form.productId}
        onChange={(e) => { setForm((p) => ({ ...p, productId: e.target.value })); setErrors((p) => ({ ...p, productId: '' })); }}
        options={productOptions}
        error={errors.productId}
        placeholder="Selecione um produto"
        required
      />
      <Input
        label="Quantidade"
        name="quantity"
        type="number"
        min="1"
        step="1"
        value={form.quantity}
        onChange={(e) => { setForm((p) => ({ ...p, quantity: e.target.value })); setErrors((p) => ({ ...p, quantity: '' })); }}
        error={errors.quantity}
        required
      />
      <div className={styles.formActions}>
        <Button type="submit" loading={loading}>Adicionar item</Button>
      </div>
    </form>
  );
};

const OrderRow = ({ order, onAddItem, onRemoveItem }) => {
  const [expanded, setExpanded] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const handleAddItem = async (data) => {
    setSaving(true);
    try {
      await ordersService.addItem(order.id, data);
      toast.success('Item adicionado!');
      setAddModal(false);
      onAddItem();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao adicionar item');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveItem = async (productId) => {
    if (!window.confirm('Remover este item do pedido?')) return;
    setRemovingId(productId);
    try {
      await ordersService.removeItem(order.id, productId);
      toast.success('Item removido');
      onAddItem();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao remover item');
    } finally {
      setRemovingId(null);
    }
  };

  const statusColor = ORDER_STATUS_COLORS[order.status ?? 0];
  const statusLabel = ORDER_STATUS[order.status ?? 0];

  return (
    <>
      <div className={styles.orderCard}>
        <div className={styles.orderHeader} onClick={() => setExpanded((p) => !p)}>
          <div className={styles.orderInfo}>
            <div className={styles.orderCustomer}>{order.customerName || 'Cliente'}</div>
            <div className={styles.orderMeta}>
              <span style={{ color: statusColor, fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>
                {statusLabel}
              </span>
              <span className={styles.dot}>·</span>
              <span className={styles.orderItemCount}>{order.items?.length ?? 0} iten(s)</span>
            </div>
          </div>
          <div className={styles.orderRight}>
            <span className={styles.orderTotal}>{formatCurrency(order.total)}</span>
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>

        {expanded && (
          <div className={styles.orderBody}>
            {order.items && order.items.length > 0 ? (
              <table className={styles.itemsTable}>
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Qtd</th>
                    <th>Unit.</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.productId}>
                      <td>{item.productName}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>{formatCurrency(item.total)}</td>
                      <td>
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          loading={removingId === item.productId}
                          onClick={() => handleRemoveItem(item.productId)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className={styles.emptyItems}>Nenhum item adicionado</p>
            )}

            <div className={styles.orderFooter}>
              <div className={styles.totals}>
                <span>Subtotal: {formatCurrency(order.subTotal)}</span>
                {order.discount > 0 && <span>Desconto: -{formatCurrency(order.discount)}</span>}
                <strong>Total: {formatCurrency(order.total)}</strong>
              </div>
              <Button size="sm" icon={Plus} onClick={() => setAddModal(true)}>
                Adicionar item
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Adicionar item ao pedido">
        <AddItemModal orderId={order.id} onSave={handleAddItem} loading={saving} />
      </Modal>
    </>
  );
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ordersService.getAll();
      setOrders(res.data ?? []);
    } catch {
      toast.error('Erro ao carregar pedidos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await ordersService.create(data);
      toast.success('Pedido criado!');
      setCreateModal(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao criar pedido');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Pedidos</h1>
          <p className={styles.pageSubtitle}>{orders.length} pedido(s)</p>
        </div>
        <Button icon={Plus} onClick={() => setCreateModal(true)}>Novo pedido</Button>
      </div>

      {loading ? (
        <Spinner fullPage />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Nenhum pedido ainda"
          description="Crie o primeiro pedido"
          action={<Button icon={Plus} onClick={() => setCreateModal(true)}>Novo pedido</Button>}
        />
      ) : (
        <div className={styles.orderList}>
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} onAddItem={fetchOrders} />
          ))}
        </div>
      )}

      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="Novo pedido">
        <CreateOrderModal onSave={handleCreate} loading={saving} />
      </Modal>
    </div>
  );
};

export default OrdersPage;
