import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorState({
  title = 'Ops! Algo deu errado',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="state-panel state-panel--error" role="alert">
      <div className="state-panel__icon state-panel__icon--error">
        <AlertTriangle size={28} />
      </div>
      <h2 className="state-panel__title">{title}</h2>
      <p className="state-panel__desc">{message}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        <RotateCcw size={16} />
        Tentar novamente
      </button>
    </div>
  );
}
