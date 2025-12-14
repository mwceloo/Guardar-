
import React from 'react';
import { Home, List, CalendarDays, TrendingUp, Trophy, Repeat, Calendar } from 'lucide-react';

interface MobileNavProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    themeColor: string;
    isDark: boolean;
}

export const MobileNav = ({ activeTab, setActiveTab, themeColor, isDark }: MobileNavProps) => {
    // Reordered: Inicio is now in the middle (index 3), swapped with Calendario (Agenda)
    const navItems = [
        { id: 'calendario', icon: CalendarDays, label: 'Agenda' },
        { id: 'extrato', icon: List, label: 'Extrato' },
        { id: 'fixos', icon: Repeat, label: 'Fixos' },
        { id: 'inicio', icon: Home, label: 'Início' },
        { id: 'investimentos', icon: TrendingUp, label: 'Metas' },
        { id: 'futuro', icon: Calendar, label: 'Futuro' },
        { id: 'conquistas', icon: Trophy, label: 'Troféus' },
    ];

    return (
        <div className={`
            md:hidden fixed bottom-0 left-0 w-full h-[4.5rem] 
            rounded-t-2xl shadow-[0_-5px_20px_rgba(0,0,0,0.2)] z-[100] 
            flex items-center justify-between px-1
            backdrop-blur-xl border-t transition-all duration-300 
            ${isDark ? 'bg-[#121214]/95 border-white/10' : 'bg-white/95 border-zinc-200'}
        `}>
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`
                            relative flex flex-col items-center justify-center flex-1 h-full
                            transition-all duration-300 pb-1 pt-1
                        `}
                    >
                        <div 
                            className={`
                                mb-0.5 p-1.5 rounded-xl transition-all duration-300
                                ${isActive ? 'scale-100' : 'scale-90'}
                            `}
                            style={{ 
                                backgroundColor: isActive ? `${themeColor}20` : 'transparent',
                                color: isActive ? themeColor : (isDark ? '#71717a' : '#a1a1aa')
                            }}
                        >
                            <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                        </div>
                        
                        <span 
                            className="text-[9px] font-bold tracking-tight uppercase whitespace-nowrap overflow-hidden text-ellipsis max-w-full px-0.5" 
                            style={{ 
                                color: isActive ? themeColor : (isDark ? '#71717a' : '#a1a1aa') 
                            }}
                        >
                            {item.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};
