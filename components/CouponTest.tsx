import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';

export function CouponTest() {
  const [couponCode, setCouponCode] = useState('');
  const [testAmount, setTestAmount] = useState('100.00');
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const validateCoupon = async () => {
    if (!couponCode.trim() || !testAmount.trim()) {
      setError('Preencha o código do cupom e o valor de teste');
      return;
    }

    setIsValidating(true);
    setError('');
    setValidationResult(null);

    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6d5a6ff7/validate-coupon`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          code: couponCode.trim(),
          totalAmount: parseFloat(testAmount.replace(',', '.'))
        }),
      });

      const result = await response.json();
      console.log('Resultado da validação:', result);

      if (!response.ok) {
        setError(result.error || 'Erro na validação');
        return;
      }

      setValidationResult(result);

    } catch (err) {
      console.error('Erro na validação do cupom:', err);
      setError('Erro de conexão com o servidor');
    } finally {
      setIsValidating(false);
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">🎫 Teste de Cupom de Desconto</h3>
      
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Código do Cupom
            </label>
            <Input
              type="text"
              placeholder="Ex: 50%OFFTHETOWN"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={isValidating}
              className="uppercase"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor de Teste (R$)
            </label>
            <Input
              type="number"
              step="0.01"
              placeholder="100.00"
              value={testAmount}
              onChange={(e) => setTestAmount(e.target.value)}
              disabled={isValidating}
            />
          </div>
        </div>

        <Button
          onClick={validateCoupon}
          disabled={isValidating || !couponCode.trim() || !testAmount.trim()}
          className="w-full md:w-auto bg-tm-blue hover:bg-tm-blue-hover"
        >
          {isValidating ? 'Validando...' : 'Validar Cupom'}
        </Button>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">❌ Erro</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        )}

        {validationResult && (
          <div className={`border rounded-lg p-4 ${
            validationResult.valid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}>
            {validationResult.valid ? (
              <div>
                <p className="text-green-800 font-medium mb-2">✅ Cupom Válido!</p>
                <div className="text-sm text-green-700 space-y-1">
                  <p><strong>Código:</strong> {validationResult.coupon.code}</p>
                  <p><strong>Desconto:</strong> {validationResult.coupon.discount}%</p>
                  <p><strong>Descrição:</strong> {validationResult.coupon.description}</p>
                  <div className="mt-3 bg-white rounded p-3 border">
                    <div className="flex justify-between text-sm">
                      <span>Valor Original:</span>
                      <span>{formatCurrency(parseFloat(testAmount.replace(',', '.')))}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Desconto:</span>
                      <span>-{formatCurrency(validationResult.coupon.discountAmount)}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-2 mt-2">
                      <span>Total Final:</span>
                      <span className="text-green-700">{formatCurrency(validationResult.coupon.finalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-red-800 font-medium">❌ Cupom Inválido</p>
                <p className="text-red-700 text-sm mt-1">{validationResult.error}</p>
              </div>
            )}
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800 font-medium mb-2">💡 Cupons Disponíveis para Teste:</p>
          <div className="text-sm text-blue-700 space-y-2">
            <div className="bg-white rounded p-2 border">
              <p><code className="bg-blue-100 px-2 py-1 rounded font-mono">50%OFFTHETOWN</code></p>
              <p className="text-xs text-gray-600 mt-1">50% de desconto • Sem valor mínimo • Válido até 30/09/2025</p>
            </div>
            <div className="bg-white rounded p-2 border border-red-200">
              <p><code className="bg-red-100 px-2 py-1 rounded font-mono text-red-800">98%OFFTHETOWN</code> <span className="text-red-600">🔥</span></p>
              <p className="text-xs text-gray-600 mt-1">98% de desconto • Valor mínimo R$ 50,00 • Válido até 30/09/2025</p>
              <p className="text-xs text-red-600 font-medium">SUPER DESCONTO ESPECIAL!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}