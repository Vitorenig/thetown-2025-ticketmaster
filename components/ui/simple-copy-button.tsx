import { forwardRef, useState, useEffect } from 'react';
import { Button, type ButtonProps } from './button';
import { copyTextWithFallback } from '../../utils/simpleCopy';

interface SimpleCopyButtonProps extends Omit<ButtonProps, 'onClick'> {
  text: string;
  successText?: string;
  children?: React.ReactNode;
  iconOnly?: boolean;
  onCopy?: (text: string) => void;
}

export const SimpleCopyButton = forwardRef<HTMLButtonElement, SimpleCopyButtonProps>(
  ({ 
    text, 
    successText = '✓ Copiado!', 
    children, 
    iconOnly = false,
    onCopy,
    className = '',
    variant = 'outline',
    size = 'sm',
    ...props 
  }, ref) => {
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleCopy = () => {
      if (!text || isLoading) return;
      
      setIsLoading(true);
      
      // Usar setTimeout para não bloquear a UI
      setTimeout(() => {
        const success = copyTextWithFallback(text);
        
        if (success) {
          setIsSuccess(true);
          if (onCopy) {
            onCopy(text);
          }
        }
        
        setIsLoading(false);
      }, 10);
    };

    // Reset success state after 2 seconds
    useEffect(() => {
      if (isSuccess) {
        const timer = setTimeout(() => {
          setIsSuccess(false);
        }, 2000);
        
        return () => clearTimeout(timer);
      }
    }, [isSuccess]);

    const buttonText = isLoading 
      ? (iconOnly ? '⏳' : 'Copiando...') 
      : isSuccess 
        ? (iconOnly ? '✓' : successText)
        : (iconOnly ? '📋' : children || 'Copiar');

    return (
      <Button
        ref={ref}
        onClick={handleCopy}
        disabled={isLoading}
        variant={variant}
        size={size}
        className={`transition-colors ${
          isSuccess 
            ? 'text-green-600 border-green-300 hover:text-green-700 hover:border-green-400' 
            : ''
        } ${className}`}
        title={`Copiar: ${text}`}
        {...props}
      >
        {buttonText}
      </Button>
    );
  }
);

SimpleCopyButton.displayName = 'SimpleCopyButton';