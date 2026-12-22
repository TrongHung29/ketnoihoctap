import React from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  MapPin,
  Target,
  UserCheck,
  Wifi,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BuddyPost } from '../../types';
import { formatRelativeTime, getBuddyGoalLabel } from '../../utils/helpers';

interface BuddyCardProps {
  post: BuddyPost;
  showSubjectBadge?: boolean;
}

export const BuddyCard: React.FC<BuddyCardProps> = ({ post, showSubjectBadge = true }) => {
  const { db, currentUser, navigate, openAuthModal, toggleBuddyStatus, openReportModal } = useApp();

  const subject = db.subjects.find((s) => s.id === post.subjectId);
  const isOwner = currentUser?.id === post.authorId;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 sm:p-5">
      {/* Top line */}
      <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
            post.status === 'open'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {post.status === 'open' ? (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Đang tìm bạn
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã đủ người
            </>
          )}
        </span>

        {showSubjectBadge && subject && (
          <button
            onClick={() =>
              navigate({ name: 'subject-detail', subjectId: subject.id, tab: 'buddies' })
            }
            className="font-medium text-slate-600 hover:text-indigo-600"
          >
            {subject.code} · {subject.name}
          </button>
        )}

        <span className="inline-flex items-center gap-1 text-indigo-600 font-medium">
          · <Target className="h-3 w-3" /> {getBuddyGoalLabel(post.goal)}
        </span>
      </div>

      {/* Author & Note */}
      <div className="mb-2.5">
        <div className="text-sm font-bold text-slate-900">
          {post.authorName}{' '}
          <span className="text-xs font-normal text-slate-400">
            · {formatRelativeTime(post.createdAt)}
          </span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">{post.note}</p>
      </div>

      {/* Compact Meta */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          {post.mode === 'online' ? (
            <Wifi className="h-3.5 w-3.5 text-indigo-500" />
          ) : (
            <MapPin className="h-3.5 w-3.5 text-rose-500" />
          )}
          {post.mode === 'online' ? 'Online:' : 'Offline:'} {post.locationOrPlatform}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-amber-500" />
          {post.availableTime}
        </span>
      </div>

      {/* Contact section (gated for Guest) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {currentUser ? (
          <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <UserCheck className="h-4 w-4 text-emerald-600" />
            <span>Liên hệ: {post.contactInfo}</span>
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Lock className="h-3.5 w-3.5" />
            Đăng nhập để xem thông tin liên hệ
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          {isOwner && (
            <button
              onClick={() => toggleBuddyStatus(post.id)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {post.status === 'open' ? 'Đánh dấu đã đủ người' : 'Mở tìm lại'}
            </button>
          )}
          <button
            onClick={() =>
              openReportModal({
                targetType: 'buddy',
                targetId: post.id,
                targetTitle: `Tìm bạn học: ${post.authorName} (${subject?.name || ''})`,
              })
            }
            title="Báo cáo bài đăng"
            className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
