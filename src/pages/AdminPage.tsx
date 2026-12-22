import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileCheck2,
  Plus,
  Quote,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  extractDomainInfo,
  formatFileSize,
  formatRelativeTime,
  getCategoryLabel,
  getReportReasonLabel,
} from '../utils/helpers';

export const AdminPage: React.FC = () => {
  const {
    db,
    currentUser,
    navigate,
    openAuthModal,
    addSubject,
    deleteSubject,
    resolveReport,
    moderateResource,
    openPreviewModal,
    openExternalLink,
    resetDemoData,
  } = useApp();

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <Shield className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Chỉ dành cho Quản trị viên (Admin)</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Sinh viên không có quyền tự duyệt bài hoặc quản lý báo cáo. Vui lòng đăng nhập bằng tài
          khoản Admin để truy cập khu vực này.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <button
            onClick={() => navigate({ name: 'home' })}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Về Trang chủ
          </button>
          <button
            onClick={openAuthModal}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Đổi tài khoản Admin
          </button>
        </div>
      </div>
    );
  }

  const pendingResources = db.resources.filter((r) => r.status === 'pending');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [faculty, setFaculty] = useState('Công nghệ thông tin');
  const [credits, setCredits] = useState('3');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!code.trim() || !name.trim()) return;
    const res = addSubject({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      faculty: faculty.trim() || 'Khoa chung',
      credits: Number(credits) || 3,
      description: description.trim() || 'Môn học mới trên Study Hub.',
    });
    if (!res.ok) {
      setErrorMsg(res.message || 'Không thể thêm môn học.');
      return;
    }
    setCode('');
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Shield className="h-6 w-6 text-indigo-600" />
            Quản trị Study Hub (Admin Mini)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Quản lý danh mục môn học (tránh trùng lặp) và xử lý báo cáo vi phạm / link hỏng.
          </p>
        </div>
        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Khôi phục dữ liệu mẫu
        </button>
      </div>

      {/* Pending Resources Moderation Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <FileCheck2 className="h-5 w-5 text-amber-600" />
          Hàng đợi duyệt tài liệu ({pendingResources.length})
        </h2>

        {pendingResources.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
            Không có tài liệu nào đang chờ duyệt.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {pendingResources.map((res) => {
              const sub = db.subjects.find((s) => s.id === res.subjectId);
              const domainInfo =
                res.source_type === 'LINK' ? extractDomainInfo(res.url) : null;

              return (
                <div
                  key={res.id}
                  className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/30 p-4"
                >
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        Chờ duyệt
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {sub?.code} • {getCategoryLabel(res.category)}
                      </span>
                      {res.source_type === 'FILE' ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          FILE ({formatFileSize(res.file_size)})
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            domainInfo?.isTrusted
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {domainInfo?.isTrusted ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          {domainInfo?.domain}
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-bold text-slate-900">{res.title}</div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{res.description}</p>

                    {res.source_attribution && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-700">
                        <Quote className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                        <span>
                          <strong>Trích nguồn:</strong> {res.source_attribution}
                        </span>
                      </div>
                    )}

                    <div className="mt-1.5 text-[11px] text-slate-400">
                      Người đăng: {res.authorName} • {formatRelativeTime(res.createdAt)}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-amber-200/60 pt-3">
                    {res.source_type === 'FILE' ? (
                      <button
                        onClick={() => openPreviewModal(res)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Xem trước
                      </button>
                    ) : (
                      <button
                        onClick={() => openExternalLink(res.url)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Kiểm tra link
                      </button>
                    )}

                    <button
                      onClick={() => moderateResource(res.id, 'approve')}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Duyệt
                    </button>
                    <button
                      onClick={() => moderateResource(res.id, 'reject')}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Từ chối
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Subject Management */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Quản lý Môn học ({db.subjects.length})
          </h2>

          <form onSubmit={handleAddSubject} className="mb-5 space-y-2.5 rounded-xl bg-slate-50 p-3.5">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Mã môn (VD: IT4015)"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tên môn học *"
                className="col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                placeholder="Khoa / Viện"
                className="col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="number"
                min={1}
                max={10}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                placeholder="Số TC"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn môn học..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            {errorMsg && <p className="text-xs font-medium text-rose-600">{errorMsg}</p>}
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Thêm môn học mới
            </button>
          </form>

          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {db.subjects.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    <span className="mr-2 text-xs font-bold text-indigo-600">{sub.code}</span>
                    {sub.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {sub.faculty} • {sub.credits} TC
                  </div>
                </div>
                <button
                  onClick={() => deleteSubject(sub.id)}
                  title="Xóa môn học"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Reports Queue */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            Danh sách Báo cáo ({db.reports.length})
          </h2>

          <div className="space-y-3">
            {db.reports.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                Hiện chưa có báo cáo nào.
              </p>
            ) : (
              db.reports.map((rep) => (
                <div key={rep.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        rep.status === 'pending'
                          ? 'bg-rose-50 text-rose-700'
                          : rep.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {rep.status === 'pending'
                        ? 'Chờ xử lý'
                        : rep.status === 'resolved'
                        ? 'Đã ẩn/xử lý'
                        : 'Đã bỏ qua'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(rep.createdAt)}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900">{rep.targetTitle}</div>
                  <div className="mt-0.5 text-xs font-medium text-rose-600">
                    Lý do: {getReportReasonLabel(rep.reason)}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">"{rep.detail}"</p>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Người báo cáo: {rep.reporterName}
                  </div>

                  {rep.status === 'pending' && (
                    <div className="mt-3 flex gap-2 border-t border-slate-100 pt-2.5">
                      <button
                        onClick={() => resolveReport(rep.id, 'hide_target')}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Ẩn / Gỡ nội dung
                      </button>
                      <button
                        onClick={() => resolveReport(rep.id, 'dismiss')}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Bỏ qua
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
