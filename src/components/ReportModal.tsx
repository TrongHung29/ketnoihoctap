import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReportReason } from '../types';
import { getReportReasonLabel } from '../utils/helpers';

const REASONS: ReportReason[] = ['broken_link', 'wrong_subject', 'spam', 'copyright'];

export const ReportModal: React.FC = () => {
  const { reportTarget, closeReportModal, submitReport } = useApp();
  const [reason, setReason] = useState<ReportReason>('broken_link');
  const [detail, setDetail] = useState('');

  if (!reportTarget) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport(
      reportTarget.targetType,
      reportTarget.targetId,
      reportTarget.targetTitle,
      reason,
      detail.trim() || 'Không có mô tả thêm.'
    );
    setDetail('');
    closeReportModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Báo cáo nội dung</h2>
              <p className="line-clamp-1 text-xs text-slate-500">{reportTarget.targetTitle}</p>
            </div>
          </div>
          <button
            onClick={closeReportModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Lý do báo cáo</label>
            {REASONS.map((r) => (
              <label
                key={r}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition ${
                  reason === r
                    ? 'border-rose-300 bg-rose-50/50 font-medium text-rose-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="report_reason"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="accent-rose-600"
                />
                {getReportReasonLabel(r)}
              </label>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Chi tiết thêm (tuỳ chọn)
            </label>
            <textarea
              rows={3}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Mô tả lỗi gặp phải (VD: link Drive bị khóa quyền truy cập...)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={closeReportModal}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Gửi báo cáo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
