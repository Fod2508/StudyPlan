import {
  StudyGoal,
  StreakDay,
  Subject,
  ReminderSetting,
  GoogleDriveDoc,
  GoogleCalendarEvent,
  Badge,
  UserStats,
  FocusSession,
  WeeklyAnalysis,
  UserProfile,
} from '../types';
import {
  DEFAULT_SUBJECTS,
  INITIAL_GOALS,
  INITIAL_REMINDERS,
  INITIAL_GOOGLE_DOCS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_BADGES,
  generateStreakData,
  TODAY_STR,
} from '../data/initialData';

const KEYS = {
  GOALS: 'studypulse_goals',
  STREAK: 'studypulse_streak',
  SUBJECTS: 'studypulse_subjects',
  REMINDERS: 'studypulse_reminders',
  DOCS: 'studypulse_docs',
  CALENDAR: 'studypulse_calendar',
  BADGES: 'studypulse_badges',
  STATS: 'studypulse_stats',
  SESSIONS: 'studypulse_sessions',
  ANALYSIS: 'studypulse_analysis',
  PROFILE: 'studypulse_profile',
};

export function generateEmptyStreakData(endDateStr: string = TODAY_STR): StreakDay[] {
  const days: StreakDay[] = [];
  const endDate = new Date(endDateStr);
  for (let i = 364; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    days.push({
      date: dateStr,
      studyMinutes: 0,
      goalsCompleted: 0,
      focusScore: 0,
      intensity: 0,
    });
  }
  return days;
}

export function loadStoredData() {
  const isInitialized = localStorage.getItem('studypulse_initialized');
  if (!isInitialized) {
    localStorage.setItem('studypulse_initialized', 'true');
    localStorage.setItem(KEYS.GOALS, JSON.stringify(INITIAL_GOALS));
    localStorage.setItem(KEYS.STREAK, JSON.stringify(generateStreakData(TODAY_STR)));
    localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(DEFAULT_SUBJECTS));
    localStorage.setItem(KEYS.REMINDERS, JSON.stringify(INITIAL_REMINDERS));
    localStorage.setItem(KEYS.DOCS, JSON.stringify(INITIAL_GOOGLE_DOCS));
    localStorage.setItem(KEYS.CALENDAR, JSON.stringify(INITIAL_CALENDAR_EVENTS));
    localStorage.setItem(KEYS.BADGES, JSON.stringify(INITIAL_BADGES));
  }

  const storedGoals = localStorage.getItem(KEYS.GOALS);
  const storedStreak = localStorage.getItem(KEYS.STREAK);
  const storedSubjects = localStorage.getItem(KEYS.SUBJECTS);
  const storedReminders = localStorage.getItem(KEYS.REMINDERS);
  const storedDocs = localStorage.getItem(KEYS.DOCS);
  const storedCalendar = localStorage.getItem(KEYS.CALENDAR);
  const storedBadges = localStorage.getItem(KEYS.BADGES);
  const storedSessions = localStorage.getItem(KEYS.SESSIONS);
  const storedAnalysis = localStorage.getItem(KEYS.ANALYSIS);

  const goals: StudyGoal[] = storedGoals ? JSON.parse(storedGoals) : [];
  const streak: StreakDay[] = storedStreak ? JSON.parse(storedStreak) : generateEmptyStreakData(TODAY_STR);
  const subjects: Subject[] = storedSubjects ? JSON.parse(storedSubjects) : DEFAULT_SUBJECTS;
  const reminders: ReminderSetting[] = storedReminders ? JSON.parse(storedReminders) : [];
  const docs: GoogleDriveDoc[] = storedDocs ? JSON.parse(storedDocs) : [];
  const calendar: GoogleCalendarEvent[] = storedCalendar ? JSON.parse(storedCalendar) : [];
  const badges: Badge[] = storedBadges ? JSON.parse(storedBadges) : INITIAL_BADGES.map(b => ({ ...b, isUnlocked: false, unlockedAt: undefined, progress: 0 }));
  const sessions: FocusSession[] = storedSessions ? JSON.parse(storedSessions) : [];
  const analysis: WeeklyAnalysis | null = storedAnalysis ? JSON.parse(storedAnalysis) : null;

  // Calculate user stats
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let totalMinutes = 0;
  let totalGoals = 0;

  // Sort streak days ascending
  const sortedStreak = [...streak].sort((a, b) => a.date.localeCompare(b.date));

  sortedStreak.forEach((day) => {
    totalMinutes += day.studyMinutes;
    totalGoals += day.goalsCompleted;

    if (day.studyMinutes > 0) {
      tempStreak += 1;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  });

  // Calculate current streak from end date backwards
  let idx = sortedStreak.length - 1;
  while (idx >= 0 && sortedStreak[idx].studyMinutes > 0) {
    currentStreak++;
    idx--;
  }

  const userStats: UserStats = {
    currentStreak,
    longestStreak,
    totalHoursStudied: Math.round((totalMinutes / 60) * 10) / 10,
    totalGoalsCompleted: totalGoals,
    level: Math.floor(totalMinutes / 600) + 1,
    xp: totalMinutes % 600,
    badges,
  };

  return {
    goals,
    streak: sortedStreak,
    subjects,
    reminders,
    docs,
    calendar,
    userStats,
    sessions,
    analysis,
  };
}

export function saveGoals(goals: StudyGoal[]) {
  localStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
}

export function saveStreak(streak: StreakDay[]) {
  localStorage.setItem(KEYS.STREAK, JSON.stringify(streak));
}

export function saveSubjects(subjects: Subject[]) {
  localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(subjects));
}

export function saveReminders(reminders: ReminderSetting[]) {
  localStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
}

export function saveDocs(docs: GoogleDriveDoc[]) {
  localStorage.setItem(KEYS.DOCS, JSON.stringify(docs));
}

export function saveCalendar(calendar: GoogleCalendarEvent[]) {
  localStorage.setItem(KEYS.CALENDAR, JSON.stringify(calendar));
}

export function saveSessions(sessions: FocusSession[]) {
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
}

export function saveAnalysis(analysis: WeeklyAnalysis) {
  localStorage.setItem(KEYS.ANALYSIS, JSON.stringify(analysis));
}

export function loadUserProfile(): UserProfile {
  const stored = localStorage.getItem(KEYS.PROFILE);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fallback
    }
  }
  return {
    displayName: 'Học Viên StudyPulse',
    email: 'nguyendang250805@gmail.com',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    timezone: 'Asia/Ho_Chi_Minh',
    studyBio: 'Duy trì kỷ luật học tập hàng ngày & Chinh phục mục tiêu xuất sắc.',
    targetDailyHours: 3.5,
  };
}

export function saveUserProfile(profile: UserProfile) {
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export function clearAllSampleData() {
  localStorage.setItem('studypulse_initialized', 'true');
  Object.values(KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
  // Save empty lists for goals and docs to start clean
  localStorage.setItem(KEYS.GOALS, JSON.stringify([]));
  localStorage.setItem(KEYS.DOCS, JSON.stringify([]));
  localStorage.setItem(KEYS.CALENDAR, JSON.stringify([]));
  localStorage.setItem(KEYS.STREAK, JSON.stringify(generateEmptyStreakData(TODAY_STR)));
  localStorage.setItem(KEYS.BADGES, JSON.stringify(INITIAL_BADGES.map(b => ({ ...b, isUnlocked: false, unlockedAt: undefined, progress: 0 }))));
}
