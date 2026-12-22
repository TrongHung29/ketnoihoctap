import React, { useMemo, useState } from 'react';
import { BookOpen, Check, FileText, Plus, Video } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRoomStatus } from '../utils/helpers';
import { matchesVietnameseQuery } from '../utils/vietnamese';

export const SubjectsPage: React.FC = () => {
  const { db, currentUser, searchQuery, navigate, toggleFollowSubject } = useApp();
  const [selectedFaculty, setSelectedFaculty] = useState<string>('all');

  const faculties = useMemo(() => {
    const set = new Set(db.subjects.map((s) => s.faculty));
    return ['all', ...Array.from(set)];
  }, [db.subjects]);

  const filteredSubjects = useMemo(() => {
    return db.subjects.filter((s) => {
      if (selectedFaculty !== 'all' && s.faculty !== selectedFaculty) return false;
      return matchesVietnameseQuery(`${s.code} ${s.name} ${s.faculty} ${s.description}`, searchQuery);
    });
  }, [db.subjects, searchQuery, selectedFaculty]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Danh mục Môn học</h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi các môn bạn đang học để cá nhân hóa Trang chủ và nhận tài liệu nhanh hơn.
          </p>
        </div>
      </div>

      {/* Faculty filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {faculties.map((f) => (
          <button
            key={f}
            onClick={() => setSelectedFaculty(f)}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              selectedFaculty === f
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? 'Tất cả khoa / viện' : f}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSubjects.map((subject) => {
          const isFollowed = currentUser?.followedSubjectIds.includes(subject.id) ?? false;
          const activeRooms = db.rooms.filter(
            (r) => r.subjectId === subject.id && getRoomStatus(r) !== 'ended'
          ).length;
          const resourceCount = db.resources.filter(
            (r) => r.subjectId === subject.id && r.status === 'active'
          ).length;

          return (
            <div
              key={subject.id}
              onClick={() => navigate({ name: 'subject-detail', subjectId: subject.id })}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300"
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-indigo-600">
                    {subject.code}
                  </span>
                  <span className="text-[11px] text-slate-400">{subject.credits} tín chỉ</span>
                </div>
                <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                  {subject.name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">{subject.faculty}</p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {subject.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Video className="h-3.5 w-3.5 text-emerald-600" />
                    {activeRooms}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5 text-indigo-600" />
                    {resourceCount}
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFollowSubject(subject.id);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    isFollowed
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {isFollowed ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Đang theo dõi
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Theo dõi
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSubjects.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BookOpen className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">Không tìm thấy môn học nào.</p>
        </div>
      )}
    </div>
  );
};
