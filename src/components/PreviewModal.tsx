import React from 'react';
import { Download, ExternalLink, FileText, Image as ImageIcon, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatFileSize, getCategoryLabel, saveBlobToUserFolder } from '../utils/helpers';

export const PreviewModal: React.FC = () => {
  const { previewResource, closePreviewModal, incrementResourceDownload, showToast } = useApp();

  if (!previewResource) return null;

  const isImage =
    previewResource.file_ext === '.png' ||
    previewResource.file_ext === '.jpg' ||
    previewResource.file_ext === '.jpeg';

  const handleDownload = async () => {
    incrementResourceDownload(previewResource.id);
    const fallbackName = previewResource.file_name || `${previewResource.title}.txt`;

    try {
      let blob: Blob;
      if (previewResource.url.startsWith('blob:') || previewResource.url.startsWith('data:')) {
        const res = await fetch(previewResource.url);
        blob = await res.blob();
      } else {
        // Tạo nội dung tải xuống thật cho tài liệu mẫu
        const content =
          previewResource.previewContent ||
          `${previewResource.title}\n\n${previewResource.description}`;
        blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      }

      const result = await saveBlobToUserFolder(blob, fallbackName);
      if (result === 'picker') {
        showToast(`Đã lưu "${fallbackName}" vào thư mục bạn vừa chọn!`, 'success');
      } else if (result === 'downloads') {
        showToast(
          `Đã tải "${fallbackName}" về thư mục Downloads của trình duyệt (nhấn Ctrl+J để mở).`,
          'success'
        );
      }
    } catch {
      showToast('Không thể tải tệp xuống, vui lòng thử lại.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              {isImage ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {previewResource.title}
              </h3>
              <p className="text-xs text-slate-500">
                {getCategoryLabel(previewResource.category)} • {previewResource.file_name} (
                {formatFileSize(previewResource.file_size)})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Chọn thư mục lưu</span>
            </button>
            <button
              onClick={closePreviewModal}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6">
          {isImage ? (
            previewResource.url.startsWith('data:') || previewResource.url.startsWith('blob:') ? (
              <img
                src={previewResource.url}
                alt={previewResource.title}
                className="mx-auto max-h-[65vh] rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            ) : (
              <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold text-indigo-600">
                    BẢN XEM TRƯỚC HÌNH ẢNH MẪU
                  </span>
                  <span className="text-xs text-slate-400">{previewResource.file_name}</span>
                </div>
                <div className="space-y-3 rounded-xl bg-amber-50/50 p-4 font-mono text-xs leading-relaxed text-slate-700 border border-amber-200/70">
                  <p className="font-bold text-slate-900">
                    SƠ ĐỒ TÓM TẮT THUẬT TOÁN CHUẨN HÓA BCNF
                  </p>
                  <p>Bước 1: Tìm tất cả các khóa dự tuyển (Candidate Keys) từ tập phụ thuộc hàm F.</p>
                  <p>Bước 2: Kiểm tra từng PTH X → Y: nếu X là siêu khóa → Đạt BCNF.</p>
                  <p>Bước 3: Nếu X không phải siêu khóa → Tách R thành R1(X ∪ Y) và R2(R - (Y - X)).</p>
                  <p className="text-emerald-700">
                    Lưu ý: BCNF luôn bảo toàn thông tin (lossless join), nhưng có thể không bảo toàn phụ thuộc hàm!
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                  Xem trước tài liệu ({previewResource.file_ext?.toUpperCase() || 'FILE'})
                </span>
                {previewResource.source_type === 'LINK' && (
                  <a
                    href={previewResource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Mở liên kết gốc <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
                {previewResource.previewContent ||
                  `Tệp tin "${previewResource.file_name || previewResource.title}" đã được tải lên hợp lệ.\n\n(Trong bản MVP chạy trình duyệt, nội dung tệp nhị phân lớn được mô phỏng xem trước nhanh. Nhấn "Tải về" để tải file gốc nếu có.)`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
