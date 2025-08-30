import { MERCADO_PAGO_CONSTANTS } from '../../utils/mercadoPago';

export function StatusSection() {
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <h3 className="font-medium text-yellow-900 mb-2">📋 Status da Configuração</h3>
      <div className="text-sm text-yellow-800 space-y-3">
        
        <div className="bg-green-100 p-3 rounded-lg">
          <p className="font-semibold text-green-800 mb-2">✅ Token Configurado Automaticamente</p>
          <p className="text-green-700 text-xs">
            Seu token <code>{MERCADO_PAGO_CONSTANTS.TOKEN_PREFIX}...</code> foi configurado diretamente no servidor.
            Não é necessário configurar variáveis de ambiente no momento.
          </p>
        </div>

        <div>
          <p className="font-semibold mb-2">🏦 Para usar outro token (opcional):</p>
          <ul className="ml-4 space-y-1 text-xs">
            <li>• Acesse: <a href="https://www.mercadopago.com.br/developers/" target="_blank" className="text-blue-600 underline">Mercado Pago Developers</a></li>
            <li>• Configure uma nova variável de ambiente <code>MERCADOPAGO_ACCESS_TOKEN</code></li>
            <li>• O sistema usará automaticamente a variável se estiver definida</li>
          </ul>
        </div>

        <div className="bg-blue-100 p-2 rounded">
          <p className="text-blue-800 text-xs">
            💡 <strong>Info:</strong> O token atual é de TESTE. Para produção, use um token de PRODUÇÃO.
          </p>
        </div>
      </div>
    </div>
  );
}