export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  ...rest
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${error ? 'border-fcb-red' : 'border-gray-300'}`}
        placeholder={placeholder}
        {...rest}
      />
      {error && (
        <p className="text-fcb-red text-xs mt-1">{error}</p>
      )}
    </div>
  )
}
