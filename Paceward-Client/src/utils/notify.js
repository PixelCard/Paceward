import { toast } from "react-toastify";

const normalizeMessage = (message, fallback) => {
  if (typeof message === "string" && message.trim()) return message;
  return fallback;
};

const TYPE_TO_METHOD = {
  success: "success",
  failed: "warning",
  error: "error",
};

const getDefaultFallback = (type) => {
  if (type === "failed") return "Thao tac that bai.";
  if (type === "error") return "Da xay ra loi.";
  return "Thao tac thanh cong.";
};

const resolveMethod = (type) => TYPE_TO_METHOD[type] || TYPE_TO_METHOD.success;

export const notify = {
  show(message, type = "success", options = {}) {
    const method = resolveMethod(type);
    const fallback = getDefaultFallback(type);
    return toast[method](normalizeMessage(message, fallback), options);
  },
  success(message, options = {}) {
    return notify.show(message, "success", options);
  },
  failed(message, options = {}) {
    return notify.show(message, "failed", options);
  },
  error(message, options = {}) {
    return notify.show(message, "error", options);
  },
  dismiss(id) {
    if (id == null) {
      toast.dismiss();
      return;
    }
    toast.dismiss(id);
  },
};

export default notify;
