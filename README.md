# 🍔 OrderBurger — Frontend React

SPA (Single Page Application) para gerenciamento de pedidos de hambúrguer, desenvolvida em **React 19 + Vite** com consumo da API REST OrderBurger (.NET 9).

---

## 🚀 Como rodar em desenvolvimento

### Pré-requisitos
- **Node.js** v18 ou superior
- **npm** v9 ou superior
- Backend OrderBurger (.NET 9) rodando localmente

### Passos

```bash
# 1. Instalar as dependências
npm install

# 2. Configurar a URL da API (edite o arquivo .env)
# Por padrão aponta para http://localhost:5000
# Altere VITE_API_BASE_URL se necessário

# 3. Iniciar o servidor de desenvolvimento
npm run dev
```

A aplicação estará disponível em: **http://localhost:5121**

---

## 🏗️ Build para produção

```bash
npm run build
```

Os arquivos otimizados serão gerados na pasta `dist/`.

Para servir a build localmente:
```bash
npm run preview
```

---

## 📁 Estrutura do projeto

```
src/
├── api/              # Serviços de comunicação com a API
│   ├── axiosConfig.js
│   ├── authService.js
│   ├── productsService.js
│   ├── ordersService.js
│   ├── businessPartnersService.js
│   └── inventoryService.js
├── components/
│   ├── common/       # Componentes reutilizáveis (Button, Input, Modal…)
│   └── layout/       # Sidebar, AppLayout
├── constants/        # Enums mapeados da API
├── hooks/            # useAuth (contexto de autenticação)
├── pages/            # Páginas por domínio
│   ├── auth/         # Login e Registro
│   ├── dashboard/
│   ├── products/
│   ├── orders/
│   ├── businessPartners/
│   └── inventory/
├── styles/           # global.css com tokens de design
└── utils/            # formatters (moeda, data)
```

---

## ⚙️ Variáveis de ambiente

| Variável              | Descrição                    | Padrão                  |
|-----------------------|------------------------------|-------------------------|
| `VITE_API_BASE_URL`   | URL base do backend .NET     | `http://localhost:5000` |

---

## 🛠️ Tecnologias

- React 19.2
- Vite 6
- React Router DOM v7
- Axios (HTTP client)
- React Hot Toast (notificações)
- Lucide React (ícones)
- CSS Modules (estilização com escopo)
