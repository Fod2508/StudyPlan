export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface StudyGoal {
  id: string;
  title: string;
  subject: string;
  targetMinutes: number;
  completedMinutes: number;
  isCompleted: boolean;
  priority: PriorityLevel;
  date: string; // YYYY-MM-DD
  notes?: string;
  googleTaskId?: string;
  googleCalendarSynced?: boolean;
}

export interface FocusSession {
  id: string;
  goalId?: string;
  subject: string;
  durationMinutes: number;
  completedAt: string; // ISO string
  qualityScore: number; // 1 to 5 stars
  notes?: string;
  type: 'pomodoro' | 'stopwatch' | 'quick_log';
}

export interface StreakDay {
  date: string; // YYYY-MM-DD
  studyMinutes: number;
  goalsCompleted: number;
  focusScore: number;
  intensity: 0 | 1 | 2 | 3 | 4; // 0: 0m, 1: 1-60m, 2: 60-150m, 3: 150-300m, 4: 300m+
}

export interface Subject {
  id: string;
  name: string;
  color: string; // Tailwind color or Hex
  icon: string;
  targetWeeklyHours: number;
}

export type ReminderType = 'study' | 'break' | 'review' | 'motivation';

export interface ReminderSetting {
  id: string;
  title: string;
  time: string; // HH:mm format
  daysOfWeek: number[]; // 0: Sun, 1: Mon, ... 6: Sat
  enabled: boolean;
  soundAlert: boolean;
  type: ReminderType;
  message: string;
}

export interface GoogleDriveDoc {
  id: string;
  title: string;
  type: 'doc' | 'sheet' | 'pdf' | 'slide' | 'folder';
  url: string;
  lastSynced: string;
  subject: string;
  size?: string;
}

export interface GoogleCalendarEvent {
  id: string;
  title: string;
  startTime: string; // ISO string or HH:mm
  endTime: string;
  date: string; // YYYY-MM-DD
  subject: string;
  isSynced: boolean;
}

export interface Recommendation {
  title: string;
  action: string;
  reason: string;
}

export interface WeeklyAnalysis {
  performanceRating: 'Xuất sắc' | 'Tốt' | 'Cần cải thiện';
  summaryText: string;
  keyStrengths: string[];
  areasToImprove: string[];
  recommendations: Recommendation[];
  motivationalQuote: string;
  generatedAt?: string;
}

export interface Milestone {
  week: number;
  topic: string;
  goal: string;
  dailyTasks: string[];
  keyResources: string[];
}

export interface Roadmap {
  title: string;
  description: string;
  totalDuration: string;
  estimatedHoursPerWeek: number;
  milestones: Milestone[];
  proTips: string[];
}

export interface UserProfile {
  displayName: string;
  email: string;
  avatarUrl: string;
  timezone: string;
  studyBio?: string;
  targetDailyHours?: number;
}

export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalHoursStudied: number;
  totalGoalsCompleted: number;
  level: number;
  xp: number;
  badges: Badge[];
}

export type BadgeCategory = 'streak' | 'session' | 'time' | 'milestone';
export type BadgeRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  isUnlocked: boolean;
  category?: BadgeCategory;
  rarity?: BadgeRarity;
  progress?: number;
  maxProgress?: number;
  xpReward?: number;
}

export interface StudyRoomMember {
  id: string;
  name: string;
  avatar: string;
  subject: string;
  currentTask: string;
  todayMinutes: number;
  totalHoursStudied: number;
  status: 'focusing' | 'break' | 'idle';
  focusMinutesLeft?: number;
  level: number;
  joinedAt: string;
  isCurrentUser?: boolean;
}

export interface StudyRoomMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  type: 'chat' | 'kudos' | 'system' | 'milestone';
  timestamp: string;
  kudosIcon?: string;
}

export interface VirtualStudyRoom {
  id: string;
  name: string;
  description: string;
  category: 'Silent' | 'Group Pomodoro' | 'Subject Specific' | 'Night Owl' | 'Exam Prep';
  icon: string;
  ambientSound: 'none' | 'rain' | 'cafe' | 'lofi' | 'waves';
  maxCapacity: number;
  members: StudyRoomMember[];
  totalRoomHours: number;
  activePomodoroMinutes: number;
  isPrivate?: boolean;
  code?: string;
  createdByName: string;
}

