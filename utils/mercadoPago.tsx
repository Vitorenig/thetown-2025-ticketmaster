// MercadoPago integration constants and utilities

export const MERCADO_PAGO_CONSTANTS = {
  PROJECT_ID: 'uostzhlorijqfnsltnmo',
  BASE_URL: 'https://uostzhlorijqfnsltnmo.supabase.co/functions/v1/make-server-6d5a6ff7',
  ACCESS_TOKEN: 'APP_USR-240865008342849-061819-dd014ec6d54c944f0c2af8fdb3063cf1-299886386',
  TOKEN_PREFIX: 'APP_USR-240865008342849-061819-',
} as const;

export const TEST_PAYMENT_DATA = {
  items: [
    {
      title: 'Teste - Ingresso VIP',
      unit_price: 150.00,
      quantity: 1,
    }
  ],
  payer: {
    email: 'teste@example.com',
    first_name: 'João',
    last_name: 'Silva',
    identification: {
      type: 'CPF',
      number: '12345678901',
    },
    phone: {
      number: '11999999999',
    },
  },
  paymentMethod: 'pix',
  totalAmount: 150.00,
  totalQuantity: 1,
} as const;

export const USEFUL_LINKS = [
  {
    title: '📊 Dashboard Supabase',
    url: `https://supabase.com/dashboard/project/${MERCADO_PAGO_CONSTANTS.PROJECT_ID}`
  },
  {
    title: '⚙️ Configurar Variáveis de Ambiente',
    url: `https://supabase.com/dashboard/project/${MERCADO_PAGO_CONSTANTS.PROJECT_ID}/settings/environment-variables`
  },
  {
    title: '🔧 Ver Edge Functions',
    url: `https://supabase.com/dashboard/project/${MERCADO_PAGO_CONSTANTS.PROJECT_ID}/functions`
  },
  {
    title: '📚 Documentação API Mercado Pago',
    url: 'https://www.mercadopago.com.br/developers/pt/reference/payments/_payments/post'
  }
] as const;

export const FEATURES_LIST = [
  'Pagamento via PIX com QR Code real',
  'Pagamento via Cartão de Crédito/Débito',
  'Pagamento via Boleto Bancário',
  'Webhook para confirmação automática',
  'Polling de status em tempo real',
  'Armazenamento seguro de pedidos',
  'Tratamento de erros e timeouts'
] as const;

export const TODO_LIST = [
  { emoji: '✅', text: 'Token já configurado e pronto!' },
  { emoji: '🧪', text: 'Testar pagamentos PIX, cartão e boleto' },
  { emoji: '🛒', text: 'Fazer compras reais no seu site' },
  { emoji: '📊', text: 'Acompanhar pedidos no painel' },
  { emoji: '🚀', text: 'Colocar em produção quando estiver satisfeito' }
] as const;