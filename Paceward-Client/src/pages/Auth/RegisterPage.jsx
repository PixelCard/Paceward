import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useLogin from '../../hooks/useLogin';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { registerLocal, isLoading, error, setError } = useLogin();
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError('Vui long nhap day du ho ten, email va mat khau.');
      return;
    }

    if (form.password.length < 6) {
      setError('Mat khau phai co it nhat 6 ky tu.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Xac nhan mat khau khong khop.');
      return;
    }

    const result = await registerLocal({
      name: form.name,
      email: form.email,
      phoneNumber: form.phoneNumber || null,
      password: form.password
    });

    if (!result.success) return;

    setSuccess(result.message);
    setTimeout(() => navigate('/login'), 1200);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid w-full max-w-5xl overflow-hidden bg-white shadow-2xl rounded-3xl md:grid-cols-2"
      >
        <div className="relative hidden p-12 text-white md:block bg-gradient-to-br from-fuchsia-600 via-purple-500 to-indigo-800">
          <div className="absolute w-56 h-56 border rounded-full top-8 left-8 border-white/10" />
          <div className="absolute w-72 h-72 border rounded-full -bottom-16 right-6 border-white/10" />
          <div className="relative z-10 mt-20">
            <h1 className="text-5xl font-extrabold leading-tight">Create Account</h1>
            <p className="mt-5 text-lg leading-8 text-purple-100">
              Tao tai khoan local de dang nhap bang email va mat khau, sau do van co the dung them Google hoac Facebook neu can.
            </p>
          </div>
        </div>

        <div className="p-8 md:p-14">
          <h2 className="mb-8 text-4xl font-bold text-slate-800">Register</h2>

          {error && (
            <div className="p-3 mb-4 text-sm font-medium text-red-600 border border-red-200 rounded-xl bg-red-50">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 mb-4 text-sm font-medium text-green-700 border border-green-200 rounded-xl bg-green-50">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Full name"
              className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="Email"
              className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <input
              type="text"
              value={form.phoneNumber}
              onChange={(e) => setForm((prev) => ({ ...prev, phoneNumber: e.target.value }))}
              placeholder="Phone number (optional)"
              className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              placeholder="Password"
              className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              placeholder="Confirm password"
              className="w-full px-4 py-3 text-sm border rounded-2xl border-slate-200 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 font-semibold text-white transition bg-purple-600 rounded-2xl hover:bg-purple-700 disabled:opacity-60"
            >
              {isLoading ? 'Creating account...' : 'Create local account'}
            </button>
          </form>

          <div className="pt-6 mt-6 text-sm text-center border-t border-slate-100">
            <span className="text-slate-500">Already have an account? </span>
            <Link to="/login" className="font-semibold text-purple-600 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
