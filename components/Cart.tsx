import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';

interface SelectedTicket {
  quantity: number;
  price: number;
}

interface CartProps {
  selectedTickets: Record<string, SelectedTicket>;
  onOpenCheckout: () => void;
  couponCode?: string;
  couponDiscount?: number;
  onCouponApply?: (code: string, discount: number) => void;
  onCouponRemove?: () => void;
}

export function Cart({ selectedTickets, onOpenCheckout, couponCode, couponDiscount = 0, onCouponApply, onCouponRemove }: CartProps) {
  const [inputCouponCode, setInputCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const tickets = Object.entries(selectedTickets);
  const totalQuantity = tickets.reduce((sum, [key, ticket]) => sum + ticket.quantity, 0);
  const subtotalPrice = tickets.reduce((sum, [key, ticket]) => sum + (ticket.quantity * ticket.price), 0);
  const discountAmount = subtotalPrice * (couponDiscount / 100);
  const totalPrice = subtotalPrice - discountAmount;

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const validateCoupon = (code: string) => {
    const validCoupons = {
      '50%OFFTHETOWN': 50,
      '98%OFFTHETOWN': 98,
      // Você pode adicionar mais cupons aqui no futuro
    };
    
    return validCoupons[code.toUpperCase()] || null;
  };

  const handleApplyCoupon = async () => {
    if (!inputCouponCode.trim()) {
      setCouponError('Por favor, insira um código de cupom');
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError('');

    // Simular delay de validação
    await new Promise(resolve => setTimeout(resolve, 500));

    const discount = validateCoupon(inputCouponCode.trim());
    
    if (discount) {
      onCouponApply?.(inputCouponCode.trim().toUpperCase(), discount);
      setInputCouponCode('');
      setCouponError('');
      
      // Mostrar notificação de sucesso especial para cupom de 98%
      if (discount === 98) {
        toast.success('🔥 SUPER DESCONTO APLICADO!', {
          description: `Incrível! ${discount}% de desconto aplicado ao seu pedido`,
          duration: 6000,
        });
      } else {
        toast.success('Cupom aplicado com sucesso!', {
          description: `${discount}% de desconto aplicado ao seu pedido`,
          duration: 4000,
        });
      }
    } else {
      setCouponError('Código de cupom inválido');
      toast.error('Cupom inválido', {
        description: 'Verifique o código e tente novamente',
        duration: 3000,
      });
    }

    setIsApplyingCoupon(false);
  };

  const handleRemoveCoupon = () => {
    onCouponRemove?.();
    setInputCouponCode('');
    setCouponError('');
    
    // Mostrar notificação de remoção
    toast.info('Cupom removido', {
      description: 'O desconto foi removido do seu pedido',
      duration: 3000,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleApplyCoupon();
    }
  };

  if (totalQuantity === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:sticky lg:top-24">
        <h4 className="text-lg text-gray-800 mb-6">Resumo da seleção</h4>
        
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">🎫</span>
          </div>
          <p className="text-gray-500 text-sm">Nenhum ingresso selecionado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:sticky lg:top-24">
      <h4 className="text-lg text-gray-800 mb-6">Resumo da seleção</h4>
      
      <div className="space-y-3 mb-4">
        {tickets.map(([key, ticket]) => {
          const [eventDate, ticketType] = key.split('::');
          return (
            <div key={key} className="flex justify-between items-start text-sm border-b border-gray-100 pb-2">
              <div className="flex-1">
                <div className="font-medium text-gray-900">{ticketType}</div>
                <div className="font-bold text-gray-500 text-xs">{eventDate}</div>
                <div className="text-xs text-gray-600">{ticket.quantity}x R$ {formatCurrency(ticket.price)}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">R$ {formatCurrency(ticket.quantity * ticket.price)}</div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Seção de Cupom */}
      <div className="border-t border-gray-200 pt-4 mb-4">
        <h5 className="text-sm font-medium text-gray-700 mb-3">Cupom de Desconto</h5>
        
        {!couponCode ? (
          <div className="space-y-3">
            <div className="flex space-x-2">
              <Input
                type="text"
                placeholder="Código do cupom"
                value={inputCouponCode}
                onChange={(e) => setInputCouponCode(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 text-sm"
                disabled={isApplyingCoupon}
              />
              <Button
                onClick={handleApplyCoupon}
                disabled={isApplyingCoupon || !inputCouponCode.trim()}
                size="sm"
                className="bg-tm-blue hover:bg-tm-blue-hover"
              >
                {isApplyingCoupon ? 'Aplicando...' : 'Aplicar'}
              </Button>
            </div>
            
            {couponError && (
              <p className="text-red-500 text-xs">{couponError}</p>
            )}
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="text-xs text-green-800">
                <p className="font-semibold mb-1">💡 Cupons disponíveis:</p>
                <div className="space-y-1">
                  <p><code className="bg-green-100 px-2 py-1 rounded">50%OFFTHETOWN</code> - 50% de desconto</p>
                  <p><code className="bg-red-100 px-2 py-1 rounded text-red-800">98%OFFTHETOWN</code> - 98% de desconto 🔥</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={`${couponDiscount === 98 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'} border rounded-lg p-3`}>
            <div className="flex justify-between items-center">
              <div>
                <p className={`text-sm font-medium ${couponDiscount === 98 ? 'text-red-800' : 'text-green-800'}`}>
                  {couponDiscount === 98 ? '🔥 SUPER CUPOM aplicado: ' : '✅ Cupom aplicado: '}
                  <code className={`${couponDiscount === 98 ? 'bg-red-100' : 'bg-green-100'} px-1 rounded`}>{couponCode}</code>
                </p>
                <p className={`text-xs ${couponDiscount === 98 ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                  {couponDiscount}% de desconto{couponDiscount === 98 ? ' - INCRÍVEL!' : ''}
                </p>
              </div>
              <Button
                onClick={handleRemoveCoupon}
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700 p-1"
              >
                ❌
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Resumo de Preços */}
      <div className="border-t border-gray-200 pt-4">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal ({totalQuantity} ingressos)</span>
            <span className="text-gray-900">R$ {formatCurrency(subtotalPrice)}</span>
          </div>
          
          {couponCode && discountAmount > 0 && (
            <div className={`flex justify-between text-sm ${couponDiscount === 98 ? 'bg-red-100 -mx-2 px-2 py-1 rounded' : ''}`}>
              <span className={`${couponDiscount === 98 ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                {couponDiscount === 98 ? '🔥 SUPER Desconto' : 'Desconto'} ({couponCode})
              </span>
              <span className={`${couponDiscount === 98 ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                -R$ {formatCurrency(discountAmount)}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between py-3 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-tm-blue rounded-full flex items-center justify-center">
              <span className="text-white text-sm">{totalQuantity}</span>
            </div>
            <span className="text-gray-700 font-medium">Total</span>
          </div>
          <div className="text-right">
            {couponCode && discountAmount > 0 && (
              <div className="text-sm text-gray-500 line-through">
                R$ {formatCurrency(subtotalPrice)}
              </div>
            )}
            <span className="text-xl font-bold text-tm-blue">R$ {formatCurrency(totalPrice)}</span>
          </div>
        </div>
        
        <Button 
          onClick={onOpenCheckout}
          className="w-full bg-tm-blue text-white py-3 rounded-lg mt-4 hover:bg-tm-blue-hover transition-colors font-medium"
        >
          Continuar para Pagamento
        </Button>
      </div>
    </div>
  );
}