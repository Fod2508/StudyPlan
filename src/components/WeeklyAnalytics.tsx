import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  BarChart3,
  Brain,
  Sparkles,
  TrendingUp,
  Award,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  Info,
  Mail,
} from 'lucide-react';
import { StreakDay, Subject, WeeklyAnalysis } from '../types';

interface WeeklyAnalyticsProps {
  streakData: StreakDay[];
  subjects: Subject[];
  savedAnalysis: WeeklyAnalysis | null;
  onSaveAnalysis: (analysis: WeeklyAnalysis) => void;
  onOpenEmailModal?: () => void;
}

export const WeeklyAnalytics: React.FC<WeeklyAnalyticsProps> = ({
  streakData,
  subjects,
  savedAnalysis,
  onSaveAnalysis,
  onOpenEmailModal,
}) => {
  const [loadingAi, setLoadingAi] = useState(false);

  // Take last 7 days for weekly breakdown
  const last7Days = [...streakData].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);

  const weeklyChartData = last7Days.map((d) => {
    const dayName = new Date(d.date).toLocaleDateString('vi-VN', { weekday: 'short' });
    return {
      day: dayName,
      date: d.date,
      hours: Number((d.studyMinutes / 60).toFixed(1)),
      targetHours: 3.5,
      focusScore: d.focusScore,
    };
  });

  // Calculate subject distribution (mocked proportionate breakdown)
  const COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899'];
  const totalWeeklyMinutes = last7Days.reduce((sum, d) => sum + d.studyMinutes, 0);

  const subjectPieData = subjects.map((sub, idx) => ({
    name: sub.name,
    value: Math.round((totalWeeklyMinutes * (0.35 - idx * 0.05)) / 60),
    color: COLORS[idx % COLORS.length],
  }));

  const totalWeeklyHours = (totalWeeklyMinutes / 60).toFixed(1);

  // Request AI Analysis from Express server endpoint
  const handleGenerateAiAnalysis = async () => {
    setLoadingAi(true);
    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weeklyStats: {
            totalHours: totalWeeklyHours,
            daysActive: last7Days.filter((d) => d.studyMinutes > 0).length,
          },
          goalsSummary: {
            completedRate: 88,
            completedCount: 22,
            totalCount: 25,
          },
          streakCount: 32,
          subjectsBreakdown: subjectPieData,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        onSaveAnalysis({ ...resData.data, generatedAt: new Date().toLocaleDateString('vi-VN') });
      }
    } catch (err) {
      console.error('Failed to analyze with AI:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner AI Advice Trigger */}
      <div className="bg-gradient-to-r from-blue-50 via-white to-slate-50 border border-blue-200/80 rounded-lg p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-blue-700 bg-blue-100/80 px-2.5 py-0.5 rounded border border-blue-200 font-semibold">
                AI STUDY ANALYTICS
              </span>
              <span className="text-xs text-slate-500">Được hỗ trợ bởi Gemini 3.6 Flash</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Phân Tích Báo Cáo Học Tập Tuần</h2>
            <p className="text-xs text-slate-600">
              Trợ lý AI tự động đánh giá thói quen tập trung, lỗ hổng kiến thức và xuất khuyến nghị tối ưu lộ trình.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenEmailModal && (
              <button
                onClick={onOpenEmailModal}
                className="px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-semibold rounded-md text-xs shadow-xs transition-all flex items-center gap-1.5"
                title="Mô phỏng báo cáo tổng kết tuần tự động gửi qua email"
              >
                <Mail className="w-4 h-4 text-purple-600" /> Gửi Báo Cáo Email Tuần
              </button>
            )}

            <button
              onClick={handleGenerateAiAnalysis}
              disabled={loadingAi}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md text-xs shadow-xs transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loadingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" /> Đang Phân Tích...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" /> Phân Tích Bằng AI Gemini
                </>
              )}
            </button>
          </div>
        </div>

        {/* Display AI Results if generated */}
        {savedAnalysis && (
          <div className="mt-6 pt-6 border-t border-slate-200 text-xs space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-slate-800 font-bold flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-600" /> Nhận Xét Của Cố Vấn AI (Cập nhật: {savedAnalysis.generatedAt})
              </span>
              <span className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded font-bold">
                Xếp loại: {savedAnalysis.performanceRating}
              </span>
            </div>

            <p className="text-slate-800 bg-slate-50 p-4 rounded-md border border-slate-200 leading-relaxed">
              {savedAnalysis.summaryText}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Strengths */}
              <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                <h4 className="font-bold text-emerald-700 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Điểm Mạnh Nổi Bật
                </h4>
                <ul className="space-y-1 text-slate-700 list-disc list-inside">
                  {savedAnalysis.keyStrengths?.map((str, idx) => (
                    <li key={idx}>{str}</li>
                  ))}
                </ul>
              </div>

              {/* Areas to improve */}
              <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                <h4 className="font-bold text-amber-700 mb-2 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-600" /> Cần Tối Ưu Hóa
                </h4>
                <ul className="space-y-1 text-slate-700 list-disc list-inside">
                  {savedAnalysis.areasToImprove?.map((area, idx) => (
                    <li key={idx}>{area}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
              <h4 className="font-bold text-slate-900 mb-3">Khuyến Nghị Tối Ưu Lộ Trình Tri Thức:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAnalysis.recommendations?.map((rec, idx) => (
                  <div key={idx} className="p-3 rounded-md bg-white border border-slate-200 shadow-2xs">
                    <p className="font-bold text-blue-700">{rec.title}</p>
                    <p className="text-slate-700 mt-1">{rec.action}</p>
                    <p className="text-slate-500 text-[11px] mt-1 italic">{rec.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Motivational quote */}
            {savedAnalysis.motivationalQuote && (
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-center italic text-amber-800 font-medium">
                "{savedAnalysis.motivationalQuote}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Recharts Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Hours Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" /> Giờ Học Theo Ngày (Tuần Này)
            </h3>
            <span className="text-xs font-mono text-blue-700 font-bold">Tổng: {totalWeeklyHours}h</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a' }}
                  labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                />
                <Bar dataKey="hours" name="Giờ học thực tế" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="targetHours" name="Mục tiêu" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Time Pie Chart */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" /> Phân Bố Thời Gian Môn Học (%)
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subjectPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {subjectPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a' }}
                />
                <Legend
                  formatter={(value) => <span className="text-xs text-slate-700 font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Focus Efficiency Line Chart */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" /> Chỉ Số Tập Trung & Độ Ổn Định (Focus Index %)
          </h3>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis domain={[50, 100]} stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a' }}
                />
                <Line
                  type="monotone"
                  dataKey="focusScore"
                  name="Mức độ tập trung (%)"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: '#2563eb' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
