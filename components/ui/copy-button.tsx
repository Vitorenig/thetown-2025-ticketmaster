import { forwardRef } from 'react';
import { Button, type ButtonProps } from './button';
import { useSimpleCopy } from '../../utils/clipboard';

interface CopyButtonProps extends Omit<ButtonProps, 'onClick'> {
  text: string;
  successText?: string;
  children?: React.ReactNode;
  iconOnly?: boolean;
  onCopy?: (text: string) => void;
}

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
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
    const { copy, isSuccess, isLoading } = useSimpleCopy();

    const handleCopy = async () => {
      const success = await copy(text);
      if (success && onCopy) {
        onCopy(text);
      }
    };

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

CopyButton.displayName = 'CopyButton';