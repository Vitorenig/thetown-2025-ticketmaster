import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { SimpleCopyButton } from './ui/simple-copy-button';

interface PixPaymentProps {
  amount: number;
  onSuccess: () => void;
  onError: () => void;
  orderData?: any;
}

export function PixPayment({ amount, onSuccess, onError, orderData }: PixPaymentProps) {
  const [qrCode, setQrCode] = useState<string>('');
  const [pixKey, setPixKey] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutos em segundos
  const [isExpired, setIsExpired] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [status, setStatus] = useState<'loading' | 'waiting' | 'checking' | 'success' | 'expired'>('loading');

  useEffect(() => {
    createPixPayment();
  }, []);

  const createPixPayment = async () => {
    try {
      setIsLoading(true);
      setStatus('loading');
      
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      // Criar pagamento PIX via backend Supabase
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6d5a6ff7/create-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          ...orderData,
          paymentMethod: 'pix'
        }),
      });

      const result = await response.json();
      console.log('Resposta PIX do backend:', result);
      
      if (result.paymentData?.point_of_interaction) {
        console.log('✅ PIX criado com sucesso:', result.paymentData.point_of_interaction);
      } else {
        console.log('⚠️ Estrutura de resposta inesperada:', JSON.stringify(result.paymentData, null, 2));
      }

      if (!response.ok || !result.success) {
        throw new Error(result.details || result.error || 'Erro ao criar pagamento PIX');
      }

      const paymentData = result.paymentData;
      setOrderId(result.orderId);

      // Extrair dados do PIX da resposta MercadoPago
      if (paymentData.point_of_interaction?.transaction_data) {
        const transactionData = paymentData.point_of_interaction.transaction_data;
        setPixKey(transactionData.qr_code);
        
        // Processar QR Code base64 do Mercado Pago
        const processedQRCode = processQRCodeBase64(transactionData.qr_code_base64);
        if (processedQRCode) {
          setQrCode(processedQRCode);
          console.log('✅ QR Code processado com sucesso');
        } else {
          console.warn('⚠️ QR Code base64 não disponível, gerando fallback');
          generateFallbackQR();
        }
      } else {
        console.error('❌ Transaction data não encontrado na resposta');
        generateFallbackQR();
        setError('Dados do PIX não recebidos corretamente');
      }

      setStatus('waiting');
      
      // Iniciar polling para verificar status do pagamento
      startPaymentPolling(result.orderId);

    } catch (error) {
      console.error('❌ Erro crítico ao criar PIX:', error);
      setError(`Erro ao gerar PIX: ${error.message}`);
      setStatus('waiting');
      generateFallbackQR(); // Gerar fallback apenas em caso de erro crítico
    } finally {
      setIsLoading(false);
    }
  };

  // Função para validar se uma string é base64 válida
  const isValidBase64 = (str: string) => {
    try {
      return btoa(atob(str)) === str;
    } catch (err) {
      return false;
    }
  };

  // Função para processar QR Code base64 do Mercado Pago
  const processQRCodeBase64 = (base64String: string) => {
    if (!base64String) {
      console.warn('QR Code base64 vazio');
      return null;
    }

    // Verificar se já tem prefixo data URL
    if (base64String.startsWith('data:image')) {
      console.log('QR Code já tem prefixo data URL');
      return base64String;
    }

    // Verificar se é base64 válido
    if (!isValidBase64(base64String)) {
      console.warn('QR Code base64 inválido:', base64String.substring(0, 50) + '...');
      return null;
    }

    // Adicionar prefixo data URL
    const dataURL = `data:image/png;base64,${base64String}`;
    console.log('QR Code processado com sucesso, tamanho:', base64String.length);
    return dataURL;
  };

  const generateFallbackQR = () => {
    console.log('Gerando QR Code de fallback');
    // Simulação de dados PIX para desenvolvimento
    const pixData = `00020126580014BR.GOV.BCB.PIX0136${Math.random().toString(36).substr(2, 32)}520400005303986540${amount.toFixed(2)}5802BR5925The Town 2025 Ingressos6009SAO PAULO62070503***6304`;
    setPixKey(pixData);
    
    // QR Code placeholder simplificado (sem SVG complexo que causa o bug)
    // Usar uma imagem placeholder do Unsplash temporariamente
    setQrCode('https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=200&h=200&fit=crop&crop=center');
  };

  const startPaymentPolling = (orderIdParam: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const { projectId, publicAnonKey } = await import('../utils/supabase/info');
        
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6d5a6ff7/payment-status/${orderIdParam}`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        });

        const statusData = await response.json();
        console.log('Status do pagamento PIX:', statusData);

        if (statusData.status === 'approved') {
          clearInterval(pollInterval);
          setStatus('success');
          setTimeout(onSuccess, 1500);
        } else if (statusData.status === 'rejected' || statusData.status === 'cancelled') {
          clearInterval(pollInterval);
          onError();
        }
      } catch (error) {
        console.error('Erro ao consultar status PIX:', error);
      }
    }, 3000); // Verificar a cada 3 segundos

    // Timer para expiração
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsExpired(true);
          setStatus('expired');
          clearInterval(timer);
          clearInterval(pollInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Remover simulação - agora usa apenas polling real do MercadoPago

    // Cleanup no desmount
    return () => {
      clearInterval(timer);
      clearInterval(pollInterval);
    };
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };



  if (status === 'loading' || isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Gerando PIX</h3>
        <p className="text-gray-600">Aguarde enquanto geramos seu QR Code...</p>
      </div>
    );
  }

  if (status === 'checking') {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Verificando Pagamento</h3>
        <p className="text-gray-600">Aguarde enquanto confirmamos o recebimento...</p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">PIX Recebido!</h3>
        <p className="text-gray-600">Processando confirmação...</p>
      </div>
    );
  }

  if (error && !pixKey) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Erro ao gerar PIX</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={onError} variant="outline">
          Tentar Novamente
        </Button>
      </div>
    );
  }

  if (status === 'expired' || isExpired) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">PIX Expirado</h3>
        <p className="text-gray-600 mb-4">O tempo limite para pagamento foi ultrapassado.</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-tm-blue text-white px-6 py-2 rounded-lg hover:bg-tm-blue-hover transition-colors"
        >
          Gerar Novo PIX
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Pagamento PIX</h3>
        <p className="text-2xl font-bold text-tm-blue">{formatCurrency(amount)}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-700">
            <strong>Atenção:</strong> {error}
          </p>
          <p className="text-xs text-red-600 mt-1">
            Entre em contato com o suporte se o problema persistir
          </p>
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-center">
        <p className="text-yellow-800 text-sm mb-1">Tempo restante para pagamento:</p>
        <p className="text-2xl font-bold text-yellow-600">{formatTime(timeLeft)}</p>
        {orderId && (
          <p className="text-xs text-yellow-600 mt-1">
            Pedido: {orderId}
          </p>
        )}
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-lg p-8 mb-6 text-center">
        {qrCode ? (
          <div className="relative">
            <img 
              src={qrCode} 
              alt="QR Code PIX" 
              className="w-48 h-48 mx-auto mb-4 border border-gray-200 rounded"
              onError={(e) => {
                console.error('Erro ao carregar imagem do QR Code:', qrCode);
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4 border border-gray-300">
              <div className="text-center">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xs text-gray-500">QR Code não disponível</p>
                <p className="text-xs text-gray-400">Use o código PIX abaixo</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4 border border-gray-300">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs text-gray-500">Gerando QR Code...</p>
            </div>
          </div>
        )}
        <p className="text-sm text-gray-600">Escaneie o QR Code com seu app de banco</p>
      </div>

      <div className="space-y-4 mb-6">
        <h4 className="font-semibold text-gray-900">Como pagar:</h4>
        <ol className="text-sm text-gray-600 space-y-2">
          <li className="flex items-start">
            <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">1</span>
            Abra o app do seu banco ou carteira digital
          </li>
          <li className="flex items-start">
            <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">2</span>
            Escaneie o QR Code acima ou copie o código PIX
          </li>
          <li className="flex items-start">
            <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">3</span>
            Confirme o pagamento de {formatCurrency(amount)}
          </li>
          <li className="flex items-start">
            <span className="bg-tm-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">4</span>
            Aguarde a confirmação automática
          </li>
        </ol>
      </div>

      {pixKey && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Código PIX:</span>
            <SimpleCopyButton 
              text={pixKey}
              variant="ghost"
              size="sm"
              className="text-tm-blue hover:text-tm-blue-hover"
              onCopy={() => console.log('Código PIX copiado com sucesso!')}
            >
              Copiar
            </SimpleCopyButton>
          </div>
          <div className="bg-white border rounded p-2 text-xs font-mono text-gray-600 break-all">
            {pixKey}
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
        <div className="flex items-center justify-center mb-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse mr-2"></div>
          <span className="text-sm font-medium text-blue-800">Aguardando pagamento...</span>
        </div>
        <p className="text-xs text-blue-600">
          A confirmação é automática e ocorre em tempo real
        </p>
      </div>
    </div>
  );
}