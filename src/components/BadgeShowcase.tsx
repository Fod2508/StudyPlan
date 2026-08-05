import React, { useState } from 'react';
import {
  Award,
  Trophy,
  Flame,
  Zap,
  Rocket,
  Sun,
  Moon,
  Target,
  Crown,
  Clock,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Lock,
  Search,
  CheckCircle2,
  X,
  Share2,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { Badge, BadgeCategory, BadgeRarity, UserStats } from '../types';

interface BadgeShowcaseProps {
  userStats: UserStats;
  badges: Badge[];
  onOpenFocusModal: () => void;
  onOpenGoalTab?: () => void;
  onOpenStreakTab?: () => void;
}

// Icon mapper helper
export const renderBadgeIcon = (iconName: string, className: string = 'w-6 h-6') => {
  switch (iconName) {
    case 'Rocket':
      return <Rocket className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Sun':
      return <Sun className={className} />;
    case 'Moon':
      return <Moon className={className} />;
    case 'Target':
      return <Target className={className} />;
    case 'Crown':
      return <Crown className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    default:
      return <Trophy className={className} />;
  }
};

export const BadgeShowcase: React.FC<BadgeShowcaseProps> = ({
  userStats,
  badges,
  onOpenFocusModal,
  onOpenGoalTab,
  onOpenStreakTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRarity, setSelectedRarity] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  // Statistics
  const unlockedCount = badges.filter((b) => b.isUnlocked).length;
  const totalBadges = badges.length;
  const completionPercentage = Math.round((unlockedCount / totalBadges) * 100);
  const legendaryCount = badges.filter((b) => b.rarity === 'Legendary' && b.isUnlocked).length;
  const epicCount = badges.filter((b) => b.rarity === 'Epic' && b.isUnlocked).length;
  const totalXpEarned = badges
    .filter((b) => b.isUnlocked)
    .reduce((acc, b) => acc + (b.xpReward || 100), 0);

  // Filtering
  const filteredBadges = badges.filter((badge) => {
    // Category filter
    if (selectedCategory !== 'all' && badge.category !== selectedCategory) return false;
    // Rarity filter
    if (selectedRarity !== 'all' && badge.rarity !== selectedRarity) return false;
    // Status filter
    if (statusFilter === 'unlocked' && !badge.isUnlocked) return false;
    if (statusFilter === 'locked' && badge.isUnlocked) return false;
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = badge.title.toLowerCase().includes(q);
      const matchDesc = badge.description.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });

  // Rarity styling helpers
  const getRarityBadgeStyle = (rarity?: BadgeRarity, isUnlocked?: boolean) => {
    if (!isUnlocked) {
      return {
        cardBg: 'bg-slate-50 border-slate-200 text-slate-400 opacity-75',
        iconBg: 'bg-slate-200 text-slate-400 border-slate-300',
        rarityTag: 'bg-slate-200 text-slate-600 border-slate-300',
      };
    }
    switch (rarity) {
      case 'Legendary':
        return {
          cardBg: 'bg-gradient-to-br from-amber-50 via-amber-100/40 to-yellow-50 border-amber-300 shadow-md ring-1 ring-amber-400/30',
          iconBg: 'bg-gradient-to-br from-amber-400 to-yellow-500 text-white border-amber-300 shadow-sm animate-pulse-slow',
          rarityTag: 'bg-amber-100 text-amber-800 border-amber-300 font-bold',
        };
      case 'Epic':
        return {
          cardBg: 'bg-gradient-to-br from-purple-50 via-indigo-50/50 to-purple-100/30 border-purple-200 shadow-xs',
          iconBg: 'bg-purple-600 text-white border-purple-300 shadow-2xs',
          rarityTag: 'bg-purple-100 text-purple-700 border-purple-200 font-bold',
        };
      case 'Rare':
        return {
          cardBg: 'bg-gradient-to-br from-blue-50 to-sky-50/50 border-blue-200 shadow-2xs',
          iconBg: 'bg-blue-600 text-white border-blue-200 shadow-2xs',
          rarityTag: 'bg-blue-100 text-blue-700 border-blue-200 font-semibold',
        };
      default: // Common
        return {
          cardBg: 'bg-white border-slate-200 shadow-2xs hover:border-blue-300',
          iconBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
          rarityTag: 'bg-slate-100 text-slate-700 border-slate-200 font-medium',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Achievement Overview */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border border-slate-700 rounded-xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-600/10 to-transparent pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
              <Trophy className="w-4 h-4 text-amber-400" /> Hệ Thống Thành Tích StudyPulse
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Bộ Bộ Tập Huy Hiệu Tri Thức
            </h2>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Mở khóa các biểu tượng vinh danh học thuật dựa trên chuỗi học liên tục (Streak), các phiên đếm giờ Pomodoro chuyên sâu và kỷ lục học tập của bạn!
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto shrink-0">
            <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Đã Mở Khóa</span>
              <div className="text-xl font-bold text-white font-mono mt-0.5">
                {unlockedCount} / {totalBadges}
              </div>
              <span className="text-[10px] text-emerald-400 font-medium">{completionPercentage}% hoàn thành</span>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Thành Tích Hiếm</span>
              <div className="text-xl font-bold text-amber-400 font-mono mt-0.5">
                {legendaryCount + epicCount}
              </div>
              <span className="text-[10px] text-amber-300 font-medium">{legendaryCount} Huyền Thoại</span>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Tổng XP Huy Hiệu</span>
              <div className="text-xl font-bold text-purple-400 font-mono mt-0.5">
                +{totalXpEarned}
              </div>
              <span className="text-[10px] text-purple-300 font-medium">XP Tích Lũy</span>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Cấp Học Giả</span>
              <div className="text-xl font-bold text-blue-400 font-mono mt-0.5">
                Lv.{userStats.level}
              </div>
              <span className="text-[10px] text-blue-300 font-medium">{userStats.xp}/600 XP</span>
            </div>
          </div>
        </div>

        {/* Global Badge Completion Progress Bar */}
        <div className="mt-6 pt-4 border-t border-slate-700/80">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5 font-medium">
            <span>Tiến Độ Sưu Tầm Huy Hiệu Toàn Hệ Thống</span>
            <span className="font-mono text-emerald-400">{unlockedCount} trên {totalBadges} Huy Hiệu</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700">
            <div
              className="bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400 h-2.5 rounded-full transition-all duration-700"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
        {/* Top Controls: Search & Status */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Tìm kiếm huy hiệu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md border border-slate-200 text-xs w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`flex-1 sm:flex-none px-3 py-1 rounded font-semibold transition-all ${
                statusFilter === 'all' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất Cả ({badges.length})
            </button>
            <button
              onClick={() => setStatusFilter('unlocked')}
              className={`flex-1 sm:flex-none px-3 py-1 rounded font-semibold transition-all ${
                statusFilter === 'unlocked' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đã Mở Khóa ({unlockedCount})
            </button>
            <button
              onClick={() => setStatusFilter('locked')}
              className={`flex-1 sm:flex-none px-3 py-1 rounded font-semibold transition-all ${
                statusFilter === 'locked' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chưa Mở Khóa ({totalBadges - unlockedCount})
            </button>
          </div>
        </div>

        {/* Category & Rarity Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-slate-400 font-semibold mr-1 hidden sm:inline">Phân Loại:</span>
            {[
              { id: 'all', label: 'Tất Cả Loạis' },
              { id: 'streak', label: '🔥 Streak & Bền Bỉ' },
              { id: 'session', label: '⚡ Deep Work & Session' },
              { id: 'milestone', label: '🎯 Cột Mốc & XP' },
              { id: 'time', label: '⏱️ Thời Gian Học' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Rarity Selector */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 font-semibold mr-1 hidden sm:inline">Độ Hiếm:</span>
            {['all', 'Common', 'Rare', 'Epic', 'Legendary'].map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRarity(r)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all ${
                  selectedRarity === r
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                {r === 'all' ? 'Tất cả' : r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Badge Grid Display */}
      {filteredBadges.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-slate-500">
          <Lock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-800">Không tìm thấy huy hiệu phù hợp</h4>
          <p className="text-xs text-slate-500 mt-1">Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc phân loại.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredBadges.map((badge) => {
            const styles = getRarityBadgeStyle(badge.rarity, badge.isUnlocked);
            const progressVal = badge.progress || 0;
            const maxVal = badge.maxProgress || 1;
            const progressPercent = Math.min(100, Math.round((progressVal / maxVal) * 100));

            return (
              <div
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                className={`rounded-lg p-4 border flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-md relative overflow-hidden group ${styles.cardBg}`}
              >
                {/* Rarity & Status Top Bar */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider ${styles.rarityTag}`}>
                    {badge.rarity || 'Common'}
                  </span>
                  {badge.isUnlocked ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Đã nhận
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded border border-slate-300">
                      <Lock className="w-3 h-3 text-slate-400" /> Chưa mở
                    </span>
                  )}
                </div>

                {/* Badge Artwork & Title */}
                <div className="flex flex-col items-center text-center my-2">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 border ${styles.iconBg}`}
                  >
                    {renderBadgeIcon(badge.icon, 'w-7 h-7')}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                {/* Bottom Progress & XP Reward */}
                <div className="mt-4 pt-3 border-t border-slate-200/60 space-y-2">
                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1 font-mono">
                      <span>Tiến độ</span>
                      <span className="font-semibold text-slate-700">
                        {badge.isUnlocked ? `${maxVal}/${maxVal}` : `${progressVal}/${maxVal}`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          badge.isUnlocked ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${badge.isUnlocked ? 100 : progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* XP Reward & Date */}
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded">
                      +{badge.xpReward || 100} XP
                    </span>
                    {badge.unlockedAt && (
                      <span className="text-slate-400 font-mono">
                        {badge.unlockedAt}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal for Selected Badge */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl relative overflow-hidden text-slate-800">
            {/* Close button */}
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 p-2 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Badge Display */}
            <div className="flex flex-col items-center text-center pt-2 pb-4 border-b border-slate-100">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center mb-3 border shadow-md ${
                  selectedBadge.isUnlocked
                    ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-white border-amber-300'
                    : 'bg-slate-100 text-slate-400 border-slate-300'
                }`}
              >
                {renderBadgeIcon(selectedBadge.icon, 'w-10 h-10')}
              </div>

              <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded mb-2">
                Huy Hiệu {selectedBadge.rarity || 'Common'} • +{selectedBadge.xpReward || 100} XP
              </span>

              <h3 className="text-xl font-bold text-slate-900">{selectedBadge.title}</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-sm leading-relaxed">
                {selectedBadge.description}
              </p>
            </div>

            {/* Detail Stats */}
            <div className="py-4 space-y-3">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Trạng Thái:</span>
                  <span className={`font-bold ${selectedBadge.isUnlocked ? 'text-emerald-600' : 'text-slate-600'}`}>
                    {selectedBadge.isUnlocked ? '✓ Đã sở hữu' : '🔒 Đang khóa'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Tiến độ chinh phục:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {selectedBadge.isUnlocked
                      ? `${selectedBadge.maxProgress || 1} / ${selectedBadge.maxProgress || 1}`
                      : `${selectedBadge.progress || 0} / ${selectedBadge.maxProgress || 1}`}
                  </span>
                </div>

                {selectedBadge.unlockedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Ngày nhận huy hiệu:</span>
                    <span className="font-mono text-slate-700">{selectedBadge.unlockedAt}</span>
                  </div>
                )}
              </div>

              {/* Action Hint / Recommendation */}
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-blue-900 mb-0.5">Chiến thuật mở khóa nhanh:</h5>
                  <p className="text-blue-800 leading-relaxed text-[11px]">
                    {selectedBadge.id.includes('early') || selectedBadge.id === 'badge-5'
                      ? 'Hoàn thành 1 phiên Pomodoro tập trung trước 08:00 sáng mai.'
                      : selectedBadge.id.includes('night') || selectedBadge.id === 'badge-6'
                      ? 'Kích hoạt đồng hồ bấm giờ đếm khoảng thời gian sau 22:00 đêm.'
                      : selectedBadge.id.includes('streak') || selectedBadge.id === 'badge-3' || selectedBadge.id === 'badge-8'
                      ? 'Duy trì học tập mỗi ngày ít nhất 30 phút để nâng cao chuỗi GitHub Streak.'
                      : 'Hoàn thành các mục tiêu học tập daily goals và tích lũy phiên Pomodoro.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal CTAs */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedBadge(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-semibold transition-all"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  setSelectedBadge(null);
                  onOpenFocusModal();
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4 text-white" /> Vào Phiên Học Ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
