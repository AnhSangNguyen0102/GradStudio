import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { EmptyState, ErrorState, LoadingState } from '../../components/StatePanel';
import { Card } from '../../components';
import { apiRequest } from '../../lib/api';
import { PreviewUploadCard, StaffJobCard } from './StaffJobCards';
import './StaffJobsPage.css';

/**
 * G8 Staff job detail, status update & preview upload page (/staff/jobs/:jobId).
 * Reuses StaffJobCard and PreviewUploadCard from StaffJobsPage.
 */
export function StaffJobDetailPage() {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFoundError, setNotFoundError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    document.title = `Chi tiết công việc ${jobId || ''} – GradStudio`;
  }, [jobId]);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setError('');
    setNotFoundError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest(`/api/jobs/${encodeURIComponent(jobId || '')}`)
      .then((res) => {
        if (!active) return;
        setJob(res?.job || null);
      })
      .catch((err) => {
        if (!active) return;
        setJob(null);
        if (err?.status === 404 || err?.status === 403) {
          setNotFoundError(err.message || `Không tìm thấy công việc ${jobId}.`);
        } else {
          setError(err?.message || 'Không thể tải chi tiết công việc.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [jobId, reloadKey]);

  return (
    <AppShell>
      <div className="jobs-layout">
        <section aria-labelledby="staff-job-detail-title">
          <div>
            <Link to="/staff/jobs" className="btn btn--ghost">
              ← Quay lại Công việc của tôi
            </Link>
          </div>
          <h1 id="staff-job-detail-title" className="page-intro__title">
            Chi tiết công việc · {jobId}
          </h1>
          <p className="page-intro__subtitle">
            Xem thời gian, địa điểm, nội dung phụ trách, cập nhật tiến độ và tải ảnh preview lên
            booking.
          </p>
        </section>

        {loading ? (
          <LoadingState message={`Đang tải chi tiết công việc ${jobId}…`} />
        ) : notFoundError ? (
          <Card variant="paper" as="section" aria-labelledby="job-not-found-heading">
            <h2 id="job-not-found-heading">Không tìm thấy công việc {jobId}</h2>
            <p className="page-intro__subtitle">{notFoundError}</p>
            <div className="job-form__actions">
              <Link to="/staff/jobs" className="btn btn--primary">
                Về danh sách công việc
              </Link>
            </div>
          </Card>
        ) : error ? (
          <ErrorState message={error} onRetry={retryLoad} />
        ) : !job ? (
          <EmptyState
            title="Chưa có thông tin công việc"
            message={`Không có dữ liệu chi tiết cho công việc ${jobId}.`}
            action={
              <Link to="/staff/jobs" className="btn btn--primary">
                Về danh sách công việc
              </Link>
            }
          />
        ) : (
          <>
            <section aria-labelledby="job-detail-card-heading">
              <h2 id="job-detail-card-heading">Thông tin công việc &amp; tiến độ</h2>
              <StaffJobCard job={job} onUpdated={(updated) => setJob(updated)} />
            </section>

            <section aria-labelledby="upload-preview-heading">
              <PreviewUploadCard
                fixedBookingId={job.bookingId}
                onUploaded={() =>
                  setJob((prev) =>
                    prev ? { ...prev, previewPhotoCount: (prev.previewPhotoCount || 0) + 1 } : prev,
                  )
                }
              />
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default StaffJobDetailPage;
