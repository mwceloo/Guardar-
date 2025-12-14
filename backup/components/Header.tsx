
import React from 'react';
import { Eye, EyeOff, LogOut, Sun, Moon } from 'lucide-react';

interface HeaderProps {
    isDark: boolean;
    isPrivacyMode: boolean;
    togglePrivacy: () => void;
    themeColor: string;
    levelName: string;
    onLogout?: () => void;
    toggleTheme?: () => void;
}

export const Header = ({ isDark, isPrivacyMode, togglePrivacy, themeColor, levelName, onLogout, toggleTheme }: HeaderProps) => {
    return (
        <header
            className={`
                fixed top-0 left-0 w-full h-24 z-50 flex items-center justify-between px-4 md:px-8 transition-colors duration-300
                ${isDark ? 'bg-[#09090A] border-b border-white/5' : 'bg-white border-b border-zinc-200'}
            `}
        >
            {/* Left Side - Logo & Level */}
            <div className="flex items-center gap-3 md:gap-6">
                {/* Logo Predominante */}
                <h1 className="text-xl md:text-3xl font-black tracking-tighter transition-colors duration-500" style={{ color: themeColor }}>
                    Guardar<span className={isDark ? 'text-white' : 'text-zinc-900'}>+</span>
                </h1>

                {/* Vertical Divider */}
                <div className={`hidden md:block h-8 w-px ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></div>

                {levelName && (
                    <div className="hidden md:flex items-center animate-[fade-in_0.5s_ease-out]">
                        <div className="px-4 py-2 rounded-full border text-xs font-black uppercase tracking-widest transition-colors shadow-sm duration-500"
                             style={{ borderColor: `${themeColor}40`, color: themeColor, backgroundColor: `${themeColor}10` }}>
                            {levelName}
                        </div>
                    </div>
                )}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-2">
                <button onClick={togglePrivacy} className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center transition-all ${isDark ? 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}`}>
                    {isPrivacyMode ? <EyeOff size={18} className="md:w-5 md:h-5" /> : <Eye size={18} className="md:w-5 md:h-5" />}
                </button>

                {toggleTheme && (
                    <button onClick={toggleTheme} className={`md:hidden w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${isDark ? 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}`}>
                        {isDark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                )}

                {onLogout && (
                    <button onClick={onLogout} className={`md:hidden w-10 h-10 rounded-2xl flex items-center justify-center transition-all bg-red-500/10 text-red-500 hover:bg-red-500/20`}>
                        <LogOut size={18} />
                    </button>
                )}
            </div>
        </header>
    );
};
