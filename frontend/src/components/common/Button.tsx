import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  backgroundColor?: string;
  type?: 'button' | 'submit' | 'reset';
}

const Button = ({
  children,
  onClick,
  disabled = false,
  backgroundColor = '#4F46E5',
  type = 'button',
}: ButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={
        {
          backgroundColor: disabled ? '#9CA3AF' : backgroundColor,
        } as React.CSSProperties
      }
      className={`block w-full rounded-md px-6 py-3 font-medium text-text-base-card shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-50 disabled:cursor-not-allowed`.trim()}
    >
      {children}
    </button>
  );
};

export default Button;
