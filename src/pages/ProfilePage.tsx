import React, { useState } from 'react';
import { BookOpen, Bookmark, FileText, LogOut, Users, Video } from 'lucide-react';
import { BuddyCard } from '../components/cards/BuddyCard';
import { ResourceCard } from '../components/cards/ResourceCard';
import { RoomCard } from '../components/cards/RoomCard';
import { useApp } from '../context/AppContext';

type ProfileTab = 'followed' | 'bookmarks' | 'my_posts' | 'interested_rooms';

export const ProfilePage: React.FC = () => {
  const { db, currentUser, navigate, logout, openAuthModal } = useApp();
  const [tab, setTab] = useState<ProfileTab>('bookmarks');

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Vui lòng đăng nhập để xem trang cá nhân của bạn.</p>
        <button
          onClick={openAuthModal}
          className="mt-3 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  const followedSubjects = db.subjects.filter((s) =>
    currentUser.followedSubjectIds.includes(s.id)
  );
  const bookmarkedResources = db.resources.filter(
    (r) => currentUser.bookmarkedResourceIds.includes(r.id) && r.status === 'active'
  );
  const myResources = db.resources.filter(
    (r) => r.authorId === currentUser.id && r.status !== 'hidden'
  );
  const myRooms = db.rooms.filter((r) => r.authorId === currentUser.id);
  const myBuddies = db.buddyPosts.filter((b) => b.authorId === currentUser.id);
  const interestedRooms = db.rooms.filter((r) =>
    currentUser.interestedRoomIds.includes(r.id)
  );

  return (
    <div className="space-y-6">
      {/* User Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white">
              {currentUser.avatarInitials}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{currentUser.name}</h1>
              <p className="text-sm text-slate-600">
                {currentUser.faculty} • {currentUser.academicYear}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-500">
                <span>
                  <strong className="text-slate-800">{myResources.length}</strong> tài liệu đóng góp
                </span>
                <span>
                  <strong className="text-slate-800">{myRooms.length}</strong> phòng học đã mở
                </span>
                <span>
                  <strong className="text-slate-800">{followedSubjects.length}</strong> môn theo dõi
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-slate-200/70 p-1">
        <button
          onClick={() => setTab('bookmarks')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
            tab === 'bookmarks' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Bookmark className="h-4 w-4 text-amber-500" />
          Tài liệu đã lưu ({bookmarkedResources.length})
        </button>
        <button
          onClick={() => setTab('followed')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
            tab === 'followed' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <BookOpen className="h-4 w-4 text-indigo-600" />
          Môn đang theo dõi ({followedSubjects.length})
        </button>
        <button
          onClick={() => setTab('my_posts')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
            tab === 'my_posts' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <FileText className="h-4 w-4 text-emerald-600" />
          Bài đã đăng ({myResources.length + myRooms.length + myBuddies.length})
        </button>
        <button
          onClick={() => setTab('interested_rooms')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
            tab === 'interested_rooms' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Video className="h-4 w-4 text-violet-600" />
          Phòng quan tâm ({interestedRooms.length})
        </button>
      </div>

      {/* Content */}
      {tab === 'bookmarks' && (
        <div className="grid gap-4">
          {bookmarkedResources.length > 0 ? (
            bookmarkedResources.map((res) => <ResourceCard key={res.id} resource={res} />)
          ) : (
            <EmptyProfileBox text="Bạn chưa lưu tài liệu nào. Hãy bấm nút 'Lưu' trên tài liệu hữu ích!" />
          )}
        </div>
      )}

      {tab === 'followed' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {followedSubjects.length > 0 ? (
            followedSubjects.map((sub) => (
              <button
                key={sub.id}
                onClick={() => navigate({ name: 'subject-detail', subjectId: sub.id })}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-300"
              >
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                  {sub.code}
                </span>
                <div className="mt-1.5 text-base font-bold text-slate-900">{sub.name}</div>
                <div className="mt-1 text-xs text-slate-500">{sub.faculty}</div>
              </button>
            ))
          ) : (
            <div className="sm:col-span-2">
              <EmptyProfileBox text="Bạn chưa theo dõi môn học nào." />
            </div>
          )}
        </div>
      )}

      {tab === 'my_posts' && (
        <div className="space-y-4">
          {myRooms.map((r) => (
            <RoomCard key={r.id} room={r} />
          ))}
          {myResources.map((res) => (
            <ResourceCard key={res.id} resource={res} />
          ))}
          {myBuddies.map((b) => (
            <BuddyCard key={b.id} post={b} />
          ))}
          {myRooms.length + myResources.length + myBuddies.length === 0 && (
            <EmptyProfileBox text="Bạn chưa đăng phòng học, tài liệu hay bài tìm bạn nào." />
          )}
        </div>
      )}

      {tab === 'interested_rooms' && (
        <div className="grid gap-4">
          {interestedRooms.length > 0 ? (
            interestedRooms.map((room) => <RoomCard key={room.id} room={room} />)
          ) : (
            <EmptyProfileBox text="Bạn chưa đánh dấu quan tâm phòng học nào." />
          )}
        </div>
      )}
    </div>
  );
};

const EmptyProfileBox: React.FC<{ text: string }> = ({ text }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
    <Users className="mx-auto mb-2 h-6 w-6 text-slate-300" />
    {text}
  </div>
);
