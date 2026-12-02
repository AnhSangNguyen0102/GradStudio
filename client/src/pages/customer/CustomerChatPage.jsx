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
import './CustomerChatPage.css';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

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

/** Chat timestamp as in the mock-up: "09:15 20/10/2026". */
function formatChatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'GS';
  const clean = name.split('·')[0].trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'GS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function summarizeConversation(conv) {
  const lastMsg =
    Array.isArray(conv.messages) && conv.messages.length > 0
      ? conv.messages[conv.messages.length - 1].content
      : conv.lastMessagePreview || '';
  return {
    id: conv.id,
    customerId: conv.customerId,
    customerName: conv.customerName,
    serviceId: conv.serviceId,
    shootType: conv.shootType,
    preferredDate: conv.preferredDate,
    preferredTime: conv.preferredTime,
    extraIds: conv.extraIds || [],
    extras: conv.extras || [],
    status: conv.status,
    lastMessagePreview: lastMsg,
    bookingId: conv.bookingId || null,
    updatedAt: conv.updatedAt,
  };
}

function getProposalStatusMeta(status) {
  if (status === 'ACCEPTED') {
    return {
      label: 'Bạn đã đồng ý',
      theme: 'success',
    };
  }
  if (status === 'DECLINED') {
    return {
      label: 'Bạn đã từ chối',
      theme: 'danger',
    };
  }
  return {
    label: 'Chờ bạn xác nhận',
    theme: 'warning',
  };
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
        <path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="currentColor" strokeWidth="1.75" />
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

/**
 * G3 + G6 Customer chat, booking request submission, and schedule proposal response page.
 */
export function CustomerChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialQuery] = useState(() => ({
    conversationId: searchParams.get('conversationId') || '',
    serviceId: searchParams.get('serviceId') || '',
  }));

  const requestSectionRef = useRef(null);
  const serviceSelectRef = useRef(null);
  const selectedIdRef = useRef(initialQuery.conversationId);

  // Conversations list state
  const [conversations, setConversations] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');

  // Selected conversation detail state
  const [selectedId, setSelectedId] = useState(initialQuery.conversationId);
  const [activeConversation, setActiveConversation] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Catalog state for G3 booking request form (GET /api/services, GET /api/extras)
  const [services, setServices] = useState([]);
  const [extras, setExtras] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  // G3 New booking request form state
  const [reqServiceId, setReqServiceId] = useState('');
  const [reqShootType, setReqShootType] = useState('');
  const [shootTypeTouched, setShootTypeTouched] = useState(false);
  const [reqDate, setReqDate] = useState('');
  const [reqTime, setReqTime] = useState('');
  const [reqExtraIds, setReqExtraIds] = useState([]);
  const [reqMessage, setReqMessage] = useState('');
  const [reqFieldErrors, setReqFieldErrors] = useState({});
  const [reqSubmitError, setReqSubmitError] = useState('');
  const [reqSuccessNotice, setReqSuccessNotice] = useState('');
  const [creatingRequest, setCreatingRequest] = useState(false);

  // G3 Chat reply composer state
  const [replyContent, setReplyContent] = useState('');
  const [replyFieldError, setReplyFieldError] = useState('');
  const [replySubmitError, setReplySubmitError] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // G6 Proposal decision state
  const [proposalNote, setProposalNote] = useState('');
  const [proposalFieldErrors, setProposalFieldErrors] = useState({});
  const [proposalSubmitError, setProposalSubmitError] = useState('');
  const [proposalSuccessNotice, setProposalSuccessNotice] = useState('');
  const [respondingDecision, setRespondingDecision] = useState(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const updateQueryConversation = useCallback(
    (conversationId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (conversationId) {
            next.set('conversationId', conversationId);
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

  const fetchConversationDetail = useCallback(async (conversationId) => {
    if (!conversationId) {
      setActiveConversation(null);
      setDetailLoading(false);
      setDetailError('');
      return;
    }

    setDetailLoading(true);
    setDetailError('');
    setReplyFieldError('');
    setReplySubmitError('');
    setProposalFieldErrors({});
    setProposalSubmitError('');
    setProposalSuccessNotice('');

    try {
      const data = await api.get(`/conversations/${encodeURIComponent(conversationId)}`);
      setActiveConversation(data?.conversation || null);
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
  }, []);

  const fetchConversationsList = useCallback(
    async ({ preferredId = '' } = {}) => {
      setListLoading(true);
      setListError('');
      try {
        const data = await api.get('/conversations');
        const list = Array.isArray(data?.conversations) ? data.conversations : [];
        setConversations(list);

        const targetId =
          preferredId && list.some((c) => c.id === preferredId)
            ? preferredId
            : selectedIdRef.current && list.some((c) => c.id === selectedIdRef.current)
              ? selectedIdRef.current
              : list[0]?.id || '';

        setSelectedId(targetId);
        updateQueryConversation(targetId);

        if (targetId) {
          await fetchConversationDetail(targetId);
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
    [fetchConversationDetail, updateQueryConversation],
  );

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const [servicesData, extrasData] = await Promise.all([
        api.get('/services'),
        api.get('/extras'),
      ]);
      const nextServices = Array.isArray(servicesData?.services) ? servicesData.services : [];
      const nextExtras = Array.isArray(extrasData?.extras) ? extrasData.extras : [];
      setServices(nextServices);
      setExtras(nextExtras);

      if (nextServices.length > 0) {
        const matched =
          nextServices.find((s) => s.id === initialQuery.serviceId) || nextServices[0];
        setReqServiceId((prev) => {
          if (prev && nextServices.some((s) => s.id === prev)) return prev;
          return matched.id;
        });
        setReqShootType((prev) => (prev ? prev : matched.name));
      }
    } catch (err) {
      setServices([]);
      setExtras([]);
      if (err instanceof ApiError) {
        setCatalogError(err.message);
      } else {
        setCatalogError('Không thể tải danh mục dịch vụ chụp. Vui lòng thử lại.');
      }
    } finally {
      setCatalogLoading(false);
    }
  }, [initialQuery.serviceId]);

  // Initial load on mount
  useEffect(() => {
    let active = true;

    async function loadOnMount() {
      const [convResult, servicesResult, extrasResult] = await Promise.allSettled([
        api.get('/conversations'),
        api.get('/services'),
        api.get('/extras'),
      ]);

      if (!active) return;

      // Process catalog result
      if (servicesResult.status === 'fulfilled' && extrasResult.status === 'fulfilled') {
        const nextServices = Array.isArray(servicesResult.value?.services)
          ? servicesResult.value.services
          : [];
        const nextExtras = Array.isArray(extrasResult.value?.extras)
          ? extrasResult.value.extras
          : [];
        setServices(nextServices);
        setExtras(nextExtras);
        setCatalogError('');
        if (nextServices.length > 0) {
          const matched =
            nextServices.find((s) => s.id === initialQuery.serviceId) || nextServices[0];
          setReqServiceId(matched.id);
          setReqShootType(matched.name);
        }
      } else {
        const err =
          servicesResult.status === 'rejected' ? servicesResult.reason : extrasResult.reason;
        setServices([]);
        setExtras([]);
        setCatalogError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh mục dịch vụ chụp. Vui lòng thử lại.',
        );
      }
      setCatalogLoading(false);

      // Process conversations list result
      if (convResult.status === 'fulfilled') {
        const list = Array.isArray(convResult.value?.conversations)
          ? convResult.value.conversations
          : [];
        setConversations(list);
        setListError('');
        setListLoading(false);

        const targetId =
          initialQuery.conversationId && list.some((c) => c.id === initialQuery.conversationId)
            ? initialQuery.conversationId
            : list[0]?.id || '';

        setSelectedId(targetId);
        if (targetId) {
          setDetailLoading(true);
          try {
            const detailData = await api.get(`/conversations/${encodeURIComponent(targetId)}`);
            if (!active) return;
            setActiveConversation(detailData?.conversation || null);
            setDetailError('');
          } catch (detailErr) {
            if (!active) return;
            setActiveConversation(null);
            setDetailError(
              detailErr instanceof ApiError
                ? detailErr.message
                : 'Không thể tải chi tiết hội thoại. Vui lòng thử lại.',
            );
          } finally {
            if (active) setDetailLoading(false);
          }
        } else {
          setActiveConversation(null);
        }
      } else {
        const err = convResult.reason;
        setConversations([]);
        setActiveConversation(null);
        setListError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh sách hội thoại. Vui lòng thử lại.',
        );
        setListLoading(false);
      }
    }

    loadOnMount();

    return () => {
      active = false;
    };
  }, [initialQuery]);

  function handleRetryAll() {
    fetchConversationsList({ preferredId: selectedId });
    if (catalogError || services.length === 0) {
      fetchCatalog();
    }
  }

  function handleSelectConversation(conversationId) {
    if (conversationId === selectedId && activeConversation) return;
    setSelectedId(conversationId);
    setReplyContent('');
    setProposalNote('');
    updateQueryConversation(conversationId);
    fetchConversationDetail(conversationId);
  }

  function handleJumpToRequestForm() {
    requestSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    serviceSelectRef.current?.focus();
  }

  function handleServiceChange(event) {
    const nextServiceId = event.target.value;
    setReqServiceId(nextServiceId);
    setReqFieldErrors((prev) => ({ ...prev, serviceId: '' }));
    const nextService = services.find((s) => s.id === nextServiceId);
    if (nextService && !shootTypeTouched) {
      setReqShootType(nextService.name);
      setReqFieldErrors((prev) => ({ ...prev, shootType: '' }));
    }
  }

  function handleToggleExtra(extraId) {
    setReqFieldErrors((prev) => ({ ...prev, extraIds: '' }));
    setReqExtraIds((prev) =>
      prev.includes(extraId) ? prev.filter((id) => id !== extraId) : [...prev, extraId],
    );
  }

  function validateBookingRequest() {
    const errors = {};
    if (!reqServiceId || !services.some((s) => s.id === reqServiceId)) {
      errors.serviceId = 'Vui lòng chọn dịch vụ chụp';
    }
    const trimmedShootType = reqShootType.trim();
    if (trimmedShootType.length < 2 || trimmedShootType.length > 100) {
      errors.shootType = 'Vui lòng nhập loại chụp từ 2 đến 100 ký tự';
    }
    if (!DATE_RE.test(reqDate)) {
      errors.preferredDate = 'Ngày chụp phải theo định dạng YYYY-MM-DD';
    }
    if (!TIME_RE.test(reqTime)) {
      errors.preferredTime = 'Vui lòng chọn khung giờ mong muốn';
    }
    if (reqExtraIds.length > 10) {
      errors.extraIds = 'Tối đa 10 dịch vụ kèm theo';
    }
    const trimmedMsg = reqMessage.trim();
    if (trimmedMsg.length < 1 || trimmedMsg.length > 1000) {
      errors.message = 'Vui lòng nhập nội dung câu hỏi hoặc ghi chú (1–1000 ký tự)';
    }
    return errors;
  }

  async function handleCreateConversation(event) {
    event.preventDefault();
    if (creatingRequest) return;

    const errors = validateBookingRequest();
    if (Object.keys(errors).length > 0) {
      setReqFieldErrors(errors);
      setReqSubmitError('');
      setReqSuccessNotice('');
      return;
    }

    setCreatingRequest(true);
    setReqFieldErrors({});
    setReqSubmitError('');
    setReqSuccessNotice('');

    try {
      const data = await api.post('/conversations', {
        serviceId: reqServiceId,
        shootType: reqShootType.trim(),
        preferredDate: reqDate,
        preferredTime: reqTime,
        extraIds: reqExtraIds,
        message: reqMessage.trim(),
      });

      const created = data?.conversation;
      if (created) {
        const summary = summarizeConversation(created);
        setConversations((prev) => [summary, ...prev.filter((c) => c.id !== created.id)]);
        setSelectedId(created.id);
        setActiveConversation(created);
        setDetailError('');
        setDetailLoading(false);
        updateQueryConversation(created.id);
      }

      const defaultService = services[0];
      setReqServiceId(defaultService?.id || '');
      setReqShootType(defaultService?.name || '');
      setShootTypeTouched(false);
      setReqDate('');
      setReqTime('');
      setReqExtraIds([]);
      setReqMessage('');
      setReqSuccessNotice(
        'Đã gửi yêu cầu đặt lịch tới studio. Quản lý studio sẽ kiểm tra lịch và phản hồi trong hội thoại của bạn.',
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setReqFieldErrors(err.fields);
        }
        setReqSubmitError(err.message);
      } else {
        setReqSubmitError('Không thể gửi yêu cầu đặt lịch. Vui lòng thử lại.');
      }
    } finally {
      setCreatingRequest(false);
    }
  }

  async function handleSendReply(event) {
    event.preventDefault();
    if (!activeConversation || sendingReply) return;

    const trimmed = replyContent.trim();
    if (trimmed.length < 1) {
      setReplyFieldError('Nội dung tin nhắn không được để trống');
      setReplySubmitError('');
      return;
    }
    if (trimmed.length > 1000) {
      setReplyFieldError('Nội dung tin nhắn tối đa 1000 ký tự');
      setReplySubmitError('');
      return;
    }

    setSendingReply(true);
    setReplyFieldError('');
    setReplySubmitError('');

    try {
      const data = await api.post(
        `/conversations/${encodeURIComponent(activeConversation.id)}/messages`,
        { content: trimmed },
      );

      const newMessage = data?.message;
      const nextStatus = data?.conversationStatus || activeConversation.status;

      setActiveConversation((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: nextStatus,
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

      setReplyContent('');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields?.content) {
          setReplyFieldError(err.fields.content);
        }
        setReplySubmitError(err.message);
      } else {
        setReplySubmitError('Không thể gửi tin nhắn. Vui lòng thử lại.');
      }
    } finally {
      setSendingReply(false);
    }
  }

  async function handleProposalDecision(decision) {
    if (!activeConversation?.latestProposal || respondingDecision) return;

    const trimmedNote = proposalNote.trim();
    if (trimmedNote.length > 500) {
      setProposalFieldErrors({ note: 'Ghi chú tối đa 500 ký tự' });
      setProposalSubmitError('');
      return;
    }

    setRespondingDecision(decision);
    setProposalFieldErrors({});
    setProposalSubmitError('');
    setProposalSuccessNotice('');

    try {
      const data = await api.patch(
        `/conversations/${encodeURIComponent(activeConversation.id)}/proposals/${encodeURIComponent(activeConversation.latestProposal.id)}`,
        trimmedNote ? { decision, note: trimmedNote } : { decision },
      );

      const updatedProposal = data?.proposal;
      const responseMessage = data?.message;
      const nextStatus = data?.conversationStatus || activeConversation.status;

      setActiveConversation((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: nextStatus,
          canCreateBooking: Boolean(data?.canCreateBooking),
          createBookingBlockedReason: data?.createBookingBlockedReason ?? null,
          latestProposal: updatedProposal || prev.latestProposal,
          messages: responseMessage ? [...(prev.messages || []), responseMessage] : prev.messages,
          updatedAt: responseMessage?.createdAt || prev.updatedAt,
        };
      });

      setConversations((prev) =>
        prev.map((item) =>
          item.id === activeConversation.id
            ? {
                ...item,
                status: nextStatus,
                lastMessagePreview: responseMessage?.content || item.lastMessagePreview,
                updatedAt: responseMessage?.createdAt || item.updatedAt,
              }
            : item,
        ),
      );

      setProposalNote('');
      setProposalSuccessNotice(
        decision === 'ACCEPTED'
          ? 'Bạn đã đồng ý khung giờ đề xuất. Quản lý studio có thể tạo booking cho bạn ngay bây giờ.'
          : 'Bạn đã từ chối khung giờ đề xuất. Hãy nhắn khung giờ thuận tiện hơn bên dưới để studio kiểm tra lại.',
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setProposalFieldErrors(err.fields);
        }
        setProposalSubmitError(err.message);
      } else {
        setProposalSubmitError('Không thể gửi phản hồi khung giờ. Vui lòng thử lại.');
      }
    } finally {
      setRespondingDecision(null);
    }
  }

  const activeServiceName = activeConversation
    ? services.find((s) => s.id === activeConversation.serviceId)?.name ||
      activeConversation.shootType
    : '';

  const latestProposal = activeConversation?.latestProposal || null;
  const proposalStatusMeta = latestProposal ? getProposalStatusMeta(latestProposal.status) : null;

  return (
    <AppShell>
      <div className="customer-chat-page">
        <div className="customer-chat-page__header">
          <div className="customer-chat-page__intro">
            <span className="customer-chat-page__kicker" aria-hidden="true">
              Nhật ký tư vấn · GradStudio
            </span>
            <h1>Tư vấn &amp; đặt lịch chụp</h1>
            <p className="customer-chat-page__subtitle">
              Gửi yêu cầu loại chụp, ngày giờ mong muốn, dịch vụ kèm theo và xác nhận khung giờ
              studio đề xuất ngay trong cuộc trò chuyện.
            </p>
          </div>
          <div className="customer-chat-page__header-actions">
            <Button variant="secondary" onClick={handleJumpToRequestForm}>
              Gửi yêu cầu đặt lịch mới
            </Button>
          </div>
        </div>

        <div className="customer-chat-workspace">
          {/* Left column: Customer's conversations list */}
          <section aria-labelledby="customer-conversations-heading" className="chat-sidebar">
            <div className="chat-section-head">
              <h2 id="customer-conversations-heading">Hội thoại của bạn</h2>
              {!listLoading && !listError ? (
                <Badge>{conversations.length} cuộc tư vấn</Badge>
              ) : null}
            </div>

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
                title="Bạn chưa có cuộc tư vấn nào"
                message="Hãy gửi yêu cầu đặt lịch ở bên dưới để studio kiểm tra nhân sự, phòng chụp và đề xuất khung giờ phù hợp."
                action={
                  <Button variant="primary" onClick={handleJumpToRequestForm}>
                    Gửi yêu cầu đầu tiên
                  </Button>
                }
              />
            ) : null}

            {!listLoading && !listError && conversations.length > 0 ? (
              <ul className="chat-list">
                {conversations.map((conv) => {
                  const isSelected = conv.id === selectedId;
                  return (
                    <li key={conv.id} className="chat-list__item">
                      <button
                        type="button"
                        className={`chat-list__btn ${isSelected ? 'chat-list__btn--active' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectConversation(conv.id)}
                      >
                        <span className="chat-list__top">
                          <span className="chat-list__title">{conv.shootType}</span>
                          <StatusBadge status={conv.status} />
                        </span>
                        <span className="chat-list__schedule">
                          Mong muốn: {formatDateVi(conv.preferredDate)} · {conv.preferredTime}
                        </span>
                        {Array.isArray(conv.extras) && conv.extras.length > 0 ? (
                          <span className="chat-list__extras">
                            Kèm theo: {conv.extras.map((ex) => ex.name).join(', ')}
                          </span>
                        ) : null}
                        {conv.lastMessagePreview ? (
                          <span className="chat-list__preview">{conv.lastMessagePreview}</span>
                        ) : null}
                        {conv.bookingId ? (
                          <span className="chat-list__booking-tag">
                            Mã booking: {conv.bookingId}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>

          {/* Right column: Selected conversation thread + G6 Proposal review */}
          <section aria-labelledby="conversation-detail-heading" className="chat-detail">
            {listLoading ? (
              <Card variant="paper" className="chat-detail__card">
                <h2 id="conversation-detail-heading">Nội dung trao đổi</h2>
                <Loading label="Đang chuẩn bị cuộc trò chuyện…" />
              </Card>
            ) : null}

            {!listLoading && listError ? (
              <Card variant="paper" className="chat-detail__card">
                <h2 id="conversation-detail-heading">Nội dung trao đổi</h2>
                <ErrorState
                  title="Chưa thể mở hội thoại"
                  message="Danh sách hội thoại chưa tải được. Vui lòng bấm Thử lại để kết nối lại với máy chủ."
                  onRetry={handleRetryAll}
                />
              </Card>
            ) : null}

            {!listLoading && !listError && conversations.length === 0 ? (
              <Card variant="paper" className="chat-detail__card">
                <h2 id="conversation-detail-heading">Nội dung trao đổi</h2>
                <EmptyState
                  title="Chưa có hội thoại để hiển thị"
                  message="Sau khi bạn gửi yêu cầu đặt lịch chụp mới, lịch sử trao đổi và khung giờ đề xuất từ studio sẽ xuất hiện tại đây."
                />
              </Card>
            ) : null}

            {!listLoading && !listError && conversations.length > 0 && detailLoading ? (
              <Card variant="paper" className="chat-detail__card">
                <h2 id="conversation-detail-heading">Nội dung trao đổi</h2>
                <Loading label="Đang tải chi tiết hội thoại…" />
              </Card>
            ) : null}

            {!listLoading &&
            !listError &&
            conversations.length > 0 &&
            !detailLoading &&
            detailError ? (
              <Card variant="paper" className="chat-detail__card">
                <h2 id="conversation-detail-heading">Nội dung trao đổi</h2>
                <ErrorState
                  title="Không thể tải chi tiết hội thoại"
                  message={detailError}
                  onRetry={() => fetchConversationDetail(selectedId)}
                />
              </Card>
            ) : null}

            {!listLoading && !listError && !detailLoading && !detailError && activeConversation ? (
              <div className="chat-detail__stack">
                {/* One chat window, as in the S18 mock-up: header, pinned request, bubbles, composer */}
                <div className="chat-window">
                  <div className="chat-window__head">
                    <div className="chat-window__heading">
                      <div className="chat-window__title-row">
                        <h2 id="conversation-detail-heading">{activeConversation.shootType}</h2>
                        <StatusBadge status={activeConversation.status} />
                      </div>
                      <p className="chat-window__customer">
                        Khách hàng: {activeConversation.customerName}
                      </p>
                    </div>
                    <Button variant="primary" onClick={handleJumpToRequestForm}>
                      Gửi yêu cầu đặt lịch mới
                    </Button>
                  </div>

                  <div className="chat-window__body">
                    {/* Pinned booking request summary */}
                    <div className="chat-pinned">
                      <span className="chat-pinned__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                          <path d="M16 3l5 5-3 1-4 4 1 5-2 2-4-5-5 5-1-1 5-5-5-4 2-2 5 1 4-4z" />
                        </svg>
                      </span>
                      <p className="chat-pinned__text">
                        <span className="visually-hidden">Yêu cầu đã ghim: </span>
                        Dịch vụ: {activeServiceName} | Ngày giờ mong muốn:{' '}
                        <span className="chat-numeric">
                          {formatDateVi(activeConversation.preferredDate)} lúc{' '}
                          {activeConversation.preferredTime}
                        </span>{' '}
                        | Dịch vụ kèm theo:{' '}
                        {Array.isArray(activeConversation.extras) &&
                        activeConversation.extras.length > 0
                          ? activeConversation.extras.map((ex) => ex.name).join(', ')
                          : 'Không chọn thêm'}
                      </p>
                    </div>

                    {activeConversation.bookingId ? (
                      <div className="chat-banner chat-banner--success" role="status">
                        <span className="chat-banner__icon">{renderStatusIcon('success')}</span>
                        <div className="chat-banner__body">
                          <p>
                            Studio đã tạo lịch chụp <strong>{activeConversation.bookingId}</strong>{' '}
                            gắn với cuộc tư vấn này.
                          </p>
                          <Link
                            to={`/lich-chup-cua-toi/${encodeURIComponent(activeConversation.bookingId)}`}
                            className="chat-booking-link"
                          >
                            Xem chi tiết lịch chụp {activeConversation.bookingId}
                          </Link>
                        </div>
                      </div>
                    ) : null}

                    <h3 className="visually-hidden">Lịch sử trao đổi</h3>
                    {!Array.isArray(activeConversation.messages) ||
                    activeConversation.messages.length === 0 ? (
                      <EmptyState
                        title="Chưa có tin nhắn nào"
                        message="Hãy gửi tin nhắn bên dưới để trao đổi trực tiếp với quản lý studio."
                      />
                    ) : (
                      <ol className="chat-thread">
                        {activeConversation.messages.map((msg) => {
                          const isCustomer = msg.senderRole === 'customer';
                          return (
                            <li
                              key={msg.id}
                              className={`chat-msg ${isCustomer ? 'chat-msg--customer' : 'chat-msg--studio'}`}
                            >
                              <span
                                className={`chat-msg__avatar ${isCustomer ? '' : 'chat-msg__avatar--studio'}`}
                                aria-hidden="true"
                              >
                                {isCustomer ? getInitials(msg.senderName) : 'GradStudio'}
                              </span>
                              <div className="chat-msg__body">
                                <div className="chat-msg__bubble">
                                  <p className="chat-msg__sender">
                                    {isCustomer ? msg.senderName : 'GradStudio'}
                                    {msg.type === 'PROPOSAL' ? (
                                      <span className="chat-msg__tag">Đề xuất lịch</span>
                                    ) : null}
                                    {msg.type === 'PROPOSAL_RESPONSE' ? (
                                      <span className="chat-msg__tag">Phản hồi đề xuất</span>
                                    ) : null}
                                  </p>
                                  <p className="chat-msg__content">{msg.content}</p>
                                </div>
                                {msg.createdAt ? (
                                  <time className="chat-msg__time" dateTime={msg.createdAt}>
                                    {formatChatTime(msg.createdAt)}
                                  </time>
                                ) : null}
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}

                    {/* G6 proposal from the studio, shown as a studio message card */}
                    {latestProposal ? (
                      <div className="chat-msg chat-msg--studio chat-msg--proposal">
                        <span
                          className="chat-msg__avatar chat-msg__avatar--studio"
                          aria-hidden="true"
                        >
                          GradStudio
                        </span>
                        <div className="chat-msg__body">
                          <div className="chat-msg__bubble proposal-card">
                            <div className="proposal-card__head">
                              <div>
                                <h3>Đề xuất lịch từ studio</h3>
                                <p className="proposal-card__pkg">
                                  {latestProposal.packageName} · Ngày{' '}
                                  <span className="chat-numeric">
                                    {formatDateVi(latestProposal.date)}
                                  </span>
                                </p>
                              </div>
                              <span
                                className={`proposal-status proposal-status--${proposalStatusMeta.theme}`}
                              >
                                <span className="proposal-status__icon">
                                  {renderStatusIcon(proposalStatusMeta.theme)}
                                </span>
                                <span>{proposalStatusMeta.label}</span>
                              </span>
                            </div>
                            {Array.isArray(latestProposal.segments) &&
                            latestProposal.segments.length > 0 ? (
                              <ul className="proposal-segments">
                                {latestProposal.segments.map((seg, idx) => (
                                  <li
                                    key={`${seg.type}-${seg.startTime}-${idx}`}
                                    className="proposal-segments__item"
                                  >
                                    <Badge>
                                      {seg.type === 'MAKEUP' ? 'Trang điểm' : 'Chụp ảnh'}
                                    </Badge>
                                    <span className="proposal-segments__time chat-numeric">
                                      {seg.startTime}–{seg.endTime}
                                    </span>
                                    <span className="proposal-segments__detail">
                                      Nhân sự: <strong>{seg.staffName}</strong>
                                      {seg.roomName ? ` · ${seg.roomName}` : ''}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : null}

                            {Array.isArray(latestProposal.extras) &&
                            latestProposal.extras.length > 0 ? (
                              <p className="proposal-card__extras">
                                Dịch vụ kèm theo:{' '}
                                <strong>
                                  {latestProposal.extras.map((ex) => ex.name).join(', ')}
                                </strong>
                              </p>
                            ) : null}

                            <dl className="proposal-pricing">
                              <div className="proposal-pricing__row">
                                <dt>Tổng chi phí dự kiến</dt>
                                <dd className="proposal-pricing__total chat-numeric">
                                  {formatVnd(latestProposal.totalPrice)}
                                </dd>
                              </div>
                              <div className="proposal-pricing__row">
                                <dt>Tiền cọc 30% giữ lịch</dt>
                                <dd className="chat-numeric">
                                  {formatVnd(latestProposal.depositAmount)}
                                </dd>
                              </div>
                              <div className="proposal-pricing__row">
                                <dt>Phần còn lại 70%</dt>
                                <dd className="chat-numeric">
                                  {formatVnd(latestProposal.remainingAmount)}
                                </dd>
                              </div>
                            </dl>

                            {latestProposal.note ? (
                              <p className="proposal-card__note">
                                Ghi chú từ studio: {latestProposal.note}
                              </p>
                            ) : null}

                            <p className="proposal-card__policy">
                              Lưu ý: Đồng ý khung giờ giúp quản lý studio tạo booking cho bạn. Lịch
                              chụp chỉ được giữ chính thức sau khi hoàn tất thanh toán cọc 30%.
                            </p>

                            {proposalSuccessNotice ? (
                              <div className="chat-banner chat-banner--success" role="status">
                                <span className="chat-banner__icon">
                                  {renderStatusIcon('success')}
                                </span>
                                <p>{proposalSuccessNotice}</p>
                              </div>
                            ) : null}

                            {proposalSubmitError ? (
                              <div className="chat-banner chat-banner--danger" role="alert">
                                <span className="chat-banner__icon">
                                  {renderStatusIcon('danger')}
                                </span>
                                <p>{proposalSubmitError}</p>
                              </div>
                            ) : null}

                            {latestProposal.status === 'PENDING' ? (
                              <div className="proposal-decision">
                                <div
                                  className={`chat-field ${proposalFieldErrors.note ? 'chat-field--error' : ''}`}
                                >
                                  <label htmlFor="proposal-response-note" className="field__label">
                                    Ghi chú phản hồi (không bắt buộc)
                                  </label>
                                  <textarea
                                    id="proposal-response-note"
                                    rows={2}
                                    maxLength={500}
                                    className="field__input chat-textarea"
                                    placeholder="Ví dụ: Mình đồng ý khung giờ 13:00 trang điểm và 14:00 chụp nhé!"
                                    value={proposalNote}
                                    disabled={Boolean(respondingDecision)}
                                    aria-invalid={Boolean(proposalFieldErrors.note)}
                                    aria-describedby={
                                      proposalFieldErrors.note
                                        ? 'proposal-response-note-error'
                                        : 'proposal-response-note-hint'
                                    }
                                    onChange={(e) => {
                                      setProposalNote(e.target.value);
                                      if (proposalFieldErrors.note) {
                                        setProposalFieldErrors((prev) => ({ ...prev, note: '' }));
                                      }
                                    }}
                                  />
                                  {proposalFieldErrors.note ? (
                                    <div
                                      id="proposal-response-note-error"
                                      className="field__error"
                                      role="alert"
                                    >
                                      {renderStatusIcon('danger')}
                                      <span>{proposalFieldErrors.note}</span>
                                    </div>
                                  ) : (
                                    <div id="proposal-response-note-hint" className="field__hint">
                                      Tối đa 500 ký tự. Nếu bỏ trống, hệ thống sẽ gửi câu xác nhận
                                      mặc định.
                                    </div>
                                  )}
                                </div>

                                <div className="proposal-decision__actions">
                                  <Button
                                    type="button"
                                    variant="primary"
                                    disabled={Boolean(respondingDecision)}
                                    onClick={() => handleProposalDecision('ACCEPTED')}
                                  >
                                    {respondingDecision === 'ACCEPTED'
                                      ? 'Đang xác nhận…'
                                      : 'Đồng ý khung giờ này'}
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    disabled={Boolean(respondingDecision)}
                                    onClick={() => handleProposalDecision('DECLINED')}
                                  >
                                    {respondingDecision === 'DECLINED'
                                      ? 'Đang gửi phản hồi…'
                                      : 'Từ chối, chọn giờ khác'}
                                  </Button>
                                </div>
                              </div>
                            ) : null}

                            {latestProposal.status === 'ACCEPTED' &&
                            !activeConversation.bookingId ? (
                              <div className="chat-banner chat-banner--success" role="status">
                                <span className="chat-banner__icon">
                                  {renderStatusIcon('success')}
                                </span>
                                <p>
                                  Bạn đã đồng ý khung giờ này. Quản lý studio đã có thể tạo booking
                                  ở trạng thái Chờ cọc 30%.
                                </p>
                              </div>
                            ) : null}

                            {latestProposal.status === 'DECLINED' ? (
                              <div className="chat-banner chat-banner--warning" role="status">
                                <span className="chat-banner__icon">
                                  {renderStatusIcon('warning')}
                                </span>
                                <p>
                                  Bạn đã từ chối khung giờ này. Hãy nhắn thêm khung giờ phù hợp ở
                                  khung tin nhắn bên dưới để studio đề xuất lại.
                                </p>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <form onSubmit={handleSendReply} noValidate className="chat-composer">
                    {replySubmitError ? (
                      <div className="chat-banner chat-banner--danger" role="alert">
                        <span className="chat-banner__icon">{renderStatusIcon('danger')}</span>
                        <p>{replySubmitError}</p>
                      </div>
                    ) : null}

                    <div
                      className={`chat-composer__box ${replyFieldError ? 'chat-composer__box--error' : ''}`}
                    >
                      <label htmlFor="chat-reply-input" className="chat-composer__label">
                        Nhập tin nhắn…
                      </label>
                      <textarea
                        id="chat-reply-input"
                        rows={2}
                        maxLength={1000}
                        className="chat-composer__input"
                        placeholder="Gửi tin nhắn đến GradStudio…"
                        value={replyContent}
                        disabled={sendingReply}
                        aria-invalid={Boolean(replyFieldError)}
                        aria-describedby={
                          replyFieldError ? 'chat-reply-input-error' : 'chat-reply-input-hint'
                        }
                        onChange={(e) => {
                          setReplyContent(e.target.value);
                          if (replyFieldError) setReplyFieldError('');
                        }}
                      />
                      <button
                        type="submit"
                        className="chat-composer__send"
                        disabled={sendingReply}
                        aria-label={sendingReply ? 'Đang gửi tin nhắn' : 'Gửi tin nhắn'}
                      >
                        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                          <path d="M3 11.5 21 3l-8.5 18-2.2-7.3z" fill="currentColor" />
                        </svg>
                      </button>
                      <div className="chat-composer__bottom">
                        {replyFieldError ? (
                          <div id="chat-reply-input-error" className="field__error" role="alert">
                            {renderStatusIcon('danger')}
                            <span>{replyFieldError}</span>
                          </div>
                        ) : (
                          <div id="chat-reply-input-hint" className="chat-composer__hint">
                            {replyContent.length}/1000 ký tự
                          </div>
                        )}
                        <button
                          type="button"
                          className="chat-composer__tool"
                          onClick={handleJumpToRequestForm}
                          aria-label="Mở form gửi yêu cầu đặt lịch mới"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="22"
                            height="22"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect x="3" y="5" width="16" height="15" rx="2" />
                            <path d="M3 10h16M8 3v4M14 3v4" />
                            <circle cx="18" cy="18" r="4" fill="#fbf8f2" />
                            <path d="M18 16.5V18l1 1" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* G3 New booking request form */}
        <section
          ref={requestSectionRef}
          aria-labelledby="booking-request-heading"
          className="chat-request-section"
        >
          <Card variant="paper" className="chat-request-card">
            <div className="chat-request-card__head">
              <h2 id="booking-request-heading">Gửi yêu cầu đặt lịch chụp mới</h2>
              <p className="chat-request-card__subtitle">
                Chọn loại dịch vụ, ngày giờ bạn mong muốn và dịch vụ kèm theo. Studio sẽ kiểm tra
                trùng lịch và gửi đề xuất phù hợp.
              </p>
            </div>

            {catalogLoading ? <Loading label="Đang tải danh mục dịch vụ chụp…" /> : null}

            {!catalogLoading && catalogError ? (
              <ErrorState
                title="Không thể tải danh mục dịch vụ"
                message={catalogError}
                onRetry={fetchCatalog}
              />
            ) : null}

            {!catalogLoading && !catalogError && services.length === 0 ? (
              <EmptyState
                title="Chưa có dịch vụ khả dụng"
                message="Danh mục dịch vụ chụp hiện đang trống nên chưa thể gửi yêu cầu đặt lịch mới."
                action={
                  <Button variant="secondary" onClick={fetchCatalog}>
                    Tải lại danh mục dịch vụ
                  </Button>
                }
              />
            ) : null}

            {!catalogLoading && !catalogError && services.length > 0 ? (
              <form onSubmit={handleCreateConversation} noValidate className="chat-request-form">
                {reqSuccessNotice ? (
                  <div className="chat-banner chat-banner--success" role="status">
                    <span className="chat-banner__icon">{renderStatusIcon('success')}</span>
                    <p>{reqSuccessNotice}</p>
                  </div>
                ) : null}

                {reqSubmitError ? (
                  <div className="chat-banner chat-banner--danger" role="alert">
                    <span className="chat-banner__icon">{renderStatusIcon('danger')}</span>
                    <p>{reqSubmitError}</p>
                  </div>
                ) : null}

                <div className="chat-request-form__row">
                  <div
                    className={`chat-field ${reqFieldErrors.serviceId ? 'chat-field--error' : ''}`}
                  >
                    <label htmlFor="req-service-id" className="field__label">
                      Dịch vụ chụp
                      <span className="field__required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <select
                      ref={serviceSelectRef}
                      id="req-service-id"
                      name="serviceId"
                      className="field__input"
                      value={reqServiceId}
                      disabled={creatingRequest}
                      aria-invalid={Boolean(reqFieldErrors.serviceId)}
                      aria-describedby={
                        reqFieldErrors.serviceId ? 'req-service-id-error' : undefined
                      }
                      onChange={handleServiceChange}
                    >
                      <option value="">— Chọn dịch vụ chụp —</option>
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.id}>
                          {srv.name} (từ {formatVnd(srv.fromPrice)}
                          {srv.priceUnit === 'per_person' ? '/người' : ''})
                        </option>
                      ))}
                    </select>
                    {reqFieldErrors.serviceId ? (
                      <div id="req-service-id-error" className="field__error" role="alert">
                        {renderStatusIcon('danger')}
                        <span>{reqFieldErrors.serviceId}</span>
                      </div>
                    ) : null}
                  </div>

                  <Field
                    id="req-shoot-type"
                    name="shootType"
                    label="Loại chụp cụ thể"
                    required
                    className="chat-field-full"
                    placeholder="Ví dụ: Tốt nghiệp cá nhân, Kỷ yếu lớp 12A3"
                    value={reqShootType}
                    disabled={creatingRequest}
                    error={reqFieldErrors.shootType}
                    hint="Từ 2 đến 100 ký tự"
                    onChange={(e) => {
                      setReqShootType(e.target.value);
                      setShootTypeTouched(true);
                      if (reqFieldErrors.shootType) {
                        setReqFieldErrors((prev) => ({ ...prev, shootType: '' }));
                      }
                    }}
                  />
                </div>

                <div className="chat-request-form__row">
                  <Field
                    id="req-preferred-date"
                    name="preferredDate"
                    type="date"
                    label="Ngày chụp mong muốn"
                    required
                    className="chat-field-full"
                    value={reqDate}
                    disabled={creatingRequest}
                    error={reqFieldErrors.preferredDate}
                    onChange={(e) => {
                      setReqDate(e.target.value);
                      if (reqFieldErrors.preferredDate) {
                        setReqFieldErrors((prev) => ({ ...prev, preferredDate: '' }));
                      }
                    }}
                  />

                  <Field
                    id="req-preferred-time"
                    name="preferredTime"
                    type="time"
                    label="Khung giờ mong muốn"
                    required
                    className="chat-field-full"
                    value={reqTime}
                    disabled={creatingRequest}
                    error={reqFieldErrors.preferredTime}
                    onChange={(e) => {
                      setReqTime(e.target.value);
                      if (reqFieldErrors.preferredTime) {
                        setReqFieldErrors((prev) => ({ ...prev, preferredTime: '' }));
                      }
                    }}
                  />
                </div>

                <fieldset className="chat-extras-fieldset">
                  <legend className="field__label">Dịch vụ kèm theo (không bắt buộc)</legend>
                  {extras.length === 0 ? (
                    <p className="field__hint">Hiện chưa có dịch vụ kèm theo nào trong danh mục.</p>
                  ) : (
                    <div className="chat-extras-grid">
                      {extras.map((extra) => {
                        const checked = reqExtraIds.includes(extra.id);
                        return (
                          <label
                            key={extra.id}
                            htmlFor={`req-extra-${extra.id}`}
                            className={`chat-extra-option ${checked ? 'chat-extra-option--checked' : ''}`}
                          >
                            <input
                              id={`req-extra-${extra.id}`}
                              type="checkbox"
                              className="chat-extra-option__input"
                              checked={checked}
                              disabled={creatingRequest}
                              onChange={() => handleToggleExtra(extra.id)}
                            />
                            <span className="chat-extra-option__text">
                              <span className="chat-extra-option__name">{extra.name}</span>
                              <span className="chat-extra-option__price chat-numeric">
                                +{formatVnd(extra.price)}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {reqFieldErrors.extraIds ? (
                    <div className="field__error" role="alert">
                      {renderStatusIcon('danger')}
                      <span>{reqFieldErrors.extraIds}</span>
                    </div>
                  ) : null}
                </fieldset>

                <div className={`chat-field ${reqFieldErrors.message ? 'chat-field--error' : ''}`}>
                  <label htmlFor="req-message" className="field__label">
                    Câu hỏi hoặc ghi chú cho studio
                    <span className="field__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    id="req-message"
                    name="message"
                    rows={4}
                    maxLength={1000}
                    className="field__input chat-textarea"
                    placeholder="Ví dụ: Mình muốn hỏi gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?"
                    value={reqMessage}
                    disabled={creatingRequest}
                    aria-invalid={Boolean(reqFieldErrors.message)}
                    aria-describedby={
                      reqFieldErrors.message ? 'req-message-error' : 'req-message-hint'
                    }
                    onChange={(e) => {
                      setReqMessage(e.target.value);
                      if (reqFieldErrors.message) {
                        setReqFieldErrors((prev) => ({ ...prev, message: '' }));
                      }
                    }}
                  />
                  {reqFieldErrors.message ? (
                    <div id="req-message-error" className="field__error" role="alert">
                      {renderStatusIcon('danger')}
                      <span>{reqFieldErrors.message}</span>
                    </div>
                  ) : (
                    <div id="req-message-hint" className="field__hint">
                      {reqMessage.length}/1000 ký tự
                    </div>
                  )}
                </div>

                <div className="chat-request-form__actions">
                  <Button type="submit" variant="primary" disabled={creatingRequest}>
                    {creatingRequest ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu đặt lịch'}
                  </Button>
                </div>
              </form>
            ) : null}
          </Card>
        </section>
      </div>
    </AppShell>
  );
}

export default CustomerChatPage;
