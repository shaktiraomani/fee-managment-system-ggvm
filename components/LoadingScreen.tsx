import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingScreenProps {
    message?: string;
    fullScreen?: boolean;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = "Loading...", fullScreen = true }) => {
    if (fullScreen) {
        return (
            <div className="fixed inset-0 bg-slate-50/90 backdrop-blur-sm flex items-center justify-center flex-col gap-4 z-[100] transition-all duration-300">
                <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center border border-slate-100 animate-in fade-in zoom-in duration-300">
                    <Loader2 className="animate-spin text-blue-600 mb-3" size={48} />
                    <h3 className="text-xl font-bold text-gray-800">Processing</h3>
                    <p className="text-gray-500 font-medium">{message}</p>
                </div>
            </div>
        );
    }

    // Inline / Toast style for background operations
    return (
        <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-lg shadow-xl border border-blue-100 animate-in slide-in-from-bottom-5">
            <Loader2 className="animate-spin text-blue-600" size={20} />
            <span className="text-sm font-semibold text-gray-700">{message}</span>
        </div>
    );
};

export default LoadingScreen;