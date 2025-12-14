
import React from 'react';
import { Home, List, Repeat, TrendingUp, Calendar, LogOut, PanelLeftClose, PanelLeftOpen, Trophy, Sun, Moon, CalendarDays } from 'lucide-react';
import { useAuth } from './AuthContext';

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    isDark: boolean;
    toggleTheme: () => void;
    isExpanded: boolean;
    toggleSidebar: () => void;
    themeColor: string;
}

const menuItems = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'extrato', label: 'Extrato', icon: List },
    { id: 'calendario', label: 'Calendário', icon: CalendarDays },
    { id: 'fixos', label: 'Fixos', icon: Repeat },
    { id: 'investimentos', label: 'Metas', icon: TrendingUp },
    { id: 'futuro', label: 'Futuro', icon: Calendar },
    { id: 'conquistas', label: 'Conquistas', icon: Trophy },
];

export const Sidebar = ({ activeTab, setActiveTab, isDark, toggleTheme, isExpanded, toggleSidebar, themeColor }: SidebarProps) => {
    const { logout } = useAuth();

    return (
        <aside
            className={`
                hidden md:flex fixed top-24 left-0 h-[calc(100vh-6rem)] z-40
                flex-col border-r transition-all duration-300 cubic-bezier(0.4, 0, 0.2, 1) overflow-hidden
                ${isExpanded ? 'w-56' : 'w-20'}
                ${isDark ? 'bg-[#09090A] border-white/5' : 'bg-white border-zinc-200'}
            `}
        >
            {/* 1. Toggle Button */}
            <div className={`h-12 flex items-center ${isExpanded ? 'px-4 justify-end' : 'justify-center'}`}>
                <button
                    onClick={toggleSidebar}
                    className={`
                        p-1.5 rounded-lg transition-all duration-200
                        ${isDark ? 'text-zinc-500 hover:text-white hover:bg-white/5' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'}
                    `}
                    title={isExpanded ? "Recolher menu" : "Expandir menu"}
                >
                    {isExpanded ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
                </button>
            </div>

            {/* 2. Navigation */}
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`
                                w-full flex items-center relative group
                                ${isExpanded ? 'px-3 gap-3' : 'justify-center px-0'}
                                py-2.5 rounded-xl transition-all duration-200 font-medium text-sm
                                ${isActive
                                    ? 'bg-opacity-10 text-white shadow-sm'
                                    : (isDark ? 'text-zinc-500 hover:text-white hover:bg-white/5' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100')
                                }
                            `}
                            style={{
                                backgroundColor: isActive ? `${themeColor}15` : '',
                                color: isActive ? themeColor : ''
                            }}
                        >
                            <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className="flex-shrink-0 transition-transform duration-200 group-hover:scale-105" />
                            
                            <span className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0 absolute left-full'}`}>
                                {item.label}
                            </span>

                            {/* Tooltip for collapsed state */}
                            {!isExpanded && (
                                <div className={`
                                    absolute left-[120%] bg-zinc-800 text-white text-[10px] font-bold py-1.5 px-2.5 rounded-md opacity-0 group-hover:opacity-100 
                                    pointer-events-none transition-all duration-200 z-50 whitespace-nowrap shadow-xl translate-x-[-10px] group-hover:translate-x-0
                                `}>
                                    {item.label}
                                </div>
                            )}
                        </button>
                    )
                })}
            </nav>

            {/* 3. Footer Actions */}
            <div className="p-3 space-y-1 mt-auto border-t border-zinc-800/50 bg-inherit">
                {/* Theme Toggle in Footer */}
                <button
                    onClick={toggleTheme}
                    className={`
                        w-full flex items-center 
                        ${isExpanded ? 'justify-start px-3 gap-3' : 'justify-center'}
                        py-2.5 rounded-xl transition-all duration-200 group
                        ${isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'}
                    `}
                >
                        {isDark ? <Sun size={18} className="flex-shrink-0" /> : <Moon size={18} className="flex-shrink-0" />}
                        <span className={`font-medium text-xs whitespace-nowrap overflow-hidden transition-all duration-300 ${isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
                        {isDark ? 'Claro' : 'Escuro'}
                    </span>
                </button>

                <button
                    onClick={logout}
                    className={`
                        w-full flex items-center 
                        ${isExpanded ? 'justify-start px-3 gap-3' : 'justify-center'}
                        py-2.5 rounded-xl transition-all duration-200 group
                        text-red-500/70 hover:text-red-500 hover:bg-red-500/10
                    `}
                >
                    <LogOut size={18} className="flex-shrink-0 transition-transform group-hover:-translate-x-1" />
                    <span className={`font-medium text-xs whitespace-nowrap overflow-hidden transition-all duration-300 ${isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
                        Sair
                    </span>
                </button>
            </div>
            <style>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </aside>
    );
};
