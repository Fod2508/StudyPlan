import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Circle,
  Play,
  Clock,
  Sparkles,
  TrendingUp,
  Target,
  Trash2,
  Calendar,
  ArrowRight,
  ArrowLeft,
  ListFilter,
  BarChart2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudyGoal, Subject, PriorityLevel } from '../types';
import { playCompletionChime } from '../utils/audio';
import { TODAY_STR } from '../data/initialData';
import { GoalSparkline } from './GoalSparkline';

interface WeeklyGoalDashboardProps {
  goals: StudyGoal[];
  subjects: Subject[];
  onAddGoal: (goal: Omit<StudyGoal, 'id'>) => void;
  onToggleGoal: (id: string) => void;
  onUpdateGoalDate: (id: string, newDate: string) => void;
  onDeleteGoal: (id: string) => void;
  onStartFocusSession: (goal: StudyGoal) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onOpenSubjectManager?: () => void;
  onAddSubject?: (newSub: Omit<Subject, 'id'>) => Subject;
}

// Date helpers for Monday-Sunday week calculations
const getMondayOfDate = (dateStr: string): Date => {
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDay();
  // day 0 is Sunday. In Monday-first week: Mon=0, Tue=1, ..., Sun=6
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
};

const formatDateIso = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const addDays = (d: Date, days: number): Date => {
  const res = new Date(d);
  res.setDate(res.getDate() + days);
  return res;
};

const DAY_NAMES_VN = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];

export const WeeklyGoalDashboard: React.FC<WeeklyGoalDashboardProps> = ({
  goals,
  subjects,
  onAddGoal,
  onToggleGoal,
  onUpdateGoalDate,
  onDeleteGoal,
  onStartFocusSession,
  selectedDate,
  setSelectedDate,
  onOpenSubjectManager,
  onAddSubject,
}) => {
  // Current Monday reference date string
  const [currentMondayStr, setCurrentMondayStr] = useState<string>(() =>
    formatDateIso(getMondayOfDate(TODAY_STR))
  );

  // Selected subject filter
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');

  // Quick Add Modal state
  const [quickAddDate, setQuickAddDate] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState(subjects[0]?.name || 'Lập Trình Fullstack');
  const [newTargetMinutes, setNewTargetMinutes] = useState<number>(60);
  const [newPriority, setNewPriority] = useState<PriorityLevel>('High');

  // Inline subject add state
  const [isAddingInlineSubject, setIsAddingInlineSubject] = useState(false);
  const [inlineSubjectName, setInlineSubjectName] = useState('');

  const handleInlineAddSubject = () => {
    if (!inlineSubjectName.trim()) return;
    if (onAddSubject) {
      const created = onAddSubject({
        name: inlineSubjectName.trim(),
        color: '#3B82F6',
        icon: 'BookOpen',
        targetWeeklyHours: 8,
      });
      setNewSubject(created.name);
    }
    setInlineSubjectName('');
    setIsAddingInlineSubject(false);
  };

  // Compute the 7 days of the currently selected week (Mon - Sun)
  const mondayDate = new Date(currentMondayStr + 'T00:00:00');
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const dayDate = addDays(mondayDate, i);
    const dateStr = formatDateIso(dayDate);
    const dayName = DAY_NAMES_VN[i];
    const formattedDayMonth = `${String(dayDate.getDate()).padStart(2, '0')}/${String(
      dayDate.getMonth() + 1
    ).padStart(2, '0')}`;

    return {
      dateStr,
      dayName,
      formattedDayMonth,
      isToday: dateStr === TODAY_STR,
      isSelected: dateStr === selectedDate,
    };
  });

  const sundayDate = addDays(mondayDate, 6);
  const weekRangeLabel = `${formatDateIso(mondayDate).split('-').reverse().slice(0, 2).join('/')} - ${formatDateIso(sundayDate).split('-').reverse().slice(0, 2).join('/')}`;

  // Filter goals within this week range
  const weekDatesSet = new Set(weekDays.map((d) => d.dateStr));
  const weekGoals = goals.filter((g) => {
    const inRange = weekDatesSet.has(g.date);
    const matchSubject = subjectFilter === 'ALL' || g.subject === subjectFilter;
    return inRange && matchSubject;
  });

  // Weekly Stats Calculations
  const totalPlannedMinutes = weekGoals.reduce((sum, g) => sum + g.targetMinutes, 0);
  const totalCompletedMinutes = weekGoals.reduce((sum, g) => sum + g.completedMinutes, 0);
  const totalCompletedCount = weekGoals.filter((g) => g.isCompleted).length;
  const weeklyCompletionPercent =
    totalPlannedMinutes > 0
      ? Math.min(100, Math.round((totalCompletedMinutes / totalPlannedMinutes) * 100))
      : 0;

  // Handlers for Week Navigation
  const handlePrevWeek = () => {
    const prevMon = addDays(mondayDate, -7);
    setCurrentMondayStr(formatDateIso(prevMon));
  };

  const handleNextWeek = () => {
    const nextMon = addDays(mondayDate, 7);
    setCurrentMondayStr(formatDateIso(nextMon));
  };

  const handleCurrentWeek = () => {
    setCurrentMondayStr(formatDateIso(getMondayOfDate(TODAY_STR)));
  };

  const handleToggleCheck = (goal: StudyGoal) => {
    if (!goal.isCompleted) {
      playCompletionChime();
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.6 },
      });
    }
    onToggleGoal(goal.id);
  };

  const handleCreateQuickGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !quickAddDate) return;

    onAddGoal({
      title: newTitle.trim(),
      subject: newSubject,
      targetMinutes: Number(newTargetMinutes) || 30,
      completedMinutes: 0,
      isCompleted: false,
      priority: newPriority,
      date: quickAddDate,
      notes: '',
      googleCalendarSynced: true,
    });

    setNewTitle('');
    setQuickAddDate(null);
  };

  const shiftGoalDate = (goal: StudyGoal, offsetDays: number) => {
    const currD = new Date(goal.date + 'T00:00:00');
    const newD = addDays(currD, offsetDays);
    onUpdateGoalDate(goal.id, formatDateIso(newD));
  };

  const getPriorityColor = (priority: PriorityLevel) => {
    switch (priority) {
      case 'High':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'Medium':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Low':
        return 'text-blue-700 bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Weekly Header & Quick Stats */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">
                Bảng Lập Kế Hoạch Theo Tuần (Weekly Dashboard)
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Phân bổ nhiệm vụ học tập theo 7 ngày trong tuần, theo dõi khối lượng công việc và điều chỉnh linh hoạt.
            </p>
          </div>

          {/* Week Navigation Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevWeek}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
              title="Tuần trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={handleCurrentWeek}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded text-xs font-bold transition-all"
            >
              Tuần Này
            </button>

            <button
              onClick={handleNextWeek}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
              title="Tuần sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
              Tuần: {weekRangeLabel}
            </span>
          </div>
        </div>

        {/* Weekly Progress Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Tổng Kế Hoạch Tuần</span>
            <div className="text-xl font-bold font-mono text-slate-900 mt-0.5">
              {(totalPlannedMinutes / 60).toFixed(1)} Giờ
            </div>
            <span className="text-[10px] text-slate-500">{totalPlannedMinutes} phút dự kiến</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Đã Hoàn Thành</span>
            <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
              {(totalCompletedMinutes / 60).toFixed(1)} Giờ
            </div>
            <span className="text-[10px] text-emerald-700 font-medium">{totalCompletedCount} bài đã xong</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Tỷ Lệ Tương Tác Tuần</span>
            <div className="text-xl font-bold font-mono text-blue-600 mt-0.5">
              {weeklyCompletionPercent}%
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1 overflow-hidden">
              <div
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${weeklyCompletionPercent}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Lọc Theo Môn Học</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded text-xs px-2 py-1 text-slate-800 font-semibold focus:outline-none focus:border-blue-600"
            >
              <option value="ALL">Tất cả môn học</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 7-DAY COLUMN GRID (KANBAN VIEW FOR THE WEEK) */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekDays.map((day) => {
          const dayGoals = weekGoals.filter((g) => g.date === day.dateStr);
          const dayTargetMin = dayGoals.reduce((sum, g) => sum + g.targetMinutes, 0);
          const dayDoneMin = dayGoals.reduce((sum, g) => sum + g.completedMinutes, 0);
          const dayDoneCount = dayGoals.filter((g) => g.isCompleted).length;
          const dayPercent =
            dayTargetMin > 0 ? Math.min(100, Math.round((dayDoneMin / dayTargetMin) * 100)) : 0;

          return (
            <div
              key={day.dateStr}
              className={`rounded-lg border flex flex-col min-h-[380px] transition-all ${
                day.isToday
                  ? 'bg-blue-50/30 border-blue-300 shadow-2xs ring-1 ring-blue-300/50'
                  : 'bg-white border-slate-200'
              }`}
            >
              {/* Column Day Header */}
              <div
                onClick={() => setSelectedDate(day.dateStr)}
                className={`p-3 border-b cursor-pointer transition-colors ${
                  day.isToday
                    ? 'bg-blue-600 text-white border-blue-600'
                    : day.isSelected
                    ? 'bg-slate-100 text-slate-900 border-slate-200'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${day.isToday ? 'text-white' : 'text-slate-900'}`}>
                    {day.dayName}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      day.isToday ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {day.formattedDayMonth}
                  </span>
                </div>

                {/* Daily Workload Summary */}
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
                  <span className={day.isToday ? 'text-blue-100' : 'text-slate-500'}>
                    {dayGoals.length > 0 ? `${dayDoneCount}/${dayGoals.length} đã xong` : 'Chưa có bài'}
                  </span>
                  <span className={day.isToday ? 'text-white font-bold' : 'text-slate-700 font-semibold'}>
                    {dayTargetMin}m
                  </span>
                </div>

                {/* Day Mini Progress Bar */}
                {dayTargetMin > 0 && (
                  <div className="w-full bg-slate-200/50 rounded-full h-1 mt-1.5 overflow-hidden">
                    <div
                      className={`h-1 rounded-full ${day.isToday ? 'bg-amber-300' : 'bg-emerald-500'}`}
                      style={{ width: `${dayPercent}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Task Cards Container */}
              <div className="p-2 space-y-2 flex-1 overflow-y-auto max-h-[460px] custom-scrollbar">
                {dayGoals.length === 0 ? (
                  <div className="text-center py-8 text-slate-300 text-[11px] italic">
                    Chưa có nhiệm vụ
                  </div>
                ) : (
                  dayGoals.map((g) => (
                    <div
                      key={g.id}
                      className={`p-2.5 rounded-md border text-xs space-y-2 transition-all ${
                        g.isCompleted
                          ? 'bg-slate-50/80 border-slate-200 opacity-70'
                          : 'bg-white border-slate-200 shadow-2xs hover:border-blue-300'
                      }`}
                    >
                      {/* Check & Title */}
                      <div className="flex items-start gap-1.5">
                        <button
                          onClick={() => handleToggleCheck(g)}
                          className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                        >
                          {g.isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-400 hover:text-emerald-600" />
                          )}
                        </button>
                        <span
                          className={`font-semibold leading-tight line-clamp-2 ${
                            g.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {g.title}
                        </span>
                      </div>

                      {/* Subject & Duration Badge with Mini Sparkline */}
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium border border-slate-200 truncate max-w-[90px]">
                          {g.subject}
                        </span>
                        <GoalSparkline
                          completedMinutes={g.completedMinutes}
                          targetMinutes={g.targetMinutes}
                          isCompleted={g.isCompleted}
                          width={60}
                          height={18}
                          showPercentage={false}
                        />
                      </div>

                      {/* Card Shift Date Actions */}
                      <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => shiftGoalDate(g, -1)}
                            className="p-0.5 hover:bg-slate-100 rounded text-slate-500"
                            title="Lùi sang ngày trước"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => shiftGoalDate(g, 1)}
                            className="p-0.5 hover:bg-slate-100 rounded text-slate-500"
                            title="Tiến sang ngày sau"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          {!g.isCompleted && (
                            <button
                              onClick={() => onStartFocusSession(g)}
                              className="p-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded border border-blue-200 font-semibold"
                              title="Bắt đầu đếm giờ"
                            >
                              <Play className="w-3 h-3 fill-blue-600 text-blue-600" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteGoal(g.id)}
                            className="p-1 hover:text-red-600 text-slate-400"
                            title="Xóa nhiệm vụ"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Column Footer: Quick Add Button */}
              <div className="p-2 border-t border-slate-100">
                <button
                  onClick={() => setQuickAddDate(day.dateStr)}
                  className="w-full py-1.5 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-[11px] font-semibold rounded border border-dashed border-slate-200 transition-all flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm bài
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* QUICK ADD MODAL FOR SPECIFIC COLUMN DATE */}
      {quickAddDate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-2xl relative text-slate-800 text-xs">
            <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" /> Thêm Mục Tiêu Cho Ngày {quickAddDate}
            </h4>

            <form onSubmit={handleCreateQuickGoal} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Tên mục tiêu học tập *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Đọc chương 4 Giải Tích II"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 font-semibold">Môn học</label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsAddingInlineSubject(!isAddingInlineSubject)}
                      className="text-blue-600 hover:underline text-[11px] font-bold"
                    >
                      {isAddingInlineSubject ? 'Hủy' : '+ Thêm môn'}
                    </button>
                    {onOpenSubjectManager && (
                      <button
                        type="button"
                        onClick={onOpenSubjectManager}
                        className="text-purple-600 hover:underline text-[11px] font-bold"
                      >
                        ⚙️ Quản lý
                      </button>
                    )}
                  </div>
                </div>

                {isAddingInlineSubject ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      placeholder="Tên môn mới..."
                      value={inlineSubjectName}
                      onChange={(e) => setInlineSubjectName(e.target.value)}
                      className="flex-1 bg-white border border-blue-400 rounded px-2 py-1 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleInlineAddSubject}
                      className="px-2 py-1 bg-blue-600 text-white font-bold rounded text-xs hover:bg-blue-700"
                    >
                      Lưu
                    </button>
                  </div>
                ) : (
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Thời lượng (phút)</label>
                  <select
                    value={newTargetMinutes}
                    onChange={(e) => setNewTargetMinutes(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-800"
                  >
                    <option value="30">30 phút</option>
                    <option value="45">45 phút</option>
                    <option value="60">60 phút</option>
                    <option value="90">90 phút</option>
                    <option value="120">120 phút</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Độ ưu tiên</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-800"
                  >
                    <option value="High">Cao</option>
                    <option value="Medium">Trung bình</option>
                    <option value="Low">Thấp</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setQuickAddDate(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 font-semibold rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded shadow-2xs"
                >
                  Lưu Bài
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
