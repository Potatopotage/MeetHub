import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
}

const Button = ({ children, onClick }: ButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`bg-meethub-blue block w-full px-6 py-3 font-medium text-white shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-50 disabled:cursor-not-allowed`.trim()}
    >
      {children}
    </button>
  );
};

export default Button;
