interface MeiaInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MeiaInfoModal({ isOpen, onClose }: MeiaInfoModalProps) {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-[60] p-4 modal-backdrop"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="icon-x" viewBox="0 0 24 24">
            <path d="M18 6L6 18M6 6l12 12"></path>
          </svg>
        </button>
        
        <h3 className="text-lg font-medium text-gray-900 mb-4">Meia-Entrada</h3>
        
        <div className="text-sm text-gray-700 space-y-2">
          <p>A meia-entrada é destinada para maiores de 60 anos, Estudantes, jovens de baixa renda, Pessoas com Deficiência, Profissionais das Redes Públicas de Ensino do São Paulo e Acompanhantes.</p>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button 
            onClick={onClose}
            className="bg-tm-blue text-white px-4 py-2 rounded-md hover:bg-tm-blue-hover transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}