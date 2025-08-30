import { SimpleCopyButton } from './ui/simple-copy-button';

interface PaymentSuccessProps {
  ticketData: {
    eventDate: string;
    ticketType: string;
    quantity: number;
    price: number;
  }[];
  customerData: {
    name: string;
    email: string;
    cpf: string;
  };
  paymentMethod: string;
  totalAmount: number;
}

export function PaymentSuccess({ ticketData, customerData, paymentMethod, totalAmount }: PaymentSuccessProps) {
  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'credit_card':
        return 'Cartão de Crédito';
      case 'debit_card':
        return 'Cartão de Débito';
      case 'pix':
        return 'PIX';
      case 'boleto':
        return 'Boleto Bancário';
      default:
        return method;
    }
  };

  const transactionId = Math.random().toString(36).substr(2, 9).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
      {/* Header com logo Mercado Pago */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Pagamento Aprovado!</h2>
        <p className="text-gray-600">Processado pelo Mercado Pago</p>
      </div>

      {/* Detalhes da Transação */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Detalhes da Transação</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">ID da Transação:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono">{transactionId}</span>
              <SimpleCopyButton 
                text={transactionId}
                iconOnly
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700"
              />
            </div>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Forma de Pagamento:</span>
            <span>{getPaymentMethodText(paymentMethod)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Status:</span>
            <span className="text-green-600 font-semibold">Aprovado</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Data/Hora:</span>
            <span>{new Date().toLocaleString('pt-BR')}</span>
          </div>
        </div>
      </div>

      {/* Dados do Cliente */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Dados do Comprador</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Nome:</span>
            <span>{customerData.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">E-mail:</span>
            <span>{customerData.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">CPF:</span>
            <span>{customerData.cpf}</span>
          </div>
        </div>
      </div>

      {/* Ingressos Adquiridos */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Ingressos Adquiridos</h3>
        <div className="space-y-3">
          {ticketData.map((ticket, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-white rounded border">
              <div>
                <div className="font-medium text-gray-900">{ticket.ticketType}</div>
                <div className="text-sm text-gray-600">{ticket.eventDate}</div>
                <div className="text-sm text-gray-600">Quantidade: {ticket.quantity}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">
                  {formatCurrency(ticket.quantity * ticket.price)}
                </div>
                <div className="text-sm text-gray-600">
                  {formatCurrency(ticket.price)} cada
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="border-t pt-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">Total Pago:</span>
          <span className="text-2xl font-bold text-tm-blue">{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {/* Instruções */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-blue-900 mb-2">Próximos Passos:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Você receberá um e-mail de confirmação em breve</li>
          <li>• Os ingressos serão enviados por e-mail até 24h antes do evento</li>
          <li>• Guarde este comprovante para consultas futuras</li>
          <li>• Em caso de dúvidas, entre em contato com o suporte</li>
        </ul>
      </div>

      {/* Botões de Ação */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button className="flex-1 bg-tm-blue text-white py-3 px-6 rounded-lg hover:bg-tm-blue-hover transition-colors font-medium">
          Baixar Comprovante
        </button>
        <button className="flex-1 border border-gray-300 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors font-medium">
          Suporte ao Cliente
        </button>
      </div>

      {/* Powered by Mercado Pago */}
      <div className="text-center mt-8 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          Pagamento processado com segurança pelo 
          <span className="text-blue-600 font-semibold"> Mercado Pago</span>
        </p>
      </div>
    </div>
  );
}