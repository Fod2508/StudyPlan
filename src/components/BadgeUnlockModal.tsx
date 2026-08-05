import React from 'react';
import { Trophy, Sparkles, X, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { Badge } from '../types';
import { renderBadgeIcon } from './BadgeShowcase';

interface BadgeUnlockModalProps {
  badge: Badge | null;
  onClose: () => void;
  onViewBadges: () => void;
}

export const BadgeUnlockModal: React.FC<BadgeUnlockModalProps> = ({
  badge,
  onClose,
  onViewBadges,
}) => {
  if (!badge) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white border border-amber-300 rounded-xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden text-slate-800 text-center animate-scaleUp">
        {/* Glow background accent */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Celebratory Icon Header */}
        <div className="relative z-10 space-y-3 pt-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-tr from-amber-400 via-yellow-400 to-amber-500 text-white shadow-lg border-2 border-white mx-auto animate-bounce-slow">
            {renderBadgeIcon(badge.icon, 'w-10 h-10')}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-spin" /> CHÚC MỪNG! BẠN ĐÃ MỞ KHÓA HUY HIỆU MỚI
          </div>

          <h3 className="text-2xl font-black text-slate-900 tracking-tight">{badge.title}</h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
            {badge.description}
          </p>

          {/* XP Banner */}
          <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg inline-flex items-center gap-2 text-purple-800 font-bold text-sm my-2">
            <Trophy className="w-4 h-4 text-purple-600" />
            <span>Phần Thưởng: +{badge.xpReward || 100} XP Học Giả</span>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-md text-xs transition-all"
            >
              Tiếp Tục Học
            </button>
            <button
              onClick={() => {
                onClose();
                onViewBadges();
              }}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md text-xs shadow-xs transition-all flex items-center justify-center gap-1"
            >
              Xem Bộ Huy Hiệu <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
