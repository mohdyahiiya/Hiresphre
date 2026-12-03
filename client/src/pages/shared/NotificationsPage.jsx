import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../store/slices/notificationSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, unreadCount, loading } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Notifications</h3>
          <p className="text-muted small mb-0">
            You have {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => dispatch(markAllNotificationsRead())}
          >
            <i className="bi bi-check-all me-1" />
            Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner text="Loading notifications..." />
      ) : items.length === 0 ? (
        <div className="card hs-card p-5 text-center text-muted">
          <i className="bi bi-bell-slash fs-1 mb-2" />
          <h6>No notifications yet</h6>
          <p className="small mb-0">
            Application updates, interview schedules, and moderation alerts appear here.
          </p>
        </div>
      ) : (
        <div className="list-group shadow-sm">
          {items.map((n) => (
            <div
              key={n._id}
              className={`list-group-item d-flex justify-content-between align-items-start gap-3 ${
                !n.isRead ? 'bg-primary-subtle border-start border-4 border-primary' : ''
              }`}
            >
              <div>
                <div className={!n.isRead ? 'fw-semibold' : ''}>{n.message}</div>
                <div className="small text-muted mt-1">
                  <span className="badge bg-light text-dark border me-2">{n.type}</span>
                  {formatDateTime(n.createdAt)}
                </div>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  className="btn btn-sm btn-primary text-nowrap"
                  onClick={() => dispatch(markNotificationRead(n._id))}
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
