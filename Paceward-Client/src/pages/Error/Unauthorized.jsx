import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import LoginIcon from '@mui/icons-material/Login';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <main className="flex flex-col items-center justify-center flex-1 px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="max-w-md"
        >
          <div className="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-amber-100/60">
            <LockPersonIcon sx={{ fontSize: 48 }} className="text-amber-600" />
          </div>
          <h1 className="mb-2 font-extrabold text-transparent text-7xl bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
            401
          </h1>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">Bạn chưa đăng nhập</h2>
          <p className="mb-8 leading-relaxed text-slate-500">
            Phiên đăng nhập đã hết hạn hoặc bạn chưa xác thực. Vui lòng đăng nhập lại để tiếp tục.
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/login')}
            className="w-full gap-2 font-semibold text-white transition-all bg-amber-600 sm:w-auto rounded-xl hover:bg-amber-700 active:scale-95"
          >
            <LoginIcon fontSize="small" /> Đăng nhập lại
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
