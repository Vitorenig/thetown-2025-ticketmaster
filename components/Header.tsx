import { ImageWithFallback } from './figma/ImageWithFallback';

export function Header() {
  return (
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
  );
}