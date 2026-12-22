import React from 'react';
import {
  BookOpen,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  Plus,
  Search,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    page,
    searchQuery,
    setSearchQuery,
    navigate,
    openAuthModal,
    logout,
    openQuickPost,
    db,
  } = useApp();

  const pendingReportsCount =
    db.reports.filter((r) => r.status === 'pending').length +
    db.resources.filter((r) => r.status === 'pending').length;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          {/* Logo */}
          <button
            onClick={() => navigate({ name: 'home' })}
            className="flex shrink-0 items-center gap-2 rounded-lg py-1 pr-2 text-left transition hover:opacity-80"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-bold leading-tight text-slate-900">Study Hub</div>
              <div className="text-[11px] font-medium text-slate-500">Học cùng nhau</div>
            </div>
          </button>

          {/* Global Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (page.name !== 'home' && page.name !== 'subjects') {
                  navigate({ name: 'home' });
                }
              }}
              placeholder="Tìm môn học, mã môn (IT3090), tài liệu không dấu..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            <button
              onClick={() => navigate({ name: 'home' })}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                page.name === 'home'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Home className="h-4 w-4" />
              Trang chủ
            </button>
            <button
              onClick={() => navigate({ name: 'subjects' })}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                page.name === 'subjects' || page.name === 'subject-detail'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Môn học
            </button>
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => navigate({ name: 'admin' })}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  page.name === 'admin'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Shield className="h-4 w-4" />
                Admin
                {pendingReportsCount > 0 && (
                  <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-semibold text-white">
                    {pendingReportsCount}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* Quick Post Button (Desktop) */}
          <button
            onClick={() => openQuickPost()}
            className="hidden items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] sm:flex"
          >
            <Plus className="h-4 w-4" />
            Đăng nhanh
          </button>

          {/* Auth / Profile */}
          {currentUser ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => navigate({ name: 'profile' })}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-sm font-medium transition ${
                  page.name === 'profile'
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden max-w-[110px] truncate lg:inline">{currentUser.name}</span>
              </button>
              <button
                onClick={logout}
                title="Đăng xuất"
                className="hidden rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 sm:flex"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={openAuthModal}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LogIn className="h-4 w-4 text-indigo-600" />
              <span>Đăng nhập</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur md:hidden">
        <button
          onClick={() => navigate({ name: 'home' })}
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium ${
            page.name === 'home' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Home className="h-5 w-5" />
          Trang chủ
        </button>
        <button
          onClick={() => navigate({ name: 'subjects' })}
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium ${
            page.name === 'subjects' || page.name === 'subject-detail'
              ? 'text-indigo-600'
              : 'text-slate-500'
          }`}
        >
          <BookOpen className="h-5 w-5" />
          Môn học
        </button>
        <button
          onClick={() => openQuickPost()}
          className="flex flex-col items-center justify-center -mt-4 h-12 w-12 rounded-2xl bg-indigo-600 text-white shadow-md active:scale-95"
          aria-label="Đăng nhanh"
        >
          <Plus className="h-6 w-6" />
        </button>
        <button
          onClick={() =>
            currentUser ? navigate({ name: 'profile' }) : openAuthModal()
          }
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium ${
            page.name === 'profile' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <UserIcon className="h-5 w-5" />
          {currentUser ? 'Cá nhân' : 'Đăng nhập'}
        </button>
        {currentUser?.role === 'admin' && (
          <button
            onClick={() => navigate({ name: 'admin' })}
            className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium ${
              page.name === 'admin' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Shield className="h-5 w-5" />
            Admin
            {pendingReportsCount > 0 && (
              <span className="absolute right-3 top-1 h-2 w-2 rounded-full bg-rose-500" />
            )}
          </button>
        )}
      </nav>
    </>
  );
};
