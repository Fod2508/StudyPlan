import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { GithubStreak } from './components/GithubStreak';
import { DailyGoals } from './components/DailyGoals';
import { WeeklyAnalytics } from './components/WeeklyAnalytics';
import { SmartNotifications } from './components/SmartNotifications';
import { GoogleEcosystem } from './components/GoogleEcosystem';
import { AiRoadmap } from './components/AiRoadmap';
import { PomodoroTimer } from './components/PomodoroTimer';
import { BadgeShowcase } from './components/BadgeShowcase';
import { BadgeUnlockModal } from './components/BadgeUnlockModal';
import { StudyRoomComponent } from './components/StudyRoom';
import { WeeklyEmailModal } from './components/WeeklyEmailModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { auth, onAuthStateChanged, type User } from './firebase';
import {
  StudyGoal,
  StreakDay,
  Subject,
  ReminderSetting,
  GoogleDriveDoc,
  GoogleCalendarEvent,
  WeeklyAnalysis,
  FocusSession,
  UserStats,
  Badge,
  UserProfile,
} from './types';
import { SubjectManagerModal } from './components/SubjectManagerModal';
import {
  loadStoredData,
  saveGoals,
  saveStreak,
  saveSubjects,
  saveReminders,
  saveDocs,
  saveCalendar,
  saveSessions,
  saveAnalysis,
  loadUserProfile,
  saveUserProfile,
} from './utils/storage';
import { checkAndEvaluateBadges } from './utils/badgeSystem';
import { TODAY_STR } from './data/initialData';
import { Clock, Award, BarChart3, Compass, Calendar, Bell } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('goals');
  const [badgesSubTab, setBadgesSubTab] = useState<'badges' | 'analytics'>('badges');
  const [aiSubTab, setAiSubTab] = useState<'ai' | 'google' | 'reminders'>('ai');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_STR);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [googleConnected, setGoogleConnected] = useState<boolean>(true);

  // Focus modal state
  const [isFocusModalOpen, setIsFocusModalOpen] = useState<boolean>(false);
  const [activeFocusGoal, setActiveFocusGoal] = useState<StudyGoal | null>(null);

  // Badge Unlock Modal State
  const [unlockedBadgeModal, setUnlockedBadgeModal] = useState<Badge | null>(null);

  // Subject Manager Modal State
  const [isSubjectManagerOpen, setIsSubjectManagerOpen] = useState<boolean>(false);

  // Weekly Email Modal State
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);

  // Firebase Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // User Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => loadUserProfile());
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  const handleSaveProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    saveUserProfile(updatedProfile);
  };

  // Application State
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [streakData, setStreakData] = useState<StreakDay[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [reminders, setReminders] = useState<ReminderSetting[]>([]);
  const [docs, setDocs] = useState<GoogleDriveDoc[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    currentStreak: 32,
    longestStreak: 45,
    totalHoursStudied: 184.5,
    totalGoalsCompleted: 142,
    level: 18,
    xp: 420,
    badges: [],
  });
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [analysis, setAnalysis] = useState<WeeklyAnalysis | null>(null);

  // Initial Load
  useEffect(() => {
    const data = loadStoredData();
    setGoals(data.goals);
    setStreakData(data.streak);
    setSubjects(data.subjects);
    setReminders(data.reminders);
    setDocs(data.docs);
    setCalendarEvents(data.calendar);
    setSessions(data.sessions);
    setAnalysis(data.analysis);

    // Initial Badge Evaluation
    const { updatedBadges, updatedUserStats } = checkAndEvaluateBadges(
      data.userStats.badges,
      data.userStats,
      data.streak,
      data.sessions,
      data.goals
    );

    setUserStats({
      ...updatedUserStats,
      badges: updatedBadges,
    });
  }, []);

  // Firebase Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Helper to trigger badge re-evaluation after user actions
  const evaluateAndTriggerBadges = (
    currentGoals: StudyGoal[],
    currentStreak: StreakDay[],
    currentSessions: FocusSession[],
    currentStats: UserStats
  ) => {
    const { updatedBadges, newlyUnlockedBadges, updatedUserStats } = checkAndEvaluateBadges(
      currentStats.badges,
      currentStats,
      currentStreak,
      currentSessions,
      currentGoals
    );

    setUserStats({
      ...updatedUserStats,
      badges: updatedBadges,
    });

    if (newlyUnlockedBadges.length > 0) {
      setUnlockedBadgeModal(newlyUnlockedBadges[0]);
    }
  };

  // Sync state changes to LocalStorage
  const handleAddGoal = (newGoalData: Omit<StudyGoal, 'id'>) => {
    const newGoal: StudyGoal = {
      ...newGoalData,
      id: `goal-${Date.now()}`,
    };
    const updatedGoals = [newGoal, ...goals];
    setGoals(updatedGoals);
    saveGoals(updatedGoals);

    // Auto add event to Google Calendar if selected
    if (newGoal.googleCalendarSynced) {
      const newCalEvent: GoogleCalendarEvent = {
        id: `cal-${Date.now()}`,
        title: `🎯 ${newGoal.title}`,
        startTime: '10:00',
        endTime: '11:00',
        date: newGoal.date,
        subject: newGoal.subject,
        isSynced: true,
      };
      const updatedCal = [newCalEvent, ...calendarEvents];
      setCalendarEvents(updatedCal);
      saveCalendar(updatedCal);
    }
  };

  const handleToggleGoal = (id: string) => {
    const updated = goals.map((g) => {
      if (g.id === id) {
        const isComp = !g.isCompleted;
        return {
          ...g,
          isCompleted: isComp,
          completedMinutes: isComp ? g.targetMinutes : 0,
        };
      }
      return g;
    });
    setGoals(updated);
    saveGoals(updated);
    updateStreakForDate(selectedDate, 0); // Refresh stats
    evaluateAndTriggerBadges(updated, streakData, sessions, userStats);
  };

  const handleUpdateGoalProgress = (id: string, addedMinutes: number) => {
    const updated = goals.map((g) => {
      if (g.id === id) {
        const newCompleted = Math.min(g.targetMinutes, g.completedMinutes + addedMinutes);
        return {
          ...g,
          completedMinutes: newCompleted,
          isCompleted: newCompleted >= g.targetMinutes,
        };
      }
      return g;
    });
    setGoals(updated);
    saveGoals(updated);
    updateStreakForDate(selectedDate, addedMinutes);
    evaluateAndTriggerBadges(updated, streakData, sessions, userStats);
  };

  const handleDeleteGoal = (id: string) => {
    const updated = goals.filter((g) => g.id !== id);
    setGoals(updated);
    saveGoals(updated);
  };

  const handleUpdateGoalDate = (id: string, newDate: string) => {
    const updated = goals.map((g) => {
      if (g.id === id) {
        return {
          ...g,
          date: newDate,
        };
      }
      return g;
    });
    setGoals(updated);
    saveGoals(updated);
  };

  const handleUpdateGoalPriority = (id: string, newPriority: PriorityLevel) => {
    const updated = goals.map((g) => {
      if (g.id === id) {
        return {
          ...g,
          priority: newPriority,
        };
      }
      return g;
    });
    setGoals(updated);
    saveGoals(updated);
  };

  // Subject Management Handlers
  const handleAddSubject = (newSubjectData: Omit<Subject, 'id'>): Subject => {
    const created: Subject = {
      ...newSubjectData,
      id: `sub-${Date.now()}`,
    };
    const updated = [...subjects, created];
    setSubjects(updated);
    saveSubjects(updated);
    return created;
  };

  const handleUpdateSubject = (id: string, updatedFields: Partial<Subject>) => {
    const updated = subjects.map((s) => (s.id === id ? { ...s, ...updatedFields } : s));
    setSubjects(updated);
    saveSubjects(updated);
  };

  const handleDeleteSubject = (id: string) => {
    const updated = subjects.filter((s) => s.id !== id);
    setSubjects(updated);
    saveSubjects(updated);
  };

  // Update streak matrix for specific date
  const updateStreakForDate = (dateStr: string, addedMinutes: number) => {
    const updatedStreak = streakData.map((d) => {
      if (d.date === dateStr) {
        const newMinutes = d.studyMinutes + addedMinutes;
        let intensity: 0 | 1 | 2 | 3 | 4 = 0;
        if (newMinutes > 0 && newMinutes <= 60) intensity = 1;
        else if (newMinutes > 60 && newMinutes <= 150) intensity = 2;
        else if (newMinutes > 150 && newMinutes <= 270) intensity = 3;
        else if (newMinutes > 270) intensity = 4;

        return {
          ...d,
          studyMinutes: newMinutes,
          intensity,
        };
      }
      return d;
    });

    setStreakData(updatedStreak);
    saveStreak(updatedStreak);

    // Refresh UserStats total
    const totalMins = updatedStreak.reduce((acc, curr) => acc + curr.studyMinutes, 0);
    setUserStats((prev) => ({
      ...prev,
      totalHoursStudied: Math.round((totalMins / 60) * 10) / 10,
    }));
  };

  // Focus Session Finish Handler
  const handleFinishFocusSession = (minutes: number, goalId?: string, qualityScore: number = 5) => {
    if (goalId) {
      handleUpdateGoalProgress(goalId, minutes);
    } else {
      updateStreakForDate(TODAY_STR, minutes);
    }

    const newSession: FocusSession = {
      id: `sess-${Date.now()}`,
      goalId,
      subject: activeFocusGoal ? activeFocusGoal.subject : 'Chuyên Sâu',
      durationMinutes: minutes,
      completedAt: new Date().toISOString(),
      qualityScore,
      type: 'pomodoro',
    };

    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    saveSessions(updatedSessions);
    evaluateAndTriggerBadges(goals, streakData, updatedSessions, userStats);
  };

  // Reminders handlers
  const handleToggleReminder = (id: string) => {
    const updated = reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
    setReminders(updated);
    saveReminders(updated);
  };

  const handleAddReminder = (newRem: Omit<ReminderSetting, 'id'>) => {
    const updated = [{ ...newRem, id: `rem-${Date.now()}` }, ...reminders];
    setReminders(updated);
    saveReminders(updated);
  };

  const handleDeleteReminder = (id: string) => {
    const updated = reminders.filter((r) => r.id !== id);
    setReminders(updated);
    saveReminders(updated);
  };

  // Drive docs handlers
  const handleAddDoc = (newDoc: Omit<GoogleDriveDoc, 'id'>) => {
    const updated = [{ ...newDoc, id: `doc-${Date.now()}` }, ...docs];
    setDocs(updated);
    saveDocs(updated);
  };

  const handleDeleteDoc = (id: string) => {
    const updated = docs.filter((d) => d.id !== id);
    setDocs(updated);
    saveDocs(updated);
  };

  const handleStartFocusForGoal = (goal: StudyGoal) => {
    setActiveFocusGoal(goal);
    setIsFocusModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-600 selection:text-white">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userStats={userStats}
        reminders={reminders}
        onOpenFocusModal={() => {
          setActiveFocusGoal(null);
          setIsFocusModalOpen(true);
        }}
        googleConnected={googleConnected}
        onToggleGoogleConnect={() => setGoogleConnected(!googleConnected)}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onOpenSubjectManager={() => setIsSubjectManagerOpen(true)}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        userProfile={userProfile}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'streak' && (
          <GithubStreak
            streakData={streakData}
            userStats={userStats}
            onOpenFocusModal={() => {
              setActiveFocusGoal(null);
              setIsFocusModalOpen(true);
            }}
            onOpenGoalTab={() => setActiveTab('goals')}
            onOpenBadgeTab={() => setActiveTab('badges')}
          />
        )}

        {activeTab === 'goals' && (
          <DailyGoals
            goals={goals}
            subjects={subjects}
            onAddGoal={handleAddGoal}
            onToggleGoal={handleToggleGoal}
            onUpdateGoalProgress={handleUpdateGoalProgress}
            onUpdateGoalDate={handleUpdateGoalDate}
            onUpdateGoalPriority={handleUpdateGoalPriority}
            onDeleteGoal={handleDeleteGoal}
            onStartFocusSession={handleStartFocusForGoal}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            onOpenSubjectManager={() => setIsSubjectManagerOpen(true)}
            onAddSubject={handleAddSubject}
          />
        )}

        {activeTab === 'studyroom' && (
          <StudyRoomComponent
            userStatsTotalHours={userStats.totalHoursStudied}
            subjects={subjects}
            onAddFocusMinutes={(mins) => updateStreakForDate(TODAY_STR, mins)}
          />
        )}

        {(activeTab === 'badges' || activeTab === 'analytics') && (
          <div className="space-y-6">
            {/* Sub-tab segmented pill controller */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-1 sm:gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => {
                    setActiveTab('badges');
                    setBadgesSubTab('badges');
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    badgesSubTab === 'badges'
                      ? 'bg-white text-blue-700 shadow-2xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Bộ Huy Hiệu & Cấp Độ</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('badges');
                    setBadgesSubTab('analytics');
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    badgesSubTab === 'analytics'
                      ? 'bg-white text-blue-700 shadow-2xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span>Biểu Đồ Analytics</span>
                </button>
              </div>
            </div>

            {badgesSubTab === 'badges' ? (
              <BadgeShowcase
                userStats={userStats}
                badges={userStats.badges}
                onOpenFocusModal={() => {
                  setActiveFocusGoal(null);
                  setIsFocusModalOpen(true);
                }}
                onOpenGoalTab={() => setActiveTab('goals')}
                onOpenStreakTab={() => setActiveTab('streak')}
              />
            ) : (
              <WeeklyAnalytics
                streakData={streakData}
                subjects={subjects}
                savedAnalysis={analysis}
                onSaveAnalysis={(ans) => {
                  setAnalysis(ans);
                  saveAnalysis(ans);
                }}
                onOpenEmailModal={() => setIsEmailModalOpen(true)}
              />
            )}
          </div>
        )}

        {(activeTab === 'ai' || activeTab === 'google' || activeTab === 'reminders') && (
          <div className="space-y-6">
            {/* Sub-tab segmented pill controller */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1 sm:gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                <button
                  onClick={() => {
                    setActiveTab('ai');
                    setAiSubTab('ai');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    aiSubTab === 'ai'
                      ? 'bg-white text-blue-700 shadow-2xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Compass className="w-4 h-4 text-purple-600" />
                  <span>Lộ Trình AI Gemini</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('ai');
                    setAiSubTab('google');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    aiSubTab === 'google'
                      ? 'bg-white text-blue-700 shadow-2xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>Google Ecosystem</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('ai');
                    setAiSubTab('reminders');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    aiSubTab === 'reminders'
                      ? 'bg-white text-blue-700 shadow-2xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Bell className="w-4 h-4 text-blue-600" />
                  <span>Nhắc Nhở Thông Minh</span>
                </button>
              </div>
            </div>

            {aiSubTab === 'ai' && (
              <AiRoadmap subjects={subjects} onAddGeneratedGoal={handleAddGoal} />
            )}

            {aiSubTab === 'google' && (
              <GoogleEcosystem
                calendarEvents={calendarEvents}
                driveDocs={docs}
                subjects={subjects}
                googleConnected={googleConnected}
                onToggleConnect={() => setGoogleConnected(!googleConnected)}
                onAddDoc={handleAddDoc}
                onDeleteDoc={handleDeleteDoc}
                onAddCalendarEvent={(evt) => {
                  const updated = [{ ...evt, id: `cal-${Date.now()}` }, ...calendarEvents];
                  setCalendarEvents(updated);
                  saveCalendar(updated);
                }}
              />
            )}

            {aiSubTab === 'reminders' && (
              <SmartNotifications
                reminders={reminders}
                onToggleReminder={handleToggleReminder}
                onAddReminder={handleAddReminder}
                onDeleteReminder={handleDeleteReminder}
                soundEnabled={soundEnabled}
              />
            )}
          </div>
        )}
      </main>

      {/* Floating Quick Pomodoro Trigger */}
      <button
        onClick={() => {
          setActiveFocusGoal(null);
          setIsFocusModalOpen(true);
        }}
        className="fixed bottom-6 right-6 z-30 px-5 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-blue-500/20"
        title="Bắt đầu Pomodoro đếm giờ ngay"
      >
        <Clock className="w-5 h-5 text-white" />
        <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">
          Tập Trung
        </span>
      </button>

      {/* Pomodoro Focus Timer Modal */}
      <PomodoroTimer
        isOpen={isFocusModalOpen}
        onClose={() => setIsFocusModalOpen(false)}
        selectedGoal={activeFocusGoal}
        onFinishSession={handleFinishFocusSession}
      />

      {/* Badge Unlock Celebration Modal */}
      <BadgeUnlockModal
        badge={unlockedBadgeModal}
        onClose={() => setUnlockedBadgeModal(null)}
        onViewBadges={() => {
          setUnlockedBadgeModal(null);
          setActiveTab('badges');
        }}
      />

      {/* Subject & Topic Manager Modal */}
      <SubjectManagerModal
        isOpen={isSubjectManagerOpen}
        onClose={() => setIsSubjectManagerOpen(false)}
        subjects={subjects}
        onAddSubject={handleAddSubject}
        onUpdateSubject={handleUpdateSubject}
        onDeleteSubject={handleDeleteSubject}
      />

      {/* Weekly Automated Email Digest Simulation Modal */}
      <WeeklyEmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        streakData={streakData}
        subjects={subjects}
        userStats={userStats}
      />

      {/* Firebase Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
      />

      {/* User Profile & Timezone Settings Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={userProfile}
        onSaveProfile={handleSaveProfile}
        currentUser={currentUser}
      />
    </div>
  );
}
