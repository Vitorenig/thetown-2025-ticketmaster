import React from 'react';

interface EnvVar {
  key: string;
  value?: string;
  isSet: boolean;
  isDefault: boolean;
}

export function EnvDebugger({ showInProduction = false }: { showInProduction?: boolean }) {
  // Don't show in production unless explicitly requested
  const isDev = import.meta.env?.DEV || import.meta.env?.MODE === 'development';
  if (!isDev && !showInProduction) {
    return null;
  }

  const envVars: EnvVar[] = [
    {
      key: 'VITE_PROJECT_ID',
      value: import.meta.env?.VITE_PROJECT_ID,
      isSet: !!import.meta.env?.VITE_PROJECT_ID,
      isDefault: import.meta.env?.VITE_PROJECT_ID === 'uostzhlorijqfnsltnmo'
    },
    {
      key: 'VITE_SUPABASE_URL',
      value: import.meta.env?.VITE_SUPABASE_URL,
      isSet: !!import.meta.env?.VITE_SUPABASE_URL,
      isDefault: import.meta.env?.VITE_SUPABASE_URL?.includes('uostzhlorijqfnsltnmo')
    },
    {
      key: 'VITE_SUPABASE_ANON_KEY',
      value: import.meta.env?.VITE_SUPABASE_ANON_KEY ? 
        import.meta.env.VITE_SUPABASE_ANON_KEY.substring(0, 20) + '...' : 
        undefined,
      isSet: !!import.meta.env?.VITE_SUPABASE_ANON_KEY,
      isDefault: import.meta.env?.VITE_SUPABASE_ANON_KEY?.startsWith('eyJhbGciOiJIUzI1NiI')
    },
    {
      key: 'VITE_MERCADOPAGO_ACCESS_TOKEN',
      value: import.meta.env?.VITE_MERCADOPAGO_ACCESS_TOKEN ? 
        import.meta.env.VITE_MERCADOPAGO_ACCESS_TOKEN.substring(0, 20) + '...' : 
        undefined,
      isSet: !!import.meta.env?.VITE_MERCADOPAGO_ACCESS_TOKEN,
      isDefault: import.meta.env?.VITE_MERCADOPAGO_ACCESS_TOKEN?.startsWith('APP_USR-240865008342849')
    }
  ];

  const allSet = envVars.every(env => env.isSet);
  const hasDefaults = envVars.some(env => env.isDefault);

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-sm z-50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-900">🔧 Environment Debug</h4>
        <div className={`w-3 h-3 rounded-full ${allSet ? 'bg-green-500' : 'bg-red-500'}`}></div>
      </div>
      
      <div className="space-y-2 text-xs">
        {envVars.map((env) => (
          <div key={env.key} className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
              env.isSet ? 'bg-green-500' : 'bg-red-500'
            }`}></div>
            <div className="flex-1 min-w-0">
              <div className={`font-mono text-xs ${env.isDefault ? 'text-orange-600' : 'text-gray-700'}`}>
                {env.key}
              </div>
              {env.value && (
                <div className="text-gray-500 truncate">
                  {env.value}
                </div>
              )}
            </div>
            {env.isDefault && (
              <span className="text-orange-500 text-xs">default</span>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-3 pt-2 border-t border-gray-200">
        <div className="text-xs text-gray-600">
          {allSet ? (
            <span className="text-green-600">✅ Todas configuradas</span>
          ) : (
            <span className="text-red-600">❌ Variáveis faltando</span>
          )}
          {hasDefaults && (
            <div className="text-orange-600 mt-1">
              ⚠️ Usando valores padrão
            </div>
          )}
        </div>
      </div>
      
      {!allSet && (
        <div className="mt-2 text-xs text-gray-500">
          Configure .env.local com suas chaves
        </div>
      )}
    </div>
  );
}