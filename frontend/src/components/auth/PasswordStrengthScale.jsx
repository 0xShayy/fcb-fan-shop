import zxcvbn from 'zxcvbn';

export default function PasswordStrengthScale({ password }) {
  if (!password) return null;

  const COLORS = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  const LABELS = ['Очень слабый', 'Слабый', 'Средний', 'Хороший', 'Отличный'];

  const result = zxcvbn(password);
  const score = result.score; 

  return (
    <div className="mt-2">
      <div className="flex justify-between mb-1">
        <span className={`text-xs font-medium ${score < 2 ? 'text-red-600' : score < 3 ? 'text-yellow-600' : 'text-green-600'}`}>
          Сложность: {LABELS[score]}
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div 
          className={`h-2.5 rounded-full transition-all duration-300 ${COLORS[score]}`} 
          style={{ width: `${(score + 1) * 20}%` }}
        ></div>
      </div>
      
      {result.feedback.warning && (
        <p className="text-xs text-red-500 mt-1">{result.feedback.warning}</p>
      )}
    </div>
  );
}