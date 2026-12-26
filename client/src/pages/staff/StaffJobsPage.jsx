import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { EmptyState, ErrorState, LoadingState } from '../../components/StatePanel';
import { apiRequest } from '../../lib/api';
import { PreviewUploadCard, StaffJobCard } from './StaffJobCards';
import './StaffJobsPage.css';

const JOB_FILTERS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ thực hiện' },
  { value: 'IN_PROGRESS', label: 'Đang thực hiện' },
  { value: 'DONE', label: 'Đã xong' },
];

export default function StaffJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || 'ALL';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [uploadBookingId, setUploadBookingId] = useState('');

  useEffect(() => {
    document.title = 'Công việc của tôi – GradStudio';
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchJobs() {
      try {
        const res = await apiRequest('/api/jobs');
        if (!active) return;
        const list = res?.jobs || [];
        setJobs(list);
        const bookedJob = list.find((j) => j.bookingStatus === 'BOOKED') || list[0];
        if (bookedJob) {
          setUploadBookingId((prev) => prev || bookedJob.bookingId);
        }
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Không thể tải danh sách công việc.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchJobs();

    return () => {
      active = false;
    };
  }, [reloadCount]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }

  function handleFilterChange(next) {
    const params = new URLSearchParams(searchParams);
    if (next === 'ALL') params.delete('status');
    else params.set('status', next);
    setSearchParams(params, { replace: true });
  }

  function handleUploaded(bookingId) {
    setJobs((prev) =>
      prev.map((j) =>
        j.bookingId === bookingId ? { ...j, previewPhotoCount: (j.previewPhotoCount || 0) + 1 } : j,
      ),
    );
  }

  const uniqueBookingIds = [...new Set(jobs.map((j) => j.bookingId))];
  const visibleJobs = statusFilter === 'ALL' ? jobs : jobs.filter((j) => j.status === statusFilter);

  return (
    <AppShell>
      <div className="jobs-layout">
        <section aria-labelledby="staff-jobs-heading">
          <h1 id="staff-jobs-heading" className="page-intro__title">
            Công việc được giao
          </h1>
          <p className="page-intro__subtitle">
            Theo dõi thời gian, địa điểm, nội dung phụ trách, cập nhật tiến độ và tải ảnh preview
            lên booking.
          </p>
        </section>

        {loading ? (
          <LoadingState message="Đang tải danh sách công việc…" />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : (
          <>
            <section aria-labelledby="assigned-jobs-heading">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-12)',
                  marginBottom: 'var(--space-16)',
                }}
              >
                <h2 id="assigned-jobs-heading">Lịch công việc</h2>
                <div
                  className="filter-tabs"
                  role="group"
                  aria-label="Lọc công việc theo trạng thái"
                >
                  {JOB_FILTERS.map((opt) => {
                    const active = statusFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`filter-tab ${active ? 'filter-tab--active' : ''}`}
                        aria-pressed={active}
                        onClick={() => handleFilterChange(opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {visibleJobs.length === 0 ? (
                <EmptyState
                  title="Không có công việc nào"
                  message={
                    jobs.length === 0
                      ? 'Hiện chưa có công việc nào được phân công cho bạn.'
                      : 'Không có công việc khớp bộ lọc hiện tại.'
                  }
                />
              ) : (
                <div className="jobs-grid">
                  {visibleJobs.map((job) => (
                    <StaffJobCard
                      key={job.id}
                      job={job}
                      showDetailLink
                      onUpdated={(updated) =>
                        setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)))
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            <section aria-labelledby="upload-preview-heading">
              <PreviewUploadCard
                bookingIds={uniqueBookingIds}
                selectedBookingId={uploadBookingId}
                onSelectBookingId={setUploadBookingId}
                onUploaded={handleUploaded}
              />
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
