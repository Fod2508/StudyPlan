import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  Send,
  BookOpen,
  Calendar,
  CheckCircle2,
  ListTodo,
  Plus,
  RefreshCw,
  MessageSquare,
  Bot,
  User,
  ArrowRight,
  Target,
  Award,
} from 'lucide-react';
import { Subject, Roadmap, StudyGoal } from '../types';

interface AiRoadmapProps {
  subjects: Subject[];
  onAddGeneratedGoal: (goal: Omit<StudyGoal, 'id'>) => void;
}

export const AiRoadmap: React.FC<AiRoadmapProps> = ({ subjects, onAddGeneratedGoal }) => {
  const [activeTab, setActiveTab] = useState<'roadmap' | 'chat'>('roadmap');

  // Roadmap Form state
  const [roadmapSubject, setRoadmapSubject] = useState(subjects[0]?.name || 'Lập Trình Fullstack');
  const [targetGoal, setTargetGoal] = useState('Chinh phục React 19, TypeScript & Node.js API');
  const [durationWeeks, setDurationWeeks] = useState('4');
  const [currentLevel, setCurrentLevel] = useState('Mới bắt đầu');
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [roadmapData, setRoadmapData] = useState<Roadmap | null>(null);

  // Chat Assistant state
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Chào bạn! Mình là StudyPulse AI Assistant. Bạn muốn thảo luận khái niệm gì, tạo câu hỏi trắc nghiệm ôn tập hay cần giải thích kiến thức bài học hôm nay?',
    },
  ]);
  const [loadingChat, setLoadingChat] = useState(false);

  // Generate Roadmap Handler
  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetGoal.trim()) return;

    setLoadingRoadmap(true);
    try {
      const response = await fetch('/api/gemini/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: roadmapSubject,
          targetGoal: targetGoal.trim(),
          durationWeeks,
          currentLevel,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        setRoadmapData(resData.data);
      }
    } catch (err) {
      console.error('Roadmap error:', err);
    } finally {
      setLoadingRoadmap(false);
    }
  };

  // Send Chat Handler
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPrompt.trim() || loadingChat) return;

    const userText = chatPrompt.trim();
    setChatPrompt('');
    setChatMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setLoadingChat(true);

    try {
      const response = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userText,
          contextSubject: roadmapSubject,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.reply) {
        setChatMessages((prev) => [...prev, { role: 'assistant', text: resData.reply }]);
      }
    } catch (err) {
      console.error('Chat assistant error:', err);
    } finally {
      setLoadingChat(false);
    }
  };

  // Convert roadmap daily task to a real daily goal
  const handleImportTaskToGoal = (taskText: string) => {
    onAddGeneratedGoal({
      title: taskText,
      subject: roadmapSubject,
      targetMinutes: 60,
      completedMinutes: 0,
      isCompleted: false,
      priority: 'High',
      date: new Date().toISOString().split('T')[0],
      notes: `Được tạo tự động từ Lộ trình AI: ${targetGoal}`,
      googleCalendarSynced: true,
    });
    alert(`Đã thêm nhiệm vụ "${taskText}" vào Mục Tiêu Hôm Nay!`);
  };

  return (
    <div className="space-y-6">
      {/* Top Switcher Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('roadmap')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-all ${
            activeTab === 'roadmap'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4" /> Lập Lộ Trình Tri Thức Thông Minh
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-all ${
            activeTab === 'chat'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Trợ Lý Hỏi Đáp Gemini AI
        </button>
      </div>

      {/* Tab 1: AI Roadmap Builder */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Input Form */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
              <h2 className="text-lg font-bold text-slate-900">Tạo Lộ Trình Học Tập Chuyên Sâu Tối Ưu</h2>
            </div>

            <form onSubmit={handleGenerateRoadmap} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Môn học / Lĩnh vực</label>
                  <select
                    value={roadmapSubject}
                    onChange={(e) => setRoadmapSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Thời gian cam kết (Tuần)</label>
                  <select
                    value={durationWeeks}
                    onChange={(e) => setDurationWeeks(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    <option value="2">2 Tuần (Cấp tốc)</option>
                    <option value="4">4 Tuần (1 Tháng chuẩn)</option>
                    <option value="8">8 Tuần (Chuyên sâu)</option>
                    <option value="12">12 Tuần (3 Tháng Master)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Mục tiêu cụ thể cần đạt được *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Đạt IELTS 7.5 Listening & Reading hoặc Xây dựng thành thạo REST API Node.js"
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Trình độ hiện tại</label>
                <div className="flex gap-2">
                  {['Mới bắt đầu', 'Trung bình', 'Nâng cao'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCurrentLevel(lvl)}
                      className={`flex-1 py-2 rounded-md border text-xs font-semibold transition-all ${
                        currentLevel === lvl
                          ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingRoadmap}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md text-xs shadow-xs transition-all flex items-center justify-center gap-2"
              >
                {loadingRoadmap ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" /> Gemini Đang Lập Lộ Trình Tối Ưu...
                  </>
                ) : (
                  <>
                    <Compass className="w-4 h-4 text-white" /> Tạo Lộ Trình Ngay Vô Cùng Chi Tiết
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Generated Roadmap Display */}
          {roadmapData && (
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6 animate-fadeIn">
              <div className="border-b border-slate-200 pb-4">
                <span className="text-[10px] font-mono text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 font-bold">
                  {roadmapData.totalDuration} • {roadmapData.estimatedHoursPerWeek} giờ/tuần
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{roadmapData.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{roadmapData.description}</p>
              </div>

              {/* Milestones list */}
              <div className="space-y-4">
                {roadmapData.milestones?.map((m, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded">
                        Tuần {m.week}
                      </span>
                      <span className="text-xs text-slate-600 font-medium">{m.goal}</span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">{m.topic}</h4>

                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      <p className="text-xs font-semibold text-slate-700">Nhiệm vụ cụ thể từng ngày:</p>
                      <div className="space-y-1.5">
                        {m.dailyTasks?.map((task, tIdx) => (
                          <div
                            key={tIdx}
                            className="flex items-center justify-between bg-white p-2.5 rounded border border-slate-200 text-xs text-slate-800 shadow-2xs"
                          >
                            <span>{task}</span>
                            <button
                              onClick={() => handleImportTaskToGoal(task)}
                              className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[11px] font-bold border border-blue-200 flex items-center gap-1 shrink-0"
                            >
                              <Plus className="w-3 h-3" /> Thêm Vào Mục Tiêu
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pro tips */}
              {roadmapData.proTips && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-md text-xs text-blue-900">
                  <h4 className="font-bold text-blue-800 mb-1">Lời khuyên chiến thuật từ AI:</h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {roadmapData.proTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Gemini Interactive AI Study Assistant */}
      {activeTab === 'chat' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs flex flex-col h-[550px] animate-fadeIn">
          {/* Chat Messages Scroll */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 text-xs font-bold ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-blue-600 border border-slate-200'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`p-3.5 rounded-lg text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {loadingChat && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-md bg-slate-100 text-blue-600 border border-slate-200 flex items-center justify-center">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg rounded-tl-none border border-slate-200 text-xs text-slate-500 animate-pulse">
                  Gemini AI đang suy nghĩ câu trả lời...
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSendChat} className="mt-4 pt-3 border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              placeholder="Đặt câu hỏi, yêu cầu giải thích bài học hoặc tạo bài trắc nghiệm..."
              value={chatPrompt}
              onChange={(e) => setChatPrompt(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-md px-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loadingChat || !chatPrompt.trim()}
              className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-all disabled:opacity-40 shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
