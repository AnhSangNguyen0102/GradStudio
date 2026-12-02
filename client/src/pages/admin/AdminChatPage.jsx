import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import {
  AppShell,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Loading,
  StatusBadge,
} from '../../components';
import './AdminChatPage.css';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'UNANSWERED', label: 'Chưa trả lời' },
  { value: 'CONSULTING', label: 'Đang tư vấn' },
  { value: 'AGREED', label: 'Đã chốt lịch' },
  { value: 'DONE', label: 'Hoàn thành' },
];

const DEFAULT_SCHEDULE_DATE = '2026-10-24';

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';
  return `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;
}

function formatDateVi(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatDateTimeVi(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'GS';
  const clean = name.split('·')[0].trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'GS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function addMinutesToTime(hhmm, deltaMinutes) {
  if (!TIME_RE.test(hhmm || '')) return '10:00';
  const [h, m] = hhmm.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, Math.max(0, h * 60 + m + deltaMinutes));
  const nextH = String(Math.floor(total / 60)).padStart(2, '0');
  const nextM = String(total % 60).padStart(2, '0');
  return `${nextH}:${nextM}`;
}

function renderStatusIcon(theme) {
  if (theme === 'success') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M3.5 8.5L6.5 11.5L12.5 4.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (theme === 'danger') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.75" />
        <path d="M8 4.5V8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="8" cy="11.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 4.5V8L10.5 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function getProposalStatusMeta(status) {
  if (status === 'ACCEPTED') {
    return { label: 'Khách đã đồng ý', theme: 'success' };
  }
  if (status === 'DECLINED') {
    return { label: 'Khách đã từ chối', theme: 'danger' };
  }
  return { label: 'Đang chờ khách xác nhận', theme: 'warning' };
}

function buildDraftFromConversation(conv, packagesList, staffList, roomsList) {
  if (!conv) {
    return {
      packageId: packagesList[0]?.id || '',
      shootType: '',
      extraIds: [],
      date: DEFAULT_SCHEDULE_DATE,
      segments: [],
      note: '',
    };
  }

  if (conv.latestProposal) {
    const p = conv.latestProposal;
    return {
      packageId: p.packageId || packagesList[0]?.id || '',
      shootType: p.shootType || conv.shootType || '',
      extraIds: Array.isArray(p.extraIds) ? [...p.extraIds] : [],
      date: p.date || conv.preferredDate || DEFAULT_SCHEDULE_DATE,
      segments: Array.isArray(p.segments)
        ? p.segments.map((seg) => ({
            type: seg.type || 'SHOOT',
            startTime: seg.startTime || '14:00',
            endTime: seg.endTime || '16:00',
            staffId: seg.staffId || '',
            roomId: seg.type === 'SHOOT' ? seg.roomId || '' : '',
          }))
        : [],
      note: p.note || '',
    };
  }

  const matchedPkg =
    packagesList.find((pkg) => pkg.serviceId === conv.serviceId) || packagesList[0] || null;
  const durationMinutes = matchedPkg?.durationMinutes || 120;
  const startTime = TIME_RE.test(conv.preferredTime || '') ? conv.preferredTime : '09:00';
  const makeupStaff = staffList.find((s) => s.specialty === 'MAKEUP') || staffList[0] || null;
  const photoStaff =
    staffList.find((s) => s.specialty === 'PHOTOGRAPHER') || staffList[1] || staffList[0] || null;
  const defaultRoom = roomsList[0] || null;
  const hasMakeupExtra =
    Array.isArray(conv.extraIds) && conv.extraIds.some((id) => id.toLowerCase().includes('makeup'));

  const segments = [];
  if (hasMakeupExtra) {
    const makeupEnd = addMinutesToTime(startTime, 60);
    const shootEnd = addMinutesToTime(makeupEnd, durationMinutes);
    segments.push({
      type: 'MAKEUP',
      startTime,
      endTime: makeupEnd,
      staffId: makeupStaff?.id || '',
      roomId: '',
    });
    segments.push({
      type: 'SHOOT',
      startTime: makeupEnd,
      endTime: shootEnd,
      staffId: photoStaff?.id || '',
      roomId: defaultRoom?.id || '',
    });
  } else {
    segments.push({
      type: 'SHOOT',
      startTime,
      endTime: addMinutesToTime(startTime, durationMinutes),
      staffId: photoStaff?.id || '',
      roomId: defaultRoom?.id || '',
    });
  }

  return {
    packageId: matchedPkg?.id || '',
    shootType: conv.shootType || '',
    extraIds: Array.isArray(conv.extraIds) ? [...conv.extraIds] : [],
    date: DATE_RE.test(conv.preferredDate || '') ? conv.preferredDate : DEFAULT_SCHEDULE_DATE,
    segments,
    note: '',
  };
}

function normalizeSegmentsPayload(segments) {
  return segments.map((seg) => ({
    type: seg.type,
    startTime: seg.startTime,
    endTime: seg.endTime,
    staffId: seg.staffId,
    roomId: seg.type === 'SHOOT' ? seg.roomId || null : null,
  }));
}

function validateScheduleSegments(segments) {
  if (!Array.isArray(segments) || segments.length < 1 || segments.length > 5) {
    return 'Cần từ 1 đến 5 khung thời gian hợp lệ';
  }
  for (const seg of segments) {
    if (!['MAKEUP', 'SHOOT'].includes(seg.type)) {
      return 'Loại khung giờ phải là Trang điểm hoặc Chụp ảnh';
    }
    if (!TIME_RE.test(seg.startTime || '') || !TIME_RE.test(seg.endTime || '')) {
      return 'Giờ bắt đầu và kết thúc phải theo định dạng HH:MM';
    }
    if (seg.endTime <= seg.startTime) {
      return 'Giờ kết thúc phải sau giờ bắt đầu';
    }
    if (!seg.staffId) {
      return 'Vui lòng chọn nhân sự phụ trách cho mọi khung giờ';
    }
    if (seg.type === 'SHOOT' && !seg.roomId) {
      return 'Khung chụp ảnh cần chọn phòng chụp';
    }
  }
  return '';
}

function getValidStatusFilter(raw) {
  return STATUS_FILTERS.some((f) => f.value === raw) ? raw : 'ALL';
}

/**
 * Isolated reply composer so typing does not re-render the full admin workspace.
 */
function AdminReplyComposer({ conversationId, onReplySuccess }) {
  const [content, setContent] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!conversationId || sending) return;

    const trimmed = content.trim();
    if (trimmed.length < 1) {
      setFieldError('Nội dung tin nhắn không được để trống');
      setSubmitError('');
      return;
    }
    if (trimmed.length > 1000) {
      setFieldError('Nội dung tin nhắn tối đa 1000 ký tự');
      setSubmitError('');
      return;
    }

    setSending(true);
    setFieldError('');
    setSubmitError('');

    try {
      const data = await api.post(`/conversations/${encodeURIComponent(conversationId)}/messages`, {
        content: trimmed,
      });
      setContent('');
      onReplySuccess(conversationId, data?.message || null, data?.conversationStatus || null);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields?.content) {
          setFieldError(err.fields.content);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể gửi tin nhắn. Vui lòng thử lại.');
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="admin-composer">
      {submitError ? (
        <div className="admin-banner admin-banner--danger" role="alert">
          <span className="admin-banner__icon">{renderStatusIcon('danger')}</span>
          <p>{submitError}</p>
        </div>
      ) : null}

      <div className={`admin-field ${fieldError ? 'admin-field--error' : ''}`}>
        <label htmlFor="admin-reply-input" className="field__label">
          Trả lời khách hàng
        </label>
        <textarea
          id="admin-reply-input"
          rows={3}
          maxLength={1000}
          className="field__input admin-textarea"
          placeholder="Nhập phản hồi tư vấn cho khách hàng…"
          value={content}
          disabled={sending}
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? 'admin-reply-input-error' : 'admin-reply-input-hint'}
          onChange={(e) => {
            setContent(e.target.value);
            if (fieldError) setFieldError('');
          }}
        />
        {fieldError ? (
          <div id="admin-reply-input-error" className="field__error" role="alert">
            {renderStatusIcon('danger')}
            <span>{fieldError}</span>
          </div>
        ) : (
          <div id="admin-reply-input-hint" className="field__hint">
            {content.length}/1000 ký tự · Trả lời hội thoại Chưa trả lời sẽ tự chuyển sang Đang tư
            vấn.
          </div>
        )}
      </div>

      <div className="admin-actions-row">
        <Button type="submit" variant="primary" disabled={sending}>
          {sending ? 'Đang gửi trả lời…' : 'Gửi trả lời'}
        </Button>
      </div>
    </form>
  );
}

/**
 * G4 + G5 + G6 Admin conversation list, daily resource schedule, clash check,
 * schedule proposals, and booking creation page.
 */
export function AdminChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialQuery] = useState(() => ({
    status: getValidStatusFilter(searchParams.get('status') || 'ALL'),
    conversationId: searchParams.get('conversationId') || '',
  }));

  const selectedIdRef = useRef(initialQuery.conversationId);
  const packagesRef = useRef([]);
  const scheduleRef = useRef(null);

  // G4 Conversations list & filter state
  const [statusFilter, setStatusFilter] = useState(initialQuery.status);
  const [conversations, setConversations] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');

  // Selected conversation detail state
  const [selectedId, setSelectedId] = useState(initialQuery.conversationId);
  const [activeConversation, setActiveConversation] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Catalog state (GET /api/packages, GET /api/extras)
  const [packages, setPackages] = useState([]);
  const [extras, setExtras] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  // G5 Daily schedule state (GET /api/schedule?date=...)
  const [scheduleDate, setScheduleDate] = useState(DEFAULT_SCHEDULE_DATE);
  const [scheduleData, setScheduleData] = useState(null);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState('');

  // G5 Clash check + Proposal form state
  const [propPackageId, setPropPackageId] = useState('');
  const [propShootType, setPropShootType] = useState('');
  const [propExtraIds, setPropExtraIds] = useState([]);
  const [propDate, setPropDate] = useState(DEFAULT_SCHEDULE_DATE);
  const [propSegments, setPropSegments] = useState([]);
  const [propNote, setPropNote] = useState('');
  const [propFieldErrors, setPropFieldErrors] = useState({});
  const [propSubmitError, setPropSubmitError] = useState('');
  const [propSuccessNotice, setPropSuccessNotice] = useState('');
  const [checkingClash, setCheckingClash] = useState(false);
  const [clashResult, setClashResult] = useState(null);
  const [clashError, setClashError] = useState('');
  const [sendingProposal, setSendingProposal] = useState(false);

  // G6 Create booking state
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingFieldErrors, setBookingFieldErrors] = useState({});
  const [bookingSubmitError, setBookingSubmitError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);
  const [creatingBooking, setCreatingBooking] = useState(false);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    packagesRef.current = packages;
  }, [packages]);

  useEffect(() => {
    scheduleRef.current = scheduleData;
  }, [scheduleData]);

  const syncUrlParams = useCallback(
    (nextStatus, nextConvId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextStatus && nextStatus !== 'ALL') {
            next.set('status', nextStatus);
          } else {
            next.delete('status');
          }
          if (nextConvId) {
            next.set('conversationId', nextConvId);
          } else {
            next.delete('conversationId');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const hydrateDraft = useCallback((conv, pkgList, schedObj) => {
    const staffList = Array.isArray(schedObj?.staff) ? schedObj.staff : [];
    const roomsList = Array.isArray(schedObj?.rooms) ? schedObj.rooms : [];
    const draft = buildDraftFromConversation(conv, pkgList, staffList, roomsList);
    setPropPackageId(draft.packageId);
    setPropShootType(draft.shootType);
    setPropExtraIds(draft.extraIds);
    setPropDate(draft.date);
    setPropSegments(draft.segments);
    setPropNote(draft.note);
    setPropFieldErrors({});
    setPropSubmitError('');
    setPropSuccessNotice('');
    setClashResult(null);
    setClashError('');
    setBookingNotes('');
    setBookingFieldErrors({});
    setBookingSubmitError('');
    setCreatedBooking(null);
  }, []);

  const fetchSchedule = useCallback(async (dateStr) => {
    const targetDate = DATE_RE.test(dateStr || '') ? dateStr : DEFAULT_SCHEDULE_DATE;
    setScheduleDate(targetDate);
    setScheduleLoading(true);
    setScheduleError('');

    try {
      const data = await api.get(`/schedule?date=${encodeURIComponent(targetDate)}`);
      setScheduleData(data || null);
      scheduleRef.current = data || null;
      return data || null;
    } catch (err) {
      setScheduleData(null);
      if (err instanceof ApiError) {
        setScheduleError(err.message);
      } else {
        setScheduleError('Không thể tải lịch tài nguyên studio. Vui lòng thử lại.');
      }
      return null;
    } finally {
      setScheduleLoading(false);
    }
  }, []);

  const fetchConversationDetail = useCallback(
    async (conversationId, { syncSchedule = true, dateHint = '' } = {}) => {
      if (!conversationId) {
        setActiveConversation(null);
        setDetailLoading(false);
        setDetailError('');
        return;
      }

      setDetailLoading(true);
      setDetailError('');

      try {
        const hintValid = syncSchedule && DATE_RE.test(dateHint);
        const alreadyLoadedHint = hintValid && scheduleRef.current?.date === dateHint;
        const detailPromise = api.get(`/conversations/${encodeURIComponent(conversationId)}`);
        const schedPromise =
          hintValid && !alreadyLoadedHint ? fetchSchedule(dateHint) : Promise.resolve(null);

        const [data, prefetchedSched] = await Promise.all([detailPromise, schedPromise]);
        const conv = data?.conversation || null;
        setActiveConversation(conv);

        const targetDate =
          conv?.latestProposal?.date || conv?.preferredDate || DEFAULT_SCHEDULE_DATE;
        let latestSched = prefetchedSched || scheduleRef.current;
        if (syncSchedule && DATE_RE.test(targetDate) && latestSched?.date !== targetDate) {
          latestSched = await fetchSchedule(targetDate);
        }
        hydrateDraft(conv, packagesRef.current, latestSched || scheduleRef.current);
      } catch (err) {
        setActiveConversation(null);
        if (err instanceof ApiError) {
          setDetailError(err.message);
        } else {
          setDetailError('Không thể tải chi tiết hội thoại. Vui lòng thử lại.');
        }
      } finally {
        setDetailLoading(false);
      }
    },
    [fetchSchedule, hydrateDraft],
  );

  const fetchConversationsList = useCallback(
    async (filterValue, { preferredId = '' } = {}) => {
      setListLoading(true);
      setListError('');
      const path =
        filterValue && filterValue !== 'ALL'
          ? `/conversations?status=${encodeURIComponent(filterValue)}`
          : '/conversations';

      try {
        const data = await api.get(path);
        const list = Array.isArray(data?.conversations) ? data.conversations : [];
        setConversations(list);

        const targetId =
          preferredId && list.some((c) => c.id === preferredId)
            ? preferredId
            : selectedIdRef.current && list.some((c) => c.id === selectedIdRef.current)
              ? selectedIdRef.current
              : list[0]?.id || '';

        setSelectedId(targetId);
        syncUrlParams(filterValue, targetId);

        if (targetId) {
          const summary = list.find((c) => c.id === targetId);
          await fetchConversationDetail(targetId, {
            dateHint: summary?.preferredDate || '',
          });
        } else {
          setActiveConversation(null);
          setDetailLoading(false);
          setDetailError('');
        }
      } catch (err) {
        setConversations([]);
        setActiveConversation(null);
        if (err instanceof ApiError) {
          setListError(err.message);
        } else {
          setListError('Không thể tải danh sách hội thoại. Vui lòng thử lại.');
        }
      } finally {
        setListLoading(false);
      }
    },
    [fetchConversationDetail, syncUrlParams],
  );

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const [pkgsData, extrasData] = await Promise.all([api.get('/packages'), api.get('/extras')]);
      const nextPkgs = Array.isArray(pkgsData?.packages) ? pkgsData.packages : [];
      const nextExtras = Array.isArray(extrasData?.extras) ? extrasData.extras : [];
      setPackages(nextPkgs);
      packagesRef.current = nextPkgs;
      setExtras(nextExtras);
      return nextPkgs;
    } catch (err) {
      setPackages([]);
      setExtras([]);
      if (err instanceof ApiError) {
        setCatalogError(err.message);
      } else {
        setCatalogError('Không thể tải danh mục gói chụp. Vui lòng thử lại.');
      }
      return [];
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  // Initial load on mount
  useEffect(() => {
    let active = true;

    async function loadOnMount() {
      const convPath =
        initialQuery.status !== 'ALL'
          ? `/conversations?status=${encodeURIComponent(initialQuery.status)}`
          : '/conversations';

      const [convRes, pkgsRes, extrasRes] = await Promise.allSettled([
        api.get(convPath),
        api.get('/packages'),
        api.get('/extras'),
      ]);

      if (!active) return;

      let loadedPkgs = [];
      if (pkgsRes.status === 'fulfilled' && extrasRes.status === 'fulfilled') {
        loadedPkgs = Array.isArray(pkgsRes.value?.packages) ? pkgsRes.value.packages : [];
        const loadedExtras = Array.isArray(extrasRes.value?.extras) ? extrasRes.value.extras : [];
        setPackages(loadedPkgs);
        packagesRef.current = loadedPkgs;
        setExtras(loadedExtras);
        setCatalogError('');
      } else {
        const err = pkgsRes.status === 'rejected' ? pkgsRes.reason : extrasRes.reason;
        setPackages([]);
        setExtras([]);
        setCatalogError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh mục gói chụp. Vui lòng thử lại.',
        );
      }
      setCatalogLoading(false);

      let targetDate = DEFAULT_SCHEDULE_DATE;
      let loadedConv = null;

      if (convRes.status === 'fulfilled') {
        const list = Array.isArray(convRes.value?.conversations) ? convRes.value.conversations : [];
        setConversations(list);
        setListError('');
        setListLoading(false);

        const targetId =
          initialQuery.conversationId && list.some((c) => c.id === initialQuery.conversationId)
            ? initialQuery.conversationId
            : list[0]?.id || '';

        setSelectedId(targetId);

        const selectedSummary = list.find((c) => c.id === targetId);
        if (DATE_RE.test(selectedSummary?.preferredDate || '')) {
          targetDate = selectedSummary.preferredDate;
        }
        setScheduleDate(targetDate);

        if (targetId) {
          setDetailLoading(true);
          const [detailRes, schedRes] = await Promise.allSettled([
            api.get(`/conversations/${encodeURIComponent(targetId)}`),
            api.get(`/schedule?date=${encodeURIComponent(targetDate)}`),
          ]);
          if (!active) return;

          if (detailRes.status === 'fulfilled') {
            loadedConv = detailRes.value?.conversation || null;
            setActiveConversation(loadedConv);
            setDetailError('');
          } else {
            const detailErr = detailRes.reason;
            setActiveConversation(null);
            setDetailError(
              detailErr instanceof ApiError
                ? detailErr.message
                : 'Không thể tải chi tiết hội thoại. Vui lòng thử lại.',
            );
          }
          setDetailLoading(false);

          let finalSched = null;
          if (schedRes.status === 'fulfilled') {
            finalSched = schedRes.value || null;
            setScheduleData(finalSched);
            scheduleRef.current = finalSched;
            setScheduleError('');
          } else {
            const schedErr = schedRes.reason;
            setScheduleData(null);
            setScheduleError(
              schedErr instanceof ApiError
                ? schedErr.message
                : 'Không thể tải lịch tài nguyên studio. Vui lòng thử lại.',
            );
          }
          setScheduleLoading(false);

          const finalDate =
            loadedConv?.latestProposal?.date || loadedConv?.preferredDate || targetDate;
          if (DATE_RE.test(finalDate) && finalDate !== targetDate) {
            setScheduleDate(finalDate);
            setScheduleLoading(true);
            try {
              const adjusted = await api.get(`/schedule?date=${encodeURIComponent(finalDate)}`);
              if (!active) return;
              finalSched = adjusted || null;
              setScheduleData(finalSched);
              scheduleRef.current = finalSched;
              setScheduleError('');
            } catch (schedErr) {
              if (!active) return;
              setScheduleData(null);
              setScheduleError(
                schedErr instanceof ApiError
                  ? schedErr.message
                  : 'Không thể tải lịch tài nguyên studio. Vui lòng thử lại.',
              );
            } finally {
              if (active) setScheduleLoading(false);
            }
          }

          if (loadedConv) {
            hydrateDraft(loadedConv, loadedPkgs, finalSched);
          }
          return;
        }
      } else {
        const err = convRes.reason;
        setConversations([]);
        setActiveConversation(null);
        setListError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh sách hội thoại. Vui lòng thử lại.',
        );
        setListLoading(false);
      }

      // Load daily resource schedule
      setScheduleDate(targetDate);
      try {
        const schedData = await api.get(`/schedule?date=${encodeURIComponent(targetDate)}`);
        if (!active) return;
        setScheduleData(schedData || null);
        scheduleRef.current = schedData || null;
        setScheduleError('');
        if (loadedConv) {
          hydrateDraft(loadedConv, loadedPkgs, schedData || null);
        }
      } catch (schedErr) {
        if (!active) return;
        setScheduleData(null);
        setScheduleError(
          schedErr instanceof ApiError
            ? schedErr.message
            : 'Không thể tải lịch tài nguyên studio. Vui lòng thử lại.',
        );
        if (loadedConv) {
          hydrateDraft(loadedConv, loadedPkgs, null);
        }
      } finally {
        if (active) setScheduleLoading(false);
      }
    }

    loadOnMount();

    return () => {
      active = false;
    };
  }, [hydrateDraft, initialQuery]);

  function handleRetryAll() {
    fetchCatalog().then(() => {
      fetchConversationsList(statusFilter, { preferredId: selectedId });
    });
    fetchSchedule(scheduleDate);
  }

  function handleFilterChange(nextFilter) {
    if (nextFilter === statusFilter && !listError) return;
    setStatusFilter(nextFilter);
    fetchConversationsList(nextFilter);
  }

  function handleSelectConversation(conversationId) {
    if (conversationId === selectedId && activeConversation) return;
    const summary = conversations.find((c) => c.id === conversationId);
    setSelectedId(conversationId);
    syncUrlParams(statusFilter, conversationId);
    fetchConversationDetail(conversationId, { dateHint: summary?.preferredDate || '' });
  }

  function handleScheduleDateChange(event) {
    const nextDate = event.target.value;
    setScheduleDate(nextDate);
    if (DATE_RE.test(nextDate)) {
      fetchSchedule(nextDate);
    }
  }

  function handlePropDateChange(event) {
    const nextDate = event.target.value;
    setPropDate(nextDate);
    setClashResult(null);
    setClashError('');
    if (propFieldErrors.date) {
      setPropFieldErrors((prev) => ({ ...prev, date: '' }));
    }
    if (DATE_RE.test(nextDate)) {
      fetchSchedule(nextDate);
    }
  }

  function handleTogglePropExtra(extraId) {
    setPropExtraIds((prev) =>
      prev.includes(extraId) ? prev.filter((id) => id !== extraId) : [...prev, extraId],
    );
  }

  function handleSegmentChange(index, field, value) {
    setClashResult(null);
    setClashError('');
    if (propFieldErrors.segments) {
      setPropFieldErrors((prev) => ({ ...prev, segments: '' }));
    }
    setPropSegments((prev) =>
      prev.map((seg, i) => {
        if (i !== index) return seg;
        if (field === 'type') {
          const roomsList = Array.isArray(scheduleData?.rooms) ? scheduleData.rooms : [];
          return {
            ...seg,
            type: value,
            roomId: value === 'SHOOT' ? seg.roomId || roomsList[0]?.id || '' : '',
          };
        }
        return { ...seg, [field]: value };
      }),
    );
  }

  function handleAddSegment() {
    if (propSegments.length >= 5) return;
    const staffList = Array.isArray(scheduleData?.staff) ? scheduleData.staff : [];
    const roomsList = Array.isArray(scheduleData?.rooms) ? scheduleData.rooms : [];
    const lastSeg = propSegments[propSegments.length - 1];
    const nextStart = lastSeg?.endTime || '14:00';
    const nextEnd = addMinutesToTime(nextStart, 60);
    setClashResult(null);
    setPropSegments((prev) => [
      ...prev,
      {
        type: 'SHOOT',
        startTime: nextStart,
        endTime: nextEnd,
        staffId: staffList[0]?.id || '',
        roomId: roomsList[0]?.id || '',
      },
    ]);
  }

  function handleRemoveSegment(index) {
    if (propSegments.length <= 1) return;
    setClashResult(null);
    setPropSegments((prev) => prev.filter((_, i) => i !== index));
  }

  const handleReplySuccess = useCallback((conversationId, newMessage, conversationStatus) => {
    setActiveConversation((prev) => {
      if (!prev || prev.id !== conversationId) return prev;
      return {
        ...prev,
        status: conversationStatus || prev.status,
        messages: newMessage ? [...(prev.messages || []), newMessage] : prev.messages,
        updatedAt: newMessage?.createdAt || prev.updatedAt,
      };
    });

    setConversations((prev) =>
      prev.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              status: conversationStatus || item.status,
              lastMessagePreview: newMessage?.content || item.lastMessagePreview,
              updatedAt: newMessage?.createdAt || item.updatedAt,
            }
          : item,
      ),
    );
  }, []);

  async function runClashCheck(dateValue, segmentsValue) {
    const errors = {};
    if (!DATE_RE.test(dateValue || '')) {
      errors.date = 'Ngày phải theo định dạng YYYY-MM-DD';
    }
    const segErr = validateScheduleSegments(segmentsValue);
    if (segErr) {
      errors.segments = segErr;
    }
    if (Object.keys(errors).length > 0) {
      setPropFieldErrors((prev) => ({ ...prev, ...errors }));
      setClashResult(null);
      setClashError('');
      return;
    }

    setCheckingClash(true);
    setClashError('');
    setPropFieldErrors((prev) => ({ ...prev, date: '', segments: '' }));

    try {
      const data = await api.post('/schedule/check', {
        date: dateValue,
        segments: normalizeSegmentsPayload(segmentsValue),
        excludeBookingId: null,
      });
      setClashResult(data || null);
    } catch (err) {
      setClashResult(null);
      if (err instanceof ApiError) {
        if (err.fields) {
          setPropFieldErrors((prev) => ({ ...prev, ...err.fields }));
        }
        setClashError(err.message);
      } else {
        setClashError('Không thể kiểm tra trùng lịch. Vui lòng thử lại.');
      }
    } finally {
      setCheckingClash(false);
    }
  }

  function handleCheckClashClick() {
    if (checkingClash) return;
    runClashCheck(propDate, propSegments);
  }

  function handleApplySuggestion(suggestion) {
    if (!suggestion) return;
    const nextDate = suggestion.date || propDate;
    const nextSegments = Array.isArray(suggestion.segments)
      ? suggestion.segments.map((seg) => ({
          type: seg.type,
          startTime: seg.startTime,
          endTime: seg.endTime,
          staffId: seg.staffId,
          roomId: seg.type === 'SHOOT' ? seg.roomId || '' : '',
        }))
      : propSegments;

    setPropDate(nextDate);
    setPropSegments(nextSegments);
    setPropFieldErrors({});
    setPropSuccessNotice('');
    if (!propNote.trim() && clashResult?.summary) {
      setPropNote(`${clashResult.summary} Studio đề xuất: ${suggestion.label}.`);
    }
    if (DATE_RE.test(nextDate) && nextDate !== scheduleDate) {
      fetchSchedule(nextDate);
    }
    runClashCheck(nextDate, nextSegments);
  }

  async function handleSendProposal(event) {
    event.preventDefault();
    if (!activeConversation || sendingProposal || activeConversation.bookingId) return;

    const errors = {};
    if (!propPackageId || !packages.some((p) => p.id === propPackageId)) {
      errors.packageId = 'Vui lòng chọn gói chụp hợp lệ';
    }
    const trimmedShootType = propShootType.trim();
    if (trimmedShootType.length < 2 || trimmedShootType.length > 100) {
      errors.shootType = 'Loại chụp phải từ 2 đến 100 ký tự';
    }
    if (!DATE_RE.test(propDate || '')) {
      errors.date = 'Ngày phải theo định dạng YYYY-MM-DD';
    }
    const segErr = validateScheduleSegments(propSegments);
    if (segErr) {
      errors.segments = segErr;
    }
    const trimmedNote = propNote.trim();
    if (trimmedNote.length > 500) {
      errors.note = 'Ghi chú tối đa 500 ký tự';
    }

    if (Object.keys(errors).length > 0) {
      setPropFieldErrors(errors);
      setPropSubmitError('');
      setPropSuccessNotice('');
      return;
    }

    setSendingProposal(true);
    setPropFieldErrors({});
    setPropSubmitError('');
    setPropSuccessNotice('');

    try {
      const data = await api.post(
        `/conversations/${encodeURIComponent(activeConversation.id)}/proposals`,
        {
          packageId: propPackageId,
          shootType: trimmedShootType,
          extraIds: propExtraIds,
          date: propDate,
          segments: normalizeSegmentsPayload(propSegments),
          note: trimmedNote,
        },
      );

      const newProposal = data?.proposal;
      const newMessage = data?.message;
      const nextStatus = data?.conversationStatus || 'CONSULTING';

      setActiveConversation((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: nextStatus,
          canCreateBooking: false,
          createBookingBlockedReason: 'Khách hàng chưa đồng ý khung giờ đề xuất',
          latestProposal: newProposal || prev.latestProposal,
          messages: newMessage ? [...(prev.messages || []), newMessage] : prev.messages,
          updatedAt: newMessage?.createdAt || prev.updatedAt,
        };
      });

      setConversations((prev) =>
        prev.map((item) =>
          item.id === activeConversation.id
            ? {
                ...item,
                status: nextStatus,
                lastMessagePreview: newMessage?.content || item.lastMessagePreview,
                updatedAt: newMessage?.createdAt || item.updatedAt,
              }
            : item,
        ),
      );

      setPropSuccessNotice(
        'Đã gửi đề xuất khung giờ vào khung chat. Nút Tạo booking sẽ tự mở khóa sau khi khách bấm Đồng ý.',
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setPropFieldErrors(err.fields);
        }
        setPropSubmitError(err.message);
      } else {
        setPropSubmitError('Không thể gửi đề xuất lịch. Vui lòng thử lại.');
      }
    } finally {
      setSendingProposal(false);
    }
  }

  async function handleCreateBooking(event) {
    event.preventDefault();
    if (!activeConversation || !activeConversation.canCreateBooking || creatingBooking) return;

    const sourceProposal = activeConversation.latestProposal;
    const pkgId = sourceProposal?.packageId || propPackageId;
    const shootType = (sourceProposal?.shootType || propShootType || '').trim();
    const extraIds = Array.isArray(sourceProposal?.extraIds)
      ? sourceProposal.extraIds
      : propExtraIds;
    const dateVal = sourceProposal?.date || propDate;
    const segmentsVal =
      Array.isArray(sourceProposal?.segments) && sourceProposal.segments.length > 0
        ? sourceProposal.segments
        : propSegments;

    const trimmedNotes = bookingNotes.trim();
    const errors = {};
    if (trimmedNotes.length > 500) {
      errors.notes = 'Ghi chú booking tối đa 500 ký tự';
    }
    if (Object.keys(errors).length > 0) {
      setBookingFieldErrors(errors);
      setBookingSubmitError('');
      return;
    }

    setCreatingBooking(true);
    setBookingFieldErrors({});
    setBookingSubmitError('');

    try {
      const data = await api.post('/bookings', {
        conversationId: activeConversation.id,
        packageId: pkgId,
        shootType,
        extraIds,
        date: dateVal,
        segments: normalizeSegmentsPayload(segmentsVal),
        notes: trimmedNotes,
      });

      const booking = data?.booking || null;
      setCreatedBooking(booking);

      if (booking) {
        setActiveConversation((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            bookingId: booking.id,
            canCreateBooking: false,
            createBookingBlockedReason: `Hội thoại này đã có lịch chụp ${booking.id}`,
            updatedAt: booking.updatedAt || prev.updatedAt,
          };
        });

        setConversations((prev) =>
          prev.map((item) =>
            item.id === activeConversation.id
              ? { ...item, bookingId: booking.id, updatedAt: booking.updatedAt || item.updatedAt }
              : item,
          ),
        );
      }

      setBookingNotes('');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setBookingFieldErrors(err.fields);
        }
        setBookingSubmitError(err.message);
      } else {
        setBookingSubmitError('Không thể tạo booking. Vui lòng thử lại.');
      }
    } finally {
      setCreatingBooking(false);
    }
  }

  const staffList = Array.isArray(scheduleData?.staff) ? scheduleData.staff : [];
  const roomsList = Array.isArray(scheduleData?.rooms) ? scheduleData.rooms : [];
  const blocksList = Array.isArray(scheduleData?.blocks) ? scheduleData.blocks : [];

  const latestProposal = activeConversation?.latestProposal || null;
  const proposalStatusMeta = latestProposal ? getProposalStatusMeta(latestProposal.status) : null;
  const canCreateBooking = Boolean(activeConversation?.canCreateBooking);
  const createBookingBlockedReason =
    activeConversation?.createBookingBlockedReason ||
    'Khách hàng chưa đồng ý khung giờ đề xuất trong hội thoại';

  return (
    <AppShell>
      <div className="admin-chat-page">
        <div className="admin-chat-page__header">
          <div className="admin-chat-page__intro">
            <span className="admin-chat-page__kicker" aria-hidden="true">
              Bàn điều phối · Quản lý studio
            </span>
            <h1>Tư vấn &amp; xếp lịch studio</h1>
            <p className="admin-chat-page__subtitle">
              Theo dõi hội thoại theo trạng thái, kiểm tra trùng lịch nhân sự &amp; phòng chụp, đề
              xuất khung giờ vào chat và tạo booking sau khi khách đồng ý.
            </p>
          </div>
          <div className="admin-chat-page__header-actions">
            <Link to="/admin/bookings" className="admin-nav-cta">
              Mở danh sách booking (G10)
            </Link>
          </div>
        </div>

        {/* G4 Status filter bar */}
        <section aria-labelledby="admin-filter-heading" className="admin-filter-section">
          <div className="admin-filter-head">
            <h2 id="admin-filter-heading">Bộ lọc hội thoại</h2>
            {!listLoading && !listError ? <Badge>{conversations.length} hội thoại</Badge> : null}
          </div>
          <div className="admin-filter-bar" role="group" aria-label="Lọc hội thoại theo trạng thái">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  className={`admin-filter-btn ${active ? 'admin-filter-btn--active' : ''}`}
                  aria-pressed={active}
                  onClick={() => handleFilterChange(f.value)}
                >
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="admin-chat-workspace">
          {/* Left column: G4 Conversation list */}
          <section aria-labelledby="admin-conv-list-heading" className="admin-sidebar">
            <h2 id="admin-conv-list-heading">Danh sách hội thoại</h2>

            {listLoading ? <Loading label="Đang tải danh sách hội thoại…" /> : null}

            {!listLoading && listError ? (
              <ErrorState
                title="Không thể tải danh sách hội thoại"
                message={listError}
                onRetry={handleRetryAll}
              />
            ) : null}

            {!listLoading && !listError && conversations.length === 0 ? (
              <EmptyState
                title="Không có hội thoại nào"
                message={
                  statusFilter === 'ALL'
                    ? 'Hiện chưa có cuộc tư vấn nào từ khách hàng.'
                    : 'Chưa có hội thoại nào thuộc trạng thái bạn đang chọn.'
                }
                action={
                  statusFilter !== 'ALL' ? (
                    <Button variant="secondary" onClick={() => handleFilterChange('ALL')}>
                      Xem tất cả hội thoại
                    </Button>
                  ) : null
                }
              />
            ) : null}

            {!listLoading && !listError && conversations.length > 0 ? (
              <ul className="admin-conv-list">
                {conversations.map((conv) => {
                  const isSelected = conv.id === selectedId;
                  return (
                    <li key={conv.id} className="admin-conv-list__item">
                      <button
                        type="button"
                        className={`admin-conv-btn ${isSelected ? 'admin-conv-btn--active' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectConversation(conv.id)}
                      >
                        <span className="admin-conv-btn__top">
                          <span className="admin-conv-btn__name">{conv.customerName}</span>
                          <StatusBadge status={conv.status} />
                        </span>
                        <span className="admin-conv-btn__meta">
                          {conv.shootType} · Mong muốn: {formatDateVi(conv.preferredDate)}{' '}
                          {conv.preferredTime}
                        </span>
                        {conv.lastMessagePreview ? (
                          <span className="admin-conv-btn__preview">{conv.lastMessagePreview}</span>
                        ) : null}
                        {conv.bookingId ? (
                          <span className="admin-conv-btn__booking">Booking: {conv.bookingId}</span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>

          {/* Right column: G4 Thread + G5 Schedule & Clash Check + G6 Create Booking */}
          <div className="admin-main-col">
            {/* G4 Conversation detail & reply */}
            <section aria-labelledby="admin-active-conv-heading" className="admin-section-stack">
              {listLoading ? (
                <Card variant="paper" className="admin-card">
                  <h2 id="admin-active-conv-heading">Chi tiết hội thoại</h2>
                  <Loading label="Đang mở hội thoại…" />
                </Card>
              ) : null}

              {!listLoading && listError ? (
                <Card variant="paper" className="admin-card">
                  <h2 id="admin-active-conv-heading">Chi tiết hội thoại</h2>
                  <ErrorState
                    title="Chưa thể mở hội thoại"
                    message="Danh sách hội thoại chưa tải được. Vui lòng bấm Thử lại."
                    onRetry={handleRetryAll}
                  />
                </Card>
              ) : null}

              {!listLoading && !listError && conversations.length === 0 ? (
                <Card variant="paper" className="admin-card">
                  <h2 id="admin-active-conv-heading">Chi tiết hội thoại</h2>
                  <EmptyState
                    title="Chưa chọn hội thoại"
                    message="Chọn một hội thoại bên danh sách hoặc đổi bộ lọc trạng thái để bắt đầu tư vấn."
                  />
                </Card>
              ) : null}

              {!listLoading && !listError && conversations.length > 0 && detailLoading ? (
                <Card variant="paper" className="admin-card">
                  <h2 id="admin-active-conv-heading">Chi tiết hội thoại</h2>
                  <Loading label="Đang tải nội dung hội thoại…" />
                </Card>
              ) : null}

              {!listLoading &&
              !listError &&
              conversations.length > 0 &&
              !detailLoading &&
              detailError ? (
                <Card variant="paper" className="admin-card">
                  <h2 id="admin-active-conv-heading">Chi tiết hội thoại</h2>
                  <ErrorState
                    title="Không thể tải chi tiết hội thoại"
                    message={detailError}
                    onRetry={() => fetchConversationDetail(selectedId)}
                  />
                </Card>
              ) : null}

              {!listLoading &&
              !listError &&
              !detailLoading &&
              !detailError &&
              activeConversation ? (
                <>
                  <Card variant="paper" className="admin-card">
                    <div className="admin-conv-header">
                      <div className="admin-conv-header__info">
                        <h2 id="admin-active-conv-heading">{activeConversation.customerName}</h2>
                        <p className="admin-conv-header__sub">
                          {activeConversation.shootType} · Mong muốn{' '}
                          <span className="admin-numeric">
                            {formatDateVi(activeConversation.preferredDate)} lúc{' '}
                            {activeConversation.preferredTime}
                          </span>
                        </p>
                      </div>
                      <StatusBadge status={activeConversation.status} />
                    </div>

                    <dl className="admin-meta-grid">
                      <div className="admin-meta-grid__row">
                        <dt>Mã hội thoại</dt>
                        <dd>{activeConversation.id}</dd>
                      </div>
                      <div className="admin-meta-grid__row">
                        <dt>Dịch vụ kèm theo</dt>
                        <dd>
                          {Array.isArray(activeConversation.extras) &&
                          activeConversation.extras.length > 0
                            ? activeConversation.extras.map((ex) => ex.name).join(', ')
                            : 'Không chọn thêm'}
                        </dd>
                      </div>
                      <div className="admin-meta-grid__row">
                        <dt>Đề xuất gần nhất</dt>
                        <dd>
                          {latestProposal ? (
                            <span className={`admin-pill admin-pill--${proposalStatusMeta.theme}`}>
                              {renderStatusIcon(proposalStatusMeta.theme)}
                              <span>{proposalStatusMeta.label}</span>
                            </span>
                          ) : (
                            'Chưa gửi đề xuất'
                          )}
                        </dd>
                      </div>
                    </dl>

                    {activeConversation.bookingId ? (
                      <div className="admin-banner admin-banner--success" role="status">
                        <span className="admin-banner__icon">{renderStatusIcon('success')}</span>
                        <div className="admin-banner__body">
                          <p>
                            Hội thoại đã gắn với booking{' '}
                            <strong>{activeConversation.bookingId}</strong>.
                          </p>
                          <Link
                            to={`/admin/bookings/${encodeURIComponent(activeConversation.bookingId)}`}
                            className="admin-inline-link"
                          >
                            Mở chi tiết booking {activeConversation.bookingId}
                          </Link>
                        </div>
                      </div>
                    ) : null}

                    <h3>Lịch sử trao đổi</h3>

                    {!Array.isArray(activeConversation.messages) ||
                    activeConversation.messages.length === 0 ? (
                      <EmptyState
                        title="Chưa có tin nhắn nào"
                        message="Hãy gửi phản hồi đầu tiên cho khách hàng ở khung bên dưới."
                      />
                    ) : (
                      <ol className="admin-thread">
                        {activeConversation.messages.map((msg) => {
                          const isAdmin = msg.senderRole === 'admin';
                          return (
                            <li
                              key={msg.id}
                              className={`admin-bubble ${
                                isAdmin ? 'admin-bubble--admin' : 'admin-bubble--customer'
                              }`}
                            >
                              <div className="admin-bubble__meta">
                                <span className="admin-bubble__avatar" aria-hidden="true">
                                  {getInitials(msg.senderName)}
                                </span>
                                <div className="admin-bubble__sender-group">
                                  <span className="admin-bubble__sender">{msg.senderName}</span>
                                  <span className="admin-bubble__role">
                                    {isAdmin ? 'Quản lý studio' : 'Khách hàng'}
                                    {msg.type === 'PROPOSAL' ? ' · Đề xuất lịch' : ''}
                                    {msg.type === 'PROPOSAL_RESPONSE' ? ' · Phản hồi đề xuất' : ''}
                                  </span>
                                </div>
                                {msg.createdAt ? (
                                  <time className="admin-bubble__time" dateTime={msg.createdAt}>
                                    {formatDateTimeVi(msg.createdAt)}
                                  </time>
                                ) : null}
                              </div>
                              <p className="admin-bubble__content">{msg.content}</p>
                            </li>
                          );
                        })}
                      </ol>
                    )}

                    <AdminReplyComposer
                      key={activeConversation.id}
                      conversationId={activeConversation.id}
                      onReplySuccess={handleReplySuccess}
                    />
                  </Card>

                  {/* G6 Create Booking Card (always visible, disabled with visible reason until customer agrees) */}
                  <Card variant="kraft" className="admin-card">
                    <div className="admin-card__head-row">
                      <div>
                        <h3>Tạo booking từ hội thoại (G6)</h3>
                        <p className="admin-card__sub">
                          Nút Tạo booking chỉ mở khóa sau khi khách hàng đồng ý khung giờ đề xuất
                          trong cuộc trò chuyện.
                        </p>
                      </div>
                      <StatusBadge status={activeConversation.status} />
                    </div>

                    {createdBooking ? (
                      <div className="admin-created-booking" role="status">
                        <div className="admin-created-booking__top">
                          <span className="admin-banner__icon">{renderStatusIcon('success')}</span>
                          <div className="admin-created-booking__title">
                            <strong>Đã tạo booking {createdBooking.id} thành công!</strong>
                            <StatusBadge status={createdBooking.status} />
                          </div>
                        </div>
                        <dl className="admin-pricing-dl">
                          <div className="admin-pricing-dl__row">
                            <dt>Gói chụp</dt>
                            <dd>
                              {createdBooking.packageName} · Ngày{' '}
                              <span className="admin-numeric">
                                {formatDateVi(createdBooking.date)}
                              </span>
                            </dd>
                          </div>
                          <div className="admin-pricing-dl__row">
                            <dt>Tổng chi phí</dt>
                            <dd className="admin-pricing-dl__total admin-numeric">
                              {formatVnd(createdBooking.totalPrice)}
                            </dd>
                          </div>
                          <div className="admin-pricing-dl__row">
                            <dt>Cọc 30% cần khách thanh toán</dt>
                            <dd className="admin-numeric">
                              {formatVnd(createdBooking.depositAmount)}
                            </dd>
                          </div>
                          <div className="admin-pricing-dl__row">
                            <dt>Phần còn lại 70%</dt>
                            <dd className="admin-numeric">
                              {formatVnd(createdBooking.remainingAmount)}
                            </dd>
                          </div>
                        </dl>
                        <Link
                          to={`/admin/bookings/${encodeURIComponent(createdBooking.id)}`}
                          className="admin-inline-link"
                        >
                          Mở quản lý booking {createdBooking.id}
                        </Link>
                      </div>
                    ) : null}

                    {!canCreateBooking && !createdBooking ? (
                      <div className="admin-banner admin-banner--warning" role="status">
                        <span className="admin-banner__icon">{renderStatusIcon('warning')}</span>
                        <p>
                          <strong>Chưa thể tạo booking:</strong> {createBookingBlockedReason}
                        </p>
                      </div>
                    ) : null}

                    {latestProposal ? (
                      <div className="admin-agreed-summary">
                        <p className="admin-agreed-summary__title">
                          <strong>{latestProposal.packageName}</strong> · Ngày{' '}
                          <span className="admin-numeric">{formatDateVi(latestProposal.date)}</span>
                        </p>
                        {Array.isArray(latestProposal.segments) &&
                        latestProposal.segments.length > 0 ? (
                          <ul className="admin-agreed-segments">
                            {latestProposal.segments.map((seg, idx) => (
                              <li key={`${seg.type}-${seg.startTime}-${idx}`}>
                                <Badge>{seg.type === 'MAKEUP' ? 'Trang điểm' : 'Chụp ảnh'}</Badge>{' '}
                                <span className="admin-numeric">
                                  {seg.startTime}–{seg.endTime}
                                </span>{' '}
                                · {seg.staffName}
                                {seg.roomName ? ` · ${seg.roomName}` : ''}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <dl className="admin-pricing-dl">
                          <div className="admin-pricing-dl__row">
                            <dt>Tổng chi phí</dt>
                            <dd className="admin-pricing-dl__total admin-numeric">
                              {formatVnd(latestProposal.totalPrice)}
                            </dd>
                          </div>
                          <div className="admin-pricing-dl__row">
                            <dt>Tiền cọc 30%</dt>
                            <dd className="admin-numeric">
                              {formatVnd(latestProposal.depositAmount)}
                            </dd>
                          </div>
                          <div className="admin-pricing-dl__row">
                            <dt>Phần còn lại 70%</dt>
                            <dd className="admin-numeric">
                              {formatVnd(latestProposal.remainingAmount)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    ) : null}

                    {bookingSubmitError ? (
                      <div className="admin-banner admin-banner--danger" role="alert">
                        <span className="admin-banner__icon">{renderStatusIcon('danger')}</span>
                        <p>{bookingSubmitError}</p>
                      </div>
                    ) : null}

                    <form onSubmit={handleCreateBooking} noValidate className="admin-booking-form">
                      <div
                        className={`admin-field ${bookingFieldErrors.notes ? 'admin-field--error' : ''}`}
                      >
                        <label htmlFor="admin-booking-notes" className="field__label">
                          Ghi chú nội bộ cho booking (không bắt buộc)
                        </label>
                        <textarea
                          id="admin-booking-notes"
                          rows={2}
                          maxLength={500}
                          className="field__input admin-textarea"
                          placeholder="Ví dụ: Khách chọn trang điểm nhẹ tông tự nhiên."
                          value={bookingNotes}
                          disabled={!canCreateBooking || creatingBooking}
                          aria-invalid={Boolean(bookingFieldErrors.notes)}
                          aria-describedby={
                            bookingFieldErrors.notes ? 'admin-booking-notes-error' : undefined
                          }
                          onChange={(e) => {
                            setBookingNotes(e.target.value);
                            if (bookingFieldErrors.notes) {
                              setBookingFieldErrors((prev) => ({ ...prev, notes: '' }));
                            }
                          }}
                        />
                        {bookingFieldErrors.notes ? (
                          <div id="admin-booking-notes-error" className="field__error" role="alert">
                            {renderStatusIcon('danger')}
                            <span>{bookingFieldErrors.notes}</span>
                          </div>
                        ) : null}
                      </div>

                      <div className="admin-actions-row">
                        <Button
                          type="submit"
                          variant="primary"
                          disabled={!canCreateBooking || creatingBooking}
                          note={!canCreateBooking ? createBookingBlockedReason : undefined}
                        >
                          {creatingBooking ? 'Đang tạo booking…' : 'Tạo booking'}
                        </Button>
                      </div>
                    </form>
                  </Card>
                </>
              ) : null}
            </section>

            {/* G5 Daily Resource Schedule & Clash Check + Proposal Composer */}
            <section aria-labelledby="admin-schedule-heading" className="admin-section-stack">
              <Card variant="paper" className="admin-card">
                <div className="admin-schedule-head">
                  <div>
                    <h2 id="admin-schedule-heading">Lịch tài nguyên studio (G5)</h2>
                    <p className="admin-card__sub">
                      Xem lịch bận của từng nhân sự và phòng chụp theo ngày. Chỉ booking Đã đặt lịch
                      và khối bận mới giữ chỗ.
                    </p>
                  </div>
                  <div className="admin-schedule-date-picker">
                    <Field
                      id="admin-schedule-date"
                      name="scheduleDate"
                      type="date"
                      label="Ngày xem lịch"
                      className="admin-field-full"
                      value={scheduleDate}
                      onChange={handleScheduleDateChange}
                    />
                  </div>
                </div>

                {scheduleLoading ? <Loading label="Đang tải lịch tài nguyên…" /> : null}

                {!scheduleLoading && scheduleError ? (
                  <ErrorState
                    title="Không thể tải lịch tài nguyên"
                    message={scheduleError}
                    onRetry={() => fetchSchedule(scheduleDate)}
                  />
                ) : null}

                {!scheduleLoading &&
                !scheduleError &&
                staffList.length === 0 &&
                roomsList.length === 0 ? (
                  <EmptyState
                    title="Chưa có dữ liệu tài nguyên"
                    message="Hiện chưa có nhân sự hoặc phòng chụp nào trong lịch studio cho ngày này."
                    action={
                      <Button variant="secondary" onClick={() => fetchSchedule(scheduleDate)}>
                        Tải lại lịch
                      </Button>
                    }
                  />
                ) : null}

                {!scheduleLoading &&
                !scheduleError &&
                (staffList.length > 0 || roomsList.length > 0) ? (
                  <div className="admin-resources-wrap">
                    <p className="admin-opening-hours">
                      Ngày{' '}
                      <strong className="admin-numeric">{formatDateVi(scheduleData?.date)}</strong>{' '}
                      · Giờ mở cửa studio:{' '}
                      <strong className="admin-numeric">
                        {scheduleData?.openingHours?.open || '08:00'}–
                        {scheduleData?.openingHours?.close || '18:00'}
                      </strong>
                    </p>

                    <div className="admin-resource-groups">
                      <div className="admin-resource-group">
                        <h3>Nhân sự phụ trách</h3>
                        <ul className="admin-resource-list">
                          {staffList.map((member) => {
                            const memberBlocks = blocksList.filter(
                              (b) => b.resourceType === 'staff' && b.resourceId === member.id,
                            );
                            return (
                              <li key={member.id} className="admin-resource-card">
                                <div className="admin-resource-card__top">
                                  <strong>{member.name}</strong>
                                  <Badge>{member.specialtyLabel || member.specialty}</Badge>
                                </div>
                                {memberBlocks.length === 0 ? (
                                  <p className="admin-slot-status admin-slot-status--free">
                                    {renderStatusIcon('success')}
                                    <span>Trống cả ngày</span>
                                  </p>
                                ) : (
                                  <ul className="admin-block-list">
                                    {memberBlocks.map((blk) => (
                                      <li
                                        key={blk.id}
                                        className={`admin-block-item ${
                                          blk.kind === 'BUSY'
                                            ? 'admin-block-item--busy'
                                            : 'admin-block-item--booked'
                                        }`}
                                      >
                                        <span className="admin-block-item__icon">
                                          {renderStatusIcon(
                                            blk.kind === 'BUSY' ? 'danger' : 'warning',
                                          )}
                                        </span>
                                        <span className="admin-block-item__text">
                                          <strong className="admin-numeric">
                                            {blk.startTime}–{blk.endTime}
                                          </strong>{' '}
                                          ({blk.kind === 'BUSY' ? 'Lịch bận' : 'Đã đặt lịch'}):{' '}
                                          {blk.label}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="admin-resource-group">
                        <h3>Phòng chụp</h3>
                        <ul className="admin-resource-list">
                          {roomsList.map((room) => {
                            const roomBlocks = blocksList.filter(
                              (b) => b.resourceType === 'room' && b.resourceId === room.id,
                            );
                            return (
                              <li key={room.id} className="admin-resource-card">
                                <div className="admin-resource-card__top">
                                  <strong>{room.name}</strong>
                                  <Badge>Studio</Badge>
                                </div>
                                {roomBlocks.length === 0 ? (
                                  <p className="admin-slot-status admin-slot-status--free">
                                    {renderStatusIcon('success')}
                                    <span>Trống cả ngày</span>
                                  </p>
                                ) : (
                                  <ul className="admin-block-list">
                                    {roomBlocks.map((blk) => (
                                      <li
                                        key={blk.id}
                                        className="admin-block-item admin-block-item--booked"
                                      >
                                        <span className="admin-block-item__icon">
                                          {renderStatusIcon('warning')}
                                        </span>
                                        <span className="admin-block-item__text">
                                          <strong className="admin-numeric">
                                            {blk.startTime}–{blk.endTime}
                                          </strong>{' '}
                                          (Đã đặt lịch): {blk.label}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : null}
              </Card>

              {/* G5 Clash check & Propose schedule in chat */}
              <Card variant="paper" className="admin-card">
                <div>
                  <h3>Kiểm tra trùng lịch &amp; đề xuất khung giờ vào chat (G5)</h3>
                  <p className="admin-card__sub">
                    Kiểm tra xung đột nhân sự và phòng chụp bằng lời rõ ràng, áp dụng gợi ý giờ
                    trống rồi gửi đề xuất trực tiếp vào hội thoại đang chọn.
                  </p>
                </div>

                {catalogLoading ? <Loading label="Đang tải danh mục gói chụp…" /> : null}

                {!catalogLoading && catalogError ? (
                  <ErrorState
                    title="Không thể tải danh mục gói chụp"
                    message={catalogError}
                    onRetry={fetchCatalog}
                  />
                ) : null}

                {!catalogLoading && !catalogError && packages.length === 0 ? (
                  <EmptyState
                    title="Chưa có gói chụp khả dụng"
                    message="Danh mục gói chụp đang trống nên chưa thể lập đề xuất lịch."
                    action={
                      <Button variant="secondary" onClick={fetchCatalog}>
                        Tải lại gói chụp
                      </Button>
                    }
                  />
                ) : null}

                {!catalogLoading && !catalogError && packages.length > 0 && !activeConversation ? (
                  <EmptyState
                    title="Chưa có hội thoại đang chọn"
                    message="Hãy chọn một hội thoại của khách hàng để kiểm tra trùng lịch và gửi đề xuất khung giờ."
                  />
                ) : null}

                {!catalogLoading && !catalogError && packages.length > 0 && activeConversation ? (
                  <form onSubmit={handleSendProposal} noValidate className="admin-proposal-form">
                    {propSuccessNotice ? (
                      <div className="admin-banner admin-banner--success" role="status">
                        <span className="admin-banner__icon">{renderStatusIcon('success')}</span>
                        <p>{propSuccessNotice}</p>
                      </div>
                    ) : null}

                    {propSubmitError ? (
                      <div className="admin-banner admin-banner--danger" role="alert">
                        <span className="admin-banner__icon">{renderStatusIcon('danger')}</span>
                        <p>{propSubmitError}</p>
                      </div>
                    ) : null}

                    <div className="admin-form-row">
                      <div
                        className={`admin-field ${propFieldErrors.packageId ? 'admin-field--error' : ''}`}
                      >
                        <label htmlFor="prop-package-id" className="field__label">
                          Gói chụp đề xuất
                          <span className="field__required" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <select
                          id="prop-package-id"
                          name="packageId"
                          className="field__input"
                          value={propPackageId}
                          disabled={sendingProposal}
                          aria-invalid={Boolean(propFieldErrors.packageId)}
                          aria-describedby={
                            propFieldErrors.packageId ? 'prop-package-id-error' : undefined
                          }
                          onChange={(e) => {
                            setPropPackageId(e.target.value);
                            if (propFieldErrors.packageId) {
                              setPropFieldErrors((prev) => ({ ...prev, packageId: '' }));
                            }
                          }}
                        >
                          <option value="">— Chọn gói chụp —</option>
                          {packages.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.name} ({pkg.durationMinutes} phút · {pkg.editedPhotos} ảnh ·{' '}
                              {formatVnd(pkg.price)})
                            </option>
                          ))}
                        </select>
                        {propFieldErrors.packageId ? (
                          <div id="prop-package-id-error" className="field__error" role="alert">
                            {renderStatusIcon('danger')}
                            <span>{propFieldErrors.packageId}</span>
                          </div>
                        ) : null}
                      </div>

                      <Field
                        id="prop-shoot-type"
                        name="shootType"
                        label="Loại chụp"
                        required
                        className="admin-field-full"
                        value={propShootType}
                        disabled={sendingProposal}
                        error={propFieldErrors.shootType}
                        onChange={(e) => {
                          setPropShootType(e.target.value);
                          if (propFieldErrors.shootType) {
                            setPropFieldErrors((prev) => ({ ...prev, shootType: '' }));
                          }
                        }}
                      />
                    </div>

                    <div className="admin-form-row">
                      <Field
                        id="prop-date"
                        name="date"
                        type="date"
                        label="Ngày đề xuất"
                        required
                        className="admin-field-full"
                        value={propDate}
                        disabled={sendingProposal}
                        error={propFieldErrors.date}
                        onChange={handlePropDateChange}
                      />
                    </div>

                    {extras.length > 0 ? (
                      <fieldset className="admin-fieldset">
                        <legend className="field__label">Dịch vụ kèm theo</legend>
                        <div className="admin-extras-grid">
                          {extras.map((extra) => {
                            const checked = propExtraIds.includes(extra.id);
                            return (
                              <label
                                key={extra.id}
                                htmlFor={`prop-extra-${extra.id}`}
                                className={`admin-extra-opt ${checked ? 'admin-extra-opt--checked' : ''}`}
                              >
                                <input
                                  id={`prop-extra-${extra.id}`}
                                  type="checkbox"
                                  className="admin-extra-opt__input"
                                  checked={checked}
                                  disabled={sendingProposal}
                                  onChange={() => handleTogglePropExtra(extra.id)}
                                />
                                <span className="admin-extra-opt__label">
                                  <span>{extra.name}</span>
                                  <span className="admin-extra-opt__price admin-numeric">
                                    +{formatVnd(extra.price)}
                                  </span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ) : null}

                    <fieldset className="admin-fieldset">
                      <legend className="field__label">
                        Các khung thời gian (nhân sự &amp; phòng)
                      </legend>

                      {propSegments.length === 0 ? (
                        <p className="field__hint">
                          Chưa có khung giờ nào. Bấm nút bên dưới để thêm.
                        </p>
                      ) : (
                        <div className="admin-segments-list">
                          {propSegments.map((seg, idx) => (
                            <div key={`seg-${idx}`} className="admin-segment-box">
                              <div className="admin-segment-box__top">
                                <strong>Khung #{idx + 1}</strong>
                                {propSegments.length > 1 ? (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    disabled={sendingProposal || checkingClash}
                                    onClick={() => handleRemoveSegment(idx)}
                                  >
                                    Xóa khung
                                  </Button>
                                ) : null}
                              </div>

                              <div className="admin-segment-grid">
                                <div className="admin-field">
                                  <label htmlFor={`seg-type-${idx}`} className="field__label">
                                    Hạng mục
                                  </label>
                                  <select
                                    id={`seg-type-${idx}`}
                                    className="field__input"
                                    value={seg.type}
                                    disabled={sendingProposal}
                                    aria-invalid={propFieldErrors.segments ? 'true' : undefined}
                                    aria-describedby={
                                      propFieldErrors.segments ? 'prop-segments-error' : undefined
                                    }
                                    onChange={(e) =>
                                      handleSegmentChange(idx, 'type', e.target.value)
                                    }
                                  >
                                    <option value="MAKEUP">Trang điểm</option>
                                    <option value="SHOOT">Chụp ảnh</option>
                                  </select>
                                </div>

                                <div className="admin-field">
                                  <label htmlFor={`seg-start-${idx}`} className="field__label">
                                    Giờ bắt đầu
                                  </label>
                                  <input
                                    id={`seg-start-${idx}`}
                                    type="time"
                                    className="field__input"
                                    value={seg.startTime}
                                    disabled={sendingProposal}
                                    aria-invalid={propFieldErrors.segments ? 'true' : undefined}
                                    aria-describedby={
                                      propFieldErrors.segments ? 'prop-segments-error' : undefined
                                    }
                                    onChange={(e) =>
                                      handleSegmentChange(idx, 'startTime', e.target.value)
                                    }
                                  />
                                </div>

                                <div className="admin-field">
                                  <label htmlFor={`seg-end-${idx}`} className="field__label">
                                    Giờ kết thúc
                                  </label>
                                  <input
                                    id={`seg-end-${idx}`}
                                    type="time"
                                    className="field__input"
                                    value={seg.endTime}
                                    disabled={sendingProposal}
                                    aria-invalid={propFieldErrors.segments ? 'true' : undefined}
                                    aria-describedby={
                                      propFieldErrors.segments ? 'prop-segments-error' : undefined
                                    }
                                    onChange={(e) =>
                                      handleSegmentChange(idx, 'endTime', e.target.value)
                                    }
                                  />
                                </div>

                                <div className="admin-field">
                                  <label htmlFor={`seg-staff-${idx}`} className="field__label">
                                    Nhân sự
                                  </label>
                                  <select
                                    id={`seg-staff-${idx}`}
                                    className="field__input"
                                    value={seg.staffId}
                                    disabled={sendingProposal}
                                    aria-invalid={propFieldErrors.segments ? 'true' : undefined}
                                    aria-describedby={
                                      propFieldErrors.segments ? 'prop-segments-error' : undefined
                                    }
                                    onChange={(e) =>
                                      handleSegmentChange(idx, 'staffId', e.target.value)
                                    }
                                  >
                                    <option value="">— Chọn nhân sự —</option>
                                    {staffList.map((s) => (
                                      <option key={s.id} value={s.id}>
                                        {s.name} ({s.specialtyLabel || s.specialty})
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {seg.type === 'SHOOT' ? (
                                  <div className="admin-field">
                                    <label htmlFor={`seg-room-${idx}`} className="field__label">
                                      Phòng chụp
                                    </label>
                                    <select
                                      id={`seg-room-${idx}`}
                                      className="field__input"
                                      value={seg.roomId}
                                      disabled={sendingProposal}
                                      aria-invalid={propFieldErrors.segments ? 'true' : undefined}
                                      aria-describedby={
                                        propFieldErrors.segments ? 'prop-segments-error' : undefined
                                      }
                                      onChange={(e) =>
                                        handleSegmentChange(idx, 'roomId', e.target.value)
                                      }
                                    >
                                      <option value="">— Chọn phòng —</option>
                                      {roomsList.map((r) => (
                                        <option key={r.id} value={r.id}>
                                          {r.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {propFieldErrors.segments ? (
                        <div id="prop-segments-error" className="field__error" role="alert">
                          {renderStatusIcon('danger')}
                          <span>{propFieldErrors.segments}</span>
                        </div>
                      ) : null}

                      <div className="admin-actions-row">
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={propSegments.length >= 5 || sendingProposal}
                          onClick={handleAddSegment}
                        >
                          + Thêm khung thời gian
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={checkingClash || sendingProposal}
                          onClick={handleCheckClashClick}
                        >
                          {checkingClash ? 'Đang kiểm tra trùng lịch…' : 'Kiểm tra trùng lịch'}
                        </Button>
                      </div>
                    </fieldset>

                    {/* Clash check feedback — always icon + clear Vietnamese text + free suggestions */}
                    {clashError ? (
                      <div className="admin-banner admin-banner--danger" role="alert">
                        <span className="admin-banner__icon">{renderStatusIcon('danger')}</span>
                        <p>{clashError}</p>
                      </div>
                    ) : null}

                    {clashResult && clashResult.hasClash ? (
                      <div className="admin-clash-box admin-clash-box--conflict" role="alert">
                        <div className="admin-clash-box__head">
                          <span className="admin-banner__icon">{renderStatusIcon('danger')}</span>
                          <strong>Phát hiện trùng lịch</strong>
                        </div>
                        <p className="admin-clash-box__summary">{clashResult.summary}</p>

                        {Array.isArray(clashResult.conflicts) &&
                        clashResult.conflicts.length > 0 ? (
                          <ul className="admin-clash-reasons">
                            {clashResult.conflicts.map((c, idx) => (
                              <li key={`${c.resourceId}-${idx}`}>
                                <strong>{c.resourceName}</strong> (yêu cầu{' '}
                                <span className="admin-numeric">
                                  {c.requestedStart}–{c.requestedEnd}
                                </span>
                                , bận{' '}
                                <span className="admin-numeric">
                                  {c.busyStart}–{c.busyEnd}
                                </span>
                                ): {c.reason}
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        {Array.isArray(clashResult.suggestions) &&
                        clashResult.suggestions.length > 0 ? (
                          <div className="admin-suggestions">
                            <p className="admin-suggestions__title">
                              <strong>Gợi ý khung giờ trống thay thế:</strong>
                            </p>
                            <ul className="admin-suggestions__list">
                              {clashResult.suggestions.map((sug, idx) => (
                                <li key={`sug-${idx}`} className="admin-suggestions__item">
                                  <span className="admin-suggestions__label">
                                    Ngày{' '}
                                    <span className="admin-numeric">{formatDateVi(sug.date)}</span>:{' '}
                                    {sug.label}
                                  </span>
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    disabled={checkingClash || sendingProposal}
                                    onClick={() => handleApplySuggestion(sug)}
                                  >
                                    Áp dụng khung giờ này
                                  </Button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {clashResult && !clashResult.hasClash ? (
                      <div className="admin-clash-box admin-clash-box--free" role="status">
                        <div className="admin-clash-box__head">
                          <span className="admin-banner__icon">{renderStatusIcon('success')}</span>
                          <strong>Không trùng lịch</strong>
                        </div>
                        <p className="admin-clash-box__summary">{clashResult.summary}</p>
                      </div>
                    ) : null}

                    <div
                      className={`admin-field ${propFieldErrors.note ? 'admin-field--error' : ''}`}
                    >
                      <label htmlFor="prop-note" className="field__label">
                        Lời nhắn đề xuất gửi trong chat (không bắt buộc)
                      </label>
                      <textarea
                        id="prop-note"
                        name="note"
                        rows={3}
                        maxLength={500}
                        className="field__input admin-textarea"
                        placeholder="Ví dụ: 09:00 bị trùng vì Mai bận 08:00–12:00. Studio đề xuất trang điểm 13:00–14:00 với Mai và chụp 14:00–16:00 với Tuấn tại Phòng B."
                        value={propNote}
                        disabled={sendingProposal}
                        aria-invalid={Boolean(propFieldErrors.note)}
                        aria-describedby={
                          propFieldErrors.note ? 'prop-note-error' : 'prop-note-hint'
                        }
                        onChange={(e) => {
                          setPropNote(e.target.value);
                          if (propFieldErrors.note) {
                            setPropFieldErrors((prev) => ({ ...prev, note: '' }));
                          }
                        }}
                      />
                      {propFieldErrors.note ? (
                        <div id="prop-note-error" className="field__error" role="alert">
                          {renderStatusIcon('danger')}
                          <span>{propFieldErrors.note}</span>
                        </div>
                      ) : (
                        <div id="prop-note-hint" className="field__hint">
                          {propNote.length}/500 ký tự
                        </div>
                      )}
                    </div>

                    <div className="admin-actions-row">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={sendingProposal || Boolean(activeConversation.bookingId)}
                        note={
                          activeConversation.bookingId
                            ? `Hội thoại này đã có booking ${activeConversation.bookingId}`
                            : undefined
                        }
                      >
                        {sendingProposal ? 'Đang gửi đề xuất…' : 'Gửi đề xuất lịch vào chat'}
                      </Button>
                    </div>
                  </form>
                ) : null}
              </Card>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default AdminChatPage;
