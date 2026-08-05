import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
  Coffee,
  Brain,
  Sparkles,
  Star,
  Award,
} from 'lucide-react';
import { StudyGoal } from '../types';
import { playCompletionChime, ambientPlayer } from '../utils/audio';

interface PomodoroTimerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGoal?: StudyGoal | null;
  onFinishSession: (minutes: number, goalId?: string, qualityScore?: number) => void;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  isOpen,
  onClose,
  selectedGoal,
  onFinishSession,
}) => {
  if (!isOpen) return null;

  const [mode, setMode] = useState<'pomodoro' | 'short_break' | 'long_break' | 'stopwatch'>('pomodoro');
  const [duration, setDuration] = useState<number>(25 * 60); // seconds
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'lofi' | 'forest' | 'whitenoise'>('none');
  const [volume, setVolume] = useState<number>(0.3);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [qualityScore, setQualityScore] = useState<number>(5);

  const timerRef = useRef<any>(null);

  // Set duration when mode changes
  useEffect(() => {
    setIsRunning(false);
    if (mode === 'pomodoro') {
      setDuration(25 * 60);
      setTimeLeft(25 * 60);
    } else if (mode === 'short_break') {
      setDuration(5 * 60);
      setTimeLeft(5 * 60);
    } else if (mode === 'long_break') {
      setDuration(15 * 60);
      setTimeLeft(15 * 60);
    } else if (mode === 'stopwatch') {
      setDuration(0);
      setTimeLeft(0);
    }
  }, [mode]);

  // Main timer tick
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        if (mode === 'stopwatch') {
          setTimeLeft((prev) => prev + 1);
        } else {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(timerRef.current);
              handleTimerComplete();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning, mode]);

  // Ambient sound handler
  const handleAmbientChange = (type: 'none' | 'rain' | 'lofi' | 'forest' | 'whitenoise') => {
    setAmbientSound(type);
    if (type === 'none') {
      ambientPlayer.stop();
    } else {
      ambientPlayer.start(type, volume);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    ambientPlayer.setVolume(vol);
  };

  const handleTimerComplete = () => {
    setIsRunning(false);
    ambientPlayer.stop();
    playCompletionChime();
    setShowCompletionModal(true);
  };

  const handleSaveAndExit = () => {
    const elapsedMinutes =
      mode === 'stopwatch'
        ? Math.max(1, Math.round(timeLeft / 60))
        : Math.max(1, Math.round((duration - timeLeft) / 60));

    onFinishSession(elapsedMinutes, selectedGoal?.id, qualityScore);
    ambientPlayer.stop();
    setShowCompletionModal(false);
    onClose();
  };

  // Format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent =
    mode === 'stopwatch'
      ? 100
      : duration > 0
      ? Math.round(((duration - timeLeft) / duration) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden text-slate-800">
        {/* Close Button */}
        <button
          onClick={() => {
            ambientPlayer.stop();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Subject Info */}
        <div className="text-center mb-6">
          <span className="text-xs font-mono text-blue-700 bg-blue-50 px-3 py-1 rounded border border-blue-200 uppercase tracking-wider font-bold">
            {selectedGoal ? selectedGoal.subject : 'Chế Độ Đếm Giờ Chuyên Sâu'}
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-2 line-clamp-1">
            {selectedGoal ? selectedGoal.title : 'Phiên Học Tập Trung Khôn Ngoan'}
          </h3>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center justify-center gap-2 bg-slate-100 p-1.5 rounded-lg mb-8 max-w-md mx-auto text-xs">
          <button
            onClick={() => setMode('pomodoro')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              mode === 'pomodoro' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pomodoro (25m)
          </button>
          <button
            onClick={() => setMode('short_break')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              mode === 'short_break' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nghỉ Ngắn (5m)
          </button>
          <button
            onClick={() => setMode('long_break')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              mode === 'long_break' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nghỉ Dài (15m)
          </button>
          <button
            onClick={() => setMode('stopwatch')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              mode === 'stopwatch' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bấm Giờ
          </button>
        </div>

        {/* Big Display Clock */}
        <div className="relative w-56 h-56 mx-auto flex items-center justify-center my-4">
          {/* Circular SVG Progress */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="112"
              cy="112"
              r="100"
              className="stroke-slate-100"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="112"
              cy="112"
              r="100"
              className="stroke-blue-600 transition-all duration-1000"
              strokeWidth="10"
              strokeDasharray={628}
              strokeDashoffset={628 - (628 * progressPercent) / 100}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Time Text */}
          <div className="absolute text-center">
            <span className="text-5xl font-black font-mono tracking-tight text-slate-900">
              {formatTime(timeLeft)}
            </span>
            <p className="text-xs text-slate-500 mt-1 uppercase font-semibold tracking-wider">
              {isRunning ? 'Đang tập trung...' : 'Đã tạm dừng'}
            </p>
          </div>
        </div>

        {/* Play / Pause / Reset Controls */}
        <div className="flex items-center justify-center gap-4 my-6">
          <button
            onClick={() => {
              setIsRunning(false);
              setTimeLeft(duration);
            }}
            className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
            title="Đặt lại thời gian"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsRunning(!isRunning)}
            className="p-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all transform active:scale-95"
          >
            {isRunning ? <Pause className="w-8 h-8 fill-white" /> : <Play className="w-8 h-8 fill-white ml-0.5" />}
          </button>

          <button
            onClick={handleTimerComplete}
            className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-blue-700 font-bold rounded-lg text-xs transition-all border border-slate-200"
          >
            Hoàn Thành Phiên
          </button>
        </div>

        {/* Ambient Sound Selector */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mt-6">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-blue-600" /> Nhạc & Âm Thanh Nền Tập Trung
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-24 accent-blue-600"
            />
          </div>

          <div className="grid grid-cols-5 gap-2 text-[11px]">
            <button
              onClick={() => handleAmbientChange('none')}
              className={`p-2 rounded-md border text-center font-semibold transition-all ${
                ambientSound === 'none'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tắt
            </button>
            <button
              onClick={() => handleAmbientChange('rain')}
              className={`p-2 rounded-md border text-center font-semibold transition-all ${
                ambientSound === 'rain'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              🌧️ Mưa Rào
            </button>
            <button
              onClick={() => handleAmbientChange('lofi')}
              className={`p-2 rounded-md border text-center font-semibold transition-all ${
                ambientSound === 'lofi'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              🎧 Lo-Fi
            </button>
            <button
              onClick={() => handleAmbientChange('forest')}
              className={`p-2 rounded-md border text-center font-semibold transition-all ${
                ambientSound === 'forest'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              🌲 Suối Rừng
            </button>
            <button
              onClick={() => handleAmbientChange('whitenoise')}
              className={`p-2 rounded-md border text-center font-semibold transition-all ${
                ambientSound === 'whitenoise'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              📻 Ồn Trắng
            </button>
          </div>
        </div>

        {/* Completion Modal Prompt */}
        {showCompletionModal && (
          <div className="absolute inset-0 bg-white/95 flex items-center justify-center p-6 z-50 animate-fadeIn">
            <div className="text-center space-y-4 max-w-md">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto border border-blue-200">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-bold text-slate-900">Xuất Sắc! Bạn Đã Hoàn Thành Phiên Học</h4>
              <p className="text-xs text-slate-600">
                Hãy đánh giá mức độ tập trung của bạn trong phiên học này:
              </p>

              {/* Star Rating */}
              <div className="flex items-center justify-center gap-2 my-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setQualityScore(star)}
                    className="p-1 hover:scale-125 transition-transform"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= qualityScore
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <button
                onClick={handleSaveAndExit}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md text-sm shadow-xs"
              >
                Lưu Vào Tiến Độ & Chuỗi Streak
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
