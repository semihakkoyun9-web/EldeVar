import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('EldeVarMı Application Error:', error, errorInfo);
  }

  handleReset = () => {
    try {
      // Remove only this app's saved state so a bad/stale record cannot
      // immediately put the application back into the error screen.
      for (let index = localStorage.length - 1; index >= 0; index -= 1) {
        const key = localStorage.key(index);
        if (key?.startsWith('eldevar_')) localStorage.removeItem(key);
      }
    } catch (e) {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-stone-900 font-sans">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DEC8] shadow-lg text-center space-y-4">
            <div className="w-16 h-16 bg-[#FAF3EB] text-[#9E4424] rounded-2xl flex items-center justify-center mx-auto text-2xl font-serif font-black shadow-xs">
              EV
            </div>
            <h1 className="text-xl font-serif font-bold text-stone-900">
              EldeVarmı Yüklenirken Bir Hata Oluştu
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              Önbellekte eski bir veri kalmış olabilir. Sayfayı yenileyerek veya aşağıdaki butona tıklayarak hemen devam edebilirsiniz.
            </p>
            {this.state.error && (
              <details className="text-left rounded-xl bg-stone-50 border border-stone-200 p-3">
                <summary className="text-xs font-semibold text-stone-700 cursor-pointer">
                  Teknik hata ayrıntısı
                </summary>
                <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words text-[11px] text-red-800">
                  {this.state.error.name}: {this.state.error.message}
                  {this.state.error.stack ? `\n${this.state.error.stack}` : ''}
                </pre>
              </details>
            )}
            <button
              onClick={this.handleReset}
              className="w-full py-3 px-5 bg-[#9E4424] hover:bg-[#85361A] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all active:scale-95"
            >
              Verileri Sıfırla ve Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
