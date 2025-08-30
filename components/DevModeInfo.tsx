import { useState } from 'react';
import { Button } from './ui/button';

export function DevModeInfo() {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="sm"
          variant="outline"
          className="bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100"
        >
          ℹ️ Info do Sistema
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-md">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-gray-900">Modo de Funcionamento</h4>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-3 text-sm">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center mb-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
            <span className="font-medium text-blue-800">Sistema React + Supabase</span>
          </div>
          <p className="text-blue-700 text-xs">
            Este sistema foi projetado para funcionar com backend Supabase e integração real MercadoPago.
          </p>
        </div>
        
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <div className="flex items-center mb-2">
            <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
            <span className="font-medium text-amber-800">Modo Demonstração</span>
          </div>
          <p className="text-amber-700 text-xs">
            Quando o backend não está disponível (como no Live Server), o sistema funciona em modo demonstração com:
          </p>
          <ul className="text-amber-600 text-xs mt-1 ml-4 list-disc">
            <li>QR codes PIX simulados</li>
            <li>Pagamentos fictícios</li>
            <li>Aprovação automática após 10s</li>
          </ul>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center mb-2">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
            <span className="font-medium text-green-800">Para Produção</span>
          </div>
          <p className="text-green-700 text-xs">
            Para usar com pagamentos reais, execute em ambiente Figma Make com Supabase configurado.
          </p>
        </div>
      </div>
    </div>
  );
}