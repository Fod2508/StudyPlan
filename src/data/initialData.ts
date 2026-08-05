import { Subject, StudyGoal, ReminderSetting, GoogleDriveDoc, GoogleCalendarEvent, Badge, StreakDay } from '../types';

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'Lập Trình Fullstack', color: '#10B981', icon: 'Code', targetWeeklyHours: 12 },
  { id: 'sub-2', name: 'Tiếng Anh IELTS 7.5', color: '#3B82F6', icon: 'Languages', targetWeeklyHours: 8 },
  { id: 'sub-3', name: 'Toán Cao Cấp & AI', color: '#8B5CF6', icon: 'Calculator', targetWeeklyHours: 10 },
  { id: 'sub-4', name: 'Khoa Học Dữ Liệu', color: '#F59E0B', icon: 'Database', targetWeeklyHours: 6 },
  { id: 'sub-5', name: 'Kỹ Năng Mềm & Quản Lý', color: '#EC4899', icon: 'Brain', targetWeeklyHours: 4 },
];

const d = new Date();
const year = d.getFullYear();
const month = String(d.getMonth() + 1).padStart(2, '0');
const day = String(d.getDate()).padStart(2, '0');
export const TODAY_STR = `${year}-${month}-${day}`;

export const INITIAL_GOALS: StudyGoal[] = [
  {
    id: 'goal-1',
    title: 'Hoàn thiện REST API & GraphQL cho dự án StudyPulse',
    subject: 'Lập Trình Fullstack',
    targetMinutes: 120,
    completedMinutes: 120,
    isCompleted: true,
    priority: 'High',
    date: TODAY_STR,
    notes: 'Đã hoàn thành phân quyền OAuth2 và middleware JWT',
    googleCalendarSynced: true,
  },
  {
    id: 'goal-2',
    title: 'Luyện 2 bài IELTS Listening Section 3 & 4 + Từ vựng Topic Education',
    subject: 'Tiếng Anh IELTS 7.5',
    targetMinutes: 60,
    completedMinutes: 45,
    isCompleted: false,
    priority: 'High',
    date: TODAY_STR,
    notes: 'Chú ý ghi chép từ đồng nghĩa trong đoạn hội thoại',
    googleCalendarSynced: true,
  },
  {
    id: 'goal-3',
    title: 'Giải 5 bài tập Giải Tích: Ma Trận & Định Thức',
    subject: 'Toán Cao Cấp & AI',
    targetMinutes: 90,
    completedMinutes: 60,
    isCompleted: false,
    priority: 'Medium',
    date: TODAY_STR,
    notes: 'Tham khảo tài liệu giảng dạy trên Google Drive',
    googleCalendarSynced: false,
  },
  {
    id: 'goal-4',
    title: 'Đọc chương 3 Sách Clean Code - Meaningful Names',
    subject: 'Kỹ Năng Mềm & Quản Lý',
    targetMinutes: 30,
    completedMinutes: 30,
    isCompleted: true,
    priority: 'Low',
    date: TODAY_STR,
    notes: 'Tóm tắt các quy tắc đặt tên biến và hàm chuẩn',
    googleCalendarSynced: false,
  },
  {
    id: 'goal-future-1',
    title: 'Thiết kế Mô Hình Cơ Sở Dữ Liệu PostgreSQL & Indexing Optimization',
    subject: 'Khoa Học Dữ Liệu',
    targetMinutes: 90,
    completedMinutes: 0,
    isCompleted: false,
    priority: 'High',
    date: '2026-08-05', // Tomorrow
    notes: 'Tập trung tối ưu các chỉ mục B-Tree và Query Execution Plan',
    googleCalendarSynced: true,
  },
  {
    id: 'goal-future-2',
    title: 'Viết bài luận IELTS Writing Task 2 - Topic Technology & Society',
    subject: 'Tiếng Anh IELTS 7.5',
    targetMinutes: 60,
    completedMinutes: 0,
    isCompleted: false,
    priority: 'High',
    date: '2026-08-05', // Tomorrow
    notes: 'Phân tích dàn bài 4 đoạn, áp dụng ít nhất 5 cấu trúc C1 Advanced',
    googleCalendarSynced: true,
  },
  {
    id: 'goal-future-3',
    title: 'Ôn tập Đại Số Tuyến Tính: Giá Trị Riêng & Vectơ Riêng (Eigenvalues)',
    subject: 'Toán Cao Cấp & AI',
    targetMinutes: 90,
    completedMinutes: 0,
    isCompleted: false,
    priority: 'Medium',
    date: '2026-08-07', // In 3 days
    notes: 'Thực hành tính toán trực tiếp matrix diagonalization',
    googleCalendarSynced: false,
  },
  {
    id: 'goal-future-4',
    title: 'Thực tập triển khai Model Học Máy Linear Regression với Scikit-Learn',
    subject: 'Khoa Học Dữ Liệu',
    targetMinutes: 120,
    completedMinutes: 0,
    isCompleted: false,
    priority: 'High',
    date: '2026-08-10', // Next week
    notes: 'Dự đoán giá nhà và đánh giá sai số MSE / R-Squared',
    googleCalendarSynced: true,
  },
];

export const INITIAL_REMINDERS: ReminderSetting[] = [
  {
    id: 'rem-1',
    title: 'Khởi động buổi sáng: Ôn từ vựng IELTS',
    time: '08:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    enabled: true,
    soundAlert: true,
    type: 'study',
    message: 'Chào buổi sáng! 20 phút Spaced Repetition cho vốn từ vựng sẽ giúp bạn đạt 7.5+',
  },
  {
    id: 'rem-2',
    title: 'Nhắc nhở nghỉ ngơi & Uống nước',
    time: '10:30',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    soundAlert: false,
    type: 'break',
    message: 'Bạn đã tập trung hơn 2 tiếng! Hãy đứng dậy vươn vai 5 phút nào.',
  },
  {
    id: 'rem-3',
    title: 'Phiên học chuyên sâu buổi chiều: Lập trình',
    time: '14:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    enabled: true,
    soundAlert: true,
    type: 'study',
    message: 'Đã đến giờ Code chuyên sâu! Bật Pomodoro 50 phút và chinh phục mục tiêu.',
  },
  {
    id: 'rem-4',
    title: 'Đánh giá & Tổng kết tiến độ ngày',
    time: '21:30',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    soundAlert: true,
    type: 'review',
    message: 'Dành 5 phút kiểm tra chuỗi GitHub Streak và chuẩn bị kế hoạch cho ngày mai!',
  },
];

export const INITIAL_GOOGLE_DOCS: GoogleDriveDoc[] = [
  {
    id: 'gdoc-1',
    title: 'Tài liệu Lộ trình Học React & Node.js 2026.docx',
    type: 'doc',
    url: 'https://docs.google.com/document/d/sample-react-roadmap',
    lastSynced: '2026-08-04 09:15',
    subject: 'Lập Trình Fullstack',
    size: '1.2 MB',
  },
  {
    id: 'gdoc-2',
    title: 'Bảng theo dõi Vocabulary & Colloquial Phrases.xlsx',
    type: 'sheet',
    url: 'https://docs.google.com/spreadsheets/d/sample-ielts-vocab',
    lastSynced: '2026-08-03 18:30',
    subject: 'Tiếng Anh IELTS 7.5',
    size: '850 KB',
  },
  {
    id: 'gdoc-3',
    title: 'Bài giảng Đại Số Tuyến Tính & Machine Learning.pdf',
    type: 'pdf',
    url: 'https://drive.google.com/file/d/sample-linear-algebra',
    lastSynced: '2026-08-02 14:20',
    subject: 'Toán Cao Cấp & AI',
    size: '4.5 MB',
  },
  {
    id: 'gdoc-4',
    title: 'Slide Thuyết Trình System Design & Architecture.pptx',
    type: 'slide',
    url: 'https://docs.google.com/presentation/d/sample-system-design',
    lastSynced: '2026-08-01 11:00',
    subject: 'Lập Trình Fullstack',
    size: '12.8 MB',
  },
];

export const INITIAL_CALENDAR_EVENTS: GoogleCalendarEvent[] = [
  {
    id: 'cal-1',
    title: '🎯 Luyện IELTS Listening & Reading',
    startTime: '08:30',
    endTime: '09:30',
    date: TODAY_STR,
    subject: 'Tiếng Anh IELTS 7.5',
    isSynced: true,
  },
  {
    id: 'cal-2',
    title: '💻 Lập trình StudyPulse API Backend',
    startTime: '14:00',
    endTime: '16:00',
    date: TODAY_STR,
    subject: 'Lập Trình Fullstack',
    isSynced: true,
  },
  {
    id: 'cal-3',
    title: '📐 Giải bài tập Toán Ma Trận',
    startTime: '19:30',
    endTime: '21:00',
    date: TODAY_STR,
    subject: 'Toán Cao Cấp & AI',
    isSynced: false,
  },
];

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'badge-1',
    title: 'Khởi Đầu Kỳ Tích',
    description: 'Hoàn thành bài học hoặc phiên đếm giờ đầu tiên trên StudyPulse',
    icon: 'Rocket',
    unlockedAt: '2026-07-01',
    isUnlocked: true,
    category: 'milestone',
    rarity: 'Common',
    progress: 1,
    maxProgress: 1,
    xpReward: 50,
  },
  {
    id: 'badge-2',
    title: 'Chiến Binh 7 Ngày',
    description: 'Duy trì chuỗi học tập (Streak) 7 ngày liên tục không ngắt quãng',
    icon: 'Flame',
    unlockedAt: '2026-07-08',
    isUnlocked: true,
    category: 'streak',
    rarity: 'Common',
    progress: 7,
    maxProgress: 7,
    xpReward: 100,
  },
  {
    id: 'badge-3',
    title: 'Consistent Learner',
    description: 'Người Học Bền Bỉ - Đạt chuỗi Streak 30 ngày tập trung liên tục',
    icon: 'Award',
    unlockedAt: '2026-08-01',
    isUnlocked: true,
    category: 'streak',
    rarity: 'Rare',
    progress: 32,
    maxProgress: 30,
    xpReward: 200,
  },
  {
    id: 'badge-4',
    title: 'Deep Work Master',
    description: 'Bậc Thầy Deep Work - Tích lũy 50+ giờ đếm giờ Pomodoro chuyên sâu',
    icon: 'Zap',
    unlockedAt: '2026-07-25',
    isUnlocked: true,
    category: 'session',
    rarity: 'Epic',
    progress: 50,
    maxProgress: 50,
    xpReward: 300,
  },
  {
    id: 'badge-5',
    title: 'Early Bird',
    description: 'Chim Sớm Viễn Chinh - Hoàn thành phiên học tập trung trước 08:00 sáng',
    icon: 'Sun',
    unlockedAt: '2026-08-02',
    isUnlocked: true,
    category: 'session',
    rarity: 'Rare',
    progress: 1,
    maxProgress: 1,
    xpReward: 150,
  },
  {
    id: 'badge-6',
    title: 'Night Owl',
    description: 'Học Giả Đêm Khuya - Hoàn thành phiên đếm giờ sau 22:00 tối',
    icon: 'Moon',
    unlockedAt: undefined,
    isUnlocked: false,
    category: 'session',
    rarity: 'Rare',
    progress: 0,
    maxProgress: 1,
    xpReward: 150,
  },
  {
    id: 'badge-7',
    title: 'Kẻ Chinh Phục Mục Tiêu',
    description: 'Hoàn thành tổng cộng 100 nhiệm vụ học tập ngày',
    icon: 'Target',
    unlockedAt: '2026-08-03',
    isUnlocked: true,
    category: 'milestone',
    rarity: 'Rare',
    progress: 142,
    maxProgress: 100,
    xpReward: 200,
  },
  {
    id: 'badge-8',
    title: 'Century Streak',
    description: 'Huyền Thoại 100 Ngày - Chuỗi học tập 100 ngày liên tiếp',
    icon: 'Crown',
    unlockedAt: undefined,
    isUnlocked: false,
    category: 'streak',
    rarity: 'Legendary',
    progress: 32,
    maxProgress: 100,
    xpReward: 500,
  },
  {
    id: 'badge-9',
    title: 'Kỷ Lục Gia 100 Giờ',
    description: 'Tích lũy tổng cộng 100 giờ học trên toàn hệ thống',
    icon: 'Clock',
    unlockedAt: '2026-07-28',
    isUnlocked: true,
    category: 'time',
    rarity: 'Epic',
    progress: 184.5,
    maxProgress: 100,
    xpReward: 350,
  },
  {
    id: 'badge-10',
    title: 'Tri Thức Đa Dạng',
    description: 'Hoàn thành mục tiêu ở ít nhất 4 môn học khác nhau',
    icon: 'BookOpen',
    unlockedAt: '2026-08-03',
    isUnlocked: true,
    category: 'milestone',
    rarity: 'Rare',
    progress: 4,
    maxProgress: 4,
    xpReward: 180,
  },
  {
    id: 'badge-11',
    title: 'Chiến Binh Cuối Tuần',
    description: 'Tích lũy từ 3 giờ học trở lên trong các ngày Thứ 7 và Chủ Nhật',
    icon: 'ShieldCheck',
    unlockedAt: undefined,
    isUnlocked: false,
    category: 'time',
    rarity: 'Rare',
    progress: 1.5,
    maxProgress: 3,
    xpReward: 160,
  },
  {
    id: 'badge-12',
    title: 'Khai Phá Gemini AI',
    description: 'Sử dụng AI Gemini tạo Lộ trình học tập hoặc Phân tích báo cáo tuần',
    icon: 'Sparkles',
    unlockedAt: '2026-08-04',
    isUnlocked: true,
    category: 'milestone',
    rarity: 'Common',
    progress: 1,
    maxProgress: 1,
    xpReward: 120,
  },
];

// Helper to generate 365 days of streak history
export function generateStreakData(endDateStr: string = TODAY_STR): StreakDay[] {
  const days: StreakDay[] = [];
  const endDate = new Date(endDateStr);

  for (let i = 364; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Generate semi-random study activity with high consistency in recent weeks
    const dayOfWeek = d.getDay(); // 0 is Sun
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Simulate steady user engagement with realistic variance
    let minutes = 0;
    const randomFactor = Math.random();

    if (i < 35) {
      // Last month: high consistency (streak active!)
      minutes = isWeekend ? Math.floor(180 + randomFactor * 180) : Math.floor(150 + randomFactor * 210);
    } else if (i < 120) {
      // 2-4 months ago
      minutes = randomFactor > 0.15 ? Math.floor(90 + randomFactor * 200) : 0;
    } else if (i < 250) {
      // 4-8 months ago
      minutes = randomFactor > 0.25 ? Math.floor(60 + randomFactor * 180) : 0;
    } else {
      // Rest of the year
      minutes = randomFactor > 0.35 ? Math.floor(40 + randomFactor * 150) : 0;
    }

    if (dateStr === TODAY_STR) {
      minutes = 255; // 4h 15m done today
    }

    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    if (minutes > 0 && minutes <= 60) intensity = 1;
    else if (minutes > 60 && minutes <= 150) intensity = 2;
    else if (minutes > 150 && minutes <= 270) intensity = 3;
    else if (minutes > 270) intensity = 4;

    days.push({
      date: dateStr,
      studyMinutes: minutes,
      goalsCompleted: minutes > 0 ? Math.min(5, Math.floor(minutes / 50) + 1) : 0,
      focusScore: minutes > 0 ? Math.min(100, 75 + Math.floor(randomFactor * 23)) : 0,
      intensity,
    });
  }

  return days;
}
