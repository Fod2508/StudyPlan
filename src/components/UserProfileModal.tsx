import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Camera,
  Globe,
  User as UserIcon,
  CheckCircle2,
  Clock,
  Sparkles,
  Save,
  RotateCcw,
  ShieldCheck,
  Target,
  FileText,
  Mail,
  Upload,
} from 'lucide-react';
import { UserProfile } from '../types';
import { auth, updateProfile, type User } from '../firebase';
import { clearAllSampleData } from '../utils/storage';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile) => void;
  currentUser: User | null;
}

// Preset avatars for quick pick
const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
];

// Timezone options
export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Ho_Chi_Minh', label: 'Việt Nam (UTC+07:00 - Asia/Ho_Chi_Minh)' },
  { value: 'Asia/Bangkok', label: 'Thái Lan / Băng Cốc (UTC+07:00 - Asia/Bangkok)' },
  { value: 'Asia/Singapore', label: 'Singapore (UTC+08:00 - Asia/Singapore)' },
  { value: 'Asia/Tokyo', label: 'Nhật Bản / Tokyo (UTC+09:00 - Asia/Tokyo)' },
  { value: 'Asia/Seoul', label: 'Hàn Quốc / Seoul (UTC+09:00 - Asia/Seoul)' },
  { value: 'Europe/London', label: 'Anh / Luân Đôn (UTC+00:00 - Europe/London)' },
  { value: 'Europe/Paris', label: 'Pháp / Paris (UTC+01:00 - Europe/Paris)' },
  { value: 'America/New_York', label: 'Mỹ / New York (UTC-05:00 - America/New_York)' },
  { value: 'America/Los_Angeles', label: 'Mỹ / Los Angeles (UTC-08:00 - America/Los_Angeles)' },
  { value: 'Australia/Sydney', label: 'Úc / Sydney (UTC+10:00 - Australia/Sydney)' },
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  currentUser,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(currentUser?.email || profile.email);
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.photoURL || profile.avatarUrl);
  const [timezone, setTimezone] = useState(profile.timezone || 'Asia/Ho_Chi_Minh');
  const [studyBio, setStudyBio] = useState(profile.studyBio || '');
  const [targetDailyHours, setTargetDailyHours] = useState(profile.targetDailyHours || 3.5);

  const [currentTimeStr, setCurrentTimeStr] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with current user if auth status changed
  useEffect(() => {
    if (currentUser) {
      if (currentUser.displayName) setDisplayName(currentUser.displayName);
      if (currentUser.email) setEmail(currentUser.email);
      if (currentUser.photoURL) setAvatarUrl(currentUser.photoURL);
    }
  }, [currentUser]);

  // Update real-time formatted clock based on chosen timezone
  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('vi-VN', {
          timeZone: timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          weekday: 'long',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }).format(now);
        setCurrentTimeStr(formatted);
      } catch (e) {
        setCurrentTimeStr(new Date().toLocaleTimeString('vi-VN'));
      }
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [timezone]);

  if (!isOpen) return null;

  // Handle avatar file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Kích thước file quá lớn (tối đa 5MB). Vui lòng chọn ảnh nhỏ hơn.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updated: UserProfile = {
      displayName: displayName.trim() || 'Học Viên',
      email: email.trim(),
      avatarUrl,
      timezone,
      studyBio,
      targetDailyHours,
    };

    // If Firebase user logged in, update Firebase profile
    if (currentUser) {
      try {
        await updateProfile(currentUser, {
          displayName: updated.displayName,
          photoURL: avatarUrl.startsWith('data:') ? undefined : avatarUrl, // Firebase prefers external image URLs
        });
      } catch (err) {
        console.warn('Cập nhật Firebase photo URL chưa đồng bộ:', err);
      }
    }

    onSaveProfile(updated);
    setIsSaving(false);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative my-auto animate-fadeIn text-slate-800 space-y-5">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <UserIcon className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Hồ Sơ Học Viên & Múi Giờ</h3>
              <p className="text-xs text-slate-500">
                Tùy chỉnh ảnh đại diện, múi giờ học tập & thông tin cá nhân
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          {/* Avatar Upload Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative group shrink-0">
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-20 h-20 rounded-full object-cover border-2 border-blue-500 shadow-md bg-white"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                title="Tải ảnh mới từ máy tính"
              >
                <Camera className="w-6 h-6" />
              </button>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 bg-blue-600 text-white rounded-full cursor-pointer hover:bg-blue-700 shadow-xs border border-white"
                title="Tải ảnh custom từ thiết bị"
              >
                <Upload className="w-3.5 h-3.5" />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <div className="space-y-2 text-center sm:text-left flex-1">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Ảnh Đại Diện Custom</h4>
                <p className="text-[11px] text-slate-500">
                  Tải lên hình ảnh tùy chọn từ máy tính hoặc chọn avatar mẫu dưới đây:
                </p>
              </div>

              {/* Preset Avatars Bar */}
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                {PRESET_AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatarUrl(url)}
                    className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-transform hover:scale-105 ${
                      avatarUrl === url ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200'
                    }`}
                  >
                    <img src={url} alt={`preset-${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Timezone Selection Section */}
          <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-blue-600" />
                Múi Giờ Học Tập (Study Timezone) *
              </label>
              <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-mono font-bold">
                Live Clock
              </span>
            </div>

            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-600 shadow-2xs"
            >
              {TIMEZONE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 text-blue-900 bg-white/80 p-2 rounded-lg border border-blue-100 text-[11px]">
              <Clock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Thời gian hiện tại ở múi giờ chọn: <strong className="font-mono text-blue-700">{currentTimeStr}</strong>
              </span>
            </div>
          </div>

          {/* User Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tên Hiển Thị *</label>
              <div className="relative">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Nhập tên của bạn"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <UserIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Học Viên</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mục Tiêu Giờ Học / Ngày (Hours)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  value={targetDailyHours}
                  onChange={(e) => setTargetDailyHours(parseFloat(e.target.value) || 2)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <Target className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4">
              {currentUser ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 w-full">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Đã kết nối Firebase Account
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200 w-full">
                  Chưa đăng nhập Firebase (Lưu Local)
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Châm Ngôn & Tiểu Sử Học Tập</label>
            <div className="relative">
              <textarea
                value={studyBio}
                onChange={(e) => setStudyBio(e.target.value)}
                placeholder="Viết một câu châm ngôn ngắn để truyền cảm hứng học tập mỗi ngày..."
                rows={2}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white resize-none"
              />
            </div>
          </div>

          {/* Success Toast */}
          {showToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Đã lưu hồ sơ cá nhân & múi giờ học tập thành công!</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bạn có chắc chắn muốn xóa tất cả dữ liệu mẫu và đặt lại ứng dụng về trạng thái sạch?')) {
                  clearAllSampleData();
                  window.location.reload();
                }
              }}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium rounded-lg text-[11px] border border-rose-200 transition-colors flex items-center gap-1"
              title="Xóa dữ liệu mẫu ban đầu để bắt đầu danh sách học tập mới hoàn toàn"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Xóa Dữ Liệu Mẫu
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors"
              >
                Hủy
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 active:scale-95"
              >
                {isSaving ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Lưu Hồ Sơ Cá Nhân
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};
