import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Flame,
  Plus,
  Users,
  Video,
  FileText,
} from 'lucide-react';
import { BuddyCard } from '../components/cards/BuddyCard';
import { ResourceCard } from '../components/cards/ResourceCard';
import { RoomCard } from '../components/cards/RoomCard';
import { useApp } from '../context/AppContext';
import { getRoomStatus } from '../utils/helpers';
import { matchesVietnameseQuery } from '../utils/vietnamese';

type FeedTab = 'rooms' | 'resources' | 'buddies';
type SortOption = 'newest' | 'top_voted';

export const HomePage: React.FC = () => {
  const { db, currentUser, searchQuery, navigate, openQuickPost } = useApp();
  const [activeTab, setActiveTab] = useState<FeedTab>('rooms');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const featuredSubjects = useMemo(() => {
    const followedIds = currentUser?.followedSubjectIds ?? [];
    const sorted = [...db.subjects].sort((a, b) => {
      const aFollowed = followedIds.includes(a.id) ? 1 : 0;
      const bFollowed = followedIds.includes(b.id) ? 1 : 0;
      return bFollowed - aFollowed;
    });
    return sorted.slice(0, 6);
  }, [currentUser, db.subjects]);

  const subjectMap = useMemo(() => {
    const map = new Map(db.subjects.map((s) => [s.id, s]));
    return map;
  }, [db.subjects]);

  const filteredRooms = useMemo(() => {
    const list = db.rooms.filter((room) => {
      const sub = subjectMap.get(room.subjectId);
      const haystack = `${room.title} ${room.description} ${sub?.name || ''} ${sub?.code || ''}`;
      return matchesVietnameseQuery(haystack, searchQuery);
    });
    return [...list].sort((a, b) => {
      const order = { live: 0, upcoming: 1, ended: 2 };
      const diff = order[getRoomStatus(a)] - order[getRoomStatus(b)];
      if (diff !== 0) return diff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [db.rooms, searchQuery, subjectMap]);

  const filteredResources = useMemo(() => {
    const list = db.resources.filter((res) => {
      if (res.status !== 'active') return false;
      const sub = subjectMap.get(res.subjectId);
      const haystack = `${res.title} ${res.description} ${sub?.name || ''} ${sub?.code || ''}`;
      return matchesVietnameseQuery(haystack, searchQuery);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'top_voted') return b.upvotes - a.upvotes;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [db.resources, searchQuery, sortBy, subjectMap]);

  const filteredBuddies = useMemo(() => {
    const list = db.buddyPosts.filter((post) => {
      const sub = subjectMap.get(post.subjectId);
      const haystack = `${post.note} ${post.locationOrPlatform} ${sub?.name || ''} ${sub?.code || ''}`;
      return matchesVietnameseQuery(haystack, searchQuery);
    });
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [db.buddyPosts, searchQuery, subjectMap]);

  const liveCount = db.rooms.filter((r) => getRoomStatus(r) === 'live').length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Minimal Header */}
      <section className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {currentUser ? `Chào ${currentUser.name}` : 'Không gian học tập Study Hub'}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            <span className="font-medium text-emerald-600">{liveCount} phòng đang mở</span>
            {' · '}
            <span>{db.resources.filter((r) => r.status === 'active').length} tài liệu</span>
            {' · '}
            <span>{db.subjects.length} môn học</span>
            {!currentUser && ' · Chế độ Khách'}
          </p>
        </div>
        <button
          onClick={() => openQuickPost({ tab: 'room' })}
          className="inline-flex items-center justify-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Đăng bài mới
        </button>
      </section>

      {/* Followed / Featured Subjects */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {currentUser ? 'Môn đang theo dõi & nổi bật' : 'Môn học nổi bật'}
          </h2>
          <button
            onClick={() => navigate({ name: 'subjects' })}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
          >
            Xem tất cả ({db.subjects.length}) <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1.5">
          {featuredSubjects.map((sub) => {
            const isFollowed = currentUser?.followedSubjectIds.includes(sub.id);
            const roomCount = db.rooms.filter(
              (r) => r.subjectId === sub.id && getRoomStatus(r) !== 'ended'
            ).length;
            const resCount = db.resources.filter(
              (r) => r.subjectId === sub.id && r.status === 'active'
            ).length;

            return (
              <button
                key={sub.id}
                onClick={() => navigate({ name: 'subject-detail', subjectId: sub.id })}
                className="flex min-w-[185px] shrink-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-indigo-300"
              >
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {sub.code}
                    </span>
                    {isFollowed && (
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" title="Đang theo dõi" />
                    )}
                  </div>
                  <div className="line-clamp-1 text-sm font-semibold text-slate-900">
                    {sub.name}
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-slate-400">
                  {roomCount} phòng · {resCount} tài liệu
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean Underline Tabs + Sort */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 sm:flex-row sm:items-center">
          <div className="flex gap-5 overflow-x-auto">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold transition ${
                activeTab === 'rooms'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Video className="h-4 w-4" />
              Phòng đang học
              <span className="text-xs font-normal text-slate-400">({filteredRooms.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold transition ${
                activeTab === 'resources'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="h-4 w-4" />
              Tài liệu &amp; Link
              <span className="text-xs font-normal text-slate-400">({filteredResources.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('buddies')}
              className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold transition ${
                activeTab === 'buddies'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="h-4 w-4" />
              Tìm bạn học
              <span className="text-xs font-normal text-slate-400">({filteredBuddies.length})</span>
            </button>
          </div>

          {activeTab === 'resources' && (
            <div className="flex items-center gap-1.5 pb-2">
              <button
                onClick={() => setSortBy('newest')}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  sortBy === 'newest'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                Mới nhất
              </button>
              <button
                onClick={() => setSortBy('top_voted')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  sortBy === 'top_voted'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                Hữu ích nhất
              </button>
            </div>
          )}
        </div>

        {/* Feed Content */}
        {activeTab === 'rooms' && (
          <div className="grid gap-4">
            {filteredRooms.length > 0 ? (
              filteredRooms.map((room) => <RoomCard key={room.id} room={room} />)
            ) : (
              <EmptySearchState
                label="Không tìm thấy phòng học phù hợp"
                onAction={() => openQuickPost({ tab: 'room' })}
                actionText="Mở phòng học mới"
              />
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="grid gap-4">
            {filteredResources.length > 0 ? (
              filteredResources.map((res) => <ResourceCard key={res.id} resource={res} />)
            ) : (
              <EmptySearchState
                label="Không tìm thấy tài liệu phù hợp"
                onAction={() => openQuickPost({ tab: 'resource' })}
                actionText="Chia sẻ tài liệu đầu tiên"
              />
            )}
          </div>
        )}

        {activeTab === 'buddies' && (
          <div className="grid gap-4">
            {filteredBuddies.length > 0 ? (
              filteredBuddies.map((post) => <BuddyCard key={post.id} post={post} />)
            ) : (
              <EmptySearchState
                label="Chưa có bài tìm bạn học nào khớp tìm kiếm"
                onAction={() => openQuickPost({ tab: 'buddy' })}
                actionText="Đăng tin tìm bạn học"
              />
            )}
          </div>
        )}
      </section>
    </div>
  );
};

const EmptySearchState: React.FC<{
  label: string;
  actionText: string;
  onAction: () => void;
}> = ({ label, actionText, onAction }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
    <p className="text-sm font-medium text-slate-600">{label}</p>
    <button
      onClick={onAction}
      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
    >
      <Plus className="h-4 w-4" />
      {actionText}
    </button>
  </div>
);
