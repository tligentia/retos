
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

/**
 * Error Boundary component to catch JavaScript errors anywhere in the child component tree.
 */
// Fix: Explicitly use Component with generic typing <Props, State> and direct imports to resolve property 'state' and 'props' recognition errors in TypeScript
export class ErrorBoundary extends Component<Props, State> {
    // Fix: Explicitly re-declare props and state as class properties with explicit types to ensure they are correctly recognized by the TypeScript compiler
    public props: Props;
    public state: State = {
        hasError: false,
        error: null
    };

    constructor(props: Props) {
        super(props);
        // Fix: Explicitly initialize props to satisfy TypeScript if generic inheritance recognition fails
        this.props = props;
    }

    public static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log the error to console or error reporting service
        console.error("Uncaught error:", error, errorInfo);
    }

    public render() {
        // Fix: this.state is now correctly inherited and recognized via Component<Props, State>
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-white flex items-center justify-center p-8 font-sans">
                    <div className="max-w-md w-full bg-white border-2 border-red-700 p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(185,28,28,0.15)] text-center animate-in fade-in zoom-in duration-500">
                        <div className="flex justify-center mb-6">
                            <div className="p-4 bg-red-700 rounded-3xl text-white shadow-xl">
                                <AlertCircle size={40} />
                            </div>
                        </div>
                        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-4">
                            Error de Sistema
                        </h1>
                        <p className="text-sm text-gray-600 leading-relaxed mb-8 font-medium">
                            Se ha detectado una anomalía crítica en la interfaz. El núcleo del sistema se ha detenido para proteger los datos.
                        </p>
                        <div className="bg-gray-50 p-4 rounded-2xl mb-8 border border-gray-100 italic text-[10px] font-mono text-gray-400 break-words">
                            {this.state.error?.message || 'Error desconocido'}
                        </div>
                        <button
                            onClick={() => window.location.reload()}
                            className="group w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl active:scale-[0.98]"
                        >
                            Reiniciar Aplicación
                            <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-500" />
                        </button>
                    </div>
                </div>
            );
        }

        // Fix: Explicitly accessing this.props.children which is now inherited correctly from Component<Props, State>
        return this.props.children || null;
    }
}
