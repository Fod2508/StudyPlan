import React, { useState } from 'react';
import {
  Flame,
  Clock,
  Bell,
  Sparkles,
  BarChart3,
  CheckCircle2,
  Calendar,
  Compass,
  FolderSync,
  Volume2,
  VolumeX,
  Award,
  Radio,
  Layers,
  Mail,
  UserCheck,
  LogIn,
} from 'lucide-react';
import { ReminderSetting, UserStats, UserProfile } from '../types';
import type { User } from '../firebase';
import { Globe, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userStats: UserStats;
  reminders: ReminderSetting[];
  onOpenFocusModal: () => void;
  googleConnected: boolean;
  onToggleGoogleConnect: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  onOpenSubjectManager?: () => void;
  onOpenEmailModal?: () => void;
  currentUser?: User | null;
  onOpenAuthModal?: () => void;
  userProfile?: UserProfile;
  onOpenProfileModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  userStats,
  reminders,
  onOpenFocusModal,
  googleConnected,
  onToggleGoogleConnect,
  soundEnabled,
  setSoundEnabled,
  onOpenSubjectManager,
  onOpenEmailModal,
  currentUser,
  onOpenAuthModal,
  userProfile,
  onOpenProfileModal,
}) => {
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const activeRemindersCount = reminders.filter((r) => r.enabled).length;
  const unlockedBadgesCount = userStats.badges?.filter((b) => b.isUnlocked).length || 0;

  const navItems = [
    { id: 'goals', label: 'Mục Tiêu & Kế Hoạch', icon: CheckCircle2 },
    { id: 'streak', label: 'Tổng Quan & Streak', icon: Flame },
    { id: 'studyroom', label: 'Phòng Học Ảo', icon: Radio },
    { id: 'badges', label: 'Huy Hiệu & Analytics', icon: Award, badge: unlockedBadgesCount },
    { id: 'ai', label: 'Trợ Lý AI & Tiện Ích', icon: Compass },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Row */}
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 shadow-xs flex items-center justify-center text-white shrink-0">
              <Flame className="w-5 h-5 fill-white text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  StudyPulse <span className="text-blue-600 text-[10px] px-2 py-0.5 bg-blue-50 border border-blue-200 rounded-full font-mono font-bold">PRO</span>
                </h1>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Quản lý học tập chuyên sâu & Tối ưu lộ trình tri thức
              </p>
            </div>
          </div>

          {/* Right Action Widgets */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Streak Counter Pill */}
            <div
              onClick={() => setActiveTab('streak')}
              className="cursor-pointer flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200/80 text-orange-700 px-2.5 py-1 rounded-full text-xs font-semibold transition-all shadow-2xs shrink-0"
              title="Chuỗi ngày học liên tục!"
            >
              <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
              <span>{userStats.currentStreak} ngày streak</span>
            </div>

            {/* Badges Pill */}
            <div
              onClick={() => setActiveTab('badges')}
              className="cursor-pointer hidden sm:flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-800 px-2.5 py-1 rounded-full text-xs font-semibold transition-all shadow-2xs shrink-0"
              title="Xem bộ sưu tập huy hiệu thành tích!"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Lv.{userStats.level} ({unlockedBadgesCount} Huy Hiệu)</span>
            </div>

            {/* Quick Focus Button */}
            <button
              onClick={onOpenFocusModal}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shadow-2xs shrink-0 active:scale-95"
            >
              <Clock className="w-3.5 h-3.5 text-white" />
              <span className="hidden md:inline">Vào Phiên Học</span>
            </button>

            {/* Subject Manager Button */}
            {onOpenSubjectManager && (
              <button
                onClick={onOpenSubjectManager}
                className="flex items-center gap-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0"
                title="Quản lý danh sách môn học / chủ đề"
              >
                <Layers className="w-3.5 h-3.5 text-purple-600" />
                <span className="hidden lg:inline">Môn Học</span>
              </button>
            )}

            {/* Weekly Email Report Simulation Button */}
            {onOpenEmailModal && (
              <button
                onClick={onOpenEmailModal}
                className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0"
                title="Mô phỏng gửi Báo Cáo Email tổng kết tuần"
              >
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden lg:inline">Báo Cáo Email</span>
              </button>
            )}

            {/* User Profile & Timezone Badge Button */}
            {onOpenProfileModal && (
              <button
                onClick={onOpenProfileModal}
                className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 px-2 py-1 rounded-full text-xs font-medium text-slate-800 transition-all shrink-0 group shadow-2xs"
                title="Cài đặt Hồ Sơ Cá Nhân & Múi Giờ Học Tập"
              >
                <div className="relative shrink-0">
                  <img
                    src={userProfile?.avatarUrl || currentUser?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt="User Avatar"
                    className="w-5 h-5 rounded-full object-cover border border-blue-400"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 border border-white rounded-full" />
                </div>

                <div className="text-left hidden md:block leading-tight pr-1">
                  <div className="font-bold text-slate-900 text-[11px] truncate max-w-[90px]">
                    {userProfile?.displayName || currentUser?.displayName || 'Học Viên'}
                  </div>
                </div>
              </button>
            )}

            {/* Auth Button */}
            {onOpenAuthModal && (
              <button
                onClick={onOpenAuthModal}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all shrink-0 ${
                  currentUser
                    ? 'bg-amber-50 border-amber-200/80 text-amber-800 hover:bg-amber-100'
                    : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700 shadow-2xs'
                }`}
                title={currentUser ? `Đã đăng nhập: ${currentUser.email}` : 'Đăng nhập / Đăng ký tài khoản'}
              >
                {currentUser ? (
                  <>
                    {currentUser.photoURL ? (
                      <img src={currentUser.photoURL} className="w-3.5 h-3.5 rounded-full" alt="avatar" />
                    ) : (
                      <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                    )}
                    <span className="max-w-[80px] truncate hidden sm:inline">
                      {currentUser.displayName || currentUser.email?.split('@')[0] || 'Tài khoản'}
                    </span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5 text-white" />
                    <span>Đăng Nhập</span>
                  </>
                )}
              </button>
            )}

            {/* Google Sync Quick Indicator */}
            <button
              onClick={onToggleGoogleConnect}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-all ${
                googleConnected
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
              }`}
              title={googleConnected ? 'Google Ecosystem đã kết nối' : 'Kết nối Google Calendar & Drive'}
            >
              <FolderSync className={`w-3.5 h-3.5 ${googleConnected ? 'text-emerald-600 animate-spin-slow' : 'text-slate-500'}`} />
              <span className="hidden lg:inline">{googleConnected ? 'Google Active' : 'Sync Google'}</span>
            </button>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title={soundEnabled ? 'Âm thanh thông báo: Bật' : 'Âm thanh thông báo: Tắt'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            {/* Notifications Menu Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationMenu(!showNotificationMenu)}
                className="relative p-2 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {activeRemindersCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                )}
              </button>

              {/* Dropdown preview */}
              {showNotificationMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-lg shadow-xl p-4 z-50 text-slate-800 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                    <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-blue-600" /> Lịch Nhắc Nhở Đang Bật
                    </span>
                    <button
                      onClick={() => {
                        setShowNotificationMenu(false);
                        setActiveTab('reminders');
                      }}
                      className="text-blue-600 hover:underline text-[11px] font-semibold"
                    >
                      Quản lý tất cả
                    </button>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {reminders.filter((r) => r.enabled).length === 0 ? (
                      <p className="text-slate-400 italic text-center py-2">Không có lịch nhắc nào đang kích hoạt.</p>
                    ) : (
                      reminders
                        .filter((r) => r.enabled)
                        .map((r) => (
                          <div key={r.id} className="p-2 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between">
                            <div>
                              <p className="font-medium text-slate-800">{r.title}</p>
                              <p className="text-[10px] text-slate-500">{r.message}</p>
                            </div>
                            <span className="font-mono text-blue-700 font-bold bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[11px]">
                              {r.time}
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation Row */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2 border-t border-slate-200/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
