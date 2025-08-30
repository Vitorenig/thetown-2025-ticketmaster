import { useState, useEffect } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { CheckoutModal } from './components/CheckoutModal';
import { EnvDebugger } from './components/EnvDebugger';

// Types
interface Ticket {
  name: string;
  price: number;
}

interface Event {
  date: string;
  artist: string;
  tickets: Ticket[];
}

interface SelectedTicket {
  quantity: number;
  price: number;
}

// Constants
const TICKET_TYPES: Ticket[] = [
  { name: 'Gramado - Inteira', price: 945 },
  { name: 'Gramado - Meia', price: 475 }
];

const EVENTS: Event[] = [
  { 
    date: '06 de Setembro', 
    artist: 'Travis Scott',
    tickets: TICKET_TYPES
  },
  { 
    date: '07 de Setembro', 
    artist: 'Green Day',
    tickets: TICKET_TYPES
  },
  { 
    date: '12 de Setembro', 
    artist: 'Backstreet Boys',
    tickets: TICKET_TYPES
  },
  { 
    date: '13 de Setembro', 
    artist: 'Mariah Carey',
    tickets: TICKET_TYPES
  },
  { 
    date: '14 de Setembro', 
    artist: 'Katy Perry',
    tickets: TICKET_TYPES
  }
];

export default function App() {
  // State
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);
  const [selectedTickets, setSelectedTickets] = useState<Record<string, SelectedTicket>>({});
  const [showMeiaInfo, setShowMeiaInfo] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  
  // Coupon state
  const [inputCouponCode, setInputCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  // Calculations
  const tickets = Object.entries(selectedTickets);
  const totalQuantity = tickets.reduce((sum, [key, ticket]) => sum + ticket.quantity, 0);
  const subtotalPrice = tickets.reduce((sum, [key, ticket]) => sum + (ticket.quantity * ticket.price), 0);
  const discountAmount = subtotalPrice * (couponDiscount / 100);
  const totalPrice = subtotalPrice - discountAmount;

  // Utility functions
  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Event handlers
  const handleToggleEvent = (index: number) => {
    setExpandedEvent(expandedEvent === index ? null : index);
  };

  const handleUpdateTicketQuantity = (eventDate: string, ticketName: string, price: number, quantity: number) => {
    const key = `${eventDate}::${ticketName}`;
    
    setSelectedTickets(prev => {
      const newState = { ...prev };
      if (quantity > 0) {
        newState[key] = { quantity, price };
      } else {
        delete newState[key];
      }
      return newState;
    });
  };

  // Coupon functions
  const validateCoupon = (code: string) => {
    const validCoupons = {
      '50%OFFTHETOWN': 50,
      '98%OFFTHETOWN': 98,
    };
    
    return validCoupons[code.toUpperCase()] || null;
  };

  const handleApplyCoupon = async () => {
    if (!inputCouponCode.trim()) {
      setCouponError('Por favor, insira um código de cupom');
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError('');

    await new Promise(resolve => setTimeout(resolve, 500));

    const discount = validateCoupon(inputCouponCode.trim());
    
    if (discount) {
      setCouponCode(inputCouponCode.trim().toUpperCase());
      setCouponDiscount(discount);
      setInputCouponCode('');
      setCouponError('');
      
      if (discount === 98) {
        toast.success('🔥 SUPER DESCONTO APLICADO!', {
          description: `Incrível! ${discount}% de desconto aplicado ao seu pedido`,
          duration: 6000,
        });
      } else {
        toast.success('Cupom aplicado com sucesso!', {
          description: `${discount}% de desconto aplicado ao seu pedido`,
          duration: 4000,
        });
      }
    } else {
      setCouponError('Código de cupom inválido');
      toast.error('Cupom inválido', {
        description: 'Verifique o código e tente novamente',
        duration: 3000,
      });
    }

    setIsApplyingCoupon(false);
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setCouponDiscount(0);
    setInputCouponCode('');
    setCouponError('');
    
    toast.info('Cupom removido', {
      description: 'O desconto foi removido do seu pedido',
      duration: 3000,
    });
  };

  // Inicializar conexão com backend Supabase
  useEffect(() => {
    const initializeSystem = async () => {
      try {
        console.log('🔄 Inicializando sistema...');
        
        // Verificar se import.meta.env está disponível
        if (typeof import.meta === 'undefined' || !import.meta.env) {
          console.warn('⚠️ import.meta.env não disponível, usando configurações padrão');
        }
        
        const { projectId, publicAnonKey, supabaseUrl } = await import('./utils/supabase/info');
        
        console.log('🔧 Configuração carregada:', {
          projectId: projectId || 'undefined',
          supabaseUrl: supabaseUrl || 'undefined',
          hasAnonKey: !!publicAnonKey,
          env: typeof import.meta !== 'undefined' ? 'vite' : 'other'
        });
        
        if (!projectId || !publicAnonKey) {
          throw new Error('Configuração incompleta: projectId ou publicAnonKey faltando');
        }
        
        // Testar saúde do servidor
        const healthResponse = await fetch(`${supabaseUrl}/functions/v1/make-server-6d5a6ff7/health`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        });

        if (healthResponse.ok) {
          console.log('✅ Sistema Supabase conectado');
          
          // Verificar configuração do MercadoPago
          try {
            const mpResponse = await fetch(`${supabaseUrl}/functions/v1/make-server-6d5a6ff7/test-mercadopago`, {
              headers: {
                'Authorization': `Bearer ${publicAnonKey}`,
              },
            });

            const mpData = await mpResponse.json();
            
            if (mpData.success) {
              console.log('✅ MercadoPago configurado:', mpData.userInfo);
            } else {
              console.error('❌ Erro MercadoPago:', mpData.error);
              toast.error('Erro na configuração de pagamentos', {
                description: 'Contate o suporte técnico',
                duration: 5000,
              });
            }
          } catch (mpError) {
            console.warn('⚠️ Não foi possível testar MercadoPago:', mpError);
          }
        } else {
          throw new Error(`Backend indisponível (${healthResponse.status})`);
        }
      } catch (error) {
        console.error('❌ Erro crítico do sistema:', error);
        
        // Mostrar detalhes do erro apenas em desenvolvimento
        const isDev = import.meta.env?.DEV || import.meta.env?.MODE === 'development';
        
        toast.error('Sistema temporariamente indisponível', {
          description: isDev ? 
            `Erro: ${error.message}` : 
            'Tente novamente em alguns minutos',
          duration: 8000,
        });
      }
    };

    initializeSystem();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-tm-blue-header text-white fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-2">
          <div className="flex items-center justify-between h-ticketmaster">
            <div className="flex items-center">
              <ImageWithFallback 
                className="h-6 ml-1" 
                src="https://cdn.getcrowder.com/images/46b77c52-6acd-425b-985f-c036a9dcbf90-ticketmaster.svg?w=300" 
                alt="Ticketmaster Brasil" 
                title="Ticketmaster Brasil" 
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <a href="#" className="text-sm px-3 py-2 rounded-md hover:bg-tm-blue-event transition-colors duration-200">
                Suporte ao Fã
              </a>
              <a href="#" className="text-sm px-3 py-2 rounded-md hover:bg-tm-blue-event transition-colors duration-200">
                Entrar / Cadastre-se
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Event Info */}
      <section className="bg-tm-blue-event text-white pt-ticketmaster">
        <div className="max-w-7xl mx-auto px-2">
          <div className="flex items-center space-x-4 h-ticketmaster">
            <div 
              className="w-12 h-12 rounded-lg bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: "url('https://cdn.getcrowder.com/images/82ec4c3d-ce45-48bc-86d4-81e939c3fa01-thetown640x640atracoes.gif')" }}
            />
            <div>
              <h2 className="text-lg">The Town 2025 - Venda Geral</h2>
            </div>
          </div>
        </div>
      </section>
      
      {/* Main Content */}
      <div className="bg-gray-100 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Event List */}
            <div className="lg:col-span-3">
              <h3 className="text-lg text-gray-800 mb-6">Selecionar ingressos</h3>
              
              <div className="space-y-4">
                {EVENTS.map((event, index) => {
                  const isExpanded = expandedEvent === index;
                  
                  return (
                    <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200">
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50" 
                        onClick={() => handleToggleEvent(index)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-base font-bold text-gray-900">{event.date}</h4>
                              <p className="text-sm text-gray-600">{event.artist}</p>
                            </div>
                            <svg 
                              className={`icon-chevron-down text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                              viewBox="0 0 24 24"
                            >
                              <path d="M6 9l6 6 6-6"></path>
                            </svg>
                          </div>
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className="border-t border-gray-200 p-4 space-y-4">
                          {event.tickets.map((ticket, ticketIndex) => {
                            const key = `${event.date}::${ticket.name}`;
                            const currentQuantity = selectedTickets[key]?.quantity || 0;
                            
                            return (
                              <div key={ticketIndex} className="flex items-center justify-between py-3 px-4 bg-gray-50 border border-gray-200 rounded-lg">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2">
                                    <h5 className="text-sm text-gray-900 font-medium">{ticket.name}</h5>
                                    {ticket.name.includes('Meia') && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setShowMeiaInfo(true);
                                        }}
                                        className="w-4 h-4 rounded-full bg-tm-blue text-white flex items-center justify-center hover:bg-tm-blue-hover transition-colors"
                                        title="Informações sobre meia-entrada"
                                      >
                                        <svg className="icon-info" viewBox="0 0 24 24">
                                          <circle cx="12" cy="12" r="10"></circle>
                                          <path d="M12 16v-4M12 8h.01"></path>
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-lg text-tm-blue font-semibold">R$ {formatCurrency(ticket.price)}</p>
                                </div>
                                <div className="flex items-center space-x-3">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateTicketQuantity(event.date, ticket.name, ticket.price, Math.max(0, currentQuantity - 1));
                                    }}
                                    className={`w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 hover:border-gray-400 transition-colors ${currentQuantity === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    disabled={currentQuantity === 0}
                                  >
                                    −
                                  </button>
                                  <span className="w-8 text-center font-medium">{currentQuantity}</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateTicketQuantity(event.date, ticket.name, ticket.price, currentQuantity + 1);
                                    }}
                                    className="w-8 h-8 rounded-full bg-tm-blue text-white flex items-center justify-center hover:bg-tm-blue-hover transition-colors"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cart Sidebar */}
            <div className="lg:col-span-1">
              {totalQuantity === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:sticky lg:top-24">
                  <h4 className="text-lg text-gray-800 mb-6">Resumo da seleção</h4>
                  
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-gray-400 text-2xl">🎫</span>
                    </div>
                    <p className="text-gray-500 text-sm">Nenhum ingresso selecionado</p>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:sticky lg:top-24">
                  <h4 className="text-lg text-gray-800 mb-6">Resumo da seleção</h4>
                  
                  <div className="space-y-3 mb-4">
                    {tickets.map(([key, ticket]) => {
                      const [eventDate, ticketType] = key.split('::');
                      return (
                        <div key={key} className="flex justify-between items-start text-sm border-b border-gray-100 pb-2">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">{ticketType}</div>
                            <div className="font-bold text-gray-500 text-xs">{eventDate}</div>
                            <div className="text-xs text-gray-600">{ticket.quantity}x R$ {formatCurrency(ticket.price)}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">R$ {formatCurrency(ticket.quantity * ticket.price)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Coupon Section */}
                  <div className="border-t border-gray-200 pt-4 mb-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">Cupom de Desconto</h5>
                    
                    {!couponCode ? (
                      <div className="space-y-3">
                        <div className="flex space-x-2">
                          <Input
                            type="text"
                            placeholder="Código do cupom"
                            value={inputCouponCode}
                            onChange={(e) => setInputCouponCode(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                            className="flex-1 text-sm"
                            disabled={isApplyingCoupon}
                          />
                          <Button
                            onClick={handleApplyCoupon}
                            disabled={isApplyingCoupon || !inputCouponCode.trim()}
                            size="sm"
                            className="bg-tm-blue hover:bg-tm-blue-hover"
                          >
                            {isApplyingCoupon ? 'Aplicando...' : 'Aplicar'}
                          </Button>
                        </div>
                        
                        {couponError && (
                          <p className="text-red-500 text-xs">{couponError}</p>
                        )}
                        
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="text-xs text-green-800">
                            <p className="font-semibold mb-1">💡 Cupons disponíveis:</p>
                            <div className="space-y-1">
                              <p><code className="bg-green-100 px-2 py-1 rounded">50%OFFTHETOWN</code> - 50% de desconto</p>
                              <p><code className="bg-red-100 px-2 py-1 rounded text-red-800">98%OFFTHETOWN</code> - 98% de desconto 🔥</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className={`${couponDiscount === 98 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'} border rounded-lg p-3 flex items-center justify-between`}>
                        <div>
                          <p className={`${couponDiscount === 98 ? 'text-red-800' : 'text-green-800'} text-xs font-semibold`}>
                            {couponDiscount === 98 ? '🔥 SUPER DESCONTO!' : '✅ Cupom aplicado'}
                          </p>
                          <p className={`${couponDiscount === 98 ? 'text-red-700' : 'text-green-700'} text-xs`}>
                            {couponCode} - {couponDiscount}% OFF
                          </p>
                        </div>
                        <button
                          onClick={handleRemoveCoupon}
                          className="text-gray-500 hover:text-gray-700 text-xs underline"
                        >
                          Remover
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {/* Total */}
                  <div className="border-t border-gray-200 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal ({totalQuantity} ingresso{totalQuantity !== 1 ? 's' : ''})</span>
                      <span className="text-gray-900">R$ {formatCurrency(subtotalPrice)}</span>
                    </div>
                    
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className={`${couponDiscount === 98 ? 'text-red-600' : 'text-green-600'} font-medium`}>
                          Desconto ({couponDiscount}%)
                        </span>
                        <span className={`${couponDiscount === 98 ? 'text-red-600' : 'text-green-600'} font-medium`}>
                          -R$ {formatCurrency(discountAmount)}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                      <span>Total</span>
                      <span className="text-tm-blue">R$ {formatCurrency(totalPrice)}</span>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => setShowCheckout(true)}
                    className="w-full mt-6 bg-tm-blue hover:bg-tm-blue-hover text-white font-medium py-3"
                    size="lg"
                  >
                    Continuar
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Meia Info Modal */}
      {showMeiaInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Meia-entrada</h3>
                <button
                  onClick={() => setShowMeiaInfo(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="icon-x" viewBox="0 0 24 24">
                    <path d="M18 6L6 18M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
              
              <div className="text-sm text-gray-600 space-y-3">
                <p>A meia-entrada é um benefício garantido por lei federal (Lei 12.933/2013) que permite o pagamento de 50% do valor do ingresso.</p>
                
                <div>
                  <p className="font-medium text-gray-900 mb-2">Quem tem direito:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Estudantes (com carteirinha válida)</li>
                    <li>Idosos acima de 60 anos</li>
                    <li>Pessoas com deficiência</li>
                    <li>Jovens de baixa renda (15-29 anos)</li>
                  </ul>
                </div>
                
                <div>
                  <p className="font-medium text-gray-900 mb-2">Documentos necessários:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Documento de identidade com foto</li>
                    <li>Comprovante de direito à meia-entrada</li>
                  </ul>
                </div>
                
                <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                  ⚠️ A apresentação dos documentos é obrigatória na entrada do evento. Sem os documentos, será cobrada a diferença para a entrada inteira.
                </p>
              </div>
              
              <Button
                onClick={() => setShowMeiaInfo(false)}
                className="w-full mt-4 bg-tm-blue hover:bg-tm-blue-hover"
              >
                Entendi
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        selectedTickets={selectedTickets}
        couponCode={couponCode}
        couponDiscount={couponDiscount}
      />

      {/* Footer */}
      <footer className="bg-tm-footer text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h5 className="font-semibold mb-4">Atendimento</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-white">Fale Conosco</a></li>
                <li><a href="#" className="hover:text-white">Política de Privacidade</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-4">Sobre</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white">Quem Somos</a></li>
                <li><a href="#" className="hover:text-white">Trabalhe Conosco</a></li>
                <li><a href="#" className="hover:text-white">Imprensa</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-4">Redes Sociais</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white">Facebook</a></li>
                <li><a href="#" className="hover:text-white">Instagram</a></li>
                <li><a href="#" className="hover:text-white">Twitter</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-4">Segurança</h5>
              <p className="text-sm text-gray-300">
                Seus dados estão protegidos com criptografia SSL de 256 bits.
              </p>
            </div>
          </div>
          
          <div className="border-t border-gray-600 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Ticketmaster Brasil. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      <Toaster />
      
      {/* Environment Debugger - Only in development */}
      <EnvDebugger />
    </div>
  );
}