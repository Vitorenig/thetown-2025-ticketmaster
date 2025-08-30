import { useState } from 'react';

/**
 * Utilitário de cópia mais simples e robusto que evita problemas com políticas de segurança
 */

export interface CopyResult {
  success: boolean;
  method: 'clipboard' | 'execCommand' | 'manual' | 'failed';
  error?: string;
}

export function copyText(text: string): Promise<CopyResult> {
  return new Promise((resolve) => {
    if (!text) {
      resolve({ success: false, method: 'failed', error: 'Texto vazio' });
      return;
    }

    // Método 1: execCommand (mais compatível e confiável)
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      
      // Configurar para ser invisível mas funcional
      Object.assign(textArea.style, {
        position: 'fixed',
        left: '-9999px',
        top: '-9999px',
        opacity: '0',
        pointerEvents: 'none',
        width: '1px',
        height: '1px',
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        background: 'transparent',
      });
      
      document.body.appendChild(textArea);
      
      // Focar e selecionar
      textArea.focus();
      textArea.select();
      textArea.setSelectionRange(0, text.length);
      
      // Tentar copiar
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        resolve({ success: true, method: 'execCommand' });
        return;
      }
    } catch (execError) {
      console.warn('execCommand falhou:', execError);
    }

    // Método 2: Clipboard API (apenas se disponível e segura)
    if (navigator.clipboard && window.isSecureContext && window.location.protocol === 'https:') {
      navigator.clipboard.writeText(text)
        .then(() => {
          resolve({ success: true, method: 'clipboard' });
        })
        .catch((clipboardError) => {
          console.warn('Clipboard API falhou:', clipboardError);
          // Fallback para prompt manual
          fallbackToManualCopy(text, resolve);
        });
    } else {
      // Fallback para prompt manual
      fallbackToManualCopy(text, resolve);
    }
  });
}

function fallbackToManualCopy(text: string, resolve: (result: CopyResult) => void) {
  try {
    const userWantsManualCopy = window.confirm(
      'Não foi possível copiar automaticamente. Deseja ver o texto para copiar manualmente?'
    );
    
    if (userWantsManualCopy) {
      // Limitar tamanho do texto no prompt
      const promptText = text.length > 200 ? text.substring(0, 200) + '...' : text;
      
      const promptResult = window.prompt(
        'Selecione todo o texto abaixo e copie (Ctrl+C ou Cmd+C):',
        promptText
      );
      
      // Se o usuário não cancelou o prompt, considerar como sucesso manual
      if (promptResult !== null) {
        resolve({ success: true, method: 'manual' });
      } else {
        resolve({ success: false, method: 'failed', error: 'Cancelado pelo usuário' });
      }
    } else {
      resolve({ success: false, method: 'failed', error: 'Cancelado pelo usuário' });
    }
  } catch (promptError) {
    console.error('Erro no prompt manual:', promptError);
    resolve({ success: false, method: 'failed', error: 'Erro no prompt manual' });
  }
}

/**
 * Hook simplificado que usa a função utilitária
 */
export function useSimpleCopy() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = async (text: string) => {
    setIsLoading(true);
    setIsSuccess(false);
    setError(null);

    try {
      const result = await copyText(text);
      
      if (result.success) {
        setIsSuccess(true);
        // Reset success state after 2 seconds
        setTimeout(() => setIsSuccess(false), 2000);
      } else {
        setError(result.error || 'Falha ao copiar');
      }
      
      return result.success;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setIsLoading(false);
    setIsSuccess(false);
    setError(null);
  };

  return {
    copy,
    isLoading,
    isSuccess,
    error,
    reset,
  };
}