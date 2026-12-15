//src/context/ToastContext.jsx

"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";

import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error(
      "useToast must be used within ToastProvider"
    );
  }

  return context;
};

const toastConfig = {
  success: {
    icon: CheckCircle,
    color: "bg-green-600",
  },

  error: {
    icon: XCircle,
    color: "bg-red-600",
  },

  warning: {
    icon: AlertTriangle,
    color: "bg-amber-500",
  },

  info: {
    icon: Info,
    color: "bg-blue-600",
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = Date.now() + Math.random();

      setToasts((prev) => [
        ...prev,
        { id, message, type },
      ]);

      setTimeout(() => {
        setToasts((prev) =>
          prev.filter((toast) => toast.id !== id)
        );
      }, 3000);
    },
    []
  );

  const removeToast = (id) => {
    setToasts((prev) =>
      prev.filter((toast) => toast.id !== id)
    );
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="fixed top-5 right-5 z-[9999] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-3">
        {toasts.map((toast) => {
          const config =
            toastConfig[toast.type] || toastConfig.info;

          const Icon = config.icon;

          return (
            <div
              key={toast.id}
              className={`${config.color} flex items-center gap-3 rounded-xl px-4 py-3 text-white shadow-xl animate-in slide-in-from-right duration-300`}
            >
              <Icon size={22} className="shrink-0" />

              <p className="flex-1 text-sm font-medium">
                {toast.message}
              </p>

              <button
                onClick={() => removeToast(toast.id)}
                className="shrink-0 rounded-full p-1 transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};