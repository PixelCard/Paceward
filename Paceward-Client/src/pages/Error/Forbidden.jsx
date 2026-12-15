import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import GppBadIcon from '@mui/icons-material/GppBad';
import HomeIcon from '@mui/icons-material/Home';

export default function Forbidden() {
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
          <div className="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-rose-100/70">
            <GppBadIcon sx={{ fontSize: 48 }} className="text-rose-600" />
          </div>
          <h1 className="mb-2 font-extrabold text-transparent text-7xl bg-clip-text bg-gradient-to-r from-rose-400 to-red-500">
            403
          </h1>
          <h2 className="mb-3 text-2xl font-bold text-slate-900">Bạn không có quyền truy cập</h2>
          <p className="mb-8 text-slate-500">
            Tài khoản hiện tại không đủ quyền để sử dụng tính năng này.
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/home')}
            className="w-full gap-2 font-semibold text-white transition-all bg-rose-600 sm:w-auto rounded-xl hover:bg-rose-700 active:scale-95"
          >
            <HomeIcon fontSize="small" /> Về trang chủ
          </Button>
        </motion.div>
      </main>
    </div>
  );
}