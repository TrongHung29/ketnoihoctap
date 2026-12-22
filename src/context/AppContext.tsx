import React, { createContext, useCallback, useContext, useState } from 'react';
import { storageService } from '../services/storageService';
import {
  AppPage,
  BuddyPost,
  Comment,
  Report,
  Resource,
  StudyHubDatabase,
  StudyRoom,
  Subject,
  User,
} from '../types';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface QuickPostDefaults {
  tab?: 'room' | 'resource' | 'buddy';
  subjectId?: string;
}

interface ReportTarget {
  targetType: 'resource' | 'room' | 'buddy';
  targetId: string;
  targetTitle: string;
}

interface AppContextValue {
  db: StudyHubDatabase;
  currentUser: User | null;
  page: AppPage;
  searchQuery: string;
  toasts: ToastMessage[];
  authModalOpen: boolean;
  quickPostOpen: boolean;
  quickPostDefaults: QuickPostDefaults;
  reportTarget: ReportTarget | null;
  previewResource: Resource | null;
  externalLinkUrl: string | null;

  setSearchQuery: (q: string) => void;
  navigate: (page: AppPage) => void;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;

  openAuthModal: () => void;
  closeAuthModal: () => void;
  requireAuth: (action: () => void) => void;
  loginAsExisting: (userId: string) => void;
  loginAsNewStudent: (name: string, faculty: string, academicYear: string) => void;
  logout: () => void;

  openQuickPost: (defaults?: QuickPostDefaults) => void;
  closeQuickPost: () => void;

  openReportModal: (target: ReportTarget) => void;
  closeReportModal: () => void;

  openPreviewModal: (resource: Resource) => void;
  closePreviewModal: () => void;

  openExternalLink: (url: string) => void;
  closeExternalLink: () => void;

  toggleFollowSubject: (subjectId: string) => void;
  toggleUpvoteResource: (resourceId: string) => void;
  toggleBookmarkResource: (resourceId: string) => void;
  toggleInterestedRoom: (roomId: string) => void;

  createRoom: (room: Omit<StudyRoom, 'id' | 'createdAt' | 'authorId' | 'authorName'>) => void;
  createResource: (
    resource: Omit<
      Resource,
      'id' | 'createdAt' | 'views' | 'downloads' | 'upvotes' | 'authorId' | 'authorName'
    >
  ) => void;
  moderateResource: (resourceId: string, action: 'approve' | 'reject') => void;
  createBuddyPost: (
    post: Omit<BuddyPost, 'id' | 'createdAt' | 'status' | 'authorId' | 'authorName'>
  ) => void;
  toggleBuddyStatus: (postId: string) => void;
  addComment: (targetType: Comment['targetType'], targetId: string, content: string) => void;
  submitReport: (
    targetType: Report['targetType'],
    targetId: string,
    targetTitle: string,
    reason: Report['reason'],
    detail: string
  ) => void;
  incrementResourceDownload: (resourceId: string) => void;

  // Admin
  addSubject: (subject: Omit<Subject, 'id'>) => { ok: boolean; message?: string };
  deleteSubject: (subjectId: string) => void;
  resolveReport: (reportId: string, action: 'hide_target' | 'dismiss') => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<StudyHubDatabase>(() => storageService.getDatabase());
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    storageService.getCurrentUser(storageService.getDatabase())
  );
  const [page, setPage] = useState<AppPage>({ name: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [quickPostOpen, setQuickPostOpen] = useState(false);
  const [quickPostDefaults, setQuickPostDefaults] = useState<QuickPostDefaults>({});
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);
  const [externalLinkUrl, setExternalLinkUrl] = useState<string | null>(null);

  const showToast = useCallback(
    (text: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const navigate = useCallback((nextPage: AppPage) => {
    setPage(nextPage);
    if (nextPage.name === 'resource-detail') {
      setDb((prev) => storageService.incrementResourceView(prev, nextPage.resourceId));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingAction(null);
  }, []);

  const requireAuth = useCallback(
    (action: () => void) => {
      if (currentUser) {
        action();
      } else {
        setPendingAction(() => action);
        setAuthModalOpen(true);
      }
    },
    [currentUser]
  );

  const finishAuth = useCallback(
    (nextDb: StudyHubDatabase, user: User) => {
      setDb(nextDb);
      setCurrentUser(user);
      setAuthModalOpen(false);
      showToast(`Xin chào ${user.name}!`, 'success');
      if (pendingAction) {
        const fn = pendingAction;
        setPendingAction(null);
        setTimeout(fn, 50);
      }
    },
    [pendingAction, showToast]
  );

  const loginAsExisting = useCallback(
    (userId: string) => {
      const res = storageService.loginMockUser(db, { id: userId });
      finishAuth(res.db, res.user);
    },
    [db, finishAuth]
  );

  const loginAsNewStudent = useCallback(
    (name: string, faculty: string, academicYear: string) => {
      const res = storageService.loginMockUser(db, { name, faculty, academicYear, role: 'student' });
      finishAuth(res.db, res.user);
    },
    [db, finishAuth]
  );

  const logout = useCallback(() => {
    storageService.logout();
    setCurrentUser(null);
    showToast('Đã chuyển sang chế độ Khách (Guest Mode)', 'info');
    if (page.name === 'profile' || page.name === 'admin') {
      setPage({ name: 'home' });
    }
  }, [page.name, showToast]);

  const openQuickPost = useCallback(
    (defaults: QuickPostDefaults = {}) => {
      requireAuth(() => {
        setQuickPostDefaults(defaults);
        setQuickPostOpen(true);
      });
    },
    [requireAuth]
  );

  const closeQuickPost = useCallback(() => setQuickPostOpen(false), []);

  const openReportModal = useCallback(
    (target: ReportTarget) => {
      requireAuth(() => setReportTarget(target));
    },
    [requireAuth]
  );

  const closeReportModal = useCallback(() => setReportTarget(null), []);

  const openPreviewModal = useCallback((resource: Resource) => {
    setDb((prev) => storageService.incrementResourceView(prev, resource.id));
    setPreviewResource(resource);
  }, []);

  const closePreviewModal = useCallback(() => setPreviewResource(null), []);

  const openExternalLink = useCallback((url: string) => setExternalLinkUrl(url), []);
  const closeExternalLink = useCallback(() => setExternalLinkUrl(null), []);

  const toggleFollowSubject = useCallback(
    (subjectId: string) => {
      requireAuth(() => {
        if (!currentUser) return;
        const exists = currentUser.followedSubjectIds.includes(subjectId);
        const updatedUser: User = {
          ...currentUser,
          followedSubjectIds: exists
            ? currentUser.followedSubjectIds.filter((id) => id !== subjectId)
            : [...currentUser.followedSubjectIds, subjectId],
        };
        const nextDb = storageService.updateUser(db, updatedUser);
        setDb(nextDb);
        setCurrentUser(updatedUser);
        showToast(exists ? 'Đã bỏ theo dõi môn học' : 'Đã theo dõi môn học', 'info');
      });
    },
    [currentUser, db, requireAuth, showToast]
  );

  const toggleUpvoteResource = useCallback(
    (resourceId: string) => {
      requireAuth(() => {
        if (!currentUser) return;
        const exists = currentUser.upvotedResourceIds.includes(resourceId);
        const updatedUser: User = {
          ...currentUser,
          upvotedResourceIds: exists
            ? currentUser.upvotedResourceIds.filter((id) => id !== resourceId)
            : [...currentUser.upvotedResourceIds, resourceId],
        };
        const nextResources = db.resources.map((r) =>
          r.id === resourceId ? { ...r, upvotes: Math.max(0, r.upvotes + (exists ? -1 : 1)) } : r
        );
        const nextDb: StudyHubDatabase = {
          ...db,
          resources: nextResources,
          users: db.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
        };
        storageService.saveDatabase(nextDb);
        setDb(nextDb);
        setCurrentUser(updatedUser);
      });
    },
    [currentUser, db, requireAuth]
  );

  const toggleBookmarkResource = useCallback(
    (resourceId: string) => {
      requireAuth(() => {
        if (!currentUser) return;
        const exists = currentUser.bookmarkedResourceIds.includes(resourceId);
        const updatedUser: User = {
          ...currentUser,
          bookmarkedResourceIds: exists
            ? currentUser.bookmarkedResourceIds.filter((id) => id !== resourceId)
            : [...currentUser.bookmarkedResourceIds, resourceId],
        };
        const nextDb = storageService.updateUser(db, updatedUser);
        setDb(nextDb);
        setCurrentUser(updatedUser);
        showToast(exists ? 'Đã bỏ lưu tài liệu' : 'Đã lưu tài liệu vào mục Cá nhân', 'success');
      });
    },
    [currentUser, db, requireAuth, showToast]
  );

  const toggleInterestedRoom = useCallback(
    (roomId: string) => {
      requireAuth(() => {
        if (!currentUser) return;
        const exists = currentUser.interestedRoomIds.includes(roomId);
        const updatedUser: User = {
          ...currentUser,
          interestedRoomIds: exists
            ? currentUser.interestedRoomIds.filter((id) => id !== roomId)
            : [...currentUser.interestedRoomIds, roomId],
        };
        const nextDb = storageService.updateUser(db, updatedUser);
        setDb(nextDb);
        setCurrentUser(updatedUser);
        showToast(exists ? 'Đã bỏ quan tâm phòng học' : 'Đã thêm vào phòng học quan tâm', 'info');
      });
    },
    [currentUser, db, requireAuth, showToast]
  );

  const createRoom = useCallback(
    (room: Omit<StudyRoom, 'id' | 'createdAt' | 'authorId' | 'authorName'>) => {
      if (!currentUser) return;
      const nextDb = storageService.addRoom(db, {
        ...room,
        authorId: currentUser.id,
        authorName: currentUser.name,
      });
      setDb(nextDb);
      showToast('Đã mở phòng học thành công!', 'success');
    },
    [currentUser, db, showToast]
  );

  const createResource = useCallback(
    (
      resource: Omit<
        Resource,
        'id' | 'createdAt' | 'views' | 'downloads' | 'upvotes' | 'authorId' | 'authorName'
      >
    ) => {
      if (!currentUser) return;
      const nextDb = storageService.addResource(db, {
        ...resource,
        authorId: currentUser.id,
        authorName: currentUser.name,
      });
      setDb(nextDb);
      if (resource.status === 'pending') {
        showToast('Tài liệu đã được gửi vào hàng đợi duyệt của Admin!', 'info');
      } else {
        showToast('Đã chia sẻ tài liệu thành công!', 'success');
      }
    },
    [currentUser, db, showToast]
  );

  const moderateResource = useCallback(
    (resourceId: string, action: 'approve' | 'reject') => {
      if (currentUser?.role !== 'admin') {
        showToast('Chỉ Admin mới có quyền duyệt tài liệu.', 'error');
        return;
      }
      const nextDb = storageService.moderateResource(db, resourceId, action);
      setDb(nextDb);
      showToast(
        action === 'approve'
          ? 'Đã duyệt tài liệu và hiển thị công khai lên trang!'
          : 'Đã từ chối tài liệu.',
        action === 'approve' ? 'success' : 'info'
      );
    },
    [currentUser, db, showToast]
  );

  const createBuddyPost = useCallback(
    (post: Omit<BuddyPost, 'id' | 'createdAt' | 'status' | 'authorId' | 'authorName'>) => {
      if (!currentUser) return;
      const nextDb = storageService.addBuddyPost(db, {
        ...post,
        authorId: currentUser.id,
        authorName: currentUser.name,
      });
      setDb(nextDb);
      showToast('Đã đăng bài tìm bạn học!', 'success');
    },
    [currentUser, db, showToast]
  );

  const toggleBuddyStatus = useCallback(
    (postId: string) => {
      const nextDb = storageService.toggleBuddyStatus(db, postId);
      setDb(nextDb);
      showToast('Đã cập nhật trạng thái bài tìm bạn học', 'info');
    },
    [db, showToast]
  );

  const addComment = useCallback(
    (targetType: Comment['targetType'], targetId: string, content: string) => {
      requireAuth(() => {
        if (!currentUser || !content.trim()) return;
        const nextDb = storageService.addComment(db, {
          targetType,
          targetId,
          authorId: currentUser.id,
          authorName: currentUser.name,
          content: content.trim(),
        });
        setDb(nextDb);
        showToast('Đã gửi bình luận', 'success');
      });
    },
    [currentUser, db, requireAuth, showToast]
  );

  const submitReport = useCallback(
    (
      targetType: Report['targetType'],
      targetId: string,
      targetTitle: string,
      reason: Report['reason'],
      detail: string
    ) => {
      if (!currentUser) return;
      const nextDb = storageService.addReport(db, {
        targetType,
        targetId,
        targetTitle,
        reason,
        detail,
        reporterId: currentUser.id,
        reporterName: currentUser.name,
      });
      setDb(nextDb);
      showToast('Cảm ơn bạn đã báo cáo. Admin sẽ xem xét sớm!', 'success');
    },
    [currentUser, db, showToast]
  );

  const incrementResourceDownload = useCallback(
    (resourceId: string) => {
      const nextDb = storageService.incrementResourceDownload(db, resourceId);
      setDb(nextDb);
    },
    [db]
  );

  const addSubject = useCallback(
    (subject: Omit<Subject, 'id'>) => {
      if (currentUser?.role !== 'admin') {
        return { ok: false, message: 'Chỉ Admin mới có quyền thêm môn học.' };
      }
      const dupCode = db.subjects.some(
        (s) => s.code.toLowerCase().trim() === subject.code.toLowerCase().trim()
      );
      const dupName = db.subjects.some(
        (s) => s.name.toLowerCase().trim() === subject.name.toLowerCase().trim()
      );
      if (dupCode || dupName) {
        return { ok: false, message: 'Mã môn hoặc tên môn học đã tồn tại!' };
      }
      const nextDb = storageService.addSubject(db, subject);
      setDb(nextDb);
      showToast(`Đã thêm môn ${subject.code} - ${subject.name}`, 'success');
      return { ok: true };
    },
    [currentUser, db, showToast]
  );

  const deleteSubject = useCallback(
    (subjectId: string) => {
      if (currentUser?.role !== 'admin') return;
      const nextDb = storageService.deleteSubject(db, subjectId);
      setDb(nextDb);
      showToast('Đã xóa môn học', 'info');
    },
    [currentUser, db, showToast]
  );

  const resolveReport = useCallback(
    (reportId: string, action: 'hide_target' | 'dismiss') => {
      if (currentUser?.role !== 'admin') return;
      const nextDb = storageService.resolveReport(db, reportId, action);
      setDb(nextDb);
      showToast(
        action === 'hide_target' ? 'Đã ẩn/xóa nội dung vi phạm' : 'Đã bỏ qua báo cáo',
        'success'
      );
    },
    [currentUser, db, showToast]
  );

  const resetDemoData = useCallback(() => {
    const nextDb = storageService.resetDatabase();
    setDb(nextDb);
    if (currentUser) {
      const found = nextDb.users.find((u) => u.id === currentUser.id) ?? null;
      setCurrentUser(found);
      if (!found) storageService.logout();
    }
    showToast('Đã khôi phục dữ liệu mẫu ban đầu', 'info');
  }, [currentUser, showToast]);

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        page,
        searchQuery,
        toasts,
        authModalOpen,
        quickPostOpen,
        quickPostDefaults,
        reportTarget,
        previewResource,
        externalLinkUrl,
        setSearchQuery,
        navigate,
        showToast,
        openAuthModal,
        closeAuthModal,
        requireAuth,
        loginAsExisting,
        loginAsNewStudent,
        logout,
        openQuickPost,
        closeQuickPost,
        openReportModal,
        closeReportModal,
        openPreviewModal,
        closePreviewModal,
        openExternalLink,
        closeExternalLink,
        toggleFollowSubject,
        toggleUpvoteResource,
        toggleBookmarkResource,
        toggleInterestedRoom,
        createRoom,
        createResource,
        moderateResource,
        createBuddyPost,
        toggleBuddyStatus,
        addComment,
        submitReport,
        incrementResourceDownload,
        addSubject,
        deleteSubject,
        resolveReport,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
