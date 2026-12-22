import React, { useState } from 'react';
import {
  ArrowLeft,
  MessageSquare,
  Paperclip,
  PlayCircle,
  Send,
} from 'lucide-react';
import { ResourceCard } from '../components/cards/ResourceCard';
import { RoomCard } from '../components/cards/RoomCard';
import { useApp } from '../context/AppContext';
import { CommentTargetType } from '../types';
import { formatRelativeTime, getYouTubeEmbedUrl } from '../utils/helpers';

interface DetailPageProps {
  mode: 'room' | 'resource';
  targetId: string;
}

export const DetailPage: React.FC<DetailPageProps> = ({ mode, targetId }) => {
  const { db, currentUser, navigate, addComment, openAuthModal } = useApp();
  const [commentText, setCommentText] = useState('');

  const room = mode === 'room' ? db.rooms.find((r) => r.id === targetId) : undefined;
  const resource = mode === 'resource' ? db.resources.find((r) => r.id === targetId) : undefined;

  const subjectId = room?.subjectId ?? resource?.subjectId;
  const subject = db.subjects.find((s) => s.id === subjectId);

  const attachedResources = room
    ? db.resources.filter((r) => room.attachedResourceIds.includes(r.id) && r.status === 'active')
    : [];

  const targetType: CommentTargetType = mode;
  const comments = db.comments.filter(
    (c) => c.targetType === targetType && c.targetId === targetId
  );

  if ((mode === 'room' && !room) || (mode === 'resource' && !resource)) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Nội dung không tồn tại hoặc đã bị gỡ bỏ.</p>
        <button
          onClick={() => navigate({ name: 'home' })}
          className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Về trang chủ
        </button>
      </div>
    );
  }

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(targetType, targetId, commentText);
    setCommentText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={() =>
            subject
              ? navigate({
                  name: 'subject-detail',
                  subjectId: subject.id,
                  tab: mode === 'room' ? 'rooms' : 'resources',
                })
              : navigate({ name: 'home' })
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {subject ? `Quay lại ${subject.name}` : 'Quay lại Trang chủ'}
        </button>
      </div>

      {/* Main Card */}
      {room && <RoomCard room={room} />}
      {resource && <ResourceCard resource={resource} />}

      {/* Embedded YouTube Player for Video Resources */}
      {resource && resource.source_type === 'LINK' && (() => {
        const embedUrl = getYouTubeEmbedUrl(resource.url);
        if (!embedUrl) return null;
        return (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <PlayCircle className="h-4 w-4 text-rose-600" />
              Xem trực tiếp bài giảng YouTube
            </h2>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
              <iframe
                src={embedUrl}
                title={resource.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </section>
        );
      })()}

      {/* Attached Resources for Study Room */}
      {room && attachedResources.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-600">
            <Paperclip className="h-4 w-4 text-indigo-600" />
            Tài liệu đính kèm trong buổi học ({attachedResources.length})
          </h2>
          <div className="grid gap-3">
            {attachedResources.map((res) => (
              <ResourceCard key={res.id} resource={res} showSubjectBadge={false} />
            ))}
          </div>
        </section>
      )}

      {/* Q&A / Comments */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          Bình luận &amp; Hỏi đáp nhanh ({comments.length})
        </h2>

        {/* Comment List */}
        <div className="mb-5 space-y-3">
          {comments.length > 0 ? (
            comments.map((cmt) => (
              <div key={cmt.id} className="rounded-xl bg-slate-50 p-3.5">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{cmt.authorName}</span>
                  <span className="text-slate-400">{formatRelativeTime(cmt.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-700">{cmt.content}</p>
              </div>
            ))
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
              Chưa có bình luận nào. Hãy đặt câu hỏi hoặc để lại lời nhắn đầu tiên!
            </p>
          )}
        </div>

        {/* Add Comment Form */}
        {currentUser ? (
          <form onSubmit={handleSendComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Nhập câu hỏi hoặc bình luận của bạn..."
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Send className="h-4 w-4" />
              Gửi
            </button>
          </form>
        ) : (
          <button
            onClick={openAuthModal}
            className="w-full rounded-xl border border-indigo-200 bg-indigo-50/70 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            Đăng nhập để tham gia bình luận &amp; hỏi đáp
          </button>
        )}
      </section>
    </div>
  );
};
