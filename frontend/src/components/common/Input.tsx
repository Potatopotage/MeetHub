import type { ChangeEventHandler, KeyboardEventHandler, ReactNode } from 'react';

// import { useSignUp } from '../../hooks/auth/useSignUp';

interface InputProps {
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'date';
  value?: string;
  id?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  error?: string;
  required?: boolean;
  rightElement?: ReactNode;
  leftElement?: ReactNode;
  autoFocus?: boolean;
}

const Input = ({
  label,
  placeholder,
  type = 'text',
  value,
  id,
  onChange,
  onKeyDown,
  error,
  required = false,
  rightElement,
  leftElement,
  autoFocus = false,
}: InputProps) => {
  const hasRight = !!rightElement;
  const hasLeft = !!leftElement;

  // const { emailCheckState } = useSignUp();

  return (
    <div className={`w-full`}>
      {label && (
        <label
          htmlFor={id}
          className={`mb-2 block text-sm font-bold text-gray-700`}
        >
          {label}
          {required && (
            <span className='ml-1 text-red-500' aria-hidden='true'>
              *
            </span>
          )}
        </label>
      )}

      <div className={`relative`}>
        {hasLeft && (
          <div
            className={`pointer-events-none absolute inset-y-0 left-3 flex items-center`}
          >
            {leftElement}
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          required={required}
          aria-invalid={!!error}
          aria-required={required}
          autoFocus={autoFocus}
          className={`w-full rounded-lg border py-3 text-gray-900 placeholder-gray-400 transition-all duration-200 focus:border-transparent focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${error ? 'border-red-500 focus:ring-red-500 focus:shadow-[0_0_0_3px_rgba(255,77,45,0.2)]' : 'border-primary-color-dark focus:ring-primary-color focus:shadow-[0_0_8px_4px_rgba(51,126,254,0.25)]'} ${hasLeft ? (hasRight ? 'pl-12 pr-24' : 'pl-12 pr-4') : (hasRight ? 'pl-4 pr-24' : 'px-4')}`.trim()}
        />

        {hasRight && (
          <div
            className={`pointer-events-auto absolute inset-y-0 right-2 flex items-center`}
          >
            {rightElement}
          </div>
        )}
      </div>

      {error && <p className='mt-1 text-sm text-red-500'>{error}</p>}
    </div>
  );
};

export default Input;
