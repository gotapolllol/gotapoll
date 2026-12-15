//src/components/chat/ChatHelpers.jsx

import { Check } from "lucide-react";

// WhatsApp message status
export const MessageStatus = ({ status }) => {
  if (status === "send") {
    return <Check size={15} className="text-slate-400" />;
  }

  if (status === "delivered" || status === "read") {
    return (
      <span className="flex items-center -space-x-2">
        <Check
          size={15}
          className={status === "read" ? "text-sky-500" : "text-slate-400"}
        />
        <Check
          size={15}
          className={status === "read" ? "text-sky-500" : "text-slate-400"}
        />
      </span>
    );
  }

  return null;
};

// Common date and time formatter
export const formatMessageDate = (date) => {
  if (!date) return "";

  const messageDate = new Date(date);

  if (isNaN(messageDate.getTime())) return "";

  const today = new Date();

  const startOfDay = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const diffDays = Math.floor(
    (startOfDay(today) - startOfDay(messageDate)) / 86400000
  );

  const time = messageDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (diffDays === 0) return time;

  if (diffDays === 1) return `Yesterday, ${time}`;

  if (diffDays < 7) {
    return `${messageDate.toLocaleDateString("en-US", {
      weekday: "long",
    })}, ${time}`;
  }

  if (diffDays < 14) {
    return `Last ${messageDate.toLocaleDateString("en-US", {
      weekday: "long",
    })}, ${time}`;
  }

  return `${messageDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}, ${time}`;
};