import { useState } from 'react';
import { Button } from './ui/button';
import { CopyButton } from './ui/copy-button';
import { SimpleCopyButton } from './ui/simple-copy-button';
import { useSimpleCopy } from '../utils/clipboard';
import { simpleCopyText } from '../utils/simpleCopy';

export function ClipboardTest() {
  const [testText, setTestText] = useState('Teste de cópia - PIX: 00020126580014BR.GOV.BCB.PIX');
  const { copy, isLoading, isSuccess, error } = useSimpleCopy();

  const handleDirectCopy = async () => {
    const success = await copy(testText);
    console.log('Cópia direta:', success ? 'Sucesso' : 'Falhou');
  };

  const handleSimpleCopy = () => {
    const success = simpleCopyText(testText);
    console.log('Cópia ultra simples:', success ? 'Sucesso' : 'Falhou');
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-w-md mx-auto">
      <h3 className="font-medium text-gray-900 mb-4">🧪 Teste de Clipboard</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Texto para testar:
          </label>
          <textarea 
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
            rows={3}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={handleDirectCopy}
            disabled={isLoading}
            size="sm"
          >
            {isLoading ? 'Copiando...' : isSuccess ? '✅ Copiado!' : '📋 Hook'}
          </Button>

          <Button 
            onClick={handleSimpleCopy}
            size="sm"
            variant="outline"
          >
            🔧 Ultra Simples
          </Button>

          <CopyButton 
            text={testText}
            size="sm"
          >
            CopyButton
          </CopyButton>

          <SimpleCopyButton 
            text={testText}
            size="sm"
            variant="secondary"
          >
            Simple
          </SimpleCopyButton>
        </div>

        {error && (
          <div className="text-sm text-red-600">
            Erro: {error}
          </div>
        )}

        {isSuccess && (
          <div className="text-sm text-green-600">
            ✅ Texto copiado com sucesso!
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Como testar:</strong></p>
          <p>1. Clique em um dos botões de cópia</p>
          <p>2. Abra qualquer campo de texto</p>
          <p>3. Cole com Ctrl+V (ou Cmd+V)</p>
        </div>
      </div>
    </div>
  );
}