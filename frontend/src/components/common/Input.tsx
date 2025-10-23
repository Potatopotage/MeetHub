interface InputProps {
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'date';
  value?: string;
}

const Input = ({ label, placeholder, type = 'text', value }: InputProps) => {
  return (
    <div className={`w-full`}>
      {label && (
        <label className={`mb-2 block text-sm font-medium text-gray-700`}>
          {label}
        </label>
      )}

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 transition-colors duration-200 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-black disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500`.trim()}
      />
    </div>
  );
};

export default Input;
