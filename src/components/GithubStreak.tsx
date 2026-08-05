import React, { useState } from 'react';
import {
  Flame,
  Trophy,
  Zap,
  Calendar as CalendarIcon,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
  ChevronRight,
  Target,
} from 'lucide-react';
import { StreakDay, UserStats, Badge } from '../types';
import { renderBadgeIcon } from './BadgeShowcase';

interface GithubStreakProps {
  streakData: StreakDay[];
  userStats: UserStats;
  onOpenFocusModal: () => void;
  onOpenGoalTab: () => void;
  onOpenBadgeTab?: () => void;
}

export const GithubStreak: React.FC<GithubStreakProps> = ({
  streakData,
  userStats,
  onOpenFocusModal,
  onOpenGoalTab,
  onOpenBadgeTab,
}) => {
  const [hoveredDay, setHoveredDay] = useState<StreakDay | null>(null);
  const [filterYear, setFilterYear] = useState<string>('365');

  // Colors corresponding to intensity 0 to 4
  const intensityColors = [
    'bg-slate-100 border-slate-200 hover:border-slate-300', // 0 hours
    'bg-emerald-100 border-emerald-200 hover:border-emerald-300', // < 1h
    'bg-emerald-300 border-emerald-400 hover:border-emerald-500', // 1-2.5h
    'bg-emerald-500 border-emerald-600 hover:border-emerald-700', // 2.5-4.5h
    'bg-emerald-700 border-emerald-800 shadow-2xs', // 4.5h+
  ];

  // Group streak data into weeks (columns of 7 days)
  const sortedDays = [...streakData].sort((a, b) => a.date.localeCompare(b.date));
  
  // Display weeks based on filter
  const displayedDays = filterYear === '90' 
    ? sortedDays.slice(-90) 
    : filterYear === '180' 
      ? sortedDays.slice(-180) 
      : sortedDays;

  const weeks: StreakDay[][] = [];
  let currentWeek: StreakDay[] = [];

  displayedDays.forEach((day) => {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  // Calculate month labels for the top of heatmap
  const monthLabels: { name: string; weekIndex: number }[] = [];
  let lastMonth = '';
  weeks.forEach((week, wIdx) => {
    if (week.length > 0) {
      const month = new Date(week[0].date).toLocaleDateString('vi-VN', { month: 'short' });
      if (month !== lastMonth) {
        monthLabels.push({ name: month, weekIndex: wIdx });
        lastMonth = month;
      }
    }
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Streak Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 relative overflow-hidden group hover:border-orange-300 transition-all shadow-xs">
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Flame className="w-32 h-32 text-orange-500" />
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chuỗi Hiện Tại</span>
            <span className="p-2 rounded-md bg-orange-50 text-orange-600 border border-orange-200">
              <Flame className="w-5 h-5 fill-orange-500" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 font-mono">{userStats.currentStreak}</span>
            <span className="text-sm font-semibold text-orange-600">ngày</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-orange-500" /> Kỷ lục cao nhất: <strong className="text-slate-800">{userStats.longestStreak} ngày</strong>
          </p>
        </div>

        {/* Total Hours Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 relative overflow-hidden group hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng Giờ Học</span>
            <span className="p-2 rounded-md bg-blue-50 text-blue-600 border border-blue-200">
              <Clock className="w-5 h-5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 font-mono">{userStats.totalHoursStudied}</span>
            <span className="text-sm font-semibold text-blue-600">giờ</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Đã tích lũy từ <strong className="text-slate-800">365 ngày qua</strong>
          </p>
        </div>

        {/* Completed Goals Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 relative overflow-hidden group hover:border-emerald-300 transition-all shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mục Tiêu Hoàn Thành</span>
            <span className="p-2 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="w-5 h-5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 font-mono">{userStats.totalGoalsCompleted}</span>
            <span className="text-sm font-semibold text-emerald-600">nhiệm vụ</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Tỷ lệ hoàn thành trung bình <strong className="text-emerald-600 font-semibold">88%</strong>
          </p>
        </div>

        {/* Level & XP Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 relative overflow-hidden group hover:border-purple-300 transition-all shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cấp Độ Học Giả</span>
            <span className="p-2 rounded-md bg-purple-50 text-purple-700 border border-purple-200 font-bold font-mono text-sm">
              Lv.{userStats.level}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">Cấp {userStats.level}</span>
            <span className="text-xs font-medium text-purple-700">{userStats.xp}/600 XP</span>
          </div>
          {/* XP Progress bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden border border-slate-200">
            <div
              className="bg-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(userStats.xp / 600) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main GitHub Contribution Grid Matrix */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-blue-600" /> Matrix Chuỗi Học Tập GitHub (365 Ngày)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Mỗi ô thể hiện cường độ và tổng thời gian học tập trong ngày. Duy trì màu xanh để không đứt chuỗi!
            </p>
          </div>

          {/* Timeframe Filter Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-md border border-slate-200 self-start sm:self-auto">
            <button
              onClick={() => setFilterYear('90')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                filterYear === '90' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3 Tháng
            </button>
            <button
              onClick={() => setFilterYear('180')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                filterYear === '180' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 Tháng
            </button>
            <button
              onClick={() => setFilterYear('365')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                filterYear === '365' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1 Năm (365D)
            </button>
          </div>
        </div>

        {/* Heatmap Grid Wrapper */}
        <div className="mt-6 overflow-x-auto pb-2 custom-scrollbar">
          {/* Month labels header */}
          <div className="flex gap-1 min-w-[700px] mb-2 pl-8 text-[11px] font-mono text-slate-500">
            {monthLabels.map((m, idx) => (
              <span key={idx} style={{ marginLeft: `${m.weekIndex * 15}px` }} className="absolute">
                {m.name}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5 min-w-[700px] pt-4">
            {/* Days of week labels */}
            <div className="flex flex-col justify-between text-[10px] font-mono text-slate-400 pr-2 py-0.5 select-none">
              <span>T2</span>
              <span>T4</span>
              <span>T6</span>
              <span>CN</span>
            </div>

            {/* Weeks Columns */}
            <div className="flex gap-1.5">
              {weeks.map((week, wIndex) => (
                <div key={wIndex} className="flex flex-col gap-1.5">
                  {week.map((day) => {
                    return (
                      <div
                        key={day.date}
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={`w-3.5 h-3.5 rounded-[2px] border transition-all cursor-pointer ${
                          intensityColors[day.intensity]
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend & Hover Details Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
            {/* Hover Tooltip Box */}
            <div className="min-h-[28px] flex items-center gap-2">
              {hoveredDay ? (
                <div className="flex items-center gap-3 bg-slate-900 text-white border border-slate-800 px-3 py-1 rounded-md shadow-md animate-fadeIn">
                  <span className="font-mono text-emerald-400 font-semibold">{hoveredDay.date}</span>
                  <span>•</span>
                  <span className="font-bold text-white">{hoveredDay.studyMinutes} phút ({(hoveredDay.studyMinutes / 60).toFixed(1)}h)</span>
                  <span>•</span>
                  <span className="text-orange-300">{hoveredDay.goalsCompleted} mục tiêu</span>
                  <span>•</span>
                  <span className="text-blue-300">Tập trung: {hoveredDay.focusScore}%</span>
                </div>
              ) : (
                <span className="text-slate-400 italic flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" /> Di chuột vào từng ô vuông để xem chi tiết thời gian học mỗi ngày.
                </span>
              )}
            </div>

            {/* Color Legend */}
            <div className="flex items-center gap-2 select-none">
              <span className="text-[11px] text-slate-400">Ít học</span>
              <div className="flex gap-1">
                <div className="w-3 h-3 rounded-[2px] bg-slate-100 border border-slate-200" title="0h" />
                <div className="w-3 h-3 rounded-[2px] bg-emerald-100 border border-emerald-200" title="< 1h" />
                <div className="w-3 h-3 rounded-[2px] bg-emerald-300 border border-emerald-400" title="1-2.5h" />
                <div className="w-3 h-3 rounded-[2px] bg-emerald-500 border border-emerald-600" title="2.5-4.5h" />
                <div className="w-3 h-3 rounded-[2px] bg-emerald-700 border border-emerald-800" title="> 4.5h" />
              </div>
              <span className="text-[11px] text-slate-400">Học nhiều</span>
            </div>
          </div>
        </div>
      </div>

      {/* Badges & Achievements Section */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" /> Huy Hiệu & Thành Tích Học Tập
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              Đã mở khóa: <strong className="text-emerald-600 font-bold">{userStats.badges.filter((b) => b.isUnlocked).length}/{userStats.badges.length}</strong>
            </span>
            {onOpenBadgeTab && (
              <button
                onClick={onOpenBadgeTab}
                className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-1"
              >
                Xem tất cả <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {userStats.badges.slice(0, 6).map((badge) => (
            <div
              key={badge.id}
              onClick={onOpenBadgeTab}
              className={`p-3.5 rounded-lg border flex flex-col items-center text-center transition-all cursor-pointer hover:shadow-xs ${
                badge.isUnlocked
                  ? 'bg-gradient-to-br from-amber-50/50 to-orange-50/40 border-amber-200'
                  : 'bg-slate-50 border-slate-200 opacity-60 grayscale'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center mb-2.5 ${
                  badge.isUnlocked
                    ? 'bg-amber-100 text-amber-700 border border-amber-300'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                {renderBadgeIcon(badge.icon, 'w-5.5 h-5.5')}
              </div>
              <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{badge.title}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{badge.description}</p>
              {badge.isUnlocked ? (
                <span className="mt-2 text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-semibold">
                  Đã nhận
                </span>
              ) : (
                <span className="mt-2 text-[9px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                  {badge.progress || 0}/{badge.maxProgress || 1}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action CTA Row */}
      <div className="bg-gradient-to-r from-blue-50 via-white to-slate-50 border border-blue-200/80 rounded-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Sẵn sàng nâng cao hiệu suất hôm nay?</h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Thiết lập mục tiêu ngày hoặc kích hoạt chế độ Pomodoro để duy trì chuỗi Streak ấn tượng!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={onOpenGoalTab}
            className="flex-1 sm:flex-initial px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-md text-xs font-semibold transition-all shadow-2xs"
          >
            Quản Lý Mục Tiêu
          </button>
          <button
            onClick={onOpenFocusModal}
            className="flex-1 sm:flex-initial px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5"
          >
            <Clock className="w-4 h-4 text-white" /> Đếm Giờ Chuyên Sâu
          </button>
        </div>
      </div>
    </div>
  );
};
