export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  faculty: string;
  academicYear: string;
  role: UserRole;
  avatarInitials: string;
  followedSubjectIds: string[];
  bookmarkedResourceIds: string[];
  upvotedResourceIds: string[];
  interestedRoomIds: string[];
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  faculty: string;
  description: string;
  credits: number;
}

export type RoomType = 'silent_pomodoro' | 'discussion';
export type MeetingPlatform = 'google_meet' | 'zoom' | 'discord' | 'jitsi' | 'other';
export type RoomStatus = 'live' | 'upcoming' | 'ended';

export interface StudyRoom {
  id: string;
  subjectId: string;
  authorId: string;
  authorName: string;
  title: string;
  description: string;
  roomType: RoomType;
  platform: MeetingPlatform;
  meetingUrl: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  expectedParticipants: number;
  attachedResourceIds: string[];
  createdAt: string;
}

export type ResourceCategory =
  | 'slide'
  | 'exam'
  | 'answer'
  | 'summary'
  | 'video'
  | 'assignment';

export type ResourceSourceType = 'FILE' | 'LINK';
export type ResourceStatus = 'active' | 'pending' | 'hidden' | 'rejected';

export interface Resource {
  id: string;
  subjectId: string;
  authorId: string;
  authorName: string;
  title: string;
  description: string;
  category: ResourceCategory;
  source_type: ResourceSourceType;
  source_attribution?: string;
  url: string;
  file_name?: string;
  file_ext?: string;
  file_size?: number;
  file_hash?: string;
  domain?: string;
  semester: string;
  views: number;
  downloads: number;
  upvotes: number;
  status: ResourceStatus;
  previewContent?: string;
  createdAt: string;
}

export type BuddyGoal = 'pass' | 'grade_a' | 'project';
export type BuddyMode = 'online' | 'offline';
export type BuddyStatus = 'open' | 'closed';

export interface BuddyPost {
  id: string;
  subjectId: string;
  authorId: string;
  authorName: string;
  goal: BuddyGoal;
  mode: BuddyMode;
  locationOrPlatform: string;
  availableTime: string;
  contactInfo: string;
  note: string;
  status: BuddyStatus;
  createdAt: string;
}

export type CommentTargetType = 'room' | 'resource' | 'buddy';

export interface Comment {
  id: string;
  targetType: CommentTargetType;
  targetId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export type ReportTargetType = 'resource' | 'room' | 'buddy';
export type ReportReason = 'broken_link' | 'wrong_subject' | 'spam' | 'copyright';
export type ReportStatus = 'pending' | 'resolved' | 'dismissed';

export interface Report {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  reason: ReportReason;
  detail: string;
  reporterId: string;
  reporterName: string;
  status: ReportStatus;
  createdAt: string;
}

export interface StudyHubDatabase {
  users: User[];
  subjects: Subject[];
  rooms: StudyRoom[];
  resources: Resource[];
  buddyPosts: BuddyPost[];
  comments: Comment[];
  reports: Report[];
}

export type AppPage =
  | { name: 'home' }
  | { name: 'subjects' }
  | { name: 'subject-detail'; subjectId: string; tab?: 'rooms' | 'resources' | 'buddies' }
  | { name: 'room-detail'; roomId: string }
  | { name: 'resource-detail'; resourceId: string }
  | { name: 'profile' }
  | { name: 'admin' };
