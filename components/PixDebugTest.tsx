import { useState } from 'react';
import { Button } from './ui/button';

export function PixDebugTest() {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const testPixCreation = async () => {
    setIsLoading(true);
    setError('');
    setResponse(null);

    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const testData = {
        items: [{
          title: 'Teste PIX QR Code',
          quantity: 1,
          unit_price: 10.00
        }],
        payer: {
          email: 'teste@email.com',
          first_name: 'Teste',
          last_name: 'Usuario',
          identification: {
            type: 'CPF',
            number: '12345678901'
          }
        },
        paymentMethod: 'pix'
      };

      console.log('Enviando dados de teste PIX:', testData);

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6d5a6ff7/create-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(testData),
      });

      const result = await response.json();
      console.log('Resposta completa do teste PIX:', result);

      if (!response.ok) {
        setError(`Erro HTTP ${response.status}: ${result.error || result.details}`);
        return;
      }

      setResponse(result);

    } catch (err) {
      console.error('Erro no teste PIX:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">🔬 Debug PIX QR Code</h3>
      
      <Button 
        onClick={testPixCreation}
        disabled={isLoading}
        className="mb-4"
      >
        {isLoading ? 'Testando...' : 'Testar Criação PIX'}
      </Button>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <h4 className="font-semibold text-red-800 mb-2">❌ Erro:</h4>
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {response && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-2">✅ Resposta Recebida:</h4>
            
            {response.success && (
              <div className="space-y-2 text-sm">
                <p><strong>Order ID:</strong> {response.orderId}</p>
                <p><strong>MP Payment ID:</strong> {response.paymentData?.id}</p>
                <p><strong>Status:</strong> {response.paymentData?.status}</p>
              </div>
            )}
          </div>

          {/* Debug da estrutura point_of_interaction */}
          {response.paymentData?.point_of_interaction && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">🔍 Point of Interaction:</h4>
              <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-40">
                {JSON.stringify(response.paymentData.point_of_interaction, null, 2)}
              </pre>
            </div>
          )}

          {/* Teste do QR Code */}
          {response.paymentData?.point_of_interaction?.transaction_data?.qr_code_base64 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-2">🖼️ Teste QR Code:</h4>
              <div className="space-y-2">
                <p className="text-sm">
                  <strong>Base64 Length:</strong> {response.paymentData.point_of_interaction.transaction_data.qr_code_base64.length}
                </p>
                <p className="text-sm">
                  <strong>First 50 chars:</strong> {response.paymentData.point_of_interaction.transaction_data.qr_code_base64.substring(0, 50)}...
                </p>
                
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Imagem QR Code:</p>
                  <img 
                    src={`data:image/png;base64,${response.paymentData.point_of_interaction.transaction_data.qr_code_base64}`}
                    alt="QR Code Teste"
                    className="border border-gray-300 rounded max-w-xs"
                    onLoad={() => console.log('✅ QR Code carregou com sucesso!')}
                    onError={(e) => {
                      console.error('❌ Erro ao carregar QR Code:', e);
                      console.log('URL da imagem:', e.currentTarget.src);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* PIX Code */}
          {response.paymentData?.point_of_interaction?.transaction_data?.qr_code && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-800 mb-2">💰 PIX Code:</h4>
              <div className="bg-white border rounded p-2 text-xs font-mono break-all max-h-32 overflow-auto">
                {response.paymentData.point_of_interaction.transaction_data.qr_code}
              </div>
            </div>
          )}

          {/* Resposta completa para debug */}
          <details className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <summary className="font-semibold text-gray-800 cursor-pointer">🔧 Resposta Completa (JSON)</summary>
            <pre className="text-xs bg-white p-2 rounded border mt-2 overflow-auto max-h-96">
              {JSON.stringify(response, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}