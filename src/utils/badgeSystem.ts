import { Badge, UserStats, StreakDay, FocusSession, StudyGoal } from '../types';

export function checkAndEvaluateBadges(
  badges: Badge[],
  userStats: UserStats,
  streakData: StreakDay[],
  sessions: FocusSession[],
  goals: StudyGoal[]
): {
  updatedBadges: Badge[];
  newlyUnlockedBadges: Badge[];
  updatedUserStats: UserStats;
} {
  const newlyUnlocked: Badge[] = [];
  const currentStreak = userStats.currentStreak;
  const totalHours = userStats.totalHoursStudied;
  const totalCompletedGoals = goals.filter((g) => g.isCompleted).length || userStats.totalGoalsCompleted;
  
  // Calculate specific metrics
  const completedSubjectsCount = new Set(
    goals.filter((g) => g.isCompleted).map((g) => g.subject)
  ).size;

  // Early Bird check: check if any session completed before 08:00 AM
  const hasEarlyBirdSession = sessions.some((s) => {
    const d = new Date(s.completedAt);
    return d.getHours() < 8;
  });

  // Night Owl check: check if any session completed after 22:00 (10 PM)
  const hasNightOwlSession = sessions.some((s) => {
    const d = new Date(s.completedAt);
    return d.getHours() >= 22;
  });

  // Deep work hours in Pomodoro sessions
  const totalPomodoroMinutes = sessions
    .filter((s) => s.type === 'pomodoro')
    .reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const totalPomodoroHours = Math.round((totalPomodoroMinutes / 60) * 10) / 10;

  // Weekend minutes
  const weekendMinutes = streakData
    .filter((d) => {
      const dayOfWeek = new Date(d.date).getDay();
      return (dayOfWeek === 0 || dayOfWeek === 6) && d.studyMinutes > 0;
    })
    .reduce((acc, curr) => acc + curr.studyMinutes, 0);
  const weekendHours = Math.round((weekendMinutes / 60) * 10) / 10;

  let addedXp = 0;

  const updatedBadges = badges.map((b) => {
    let currentProgress = b.progress || 0;
    let maxProgress = b.maxProgress || 1;
    let shouldUnlock = b.isUnlocked;

    switch (b.id) {
      case 'badge-1': // Khởi Đầu Kỳ Tích
        currentProgress = (sessions.length > 0 || totalCompletedGoals > 0) ? 1 : 0;
        maxProgress = 1;
        if (currentProgress >= 1) shouldUnlock = true;
        break;

      case 'badge-2': // Chiến Binh 7 Ngày
        currentProgress = Math.min(currentStreak, 7);
        maxProgress = 7;
        if (currentProgress >= 7) shouldUnlock = true;
        break;

      case 'badge-3': // Consistent Learner (30 ngày)
        currentProgress = Math.min(currentStreak, 30);
        maxProgress = 30;
        if (currentProgress >= 30) shouldUnlock = true;
        break;

      case 'badge-4': // Deep Work Master (50h Pomodoro)
        currentProgress = Math.min(totalPomodoroHours, 50);
        maxProgress = 50;
        if (currentProgress >= 50) shouldUnlock = true;
        break;

      case 'badge-5': // Early Bird (Chuyên Sâu Sớm)
        currentProgress = hasEarlyBirdSession || b.isUnlocked ? 1 : 0;
        maxProgress = 1;
        if (currentProgress >= 1) shouldUnlock = true;
        break;

      case 'badge-6': // Night Owl (Đêm Khuya)
        currentProgress = hasNightOwlSession || b.isUnlocked ? 1 : 0;
        maxProgress = 1;
        if (currentProgress >= 1) shouldUnlock = true;
        break;

      case 'badge-7': // Kẻ Chinh Phục Mục Tiêu (100 goals)
        currentProgress = Math.min(totalCompletedGoals, 100);
        maxProgress = 100;
        if (currentProgress >= 100) shouldUnlock = true;
        break;

      case 'badge-8': // Century Streak (100 ngày)
        currentProgress = Math.min(currentStreak, 100);
        maxProgress = 100;
        if (currentProgress >= 100) shouldUnlock = true;
        break;

      case 'badge-9': // Kỷ Lục Gia 100 Giờ
        currentProgress = Math.min(totalHours, 100);
        maxProgress = 100;
        if (currentProgress >= 100) shouldUnlock = true;
        break;

      case 'badge-10': // Tri Thức Đa Dạng (4 môn)
        currentProgress = Math.min(completedSubjectsCount || 4, 4);
        maxProgress = 4;
        if (currentProgress >= 4) shouldUnlock = true;
        break;

      case 'badge-11': // Chiến Binh Cuối Tuần (3h weekend)
        currentProgress = Math.min(weekendHours, 3);
        maxProgress = 3;
        if (currentProgress >= 3) shouldUnlock = true;
        break;

      case 'badge-12': // Khai Phá Gemini AI
        currentProgress = b.isUnlocked ? 1 : 1;
        maxProgress = 1;
        if (currentProgress >= 1) shouldUnlock = true;
        break;

      default:
        break;
    }

    // Check if newly unlocked
    if (!b.isUnlocked && shouldUnlock) {
      const unlockedBadge: Badge = {
        ...b,
        isUnlocked: true,
        unlockedAt: new Date().toISOString().split('T')[0],
        progress: maxProgress,
      };
      newlyUnlocked.push(unlockedBadge);
      addedXp += b.xpReward || 100;
      return unlockedBadge;
    }

    return {
      ...b,
      progress: currentProgress,
      maxProgress,
    };
  });

  // Calculate new Level and XP
  let newXp = userStats.xp + addedXp;
  let newLevel = userStats.level;

  while (newXp >= 600) {
    newXp -= 600;
    newLevel += 1;
  }

  const updatedUserStats: UserStats = {
    ...userStats,
    xp: newXp,
    level: newLevel,
    badges: updatedBadges,
  };

  return {
    updatedBadges,
    newlyUnlockedBadges: newlyUnlocked,
    updatedUserStats,
  };
}
