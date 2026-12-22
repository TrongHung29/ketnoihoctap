import {
  BuddyGoal,
  MeetingPlatform,
  ReportReason,
  ResourceCategory,
  RoomStatus,
  RoomType,
  StudyRoom,
} from '../types';

export const ALLOWED_FILE_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.pptx',
  '.xlsx',
  '.png',
  '.jpg',
  '.jpeg',
  '.zip',
];

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20MB

export function getRoomStatus(room: Pick<StudyRoom, 'startTime' | 'endTime'>): RoomStatus {
  const now = Date.now();
  const start = new Date(room.startTime).getTime();
  const end = new Date(room.endTime).getTime();

  if (now >= start && now <= end) return 'live';
  if (now < start) return 'upcoming';
  return 'ended';
}

export function getRoomStatusLabel(status: RoomStatus): string {
  switch (status) {
    case 'live':
      return 'Đang diễn ra';
    case 'upcoming':
      return 'Sắp bắt đầu';
    case 'ended':
      return 'Đã kết thúc';
  }
}

export function getRoomTypeLabel(type: RoomType): string {
  return type === 'silent_pomodoro'
    ? 'Học im lặng / Pomodoro'
    : 'Thảo luận / Chữa bài';
}

export function getPlatformLabel(platform: MeetingPlatform): string {
  switch (platform) {
    case 'google_meet':
      return 'Google Meet';
    case 'zoom':
      return 'Zoom';
    case 'discord':
      return 'Discord';
    case 'jitsi':
      return 'Jitsi Meet';
    default:
      return 'Link họp khác';
  }
}

export function detectPlatformFromUrl(url: string): MeetingPlatform {
  const lower = url.toLowerCase();
  if (lower.includes('meet.google.com')) return 'google_meet';
  if (lower.includes('zoom.us')) return 'zoom';
  if (lower.includes('discord.gg') || lower.includes('discord.com')) return 'discord';
  if (lower.includes('meet.jit.si')) return 'jitsi';
  return 'other';
}

export function getCategoryLabel(category: ResourceCategory): string {
  switch (category) {
    case 'slide':
      return 'Slide';
    case 'exam':
      return 'Đề thi';
    case 'answer':
      return 'Đáp án';
    case 'summary':
      return 'Tóm tắt';
    case 'video':
      return 'Video bài giảng';
    case 'assignment':
      return 'Bài tập lớn';
  }
}

export function getBuddyGoalLabel(goal: BuddyGoal): string {
  switch (goal) {
    case 'pass':
      return 'Qua môn';
    case 'grade_a':
      return 'Săn điểm A';
    case 'project':
      return 'Làm BTL / Đồ án';
  }
}

export function getReportReasonLabel(reason: ReportReason): string {
  switch (reason) {
    case 'broken_link':
      return 'Link hỏng / Không truy cập được';
    case 'wrong_subject':
      return 'Sai môn học / Nhầm danh mục';
    case 'spam':
      return 'Spam / Quảng cáo';
    case 'copyright':
      return 'Vấn đề bản quyền';
  }
}

export const TRUSTED_DOMAINS = [
  'youtube.com',
  'youtu.be',
  'drive.google.com',
  'docs.google.com',
  'github.com',
  'notion.so',
  'notion.site',
  'coursera.org',
  'edx.org',
  'viblo.asia',
  'geeksforgeeks.org',
  'stackoverflow.com',
  'developer.mozilla.org',
  'w3schools.com',
  'khanacademy.org',
];

export const SHORTENER_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'shorturl.at',
  'is.gd',
];

export function extractDomainInfo(url: string): {
  domain: string;
  label: string;
  isTrusted: boolean;
  isShortener: boolean;
} {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const isShortener = SHORTENER_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
    const isTrusted = TRUSTED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));

    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      return { domain: host, label: 'YouTube', isTrusted: true, isShortener: false };
    }
    if (host.includes('drive.google.com') || host.includes('docs.google.com')) {
      return { domain: host, label: 'Google Drive', isTrusted: true, isShortener: false };
    }
    if (host.includes('github.com')) {
      return { domain: host, label: 'GitHub', isTrusted: true, isShortener: false };
    }
    if (host.includes('notion.so') || host.includes('notion.site')) {
      return { domain: host, label: 'Notion', isTrusted: true, isShortener: false };
    }
    return { domain: host, label: host, isTrusted, isShortener };
  } catch {
    return { domain: 'external', label: 'Liên kết ngoài', isTrusted: false, isShortener: false };
  }
}

export function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const videoId = parsed.pathname.replace('/', '').trim();
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }

    if (host.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v');
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
      const listId = parsed.searchParams.get('list');
      if (listId) {
        return `https://www.youtube.com/embed/videoseries?list=${listId}`;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return url;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function generateFileHash(fileName: string, fileSize: number): string {
  const raw = `${fileName.toLowerCase().trim()}::${fileSize}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `h_${Math.abs(hash).toString(16)}`;
}

export function formatTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const timeOpts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
  const dateOpts: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' };
  const startDateStr = start.toLocaleDateString('vi-VN', dateOpts);
  const startTimeStr = start.toLocaleTimeString('vi-VN', timeOpts);
  const endTimeStr = end.toLocaleTimeString('vi-VN', timeOpts);
  return `${startTimeStr} - ${endTimeStr} (${startDateStr})`;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;
  return new Date(iso).toLocaleDateString('vi-VN');
}

export function buildGoogleCalendarUrl(room: StudyRoom, subjectName: string): string {
  const fmt = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `[Study Hub] ${room.title} (${subjectName})`,
    dates: `${fmt(room.startTime)}/${fmt(room.endTime)}`,
    details: `${room.description}\n\nLink phòng học: ${room.meetingUrl}`,
    location: room.meetingUrl,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export async function saveBlobToUserFolder(
  blob: Blob,
  suggestedName: string
): Promise<'picker' | 'downloads' | 'cancelled'> {
  const picker = (window as unknown as {
    showSaveFilePicker?: (opts: { suggestedName: string }) => Promise<{
      createWritable: () => Promise<{ write: (b: Blob) => Promise<void>; close: () => Promise<void> }>;
    }>;
  }).showSaveFilePicker;

  if (picker) {
    try {
      const handle = await picker({ suggestedName });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return 'picker';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'cancelled';
      }
      // Fallback sang tải mặc định nếu trình duyệt chặn picker (VD: môi trường iframe/webview)
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return 'downloads';
}

export async function downloadRoomIcs(
  room: StudyRoom,
  subjectName: string
): Promise<'picker' | 'downloads' | 'cancelled'> {
  const fmt = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StudyHub//VN',
    'BEGIN:VEVENT',
    `UID:${room.id}@studyhub.vn`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${fmt(room.startTime)}`,
    `DTEND:${fmt(room.endTime)}`,
    `SUMMARY:[Study Hub] ${room.title} (${subjectName})`,
    `DESCRIPTION:${room.description.replace(/\n/g, '\\n')}\\nLink: ${room.meetingUrl}`,
    `LOCATION:${room.meetingUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  return saveBlobToUserFolder(blob, `study-room-${room.id}.ics`);
}
