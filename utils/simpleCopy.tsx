/**
 * Função de cópia ultra simples que evita completamente a Clipboard API
 * e usa apenas o método execCommand que é mais compatível
 */

export function simpleCopyText(text: string): boolean {
  try {
    // Criar elemento textarea temporário
    const textarea = document.createElement('textarea');
    textarea.value = text;
    
    // Configurar como invisível mas ainda funcional
    textarea.style.position = 'absolute';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('tabindex', '-1');
    
    // Adicionar ao DOM
    document.body.appendChild(textarea);
    
    // Selecionar e copiar
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    
    // Executar comando de cópia
    const success = document.execCommand('copy');
    
    // Remover do DOM
    document.body.removeChild(textarea);
    
    return success;
  } catch (error) {
    console.error('Erro na cópia simples:', error);
    return false;
  }
}

/**
 * Função de cópia com fallback manual
 */
export function copyTextWithFallback(text: string): boolean {
  // Tentar método simples primeiro
  if (simpleCopyText(text)) {
    console.log('Texto copiado com sucesso (execCommand)');
    return true;
  }
  
  // Se falhar, mostrar prompt manual
  try {
    const userChoice = window.confirm(
      'Não foi possível copiar automaticamente. Deseja ver o texto para copiar manualmente?'
    );
    
    if (userChoice) {
      const displayText = text.length > 150 ? text.substring(0, 150) + '...' : text;
      window.prompt('Selecione todo o texto e copie (Ctrl+C):', displayText);
      return true; // Considerar sucesso se usuário viu o prompt
    }
  } catch (promptError) {
    console.error('Erro no prompt:', promptError);
  }
  
  return false;
}