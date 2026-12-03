import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyInterviews } from '../../store/slices/interviewSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { downloadInterviewICS, getGoogleCalendarUrl } from '../../utils/calendarHelper';

export default function CandidateInterviewsPage() {
  const dispatch = useDispatch();
  const { items: interviews, loading } = useSelector((state) => state.interviews);

  useEffect(() => {
    dispatch(fetchMyInterviews());
  }, [dispatch]);

  if (loading) return <LoadingSpinner text="Loading interviews..." />;

  return (
    <div>
      <h3 className="fw-bold mb-1">My Interview Schedule</h3>
      <p className="text-muted small mb-4">
        View upcoming rounds, meeting links, and add events to your calendar
      </p>

      {interviews.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-calendar-x fs-1 mb-2" />
          <h6>No interviews scheduled yet</h6>
        </div>
      ) : (
        <div className="row g-3">
          {interviews.map((intv) => (
            <div key={intv._id} className="col-md-6">
              <div className="card hs-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h5 className="fw-bold mb-0">{intv.jobId?.title}</h5>
                    <div className="small text-muted">{intv.jobId?.companyId?.name}</div>
                  </div>
                  <StatusBadge status={intv.status} />
                </div>

                <div className="small mb-2">
                  <div>
                    <strong>Round {intv.round}:</strong> {intv.roundTitle}
                  </div>
                  <div>
                    <strong>Date &amp; Time:</strong> {formatDate(intv.date)} at {intv.time}
                  </div>
                  <div>
                    <strong>Mode:</strong> {intv.interviewType}
                  </div>
                  <div>
                    <strong>Interviewer:</strong> {intv.interviewerName}
                  </div>
                  {intv.meetingLink && (
                    <div>
                      <strong>Meeting Link:</strong>{' '}
                      <a href={intv.meetingLink} target="_blank" rel="noreferrer">
                        Join Meeting
                      </a>
                    </div>
                  )}
                  {intv.location && (
                    <div>
                      <strong>Location:</strong> {intv.location}
                    </div>
                  )}
                  {intv.notes && (
                    <div className="text-muted mt-1">
                      <strong>Notes:</strong> {intv.notes}
                    </div>
                  )}
                </div>

                {intv.status !== 'Cancelled' && (
                  <div className="mt-auto pt-2 border-top d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => downloadInterviewICS(intv)}
                    >
                      <i className="bi bi-calendar-plus me-1" />
                      Download .ICS
                    </button>
                    <a
                      href={getGoogleCalendarUrl(intv)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Add to Google Calendar
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
