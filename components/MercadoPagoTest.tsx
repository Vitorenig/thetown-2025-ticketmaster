import { ClipboardTest } from './ClipboardTest';
import { PixDebugTest } from './PixDebugTest';
import { CouponTest } from './CouponTest';
import { DiscountDebugTest } from './DiscountDebugTest';
import { MercadoPagoTestSection } from './mercadoPago/MercadoPagoTestSection';
import { StatusSection } from './mercadoPago/StatusSection';
import { FeaturesList } from './mercadoPago/FeaturesList';
import { ProjectInfoSection } from './mercadoPago/ProjectInfoSection';
import { useMercadoPagoTests } from '../hooks/useMercadoPagoTests';

export function MercadoPagoTest() {
  const {
    isTestRunning,
    testResult,
    isCheckingConfig,
    configResult,
    checkMercadoPagoConfig,
    testBackendConnection
  } = useMercadoPagoTests();

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md border">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Teste de Integração - Mercado Pago
      </h2>
      
      <div className="space-y-4">
        <MercadoPagoTestSection
          isCheckingConfig={isCheckingConfig}
          isTestRunning={isTestRunning}
          configResult={configResult}
          testResult={testResult}
          onCheckConfig={checkMercadoPagoConfig}
          onTestConnection={testBackendConnection}
        />

        <StatusSection />
        
        <FeaturesList />

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-medium text-purple-900 mb-4">🧪 Teste de Clipboard</h3>
          <ClipboardTest />
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h3 className="font-medium text-orange-900 mb-4">🔬 Debug PIX QR Code</h3>
          <PixDebugTest />
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <h3 className="font-medium text-indigo-900 mb-4">🎫 Sistema de Cupons</h3>
          <CouponTest />
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-medium text-red-900 mb-4">🔥 Debug Desconto por Método</h3>
          <DiscountDebugTest />
        </div>

        <ProjectInfoSection />
      </div>
    </div>
  );
}