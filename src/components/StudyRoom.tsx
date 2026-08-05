import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Radio,
  BookOpen,
  Code,
  Timer,
  Moon,
  Flame,
  Sparkles,
  Clock,
  Volume2,
  VolumeX,
  Plus,
  Send,
  ThumbsUp,
  Coffee,
  Trophy,
  Search,
  LogOut,
  MessageSquare,
  Award,
  Zap,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  Crown,
  ShieldCheck,
  X,
  Filter,
  BarChart2,
  Heart,
  Smile,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VirtualStudyRoom, StudyRoomMember, StudyRoomMessage, Subject } from '../types';
import { INITIAL_STUDY_ROOMS, INITIAL_ROOM_MESSAGES } from '../data/initialStudyRooms';
import { ambientPlayer, playCompletionChime, playNotificationTone } from '../utils/audio';

interface StudyRoomProps {
  userStatsTotalHours: number;
  subjects: Subject[];
  onAddFocusMinutes: (minutes: number) => void;
}

export const StudyRoomComponent: React.FC<StudyRoomProps> = ({
  userStatsTotalHours,
  subjects,
  onAddFocusMinutes,
}) => {
  // State for all rooms and messages
  const [rooms, setRooms] = useState<VirtualStudyRoom[]>(INITIAL_STUDY_ROOMS);
  const [roomMessages, setRoomMessages] = useState<Record<string, StudyRoomMessage[]>>(INITIAL_ROOM_MESSAGES);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Room creation modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDesc, setNewRoomDesc] = useState('');
  const [newRoomCategory, setNewRoomCategory] = useState<VirtualStudyRoom['category']>('Silent');
  const [newRoomSound, setNewRoomSound] = useState<VirtualStudyRoom['ambientSound']>('rain');

  // Active room state (inside room)
  const [userTask, setUserTask] = useState('Đang ôn tập kiến thức tổng hợp');
  const [userSubject, setUserSubject] = useState(subjects[0]?.name || 'Lập Trình Fullstack');

  // Interactive Co-Studying Timer inside room
  const [isStudyingInRoom, setIsStudyingInRoom] = useState(false);
  const [pomoSecondsLeft, setPomoSecondsLeft] = useState(25 * 60);
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [sessionMinutesEarned, setSessionMinutesEarned] = useState(0);

  // Ambient Audio state
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(0.25);
  const [selectedSoundType, setSelectedSoundType] = useState<'rain' | 'lofi' | 'forest' | 'whitenoise'>('rain');

  // Chat message input
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Floating kudos reaction notification
  const [activeKudosAnim, setActiveKudosAnim] = useState<{ icon: string; sender: string; text: string } | null>(null);

  // Room Leaderboard modal
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Current active room object
  const activeRoom = rooms.find((r) => r.id === activeRoomId);

  // Filtered rooms list
  const filteredRooms = rooms.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || r.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Total hours studied by everyone across all study rooms
  const grandTotalRoomsHours = rooms.reduce((sum, r) => sum + r.totalRoomHours, 0);
  const totalActiveOnlineUsers = rooms.reduce((sum, r) => sum + r.members.length, 0);

  // Timer interval effect inside room
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPomoRunning && pomoSecondsLeft > 0) {
      timer = setInterval(() => {
        setPomoSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsPomoRunning(false);
            playCompletionChime();
            confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
            onAddFocusMinutes(25);
            setSessionMinutesEarned((m) => m + 25);

            // Update room total hours & user's today minutes
            if (activeRoomId) {
              setRooms((prevRooms) =>
                prevRooms.map((rm) => {
                  if (rm.id === activeRoomId) {
                    return {
                      ...rm,
                      totalRoomHours: Number((rm.totalRoomHours + 0.42).toFixed(1)),
                      members: rm.members.map((m) =>
                        m.isCurrentUser
                          ? { ...m, todayMinutes: m.todayMinutes + 25, totalHoursStudied: Number((m.totalHoursStudied + 0.42).toFixed(1)) }
                          : m
                      ),
                    };
                  }
                  return rm;
                })
              );

              // Add milestone system message
              addSystemMessage(activeRoomId, '🏆 Bạn vừa hoàn thành thành công 1 phiên Sprint Pomodoro 25 phút trong phòng!');
            }
            return 25 * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPomoRunning, pomoSecondsLeft, activeRoomId]);

  // Scroll chat to bottom when messages change
  useEffect(() => {
    if (activeRoomId) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [roomMessages, activeRoomId]);

  // Handle joining a room
  const handleJoinRoom = (room: VirtualStudyRoom) => {
    setActiveRoomId(room.id);
    setSelectedSoundType(
      room.ambientSound === 'lofi'
        ? 'lofi'
        : room.ambientSound === 'cafe'
        ? 'forest'
        : room.ambientSound === 'waves'
        ? 'whitenoise'
        : 'rain'
    );

    // Add current user to member list if not already present
    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id === room.id) {
          const hasUser = r.members.some((m) => m.isCurrentUser);
          if (hasUser) return r;

          const currentMember: StudyRoomMember = {
            id: 'user-self',
            name: 'Bạn (Học Viên StudyPulse)',
            avatar: '🎯',
            subject: userSubject,
            currentTask: userTask,
            todayMinutes: sessionMinutesEarned,
            totalHoursStudied: Number(userStatsTotalHours.toFixed(1)),
            status: 'focusing',
            focusMinutesLeft: Math.ceil(pomoSecondsLeft / 60),
            level: 1,
            joinedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
            isCurrentUser: true,
          };

          return {
            ...r,
            members: [currentMember, ...r.members],
          };
        }
        return r;
      })
    );

    // Broadcast system message
    addSystemMessage(room.id, `👋 Bạn đã tham gia ${room.name}. Hãy cùng các học viên khác tập trung học nhé!`);
  };

  // Handle leaving room
  const handleLeaveRoom = () => {
    if (ambientPlaying) {
      ambientPlayer.stop();
      setAmbientPlaying(false);
    }
    setIsPomoRunning(false);
    setIsStudyingInRoom(false);
    setActiveRoomId(null);
  };

  // Add system message to room chat
  const addSystemMessage = (roomId: string, text: string) => {
    const sysMsg: StudyRoomMessage = {
      id: `sys-${Date.now()}`,
      senderId: 'system',
      senderName: 'Hệ Thống',
      senderAvatar: '🔔',
      text,
      type: 'system',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setRoomMessages((prev) => ({
      ...prev,
      [roomId]: [...(prev[roomId] || []), sysMsg],
    }));
  };

  // Handle sending chat message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeRoomId) return;

    const newMsg: StudyRoomMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'user-self',
      senderName: 'Bạn',
      senderAvatar: '🎯',
      text: chatInput.trim(),
      type: 'chat',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setRoomMessages((prev) => ({
      ...prev,
      [activeRoomId]: [...(prev[activeRoomId] || []), newMsg],
    }));

    setChatInput('');
  };

  // Handle sending kudos / social encouragement to a member
  const handleSendKudos = (targetMember: StudyRoomMember, icon: string, text: string) => {
    if (!activeRoomId) return;

    playNotificationTone();

    // Trigger animation badge
    setActiveKudosAnim({
      icon,
      sender: 'Bạn',
      text: `đã truyền động lực cho ${targetMember.name}: "${text}" ${icon}`,
    });
    setTimeout(() => setActiveKudosAnim(null), 3500);

    // Append kudos to chat
    const kudosMsg: StudyRoomMessage = {
      id: `kudos-${Date.now()}`,
      senderId: 'user-self',
      senderName: 'Bạn',
      senderAvatar: '🎯',
      text: `đã gửi lời động viên cho ${targetMember.name}: "${text}"`,
      type: 'kudos',
      kudosIcon: icon,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setRoomMessages((prev) => ({
      ...prev,
      [activeRoomId]: [...(prev[activeRoomId] || []), kudosMsg],
    }));
  };

  // Handle Ambient Sound Toggle
  const handleToggleAmbientSound = () => {
    if (ambientPlaying) {
      ambientPlayer.stop();
      setAmbientPlaying(false);
    } else {
      ambientPlayer.start(selectedSoundType, ambientVolume);
      setAmbientPlaying(true);
    }
  };

  // Create new room form submit
  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    const newRoom: VirtualStudyRoom = {
      id: `room-${Date.now()}`,
      name: newRoomName.trim(),
      description: newRoomDesc.trim() || 'Phòng học ảo tự chọn dành cho học viên tập trung cao độ.',
      category: newRoomCategory,
      icon: 'BookOpen',
      ambientSound: newRoomSound,
      maxCapacity: 15,
      totalRoomHours: 0,
      activePomodoroMinutes: 25,
      createdByName: 'Bạn',
      members: [],
    };

    setRooms((prev) => [newRoom, ...prev]);
    setShowCreateModal(false);
    setNewRoomName('');
    setNewRoomDesc('');
    handleJoinRoom(newRoom);
  };

  // Update current user task inside room
  const handleUpdateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoomId) return;

    setRooms((prev) =>
      prev.map((r) => {
        if (r.id === activeRoomId) {
          return {
            ...r,
            members: r.members.map((m) =>
              m.isCurrentUser ? { ...m, currentTask: userTask, subject: userSubject } : m
            ),
          };
        }
        return r;
      })
    );
  };

  // Render Category Icon helper
  const renderCategoryIcon = (cat: VirtualStudyRoom['category']) => {
    switch (cat) {
      case 'Silent':
        return <BookOpen className="w-4 h-4 text-blue-600" />;
      case 'Group Pomodoro':
        return <Timer className="w-4 h-4 text-emerald-600" />;
      case 'Subject Specific':
        return <Code className="w-4 h-4 text-purple-600" />;
      case 'Night Owl':
        return <Moon className="w-4 h-4 text-indigo-600" />;
      default:
        return <Radio className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* GLOBAL BANNER & OVERVIEW STATS */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
              <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" /> Không Gian Học Tập Cộng Đồng Realtime
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Phòng Học Ảo Đồng Đồng (Virtual Study Rooms)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Cùng nhau học tập trực tuyến, theo dõi <strong className="text-amber-300">tổng số giờ học tích lũy của các bạn đồng học</strong>, gửi lời động viên và tạo áp lực tích cực giúp bạn duy trì kỷ luật mỗi ngày!
            </p>
          </div>

          {/* Social Motivation Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 shrink-0">
            <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl text-center shadow-xs">
              <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[11px] font-semibold mb-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Tổng Giờ Học Các Bạn
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-amber-400">
                {grandTotalRoomsHours.toFixed(1)}h
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Giờ tích lũy trong các phòng</p>
            </div>

            <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl text-center shadow-xs">
              <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[11px] font-semibold mb-1">
                <Users className="w-3.5 h-3.5 text-blue-400" /> Đang Cùng Tập Trung
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-blue-400">
                {totalActiveOnlineUsers} Học viên
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Đang phát sóng trực tuyến</p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Kudos Reaction Toast Notification */}
      {activeKudosAnim && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 text-white border border-amber-400/50 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <span className="text-2xl">{activeKudosAnim.icon}</span>
          <div className="text-xs">
            <strong className="text-amber-300 block font-semibold">{activeKudosAnim.sender}</strong>
            <p className="text-slate-200">{activeKudosAnim.text}</p>
          </div>
        </div>
      )}

      {/* VIEW 1: BROWSE ALL ROOMS (IF NOT INSIDE ROOM) */}
      {!activeRoomId ? (
        <div className="space-y-6">
          {/* Filter & Action Bar */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm phòng theo tên, môn học hoặc chủ đề..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {['ALL', 'Silent', 'Group Pomodoro', 'Subject Specific', 'Night Owl'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap border ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat === 'ALL'
                    ? 'Tất cả phòng'
                    : cat === 'Silent'
                    ? '🤫 Yên Lặng'
                    : cat === 'Group Pomodoro'
                    ? '⏱️ Pomodoro Sprint'
                    : cat === 'Subject Specific'
                    ? '💻 Chuyên Môn'
                    : '🌙 Cú Đêm'}
                </button>
              ))}
            </div>

            {/* Create Room Action */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-md shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" /> Tạo Phòng Học Ảo
            </button>
          </div>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredRooms.map((room) => {
              const activeCount = room.members.filter((m) => m.status === 'focusing').length;
              return (
                <div
                  key={room.id}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Header Badges */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                          {renderCategoryIcon(room.category)}
                        </span>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {room.category}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {room.name}
                          </h3>
                        </div>
                      </div>

                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        {room.members.length}/{room.maxCapacity} học viên
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {room.description}
                    </p>

                    {/* Social Motivation Total Hours Highlight */}
                    <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="text-xs text-amber-900 font-semibold">
                          Tổng số giờ đã học trong phòng này:
                        </span>
                      </div>
                      <span className="text-sm font-black font-mono text-amber-700 bg-white border border-amber-300 px-2 py-0.5 rounded shadow-2xs">
                        {room.totalRoomHours.toFixed(1)} Giờ
                      </span>
                    </div>

                    {/* Members Avatar Stack & Active Tasks */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Học viên đang phát sóng học:</span>
                        <span className="font-semibold text-slate-700">
                          {activeCount} đang tập trung 🔥
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2 overflow-hidden">
                          {room.members.slice(0, 5).map((m) => (
                            <div
                              key={m.id}
                              className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-sm shadow-2xs relative"
                              title={`${m.name} - Đã học ${m.todayMinutes}m hôm nay (${m.currentTask})`}
                            >
                              <span>{m.avatar}</span>
                              <span
                                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white ${
                                  m.status === 'focusing'
                                    ? 'bg-emerald-500'
                                    : m.status === 'break'
                                    ? 'bg-amber-500'
                                    : 'bg-slate-400'
                                }`}
                              />
                            </div>
                          ))}
                        </div>
                        {room.members.length > 5 && (
                          <span className="text-xs font-semibold text-slate-500 font-mono">
                            +{room.members.length - 5} người khác
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Join Action */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Tạo bởi: {room.createdByName}</span>

                    <button
                      onClick={() => handleJoinRoom(room)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-md shadow-2xs transition-all flex items-center gap-1.5 group-hover:scale-102"
                    >
                      <Radio className="w-3.5 h-3.5 text-white" /> Vào Phòng Học Ngay
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* VIEW 2: INSIDE ACTIVE JOINED STUDY ROOM */
        <div className="space-y-6">
          {/* Top Active Room Navigation & Stats Banner */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <button
                  onClick={handleLeaveRoom}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors shrink-0 mt-0.5"
                  title="Rời phòng học"
                >
                  <LogOut className="w-4 h-4" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{activeRoom?.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                      {activeRoom?.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{activeRoom?.description}</p>
                </div>
              </div>

              {/* Room Stats Badges */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Total Room Hours Badge */}
                <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 font-mono">
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <div>
                    <span className="text-[10px] text-amber-700 block uppercase font-sans font-bold">Tổng Giờ Đã Học</span>
                    <strong className="text-sm text-amber-800 font-bold">{activeRoom?.totalRoomHours.toFixed(1)} Giờ</strong>
                  </div>
                </div>

                {/* Active Members Count */}
                <div className="bg-blue-50 border border-blue-200 text-blue-900 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 font-mono">
                  <Users className="w-4 h-4 text-blue-600" />
                  <div>
                    <span className="text-[10px] text-blue-700 block uppercase font-sans font-bold">Đang Trực Tuyến</span>
                    <strong className="text-sm text-blue-800 font-bold">{activeRoom?.members.length} Học viên</strong>
                  </div>
                </div>

                <button
                  onClick={() => setShowLeaderboard(true)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <Crown className="w-4 h-4 text-amber-500" /> Bảng Xếp Hạng
                </button>
              </div>
            </div>

            {/* Middle Controls Row: Co-Studying Timer & Ambient Audio Player */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Synchronized Co-Studying Timer Box */}
              <div className="p-4 bg-slate-900 text-white rounded-xl shadow-xs flex items-center justify-between gap-4 border border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-amber-400 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200">Đồng Hồ Sprint Pomodoro Nhóm</span>
                  </div>
                  <div className="text-2xl font-black font-mono tracking-wider text-amber-400">
                    {Math.floor(pomoSecondsLeft / 60)
                      .toString()
                      .padStart(2, '0')}
                    :
                    {(pomoSecondsLeft % 60).toString().padStart(2, '0')}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {isPomoRunning ? '🔥 Bạn đang trong phiên tập trung cùng phòng!' : 'Sẵn sàng chạy Sprint 25 phút?'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPomoRunning(!isPomoRunning)}
                    className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
                      isPomoRunning
                        ? 'bg-amber-500 hover:bg-amber-600 text-slate-900'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {isPomoRunning ? <Pause className="w-4 h-4 fill-slate-900" /> : <Play className="w-4 h-4 fill-white" />}
                    <span>{isPomoRunning ? 'Tạm Dừng' : 'Bắt Đầu Học'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsPomoRunning(false);
                      setPomoSecondsLeft(25 * 60);
                    }}
                    className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                    title="Đặt lại đồng hồ"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Ambient Soundscape Player Box */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-blue-600" /> Âm Thanh Nền Tập Trung (Soundscape)
                  </span>
                  <button
                    onClick={handleToggleAmbientSound}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
                      ambientPlaying
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {ambientPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    <span>{ambientPlaying ? 'Đang Phát' : 'Bật Âm Thanh'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Chủ đề:</span>
                  <select
                    value={selectedSoundType}
                    onChange={(e) => {
                      const newType = e.target.value as any;
                      setSelectedSoundType(newType);
                      if (ambientPlaying) {
                        ambientPlayer.start(newType, ambientVolume);
                      }
                    }}
                    className="bg-white border border-slate-200 text-slate-800 text-xs px-2.5 py-1 rounded focus:outline-none focus:border-blue-600"
                  >
                    <option value="rain">🌧️ Tiếng Mưa Rơi Nhẹ</option>
                    <option value="lofi">🎧 Lo-Fi Chill Synth</option>
                    <option value="forest">☕ Tiếng Quán Cafe & Rừng</option>
                    <option value="whitenoise">🌊 Sóng Biển Tĩnh Tâm</option>
                  </select>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={ambientVolume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setAmbientVolume(val);
                      ambientPlayer.setVolume(val);
                    }}
                    className="w-24 accent-blue-600"
                    title="Âm lượng"
                  />
                </div>
              </div>
            </div>

            {/* Quick Update Current Task Form */}
            <form onSubmit={handleUpdateTask} className="p-3 bg-blue-50/60 border border-blue-200/80 rounded-lg flex flex-col sm:flex-row items-center gap-3 text-xs">
              <span className="font-bold text-blue-900 shrink-0 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-blue-600" /> Cập nhật nhiệm vụ của bạn:
              </span>
              <input
                type="text"
                placeholder="Ví dụ: Đang giải đề thi thử Toán..."
                value={userTask}
                onChange={(e) => setUserTask(e.target.value)}
                className="flex-1 w-full bg-white border border-slate-300 rounded px-3 py-1.5 text-slate-800 focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow-2xs shrink-0"
              >
                Cập Nhật Trạng Thái
              </button>
            </form>
          </div>

          {/* MAIN ROOM CONTENT: MEMBERS PARTICIPANTS GRID + CHAT ACTIVITY FEED */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2-Cols: Active Room Participants & Social Encouragement Cards */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  Danh Sách Học Viên Đang Học Trực Tuyến ({activeRoom?.members.length})
                </h4>
                <span className="text-xs text-slate-500 italic">
                  Bấm nút biểu tượng để gửi lời động viên cho bạn học!
                </span>
              </div>

              {/* Members Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeRoom?.members.map((member) => (
                  <div
                    key={member.id}
                    className={`bg-white border rounded-xl p-4 shadow-2xs space-y-3 transition-all relative overflow-hidden ${
                      member.isCurrentUser
                        ? 'border-blue-400 bg-blue-50/20 ring-1 ring-blue-300'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {member.isCurrentUser && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-blue-600 text-white text-[9px] font-bold">
                        BẠN
                      </span>
                    )}

                    {/* Member Header */}
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xl shrink-0 relative shadow-2xs">
                        <span>{member.avatar}</span>
                        <span
                          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                            member.status === 'focusing'
                              ? 'bg-emerald-500'
                              : member.status === 'break'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`}
                        />
                      </div>

                      <div className="space-y-0.5 flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h5 className="text-sm font-bold text-slate-900 truncate">{member.name}</h5>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            Lv.{member.level}
                          </span>
                        </div>
                        <span className="text-[11px] text-blue-700 font-semibold block truncate">
                          {member.subject}
                        </span>
                      </div>
                    </div>

                    {/* Task details */}
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs space-y-1">
                      <p className="text-slate-800 font-medium leading-tight">
                        💬 "{member.currentTask}"
                      </p>
                    </div>

                    {/* Social Hours Studied Display */}
                    <div className="flex items-center justify-between text-[11px] font-mono border-t border-slate-100 pt-2">
                      <span className="text-slate-500">
                        Hôm nay: <strong className="text-slate-800">{member.todayMinutes} phút</strong>
                      </span>
                      <span className="text-amber-700 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                        Tổng: {member.totalHoursStudied}h
                      </span>
                    </div>

                    {/* Send Kudos Quick Encouragement Buttons */}
                    {!member.isCurrentUser && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[11px]">
                        <span className="text-[10px] text-slate-400 font-medium">Động viên:</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleSendKudos(member, '🔥', 'Cố lên bạn ơi, ngọn lửa học tập!')}
                            className="p-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded border border-orange-200 transition-colors"
                            title="Gửi Thắp Lửa 🔥"
                          >
                            🔥
                          </button>
                          <button
                            onClick={() => handleSendKudos(member, '👏', 'Tuyên dương tinh thần kiên trì!')}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded border border-blue-200 transition-colors"
                            title="Gửi Vỗ Tay 👏"
                          >
                            👏
                          </button>
                          <button
                            onClick={() => handleSendKudos(member, '☕', 'Nghỉ tay uống ngụm nước nhé!')}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded border border-amber-200 transition-colors"
                            title="Gửi Tách Cà Phê ☕"
                          >
                            ☕
                          </button>
                          <button
                            onClick={() => handleSendKudos(member, '🏆', 'Bạn làm tốt lắm, duy trì phong độ!')}
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded border border-emerald-200 transition-colors"
                            title="Gửi Cúp Vô Địch 🏆"
                          >
                            🏆
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Col: Room Chat & Encouragement Activity Stream */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col h-[560px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  Kênh Trò Chuyện & Động Viên Nhóm
                </h4>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                  Live Stream
                </span>
              </div>

              {/* Chat Messages Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                {(roomMessages[activeRoomId] || []).map((msg) => {
                  if (msg.type === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="p-2 rounded-lg bg-blue-50/80 border border-blue-200 text-blue-900 text-[11px] text-center font-medium my-1"
                      >
                        {msg.text}
                      </div>
                    );
                  }

                  if (msg.type === 'kudos') {
                    return (
                      <div
                        key={msg.id}
                        className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-0.5"
                      >
                        <div className="flex items-center justify-between font-bold text-[11px] text-amber-800">
                          <span className="flex items-center gap-1">
                            <span>{msg.kudosIcon}</span> {msg.senderName}
                          </span>
                          <span className="text-[10px] text-amber-600 font-mono">{msg.timestamp}</span>
                        </div>
                        <p className="text-slate-700 italic">{msg.text}</p>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          <span>{msg.senderAvatar}</span> {msg.senderName}
                        </span>
                        <span className="text-slate-400 font-mono text-[10px]">{msg.timestamp}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800">
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Nhập tin nhắn trao đổi hoặc động viên phòng..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <button
                  type="submit"
                  className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-2xs transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE NEW VIRTUAL STUDY ROOM */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl relative text-slate-800 text-xs">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-1 rounded text-slate-400 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" /> Tạo Phòng Học Ảo Trực Tuyến Mới
            </h3>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Tên phòng học *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Ôn Thi Đánh Giá Năng Lực 2026 🎯"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Mô tả quy tắc phòng học</label>
                <textarea
                  rows={2}
                  placeholder="Nhập mô tả hoặc mục tiêu học tập chung..."
                  value={newRoomDesc}
                  onChange={(e) => setNewRoomDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-3 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Phân loại phòng</label>
                  <select
                    value={newRoomCategory}
                    onChange={(e) => setNewRoomCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="Silent">🤫 Yên Lặng (Silent)</option>
                    <option value="Group Pomodoro">⏱️ Group Pomodoro Sprint</option>
                    <option value="Subject Specific">💻 Chuyên Môn / Công Nghệ</option>
                    <option value="Night Owl">🌙 Biệt Đội Cú Đêm</option>
                    <option value="Exam Prep">📝 Luyện Thi & Thi Đấu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Âm thanh nền mặc định</label>
                  <select
                    value={newRoomSound}
                    onChange={(e) => setNewRoomSound(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="rain">🌧️ Tiếng Mưa Rơi</option>
                    <option value="lofi">🎧 Lo-Fi Chill Beats</option>
                    <option value="cafe">☕ Tiếng Quán Cafe</option>
                    <option value="waves">🌊 Sóng Biển Tĩnh Tâm</option>
                    <option value="none">Tắt âm thanh</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-md"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md shadow-2xs"
                >
                  Khởi Tạo Phòng Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ROOM LEADERBOARD */}
      {showLeaderboard && activeRoom && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl relative text-slate-800 text-xs">
            <button
              onClick={() => setShowLeaderboard(false)}
              className="absolute top-4 right-4 p-1 rounded text-slate-400 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" /> Bảng Xếp Hạng Giờ Học Phòng
            </h3>
            <p className="text-slate-500 mb-4">{activeRoom.name}</p>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {[...activeRoom.members]
                .sort((a, b) => b.totalHoursStudied - a.totalHoursStudied)
                .map((m, idx) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-lg border flex items-center justify-between ${
                      idx === 0
                        ? 'bg-amber-50/80 border-amber-200 text-amber-950 font-bold'
                        : idx === 1
                        ? 'bg-slate-100 border-slate-300 font-semibold'
                        : idx === 2
                        ? 'bg-orange-50/50 border-orange-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 font-mono font-bold text-slate-500 text-center">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                      </span>
                      <span className="text-base">{m.avatar}</span>
                      <div>
                        <span className="font-bold block text-slate-900">{m.name}</span>
                        <span className="text-[10px] text-slate-500 font-sans">{m.subject}</span>
                      </div>
                    </div>

                    <span className="font-mono font-bold text-amber-700 text-sm">
                      {m.totalHoursStudied}h
                    </span>
                  </div>
                ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowLeaderboard(false)}
                className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
