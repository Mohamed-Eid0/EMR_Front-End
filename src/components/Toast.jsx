import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import './Toast.css';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

export default function Toast({ id, message, type = 'success', onClose }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLeaving(true), 3500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => onClose(id), 250);
    return () => clearTimeout(timer);
  }, [leaving, id, onClose]);

  const Icon = ICONS[type] || Info;

  return (
    <div className={`toast toast-${type}${leaving ? ' toast-leave' : ''}`} role="status">
      <Icon className="toast-icon" size={20} strokeWidth={2} />
      <span className="toast-message">{message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={() => setLeaving(true)}
        aria-label="Close notification"
      >
        <X size={14} strokeWidth={2} />
      </button>
    </div>
  );
}
