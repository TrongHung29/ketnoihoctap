import { INITIAL_MOCK_DATA } from '../data/mockData';
import {
  BuddyPost,
  Comment,
  Report,
  Resource,
  StudyHubDatabase,
  StudyRoom,
  Subject,
  User,
} from '../types';

const DB_KEY = 'study_hub_db_v2';
const CURRENT_USER_ID_KEY = 'study_hub_current_user_id_v1';

/**
 * Tầng Service quản lý dữ liệu qua localStorage.
 * Tách biệt hoàn toàn khỏi UI để dễ dàng thay thế bằng REST/GraphQL API (Supabase / Backend) sau này.
 */
class StorageService {
  getDatabase(): StudyHubDatabase {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        this.saveDatabase(INITIAL_MOCK_DATA);
        return INITIAL_MOCK_DATA;
      }
      return JSON.parse(raw) as StudyHubDatabase;
    } catch {
      this.saveDatabase(INITIAL_MOCK_DATA);
      return INITIAL_MOCK_DATA;
    }
  }

  saveDatabase(db: StudyHubDatabase): void {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  resetDatabase(): StudyHubDatabase {
    this.saveDatabase(INITIAL_MOCK_DATA);
    return INITIAL_MOCK_DATA;
  }

  getCurrentUserId(): string | null {
    return localStorage.getItem(CURRENT_USER_ID_KEY);
  }

  setCurrentUserId(userId: string | null): void {
    if (userId) {
      localStorage.setItem(CURRENT_USER_ID_KEY, userId);
    } else {
      localStorage.removeItem(CURRENT_USER_ID_KEY);
    }
  }

  getCurrentUser(db: StudyHubDatabase): User | null {
    const id = this.getCurrentUserId();
    if (!id) return null;
    return db.users.find((u) => u.id === id) ?? null;
  }

  loginMockUser(
    db: StudyHubDatabase,
    payload: { id?: string; name?: string; faculty?: string; academicYear?: string; role?: 'student' | 'admin' }
  ): { db: StudyHubDatabase; user: User } {
    if (payload.id) {
      const existing = db.users.find((u) => u.id === payload.id);
      if (existing) {
        this.setCurrentUserId(existing.id);
        return { db, user: existing };
      }
    }

    const name = (payload.name || 'Sinh viên Study Hub').trim();
    const parts = name.split(' ').filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[parts.length - 2][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();

    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email: `${initials.toLowerCase()}@student.edu.vn`,
      faculty: payload.faculty?.trim() || 'Công nghệ thông tin',
      academicYear: payload.academicYear || 'Năm 2',
      role: payload.role || 'student',
      avatarInitials: initials,
      followedSubjectIds: ['sub-csdl', 'sub-web'],
      bookmarkedResourceIds: [],
      upvotedResourceIds: [],
      interestedRoomIds: [],
    };

    const nextDb: StudyHubDatabase = {
      ...db,
      users: [...db.users, newUser],
    };
    this.saveDatabase(nextDb);
    this.setCurrentUserId(newUser.id);
    return { db: nextDb, user: newUser };
  }

  logout(): void {
    this.setCurrentUserId(null);
  }

  // --- Subjects ---
  addSubject(db: StudyHubDatabase, subject: Omit<Subject, 'id'>): StudyHubDatabase {
    const newSubject: Subject = {
      ...subject,
      id: `sub-${Date.now()}`,
    };
    const nextDb = { ...db, subjects: [newSubject, ...db.subjects] };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  deleteSubject(db: StudyHubDatabase, subjectId: string): StudyHubDatabase {
    const nextDb: StudyHubDatabase = {
      ...db,
      subjects: db.subjects.filter((s) => s.id !== subjectId),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  // --- Rooms ---
  addRoom(db: StudyHubDatabase, room: Omit<StudyRoom, 'id' | 'createdAt'>): StudyHubDatabase {
    const newRoom: StudyRoom = {
      ...room,
      id: `room-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const nextDb = { ...db, rooms: [newRoom, ...db.rooms] };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  // --- Resources ---
  addResource(
    db: StudyHubDatabase,
    resource: Omit<Resource, 'id' | 'createdAt' | 'views' | 'downloads' | 'upvotes'>
  ): StudyHubDatabase {
    const newResource: Resource = {
      ...resource,
      id: `res-${Date.now()}`,
      views: 1,
      downloads: 0,
      upvotes: 1,
      createdAt: new Date().toISOString(),
    };
    const nextDb = { ...db, resources: [newResource, ...db.resources] };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  moderateResource(
    db: StudyHubDatabase,
    resourceId: string,
    action: 'approve' | 'reject'
  ): StudyHubDatabase {
    const nextDb: StudyHubDatabase = {
      ...db,
      resources: db.resources.map((r) =>
        r.id === resourceId
          ? { ...r, status: action === 'approve' ? ('active' as const) : ('rejected' as const) }
          : r
      ),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  incrementResourceView(db: StudyHubDatabase, resourceId: string): StudyHubDatabase {
    const nextDb = {
      ...db,
      resources: db.resources.map((r) =>
        r.id === resourceId ? { ...r, views: r.views + 1 } : r
      ),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  incrementResourceDownload(db: StudyHubDatabase, resourceId: string): StudyHubDatabase {
    const nextDb = {
      ...db,
      resources: db.resources.map((r) =>
        r.id === resourceId ? { ...r, downloads: r.downloads + 1 } : r
      ),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  // --- Buddy Posts ---
  addBuddyPost(
    db: StudyHubDatabase,
    post: Omit<BuddyPost, 'id' | 'createdAt' | 'status'>
  ): StudyHubDatabase {
    const newPost: BuddyPost = {
      ...post,
      id: `buddy-${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    const nextDb = { ...db, buddyPosts: [newPost, ...db.buddyPosts] };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  toggleBuddyStatus(db: StudyHubDatabase, postId: string): StudyHubDatabase {
    const nextDb: StudyHubDatabase = {
      ...db,
      buddyPosts: db.buddyPosts.map((b) =>
        b.id === postId ? { ...b, status: b.status === 'open' ? 'closed' : 'open' } : b
      ),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  // --- Comments ---
  addComment(db: StudyHubDatabase, comment: Omit<Comment, 'id' | 'createdAt'>): StudyHubDatabase {
    const newComment: Comment = {
      ...comment,
      id: `cmt-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const nextDb = { ...db, comments: [...db.comments, newComment] };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  // --- Reports ---
  addReport(
    db: StudyHubDatabase,
    report: Omit<Report, 'id' | 'createdAt' | 'status'>
  ): StudyHubDatabase {
    const newReport: Report = {
      ...report,
      id: `rep-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const nextDb = { ...db, reports: [newReport, ...db.reports] };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  resolveReport(
    db: StudyHubDatabase,
    reportId: string,
    action: 'hide_target' | 'dismiss'
  ): StudyHubDatabase {
    const targetReport = db.reports.find((r) => r.id === reportId);
    let nextResources = db.resources;
    let nextRooms = db.rooms;
    let nextBuddies = db.buddyPosts;

    if (action === 'hide_target' && targetReport) {
      if (targetReport.targetType === 'resource') {
        nextResources = db.resources.map((r) =>
          r.id === targetReport.targetId ? { ...r, status: 'hidden' as const } : r
        );
      } else if (targetReport.targetType === 'room') {
        nextRooms = db.rooms.filter((r) => r.id !== targetReport.targetId);
      } else if (targetReport.targetType === 'buddy') {
        nextBuddies = db.buddyPosts.filter((b) => b.id !== targetReport.targetId);
      }
    }

    const nextDb: StudyHubDatabase = {
      ...db,
      resources: nextResources,
      rooms: nextRooms,
      buddyPosts: nextBuddies,
      reports: db.reports.map((r) =>
        r.id === reportId
          ? { ...r, status: action === 'hide_target' ? 'resolved' : 'dismissed' }
          : r
      ),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }

  // --- User interactions ---
  updateUser(db: StudyHubDatabase, updatedUser: User): StudyHubDatabase {
    const nextDb = {
      ...db,
      users: db.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
    };
    this.saveDatabase(nextDb);
    return nextDb;
  }
}

export const storageService = new StorageService();
