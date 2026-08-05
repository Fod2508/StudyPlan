import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  FolderSync,
  FileText,
  FileSpreadsheet,
  FileCode,
  File,
  ExternalLink,
  Plus,
  Trash2,
  Download,
  CheckCircle2,
  Search,
  Sparkles,
  RefreshCw,
  Folder,
} from 'lucide-react';
import { GoogleCalendarEvent, GoogleDriveDoc, Subject } from '../types';

interface GoogleEcosystemProps {
  calendarEvents: GoogleCalendarEvent[];
  driveDocs: GoogleDriveDoc[];
  subjects: Subject[];
  googleConnected: boolean;
  onToggleConnect: () => void;
  onAddDoc: (doc: Omit<GoogleDriveDoc, 'id'>) => void;
  onDeleteDoc: (id: string) => void;
  onAddCalendarEvent: (event: Omit<GoogleCalendarEvent, 'id'>) => void;
}

export const GoogleEcosystem: React.FC<GoogleEcosystemProps> = ({
  calendarEvents,
  driveDocs,
  subjects,
  googleConnected,
  onToggleConnect,
  onAddDoc,
  onDeleteDoc,
  onAddCalendarEvent,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'calendar' | 'drive'>('calendar');
  const [searchDocQuery, setSearchDocQuery] = useState('');
  const [showAddDocModal, setShowAddDocModal] = useState(false);

  // New Doc form state
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<'doc' | 'sheet' | 'pdf' | 'slide'>('doc');
  const [docUrl, setDocUrl] = useState('');
  const [docSubject, setDocSubject] = useState(subjects[0]?.name || 'Lập Trình Fullstack');

  // Filter Drive docs
  const filteredDocs = driveDocs.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchDocQuery.toLowerCase()) ||
      d.subject.toLowerCase().includes(searchDocQuery.toLowerCase());
    return matchesSearch;
  });

  const handleCreateDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docUrl.trim()) return;

    onAddDoc({
      title: docTitle.trim(),
      type: docType,
      url: docUrl.trim(),
      lastSynced: new Date().toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      subject: docSubject,
      size: '1.5 MB',
    });

    setDocTitle('');
    setDocUrl('');
    setShowAddDocModal(false);
  };

  // Export .ics calendar file
  const handleExportICS = () => {
    let icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//StudyPulse Pro//Lich Hoc Tap//VI\n`;
    calendarEvents.forEach((evt) => {
      icsContent += `BEGIN:VEVENT\nSUMMARY:${evt.title}\nDESCRIPTION:Mon hoc: ${evt.subject}\nEND:VEVENT\n`;
    });
    icsContent += `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `StudyPulse_Google_Calendar.ics`;
    link.click();
  };

  const getDocIcon = (type: string) => {
    switch (type) {
      case 'doc':
        return <FileText className="w-5 h-5 text-blue-600" />;
      case 'sheet':
        return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
      case 'slide':
        return <FileCode className="w-5 h-5 text-amber-600" />;
      default:
        return <File className="w-5 h-5 text-red-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Connection Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl border ${
                googleConnected
                  ? 'bg-blue-50 border-blue-200 text-blue-600'
                  : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
            >
              <FolderSync className={`w-6 h-6 ${googleConnected ? 'animate-spin-slow' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Google Workspace Sync Hub</h2>
                {googleConnected && (
                  <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-blue-600" /> Đã Đồng Bộ
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Tự động đồng bộ lịch học với Google Calendar & lưu trữ tài liệu tham khảo từ Google Drive.
              </p>
            </div>
          </div>

          <button
            onClick={onToggleConnect}
            className={`px-4 py-2 rounded-md text-xs font-semibold shadow-xs transition-all flex items-center gap-2 ${
              googleConnected
                ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {googleConnected ? 'Ngắt Kết Nối Google' : 'Kết Nối Tài Khoản Google'}
          </button>
        </div>
      </div>

      {/* Sub Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveSubTab('calendar')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-all ${
            activeSubTab === 'calendar'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CalendarIcon className="w-4 h-4" /> Google Calendar ({calendarEvents.length} Sự Kiện)
        </button>

        <button
          onClick={() => setActiveSubTab('drive')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-all ${
            activeSubTab === 'drive'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Folder className="w-4 h-4" /> Google Drive Kho Tài Liệu ({driveDocs.length} Tệp)
        </button>
      </div>

      {/* Sub Tab 1: Google Calendar View */}
      {activeSubTab === 'calendar' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-lg shadow-2xs">
            <span className="text-xs text-slate-600 font-medium">
              Lịch trình học tập chuẩn bị xuất hoặc đã đồng bộ trực tiếp:
            </span>
            <button
              onClick={handleExportICS}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs"
            >
              <Download className="w-4 h-4 text-emerald-600" /> Xuất File Lịch (.ICS)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {calendarEvents.map((evt) => (
              <div
                key={evt.id}
                className="bg-white border border-slate-200 rounded-lg p-5 hover:border-blue-300 transition-all shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {evt.startTime} - {evt.endTime}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">{evt.date}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 mt-1">{evt.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">Môn: {evt.subject}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-emerald-700 flex items-center gap-1 text-[11px] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Google Calendar
                  </span>
                  <a
                    href="https://calendar.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-500 hover:text-blue-600 flex items-center gap-1 text-[11px] font-medium"
                  >
                    Mở Google Calendar <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub Tab 2: Google Drive Documents View */}
      {activeSubTab === 'drive' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Drive Search & Add Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200 p-4 rounded-lg shadow-2xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Tìm tài liệu Google Drive..."
                value={searchDocQuery}
                onChange={(e) => setSearchDocQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            <button
              onClick={() => setShowAddDocModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md text-xs transition-all flex items-center gap-1.5 w-full sm:w-auto justify-center shadow-xs"
            >
              <Plus className="w-4 h-4 text-white" /> Đính Kèm Tệp Google Drive
            </button>
          </div>

          {/* Drive Docs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 rounded-lg p-5 hover:border-blue-300 transition-all shadow-2xs flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 shrink-0">
                    {getDocIcon(doc.type)}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{doc.title}</h3>
                    <p className="text-xs text-slate-600 font-medium">Môn: {doc.subject}</p>
                    <p className="text-[11px] text-slate-400 font-mono">Cập nhật: {doc.lastSynced} • {doc.size}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-md transition-colors"
                    title="Mở trên Google Drive"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => onDeleteDoc(doc.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    title="Xóa tài liệu"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Drive Doc Modal */}
      {showAddDocModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl relative animate-fadeIn text-slate-800">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" /> Đính Kèm Link Google Drive Mới
            </h3>

            <form onSubmit={handleCreateDoc} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Tên tài liệu / Bài giảng *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Slide Bài Giảng Machine Learning Week 4.pptx"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Loại tệp Google</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    <option value="doc">Google Docs (.docx)</option>
                    <option value="sheet">Google Sheets (.xlsx)</option>
                    <option value="pdf">Tệp PDF (.pdf)</option>
                    <option value="slide">Google Slides (.pptx)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Môn học liên quan</label>
                  <select
                    value={docSubject}
                    onChange={(e) => setDocSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Đường dẫn Google Drive / Docs URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://docs.google.com/document/d/..."
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white font-mono text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDocModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md shadow-xs"
                >
                  Đính Kèm Tài Liệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
