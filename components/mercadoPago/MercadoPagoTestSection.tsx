import { Button } from '../ui/button';

interface MercadoPagoTestSectionProps {
  isCheckingConfig: boolean;
  isTestRunning: boolean;
  configResult: any;
  testResult: string;
  onCheckConfig: () => void;
  onTestConnection: () => void;
}

export function MercadoPagoTestSection({ 
  isCheckingConfig, 
  isTestRunning, 
  configResult, 
  testResult, 
  onCheckConfig, 
  onTestConnection 
}: MercadoPagoTestSectionProps) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
      <h3 className="font-medium text-green-900 mb-2">✅ Token Configurado!</h3>
      <p className="text-sm text-green-700 mb-4">
        <strong>Boa notícia!</strong> Seu token do Mercado Pago foi configurado diretamente no código do servidor. 
        Agora você pode testar os pagamentos!
      </p>
      
      <div className="flex flex-wrap gap-2 mb-4">
        <Button 
          onClick={onCheckConfig}
          disabled={isCheckingConfig}
          className="bg-green-600 hover:bg-green-700"
        >
          {isCheckingConfig ? 'Verificando...' : '🔍 Verificar Token'}
        </Button>

        <Button 
          onClick={onTestConnection}
          disabled={isTestRunning}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isTestRunning ? 'Testando...' : '🚀 Testar Pagamento'}
        </Button>
      </div>

      {configResult && (
        <div className={`bg-white p-3 rounded border text-sm mb-3 ${
          configResult.success ? 'border-green-300' : 'border-red-300'
        }`}>
          {configResult.success ? (
            <div>
              <p className="font-semibold text-green-700 mb-2">✅ Token válido e funcionando!</p>
              {configResult.userInfo && (
                <div className="text-xs text-gray-600">
                  <p><strong>ID:</strong> {configResult.userInfo.id}</p>
                  <p><strong>País:</strong> {configResult.userInfo.country}</p>
                  <p><strong>Status:</strong> {configResult.userInfo.status}</p>
                </div>
              )}
            </div>
          ) : (
            <div>
              <p className="font-semibold text-red-700 mb-2">❌ Erro na configuração</p>
              <p className="text-red-600">{configResult.error}</p>
              {configResult.details && (
                <p className="text-xs text-gray-600 mt-1">{configResult.details}</p>
              )}
            </div>
          )}
        </div>
      )}

      {testResult && (
        <div className="bg-white p-3 rounded border text-sm">
          {testResult}
        </div>
      )}
    </div>
  );
}