export const CATEGORY_ENUM = {
  0: 'Hambúrguer',
  1: 'Bebida',
  2: 'Acompanhamento',
  3: 'Sobremesa',
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_ENUM).map(([value, label]) => ({
  value: Number(value),
  label,
}));

export const ORDER_STATUS = {
  0: 'Pendente',
  1: 'Em Preparo',
  2: 'Pronto',
  3: 'Entregue',
};

export const ORDER_STATUS_COLORS = {
  0: '#f59e0b',
  1: '#3b82f6',
  2: '#10b981',
  3: '#6b7280',
};

// Backend: None=0, Customer=1, Supplier=2, Vendor=3
export const BUSINESS_PARTNER_TYPE = {
  1: 'Cliente',
  2: 'Fornecedor',
  3: 'Vendedor',
};

export const BUSINESS_PARTNER_TYPE_OPTIONS = Object.entries(BUSINESS_PARTNER_TYPE).map(
  ([value, label]) => ({ value: Number(value), label })
);

// Backend: None=0, Cpf=1, Cnpj=2
export const DOCUMENT_TYPE = {
  1: 'CPF',
  2: 'CNPJ',
};

export const DOCUMENT_TYPE_OPTIONS = Object.entries(DOCUMENT_TYPE).map(
  ([value, label]) => ({ value: Number(value), label })
);

export const TRANSACTION_TYPE = {
  0: 'Entrada',
  1: 'Saída',
  2: 'Ajuste',
};

export const TRANSACTION_TYPE_OPTIONS = Object.entries(TRANSACTION_TYPE).map(
  ([value, label]) => ({ value: Number(value), label })
);

export const USER_ROLE = {
  0: 'Admin',
  1: 'Gerente',
  2: 'Atendente',
  3: 'Visualizador',
};

export const USER_ROLE_OPTIONS = Object.entries(USER_ROLE).map(
  ([value, label]) => ({ value: Number(value), label })
);
