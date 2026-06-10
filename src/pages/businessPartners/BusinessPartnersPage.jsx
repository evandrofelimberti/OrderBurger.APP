import { useState, useEffect, useCallback } from 'react';
import { Plus, Users, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { businessPartnersService } from '../../api/businessPartnersService';
import {
  BUSINESS_PARTNER_TYPE,
  BUSINESS_PARTNER_TYPE_OPTIONS,
  DOCUMENT_TYPE,
  DOCUMENT_TYPE_OPTIONS,
} from '../../constants/enums';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import styles from './BusinessPartnersPage.module.css';

const EMPTY_FORM = { name: '', documentNumber: '', documentType: '', type: '' };

const TYPE_COLORS = { 1: '#10b981', 2: '#3b82f6', 3: '#f59e0b' };

const PartnerForm = ({ initial = EMPTY_FORM, onSubmit, loading }) => {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name) e.name = 'Nome obrigatório';
    if (form.type === '') e.type = 'Tipo obrigatório';
    if (form.documentType === '') e.documentType = 'Tipo de documento obrigatório';
    if (!form.documentNumber?.trim()) e.documentNumber = 'Número do documento obrigatório';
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
    const payload = { ...form, type: Number(form.type), documentType: Number(form.documentType) };
    // #region agent log
    fetch('http://127.0.0.1:7909/ingest/fe72a206-fbc3-4e53-94b8-85a1b606eb9a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f18405'},body:JSON.stringify({sessionId:'f18405',location:'BusinessPartnersPage.jsx:handleSubmit',message:'partner form payload',data:{payload,rawForm:form},timestamp:Date.now(),hypothesisId:'H1-H2-H4'})}).catch(()=>{});
    // #endregion
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGrid}>
        <Input label="Nome" name="name" value={form.name} onChange={handleChange} error={errors.name} className={styles.spanFull} required />
        <Select label="Tipo de parceiro" name="type" value={form.type} onChange={handleChange} options={BUSINESS_PARTNER_TYPE_OPTIONS} error={errors.type} required />
        <Select label="Tipo de documento" name="documentType" value={form.documentType} onChange={handleChange} options={DOCUMENT_TYPE_OPTIONS} error={errors.documentType} required />
        <Input label="Número do documento" name="documentNumber" value={form.documentNumber} onChange={handleChange} error={errors.documentNumber} className={styles.spanFull} placeholder="000.000.000-00" required />
      </div>
      <div className={styles.formActions}>
        <Button type="submit" loading={loading}>Salvar parceiro</Button>
      </div>
    </form>
  );
};

const BusinessPartnersPage = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editPartner, setEditPartner] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await businessPartnersService.getAll();
      setPartners(res.data ?? []);
    } catch {
      toast.error('Erro ao carregar parceiros');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPartners(); }, [fetchPartners]);

  const openCreate = () => { setEditPartner(null); setModalOpen(true); };
  const openEdit = (p) => { setEditPartner(p); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditPartner(null); };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editPartner) {
        await businessPartnersService.update(editPartner.id, data);
        toast.success('Parceiro atualizado!');
      } else {
        await businessPartnersService.create(data);
        toast.success('Parceiro criado!');
      }
      closeModal();
      fetchPartners();
    } catch (err) {
      // #region agent log
      fetch('http://127.0.0.1:7909/ingest/fe72a206-fbc3-4e53-94b8-85a1b606eb9a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f18405'},body:JSON.stringify({sessionId:'f18405',location:'BusinessPartnersPage.jsx:handleSave',message:'partner save error',data:{status:err.response?.status,detail:err.response?.data?.detail,errors:err.response?.data?.errors,sentData:data},timestamp:Date.now(),hypothesisId:'H1-H5'})}).catch(()=>{});
      // #endregion
      toast.error(err.response?.data?.detail || 'Erro ao salvar parceiro');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirma exclusão?')) return;
    setDeletingId(id);
    try {
      await businessPartnersService.delete(id);
      toast.success('Parceiro removido');
      setPartners((p) => p.filter((x) => x.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao remover');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Parceiros de Negócio</h1>
          <p className={styles.pageSubtitle}>{partners.length} parceiro(s)</p>
        </div>
        <Button icon={Plus} onClick={openCreate}>Novo parceiro</Button>
      </div>

      {loading ? (
        <Spinner fullPage />
      ) : partners.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum parceiro cadastrado"
          description="Cadastre clientes, fornecedores e funcionários"
          action={<Button icon={Plus} onClick={openCreate}>Novo parceiro</Button>}
        />
      ) : (
        <div className={styles.grid}>
          {partners.map((partner) => (
            <Card key={partner.id} className={styles.partnerCard}>
              <div className={styles.cardTop}>
                <Badge color={TYPE_COLORS[partner.type]}>
                  {BUSINESS_PARTNER_TYPE[partner.type] ?? 'Outro'}
                </Badge>
              </div>
              <h3 className={styles.partnerName}>{partner.name}</h3>
              {partner.documentNumber && (
                <p className={styles.partnerDoc}>
                  {DOCUMENT_TYPE[partner.documentType]}: {partner.documentNumber}
                </p>
              )}
              <div className={styles.actions}>
                <Button variant="ghost" size="sm" icon={Pencil} onClick={() => openEdit(partner)}>
                  Editar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  loading={deletingId === partner.id}
                  onClick={() => handleDelete(partner.id)}
                >
                  Remover
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editPartner ? 'Editar parceiro' : 'Novo parceiro'}
      >
        <PartnerForm
          initial={
            editPartner
              ? {
                  name: editPartner.name ?? '',
                  documentNumber: editPartner.documentNumber ?? '',
                  documentType: editPartner.documentType?.toString() ?? '',
                  type: editPartner.type?.toString() ?? '',
                }
              : EMPTY_FORM
          }
          onSubmit={handleSave}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default BusinessPartnersPage;
