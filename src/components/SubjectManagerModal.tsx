import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  X,
  Check,
  Code,
  Languages,
  Calculator,
  Database,
  Brain,
  Sparkles,
  Lightbulb,
  GraduationCap,
  PenTool,
  Flame,
  Palette,
  Briefcase,
  Atom,
  Star,
  Globe,
  Target,
  Clock,
  Layers,
} from 'lucide-react';
import { Subject } from '../types';

interface SubjectManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onAddSubject: (newSub: Omit<Subject, 'id'>) => Subject;
  onUpdateSubject: (id: string, updated: Partial<Subject>) => void;
  onDeleteSubject: (id: string) => void;
}

const PRESET_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#8B5CF6', // Purple
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#EF4444', // Red
  '#06B6D4', // Cyan
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#F97316', // Orange
];

const PRESET_ICONS = [
  { name: 'BookOpen', label: 'Sách học', icon: BookOpen },
  { name: 'Code', label: 'Lập trình', icon: Code },
  { name: 'Languages', label: 'Ngoại ngữ', icon: Languages },
  { name: 'Calculator', label: 'Toán học', icon: Calculator },
  { name: 'Database', label: 'Dữ liệu', icon: Database },
  { name: 'Brain', label: 'Tư duy', icon: Brain },
  { name: 'Lightbulb', label: 'Sáng tạo', icon: Lightbulb },
  { name: 'GraduationCap', label: 'Thi cử', icon: GraduationCap },
  { name: 'PenTool', label: 'Thiết kế', icon: PenTool },
  { name: 'Flame', label: 'Cấp tốc', icon: Flame },
  { name: 'Palette', label: 'Nghệ thuật', icon: Palette },
  { name: 'Briefcase', label: 'Kỹ năng', icon: Briefcase },
  { name: 'Atom', label: 'Khoa học', icon: Atom },
  { name: 'Star', label: 'Chủ đề hot', icon: Star },
  { name: 'Globe', label: 'Xã hội', icon: Globe },
  { name: 'Target', label: 'Mục tiêu', icon: Target },
];

export const SubjectManagerModal: React.FC<SubjectManagerModalProps> = ({
  isOpen,
  onClose,
  subjects,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
}) => {
  // Form State for Adding / Editing
  const [isCreating, setIsCreating] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [icon, setIcon] = useState('BookOpen');
  const [targetWeeklyHours, setTargetWeeklyHours] = useState<number>(8);

  if (!isOpen) return null;

  const resetForm = () => {
    setName('');
    setColor('#3B82F6');
    setIcon('BookOpen');
    setTargetWeeklyHours(8);
    setIsCreating(false);
    setEditingSubjectId(null);
  };

  const handleStartEdit = (s: Subject) => {
    setEditingSubjectId(s.id);
    setName(s.name);
    setColor(s.color || '#3B82F6');
    setIcon(s.icon || 'BookOpen');
    setTargetWeeklyHours(s.targetWeeklyHours || 8);
    setIsCreating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingSubjectId) {
      onUpdateSubject(editingSubjectId, {
        name: name.trim(),
        color,
        icon,
        targetWeeklyHours,
      });
    } else {
      onAddSubject({
        name: name.trim(),
        color,
        icon,
        targetWeeklyHours,
      });
    }
    resetForm();
  };

  const renderIconComponent = (iconName: string) => {
    const found = PRESET_ICONS.find((i) => i.name === iconName);
    const IconComp = found ? found.icon : BookOpen;
    return <IconComp className="w-4 h-4" />;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-2xl relative animate-fadeIn text-slate-800 space-y-6">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Quản Lý Môn Học & Chủ Đề Học Tập</h3>
              <p className="text-xs text-slate-500">Tự do thêm mới, tùy chỉnh màu sắc và thiết lập mục tiêu cho từng môn học</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar / Form Switcher */}
        {!isCreating && !editingSubjectId && (
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              Đang có <strong className="text-blue-600 font-bold">{subjects.length}</strong> môn học / chủ đề
            </span>
            <button
              onClick={() => {
                resetForm();
                setIsCreating(true);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-xs transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Thêm Môn Học Mới
            </button>
          </div>
        )}

        {/* CREATE / EDIT FORM */}
        {(isCreating || editingSubjectId) && (
          <form onSubmit={handleSubmit} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {editingSubjectId ? 'Chỉnh Sửa Môn Học / Chủ Đề' : 'Thêm Môn Học / Chủ Đề Mới'}
              </h4>
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                Hủy bỏ
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Tên môn học / chủ đề *</label>
              <input
                type="text"
                required
                placeholder="Ví dụ: Lập Trình Python, Tiếng Nhật JLPT, Thiết Kế UI/UX..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-md px-3.5 py-2 text-slate-800 text-xs focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Color Picker Presets */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Màu nhận diện</label>
                <div className="flex flex-wrap items-center gap-2">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform flex items-center justify-center ${
                        color === c ? 'border-slate-800 scale-110 shadow-xs' : 'border-white hover:scale-105'
                      }`}
                      style={{ backgroundColor: c }}
                    >
                      {color === c && <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer shrink-0"
                    title="Màu tự chọn"
                  />
                </div>
              </div>

              {/* Target Weekly Hours */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Mục tiêu thời lượng (Giờ / tuần)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={targetWeeklyHours}
                    onChange={(e) => setTargetWeeklyHours(Number(e.target.value))}
                    className="w-24 bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-800 font-mono font-bold focus:outline-none focus:border-blue-600 text-xs"
                  />
                  <span className="text-slate-500">giờ học / tuần</span>
                </div>
              </div>
            </div>

            {/* Icon Presets Picker */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Biểu tượng nhận diện</label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {PRESET_ICONS.map((i) => {
                  const IconC = i.icon;
                  const isSel = icon === i.name;
                  return (
                    <button
                      key={i.name}
                      type="button"
                      onClick={() => setIcon(i.name)}
                      className={`p-2 rounded-lg border flex flex-col items-center gap-1 transition-all text-[10px] ${
                        isSel
                          ? 'bg-blue-600 text-white border-blue-600 shadow-2xs font-bold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                      title={i.label}
                    >
                      <IconC className="w-4 h-4" />
                      <span className="truncate max-w-full">{i.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form Submit buttons */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs"
              >
                {editingSubjectId ? 'Lưu Thay Đổi' : 'Tạo Môn Học Mới'}
              </button>
            </div>
          </form>
        )}

        {/* SUBJECTS LIST */}
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className="p-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl flex items-center justify-between gap-3 shadow-2xs transition-all group"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-2xs shrink-0"
                  style={{ backgroundColor: sub.color || '#3B82F6' }}
                >
                  {renderIconComponent(sub.icon)}
                </span>

                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {sub.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono flex items-center gap-2">
                    <Clock className="w-3 h-3 text-slate-400" /> Mục tiêu: {sub.targetWeeklyHours} giờ/tuần
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleStartEdit(sub)}
                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Sửa môn học"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Bạn có chắc chắn muốn xóa môn học "${sub.name}"?`)) {
                      onDeleteSubject(sub.id);
                    }
                  }}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Xóa môn học"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
