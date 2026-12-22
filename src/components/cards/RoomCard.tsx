import React, { useState } from 'react';
import {
  Bookmark,
  CalendarPlus,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Flag,
  MessageSquare,
  Paperclip,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StudyRoom } from '../../types';
import {
  buildGoogleCalendarUrl,
  downloadRoomIcs,
  formatTimeRange,
  getPlatformLabel,
  getRoomStatus,
  getRoomStatusLabel,
  getRoomTypeLabel,
} from '../../utils/helpers';

interface RoomCardProps {
  room: StudyRoom;
  showSubjectBadge?: boolean;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, showSubjectBadge = true }) => {
  const { db, currentUser, navigate, toggleInterestedRoom, openReportModal, showToast } = useApp();
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);

  const subject = db.subjects.find((s) => s.id === room.subjectId);
  const status = getRoomStatus(room);
  const isInterested = currentUser?.interestedRoomIds.includes(room.id) ?? false;
  const commentCount = db.comments.filter(
    (c) => c.targetType === 'room' && c.targetId === room.id
  ).length;

  const statusStyles = {
    live: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    upcoming: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    ended: 'bg-slate-100 text-slate-500 border-slate-200',
  }[status];

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(room.meetingUrl);
      showToast('Đã sao chép link mời phòng học!', 'success');
    } catch {
      showToast(`Link phòng: ${room.meetingUrl}`, 'info');
    }
  };

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 sm:p-5">
      {/* Top line: Status + Subject + Room Type */}
      <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-semibold ${statusStyles}`}
        >
          {status === 'live' && (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          )}
          {getRoomStatusLabel(status)}
        </span>

        {showSubjectBadge && subject && (
          <button
            onClick={() => navigate({ name: 'subject-detail', subjectId: subject.id, tab: 'rooms' })}
            className="font-medium text-slate-600 hover:text-indigo-600"
          >
            {subject.code} · {subject.name}
          </button>
        )}

        <span className="text-slate-400">· {getRoomTypeLabel(room.roomType)}</span>
      </div>

      {/* Title & Description */}
      <button
        onClick={() => navigate({ name: 'room-detail', roomId: room.id })}
        className="block text-left"
      >
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
          {room.title}
        </h3>
      </button>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{room.description}</p>

      {/* Meta info */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          {formatTimeRange(room.startTime, room.endTime)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Video className="h-3.5 w-3.5 text-slate-400" />
          {getPlatformLabel(room.platform)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5 text-slate-400" />
          {room.expectedParticipants} bạn
        </span>
        {room.attachedResourceIds.length > 0 && (
          <span className="inline-flex items-center gap-1 text-indigo-600">
            <Paperclip className="h-3.5 w-3.5" />
            {room.attachedResourceIds.length} tài liệu
          </span>
        )}
      </div>

      {/* Clean Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
        <a
          href={room.meetingUrl}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            status === 'ended'
              ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Tham gia ngay
        </a>

        <button
          onClick={handleCopyInvite}
          title="Sao chép link mời"
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
        >
          <Copy className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sao chép</span>
        </button>

        {/* Calendar dropdown */}
        <div className="relative">
          <button
            onClick={() => setCalendarMenuOpen((v) => !v)}
            title="Thêm vào lịch"
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lịch</span>
          </button>
          {calendarMenuOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <a
                href={buildGoogleCalendarUrl(room, subject?.name || 'Study Hub')}
                target="_blank"
                rel="noreferrer"
                onClick={() => setCalendarMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
                Google Calendar
              </a>
              <button
                onClick={async () => {
                  const res = await downloadRoomIcs(room, subject?.name || 'Study Hub');
                  setCalendarMenuOpen(false);
                  if (res === 'picker') {
                    showToast('Đã lưu file lịch (.ics) vào thư mục bạn chọn!', 'success');
                  } else if (res === 'downloads') {
                    showToast('Đã tải file lịch (.ics) về thư mục Downloads', 'success');
                  }
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-emerald-600" />
                Tải file .ics
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => toggleInterestedRoom(room.id)}
          title="Quan tâm phòng học"
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
            isInterested
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isInterested ? 'fill-indigo-600' : ''}`} />
        </button>

        <button
          onClick={() => navigate({ name: 'room-detail', roomId: room.id })}
          className="ml-auto inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {commentCount}
        </button>

        <button
          onClick={() =>
            openReportModal({
              targetType: 'room',
              targetId: room.id,
              targetTitle: room.title,
            })
          }
          title="Báo cáo phòng học"
          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
        >
          <Flag className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};
