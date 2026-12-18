import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0C0E] text-[#F4F4F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#181A1F] border border-white/10 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold font-display">Algo salió mal</h2>
            <p className="text-sm text-zinc-400">
              Ha ocurrido un error inesperado al sincronizar tu biblioteca musical.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#1DB954] text-black text-sm font-semibold rounded-lg hover:bg-[#1ED760] transition-colors"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
