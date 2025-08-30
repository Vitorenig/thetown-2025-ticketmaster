import { useState, useCallback } from 'react';

interface CopyToClipboardOptions {
  successMessage?: string;
  errorMessage?: string;
  showPromptOnError?: boolean;
}

export function useCopyToClipboard(options: CopyToClipboardOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    successMessage = 'Texto copiado!',
    errorMessage = 'Erro ao copiar',
    showPromptOnError = true,
  } = options;

  // Função para testar se a Clipboard API está realmente disponível
  const testClipboardAPI = useCallback(async (): Promise<boolean> => {
    try {
      // Verificações básicas
      if (!navigator.clipboard || !window.isSecureContext) {
        return false;
      }

      // Verificar se as permissões estão disponíveis
      if (typeof navigator.permissions !== 'undefined') {
        const result = await navigator.permissions.query({ name: 'clipboard-write' as PermissionName });
        if (result.state === 'denied') {
          return false;
        }
      }

      // Teste real com uma string vazia (não invasivo)
      await navigator.clipboard.writeText('');
      return true;
    } catch (error) {
      // Se qualquer teste falhar, a API não está disponível
      return false;
    }
  }, []);

  const copyToClipboard = useCallback(async (text: string) => {
    if (!text) {
      setError('Nenhum texto para copiar');
      return false;
    }

    setIsLoading(true);
    setIsSuccess(false);
    setError(null);

    // Método 1: Testar e usar Clipboard API moderna se disponível
    try {
      const clipboardAvailable = await testClipboardAPI();
      
      if (clipboardAvailable) {
        await navigator.clipboard.writeText(text);
        console.log(successMessage, '(Clipboard API)');
        setIsSuccess(true);
        setIsLoading(false);
        
        // Resetar sucesso após 2 segundos
        setTimeout(() => setIsSuccess(false), 2000);
        return true;
      }
    } catch (clipboardError) {
      console.warn('Clipboard API falhou, usando fallback:', clipboardError);
    }

    // Método 2: document.execCommand (fallback mais compatível)
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      
      // Posicionar fora da tela para não afetar o layout
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      textArea.style.opacity = '0';
      textArea.style.pointerEvents = 'none';
      textArea.style.width = '1px';
      textArea.style.height = '1px';
      
      document.body.appendChild(textArea);
      
      // Selecionar e copiar
      textArea.focus();
      textArea.select();
      textArea.setSelectionRange(0, text.length);
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        console.log(successMessage, '(execCommand)');
        setIsSuccess(true);
        setIsLoading(false);
        
        // Resetar sucesso após 2 segundos
        setTimeout(() => setIsSuccess(false), 2000);
        return true;
      } else {
        throw new Error('document.execCommand falhou');
      }

    } catch (execError) {
      console.error('Ambos os métodos de cópia falharam:', execError);
      setError('Cópia automática não disponível');

      // Método 3: Prompt manual como último recurso
      if (showPromptOnError) {
        try {
          // Usar setTimeout para não bloquear o estado loading
          setTimeout(() => {
            const userWantsManualCopy = window.confirm(
              `${errorMessage}. Deseja ver o texto para copiar manualmente?`
            );
            
            if (userWantsManualCopy) {
              // Criar um prompt mais user-friendly
              const promptText = text.length > 100 ? 
                text.substring(0, 100) + '...' : 
                text;
              
              window.prompt('Selecione e copie o texto abaixo (Ctrl+C ou Cmd+C):', promptText);
            }
          }, 100);
        } catch (promptError) {
          console.error('Erro no prompt manual:', promptError);
        }
      }

      setIsLoading(false);
      return false;
    }
  }, [successMessage, errorMessage, showPromptOnError, testClipboardAPI]);

  const reset = useCallback(() => {
    setIsLoading(false);
    setIsSuccess(false);
    setError(null);
  }, []);

  return {
    copyToClipboard,
    isLoading,
    isSuccess,
    error,
    reset,
  };
}