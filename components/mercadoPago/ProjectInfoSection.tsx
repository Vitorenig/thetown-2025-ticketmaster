import { SimpleCopyButton } from '../ui/simple-copy-button';
import { MERCADO_PAGO_CONSTANTS, USEFUL_LINKS } from '../../utils/mercadoPago';

export function ProjectInfoSection() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <h3 className="font-medium text-blue-900 mb-2">🔍 Informações do Projeto</h3>
      <div className="text-sm text-blue-800 space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <p><strong>Project ID:</strong></p>
              <SimpleCopyButton 
                text={MERCADO_PAGO_CONSTANTS.PROJECT_ID}
                iconOnly
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
              />
            </div>
            <code className="bg-blue-100 px-2 py-1 rounded text-xs">{MERCADO_PAGO_CONSTANTS.PROJECT_ID}</code>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <p><strong>Backend URL:</strong></p>
              <SimpleCopyButton 
                text={MERCADO_PAGO_CONSTANTS.BASE_URL}
                iconOnly
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
              />
            </div>
            <code className="bg-blue-100 px-2 py-1 rounded text-xs break-all">
              {MERCADO_PAGO_CONSTANTS.BASE_URL}
            </code>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-blue-200">
          <p className="mb-2"><strong>🔗 Links Úteis:</strong></p>
          <div className="space-y-1">
            {USEFUL_LINKS.map((link, index) => (
              <div key={index}>
                <a 
                  href={link.url}
                  target="_blank" 
                  className="text-blue-600 underline hover:text-blue-800"
                >
                  {link.title}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}