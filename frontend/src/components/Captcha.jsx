import React, { useState, useEffect } from 'react';

export default function Captcha({ onVerify }) {
  const [captchaText, setCaptchaText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState(false);

  const generateCaptcha = () => {
    // Generate a 6-character random alphanumeric string
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(result);
    setUserInput('');
    setError(false);
    onVerify(false, ''); // Reset verification state in parent
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setUserInput(value);
    
    // Check if correct (case-sensitive or insensitive? Let's make it case-sensitive for security, or case-insensitive for better UX. Let's do exact match)
    if (value === captchaText) {
      setError(false);
      onVerify(true, value);
    } else {
      onVerify(false, value);
    }
  };

  const handleBlur = () => {
    if (userInput && userInput !== captchaText) {
      setError(true);
    } else {
      setError(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
        {/* Captcha Image Display (Blue Box) */}
        <div className="relative flex items-center justify-center bg-gradient-to-r from-[#0086ff] to-[#005cbf] text-white font-mono text-2xl font-bold px-8 py-3 rounded-sm shadow-md select-none tracking-widest min-w-[140px] text-center overflow-hidden">
          {/* Disturbance Lines for authentic look */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute top-1/4 left-0 w-full h-[2px] bg-white rotate-6"></div>
            <div className="absolute top-2/3 left-0 w-full h-[1px] bg-white -rotate-12"></div>
            <div className="absolute top-1/2 left-1/4 w-[2px] h-full bg-white rotate-45"></div>
          </div>
          {/* Skewed text */}
          <span className="inline-block transform -rotate-3 skew-x-6 drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)]">
            {captchaText}
          </span>
        </div>

        {/* Input field */}
        <div className="flex-1 min-w-[120px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Captcha <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Enter Captcha"
            value={userInput}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={`w-full border-b ${
              error ? 'border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-[#0086ff]'
            } py-2 px-1 outline-none transition-colors text-base`}
            required
          />
        </div>
      </div>

      {/* Refresh Button */}
      <button
        type="button"
        onClick={generateCaptcha}
        className="flex items-center gap-1.5 text-[#0086ff] hover:text-[#005cbf] text-sm font-semibold transition-colors w-fit select-none"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-hover-spin"
        >
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
        </svg>
        Refresh Captcha
      </button>

      {error && (
        <span className="text-xs text-red-500 mt-1">Captcha does not match. Please try again.</span>
      )}
    </div>
  );
}
