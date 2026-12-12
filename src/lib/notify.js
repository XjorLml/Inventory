// Toasts with Bitbit's face: happy for success, worried for warnings, sad for
// errors. Same arguments as sonner's toast.success / warning / error.
import { createElement } from "react";
import { toast } from "sonner";
import BitbitMark from "@/components/mascot/BitbitMark";

const face = (mood) => createElement(BitbitMark, { mood, size: 20 });

export const notify = {
  success: (message, options) => toast.success(message, { icon: face("happy"), ...options }),
  warning: (message, options) => toast.warning(message, { icon: face("worried"), ...options }),
  error: (message, options) => toast.error(message, { icon: face("sad"), ...options }),
  info: (message, options) => toast(message, options),
};
