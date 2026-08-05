import React, { useState } from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Coffee,
  Brain,
  Quote,
} from 'lucide-react';
import { ReminderSetting, ReminderType } from '../types';
import { playNotificationTone } from '../utils/audio';

interface SmartNotificationsProps {
  reminders: ReminderSetting[];
  onToggleReminder: (id: string) => void;
  onAddReminder: (reminder: Omit<ReminderSetting, 'id'>) => void;
  onDeleteReminder: (id: string) => void;
  soundEnabled: boolean;
}

export const SmartNotifications: React.FC<SmartNotificationsProps> = ({
  reminders,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
  soundEnabled,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [testBanner, setTestBanner] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [type, setType] = useState<ReminderType>('study');
  const [message, setMessage] = useState('');
  const [soundAlert, setSoundAlert] = useState(true);

  const daysList = [
    { label: 'CN', val: 0 },
    { label: 'T2', val: 1 },
    { label: 'T3', val: 2 },
    { label: 'T4', val: 3 },
    { label: 'T5', val: 4 },
    { label: 'T6', val: 5 },
    { label: 'T7', val: 6 },
  ];
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);

  const toggleDay = (dayVal: number) => {
    if (selectedDays.includes(dayVal)) {
      setSelectedDays(selectedDays.filter((d) => d !== dayVal));
    } else {
      setSelectedDays([...selectedDays, dayVal]);
    }
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    onAddReminder({
      title: title.trim(),
      time,
      daysOfWeek: selectedDays,
      enabled: true,
      soundAlert,
      type,
      message: message.trim(),
    });

    setTitle('');
    setMessage('');
    setShowAddModal(false);
  };

  const handleTestAlert = (rem: ReminderSetting) => {
    if (soundEnabled && rem.soundAlert) {
      playNotificationTone();
    }
    setTestBanner(`🔔 [THÔNG BÁO THỬ NGHIỆM] ${rem.title}: "${rem.message}"`);
    setTimeout(() => setTestBanner(null), 5000);
  };

  const getTypeBadgeClass = (t: ReminderType) => {
    switch (t) {
      case 'study':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'break':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'review':
        return 'bg-purple-50 border-purple-200 text-purple-700';
      case 'motivation':
        return 'bg-amber-50 border-amber-200 text-amber-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Test Notification Banner Pop-up */}
      {testBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg shadow-md flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-emerald-600 animate-ring" />
            <span className="text-xs font-semibold">{testBanner}</span>
          </div>
          <button onClick={() => setTestBanner(null)} className="text-xs text-emerald-700 hover:underline font-bold">
            Đóng
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-6 h-6 text-blue-600" /> Hệ Thống Thông Báo Nhắc Nhở Thông Minh
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Tự động nhắc nhở lịch học, các phiên Spaced Repetition ôn tập ngắt quãng và thời gian nghỉ ngơi khoa học.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md text-xs shadow-xs transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4 text-white" /> Thêm Khung Giờ Nhắc Nhở
          </button>
        </div>
      </div>

      {/* Motivational Quote Card */}
      <div className="bg-gradient-to-r from-amber-50/80 via-white to-blue-50/50 border border-amber-200/80 rounded-lg p-5 shadow-2xs flex items-start gap-4">
        <div className="p-3 bg-amber-100 text-amber-700 rounded-lg border border-amber-200 shrink-0">
          <Quote className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider">Thông Điệp Động Lực Học Tập Hôm Nay</h4>
          <p className="text-sm font-medium text-slate-800 mt-1 italic">
            "Sự khác biệt giữa người thành công và những người khác không phải là sự thiếu hụt sức mạnh, hay thiếu hụt kiến thức, mà là sự thiếu hụt ý chí duy trì đều đặn."
          </p>
        </div>
      </div>

      {/* Reminders List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reminders.map((rem) => (
          <div
            key={rem.id}
            className={`bg-white border rounded-lg p-5 transition-all shadow-2xs flex flex-col justify-between ${
              rem.enabled ? 'border-slate-200 hover:border-blue-300' : 'border-slate-200 opacity-60 bg-slate-50/50'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded border ${getTypeBadgeClass(
                    rem.type
                  )}`}
                >
                  {rem.type === 'study'
                    ? 'Học Tập'
                    : rem.type === 'break'
                    ? 'Nghỉ Ngơi'
                    : rem.type === 'review'
                    ? 'Ôn Tập Spaced'
                    : 'Động Lực'}
                </span>

                {/* Time Display */}
                <span className="font-mono text-base font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                  {rem.time}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 mt-2">{rem.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{rem.message}</p>

              {/* Days breakdown */}
              <div className="flex items-center gap-1.5 mt-3">
                {daysList.map((d) => {
                  const isSelected = rem.daysOfWeek.includes(d.val);
                  return (
                    <span
                      key={d.val}
                      className={`w-6 h-6 rounded text-[10px] font-mono flex items-center justify-center font-bold ${
                        isSelected
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {d.label}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions & Toggle Switch */}
            <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-100 text-xs">
              <button
                onClick={() => handleTestAlert(rem)}
                className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1 font-medium"
                title="Bấm để thử nghiệm âm thanh & thông báo"
              >
                <Volume2 className="w-3.5 h-3.5" /> Thử Nhắc Nhở
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onDeleteReminder(rem.id)}
                  className="text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* Toggle Switch */}
                <button
                  onClick={() => onToggleReminder(rem.id)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                    rem.enabled ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                      rem.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl relative animate-fadeIn text-slate-800">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" /> Tạo Khung Giờ Nhắc Nhở Mới
            </h3>

            <form onSubmit={handleCreateReminder} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Tiêu đề thông báo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Ôn tập lại từ vựng IELTS buổi chiều"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Thời gian nhắc nhở</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 font-mono focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phân loại</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ReminderType)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    <option value="study">Học Tập</option>
                    <option value="break">Nghỉ Ngơi</option>
                    <option value="review">Ôn Tập Spaced Repetition</option>
                    <option value="motivation">Động Lực</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Lặp lại các ngày trong tuần</label>
                <div className="flex gap-1.5">
                  {daysList.map((d) => (
                    <button
                      key={d.val}
                      type="button"
                      onClick={() => toggleDay(d.val)}
                      className={`flex-1 py-2 rounded-md text-xs font-bold font-mono transition-all ${
                        selectedDays.includes(d.val)
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nội dung câu thông báo *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Ví dụ: Đã đến giờ 30 phút Active Recall! Bật Pomodoro để hoàn thành mục tiêu ngay."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white text-xs resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="sound"
                  checked={soundAlert}
                  onChange={(e) => setSoundAlert(e.target.checked)}
                  className="accent-blue-600 rounded"
                />
                <label htmlFor="sound" className="text-slate-700 cursor-pointer">
                  Bật chuông báo âm thanh
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md shadow-xs"
                >
                  Tạo Nhắc Nhở
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
