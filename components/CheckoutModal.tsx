import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { PixPayment } from './PixPayment';

interface SelectedTicket {
  quantity: number;
  price: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTickets: Record<string, SelectedTicket>;
  couponCode?: string;
  couponDiscount?: number;
}

interface PaymentData {
  email: string;
  firstName: string;
  lastName: string;
  cpf: string;
  phone: string;
  birthDate: string;
  paymentMethod: string;
  cardNumber?: string;
  cardName?: string;
  cardExpiry?: string;
  cardCvc?: string;
  installments?: string;
}

export function CheckoutModal({ isOpen, onClose, selectedTickets, couponCode, couponDiscount = 0 }: CheckoutModalProps) {
  const [step, setStep] = useState<'form' | 'payment' | 'pix' | 'processing' | 'success' | 'error'>('form');
  const [paymentData, setPaymentData] = useState<PaymentData>({
    email: '',
    firstName: '',
    lastName: '',
    cpf: '',
    phone: '',
    birthDate: '',
    paymentMethod: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const tickets = Object.entries(selectedTickets);
  const totalQuantity = tickets.reduce((sum, [key, ticket]) => sum + ticket.quantity, 0);
  const subtotalPrice = tickets.reduce((sum, [key, ticket]) => sum + (ticket.quantity * ticket.price), 0);
  const discountAmount = subtotalPrice * (couponDiscount / 100);
  const totalPrice = subtotalPrice - discountAmount;

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleInputChange = (field: keyof PaymentData, value: string) => {
    console.log('🔄 Changing field:', field, 'to value:', value);
    
    // Debug específico para paymentMethod
    if (field === 'paymentMethod') {
      console.log('💳 Payment Method Debug:', {
        oldValue: paymentData.paymentMethod,
        newValue: value,
        valueType: typeof value,
        valueLength: value?.length,
        isEmpty: !value || value.trim() === ''
      });
    }
    
    setPaymentData(prev => {
      const newData = { ...prev, [field]: value };
      console.log('📊 Updated payment data:', newData);
      return newData;
    });
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Debug para verificar valores
    console.log('🔍 DEBUG handlePayment:', {
      paymentMethod: paymentData.paymentMethod,
      paymentMethodType: typeof paymentData.paymentMethod,
      paymentMethodLength: paymentData.paymentMethod?.length,
      allPaymentData: paymentData
    });
    
    // Validação explícita da forma de pagamento
    if (!paymentData.paymentMethod || paymentData.paymentMethod.trim() === '') {
      console.error('❌ Forma de pagamento não selecionada');
      alert('Por favor, selecione uma forma de pagamento');
      return;
    }
    
    // Se for PIX, ir para tela específica do PIX
    if (paymentData.paymentMethod === 'pix') {
      console.log('✅ Redirecionando para PIX');
      setStep('pix');
      return;
    }

    setIsLoading(true);
    setStep('processing');

    try {
      // Preparar dados para o backend
      const paymentRequestData = {
        items: tickets.map(([key, ticket]) => {
          const [eventDate, ticketType] = key.split('::');
          return {
            title: `${ticketType} - ${eventDate}`,
            unit_price: ticket.price,
            quantity: ticket.quantity,
          };
        }),
        payer: {
          email: paymentData.email,
          first_name: paymentData.firstName,
          last_name: paymentData.lastName,
          identification: {
            type: 'CPF',
            number: paymentData.cpf.replace(/\D/g, ''), // Remove formatação
          },
          phone: {
            number: paymentData.phone.replace(/\D/g, ''), // Remove formatação
          },
        },
        paymentMethod: paymentData.paymentMethod,
        installments: paymentData.installments,
        cardData: paymentData.paymentMethod.includes('card') ? {
          number: paymentData.cardNumber,
          name: paymentData.cardName,
          expiry: paymentData.cardExpiry,
          cvc: paymentData.cardCvc,
        } : null,
        orderData: {
          totalAmount: totalPrice,
          subtotalAmount: subtotalPrice,
          discountAmount: discountAmount,
          couponCode: couponCode,
          couponDiscount: couponDiscount,
          totalQuantity: totalQuantity,
        }
      };

      console.log('Enviando dados para backend:', paymentRequestData);
      
      // Log específico dos valores de cupom para debug
      if (couponCode && discountAmount > 0) {
        console.log('📊 Valores com cupom de desconto:', {
          cupom: couponCode,
          desconto: `${couponDiscount}%`,
          subtotal: `R$ ${subtotalPrice.toFixed(2)}`,
          valorDesconto: `R$ ${discountAmount.toFixed(2)}`,
          total: `R$ ${totalPrice.toFixed(2)}`,
          metodo: paymentData.paymentMethod
        });
      }

      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      // Enviar para o backend Supabase
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6d5a6ff7/create-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(paymentRequestData),
      });

      const result = await response.json();
      console.log('Resposta do backend:', result);

      if (!response.ok || !result.success) {
        throw new Error(result.details || result.error || 'Erro ao processar pagamento');
      }

      // Se for boleto, verificar se tem URL de pagamento
      if (paymentData.paymentMethod === 'boleto') {
        // Novo método: boleto direto tem transaction_data.ticket_url
        if (result.paymentData.transaction_data?.ticket_url) {
          window.open(result.paymentData.transaction_data.ticket_url, '_blank');
          setStep('success');
          return;
        }
        // Método antigo: preferência com init_point (fallback)
        else if (result.paymentData.init_point) {
          window.open(result.paymentData.init_point, '_blank');
          setStep('success');
          return;
        }
        // Se não tiver URL, considerar como sucesso mesmo assim
        setStep('success');
        return;
      }

      // Para cartão, verificar se foi aprovado imediatamente
      if (paymentData.paymentMethod.includes('card')) {
        if (result.paymentData.status === 'approved') {
          setStep('success');
        } else if (result.paymentData.status === 'pending') {
          // Aguardar aprovação
          setStep('success'); // Por enquanto consideramos sucesso
        } else {
          throw new Error(result.paymentData.status_detail || 'Pagamento rejeitado');
        }
      } else {
        setStep('success');
      }

      // Salvar ID do pedido para consultas futuras
      localStorage.setItem('lastOrderId', result.orderId);

    } catch (error) {
      console.error('Erro no pagamento:', error);
      setStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePixSuccess = () => {
    setStep('success');
  };

  const handlePixError = () => {
    setStep('error');
  };

  const renderStep = () => {
    switch (step) {
      case 'form':
        return (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Dados Pessoais</h3>
            
            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Nome *</Label>
                  <Input
                    id="firstName"
                    value={paymentData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    required
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Sobrenome *</Label>
                  <Input
                    id="lastName"
                    value={paymentData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    required
                    placeholder="Seu sobrenome"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">E-mail *</Label>
                <Input
                  id="email"
                  type="email"
                  value={paymentData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                  placeholder="seu@email.com"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    value={paymentData.cpf}
                    onChange={(e) => handleInputChange('cpf', e.target.value)}
                    required
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Telefone *</Label>
                  <Input
                    id="phone"
                    value={paymentData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    required
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="birthDate">Data de Nascimento *</Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={paymentData.birthDate}
                  onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={() => setStep('form')}>
                  Voltar
                </Button>
                <Button type="submit" className="bg-tm-blue hover:bg-tm-blue-hover">
                  Continuar para Pagamento
                </Button>
              </div>
            </form>
          </div>
        );

      case 'payment':
        return (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Forma de Pagamento</h3>
            
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <Label htmlFor="paymentMethod">Forma de Pagamento *</Label>
                <div className="relative">
                  <select
                    id="paymentMethod"
                    value={paymentData.paymentMethod}
                    onChange={(e) => {
                      console.log('🎯 Select onChange triggered:', e.target.value);
                      handleInputChange('paymentMethod', e.target.value);
                    }}
                    className={`flex h-9 w-full items-center justify-between gap-2 rounded-md border px-3 py-2 pr-8 text-sm transition-colors focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer ${
                      !paymentData.paymentMethod 
                        ? 'border-input bg-input-background' 
                        : 'border-tm-blue bg-blue-50'
                    }`}
                    required
                  >
                    <option value="">Selecione a forma de pagamento</option>
                    <option value="credit_card">Cartão de Crédito</option>
                    <option value="debit_card">Cartão de Débito</option>
                    <option value="pix">PIX</option>
                    <option value="boleto">Boleto Bancário</option>
                  </select>
                  <svg className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                {/* Debug info e indicador visual */}
                <div className="mt-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">
                      Debug: "{paymentData.paymentMethod}" ({paymentData.paymentMethod ? 'selecionado' : 'vazio'})
                    </span>
                    {paymentData.paymentMethod && (
                      <div className="flex items-center text-tm-blue">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm">
                          {paymentData.paymentMethod === 'credit_card' ? 'Cartão de Crédito' :
                           paymentData.paymentMethod === 'debit_card' ? 'Cartão de Débito' :
                           paymentData.paymentMethod === 'pix' ? 'PIX' :
                           paymentData.paymentMethod === 'boleto' ? 'Boleto Bancário' :
                           paymentData.paymentMethod}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {paymentData.paymentMethod === 'pix' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                    <span className="font-medium text-blue-800">PIX</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Pagamento instantâneo disponível 24h por dia. 
                    Você receberá um QR Code para finalizar o pagamento.
                  </p>
                </div>
              )}

              {paymentData.paymentMethod === 'boleto' && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 text-orange-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium text-orange-800">Boleto Bancário</span>
                  </div>
                  <p className="text-sm text-orange-700">
                    Vencimento em 3 dias úteis. Pode ser pago em qualquer banco ou lotérica.
                  </p>
                </div>
              )}

              {(paymentData.paymentMethod === 'credit_card' || paymentData.paymentMethod === 'debit_card') && (
                <>
                  <div>
                    <Label htmlFor="cardNumber">Número do Cartão *</Label>
                    <Input
                      id="cardNumber"
                      value={paymentData.cardNumber || ''}
                      onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                      required
                      placeholder="0000 0000 0000 0000"
                      maxLength={19}
                    />
                  </div>

                  <div>
                    <Label htmlFor="cardName">Nome no Cartão *</Label>
                    <Input
                      id="cardName"
                      value={paymentData.cardName || ''}
                      onChange={(e) => handleInputChange('cardName', e.target.value)}
                      required
                      placeholder="Nome como está no cartão"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cardExpiry">Validade *</Label>
                      <Input
                        id="cardExpiry"
                        value={paymentData.cardExpiry || ''}
                        onChange={(e) => handleInputChange('cardExpiry', e.target.value)}
                        required
                        placeholder="MM/AA"
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cardCvc">CVC *</Label>
                      <Input
                        id="cardCvc"
                        value={paymentData.cardCvc || ''}
                        onChange={(e) => handleInputChange('cardCvc', e.target.value)}
                        required
                        placeholder="000"
                        maxLength={4}
                      />
                    </div>
                  </div>

                  {paymentData.paymentMethod === 'credit_card' && (
                    <div>
                      <Label htmlFor="installments">Parcelas</Label>
                      <div className="relative">
                        <select
                          id="installments"
                          value={paymentData.installments || '1'}
                          onChange={(e) => handleInputChange('installments', e.target.value)}
                          className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-input-background px-3 py-2 pr-8 text-sm transition-colors focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer"
                        >
                          <option value="1">1x de {formatCurrency(totalPrice)} sem juros</option>
                          <option value="2">2x de {formatCurrency(totalPrice / 2)} sem juros</option>
                          <option value="3">3x de {formatCurrency(totalPrice / 3)} sem juros</option>
                          <option value="6">6x de {formatCurrency(totalPrice / 6)} sem juros</option>
                          <option value="12">12x de {formatCurrency(totalPrice / 12)} sem juros</option>
                        </select>
                        <svg className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="bg-gray-50 p-4 rounded-lg mt-6">
                <h4 className="font-semibold text-gray-900 mb-2">Resumo do Pedido</h4>
                <div className="space-y-1 text-sm">
                  {tickets.map(([key, ticket]) => {
                    const [eventDate, ticketType] = key.split('::');
                    return (
                      <div key={key} className="flex justify-between">
                        <span>{ticket.quantity}x {ticketType} - {eventDate}</span>
                        <span>{formatCurrency(ticket.quantity * ticket.price)}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t pt-2 mt-2 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotalPrice)}</span>
                  </div>
                  {couponCode && discountAmount > 0 && (
                    <div className={`flex justify-between text-sm ${couponDiscount === 98 ? 'text-red-600 font-semibold bg-red-50 -mx-2 px-2 py-1 rounded' : 'text-green-600'}`}>
                      <span>
                        {couponDiscount === 98 ? '🔥 SUPER Desconto' : 'Desconto'} ({couponCode})
                      </span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold border-t pt-1">
                    <span>Total</span>
                    <span className="text-tm-blue">{formatCurrency(totalPrice)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={() => setStep('form')}>
                  Voltar
                </Button>
                <Button type="submit" className="bg-tm-blue hover:bg-tm-blue-hover" disabled={!paymentData.paymentMethod}>
                  Finalizar Pagamento
                </Button>
              </div>
            </form>
          </div>
        );

      case 'pix':
        return (
          <div>
            <PixPayment
              amount={totalPrice}
              onSuccess={handlePixSuccess}
              onError={handlePixError}
              orderData={{
                items: tickets.map(([key, ticket]) => {
                  const [eventDate, ticketType] = key.split('::');
                  return {
                    title: `${ticketType} - ${eventDate}`,
                    unit_price: ticket.price,
                    quantity: ticket.quantity,
                  };
                }),
                payer: {
                  email: paymentData.email,
                  first_name: paymentData.firstName,
                  last_name: paymentData.lastName,
                  identification: {
                    type: 'CPF',
                    number: paymentData.cpf.replace(/\D/g, ''),
                  },
                  phone: {
                    number: paymentData.phone.replace(/\D/g, ''),
                  },
                },
                totalAmount: totalPrice,
                subtotalAmount: subtotalPrice,
                discountAmount: discountAmount,
                couponCode: couponCode,
                couponDiscount: couponDiscount,
                totalQuantity: totalQuantity,
              }}
            />
          </div>
        );

      case 'processing':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-tm-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Processando Pagamento</h3>
            <p className="text-gray-600">Aguarde enquanto processamos seu pagamento...</p>
            <p className="text-sm text-gray-500 mt-2">Isso pode levar alguns segundos</p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Pagamento Aprovado!</h3>
            <p className="text-gray-600 mb-4">Seu pagamento foi processado com sucesso.</p>
            <p className="text-sm text-gray-500 mb-6">
              Você receberá um e-mail de confirmação em {paymentData.email} com todos os detalhes dos seus ingressos.
            </p>
            <div className="bg-green-50 p-4 rounded-lg mb-6">
              <h4 className="font-semibold text-green-800 mb-2">Ingressos Adquiridos:</h4>
              <div className="space-y-1 text-sm text-green-700">
                {tickets.map(([key, ticket]) => {
                  const [eventDate, ticketType] = key.split('::');
                  return (
                    <div key={key}>
                      {ticket.quantity}x {ticketType} - {eventDate}
                    </div>
                  );
                })}
              </div>
            </div>
            <Button onClick={onClose} className="bg-tm-blue hover:bg-tm-blue-hover">
              Fechar
            </Button>
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Erro no Pagamento</h3>
            <p className="text-gray-600 mb-4">Não foi possível processar seu pagamento.</p>
            <p className="text-sm text-gray-500 mb-6">
              Verifique os dados do cartão e tente novamente, ou escolha outra forma de pagamento.
            </p>
            <div className="flex justify-center space-x-4">
              <Button variant="outline" onClick={() => setStep('payment')}>
                Tentar Novamente
              </Button>
              <Button onClick={onClose} className="bg-tm-blue hover:bg-tm-blue-hover">
                Fechar
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4 modal-backdrop"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-900">Checkout</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={step === 'processing'}
          >
            <svg className="icon-x" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <div className="p-6">
          {renderStep()}
        </div>
      </div>
    </div>
  );
}