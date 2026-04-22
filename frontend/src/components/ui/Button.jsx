export default function Button({children, variant, size='medium', icon:Icon,iconSize, className='', ...props})
{
    const variants = {main: 'bg-fcb-blue text-white hover:bg-fcb-dark-blue',
        second: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
        danger: 'text-red-500 hover:text-red-600 hover:bg-red-50',
        ghost: 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
        blueGhost:'text-fcb-blue hover:text-fcb-blue hover:bg-fcb-light-blue/12'
    }

    const sizes = {small: 'px-3 py-1.5 text-sm',
        medium: 'px-4 py-2 text-sm',
        large: 'px-6 py-2.5 text-base',
    }

    const baseStyles = 'rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
      return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={iconSize} className="inline mr-2"/>}
      {children}
    </button>
  );
}
