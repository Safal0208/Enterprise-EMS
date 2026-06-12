import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchNotifications, markAsRead, markAllAsRead, deleteNotification } from "../../redux/slices/notificationSlice";
import { FaBell, FaCheck, FaTrash, FaCheckDouble } from "react-icons/fa";

const Notifications = () => {
  const dispatch = useDispatch();
  const { notifications, loading } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 1000 }));
  }, [dispatch]);

  const handleMarkAsRead = (id) => {
    dispatch(markAsRead(id)).then(() => {
      dispatch(fetchNotifications({ limit: 1000 }));
    });
  };

  const handleDelete = (id) => {
    dispatch(deleteNotification(id)).then(() => {
      dispatch(fetchNotifications({ limit: 1000 }));
    });
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead()).then(() => {
      dispatch(fetchNotifications({ limit: 1000 }));
    });
  };

  const getNotifId = (n) => n.id || n.notification_id;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Notifications</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Track real-time alerts, leave request notices, and system logs.</p>
        </div>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 border border-blue-100 dark:border-blue-800 rounded-lg shadow-sm transition cursor-pointer"
          >
            <FaCheckDouble size={11} />
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        {notifications.length > 0 ? (
          notifications.map((notif) => {
            const id = getNotifId(notif);
            return (
              <div
                key={id}
                className={`p-5 flex items-start justify-between gap-4 transition-colors hover:bg-slate-50/45 dark:hover:bg-slate-800/30 ${
                  !notif.read ? "bg-blue-50/15 dark:bg-blue-950/10" : ""
                }`}
              >
                <div className="flex gap-4">
                  <div className={`p-2.5 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    !notif.read
                      ? "bg-blue-600/10 text-blue-600 shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                  }`}>
                    <FaBell size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 tracking-wide">{notif.title}</h3>
                      {!notif.read && (
                        <span className="bg-blue-600 text-[8px] uppercase tracking-widest font-extrabold text-white px-1.5 py-0.5 rounded-full">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold mt-1.5 tracking-wide leading-relaxed">
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-2 block">
                      {notif.time || (notif.created_at ? new Date(notif.created_at).toLocaleString() : "Just now")}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  {!notif.read && (
                    <button
                      onClick={() => handleMarkAsRead(id)}
                      className="p-2 text-slate-400 dark:text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded-lg transition-colors cursor-pointer"
                      title="Mark as read"
                    >
                      <FaCheck size={12} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(id)}
                    className="p-2 text-slate-400 dark:text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors cursor-pointer"
                    title="Delete notice"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-10 text-center text-slate-400">
            <FaBell size={36} className="mx-auto text-slate-200 dark:text-slate-800 mb-3" />
            <p className="text-sm font-bold text-slate-500">Inbox is empty</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">We will notify you when something comes up.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;