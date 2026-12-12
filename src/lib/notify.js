// The app's toasts, in one place. Same arguments as sonner's toast.success /
// warning / error; info is a plain toast. Their Lucide icons, in the status
// colours, are set once on the Toaster (src/components/theme/AppToaster.jsx).
import { toast } from "sonner";

export const notify = {
  success: (...args) => toast.success(...args),
  warning: (...args) => toast.warning(...args),
  error: (...args) => toast.error(...args),
  info: (...args) => toast(...args),
};
