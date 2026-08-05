import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  Filter,
  Calendar,
  AlertCircle,
  CheckSquare,
  Play,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CalendarDays,
  Target,
  ListFilter,
  TrendingUp,
  X,
  Edit3,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudyGoal, Subject, PriorityLevel } from '../types';
import { playCompletionChime } from '../utils/audio';
import { TODAY_STR } from '../data/initialData';
import { WeeklyGoalDashboard } from './WeeklyGoalDashboard';
import { GoalSparkline } from './GoalSparkline';

interface DailyGoalsProps {
  goals: StudyGoal[];
  subjects: Subject[];
  onAddGoal: (goal: Omit<StudyGoal, 'id'>) => void;
  onToggleGoal: (id: string) => void;
  onUpdateGoalProgress: (id: string, addedMinutes: number) => void;
  onUpdateGoalDate?: (id: string, newDate: string) => void;
  onDeleteGoal: (id: string) => void;
  onStartFocusSession: (goal: StudyGoal) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onOpenSubjectManager?: () => void;
  onAddSubject?: (newSub: Omit<Subject, 'id'>) => Subject;
}

// Helper date math utilities
const addDaysStr = (baseDateStr: string, days: number): string => {
  const d = new Date(baseDateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDaysDiff = (targetDateStr: string, baseDateStr: string = TODAY_STR): number => {
  const d1 = new Date(baseDateStr + 'T00:00:00');
  const d2 = new Date(targetDateStr + 'T00:00:00');
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 3600 * 24));
};

const formatDateVN = (dateStr: string): string => {
  if (dateStr === TODAY_STR) return 'Hôm nay';
  if (dateStr === addDaysStr(TODAY_STR, 1)) return 'Ngày mai';
  if (dateStr === addDaysStr(TODAY_STR, 2)) return 'Ngày kia';

  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = daysOfWeek[d.getDay()];
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${dayName}, ${day}/${month}/${year}`;
};

export const DailyGoals: React.FC<DailyGoalsProps> = ({
  goals,
  subjects,
  onAddGoal,
  onToggleGoal,
  onUpdateGoalProgress,
  onUpdateGoalDate,
  onDeleteGoal,
  onStartFocusSession,
  selectedDate,
  setSelectedDate,
  onOpenSubjectManager,
  onAddSubject,
}) => {
  // Main view tab: 'day' (Selected Date View), 'weekly' (Weekly Dashboard), or 'future' (Future Roadmap View)
  const [activeViewTab, setActiveViewTab] = useState<'day' | 'weekly' | 'future'>('day');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [rescheduleGoal, setRescheduleGoal] = useState<StudyGoal | null>(null);

  // Filters state
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('ALL');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('ALL');

  // New goal form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState(subjects[0]?.name || 'Lập Trình Fullstack');
  const [newTargetMinutes, setNewTargetMinutes] = useState<number>(60);
  const [newPriority, setNewPriority] = useState<PriorityLevel>('High');
  const [newNotes, setNewNotes] = useState('');
  const [targetGoalDate, setTargetGoalDate] = useState<string>(selectedDate || TODAY_STR);
  const [syncToCalendar, setSyncToCalendar] = useState(true);

  // Reschedule form state
  const [rescheduleNewDate, setRescheduleNewDate] = useState<string>(TODAY_STR);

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

  // Filter goals for selected date
  const filteredDayGoals = goals.filter((g) => {
    const matchesDate = g.date === selectedDate;
    const matchesSubject = selectedSubjectFilter === 'ALL' || g.subject === selectedSubjectFilter;
    const matchesPriority = selectedPriorityFilter === 'ALL' || g.priority === selectedPriorityFilter;
    return matchesDate && matchesSubject && matchesPriority;
  });

  // Calculate daily stats
  const totalDailyTarget = filteredDayGoals.reduce((sum, g) => sum + g.targetMinutes, 0);
  const totalDailyCompleted = filteredDayGoals.reduce((sum, g) => sum + g.completedMinutes, 0);
  const completedCount = filteredDayGoals.filter((g) => g.isCompleted).length;
  const progressPercent =
    totalDailyTarget > 0 ? Math.min(100, Math.round((totalDailyCompleted / totalDailyTarget) * 100)) : 0;

  // Calendar strip generator (7 days window centered on current selectedDate or TODAY)
  const calendarDays = [-1, 0, 1, 2, 3, 4, 5].map((offset) => {
    const dateStr = addDaysStr(selectedDate || TODAY_STR, offset);
    const dayGoalsCount = goals.filter((g) => g.date === dateStr).length;
    const completedGoalsCount = goals.filter((g) => g.date === dateStr && g.isCompleted).length;
    const d = new Date(dateStr + 'T00:00:00');
    const dayNamesShort = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const shortDay = dayNamesShort[d.getDay()];
    const shortDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

    return {
      dateStr,
      shortDay,
      shortDate,
      count: dayGoalsCount,
      completedCount: completedGoalsCount,
      isToday: dateStr === TODAY_STR,
      isSelected: dateStr === selectedDate,
    };
  });

  // Future Goals Grouping
  const tomorrowStr = addDaysStr(TODAY_STR, 1);
  const nextWeekStr = addDaysStr(TODAY_STR, 7);

  const todayGoals = goals.filter((g) => g.date === TODAY_STR);
  const tomorrowGoals = goals.filter((g) => g.date === tomorrowStr);
  const upcomingWeekGoals = goals.filter((g) => g.date > tomorrowStr && g.date <= nextWeekStr);
  const farFutureGoals = goals.filter((g) => g.date > nextWeekStr);
  const totalFutureGoalsCount = goals.filter((g) => g.date > TODAY_STR).length;
  const totalFutureMinutes = goals
    .filter((g) => g.date > TODAY_STR)
    .reduce((sum, g) => sum + g.targetMinutes, 0);

  // Handlers
  const handleOpenAddModal = (defaultDate?: string) => {
    setTargetGoalDate(defaultDate || selectedDate || TODAY_STR);
    setShowAddModal(true);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddGoal({
      title: newTitle.trim(),
      subject: newSubject,
      targetMinutes: Number(newTargetMinutes) || 30,
      completedMinutes: 0,
      isCompleted: false,
      priority: newPriority,
      date: targetGoalDate,
      notes: newNotes,
      googleCalendarSynced: syncToCalendar,
    });

    setNewTitle('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const handleToggleCheck = (goal: StudyGoal) => {
    if (!goal.isCompleted) {
      playCompletionChime();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
    onToggleGoal(goal.id);
  };

  const handleApplyReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (rescheduleGoal && onUpdateGoalDate) {
      onUpdateGoalDate(rescheduleGoal.id, rescheduleNewDate);
    }
    setRescheduleGoal(null);
  };

  const getPriorityBadgeClass = (priority: PriorityLevel) => {
    switch (priority) {
      case 'High':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'Medium':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'Low':
        return 'bg-blue-50 border-blue-200 text-blue-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* View Switcher Bar & Primary Action */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
            <Target className="w-3.5 h-3.5 text-blue-400" /> Kế Hoạch Học Tập Toàn Diện
          </div>
          <h2 className="text-xl font-bold tracking-tight">Quản Lý & Lên Lịch Mục Tiêu</h2>
          <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
            Đặt nhiệm vụ học tập cho hôm nay, lập kế hoạch cho các ngày tiếp theo hoặc thiết lập lộ trình dài hạn!
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700">
          <button
            onClick={() => setActiveViewTab('day')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeViewTab === 'day'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Theo Ngày ({selectedDate === TODAY_STR ? 'Hôm Nay' : selectedDate})
          </button>
          <button
            onClick={() => setActiveViewTab('weekly')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeViewTab === 'weekly'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Calendar className="w-4 h-4 text-emerald-400" /> Kế Hoạch Tuần
          </button>
          <button
            onClick={() => setActiveViewTab('future')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeViewTab === 'future'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Tương Lai</span>
            {totalFutureGoalsCount > 0 && (
              <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {totalFutureGoalsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 7-DAY CALENDAR STRIP & QUICK NAVIGATION */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDate(addDaysStr(selectedDate, -1))}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
              title="Ngày trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate(TODAY_STR)}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all border ${
                selectedDate === TODAY_STR
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Hôm Nay
            </button>
            <button
              onClick={() => setSelectedDate(addDaysStr(selectedDate, 1))}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
              title="Ngày sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="text-xs font-bold text-slate-800 ml-1">
              {formatDateVN(selectedDate)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Custom Date Picker */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded px-2 py-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-500 font-medium">Chọn ngày:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-slate-800 text-xs font-mono focus:outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={() => handleOpenAddModal(selectedDate)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md shadow-2xs transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-white" /> Đặt Mục Tiêu Mới
            </button>
          </div>
        </div>

        {/* 7-Day Horizontal Strip */}
        <div className="grid grid-cols-7 gap-1.5 pt-2 border-t border-slate-100">
          {calendarDays.map((day) => (
            <button
              key={day.dateStr}
              onClick={() => {
                setSelectedDate(day.dateStr);
                setActiveViewTab('day');
              }}
              className={`p-2 rounded-lg border text-center transition-all flex flex-col items-center justify-between ${
                day.isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : day.isToday
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className={`text-[10px] font-bold ${day.isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                {day.shortDay}
              </span>
              <span className="text-xs font-mono font-bold my-0.5">{day.shortDate}</span>

              {/* Task Count Badge */}
              <div className="mt-1">
                {day.count > 0 ? (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      day.isSelected
                        ? 'bg-white/20 text-white'
                        : day.completedCount === day.count
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {day.count} bài
                  </span>
                ) : (
                  <span className={`text-[9px] ${day.isSelected ? 'text-blue-200' : 'text-slate-300'}`}>-</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* VIEW TAB 1: SELECTED DAY GOALS */}
      {activeViewTab === 'day' && (
        <div className="space-y-6">
          {/* Daily Progress Banner */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-800 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-600" />
                Tiến độ ngày {formatDateVN(selectedDate)} ({completedCount}/{filteredDayGoals.length} nhiệm vụ)
              </span>
              <span className="font-mono text-blue-700 font-bold text-sm">{progressPercent}%</span>
            </div>

            <div className="w-full bg-slate-100 rounded-full h-3 p-0.5 overflow-hidden border border-slate-200">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-mono">
              <span>
                Đã tích lũy: <strong className="text-slate-800">{totalDailyCompleted} phút</strong> ({(totalDailyCompleted / 60).toFixed(1)}h)
              </span>
              <span>
                Dự kiến ngày: <strong className="text-slate-700">{totalDailyTarget} phút</strong>
              </span>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-3 rounded-lg shadow-2xs">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 ml-1" />
              <span className="text-xs text-slate-600 font-medium">Lọc môn học:</span>
              <select
                value={selectedSubjectFilter}
                onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 text-xs px-2.5 py-1.5 rounded focus:outline-none focus:border-blue-600"
              >
                <option value="ALL">Tất cả môn học</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              {onOpenSubjectManager && (
                <button
                  type="button"
                  onClick={onOpenSubjectManager}
                  className="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded text-[11px] font-bold transition-colors"
                >
                  ⚙️ Quản lý môn
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-medium">Độ ưu tiên:</span>
              <select
                value={selectedPriorityFilter}
                onChange={(e) => setSelectedPriorityFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 text-xs px-2.5 py-1.5 rounded focus:outline-none focus:border-blue-600"
              >
                <option value="ALL">Tất cả độ ưu tiên</option>
                <option value="High">Cao (High)</option>
                <option value="Medium">Trung bình (Medium)</option>
                <option value="Low">Thấp (Low)</option>
              </select>
            </div>
          </div>

          {/* Day Goals List */}
          <div className="space-y-3">
            {filteredDayGoals.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-slate-500 shadow-2xs">
                <CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-700">
                  Chưa có mục tiêu học tập nào được lên lịch cho {formatDateVN(selectedDate)}.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Nhấn nút <strong className="text-blue-600">"Đặt Mục Tiêu Mới"</strong> phía trên để sắp xếp công việc cho ngày này!
                </p>
              </div>
            ) : (
              filteredDayGoals.map((goal) => {
                const goalPercent = Math.min(
                  100,
                  Math.round((goal.completedMinutes / goal.targetMinutes) * 100)
                );
                return (
                  <div
                    key={goal.id}
                    className={`bg-white border rounded-lg p-4 sm:p-5 transition-all shadow-2xs group ${
                      goal.isCompleted
                        ? 'border-slate-200 opacity-75 bg-slate-50/80'
                        : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      {/* Checkbox & Details */}
                      <div className="flex items-start gap-3.5 flex-1">
                        <button
                          onClick={() => handleToggleCheck(goal)}
                          className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                        >
                          {goal.isCompleted ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-600 fill-emerald-100" />
                          ) : (
                            <Circle className="w-6 h-6 text-slate-400 hover:text-emerald-600" />
                          )}
                        </button>

                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-base font-semibold ${
                                goal.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {goal.title}
                            </span>

                            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {goal.subject}
                            </span>

                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getPriorityBadgeClass(
                                goal.priority
                              )}`}
                            >
                              {goal.priority}
                            </span>

                            {goal.googleCalendarSynced && (
                              <span
                                className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 font-medium"
                                title="Đã đồng bộ Google Calendar"
                              >
                                <Calendar className="w-3 h-3 text-blue-600" /> Sync Google
                              </span>
                            )}
                          </div>

                          {goal.notes && (
                            <p className="text-xs text-slate-500 italic font-sans">{goal.notes}</p>
                          )}

                          {/* Individual Progress with Sparkline Chart */}
                          <div className="pt-2 max-w-md flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1">
                                <span>
                                  Tiến độ: {goal.completedMinutes}/{goal.targetMinutes} phút
                                </span>
                                <span>{goalPercent}%</span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200">
                                <div
                                  className={`h-1.5 rounded-full transition-all duration-300 ${
                                    goal.isCompleted ? 'bg-emerald-600' : 'bg-blue-600'
                                  }`}
                                  style={{ width: `${goalPercent}%` }}
                                />
                              </div>
                            </div>

                            {/* Mini Sparkline Chart */}
                            <GoalSparkline
                              completedMinutes={goal.completedMinutes}
                              targetMinutes={goal.targetMinutes}
                              isCompleted={goal.isCompleted}
                              width={80}
                              height={22}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {!goal.isCompleted && (
                          <button
                            onClick={() => onStartFocusSession(goal)}
                            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5"
                            title="Bắt đầu Pomodoro đếm giờ cho mục tiêu này"
                          >
                            <Play className="w-3.5 h-3.5 fill-blue-600 text-blue-600" />
                            <span className="hidden sm:inline">Tập Trung</span>
                          </button>
                        )}

                        {/* Quick Reschedule */}
                        <button
                          onClick={() => {
                            setRescheduleGoal(goal);
                            setRescheduleNewDate(goal.date);
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded border border-slate-200 transition-colors flex items-center gap-1"
                          title="Hoãn / Đổi ngày thực hiện"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                          <span className="hidden sm:inline">Đổi ngày</span>
                        </button>

                        <button
                          onClick={() => onUpdateGoalProgress(goal.id, 15)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-mono rounded border border-slate-200 transition-colors"
                          title="+15 phút tiến độ"
                        >
                          +15m
                        </button>

                        <button
                          onClick={() => onDeleteGoal(goal.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title="Xóa mục tiêu"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* VIEW TAB 2: WEEKLY GOAL DASHBOARD */}
      {activeViewTab === 'weekly' && (
        <WeeklyGoalDashboard
          goals={goals}
          subjects={subjects}
          onAddGoal={onAddGoal}
          onToggleGoal={onToggleGoal}
          onUpdateGoalDate={onUpdateGoalDate || (() => {})}
          onDeleteGoal={onDeleteGoal}
          onStartFocusSession={onStartFocusSession}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
        />
      )}

      {/* VIEW TAB 3: FUTURE SCHEDULE & ROADMAP */}
      {activeViewTab === 'future' && (
        <div className="space-y-6">
          {/* Summary Stats Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tổng Nhiệm Vụ Tương Lai</span>
              <div className="text-2xl font-bold text-blue-600 font-mono mt-1">
                {totalFutureGoalsCount} mục tiêu
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Đã được lên lịch từ ngày mai trở đi</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tổng Thời Gian Lập Kế Hoạch</span>
              <div className="text-2xl font-bold text-emerald-600 font-mono mt-1">
                {(totalFutureMinutes / 60).toFixed(1)} giờ
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Thời lượng dự kiến trong tương lai</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Lập Kế Hoạch Nhanh</span>
              <button
                onClick={() => handleOpenAddModal(addDaysStr(TODAY_STR, 1))}
                className="mt-2 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Đặt Mục Tiêu Cho Ngày Mai
              </button>
            </div>
          </div>

          {/* Section 1: Tomorrow Goals */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="p-1 rounded bg-amber-100 text-amber-800 text-xs">🚀</span>
                Mục Tiêu Ngày Mai ({formatDateVN(tomorrowStr)})
              </h3>
              <span className="text-xs font-mono font-semibold text-slate-500">
                {tomorrowGoals.length} nhiệm vụ
              </span>
            </div>

            {tomorrowGoals.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                Chưa có mục tiêu nào cho ngày mai. Bấm nút bên dưới để tạo ngay!
              </p>
            ) : (
              <div className="space-y-2">
                {tomorrowGoals.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3 hover:border-blue-300 transition-all"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{g.title}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                          {g.subject}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded border ${getPriorityBadgeClass(
                            g.priority
                          )}`}
                        >
                          {g.priority}
                        </span>
                      </div>
                      {g.notes && <p className="text-[11px] text-slate-500 italic">{g.notes}</p>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono font-semibold text-slate-600">
                        {g.targetMinutes} phút
                      </span>
                      {onUpdateGoalDate && (
                        <button
                          onClick={() => onUpdateGoalDate(g.id, TODAY_STR)}
                          className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded text-[11px] font-semibold transition-colors"
                        >
                          Chuyển sang Hôm nay
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteGoal(g.id)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => handleOpenAddModal(tomorrowStr)}
              className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-1 pt-1"
            >
              + Thêm mục tiêu cho ngày mai
            </button>
          </div>

          {/* Section 2: Upcoming Week Goals (3-7 days) */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="p-1 rounded bg-blue-100 text-blue-800 text-xs">🗓️</span>
                Kế Hoạch Trong 7 Ngày Tới
              </h3>
              <span className="text-xs font-mono font-semibold text-slate-500">
                {upcomingWeekGoals.length} nhiệm vụ
              </span>
            </div>

            {upcomingWeekGoals.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                Chưa có kế hoạch nào trong 7 ngày tới.
              </p>
            ) : (
              <div className="space-y-2">
                {upcomingWeekGoals.map((g) => {
                  const daysLeft = getDaysDiff(g.date);
                  return (
                    <div
                      key={g.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3 hover:border-blue-300 transition-all"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">{g.title}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 border border-purple-200 font-mono font-bold">
                            📅 {formatDateVN(g.date)} (Còn {daysLeft} ngày)
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                            {g.subject}
                          </span>
                        </div>
                        {g.notes && <p className="text-[11px] text-slate-500 italic">{g.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-semibold text-slate-600">
                          {g.targetMinutes} phút
                        </span>
                        <button
                          onClick={() => {
                            setRescheduleGoal(g);
                            setRescheduleNewDate(g.date);
                          }}
                          className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded text-[11px] font-semibold transition-colors"
                        >
                          Đổi ngày
                        </button>
                        <button
                          onClick={() => onDeleteGoal(g.id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 3: Long-term Far Future Goals */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="p-1 rounded bg-indigo-100 text-indigo-800 text-xs">🔮</span>
                Cột Mốc & Kế Hoạch Dài Hạn (Sau 7 Ngày)
              </h3>
              <span className="text-xs font-mono font-semibold text-slate-500">
                {farFutureGoals.length} mục tiêu
              </span>
            </div>

            {farFutureGoals.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                Chưa có cột mốc xa hơn. Bạn có thể lên lịch học tập dài hạn cho tháng sau tại đây!
              </p>
            ) : (
              <div className="space-y-2">
                {farFutureGoals.map((g) => {
                  const daysLeft = getDaysDiff(g.date);
                  return (
                    <div
                      key={g.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3 hover:border-blue-300 transition-all"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">{g.title}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono font-bold">
                            📅 {formatDateVN(g.date)} (Còn {daysLeft} ngày)
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                            {g.subject}
                          </span>
                        </div>
                        {g.notes && <p className="text-[11px] text-slate-500 italic">{g.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-semibold text-slate-600">
                          {g.targetMinutes} phút
                        </span>
                        <button
                          onClick={() => {
                            setRescheduleGoal(g);
                            setRescheduleNewDate(g.date);
                          }}
                          className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded text-[11px] font-semibold transition-colors"
                        >
                          Đổi ngày
                        </button>
                        <button
                          onClick={() => onDeleteGoal(g.id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD NEW GOAL WITH EXPLICIT FUTURE DATE SELECTOR */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl relative animate-fadeIn text-slate-800">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" /> Tạo Mục Tiêu / Nhiệm Vụ Học Tập Mới
            </h3>

            <form onSubmit={handleCreateGoal} className="space-y-4 text-xs">
              {/* Target Date Selector */}
              <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg space-y-2">
                <label className="block text-blue-900 font-bold">
                  📅 Chọn Ngày Thực Hiện (Target Date)
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTargetGoalDate(TODAY_STR)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                      targetGoalDate === TODAY_STR
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    ⚡ Hôm nay
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetGoalDate(addDaysStr(TODAY_STR, 1))}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                      targetGoalDate === addDaysStr(TODAY_STR, 1)
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    🚀 Ngày mai
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetGoalDate(addDaysStr(TODAY_STR, 2))}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                      targetGoalDate === addDaysStr(TODAY_STR, 2)
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    🗓️ Ngày kia
                  </button>
                  <input
                    type="date"
                    value={targetGoalDate}
                    onChange={(e) => setTargetGoalDate(e.target.value)}
                    className="bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-800 font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
                <p className="text-[11px] text-blue-800 font-medium">
                  📍 Nhiệm vụ sẽ được lên lịch cho: <strong>{formatDateVN(targetGoalDate)}</strong>
                </p>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Tên mục tiêu / Nhiệm vụ học tập *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Ôn tập 30 từ vựng IELTS Topic Science"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-700 font-semibold">Môn học / Chủ đề</label>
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
                        className="flex-1 bg-white border border-blue-400 rounded-md px-2.5 py-1.5 text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleInlineAddSubject}
                        className="px-2.5 py-1.5 bg-blue-600 text-white font-bold rounded-md text-xs hover:bg-blue-700"
                      >
                        Lưu
                      </button>
                    </div>
                  ) : (
                    <select
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Độ ưu tiên</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    <option value="High">Cao (High)</option>
                    <option value="Medium">Trung bình (Medium)</option>
                    <option value="Low">Thấp (Low)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Thời lượng dự kiến (phút): <strong className="text-blue-600">{newTargetMinutes} phút</strong>
                </label>
                <input
                  type="range"
                  min="15"
                  max="240"
                  step="15"
                  value={newTargetMinutes}
                  onChange={(e) => setNewTargetMinutes(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Ghi chú bổ sung (không bắt buộc)</label>
                <textarea
                  rows={2}
                  placeholder="Ghi chú link tài liệu, yêu cầu bài tập..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white text-xs resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="syncCal"
                  checked={syncToCalendar}
                  onChange={(e) => setSyncToCalendar(e.target.checked)}
                  className="accent-blue-600 rounded"
                />
                <label htmlFor="syncCal" className="text-slate-700 cursor-pointer">
                  Tự động tạo sự kiện nhắc lịch trên Google Calendar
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
                  Tạo Mục Tiêu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: RESCHEDULE EXISTING GOAL */}
      {rescheduleGoal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl relative text-slate-800">
            <button
              onClick={() => setRescheduleGoal(null)}
              className="absolute top-4 right-4 p-1 rounded text-slate-400 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" /> Đổi Ngày Thực Hiện Mục Tiêu
            </h3>
            <p className="text-xs text-slate-600 mb-4">{rescheduleGoal.title}</p>

            <form onSubmit={handleApplyReschedule} className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="block font-semibold text-slate-700">Chọn ngày mới:</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRescheduleNewDate(TODAY_STR)}
                    className="px-3 py-1.5 rounded bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold border border-slate-200"
                  >
                    Hôm nay
                  </button>
                  <button
                    type="button"
                    onClick={() => setRescheduleNewDate(addDaysStr(TODAY_STR, 1))}
                    className="px-3 py-1.5 rounded bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold border border-slate-200"
                  >
                    Ngày mai
                  </button>
                  <button
                    type="button"
                    onClick={() => setRescheduleNewDate(addDaysStr(TODAY_STR, 3))}
                    className="px-3 py-1.5 rounded bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold border border-slate-200"
                  >
                    +3 ngày
                  </button>
                </div>
                <input
                  type="date"
                  value={rescheduleNewDate}
                  onChange={(e) => setRescheduleNewDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-800 font-mono mt-2"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRescheduleGoal(null)}
                  className="px-3.5 py-2 bg-slate-100 text-slate-700 font-semibold rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-bold rounded shadow-2xs"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
