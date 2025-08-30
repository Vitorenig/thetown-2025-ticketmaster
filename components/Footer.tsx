import { ImageWithFallback } from './figma/ImageWithFallback';

export function Footer() {
  return (
    <footer className="bg-tm-footer text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Acesso Rápido */}
          <div>
            <h5 className="text-white mb-4">Acesso Rápido</h5>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Minhas Compras</a></li>
              <li><a href="#" className="hover:text-white">Meu Perfil</a></li>
              <li><a href="#" className="hover:text-white">Suporte ao Fã</a></li>
              <li><a href="#" className="hover:text-white">Acessibilidade</a></li>
            </ul>
          </div>

          {/* Termos e Políticas */}
          <div>
            <h5 className="text-white mb-4">Termos e Políticas</h5>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Termos de Uso</a></li>
              <li><a href="#" className="hover:text-white">Política de Compra</a></li>
              <li><a href="#" className="hover:text-white">Política de Cookies</a></li>
              <li><a href="#" className="hover:text-white">Política de Privacidade</a></li>
            </ul>
          </div>

          {/* Sobre a Ticketmaster */}
          <div>
            <h5 className="text-white mb-4">Sobre a Ticketmaster</h5>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Ticketmaster Brasil</a></li>
              <li><a href="#" className="hover:text-white">Ticketmaster Internacional</a></li>
              <li><a href="#" className="hover:text-white">Trabalhe com a gente</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-600 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-start">
            <div className="mb-4 md:mb-0">
              <ImageWithFallback 
                className="h-5 mb-2" 
                src="https://cdn.getcrowder.com/images/46b77c52-6acd-425b-985f-c036a9dcbf90-ticketmaster.svg?w=300" 
                alt="Ticketmaster Brasil" 
                title="Ticketmaster Brasil" 
              />
              <div className="flex space-x-4 mb-4">
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <ImageWithFallback 
                    alt="Instagram" 
                    src="https://cdn.boletius.com/images/1643379600508-instagram.png" 
                    className="h-4 w-auto"
                  />
                </a>
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <ImageWithFallback 
                    alt="Facebook" 
                    src="https://cdn.boletius.com/images/1643379516372-facebook.png" 
                    className="h-4 w-auto"
                  />
                </a>
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <ImageWithFallback 
                    alt="Linkedin" 
                    src="https://cdn.boletius.com/images/1643379625842-linkedin.png" 
                    className="h-4 w-auto"
                  />
                </a>
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <ImageWithFallback 
                    alt="Tiktok" 
                    src="https://cdn.getcrowder.com/images/1691588331940-null-l-tiktok.png" 
                    className="h-4 w-auto"
                  />
                </a>
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <ImageWithFallback 
                    alt="Blog" 
                    src="https://cdn.getcrowder.com/images/1683574125568-null-blog.png" 
                    className="h-4 w-auto"
                  />
                </a>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-xs text-gray-400 mb-2">
                <span className="text-green-400">Definições de Cookies</span> © 2025 Ticketmaster
              </div>
              <div className="text-xs text-gray-400 mb-2">
                TICKETMASTER BRASIL LTDA - CNPJ 42.789.521/0001-10
              </div>
              <div className="text-xs text-gray-400">
                R. Bacaetava, nº 401, 7º andar, Vila Gertrudes, São Paulo/SP, CEP 04705-010
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-4 mt-4 text-sm text-gray-400">
            <button className="hover:text-white">🌐</button>
            <span>Español</span>
            <span>English</span>
            <span>Português</span>
          </div>
        </div>
      </div>
    </footer>
  );
}