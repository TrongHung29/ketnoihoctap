import React, { useState } from 'react';
import { GraduationCap, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, db, loginAsExisting, loginAsNewStudent } = useApp();
  const [name, setName] = useState('');
  const [faculty, setFaculty] = useState('Công nghệ thông tin');
  const [academicYear, setAcademicYear] = useState('Năm 2');

  if (!authModalOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    loginAsNewStudent(name, faculty, academicYear);
    setName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Đăng nhập Study Hub</h2>
              <p className="text-xs text-slate-500">
                Đăng nhập nhanh (giả lập) để đăng bài, vote, lưu tài liệu &amp; xem liên hệ
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick demo accounts */}
        <div className="mb-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Chọn nhanh tài khoản mẫu
          </p>
          {db.users.slice(0, 2).map((u) => (
            <button
              key={u.id}
              onClick={() => loginAsExisting(u.id)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                  {u.avatarInitials}
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{u.name}</div>
                  <div className="text-xs text-slate-500">
                    {u.faculty} • {u.academicYear}
                  </div>
                </div>
              </div>
              {u.role === 'admin' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  <UserCheck className="h-3.5 w-3.5" /> Sinh viên
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative mb-4 flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 text-xs font-medium text-slate-400">hoặc tạo tài khoản mới</span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Họ và tên *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Trần Minh Tuấn"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Khoa / Ngành</label>
              <input
                type="text"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Năm học</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="Năm 1">Năm 1</option>
                <option value="Năm 2">Năm 2</option>
                <option value="Năm 3">Năm 3</option>
                <option value="Năm 4">Năm 4</option>
                <option value="Năm cuối / Sau ĐH">Năm cuối / Sau ĐH</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.99]"
          >
            Vào học ngay
          </button>
        </form>
      </div>
    </div>
  );
};
