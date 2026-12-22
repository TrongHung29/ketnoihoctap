import React from 'react';
import {
  ArrowBigUp,
  Bookmark,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Flag,
  Globe,
  Link2,
  MessageSquare,
  Quote,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Resource } from '../../types';
import {
  extractDomainInfo,
  formatFileSize,
  formatRelativeTime,
  getCategoryLabel,
} from '../../utils/helpers';

interface ResourceCardProps {
  resource: Resource;
  showSubjectBadge?: boolean;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  showSubjectBadge = true,
}) => {
  const {
    db,
    currentUser,
    navigate,
    toggleUpvoteResource,
    toggleBookmarkResource,
    openPreviewModal,
    openExternalLink,
    openReportModal,
  } = useApp();

  if (resource.status === 'hidden') return null;

  const subject = db.subjects.find((s) => s.id === resource.subjectId);
  const isUpvoted = currentUser?.upvotedResourceIds.includes(resource.id) ?? false;
  const isBookmarked = currentUser?.bookmarkedResourceIds.includes(resource.id) ?? false;
  const commentCount = db.comments.filter(
    (c) => c.targetType === 'resource' && c.targetId === resource.id
  ).length;
  const domainInfo = resource.source_type === 'LINK' ? extractDomainInfo(resource.url) : null;
  const canPreview =
    resource.source_type === 'FILE' &&
    ['.pdf', '.png', '.jpg', '.jpeg'].includes((resource.file_ext || '').toLowerCase());

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 sm:p-5">
      {/* Top line: Category + Subject + Status */}
      <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
        <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
          {getCategoryLabel(resource.category)}
        </span>

        {showSubjectBadge && subject && (
          <button
            onClick={() =>
              navigate({ name: 'subject-detail', subjectId: subject.id, tab: 'resources' })
            }
            className="font-medium text-slate-600 hover:text-indigo-600"
          >
            {subject.code} · {subject.name}
          </button>
        )}

        {resource.status === 'pending' && (
          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
            Chờ duyệt
          </span>
        )}
        {resource.status === 'rejected' && (
          <span className="rounded-md bg-rose-100 px-2 py-0.5 font-semibold text-rose-700">
            Từ chối
          </span>
        )}
      </div>

      {/* Title & Description */}
      <button
        onClick={() => navigate({ name: 'resource-detail', resourceId: resource.id })}
        className="block text-left"
      >
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
          {resource.title}
        </h3>
      </button>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{resource.description}</p>

      {/* Clean single-line metadata + Source */}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        {resource.source_type === 'FILE' ? (
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
            <FileText className="h-3.5 w-3.5" />
            {resource.file_ext?.replace('.', '').toUpperCase() || 'FILE'} ·{' '}
            {formatFileSize(resource.file_size)}
          </span>
        ) : (
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              domainInfo?.isTrusted ? 'text-sky-700' : 'text-amber-700'
            }`}
          >
            {domainInfo?.isTrusted ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            {domainInfo?.label}
          </span>
        )}
        <span>·</span>
        <span>{resource.semester}</span>
        <span>·</span>
        <span>{resource.authorName}</span>
        <span>·</span>
        <span>{formatRelativeTime(resource.createdAt)}</span>
        <span>·</span>
        <span>{resource.views} lượt xem</span>
      </div>

      {resource.source_attribution && (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
          <Quote className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">Nguồn: {resource.source_attribution}</span>
        </div>
      )}

      {/* Clean Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
        {canPreview ? (
          <button
            onClick={() => openPreviewModal(resource)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Eye className="h-3.5 w-3.5" />
            Xem trước
          </button>
        ) : resource.source_type === 'LINK' ? (
          domainInfo?.isTrusted ? (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Link2 className="h-3.5 w-3.5" />
              Mở liên kết
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <button
              onClick={() => openExternalLink(resource.url)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Globe className="h-3.5 w-3.5" />
              Mở link ngoài
              <ExternalLink className="h-3 w-3" />
            </button>
          )
        ) : (
          <button
            onClick={() => openPreviewModal(resource)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Tải file
          </button>
        )}

        <button
          onClick={() => toggleUpvoteResource(resource.id)}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
            isUpvoted
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ArrowBigUp className={`h-4 w-4 ${isUpvoted ? 'fill-indigo-600 text-indigo-600' : ''}`} />
          {resource.upvotes}
        </button>

        <button
          onClick={() => toggleBookmarkResource(resource.id)}
          title={isBookmarked ? 'Bỏ lưu' : 'Lưu tài liệu'}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
            isBookmarked
              ? 'bg-amber-50 text-amber-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
        </button>

        <button
          onClick={() => navigate({ name: 'resource-detail', resourceId: resource.id })}
          className="ml-auto inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {commentCount}
        </button>

        <button
          onClick={() =>
            openReportModal({
              targetType: 'resource',
              targetId: resource.id,
              targetTitle: resource.title,
            })
          }
          title="Báo cáo tài liệu"
          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
        >
          <Flag className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};
