import React from 'react';
import { AlertTriangle, ExternalLink, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractDomainInfo } from '../utils/helpers';

export const ExternalLinkModal: React.FC = () => {
  const { externalLinkUrl, closeExternalLink } = useApp();

  if (!externalLinkUrl) return null;

  const info = extractDomainInfo(externalLinkUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Cảnh báo chuyển hướng ngoài
              </h2>
              <p className="text-xs text-slate-500">
                Liên kết này không thuộc danh sách tên miền học tập phổ biến
              </p>
            </div>
          </div>
          <button
            onClick={closeExternalLink}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              Bạn sắp rời <strong>Study Hub</strong> để truy cập tên miền{' '}
              <strong className="underline">{info.domain}</strong>.
            </p>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-[11px] text-amber-800">
            <li>Không nhập mật khẩu tài khoản trường học hoặc thông tin cá nhân trên trang lạ.</li>
            <li>Kiểm tra kỹ trước khi tải xuống tệp thực thi (`.exe`, `.bat`, `.apk`).</li>
          </ul>
        </div>

        <div className="mt-3 truncate rounded-lg bg-slate-100 px-3 py-2 font-mono text-[11px] text-slate-600">
          {externalLinkUrl}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={closeExternalLink}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Quay lại
          </button>
          <a
            href={externalLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeExternalLink}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Tiếp tục mở
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
