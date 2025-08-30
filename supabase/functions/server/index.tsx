import { Hono } from 'npm:hono';
import { logger } from 'npm:hono/logger';
import { cors } from 'npm:hono/cors';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['*'],
  exposeHeaders: ['*'],
  maxAge: 600,
  credentials: false,
}));

app.use('*', logger(console.log));

// Criar cliente Supabase
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Configuração do token do Mercado Pago
// Primeiro tenta pegar da variável de ambiente, senão usa o token fixo
function getMercadoPagoToken() {
  const envToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN');
  if (envToken) {
    console.log('Usando token do Mercado Pago da variável de ambiente');
    return envToken;
  }
  
  // Token fixo fornecido pelo usuário (TESTE)
  const fixedToken = 'APP_USR-240865008342849-061819-dd014ec6d54c944f0c2af8fdb3063cf1-299886386';
  console.log('Usando token fixo do Mercado Pago (configurado diretamente no código)');
  return fixedToken;
}

// Endpoint para criar preferência de pagamento no Mercado Pago
app.post('/make-server-6d5a6ff7/create-payment', async (c) => {
  try {
    const body = await c.req.json();
    console.log('Dados recebidos para pagamento:', body);

    const {
      items,
      payer,
      paymentMethod,
      cardData,
      installments,
      orderData
    } = body;

    // Extrair informações do cupom de desconto se presente
    const couponInfo = orderData?.couponCode ? {
      code: orderData.couponCode,
      discount: orderData.couponDiscount || 0,
      discountAmount: orderData.discountAmount || 0,
      subtotalAmount: orderData.subtotalAmount || 0
    } : null;

    const accessToken = getMercadoPagoToken();
    if (!accessToken) {
      console.error('Token do Mercado Pago não configurado');
      return c.json({ error: 'Configuração de pagamento inválida' }, 500);
    }
    
    console.log('Token do Mercado Pago configurado:', accessToken ? 'Sim' : 'Não');

    let paymentResponse;

    if (paymentMethod === 'pix') {
      // Criar pagamento PIX - usar o valor final com desconto se aplicável
      const originalAmount = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
      const finalAmount = orderData?.totalAmount || originalAmount;
      
      const pixData = {
        transaction_amount: finalAmount,
        description: `Ingressos The Town 2025 - ${items.map(item => item.title).join(', ')}${couponInfo ? ` (Cupom: ${couponInfo.code})` : ''}`,
        payment_method_id: 'pix',
        payer: {
          email: payer.email,
          first_name: payer.first_name,
          last_name: payer.last_name,
          identification: payer.identification
        }
      };
      
      if (couponInfo) {
        console.log(`🔥 PIX com cupom ${couponInfo.code}:`, {
          valorOriginal: `R$ ${originalAmount.toFixed(2)}`,
          desconto: `${couponInfo.discount}% (R$ ${couponInfo.discountAmount.toFixed(2)})`,
          valorFinalPIX: `R$ ${finalAmount.toFixed(2)}`
        });
      }

      console.log('🔥 Criando pagamento PIX:');
      console.log('📄 Dados do PIX:', JSON.stringify(pixData, null, 2));

      const response = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': `${Date.now()}-${Math.random()}`
        },
        body: JSON.stringify(pixData)
      });

      paymentResponse = await response.json();
      console.log('📥 Resposta completa do Mercado Pago (PIX):', JSON.stringify(paymentResponse, null, 2));
      
      // Log específico do valor na resposta
      if (paymentResponse.transaction_amount) {
        console.log('🎯 Valor na resposta PIX:', `R$ ${paymentResponse.transaction_amount}`);
      }
      
      // Log específico dos dados de QR Code
      if (paymentResponse.point_of_interaction?.transaction_data) {
        console.log('QR Code data encontrado:', {
          qr_code: paymentResponse.point_of_interaction.transaction_data.qr_code ? 'Presente' : 'Ausente',
          qr_code_base64: paymentResponse.point_of_interaction.transaction_data.qr_code_base64 ? 'Presente' : 'Ausente',
          ticket_url: paymentResponse.point_of_interaction.transaction_data.ticket_url || 'N/A'
        });
      } else {
        console.log('point_of_interaction ou transaction_data não encontrados na resposta');
      }

    } else if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
      // Criar pagamento com cartão - usar o valor final com desconto se aplicável
      const originalAmount = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
      const finalAmount = orderData?.totalAmount || originalAmount;
      
      const cardPaymentData = {
        transaction_amount: finalAmount,
        description: `Ingressos The Town 2025 - ${items.map(item => item.title).join(', ')}${couponInfo ? ` (Cupom: ${couponInfo.code})` : ''}`,
        installments: parseInt(installments || '1'),
        payment_method_id: 'visa', // Você pode implementar detecção automática da bandeira
        token: cardData.token, // Token do cartão (deve ser criado no frontend)
        payer: {
          email: payer.email,
          first_name: payer.first_name,
          last_name: payer.last_name,
          identification: payer.identification
        }
      };
      
      if (couponInfo) {
        console.log(`💳 Cartão com cupom ${couponInfo.code}:`, {
          valorOriginal: `R$ ${originalAmount.toFixed(2)}`,
          desconto: `${couponInfo.discount}% (R$ ${couponInfo.discountAmount.toFixed(2)})`,
          valorFinalCartao: `R$ ${finalAmount.toFixed(2)}`,
          parcelas: installments || '1'
        });
      }

      console.log('Criando pagamento com cartão:', cardPaymentData);

      const response = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': `${Date.now()}-${Math.random()}`
        },
        body: JSON.stringify(cardPaymentData)
      });

      paymentResponse = await response.json();
      console.log('Resposta do Mercado Pago (Cartão):', paymentResponse);

    } else if (paymentMethod === 'boleto') {
      // NOVA ABORDAGEM: Usar API de pagamentos diretos para boleto também
      const originalAmount = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
      const finalAmount = orderData?.totalAmount || originalAmount;
      
      const boletoData = {
        transaction_amount: finalAmount,
        description: `Ingressos The Town 2025 - ${items.map(item => item.title).join(', ')}${couponInfo ? ` (Cupom: ${couponInfo.code})` : ''}`,
        payment_method_id: 'bolbradesco', // ou outro banco disponível
        payer: {
          email: payer.email,
          first_name: payer.first_name,
          last_name: payer.last_name,
          identification: payer.identification
        }
      };
      
      if (couponInfo) {
        console.log(`🧾 Boleto direto com cupom ${couponInfo.code}:`, {
          valorOriginal: `R$ ${originalAmount.toFixed(2)}`,
          desconto: `${couponInfo.discount}% (R$ ${couponInfo.discountAmount.toFixed(2)})`,
          valorFinalBoleto: `R$ ${finalAmount.toFixed(2)}`
        });
      }

      console.log('🧾 Criando pagamento boleto direto:');
      console.log('📄 Dados do boleto:', JSON.stringify(boletoData, null, 2));

      const response = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': `${Date.now()}-${Math.random()}`
        },
        body: JSON.stringify(boletoData)
      });

      paymentResponse = await response.json();
      console.log('📥 Resposta do Mercado Pago (Boleto Direto):', JSON.stringify(paymentResponse, null, 2));
      
      // Log específico do valor na resposta
      if (paymentResponse.transaction_amount) {
        console.log('🎯 Valor na resposta Boleto:', `R$ ${paymentResponse.transaction_amount}`);
      }
    }

    if (!paymentResponse || paymentResponse.error) {
      console.error('Erro na resposta do Mercado Pago:', paymentResponse);
      return c.json({ 
        error: 'Erro ao processar pagamento',
        details: paymentResponse?.message || 'Erro desconhecido'
      }, 400);
    }

    // Salvar dados do pedido no banco
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const orderInfo = {
      id: orderId,
      items,
      payer,
      paymentMethod,
      totalAmount: items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0),
      subtotalAmount: couponInfo?.subtotalAmount || items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0),
      discountAmount: couponInfo?.discountAmount || 0,
      couponCode: couponInfo?.code || null,
      couponDiscount: couponInfo?.discount || 0,
      finalAmount: orderData?.totalAmount || items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0),
      mercadoPagoId: paymentResponse.id,
      status: 'pending',
      createdAt: new Date().toISOString(),
      paymentData: paymentResponse
    };

    // Log do pedido com cupom se aplicável
    if (couponInfo) {
      console.log(`Pedido ${orderId} criado com cupom de desconto:`, {
        cupom: couponInfo.code,
        desconto: `${couponInfo.discount}%`,
        valorDesconto: `R$ ${couponInfo.discountAmount.toFixed(2)}`,
        subtotal: `R$ ${couponInfo.subtotalAmount.toFixed(2)}`,
        total: `R$ ${orderData.totalAmount.toFixed(2)}`
      });
    }

    await kv.set(`order:${orderId}`, orderInfo);
    console.log('Pedido salvo:', orderId);

    return c.json({
      success: true,
      orderId,
      paymentData: paymentResponse
    });

  } catch (error) {
    console.error('Erro ao criar pagamento:', error);
    return c.json({ 
      error: 'Erro interno do servidor',
      details: error.message
    }, 500);
  }
});

// Endpoint para consultar status do pagamento
app.get('/make-server-6d5a6ff7/payment-status/:orderId', async (c) => {
  try {
    const orderId = c.req.param('orderId');
    const order = await kv.get(`order:${orderId}`);

    if (!order) {
      return c.json({ error: 'Pedido não encontrado' }, 404);
    }

    const accessToken = getMercadoPagoToken();
    const mercadoPagoId = order.mercadoPagoId;

    // Consultar status atual no Mercado Pago
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${mercadoPagoId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    const paymentData = await response.json();
    
    // Atualizar status local se mudou
    if (paymentData.status !== order.status) {
      order.status = paymentData.status;
      order.updatedAt = new Date().toISOString();
      await kv.set(`order:${orderId}`, order);
    }

    return c.json({
      orderId,
      status: paymentData.status,
      paymentData
    });

  } catch (error) {
    console.error('Erro ao consultar status:', error);
    return c.json({ 
      error: 'Erro ao consultar status',
      details: error.message
    }, 500);
  }
});

// Webhook do Mercado Pago para notificações de pagamento
app.post('/make-server-6d5a6ff7/webhook', async (c) => {
  try {
    const notification = await c.req.json();
    console.log('Webhook recebido:', notification);

    if (notification.type === 'payment') {
      const paymentId = notification.data.id;
      const accessToken = getMercadoPagoToken();

      // Buscar detalhes do pagamento
      const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      const paymentData = await response.json();
      console.log('Dados do pagamento via webhook:', paymentData);

      // Encontrar o pedido correspondente
      const orders = await kv.getByPrefix('order:');
      const order = orders.find(o => o.mercadoPagoId === paymentId);

      if (order) {
        order.status = paymentData.status;
        order.updatedAt = new Date().toISOString();
        order.webhookData = paymentData;
        
        await kv.set(`order:${order.id}`, order);
        console.log('Status do pedido atualizado via webhook:', order.id, paymentData.status);
      }
    }

    return c.json({ received: true });

  } catch (error) {
    console.error('Erro no webhook:', error);
    return c.json({ error: 'Erro no webhook' }, 500);
  }
});

// Endpoints para retorno do checkout
app.get('/make-server-6d5a6ff7/payment-success', async (c) => {
  // Redirecionar para a página de sucesso do frontend
  return c.redirect(`${c.req.header('Referer') || 'https://app.com'}?payment=success`);
});

app.get('/make-server-6d5a6ff7/payment-failure', async (c) => {
  return c.redirect(`${c.req.header('Referer') || 'https://app.com'}?payment=failure`);
});

app.get('/make-server-6d5a6ff7/payment-pending', async (c) => {
  return c.redirect(`${c.req.header('Referer') || 'https://app.com'}?payment=pending`);
});

// Endpoint para validar cupom de desconto
app.post('/make-server-6d5a6ff7/validate-coupon', async (c) => {
  try {
    const { code, totalAmount } = await c.req.json();
    
    if (!code || !totalAmount) {
      return c.json({ error: 'Código e valor total são obrigatórios' }, 400);
    }

    // Lista de cupons válidos (pode ser expandida ou movida para banco de dados)
    const validCoupons = {
      '50%OFFTHETOWN': {
        discount: 50,
        description: 'Desconto especial de 50% para The Town 2025',
        minAmount: 0, // Valor mínimo para usar o cupom
        maxDiscount: null, // Desconto máximo em reais (null = ilimitado)
        active: true,
        expiresAt: '2025-09-30T23:59:59.000Z' // Data de expiração
      },
      '98%OFFTHETOWN': {
        discount: 98,
        description: 'SUPER DESCONTO de 98% para The Town 2025 🔥',
        minAmount: 50, // Valor mínimo de R$ 50 para usar este cupom
        maxDiscount: null, // Desconto máximo em reais (null = ilimitado)
        active: true,
        expiresAt: '2025-09-30T23:59:59.000Z' // Data de expiração
      },
      // Adicione outros cupons aqui
    };

    const coupon = validCoupons[code.toUpperCase()];
    
    if (!coupon) {
      return c.json({ 
        valid: false, 
        error: 'Código de cupom inválido' 
      });
    }

    if (!coupon.active) {
      return c.json({ 
        valid: false, 
        error: 'Cupom não está ativo' 
      });
    }

    // Verificar se o cupom expirou
    if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
      return c.json({ 
        valid: false, 
        error: 'Cupom expirado' 
      });
    }

    // Verificar valor mínimo
    if (totalAmount < coupon.minAmount) {
      return c.json({ 
        valid: false, 
        error: `Valor mínimo para este cupom é R$ ${coupon.minAmount.toFixed(2)}` 
      });
    }

    // Calcular desconto
    let discountAmount = (totalAmount * coupon.discount) / 100;
    
    // Aplicar desconto máximo se definido
    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }

    const finalAmount = totalAmount - discountAmount;

    // Log do cupom aplicado
    console.log('Cupom validado:', {
      code: code.toUpperCase(),
      discount: `${coupon.discount}%`,
      originalAmount: totalAmount,
      discountAmount,
      finalAmount
    });

    return c.json({
      valid: true,
      coupon: {
        code: code.toUpperCase(),
        discount: coupon.discount,
        description: coupon.description,
        discountAmount,
        finalAmount
      }
    });

  } catch (error) {
    console.error('Erro ao validar cupom:', error);
    return c.json({ 
      error: 'Erro interno ao validar cupom',
      details: error.message
    }, 500);
  }
});

// Health check
app.get('/make-server-6d5a6ff7/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Teste de configuração do Mercado Pago
app.get('/make-server-6d5a6ff7/test-mercadopago', async (c) => {
  try {
    const accessToken = getMercadoPagoToken();
    
    if (!accessToken) {
      return c.json({ 
        error: 'Token não configurado',
        hasToken: false 
      }, 400);
    }

    // Teste simples: buscar informações da conta
    const response = await fetch('https://api.mercadopago.com/users/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return c.json({
        error: 'Token inválido ou erro na API',
        status: response.status,
        details: errorData,
        hasToken: true,
        tokenPreview: `${accessToken.substring(0, 10)}...${accessToken.substring(accessToken.length - 10)}`
      }, 400);
    }

    const userData = await response.json();
    
    return c.json({
      success: true,
      message: 'Token do Mercado Pago configurado corretamente!',
      hasToken: true,
      tokenPreview: `${accessToken.substring(0, 10)}...${accessToken.substring(accessToken.length - 10)}`,
      userInfo: {
        id: userData.id,
        email: userData.email,
        country: userData.site_id,
        status: userData.status
      }
    });

  } catch (error) {
    console.error('Erro no teste do Mercado Pago:', error);
    return c.json({
      error: 'Erro ao testar configuração',
      details: error.message,
      hasToken: !!getMercadoPagoToken()
    }, 500);
  }
});

export default app;

Deno.serve(app.fetch);