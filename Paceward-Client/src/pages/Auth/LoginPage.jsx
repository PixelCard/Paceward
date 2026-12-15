import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import FacebookLogin from '@greatsumini/react-facebook-login';
import useLogin from '../../hooks/useLogin';
import { motion } from 'framer-motion';
import useAutoLogin from '../../hooks/useAutoLogin';
import FacebookIcon from '@mui/icons-material/Facebook';

const useDayNightCycle = () => {
  const [isDayTime, setIsDayTime] = useState(true);

  useEffect(() => {
    const checkTime = () => {
      const currentHour = new Date().getHours();
      setIsDayTime(currentHour >= 6 && currentHour < 18);
    };

    checkTime();
    const intervalId = setInterval(checkTime, 60000);

    return () => clearInterval(intervalId);
  }, []);

  return isDayTime;
};

const LoginPage = () => {
  const isChecking = useAutoLogin();
  const {
    loginWithLocal,
    loginWithGoogle,
    loginWithFacebook,
    requestForgotPassword,
    resetPassword,
    isLoading,
    error,
    lockInfo,
    dismissLockInfo
  } = useLogin();
  const isDayTime = useDayNightCycle();
  const MotionDiv = motion.div;
  const [localForm, setLocalForm] = useState({ email: '', password: '' });
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotForm, setForgotForm] = useState({ email: '', otp: '', resetToken: '', newPassword: '' });
  const [forgotMessage, setForgotMessage] = useState('');

  const isLockedPopupVisible = lockInfo?.code === 'ACCOUNT_LOCKED';
  const lockDateLabel = lockInfo?.lockedUntilUtc
    ? new Date(lockInfo.lockedUntilUtc).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  if (isChecking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <img
            src="https://media2.giphy.com/media/3dq2yI4XRZs3Y1ti8p/source.gif"
            alt="Loading..."
            className="w-48 h-auto drop-shadow-xl"
          />
        </motion.div>

        <div className="w-72 h-1.5 bg-purple-50 rounded-full overflow-hidden relative mb-6 shadow-inner">
          <motion.div
            className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-purple-400 via-purple-600 to-indigo-500"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'linear'
            }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="flex flex-col items-center gap-1"
        >
          <p className="text-[10px] font-black text-purple-400 uppercase tracking-[0.5em] pl-[0.5em]">
            Checking authentication
          </p>
          <p className="text-[9px] text-slate-300 italic font-medium">
            Please wait a moment while we secure your session...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId="491918035731-072h34d4osct6ge274f0l6sh95pjb56s.apps.googleusercontent.com" hl="en">
      <MotionDiv
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -100 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        className={`flex items-center justify-center min-h-screen p-4 sm:p-8 transition-colors duration-1000 ease-in-out ${isDayTime ? 'bg-slate-100' : 'bg-slate-900'}`}
      >
        <div className="relative flex w-full max-w-5xl overflow-hidden bg-white shadow-2xl rounded-3xl md:rounded-[2rem] min-h-[600px] animate-fade-in-up">
          <div className="relative flex-col justify-center hidden w-1/2 p-12 overflow-hidden text-white bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-800 md:flex">
            <div className="absolute top-[-10%] left-[-10%] w-64 h-64 border-[30px] border-white/10 rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-5%] w-80 h-80 border-[40px] border-white/5 rounded-full"></div>
            <div className="absolute top-[40%] right-[10%] w-8 h-8 bg-white/20 rounded-full animate-pulse"></div>
            <div className="absolute bottom-[20%] left-[15%] w-4 h-4 bg-white/30 rounded-full"></div>

            <div className="relative z-10">
              <h1 className="mb-4 text-5xl font-extrabold tracking-tight drop-shadow-md">
                {isDayTime ? 'Good Morning!' : 'Good Evening!'}
              </h1>
              <p className="text-lg leading-relaxed text-purple-100 drop-shadow">
                Welcome to Modern Shoes Shop <br />
                Sign in to access your existing account and discover new collections.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center w-full p-8 bg-white md:w-1/2 md:p-14">
            <h2 className="mb-8 text-4xl font-bold text-gray-800">Sign In</h2>

            {error && !isLockedPopupVisible && (
              <div className="p-3 mb-6 text-sm font-medium text-center text-red-600 bg-red-100 border border-red-200 rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-4 animate-fade-in">
              <div className="space-y-3">
                <input
                  type="email"
                  value={localForm.email}
                  onChange={(e) => setLocalForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="Email"
                  className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
                <input
                  type="password"
                  value={localForm.password}
                  onChange={(e) => setLocalForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Password"
                  className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => loginWithLocal(localForm.email, localForm.password)}
                  disabled={isLoading}
                  className="w-full py-3 font-semibold text-white transition bg-purple-600 rounded-2xl hover:bg-purple-700 disabled:opacity-60"
                >
                  {isLoading ? 'Signing in...' : 'Sign in with Email'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen((prev) => !prev);
                    setForgotMessage('');
                  }}
                  className="text-sm font-medium text-purple-600 hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {forgotOpen && (
                <div className="p-4 border rounded-2xl border-slate-200 bg-slate-50">
                  <p className="mb-3 text-sm font-semibold text-slate-800">Reset password</p>
                  {forgotMessage && (
                    <div className="p-3 mb-3 text-sm text-green-700 border border-green-200 rounded-xl bg-green-50">
                      {forgotMessage}
                    </div>
                  )}
                  <div className="space-y-3">
                    <input
                      type="email"
                      value={forgotForm.email}
                      onChange={(e) => setForgotForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="Email"
                      className="w-full px-4 py-3 text-sm border rounded-xl border-slate-200 focus:border-purple-500 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const result = await requestForgotPassword(forgotForm.email);
                          setForgotMessage(result.message || '');
                        }}
                        className="px-4 py-2 text-sm font-semibold text-white bg-slate-800 rounded-xl hover:bg-slate-900"
                      >
                        Send OTP
                      </button>
                    </div>
                    <input
                      type="text"
                      value={forgotForm.otp}
                      onChange={(e) => setForgotForm((prev) => ({ ...prev, otp: e.target.value }))}
                      placeholder="OTP"
                      className="w-full px-4 py-3 text-sm border rounded-xl border-slate-200 focus:border-purple-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={forgotForm.resetToken}
                      onChange={(e) => setForgotForm((prev) => ({ ...prev, resetToken: e.target.value }))}
                      placeholder="Reset token (optional if using OTP)"
                      className="w-full px-4 py-3 text-sm border rounded-xl border-slate-200 focus:border-purple-500 focus:outline-none"
                    />
                    <input
                      type="password"
                      value={forgotForm.newPassword}
                      onChange={(e) => setForgotForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="New password"
                      className="w-full px-4 py-3 text-sm border rounded-xl border-slate-200 focus:border-purple-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const result = await resetPassword(forgotForm);
                        setForgotMessage(result.message || '');
                      }}
                      className="w-full py-2.5 text-sm font-semibold text-white bg-purple-600 rounded-xl hover:bg-purple-700"
                    >
                      Reset password
                    </button>
                  </div>
                </div>
              )}

              <div className="relative flex items-center py-2">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="px-3 text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">or</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="flex justify-center w-full">
                <GoogleLogin
                  onSuccess={(res) => loginWithGoogle(res.credential)}
                  onError={() => console.log('Google Login Failed')}
                  useOneTap={false}
                  theme="outline"
                  shape="pill"
                  width="300"
                  text="Continue with google"
                  locale="en"
                  logo_alignment="center"
                />
              </div>

              <div className="flex justify-center w-full mt-3">
                <FacebookLogin
                  appId="25020990954241141"
                  onSuccess={(response) => loginWithFacebook(response.accessToken)}
                  onFail={(fbError) => console.log('Login Failed!', fbError)}
                  render={({ onClick }) => (
                    <button
                      onClick={onClick}
                      disabled={isLoading}
                      className="flex items-center justify-center w-[300px] h-[40px] text-sm font-medium text-[#3c4043] transition bg-white border border-[#dadce0] rounded-full hover:bg-gray-50"
                    >
                      <span className="flex items-center gap-2">
                        <FacebookIcon className="text-[#1877F2]" fontSize="small" />
                        <span className="font-roboto">Continue with Facebook</span>
                      </span>
                    </button>
                  )}
                />
              </div>
            </div>

            <div className="pt-6 mt-6 text-sm text-center border-t border-gray-100">
              <span className="text-gray-500">New here? </span>
              <Link to="/register" className="font-semibold text-purple-600 hover:underline">
                Create an Account
              </Link>
            </div>
          </div>
        </div>

        {isLockedPopupVisible && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/45">
            <div className="w-full max-w-md p-6 mx-4 bg-white shadow-2xl rounded-2xl">
              <h3 className="text-2xl font-bold text-gray-900">Tai khoan dang bi khoa</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                Tai khoan cua ban tam thoi bi khoa.
              </p>
              <p className="mt-2 text-sm font-semibold text-purple-700">
                {lockDateLabel ? `Mo khoa luc: ${lockDateLabel}` : 'Ngay mo khoa dang duoc cap nhat.'}
              </p>
              <button
                type="button"
                onClick={dismissLockInfo}
                className="w-full px-4 py-2 mt-5 text-sm font-semibold text-white transition bg-purple-600 rounded-xl hover:bg-purple-700"
              >
                Da hieu
              </button>
            </div>
          </div>
        )}
      </MotionDiv>
    </GoogleOAuthProvider>
  );
};

export default LoginPage;
