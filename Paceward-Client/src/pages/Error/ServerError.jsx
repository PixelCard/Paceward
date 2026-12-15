import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import ReplayIcon from '@mui/icons-material/Replay';

const MOTION_DIV = motion.div;

export default function ServerError({ message: fallbackMessage }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const status = searchParams.get('status') || '500';
  const message =
    searchParams.get('message') ||
    fallbackMessage ||
    'He thong dang gap gian doan. Vui long thu lai sau vai phut.';

  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <main className="flex flex-col items-center justify-center flex-1 px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="max-w-md p-8 bg-white border shadow-xl border-slate-200 rounded-3xl shadow-slate-200/50"
        >
          <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-red-50">
            <CloudOffIcon sx={{ fontSize: 40 }} className="text-red-500" />
          </div>
          <p className="mb-2 text-xs font-bold tracking-widest text-red-500">ERROR {status}</p>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Server tam thoi bi loi</h2>
          <p className="mb-8 text-sm leading-relaxed text-slate-500">{message}</p>
          <div className="space-y-3">
            <Button
              size="lg"
              onClick={handleReload}
              className="w-full gap-2 font-semibold text-white transition-all bg-slate-900 rounded-xl hover:bg-slate-800 active:scale-95"
            >
              <ReplayIcon fontSize="small" /> Tai lai trang
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/home')}
              className="w-full"
            >
              Ve trang chu
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
