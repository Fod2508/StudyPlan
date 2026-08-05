import React, { useState } from 'react';
import {
  Mail,
  Send,
  X,
  CheckCircle2,
  Calendar,
  Clock,
  Flame,
  Award,
  Sparkles,
  Check,
  Bell,
  BarChart2,
  BookOpen,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { StreakDay, Subject, UserStats } from '../types';

interface WeeklyEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  streakData: StreakDay[];
  subjects: Subject[];
  userStats: UserStats;
}

export const WeeklyEmailModal: React.FC<WeeklyEmailModalProps> = ({
  isOpen,
  onClose,
  streakData,
  subjects,
  userStats,
}) => {
  const [recipientEmail, setRecipientEmail] = useState('nguyendang250805@gmail.com');
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [sendingState, setSendingState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [showToast, setShowToast] = useState(false);

  if (!isOpen) return null;

  // Calculate stats for current week
  const last7Days = [...streakData].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  const totalMinutesThisWeek = last7Days.reduce((acc, d) => acc + d.studyMinutes, 0);
  const totalHoursThisWeek = (totalMinutesThisWeek / 60).toFixed(1);
  const activeDaysThisWeek = last7Days.filter((d) => d.studyMinutes > 0).length;
  const avgFocusScore = Math.round(
    last7Days.reduce((acc, d) => acc + d.focusScore, 0) / (last7Days.length || 1)
  );

  const handleSendEmail = () => {
    if (sendingState === 'sending') return;
    setSendingState('sending');
    setTimeout(() => {
      setSendingState('sent');
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
      }, 4000);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl relative my-auto animate-fadeIn text-slate-800 space-y-5">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Mail className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Mô Phỏng Gửi Báo Cáo Email Tuần</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 border border-purple-200">
                  Automated Digest
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Xem trước & mô phỏng gửi báo cáo kết quả học tập tự động định kỳ qua Email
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

        {/* Configuration Bar */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Email nhận báo cáo *</label>
              <div className="relative">
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="nhapemail@domain.com"
                  className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-600"
                />
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
              </div>
            </div>

            <div className="flex items-center sm:justify-end pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSchedule}
                  onChange={(e) => setAutoSchedule(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-700 font-medium">
                  Tự động gửi vào <strong className="text-slate-900">20:00 Chủ Nhật</strong> hàng tuần
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* EMAIL PREVIEW CARD CONTAINER */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs px-1">
            <span className="font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Xem Trước Giao Diện Email Gửi Đến Hộp Thư
            </span>
            <span className="text-slate-400 font-mono text-[11px]">Subject: 📊 Tổng kết học tập tuần 31/2026</span>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-slate-50 p-3 sm:p-5 max-h-[380px] overflow-y-auto custom-scrollbar">
            {/* Mock HTML Email Structure */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-2xs space-y-5 max-w-xl mx-auto text-slate-800">
              
              {/* Email Banner Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm">
                    S
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm leading-tight">Study Planner Digest</h4>
                    <p className="text-[11px] text-slate-400">Báo cáo hiệu suất học tập tuần</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                  28/07 - 04/08/2026
                </span>
              </div>

              {/* Greeting */}
              <div>
                <h5 className="text-base font-bold text-slate-900 mb-1">
                  Xin chào học viên, 🎉
                </h5>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Dưới đây là tổng hợp kết quả học tập và rèn luyện của bạn trong tuần vừa qua. Bạn đã duy trì phong độ rất tốt!
                </p>
              </div>

              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-blue-50/70 border border-blue-100 p-3 rounded-xl text-center space-y-0.5">
                  <Clock className="w-4 h-4 text-blue-600 mx-auto" />
                  <div className="text-lg font-black text-blue-900 font-mono">{totalHoursThisWeek}h</div>
                  <div className="text-[10px] text-blue-700 font-medium">Tổng giờ học</div>
                </div>

                <div className="bg-amber-50/70 border border-amber-100 p-3 rounded-xl text-center space-y-0.5">
                  <Flame className="w-4 h-4 text-amber-600 mx-auto" />
                  <div className="text-lg font-black text-amber-900 font-mono">{userStats.streakDays} ngày</div>
                  <div className="text-[10px] text-amber-700 font-medium">Streak liên tục</div>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-100 p-3 rounded-xl text-center space-y-0.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                  <div className="text-lg font-black text-emerald-900 font-mono">{activeDaysThisWeek}/7</div>
                  <div className="text-[10px] text-emerald-700 font-medium">Ngày active</div>
                </div>

                <div className="bg-purple-50/70 border border-purple-100 p-3 rounded-xl text-center space-y-0.5">
                  <Award className="w-4 h-4 text-purple-600 mx-auto" />
                  <div className="text-lg font-black text-purple-900 font-mono">Lv.{userStats.level}</div>
                  <div className="text-[10px] text-purple-700 font-medium">Cấp độ hiện tại</div>
                </div>
              </div>

              {/* Subject Breakdown */}
              <div className="space-y-2">
                <h6 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  Phân bổ môn học trong tuần:
                </h6>
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {subjects.slice(0, 4).map((sub, idx) => {
                    const pct = [78, 62, 45, 30][idx % 4];
                    return (
                      <div key={sub.id} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-medium text-slate-700">
                          <span>{sub.name}</span>
                          <span className="font-mono text-slate-500">{pct}% hoàn thành</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: sub.color || '#3B82F6',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Gemini Recommendations */}
              <div className="bg-purple-50 border border-purple-100 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  Gợi ý từ Gemini AI cho tuần tới:
                </div>
                <p className="text-[11px] text-purple-800 leading-relaxed">
                  "Tuần tới hãy tập trung hơn vào môn <strong>{subjects[0]?.name || 'Toán Học'}</strong> trong các khung giờ sáng 8:00 - 10:00 để duy trì chỉ số tập trung tối đa!"
                </p>
              </div>

              {/* Email Footer */}
              <div className="pt-3 border-t border-slate-100 text-center text-[10px] text-slate-400 space-y-1">
                <p>Báo cáo tự động từ Study Planner System App.</p>
                <p>Nếu bạn muốn hủy đăng ký nhận email, vui lòng thay đổi trong phần Cài Đặt Nhắc Nhở.</p>
              </div>

            </div>
          </div>
        </div>

        {/* Notification Toast */}
        {showToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold">Đã gửi email báo cáo thành công (Mô phỏng)!</p>
              <p className="text-[11px] text-emerald-700">Báo cáo tổng kết tuần đã được gửi tới <strong>{recipientEmail}</strong>.</p>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors"
          >
            Đóng
          </button>

          <button
            type="button"
            onClick={handleSendEmail}
            disabled={sendingState === 'sending'}
            className={`px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 ${
              sendingState === 'sending' ? 'opacity-80 cursor-wait' : 'active:scale-95'
            }`}
          >
            {sendingState === 'sending' ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Đang Gửi Báo Cáo...
              </>
            ) : sendingState === 'sent' ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                Đã Gửi Thành Công! (Gửi Lại)
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Gửi Báo Cáo Về Email Ngay
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
