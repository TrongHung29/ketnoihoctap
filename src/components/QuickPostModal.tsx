import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  FileUp,
  Link2,
  UploadCloud,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BuddyGoal,
  BuddyMode,
  ResourceCategory,
  ResourceSourceType,
  RoomType,
} from '../types';
import {
  ALLOWED_FILE_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  detectPlatformFromUrl,
  extractDomainInfo,
  formatFileSize,
  generateFileHash,
} from '../utils/helpers';

export const QuickPostModal: React.FC = () => {
  const {
    db,
    currentUser,
    quickPostOpen,
    quickPostDefaults,
    closeQuickPost,
    createRoom,
    createResource,
    createBuddyPost,
  } = useApp();

  const [tab, setTab] = useState<'room' | 'resource' | 'buddy'>('room');
  const [subjectId, setSubjectId] = useState<string>(db.subjects[0]?.id || '');

  // Room state
  const [roomTitle, setRoomTitle] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const [roomType, setRoomType] = useState<RoomType>('discussion');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [startOffsetHours, setStartOffsetHours] = useState('0');
  const [durationHours, setDurationHours] = useState('2');
  const [expectedParticipants, setExpectedParticipants] = useState('10');

  // Resource state
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resCategory, setResCategory] = useState<ResourceCategory>('slide');
  const [resSemester, setResSemester] = useState('HK1 2025-2026');
  const [sourceType, setSourceType] = useState<ResourceSourceType>('FILE');
  const [sourceAttribution, setSourceAttribution] = useState('');
  const [copyrightConfirmed, setCopyrightConfirmed] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Buddy state
  const [buddyGoal, setBuddyGoal] = useState<BuddyGoal>('grade_a');
  const [buddyMode, setBuddyMode] = useState<BuddyMode>('online');
  const [buddyLocation, setBuddyLocation] = useState('Discord / Google Meet');
  const [buddyTime, setBuddyTime] = useState('Tối thứ 2, 4, 6 (20:00 - 22:00)');
  const [buddyContact, setBuddyContact] = useState('');
  const [buddyNote, setBuddyNote] = useState('');

  useEffect(() => {
    if (quickPostOpen) {
      setTab(quickPostDefaults.tab || 'room');
      setSubjectId(quickPostDefaults.subjectId || db.subjects[0]?.id || '');
      setFileError('');
      setLinkError('');
      setDuplicateWarning('');
    }
  }, [quickPostOpen, quickPostDefaults, db.subjects]);

  if (!quickPostOpen) return null;

  const handleFileSelect = (file: File | null) => {
    setFileError('');
    setDuplicateWarning('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const lowerName = file.name.toLowerCase();
    const ext = ALLOWED_FILE_EXTENSIONS.find((e) => lowerName.endsWith(e));
    if (!ext) {
      setFileError(
        `Định dạng không hỗ trợ. Chỉ nhận: ${ALLOWED_FILE_EXTENSIONS.join(', ')}`
      );
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError('Dung lượng tệp vượt quá giới hạn tối đa 20MB.');
      setSelectedFile(null);
      return;
    }

    const hash = generateFileHash(file.name, file.size);
    const dup = db.resources.find((r) => r.file_hash === hash);
    if (dup) {
      setDuplicateWarning(
        `Cảnh báo trùng lặp: Tệp có tên và dung lượng giống "${dup.title}" đã tồn tại trên hệ thống.`
      );
    }
    setSelectedFile(file);
    if (!resTitle.trim()) {
      setResTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleSubmitRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomTitle.trim() || !meetingUrl.trim()) return;
    const now = Date.now();
    const startMs = now + Number(startOffsetHours) * 3600 * 1000;
    const endMs = startMs + Number(durationHours) * 3600 * 1000;

    createRoom({
      subjectId,
      title: roomTitle.trim(),
      description: roomDesc.trim() || 'Cùng vào học và trao đổi bài tập nhé!',
      roomType,
      platform: detectPlatformFromUrl(meetingUrl),
      meetingUrl: meetingUrl.trim(),
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      expectedParticipants: Math.max(2, Number(expectedParticipants) || 10),
      attachedResourceIds: [],
    });
    setRoomTitle('');
    setRoomDesc('');
    setMeetingUrl('');
    closeQuickPost();
  };

  const handleSubmitResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError('');
    if (!resTitle.trim() || !copyrightConfirmed) return;

    const attribution = sourceAttribution.trim() || 'Sinh viên tự tổng hợp';
    const isAdmin = currentUser?.role === 'admin';

    if (sourceType === 'FILE') {
      if (!selectedFile) {
        setFileError('Vui lòng chọn tệp tài liệu để tải lên.');
        return;
      }
      const extMatch = selectedFile.name.match(/\.[^/.]+$/);
      const ext = extMatch ? extMatch[0].toLowerCase() : '.pdf';
      const hash = generateFileHash(selectedFile.name, selectedFile.size);

      // Lưu Data URL vào localStorage nếu file <= 2MB để không mất khi F5
      let fileUrl = URL.createObjectURL(selectedFile);
      if (selectedFile.size <= 2 * 1024 * 1024) {
        fileUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string) || fileUrl);
          reader.onerror = () => resolve(fileUrl);
          reader.readAsDataURL(selectedFile);
        });
      }

      createResource({
        subjectId,
        title: resTitle.trim(),
        description: resDesc.trim() || 'Tài liệu được chia sẻ từ sinh viên.',
        category: resCategory,
        source_type: 'FILE',
        source_attribution: attribution,
        url: fileUrl,
        file_name: selectedFile.name,
        file_ext: ext,
        file_size: selectedFile.size,
        file_hash: hash,
        semester: resSemester,
        status: isAdmin ? 'active' : 'pending',
        previewContent: `Tệp "${selectedFile.name}" (${formatFileSize(
          selectedFile.size
        )}) đã được tải lên hợp lệ.`,
      });
    } else {
      if (!linkUrl.trim()) return;
      const info = extractDomainInfo(linkUrl.trim());
      if (info.isShortener) {
        setLinkError(
          'Không hỗ trợ link rút gọn (bit.ly, tinyurl...) để đảm bảo an toàn. Vui lòng dán URL gốc.'
        );
        return;
      }
      createResource({
        subjectId,
        title: resTitle.trim(),
        description: resDesc.trim() || 'Liên kết tài liệu học tập hữu ích.',
        category: resCategory,
        source_type: 'LINK',
        source_attribution: attribution,
        url: linkUrl.trim(),
        domain: info.domain,
        semester: resSemester,
        status: isAdmin || info.isTrusted ? 'active' : 'pending',
      });
    }

    setResTitle('');
    setResDesc('');
    setSourceAttribution('');
    setCopyrightConfirmed(false);
    setLinkUrl('');
    setSelectedFile(null);
    closeQuickPost();
  };

  const handleSubmitBuddy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buddyNote.trim() || !buddyContact.trim()) return;
    createBuddyPost({
      subjectId,
      goal: buddyGoal,
      mode: buddyMode,
      locationOrPlatform: buddyLocation.trim() || 'Trao đổi thêm',
      availableTime: buddyTime.trim() || 'Linh hoạt',
      contactInfo: buddyContact.trim(),
      note: buddyNote.trim(),
    });
    setBuddyNote('');
    setBuddyContact('');
    closeQuickPost();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">Đăng nhanh</h2>
          <button
            onClick={closeQuickPost}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="border-b border-slate-100 bg-slate-50 px-5 py-2.5">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setTab('room')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'room' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Video className="h-4 w-4" />
              Mở phòng học
            </button>
            <button
              type="button"
              onClick={() => setTab('resource')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'resource' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <FileUp className="h-4 w-4" />
              Tài liệu / Video
            </button>
            <button
              type="button"
              onClick={() => setTab('buddy')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'buddy' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Users className="h-4 w-4" />
              Tìm bạn học
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Common Subject Selector */}
          <div className="mb-4">
            <label className="mb-1 block text-xs font-semibold text-slate-700">Môn học *</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {db.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>

          {tab === 'room' && (
            <form onSubmit={handleSubmitRoom} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Chủ đề buổi học *
                </label>
                <input
                  type="text"
                  required
                  value={roomTitle}
                  onChange={(e) => setRoomTitle(e.target.value)}
                  placeholder="VD: Ôn thi giữa kỳ & chữa bài tập SQL"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Link phòng (Google Meet, Zoom, Discord, Jitsi) *
                </label>
                <input
                  type="url"
                  required
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Loại phòng
                  </label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value as RoomType)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="discussion">Thảo luận / Chữa bài</option>
                    <option value="silent_pomodoro">Học im lặng / Pomodoro</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Số người dự kiến
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={200}
                    value={expectedParticipants}
                    onChange={(e) => setExpectedParticipants(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Thời điểm bắt đầu
                  </label>
                  <select
                    value={startOffsetHours}
                    onChange={(e) => setStartOffsetHours(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="0">Bắt đầu ngay</option>
                    <option value="1">Sau 1 giờ nữa</option>
                    <option value="3">Sau 3 giờ nữa</option>
                    <option value="24">Ngày mai</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Thời lượng
                  </label>
                  <select
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="1">1 giờ</option>
                    <option value="2">2 giờ</option>
                    <option value="3">3 giờ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  value={roomDesc}
                  onChange={(e) => setRoomDesc(e.target.value)}
                  placeholder="Nội dung sẽ học, lưu ý khi vào phòng..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Mở phòng học ngay
              </button>
            </form>
          )}

          {tab === 'resource' && (
            <form onSubmit={handleSubmitResource} className="space-y-3.5">
              {/* FILE vs LINK switch */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSourceType('FILE')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    sourceType === 'FILE'
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <UploadCloud className="h-4 w-4" />
                  Tải lên Tệp (FILE)
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType('LINK')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    sourceType === 'LINK'
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Link2 className="h-4 w-4" />
                  Gắn Liên kết (LINK)
                </button>
              </div>

              {sourceType === 'FILE' ? (
                <div>
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleFileSelect(e.dataTransfer.files?.[0] || null);
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
                      isDragging
                        ? 'border-indigo-500 bg-indigo-50/50'
                        : 'border-slate-300 bg-slate-50 hover:border-indigo-400'
                    }`}
                  >
                    <UploadCloud className="mb-2 h-7 w-7 text-indigo-500" />
                    {selectedFile ? (
                      <div className="text-xs font-semibold text-slate-800">
                        {selectedFile.name} ({formatFileSize(selectedFile.size)})
                      </div>
                    ) : (
                      <>
                        <span className="text-xs font-semibold text-slate-700">
                          Kéo thả tệp vào đây hoặc nhấn để chọn
                        </span>
                        <span className="mt-1 text-[11px] text-slate-400">
                          Hỗ trợ .pdf, .docx, .pptx, .xlsx, .png, .jpg, .zip (tối đa 20MB)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      className="hidden"
                      accept={ALLOWED_FILE_EXTENSIONS.join(',')}
                      onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                    />
                  </label>
                  {fileError && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{fileError}</p>
                  )}
                  {duplicateWarning && (
                    <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{duplicateWarning}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    URL tài liệu / Video (YouTube, Drive, GitHub...) *
                  </label>
                  <input
                    type="url"
                    required
                    value={linkUrl}
                    onChange={(e) => {
                      setLinkUrl(e.target.value);
                      setLinkError('');
                    }}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  {linkUrl.trim().startsWith('http') && (() => {
                    const info = extractDomainInfo(linkUrl.trim());
                    if (info.isShortener) return null;
                    return (
                      <p
                        className={`mt-1.5 text-[11px] font-medium ${
                          info.isTrusted ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {info.isTrusted
                          ? `✓ Tên miền tin cậy (${info.label}) — Hiển thị ngay sau khi đăng.`
                          : `⚠ Tên miền ngoài (${info.domain}) — Sẽ qua hàng đợi Admin duyệt.`}
                      </p>
                    );
                  })()}
                  {linkError && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{linkError}</p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Trích nguồn / Tác giả gốc *
                </label>
                <input
                  type="text"
                  required
                  value={sourceAttribution}
                  onChange={(e) => setSourceAttribution(e.target.value)}
                  placeholder="VD: Slide thầy Nguyễn Văn A / Tự tóm tắt từ giáo trình..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {['Tự tóm tắt', 'Slide giảng viên', 'Đề thi các năm', 'Nguồn ngoài (GitHub / Blog)'].map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSourceAttribution(preset)}
                        className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        + {preset}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tiêu đề tài liệu *
                </label>
                <input
                  type="text"
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="VD: Tổng hợp đề thi cuối kỳ 2023-2025 có lời giải"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Nhóm</label>
                  <select
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value as ResourceCategory)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="slide">Slide</option>
                    <option value="exam">Đề thi</option>
                    <option value="answer">Đáp án</option>
                    <option value="summary">Tóm tắt</option>
                    <option value="video">Video bài giảng</option>
                    <option value="assignment">Bài tập lớn</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kỳ / Năm học
                  </label>
                  <input
                    type="text"
                    value={resSemester}
                    onChange={(e) => setResSemester(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                  placeholder="Tài liệu gồm những phần nào, phù hợp ôn thi giữa kỳ/cuối kỳ..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                <input
                  type="checkbox"
                  required
                  checked={copyrightConfirmed}
                  onChange={(e) => setCopyrightConfirmed(e.target.checked)}
                  className="mt-0.5 accent-indigo-600"
                />
                <span>
                  Tôi xác nhận đã <strong>trích nguồn đúng</strong> và tài liệu không vi phạm bản
                  quyền / lộ đề thi đang lưu hành.
                </span>
              </label>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {sourceType === 'FILE' ? 'Gửi duyệt & Đăng tài liệu' : 'Đăng tài liệu ngay'}
              </button>
            </form>
          )}

          {tab === 'buddy' && (
            <form onSubmit={handleSubmitBuddy} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Mục tiêu học
                  </label>
                  <select
                    value={buddyGoal}
                    onChange={(e) => setBuddyGoal(e.target.value as BuddyGoal)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="pass">Qua môn</option>
                    <option value="grade_a">Săn điểm A</option>
                    <option value="project">Làm BTL / Đồ án</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hình thức
                  </label>
                  <select
                    value={buddyMode}
                    onChange={(e) => setBuddyMode(e.target.value as BuddyMode)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="online">Online</option>
                    <option value="offline">Offline (Khu vực)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Khu vực / Nền tảng học *
                </label>
                <input
                  type="text"
                  required
                  value={buddyLocation}
                  onChange={(e) => setBuddyLocation(e.target.value)}
                  placeholder="VD: Thư viện trường hoặc Discord / Meet"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Khung giờ rảnh *
                </label>
                <input
                  type="text"
                  required
                  value={buddyTime}
                  onChange={(e) => setBuddyTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kênh liên hệ (Chỉ hiện với người đã đăng nhập) *
                </label>
                <input
                  type="text"
                  required
                  value={buddyContact}
                  onChange={(e) => setBuddyContact(e.target.value)}
                  placeholder="VD: Zalo 09xx... hoặc Facebook / Discord"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Giới thiệu &amp; mong muốn tìm bạn *
                </label>
                <textarea
                  rows={2}
                  required
                  value={buddyNote}
                  onChange={(e) => setBuddyNote(e.target.value)}
                  placeholder="Mình đang cần tìm bạn cùng ôn đề hoặc ghép nhóm BTL..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Đăng tin tìm bạn học
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
