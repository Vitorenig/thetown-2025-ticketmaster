import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';

export function DiscountDebugTest() {
  const [testResult, setTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('98%OFFTHETOWN');
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'boleto' | 'credit_card'>('pix');

  const runDiscountTest = async () => {
    setIsLoading(true);
    setTestResult('');
    
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      // Dados de teste
      const testData = {
        items: [
          {
            title: 'Gramado - Inteira - 06 de Setembro',
            unit_price: 945,
            quantity: 1,
          }
        ],
        payer: {
          email: 'test@example.com',
          first_name: 'Test',
          last_name: 'User',
          identification: {
            type: 'CPF',
            number: '12345678901',
          },
          phone: {
            number: '11999999999',
          },
        },
        paymentMethod: paymentMethod,
        orderData: {
          totalAmount: couponCode === '98%OFFTHETOWN' ? 18.90 : (couponCode === '50%OFFTHETOWN' ? 472.50 : 945),
          subtotalAmount: 945,
          discountAmount: couponCode === '98%OFFTHETOWN' ? 926.10 : (couponCode === '50%OFFTHETOWN' ? 472.50 : 0),
          couponCode: couponCode,
          couponDiscount: couponCode === '98%OFFTHETOWN' ? 98 : (couponCode === '50%OFFTHETOWN' ? 50 : 0),
          totalQuantity: 1,
        }
      };

      console.log('🧪 Teste de desconto iniciado:', testData);

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6d5a6ff7/create-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(testData),
      });

      const result = await response.json();
      
      console.log('🧪 Resultado do teste:', result);
      
      if (result.success) {
        let testAnalysis = '✅ TESTE REALIZADO COM SUCESSO\n\n';
        testAnalysis += `🎫 Método: ${paymentMethod.toUpperCase()}\n`;
        testAnalysis += `🎟️ Cupom: ${couponCode}\n`;
        testAnalysis += `💰 Valor Original: R$ 945,00\n`;
        testAnalysis += `💸 Valor Final: R$ ${testData.orderData.totalAmount.toFixed(2)}\n\n`;
        
        if (paymentMethod === 'pix') {
          testAnalysis += `🎯 PIX - Valor no MP: R$ ${result.paymentData.transaction_amount || 'N/A'}\n`;
          if (result.paymentData.point_of_interaction?.transaction_data) {
            testAnalysis += `📱 QR Code: ${result.paymentData.point_of_interaction.transaction_data.qr_code ? 'Disponível' : 'Indisponível'}\n`;
          }
        } else if (paymentMethod === 'boleto') {
          testAnalysis += `🧾 BOLETO - Valor no MP: R$ ${result.paymentData.transaction_amount || 'N/A'}\n`;
          if (result.paymentData.transaction_data?.ticket_url) {
            testAnalysis += `🔗 URL do Boleto: Disponível\n`;
          }
        } else if (paymentMethod === 'credit_card') {
          testAnalysis += `💳 CARTÃO - Valor no MP: R$ ${result.paymentData.transaction_amount || 'N/A'}\n`;
        }
        
        testAnalysis += `\n🆔 Order ID: ${result.orderId}\n`;
        testAnalysis += `🆔 MP Payment ID: ${result.paymentData.id || 'N/A'}\n`;
        
        setTestResult(testAnalysis);
      } else {
        setTestResult(`❌ ERRO NO TESTE\n\nErro: ${result.error || result.details || 'Erro desconhecido'}\n\nDetalhes completos no console`);
      }
      
    } catch (error) {
      console.error('Erro no teste:', error);
      setTestResult(`❌ ERRO DE CONEXÃO\n\nErro: ${error.message}\n\nVerifique o console para mais detalhes`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">🧪 Teste de Desconto por Método</h3>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="coupon">Cupom de Teste</Label>
          <select
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm"
          >
            <option value="98%OFFTHETOWN">98%OFFTHETOWN (R$ 18,90)</option>
            <option value="50%OFFTHETOWN">50%OFFTHETOWN (R$ 472,50)</option>
            <option value="">Sem cupom (R$ 945,00)</option>
          </select>
        </div>

        <div>
          <Label htmlFor="method">Método de Pagamento</Label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as 'pix' | 'boleto' | 'credit_card')}
            className="flex h-9 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm"
          >
            <option value="pix">PIX</option>
            <option value="boleto">Boleto</option>
            <option value="credit_card">Cartão de Crédito</option>
          </select>
        </div>

        <Button 
          onClick={runDiscountTest}
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {isLoading ? 'Testando...' : 'Testar Desconto'}
        </Button>

        {testResult && (
          <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm whitespace-pre-line">
            {testResult}
          </div>
        )}
      </div>
    </Card>
  );
}