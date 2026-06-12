import React, { useEffect, useState } from "react";
import api from "../../services/api";
import {
  FaBell,
  FaUserPlus,
  FaLaptop,
  FaCalendarCheck,
} from "react-icons/fa";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.log(err);

      setNotifications([
        {
          id: 1,
          type: "employee",
          message: "New employee John Doe added",
          time: "10 mins ago",
        },
        {
          id: 2,
          type: "leave",
          message: "Leave request submitted",
          time: "30 mins ago",
        },
        {
          id: 3,
          type: "asset",
          message: "Laptop assigned to Sarah",
          time: "1 hour ago",
        },
      ]);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "employee":
        return <FaUserPlus />;
      case "asset":
        return <FaLaptop />;
      case "leave":
        return <FaCalendarCheck />;
      default:
        return <FaBell />;
    }
  };

  return (
    <div className="p-6">

      <div className="bg-white rounded-2xl shadow border">

        <div className="p-6 border-b">
          <h1 className="text-3xl font-bold">
            Notifications
          </h1>
        </div>

        <div className="divide-y">

          {notifications.map((notification) => (
            <div
              key={notification.id}
              className="p-5 flex items-center gap-4 hover:bg-slate-50"
            >
              <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
                {getIcon(notification.type)}
              </div>

              <div className="flex-1">
                <p className="font-medium">
                  {notification.message}
                </p>

                <p className="text-sm text-gray-500">
                  {notification.time}
                </p>
              </div>
            </div>
          ))}

        </div>

      </div>

    </div>
  );
};

export default Notifications;