import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import HomeIcon from '@mui/icons-material/Home';

const MOTION_DIV = motion.div;

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <main className="flex flex-col items-center justify-center flex-1 px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-md"
        >
          <div className="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-slate-200/50">
            <SearchOffIcon sx={{ fontSize: 48 }} className="text-slate-400" />
          </div>
          <h1 className="mb-2 font-extrabold text-transparent text-8xl bg-clip-text bg-gradient-to-r from-slate-300 to-slate-500">
            404
          </h1>
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Trang này không tồn tại</h2>
          <p className="mb-8 text-slate-500">
            Có vẻ như bạn đã đi lạc. Link bạn nhấp vào có thể bị hỏng hoặc trang đã bị gỡ bỏ.
          </p>
          <Button 
            size="lg" 
            onClick={() => navigate('/home')}
            className="w-full gap-2 font-semibold text-white transition-all bg-blue-600 sm:w-auto rounded-xl hover:bg-blue-700 active:scale-95"
          >
            <HomeIcon fontSize="small" /> Về trang chủ an toàn
          </Button>
        </motion.div>
      </main>
    </div>
  );
}