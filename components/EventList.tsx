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

interface EventListProps {
  events: Event[];
  selectedTickets: Record<string, SelectedTicket>;
  expandedEvent: number | null;
  onToggleEvent: (index: number) => void;
  onUpdateTicketQuantity: (eventDate: string, ticketName: string, price: number, quantity: number) => void;
  onShowMeiaInfo: () => void;
}

export function EventList({ 
  events, 
  selectedTickets, 
  expandedEvent, 
  onToggleEvent, 
  onUpdateTicketQuantity, 
  onShowMeiaInfo 
}: EventListProps) {
  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div>
      <h3 className="text-lg text-gray-800 mb-6">Selecionar ingressos</h3>
      
      <div className="space-y-4">
        {events.map((event, index) => {
          const isExpanded = expandedEvent === index;
          
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50" 
                onClick={() => onToggleEvent(index)}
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
                                  onShowMeiaInfo();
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
                              onUpdateTicketQuantity(event.date, ticket.name, ticket.price, Math.max(0, currentQuantity - 1));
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
                              onUpdateTicketQuantity(event.date, ticket.name, ticket.price, currentQuantity + 1);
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
  );
}