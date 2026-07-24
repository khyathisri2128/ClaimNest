import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUser, verifyOTP, resendOTP, verifyAgentEmpId, resetOtpState, resetEmpIdState, clearError, clearSuccess } from '../redux/authSlice';
import Captcha from '../components/Captcha';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { 
    user, 
    otpRequired, 
    otpEmail, 
    empIdRequired,
    empIdEmail,
    loading, 
    error, 
    successMessage 
  } = useSelector((state) => state.auth);

  // Clear previous messages when component mounts
  useEffect(() => {
    dispatch(clearError());
    dispatch(clearSuccess());
    dispatch(resetOtpState());
    dispatch(resetEmpIdState());
  }, [dispatch]);

  // Navigate to appropriate dashboard once authenticated
  useEffect(() => {
    if (user) {
      if (user.role === 'Admin') {
        navigate('/admin/add-agent');
      } else if (user.role === 'Agent') {
        navigate('/agent/dashboard');
      } else {
        const params = new URLSearchParams(location.search);
        const redirect = params.get('redirect');
        if (redirect) {
          navigate(decodeURIComponent(redirect));
        } else {
          navigate('/customer/dashboard');
        }
      }
    }
  }, [user, navigate, location]);

  // Optimization: useCallback for event handlers
  const handleVerifyCaptcha = useCallback((verified) => {
    setCaptchaVerified(verified);
  }, []);

  const handleNextStepSubmit = async (e) => {
    e.preventDefault();
    if (!captchaVerified) {
      alert('Please complete the Captcha correctly.');
      return;
    }
    dispatch(loginUser({ email, password }));
  };

  const handleOTPSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      alert('Please enter a 6-digit OTP');
      return;
    }
    dispatch(verifyOTP({ email: otpEmail, otp }));
  };

  const handleResendOTP = () => {
    dispatch(resendOTP(otpEmail));
  };

  const handleEmpIdSubmit = (e) => {
    e.preventDefault();
    if (!employeeId) {
      alert('Please enter your Employee ID');
      return;
    }
    dispatch(verifyAgentEmpId({ email: empIdEmail, employeeId }));
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
      {/* Background Graphic Lines */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none select-none overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="0" x2="100%" y2="100%" stroke="black" strokeWidth="8" />
          <line x1="100%" y1="0" x2="0" y2="100%" stroke="black" strokeWidth="8" />
        </svg>
      </div>

      <div className="max-w-md w-full bg-white/90 backdrop-blur-md rounded-lg shadow-xl border border-slate-100 p-8 sm:p-10 z-10 transition-all">
        
        {/* Error / Success Alerts */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-semibold">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm font-semibold">
            {successMessage}
          </div>
        )}

        {(!otpRequired && !empIdRequired) ? (
          /* STEP 1: Enter Credentials + Captcha */
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-normal text-gray-800 tracking-tight">
                Welcome back to ClaimNest
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                Use your registered email and password to log in.
              </p>
            </div>

            <form onSubmit={handleNextStepSubmit} className="space-y-6">
              {/* Email Input */}
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Email Address *"
                  className="w-full border-b border-gray-300 py-3 pr-10 outline-none focus:border-[#0086ff] transition-colors text-base bg-transparent placeholder-gray-400"
                />
              </div>

              {/* Password Input with eye toggle */}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password *"
                  className="w-full border-b border-gray-300 py-3 pr-10 outline-none focus:border-[#0086ff] transition-colors text-base bg-transparent placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Alphanumeric Captcha Component */}
              <div className="py-2">
                <Captcha onVerify={handleVerifyCaptcha} />
              </div>

              {/* Action Links & NEXT Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 mt-6">
                <Link
                  to="/signup"
                  className="text-[#0086ff] hover:text-[#005cbf] text-sm font-semibold transition-colors self-start sm:self-center"
                >
                  New to ClaimNest? Register here
                </Link>

                <button
                  type="submit"
                  disabled={!captchaVerified || loading}
                  className={`w-full sm:w-auto px-10 py-3 rounded-lg font-bold text-white shadow-md transition-all duration-200 ${
                    captchaVerified && !loading
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/25 hover:shadow-lg active:scale-95'
                      : 'bg-gray-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  {loading ? 'Processing...' : 'NEXT'}
                </button>
              </div>
            </form>
          </div>
        ) : otpRequired ? (
          /* STEP 2: Enter OTP */
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-normal text-gray-800 tracking-tight">
                Enter Verification Code
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                We have sent a 6-digit OTP code to your email <span className="font-semibold text-slate-800">{otpEmail}</span>.
              </p>
            </div>

            <form onSubmit={handleOTPSubmit} className="space-y-6">
              {/* OTP Input */}
              <div className="relative">
                <input
                  type="text"
                  maxLength="6"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-Digit OTP *"
                  className="w-full border-b border-gray-300 py-3 text-center tracking-widest text-2xl font-bold outline-none focus:border-[#0086ff] transition-colors bg-transparent placeholder-gray-400"
                />
              </div>

              <div className="flex justify-between items-center text-sm">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-[#0086ff] hover:text-[#005cbf] font-semibold"
                >
                  Resend OTP Code
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate(0)}
                  className="text-gray-500 hover:text-gray-700 text-sm font-semibold transition-colors self-start sm:self-center"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={otp.length !== 6 || loading}
                  className={`w-full sm:w-auto px-10 py-3 rounded-lg font-bold text-white shadow-md transition-all duration-200 ${
                    otp.length === 6 && !loading
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/25 hover:shadow-lg active:scale-95'
                      : 'bg-gray-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  {loading ? 'Verifying...' : 'VERIFY & LOGIN'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* STEP 3: Enter Employee ID */
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-normal text-gray-800 tracking-tight">
                Verify Employee ID
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                Please enter your registered Employee ID to complete verification.
              </p>
            </div>

            <form onSubmit={handleEmpIdSubmit} className="space-y-6">
              {/* Employee ID Input */}
              <div className="relative">
                <input
                  type="text"
                  required
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Enter Employee ID *"
                  className="w-full border-b border-gray-300 py-3 text-center tracking-wide text-2xl font-bold outline-none focus:border-[#0086ff] transition-colors bg-transparent placeholder-gray-400"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate(0)}
                  className="text-gray-500 hover:text-gray-700 text-sm font-semibold transition-colors self-start sm:self-center"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!employeeId || loading}
                  className={`w-full sm:w-auto px-10 py-3 rounded-lg font-bold text-white shadow-md transition-all duration-200 ${
                    employeeId && !loading
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/25 hover:shadow-lg active:scale-95'
                      : 'bg-gray-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  {loading ? 'Verifying...' : 'VERIFY & LOGIN'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
