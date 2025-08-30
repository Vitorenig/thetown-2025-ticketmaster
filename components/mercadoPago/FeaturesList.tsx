import { FEATURES_LIST, TODO_LIST } from '../../utils/mercadoPago';

export function FeaturesList() {
  return (
    <>
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-medium text-green-900 mb-2">Funcionalidades Implementadas</h3>
        <ul className="text-sm text-green-800 space-y-1">
          {FEATURES_LIST.map((feature, index) => (
            <li key={index}>✅ {feature}</li>
          ))}
        </ul>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">🎯 Agora você pode:</h3>
        <ol className="text-sm text-gray-700 space-y-1">
          {TODO_LIST.map((item, index) => (
            <li key={index}><strong>{item.emoji}</strong> {item.text}</li>
          ))}
        </ol>
      </div>
    </>
  );
}