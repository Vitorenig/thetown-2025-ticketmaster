import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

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

export function CheckoutModalFixed({ isOpen, onClose, selectedTickets, couponCode, couponDiscount = 0 }: CheckoutModalProps) {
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

  // Force re-render when modal opens
  const [renderKey, setRenderKey] = useState(0);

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
    console.log('Changing field:', field, 'to value:', value);
    setPaymentData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
    setRenderKey(prev => prev + 1); // Force re-render
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Se for PIX, mostrar interface simplificada
    if (paymentData.paymentMethod === 'pix') {
      setStep('pix');
      setRenderKey(prev => prev + 1); // Force re-render
      return;
    }

    setIsLoading(true);
    setStep('processing');

    try {
      // Simular processamento por enquanto
      await new Promise(resolve => setTimeout(resolve, 2000));
      setStep('success');
    } catch (error) {
      console.error('Erro no pagamento:', error);
      setStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPixInterface = () => {
    return (
      <div className="text-center py-8" key={`pix-${renderKey}`}>
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Pagamento PIX</h3>
        <p className="text-2xl font-bold text-tm-blue mb-6">{formatCurrency(totalPrice)}</p>
        
        <div className="bg-gray-100 rounded-lg p-8 mb-6">
          <div className="w-48 h-48 bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mx-auto mb-4">
            <div className="text-center">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="9" cy="9" r="2"/>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
              </svg>
              <p className="text-sm text-gray-500">QR Code seria gerado aqui</p>
              <p className="text-xs text-gray-400">(Funcionalidade completa no backend)</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Escaneie o QR Code com seu app de banco</p>
        </div>

        <div className="space-y-4 mb-6 text-left">
          <h4 className="font-semibold text-gray-900">Como pagar:</h4>
          <ol className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">1</span>
              Abra o app do seu banco ou carteira digital
            </li>
            <li className="flex items-start">
              <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">2</span>
              Escaneie o QR Code acima
            </li>
            <li className="flex items-start">
              <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">3</span>
              Confirme o pagamento de {formatCurrency(totalPrice)}
            </li>
            <li className="flex items-start">
              <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">4</span>
              Aguarde a confirmação automática
            </li>
          </ol>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center mb-6">
          <div className="flex items-center justify-center mb-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse mr-2"></div>
            <span className="text-sm font-medium text-blue-800">Aguardando pagamento...</span>
          </div>
          <p className="text-xs text-blue-600">
            A confirmação é automática e ocorre em tempo real
          </p>
        </div>

        <div className="flex justify-center space-x-4">
          <Button variant="outline" onClick={() => setStep('payment')}>
            Voltar
          </Button>
          <Button onClick={() => setStep('success')} className="bg-tm-blue hover:bg-tm-blue-hover">
            Simular Sucesso
          </Button>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case 'form':
        return (
          <div key={`form-${renderKey}`}>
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
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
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
          <div key={`payment-${renderKey}`}>
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Forma de Pagamento</h3>
            
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <Label htmlFor="paymentMethod">Forma de Pagamento *</Label>
                <div className="relative">
                  <select
                    id="paymentMethod"
                    value={paymentData.paymentMethod}
                    onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                    className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-input-background px-3 py-2 pr-8 text-sm transition-colors focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer"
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
        return renderPixInterface();

      case 'processing':
        return (
          <div className="text-center py-12" key={`processing-${renderKey}`}>
            <div className="w-16 h-16 border-4 border-tm-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Processando Pagamento</h3>
            <p className="text-gray-600">Aguarde enquanto processamos seu pagamento...</p>
            <p className="text-sm text-gray-500 mt-2">Isso pode levar alguns segundos</p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-12" key={`success-${renderKey}`}>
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
          <div className="text-center py-12" key={`error-${renderKey}`}>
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