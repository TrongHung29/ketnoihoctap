import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileText,
  Plus,
  Users,
  Video,
} from 'lucide-react';
import { BuddyCard } from '../components/cards/BuddyCard';
import { ResourceCard } from '../components/cards/ResourceCard';
import { RoomCard } from '../components/cards/RoomCard';
import { useApp } from '../context/AppContext';
import { ResourceCategory } from '../types';
import { getCategoryLabel, getRoomStatus } from '../utils/helpers';

interface SubjectDetailPageProps {
  subjectId: string;
  initialTab?: 'rooms' | 'resources' | 'buddies';
}

const CATEGORIES: Array<ResourceCategory | 'all'> = [
  'all',
  'slide',
  'exam',
  'answer',
  'summary',
  'video',
  'assignment',
];

export const SubjectDetailPage: React.FC<SubjectDetailPageProps> = ({
  subjectId,
  initialTab = 'rooms',
}) => {
  const { db, currentUser, navigate, toggleFollowSubject, openQuickPost } = useApp();
  const [activeTab, setActiveTab] = useState<'rooms' | 'resources' | 'buddies'>(initialTab);
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'all'>('all');

  const subject = db.subjects.find((s) => s.id === subjectId);

  const rooms = useMemo(() => {
    return db.rooms
      .filter((r) => r.subjectId === subjectId)
      .sort((a, b) => {
        const order = { live: 0, upcoming: 1, ended: 2 };
        return order[getRoomStatus(a)] - order[getRoomStatus(b)];
      });
  }, [db.rooms, subjectId]);

  const resources = useMemo(() => {
    return db.resources
      .filter((r) => {
        if (r.subjectId !== subjectId || r.status !== 'active') return false;
        if (selectedCategory !== 'all' && r.category !== selectedCategory) return false;
        return true;
      })
      .sort((a, b) => b.upvotes - a.upvotes);
  }, [db.resources, selectedCategory, subjectId]);

  const buddies = useMemo(() => {
    return db.buddyPosts
      .filter((b) => b.subjectId === subjectId)
      .sort((a, b) => (a.status === b.status ? 0 : a.status === 'open' ? -1 : 1));
  }, [db.buddyPosts, subjectId]);

  if (!subject) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Không tìm thấy môn học này.</p>
        <button
          onClick={() => navigate({ name: 'subjects' })}
          className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Quay lại danh mục
        </button>
      </div>
    );
  }

  const isFollowed = currentUser?.followedSubjectIds.includes(subject.id) ?? false;

  return (
    <div className="space-y-5">
      {/* Back */}
      <button
        onClick={() => navigate({ name: 'subjects' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Danh mục môn học
      </button>

      {/* Subject Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                {subject.code}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {subject.faculty} • {subject.credits} tín chỉ
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{subject.name}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{subject.description}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => toggleFollowSubject(subject.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                isFollowed
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isFollowed ? (
                <>
                  <Check className="h-4 w-4" /> Đang theo dõi
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Theo dõi môn
                </>
              )}
            </button>
            <button
              onClick={() =>
                openQuickPost({
                  subjectId: subject.id,
                  tab: activeTab === 'rooms' ? 'room' : activeTab === 'resources' ? 'resource' : 'buddy',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Đăng vào môn này
            </button>
          </div>
        </div>
      </section>

      {/* 3 Subject-first Tabs */}
      <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-slate-200/70 p-1">
        <button
          onClick={() => setActiveTab('rooms')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'rooms'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Video className="h-4 w-4 text-emerald-600" />
          Học cùng nhau ({rooms.length})
        </button>
        <button
          onClick={() => setActiveTab('resources')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'resources'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="h-4 w-4 text-indigo-600" />
          Tài liệu &amp; Bài học ({db.resources.filter((r) => r.subjectId === subjectId && r.status === 'active').length})
        </button>
        <button
          onClick={() => setActiveTab('buddies')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'buddies'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="h-4 w-4 text-amber-600" />
          Tìm bạn học ({buddies.length})
        </button>
      </div>

      {/* Tab 1: Study Rooms */}
      {activeTab === 'rooms' && (
        <div className="space-y-4">
          {rooms.length > 0 ? (
            rooms.map((room) => (
              <RoomCard key={room.id} room={room} showSubjectBadge={false} />
            ))
          ) : (
            <EmptySubjectTab
              title="Chưa có phòng học nào cho môn này"
              subtitle="Hãy là người đầu tiên mở phòng học video (Google Meet / Zoom / Discord) để rủ bạn bè vào học cùng!"
              buttonLabel="Mở phòng học đầu tiên"
              onAction={() => openQuickPost({ subjectId: subject.id, tab: 'room' })}
            />
          )}
        </div>
      )}

      {/* Tab 2: Hybrid Resources */}
      {activeTab === 'resources' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat === 'all' ? 'Tất cả nhóm' : getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          {resources.length > 0 ? (
            resources.map((res) => (
              <ResourceCard key={res.id} resource={res} showSubjectBadge={false} />
            ))
          ) : (
            <EmptySubjectTab
              title="Chưa có tài liệu nào trong mục này"
              subtitle="Chia sẻ slide, đề thi, tóm tắt hoặc link video bài giảng hữu ích cho các bạn khóa sau nhé."
              buttonLabel="Hãy là người đầu tiên chia sẻ"
              onAction={() => openQuickPost({ subjectId: subject.id, tab: 'resource' })}
            />
          )}
        </div>
      )}

      {/* Tab 3: Study Buddy */}
      {activeTab === 'buddies' && (
        <div className="space-y-4">
          {buddies.length > 0 ? (
            buddies.map((post) => (
              <BuddyCard key={post.id} post={post} showSubjectBadge={false} />
            ))
          ) : (
            <EmptySubjectTab
              title="Chưa có bài tìm bạn học nào"
              subtitle="Bạn đang cần người ôn thi cùng hoặc ghép nhóm BTL? Đăng bài tìm bạn học ngay!"
              buttonLabel="Đăng tin tìm bạn học"
              onAction={() => openQuickPost({ subjectId: subject.id, tab: 'buddy' })}
            />
          )}
        </div>
      )}
    </div>
  );
};

const EmptySubjectTab: React.FC<{
  title: string;
  subtitle: string;
  buttonLabel: string;
  onAction: () => void;
}> = ({ title, subtitle, buttonLabel, onAction }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
    <h3 className="text-base font-bold text-slate-900">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{subtitle}</p>
    <button
      onClick={onAction}
      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
    >
      <Plus className="h-4 w-4" />
      {buttonLabel}
    </button>
  </div>
);
