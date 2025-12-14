
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Briefcase, TrendingUp, TrendingDown, Trash2, AlertCircle, X, Repeat, ArrowRight, List, Lock, LockOpen, CheckCircle2, Trophy, Crown, Star, Shield, Award, Medal, Gem, ChevronLeft, ChevronRight, CalendarDays, Landmark, Book, Car, Diamond } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { Header } from './components/Header';
import { Card, ProgressBar, formatCurrency, ModalRegistrar, ModalCriarMeta, EducationalCard, PrivacyCurrency } from './components/UI';
import { Transaction, Investment, FutureAccount } from './types';
import { AuthProvider, useAuth } from './components/AuthContext';
import { Login } from './components/Login';
import { AdminPanel } from './components/AdminPanel';

// --- GAMIFICATION LOGIC (COLOR SYSTEM) ---

const LEVELS = [
  { value: 100, name: "Primeira Economia", color: "#00FF88", icon: Star },
  { value: 1000, name: "Investidor Iniciante", color: "#FFD700", icon: TrendingUp },
  { value: 5000, name: "Poupador Disciplinado", color: "#00D4FF", icon: Shield },
  { value: 10000, name: "Mestre das Finanças", color: "#FF00FF", icon: Repeat },
  { value: 50000, name: "Milionário", color: "#FF6B35", icon: Crown },
  { value: 100000, name: "Investidor Avançado", color: "#00FFA3", icon: Medal },
  { value: 500000, name: "Economia Máxima", color: "#B24BF3", icon: Trophy },
  { value: 1000000, name: "Sem Dívidas", color: "#00E5FF", icon: Gem },
];

const getThemeColorAndLevel = (patrimonio: number) => {
  // Find the highest level achieved
  const achieved = [...LEVELS].reverse().find(l => patrimonio >= l.value);
  if (achieved) return { color: achieved.color, level: achieved.name };
  
  // DEFAULT INITIAL COLOR (GREEN)
  return { color: '#00FF88', level: 'Iniciante' }; 
};

// Fixed Colors
const EXPENSE_COLORS = ['#ef4444', '#f97316', '#a855f7', '#3b82f6', '#ec4899', '#eab308', '#6366f1'];
const RED_COLOR = "#FF3366";

// --- HELPERS ---

const parseDate = (dateStr: string) => {
    // Parse DD/MM/YY or DD/MM
    if (!dateStr) return new Date(0);
    const parts = dateStr.split('/');
    if (parts.length < 2) return new Date(0);
    
    const d = parseInt(parts[0]);
    const m = parseInt(parts[1]) - 1;
    let y = new Date().getFullYear();
    if (parts[2]) {
        y = parseInt(parts[2]) + 2000;
    }
    return new Date(y, m, d);
}

// --- SUB-SCREENS ---

const TelaCalendario = ({ transacoes, isDark, isPrivacyMode, themeColor }: any) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState<number | null>(null);

    // Helpers for Calendar Logic
    const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

    const daysInMonth = getDaysInMonth(currentDate);
    const startDay = getFirstDayOfMonth(currentDate);

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
        setSelectedDay(null); // Reset selection on month change
    }
    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
        setSelectedDay(null);
    }

    // Get transactions for the current month/view OR recurring fixed transactions
    const getDayTransactions = (day: number) => {
        return transacoes.filter((t: any) => {
            const [tDay, tMonth, tYear] = t.data.split('/');
            const transDay = parseInt(tDay);

            // 1. Must match the day of the month
            if (transDay !== day) return false;

            // 2. Logic for Fixed Expenses (Recorrentes)
            // If it is 'fixo' or 'isFixoBase', it appears every month on that day.
            // We ignore the specific Month/Year of the transaction creation.
            if (t.subTipo === 'fixo' || t.isFixoBase) {
                return true; 
            }

            // 3. Logic for Regular Transactions
            // Must match current Month and Year view
            const transMonthIndex = parseInt(tMonth) - 1;
            
            // Year check: if tYear exists (YY), match it. If not, ignore year (legacy).
            let yearMatch = true;
            if (tYear) {
                const fullYear = parseInt(tYear) < 100 ? 2000 + parseInt(tYear) : parseInt(tYear);
                yearMatch = fullYear === currentDate.getFullYear();
            }

            return transMonthIndex === currentDate.getMonth() && yearMatch;
        });
    };

    const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanksArray = Array.from({ length: startDay }, (_, i) => i);

    const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

    const selectedTransactions = selectedDay ? getDayTransactions(selectedDay) : [];

    return (
        <div className="max-w-4xl mx-auto pb-32 md:pb-24 space-y-5 animate-[fade-in_0.5s_ease-out]">

            {/* Header & Controls Centered */}
            <div className="flex flex-col items-center gap-3">
                <h2 className={`text-2xl md:text-3xl font-black ${isDark ? 'text-white' : 'text-zinc-900'}`}>Calendário</h2>

                <div className={`flex items-center gap-4 px-4 py-2 rounded-full shadow-lg ${isDark ? 'bg-zinc-800' : 'bg-white border border-zinc-200'}`}>
                    <button onClick={prevMonth} className="p-1.5 hover:bg-zinc-700/50 rounded-full transition text-zinc-400 hover:text-white"><ChevronLeft size={20}/></button>
                    <span className="font-black uppercase tracking-widest text-xs w-36 text-center select-none">
                        {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={nextMonth} className="p-1.5 hover:bg-zinc-700/50 rounded-full transition text-zinc-400 hover:text-white"><ChevronRight size={20}/></button>
                </div>
            </div>

            {/* Layout: Stacked Vertical */}
            <div className="flex flex-col gap-5">
                {/* Calendar Grid */}
                <Card isDark={isDark} className="p-4 md:p-5 shadow-2xl">
                    <div className="grid grid-cols-7 mb-4">
                        {weekDays.map((d, i) => (
                            <div key={i} className="text-center text-[10px] font-black text-zinc-500 py-1.5">{d}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                        {blanksArray.map((_, i) => (
                            <div key={`blank-${i}`} className="aspect-square"></div>
                        ))}
                        {daysArray.map((day) => {
                            const dayTrans = getDayTransactions(day);
                            const hasGain = dayTrans.some((t: any) => t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada');
                            const hasExpense = dayTrans.some((t: any) => t.tipoPrincipal === 'gasto' || t.tipoPrincipal === 'saida');
                            const hasInvest = dayTrans.some((t: any) => t.subTipo === 'investimento');
                            const isSelected = selectedDay === day;
                            const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear();

                            return (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDay(day)}
                                    className={`
                                        aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all duration-300
                                        ${isSelected
                                            ? `ring-2 ring-offset-1 ${isDark ? 'ring-offset-[#121214]' : 'ring-offset-white'}`
                                            : 'hover:bg-zinc-500/10'
                                        }
                                        ${isToday ? (isDark ? 'bg-zinc-800' : 'bg-zinc-100') : ''}
                                    `}
                                    style={{ '--tw-ring-color': isSelected ? themeColor : undefined } as React.CSSProperties}
                                >
                                    <span className={`text-xs font-bold ${isToday ? 'text-blue-500' : (isDark ? 'text-zinc-300' : 'text-zinc-700')}`}>{day}</span>

                                    {/* Indicators */}
                                    <div className="flex gap-0.5 mt-1 h-1">
                                        {hasGain && <div className="w-1 h-1 rounded-full shadow-[0_0_4px_rgba(4,211,97,0.5)]" style={{ backgroundColor: themeColor }}></div>}
                                        {hasInvest && <div className="w-1 h-1 rounded-full bg-blue-500 shadow-[0_0_4px_rgba(59,130,246,0.5)]"></div>}
                                        {hasExpense && <div className="w-1 h-1 rounded-full bg-[#FF3366] shadow-[0_0_4px_rgba(239,68,68,0.5)]"></div>}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </Card>

                {/* Details Section */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between px-2">
                        <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                            {selectedDay
                                ? `Dia ${selectedDay} de ${currentDate.toLocaleDateString('pt-BR', { month: 'long' })}`
                                : 'Detalhes do Dia'}
                        </h3>
                        {selectedDay && selectedTransactions.length > 0 && (
                             <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-zinc-800 text-zinc-400">
                                 {selectedTransactions.length} itens
                             </span>
                        )}
                    </div>

                    {!selectedDay ? (
                        <div className={`h-32 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-zinc-500 gap-2 ${isDark ? 'border-zinc-800 bg-zinc-900/20' : 'border-zinc-200 bg-zinc-50'}`}>
                            <CalendarDays size={28} className="opacity-30"/>
                            <p className="text-sm font-medium">Selecione um dia acima</p>
                        </div>
                    ) : selectedTransactions.length === 0 ? (
                        <div className={`p-6 rounded-3xl ${isDark ? 'bg-[#121214]' : 'bg-white'} text-center text-zinc-500 shadow-sm`}>
                            <p className="font-medium text-base">Nenhuma movimentação neste dia.</p>
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {selectedTransactions.map((t: any) => {
                                const isGain = t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada';
                                const isInvest = t.subTipo === 'investimento';
                                // Logic to determine display color
                                const displayColor = isGain ? themeColor : isInvest ? themeColor : RED_COLOR;

                                return (
                                    <Card key={t.id} isDark={isDark} className="flex justify-between items-center py-4 px-5 hover:translate-x-1 transition-transform cursor-default">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2.5 h-2.5 rounded-full ring-4 ring-opacity-20`} style={{ backgroundColor: displayColor, '--tw-ring-color': displayColor } as React.CSSProperties}></div>
                                            <div>
                                                <p className="font-bold text-base">{t.categoria}</p>
                                                <div className="flex items-center gap-2">
                                                   {(t.subTipo === 'fixo' || t.isFixoBase) && (
                                                       <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 flex items-center gap-1">
                                                           <Repeat size={9}/> Fixo
                                                       </span>
                                                   )}
                                                   <p className="text-xs text-zinc-500 uppercase">{t.subTipo === 'fixo' ? '' : t.subTipo || t.tipoPrincipal}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="font-bold text-base" style={{ color: displayColor }}>
                                            {isGain ? '+' : '-'} {formatCurrency(t.valor, isPrivacyMode)}
                                        </span>
                                    </Card>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const TelaConquistas = ({ patrimonioTotal, isDark, isPrivacyMode, themeColor }: any) => {
    return (
        <div className="max-w-5xl mx-auto pb-32 md:pb-24 space-y-6 animate-[fade-in_0.5s_ease-out]">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                <div>
                    <h2 className={`text-3xl md:text-4xl font-black mb-2 ${isDark ? 'text-white' : 'text-zinc-900'}`}>Conquistas</h2>
                    <p className="text-zinc-500 text-lg">Acompanhe sua jornada rumo à liberdade financeira.</p>
                </div>
                <div className="text-right">
                    <p className="text-xs uppercase font-bold text-zinc-500 tracking-wider">Total Investido</p>
                    <p className={`text-3xl font-black ${isDark ? 'text-white' : 'text-zinc-900'}`} style={{ color: themeColor }}>
                        {formatCurrency(patrimonioTotal, isPrivacyMode)}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {LEVELS.map((level, index) => {
                    const isUnlocked = patrimonioTotal >= level.value;
                    const isNext = !isUnlocked && (index === 0 || patrimonioTotal >= LEVELS[index - 1].value);
                    const Icon = level.icon;
                    
                    // Logic for progress on the next level
                    let progress = 0;
                    if (isNext) {
                        const prevValue = index === 0 ? 0 : LEVELS[index - 1].value;
                        const target = level.value - prevValue;
                        const current = patrimonioTotal - prevValue;
                        progress = Math.min(100, Math.max(0, (current / target) * 100));
                    } else if (isUnlocked) {
                        progress = 100;
                    }

                    return (
                        <Card 
                            key={index} 
                            isDark={isDark} 
                            className={`
                                relative overflow-hidden transition-all duration-500 p-6
                                ${isUnlocked ? 'border-l-4' : ''}
                                ${isNext ? 'ring-2 ring-inset' : ''}
                            `}
                            style={{ 
                                borderColor: isUnlocked ? level.color : 'transparent',
                                ringColor: isNext ? level.color : 'transparent',
                                opacity: isUnlocked || isNext ? 1 : 0.4,
                                filter: isUnlocked || isNext ? 'none' : 'grayscale(100%)'
                            }}
                        >
                            <div className="flex items-start justify-between mb-5">
                                <div className={`p-4 rounded-2xl ${isDark ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                                    <Icon size={28} style={{ color: isUnlocked || isNext ? level.color : '#71717a' }} />
                                </div>
                                {isUnlocked ? (
                                    <CheckCircle2 size={28} className="text-[#04D361]" />
                                ) : isNext ? (
                                    <div className="animate-pulse">
                                        <LockOpen size={28} style={{ color: level.color }} />
                                    </div>
                                ) : (
                                    <Lock size={24} className="text-zinc-600" />
                                )}
                            </div>
                            
                            <h3 className={`font-bold text-xl mb-1 ${isDark ? 'text-white' : 'text-zinc-900'}`}>{level.name}</h3>
                            <p className="text-base font-medium text-zinc-500 mb-6">{formatCurrency(level.value, false)}</p>

                            {/* Progress Bar for current/next level */}
                            {(isNext || isUnlocked) && (
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[11px] font-bold uppercase text-zinc-500">
                                        <span style={{color: isNext ? level.color : undefined}}>{isUnlocked ? 'Concluído' : 'Em progresso'}</span>
                                        <span>{Math.round(progress)}%</span>
                                    </div>
                                    <div className="h-3 w-full bg-zinc-800 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full transition-all duration-1000 ease-out rounded-full relative"
                                            style={{ width: `${progress}%`, backgroundColor: level.color }}
                                        >
                                            {isNext && <div className="absolute top-0 right-0 bottom-0 w-2 bg-white/50 animate-pulse"></div>}
                                        </div>
                                    </div>
                                    {isNext && (
                                        <p className="text-[11px] text-zinc-500 pt-1">
                                            Falta {formatCurrency(level.value - patrimonioTotal, isPrivacyMode)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

// --- DASHBOARD COMPONENTS ---

const GraficoDonutSVG = ({ transacoes, isDark, isPrivacyMode, onVerTudo, themeColor }: any) => {
  // Filtrar apenas gastos REAIS (Excluindo Investimentos/Saídas de Aporte)
  const gastos = transacoes.filter((t: any) => 
    (t.tipoPrincipal === 'gasto' || t.tipoPrincipal === 'saida') && t.subTipo !== 'investimento'
  );
  
  // Agrupar por categoria
  const categorias = gastos.reduce((acc: any, curr: any) => {
    let categoriaKey = curr.categoria;
    if (curr.subTipo === 'fixo') {
      categoriaKey = `Fixo: ${curr.categoria}`;
    } else if (curr.subTipo === 'parcelado') {
      categoriaKey = `Parcelado: ${curr.categoria} (${curr.parcelaAtual}/${curr.parcelasTotal})`;
    }
    
    acc[categoriaKey] = (acc[categoriaKey] || 0) + Number(curr.valor);
    return acc;
  }, {});
  
  const total = Object.values(categorias).reduce((a: any, b: any) => a + b, 0) as number;
  
  let accumulatedPercent = 0;
  // Mapear e ordenar do maior para o menor
  const dataChart = Object.keys(categorias)
    .map((cat, index) => {
      const value = categorias[cat];
      const percent = total > 0 ? value / total : 0;
      return { label: cat, value, percent, color: EXPENSE_COLORS[index % EXPENSE_COLORS.length] };
    })
    .sort((a, b) => b.value - a.value);

  const chartSlices = dataChart.map(item => {
      const start = accumulatedPercent;
      accumulatedPercent += item.percent;
      return { ...item, startPercent: start };
  });

  const top4 = dataChart.slice(0, 4);

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className={`mt-6 rounded-[2.5rem] p-8 md:p-10 ${isDark ? 'bg-[#121214]' : 'bg-zinc-50 border border-zinc-200'}`}>
      
      <div className="flex flex-col md:flex-row items-center gap-10 mb-8">
        {/* Gráfico */}
        <div className="relative w-[60%] md:w-[40%] max-w-[300px]">
           {total > 0 ? (
             <svg viewBox="-1 -1 2 2" className="w-full rotate-[-90deg]">
                {chartSlices.map((slice, i) => {
                  const start = getCoordinatesForPercent(slice.startPercent);
                  const end = getCoordinatesForPercent(slice.startPercent + slice.percent);
                  const largeArcFlag = slice.percent > 0.5 ? 1 : 0;
                  const pathData = slice.percent >= 0.999 
                     ? `M 1 0 A 1 1 0 1 1 -1 0 A 1 1 0 1 1 1 0`
                     : `M ${start[0]} ${start[1]} A 1 1 0 ${largeArcFlag} 1 ${end[0]} ${end[1]} L 0 0`;
                  
                  return (
                    <path key={i} d={pathData} fill={slice.color} stroke={isDark ? '#121214' : '#fafafa'} strokeWidth="0.02" />
                  );
                })}
                <circle cx="0" cy="0" r="0.75" fill={isDark ? '#121214' : '#fafafa'} />
             </svg>
           ) : (
             <div className="w-full aspect-square rounded-full border-4 border-zinc-800 flex items-center justify-center text-sm text-zinc-600 font-medium">Sem dados</div>
           )}
        </div>

        {/* Legenda Lateral */}
        <div className="w-full md:w-[60%] pl-2 flex flex-col justify-center">
           <div className="mb-6 text-left">
              <span className={`text-xs md:text-sm font-bold uppercase tracking-widest block mb-2 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>Total de Despesas</span>
              <p className="text-4xl md:text-5xl font-black leading-none text-red-500">
                 <PrivacyCurrency value={total} isPrivate={isPrivacyMode} />
              </p>
           </div>
           
           <div className="space-y-4">
              {top4.map((item, idx) => (
                 <div key={idx} className="flex flex-col">
                    <div className="flex items-center gap-3 mb-1">
                       <div className="w-3 h-3 rounded-full shadow-[0_0_5px_rgba(0,0,0,0.3)]" style={{ backgroundColor: item.color }}></div>
                       <span className={`text-xs font-bold uppercase truncate tracking-wide ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>
                          {item.label}
                       </span>
                    </div>
                    <span className={`text-lg font-bold pl-6 ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                       <PrivacyCurrency value={item.value} isPrivate={isPrivacyMode} />
                    </span>
                 </div>
              ))}
           </div>
        </div>
      </div>

      {/* Botão Ver Tudo */}
      <div className="flex justify-between items-center mb-6 pt-6 border-t border-dashed border-zinc-800/50">
         <h3 className={`font-bold text-xl ${isDark ? 'text-white' : 'text-zinc-800'}`}>Últimos Lançamentos</h3>
         <button onClick={onVerTudo} className="text-base font-bold hover:underline cursor-pointer bg-transparent border-none" style={{ color: themeColor }}>Ver Extrato Completo</button>
      </div>

      {/* Lista Resumida (4 itens) */}
      <div className="space-y-4">
         {gastos.slice(0, 4).map((item: any, idx: number) => {
            const color = EXPENSE_COLORS[idx % EXPENSE_COLORS.length];
            let detalhe = item.subTipo === 'fixo' ? 'Fixo' : item.subTipo === 'parcelado' ? `Parcelado (${item.parcelaAtual}/${item.parcelasTotal})` : 'Geral';

            return (
              <div key={`list-${item.id}`} className="flex justify-between items-center py-4 border-b border-dashed border-zinc-800/50 last:border-0">
                 <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></div>
                    <div>
                       <p className={`text-base font-bold ${isDark ? 'text-zinc-200' : 'text-zinc-700'}`}>{item.categoria}</p>
                       <p className="text-xs text-zinc-500 mt-0.5">{item.data} • {detalhe}</p>
                    </div>
                 </div>
                 <div className="text-right">
                    <span className="font-bold text-lg text-red-500">
                      - <PrivacyCurrency value={item.valor} isPrivate={isPrivacyMode} />
                    </span>
                 </div>
              </div>
            );
         })}
      </div>
    </div>
  );
};

const TelaInicio = ({ transacoes, investimentos, futuro, isDark, isPrivacyMode, onAbrirInvestir, onVerTudo, themeColor, levelName }: any) => {
  const totalGanhos = transacoes.filter((t: any) => t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada').reduce((acc: number, cur: any) => acc + Number(cur.valor), 0);
  
  const totalGastos = transacoes.filter((t: any) => 
    (t.tipoPrincipal === 'gasto' || t.tipoPrincipal === 'saida') && t.subTipo !== 'investimento'
  ).reduce((acc: number, cur: any) => acc + Number(cur.valor), 0);
  
  const totalInvestido = investimentos.reduce((acc: number, i: any) => acc + i.atual, 0);
  const totalFuturo = futuro.reduce((acc: number, i: any) => acc + i.guardado, 0);
  
  // Saídas de investimento diminuem o saldo livre
  const saidasInvestimento = transacoes.filter((t: any) => t.subTipo === 'investimento').reduce((acc: number, cur: any) => acc + Number(cur.valor), 0);
  
  const saldo = totalGanhos - totalGastos - saidasInvestimento;
  const isNegativo = saldo < 0;
  const patrimonioTotal = (saldo > 0 ? saldo : 0) + totalInvestido + totalFuturo;

  // Use the dynamic themeColor unless negative
  const balanceColor = isNegativo ? RED_COLOR : themeColor;

  return (
    <div className="space-y-6 pb-32 animate-fade-in max-w-7xl mx-auto w-full pt-4 md:pt-8 px-4 md:px-0">
      
      {/* 1. Saldo Atual (Full Width) */}
      <div
        className={`w-full p-6 md:p-12 rounded-3xl relative overflow-hidden transition-all duration-500 border shadow-2xl ${isDark ? '' : 'bg-gradient-to-br from-zinc-100 to-zinc-50'}`}
        style={{
            background: isDark ? 'linear-gradient(135deg, #1A1A1A 0%, #0D0D0D 100%)' : '',
            borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
            boxShadow: `0 0 40px ${isNegativo ? RED_COLOR : themeColor}20` // Dynamic Glow
        }}
      >
        <div className="relative z-10 flex flex-col items-center justify-center py-2 md:py-4">
            <h2 className={`text-sm md:text-xl font-bold mb-2 uppercase tracking-widest ${isDark ? 'text-white/60' : 'text-zinc-600'}`}>Saldo Atual</h2>

            <h1
                className="text-3xl sm:text-4xl md:text-7xl lg:text-8xl font-black tracking-tight mb-2 md:mb-3 transition-colors duration-500 break-all text-center px-2"
                style={{ color: balanceColor }}
            >
                <PrivacyCurrency value={saldo} isPrivate={isPrivacyMode} />
            </h1>

            <p className={`text-xs md:text-sm font-medium tracking-wide ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>Receitas - Despesas</p>
        </div>
      </div>

      {/* 2. Investido & Patrimônio (Grid 2 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
         {/* Total Investido */}
         <div className={`p-6 md:p-8 rounded-2xl flex flex-col items-start gap-3 shadow-lg transition-colors overflow-hidden ${isDark ? 'bg-[#1A1A1A] hover:bg-[#202020]' : 'bg-white hover:bg-zinc-50 border border-zinc-200'}`}>
            <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                <TrendingUp size={24} className="md:w-7 md:h-7 transition-colors duration-500" style={{ color: themeColor }} />
            </div>
            <div className="w-full">
                <p className={`text-xs md:text-base font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-white/60' : 'text-zinc-600'}`}>Total Investido</p>
                <p className="text-2xl md:text-4xl font-black transition-colors duration-500 break-all" style={{ color: themeColor }}>
                    <PrivacyCurrency value={totalInvestido} isPrivate={isPrivacyMode} />
                </p>
            </div>
         </div>

         {/* Patrimônio Total */}
         <div className={`p-6 md:p-8 rounded-2xl flex flex-col items-start gap-3 shadow-lg transition-colors overflow-hidden ${isDark ? 'bg-[#1A1A1A] hover:bg-[#202020]' : 'bg-white hover:bg-zinc-50 border border-zinc-200'}`}>
            <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                <Diamond size={24} className="md:w-7 md:h-7 transition-colors duration-500" style={{ color: themeColor }} />
            </div>
            <div className="w-full">
                <p className={`text-xs md:text-base font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-white/60' : 'text-zinc-600'}`}>Patrimônio Total</p>
                <p className="text-2xl md:text-4xl font-black transition-colors duration-500 break-all" style={{ color: themeColor }}>
                    <PrivacyCurrency value={patrimonioTotal} isPrivate={isPrivacyMode} />
                </p>
            </div>
         </div>
      </div>

      {/* 3. Ganhos & Despesas (Grid 2 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
         {/* Ganhos (Antigo Receitas) */}
         <div
            className={`p-6 md:p-8 rounded-2xl shadow-lg border-l-[6px] flex flex-col gap-4 relative overflow-hidden transition-all duration-500 ${isDark ? 'bg-[#1A1A1A]' : 'bg-white border border-zinc-200'}`}
            style={{ borderLeftColor: themeColor }}
         >
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                        <ArrowRight size={18} className="rotate-[-45deg] transition-colors duration-500" style={{ color: themeColor }} />
                    </div>
                    <span className={`text-base md:text-xl font-bold ${isDark ? 'text-white' : 'text-zinc-900'}`}>Ganhos</span>
                </div>
                <TrendingUp size={20} className="md:w-6 md:h-6 opacity-50 transition-colors duration-500" style={{ color: themeColor }} />
            </div>
            <div className="w-full">
                <p className="text-2xl md:text-4xl font-black transition-colors duration-500 break-all" style={{ color: themeColor }}>
                    <PrivacyCurrency value={totalGanhos} isPrivate={isPrivacyMode} />
                </p>
                <p className="text-xs text-zinc-500 uppercase tracking-wider font-bold mt-2">Total registrado</p>
            </div>
         </div>

         {/* Despesas (SEMPRE VERMELHO) */}
         <div
            className={`p-6 md:p-8 rounded-2xl shadow-lg border-l-[6px] flex flex-col gap-4 relative overflow-hidden ${isDark ? 'bg-[#1A1A1A]' : 'bg-white border border-zinc-200'}`}
            style={{ borderLeftColor: RED_COLOR }}
         >
             <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                        <ArrowRight size={18} className="rotate-[45deg]" color={RED_COLOR} />
                    </div>
                    <span className={`text-base md:text-xl font-bold ${isDark ? 'text-white' : 'text-zinc-900'}`}>Despesas</span>
                </div>
                <TrendingDown size={20} className="md:w-6 md:h-6 opacity-50" color={RED_COLOR} />
            </div>
            <div className="w-full">
                <p className="text-2xl md:text-4xl font-black break-all" style={{ color: RED_COLOR }}>
                    <PrivacyCurrency value={totalGastos} isPrivate={isPrivacyMode} />
                </p>
                <p className="text-xs text-zinc-500 uppercase tracking-wider font-bold mt-2">Total registrado</p>
            </div>
         </div>
      </div>

      {/* 4. Gráfico e Detalhamento (EXISTING - DO NOT MODIFY COLORS) */}
      <GraficoDonutSVG transacoes={transacoes} isDark={isDark} isPrivacyMode={isPrivacyMode} onVerTudo={onVerTudo} themeColor={themeColor} />
    </div>
  );
};

const TelaExtrato = ({ transacoes, isDark, isPrivacyMode, handleDelete, themeColor }: any) => {
    const [filtro, setFiltro] = useState<'todos' | 'entrada' | 'saida'>('todos');

    const filteredTransactions = useMemo(() => {
        return transacoes.filter((t: any) => {
            if (filtro === 'entrada') return t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada';
            if (filtro === 'saida') return t.tipoPrincipal === 'gasto' || t.tipoPrincipal === 'saida' || t.tipoPrincipal === 'investimento';
            return true;
        }).sort((a: any, b: any) => b.id - a.id);
    }, [transacoes, filtro]);

    return (
        <div className="max-w-5xl mx-auto pb-32 md:pb-24 space-y-6 animate-[fade-in_0.5s_ease-out]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className={`text-3xl md:text-4xl font-black ${isDark ? 'text-white' : 'text-zinc-900'}`}>Extrato</h2>
                
                {/* Tabs */}
                <div className={`p-1.5 rounded-xl flex ${isDark ? 'bg-zinc-800/50' : 'bg-zinc-200'}`}>
                    <button 
                        onClick={() => setFiltro('todos')}
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${filtro === 'todos' ? (isDark ? 'bg-zinc-700 text-white shadow' : 'bg-white text-zinc-900 shadow') : 'text-zinc-500 hover:text-zinc-900'}`}
                    >
                        Todos
                    </button>
                    <button 
                        onClick={() => setFiltro('entrada')}
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${filtro === 'entrada' ? 'bg-[#04D361]/20 text-[#04D361]' : 'text-zinc-500 hover:text-zinc-900'}`}
                    >
                        Entradas
                    </button>
                    <button 
                        onClick={() => setFiltro('saida')}
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${filtro === 'saida' ? 'bg-red-500/20 text-red-500' : 'text-zinc-500 hover:text-zinc-900'}`}
                    >
                        Saídas
                    </button>
                </div>
            </div>

            {filteredTransactions.length === 0 ? (
                <div className="py-12 text-center text-zinc-500">
                    <List size={48} className="mx-auto mb-3 opacity-50" />
                    <p className="text-lg">Nenhuma transação encontrada.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredTransactions.map((t: any) => {
                        const isGain = t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada';
                        return (
                        <Card key={t.id} isDark={isDark} className="flex justify-between items-center py-5 px-6 bg-[#242424] border-0" noPadding>
                            <div className="flex gap-4 items-center">
                                <div>
                                    <p className="font-bold text-white text-lg">{t.categoria}</p>
                                    <p className="text-sm text-[#b8b8b8] flex items-center gap-1 mt-1 font-normal tracking-wide">
                                        {t.data} • <span className="uppercase">{t.subTipo || 'Geral'}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`font-bold text-lg ${isGain ? 'text-[#04D361]' : 'text-[#ef4444]'}`} style={{ color: isGain ? themeColor : undefined }}>
                                    {isGain ? '+' : '-'} {formatCurrency(t.valor, isPrivacyMode)}
                                </span>
                                <button onClick={() => handleDelete(t.id, 'transacao')} className="p-2 rounded-lg text-zinc-600 hover:text-red-500 transition-colors"><Trash2 size={20}/></button>
                            </div>
                        </Card>
                    )})}
                </div>
            )}
        </div>
    );
};

// --- MAIN APP COMPONENT ---

const MainApp = () => {
  const { user, logout } = useAuth();
  
  if (!user) {
      return <Login />;
  }
  
  if (user.isAdmin) {
      return <AdminPanel />;
  }

  // Regular User App Logic
  return <UserApp />;
};

const UserApp = () => {
    const { user, logout } = useAuth(); // Get current user
    const [activeTab, setActiveTab] = useState('inicio');
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
    const [isDark, setIsDark] = useState(true);
    const [isPrivacyMode, setIsPrivacyMode] = useState(true); // Default to Closed Eye
    const [notificacoes, setNotificacoes] = useState<string[]>([]);
    
    // --- DATA STATES (Empty initially, loaded from user) ---
    const [transacoes, setTransacoes] = useState<Transaction[]>([]);
    const [investimentos, setInvestimentos] = useState<Investment[]>([]);
    const [futuro, setFuturo] = useState<FutureAccount[]>([]);
    const [dismissedExamples, setDismissedExamples] = useState<string[]>([]);

    // Load Data Effect
    useEffect(() => {
        if (!user) return;
        const storedData = localStorage.getItem(`guardar_data_${user.id}`);
        const storedDismissed = localStorage.getItem(`guardar_dismissed_${user.id}`);
        if (storedData) {
            const data = JSON.parse(storedData);
            setTransacoes(data.transacoes || []);
            setInvestimentos(data.investimentos || []);
            setFuturo(data.futuro || []);
        } else {
            setTransacoes([]);
            setInvestimentos([]);
            setFuturo([]);
        }

        if (storedDismissed) {
            setDismissedExamples(JSON.parse(storedDismissed));
        } else {
            setDismissedExamples([]);
        }
    }, [user]);

    // Save Data Effect
    useEffect(() => {
        if (!user) return;
        const dataToSave = {
            transacoes,
            investimentos,
            futuro
        };
        localStorage.setItem(`guardar_data_${user.id}`, JSON.stringify(dataToSave));
    }, [transacoes, investimentos, futuro, user]);

    useEffect(() => {
        if (!user) return;
        localStorage.setItem(`guardar_dismissed_${user.id}`, JSON.stringify(dismissedExamples));
    }, [dismissedExamples, user]);

    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showNovaMetaModal, setShowNovaMetaModal] = useState<boolean | 'investimento' | 'futuro'>(false);
    const [prefillMeta, setPrefillMeta] = useState<any>(null); // State for Create from Example
    const [showVerTudoModal, setShowVerTudoModal] = useState(false);

    // --- CALCULATIONS ---
    const patrimonioTotal = useMemo(() => {
        const totalInvestido = investimentos.reduce((acc, i) => acc + i.atual, 0);
        const totalFuturo = futuro.reduce((acc, i) => acc + i.guardado, 0);
        return totalInvestido + totalFuturo;
    }, [investimentos, futuro]);
    
    const { color: themeColor, level: levelName } = getThemeColorAndLevel(patrimonioTotal);

    const saldoAtual = useMemo(() => {
        const ganhos = transacoes.filter(t => t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada').reduce((acc, cur) => acc + Number(cur.valor), 0);
        const gastos = transacoes.filter(t => t.tipoPrincipal === 'gasto' || t.tipoPrincipal === 'saida').reduce((acc, cur) => acc + Number(cur.valor), 0);
        return ganhos - gastos;
    }, [transacoes]);

    const handleRegistrar = (dados: any) => {
        const valorNum = parseFloat(dados.valor);
        if (dados.tipoPrincipal === 'investir') {
        if (!dados.alvoId) return;
        const isInvestimento = investimentos.some(i => i.id === dados.alvoId);
        const setLista = isInvestimento ? setInvestimentos : setFuturo;
        const lista = isInvestimento ? investimentos : futuro;
        
        setLista(lista.map(item => {
            if (item.id === dados.alvoId) {
                const keyValor = isInvestimento ? 'atual' : 'guardado';
                const novoValor = (item as any)[keyValor] + valorNum;
                return { ...item, [keyValor]: novoValor };
            }
            return item;
        }));
        setTransacoes(prev => [{ id: Date.now(), categoria: dados.nome, valor: valorNum, data: dados.data, tipoPrincipal: 'saida', subTipo: 'investimento' }, ...prev]);
        setNotificacoes(prev => [`Novo aporte de ${formatCurrency(valorNum, false)} em ${dados.nome}`, ...prev]);
        } else {
        setTransacoes(prev => [{ id: Date.now(), categoria: dados.nome, valor: valorNum, data: dados.data, tipoPrincipal: dados.tipoPrincipal, subTipo: dados.subTipo, parcelaAtual: dados.parcelaAtual, parcelasTotal: dados.parcelasTotal, isFixoBase: dados.subTipo === 'fixo' }, ...prev]);
        }
    };

    const handleDelete = (id: number, type: 'fixo' | 'investimento' | 'futuro' | 'transacao') => {
        if (!window.confirm("Remover este item?")) return;
        if (type === 'transacao') setTransacoes(p => p.filter(t => t.id !== id));
        if (type === 'fixo') setTransacoes(p => p.filter(t => t.id !== id && t.originalFixoId !== id));
        if (type === 'investimento') setInvestimentos(p => p.filter(i => i.id !== id));
        if (type === 'futuro') setFuturo(p => p.filter(i => i.id !== id));
    }

    const dismissExample = (id: string) => {
        if(window.confirm("Remover Exemplo?\n\nVocê não quer usar este exemplo? Ele será removido da sua lista.")) {
            setDismissedExamples(prev => [...prev, id]);
        }
    };

    const handleNovoRegistroClick = () => {
        setShowRegisterModal(true);
    };

    // --- RENDER CONTENT ---
    const renderContent = () => {
        switch (activeTab) {
        case 'inicio': 
            return <TelaInicio 
                transacoes={transacoes} 
                investimentos={investimentos} 
                futuro={futuro} 
                isDark={isDark} 
                isPrivacyMode={isPrivacyMode} 
                onAbrirInvestir={() => setShowRegisterModal(true)} 
                onVerTudo={() => setShowVerTudoModal(true)}
                themeColor={themeColor} 
                levelName={levelName}
            />;
        case 'extrato':
            return <TelaExtrato transacoes={transacoes} isDark={isDark} isPrivacyMode={isPrivacyMode} handleDelete={handleDelete} themeColor={themeColor} />;
        case 'calendario':
            return <TelaCalendario transacoes={transacoes} isDark={isDark} isPrivacyMode={isPrivacyMode} themeColor={themeColor} />;
        case 'conquistas':
            return <TelaConquistas patrimonioTotal={patrimonioTotal} isDark={isDark} isPrivacyMode={isPrivacyMode} themeColor={themeColor} />;
        case 'fixos':
            const fixos = transacoes.filter(t => t.subTipo === 'fixo');
            return (
                <div className="max-w-5xl mx-auto pb-32 md:pb-24 space-y-4 animate-[fade-in_0.5s_ease-out]">
                    <h2 className={`text-3xl md:text-4xl font-black ${isDark ? 'text-white' : 'text-zinc-900'}`}>Fixos Mensais</h2>
                    {fixos.length === 0 && <p className="text-zinc-500">Nenhum fixo cadastrado.</p>}
                    {fixos.map(t => (
                        <Card key={t.id} isDark={isDark} className="flex justify-between items-center">
                            <div className="flex gap-3 items-center">
                                <div className="p-2 rounded bg-blue-500/10 text-blue-500"><Repeat size={20}/></div>
                                <span className="font-bold">{t.categoria}</span>
                            </div>
                            <div className="flex gap-4 items-center">
                                <span className="font-bold">{formatCurrency(t.valor, isPrivacyMode)}</span>
                                <button onClick={() => handleDelete(t.id, 'fixo')} className="text-zinc-500 hover:text-red-500"><Trash2 size={18}/></button>
                            </div>
                        </Card>
                    ))}
                </div>
            )
        case 'investimentos':
            return (
                <div className="max-w-5xl mx-auto pb-32 md:pb-24 space-y-4 animate-[fade-in_0.5s_ease-out]">
                    <div className="flex justify-between items-end">
                        <h2 className={`text-3xl md:text-4xl font-black ${isDark ? 'text-white' : 'text-zinc-900'}`}>Investimentos</h2>
                        <button onClick={() => { setPrefillMeta(null); setShowNovaMetaModal('investimento'); }} className="text-sm font-bold bg-violet-600 hover:bg-violet-500 text-white px-5 py-3 rounded-xl transition-colors">+ Nova Meta</button>
                    </div>

                    {/* EDUCATIONAL EXAMPLES */}
                    <div className="space-y-4">
                        {!dismissedExamples.includes('tesouro') && (
                            <EducationalCard 
                                title="Tesouro Direto Selic"
                                subtitle="Seu primeiro investimento seguro"
                                icon={Landmark}
                                color="#0ea5e9"
                                isDark={isDark}
                                details={
                                    <div>
                                        <h4 className="font-bold mb-2">💰 TESOURO DIRETO SELIC</h4>
                                        <p className="mb-2">Você empresta dinheiro para o governo brasileiro e ele te paga juros. É tipo uma poupança, mas que rende MUITO mais!</p>
                                        <div className="bg-zinc-800/50 p-3 rounded-lg text-xs space-y-1 mb-2">
                                            <p>✓ Garantido pelo governo federal</p>
                                            <p>✓ Melhor que a poupança</p>
                                            <p>✓ Liquidez diária (tira quando quiser)</p>
                                        </div>
                                        <p className="text-xs text-zinc-400">Exemplo Prático: Meta R$ 3.000 em 1 ano (Aporte R$ 230/mês)</p>
                                    </div>
                                }
                                actionLabel="Criar Esta Meta"
                                onAction={() => { 
                                    setPrefillMeta({title: 'Tesouro Selic', valor: '3000', desc: 'Reserva de emergência segura'}); 
                                    setShowNovaMetaModal('investimento');
                                    // We dismiss it after creation in the modal callback logic (implemented via setDismissedExamples inside onConfirm wrapper below)
                                }}
                            >
                                <button onClick={(e) => {e.stopPropagation(); dismissExample('tesouro')}} className="absolute top-4 right-12 text-zinc-500 hover:text-red-500"><Trash2 size={18}/></button>
                            </EducationalCard>
                        )}

                        {!dismissedExamples.includes('acoes') && (
                             <EducationalCard 
                                title="Ações - Empresas Brasileiras"
                                subtitle="Seja sócio de grandes empresas"
                                icon={TrendingUp}
                                color="#8b5cf6"
                                isDark={isDark}
                                details={
                                    <div>
                                        <h4 className="font-bold mb-2">📊 AÇÕES NA BOLSA</h4>
                                        <p className="mb-2">Comprar ações é virar "dono" de um pedacinho de empresas como Petrobras, Itaú, etc.</p>
                                        <div className="bg-zinc-800/50 p-3 rounded-lg text-xs space-y-1 mb-2">
                                            <p>• Se a empresa cresce, suas ações valem mais</p>
                                            <p>• Algumas pagam dividendos (lucros)</p>
                                            <p className="text-yellow-500">⚠️ Risco Médio/Alto: Valor sobe e desce</p>
                                        </div>
                                        <p className="text-xs text-zinc-400">Exemplo: Comprar 10 ações do Itaú a R$ 25</p>
                                    </div>
                                }
                                actionLabel="Criar Esta Meta"
                                onAction={() => { 
                                    setPrefillMeta({title: 'Carteira de Ações', valor: '5000', desc: 'Foco no longo prazo (5+ anos)'}); 
                                    setShowNovaMetaModal('investimento'); 
                                }}
                            >
                                <button onClick={(e) => {e.stopPropagation(); dismissExample('acoes')}} className="absolute top-4 right-12 text-zinc-500 hover:text-red-500"><Trash2 size={18}/></button>
                            </EducationalCard>
                        )}
                    </div>

                    <div className="border-t border-zinc-800 my-6"></div>

                    <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Meus Investimentos</h3>

                    {/* USER LIST */}
                    {investimentos.length === 0 && <p className="text-zinc-600 italic text-sm">Nenhuma meta criada ainda.</p>}
                    {investimentos.map(i => (
                        <Card key={i.id} isDark={isDark} className="space-y-3 bg-[#242424] border-zinc-800">
                            <div className="flex justify-between">
                                <span className="font-bold text-lg text-white">{i.nome}</span>
                                <span className="font-bold text-xl text-white">{formatCurrency(i.atual, isPrivacyMode)}</span>
                            </div>
                            <ProgressBar atual={i.atual} total={i.meta || 10000} cor={themeColor} />
                            <div className="flex justify-between text-xs text-[#b8b8b8]">
                                <span>Meta: {formatCurrency(i.meta || 0, isPrivacyMode)}</span>
                                <button onClick={() => handleDelete(i.id, 'investimento')} className="hover:text-red-500"><Trash2 size={16}/></button>
                            </div>
                        </Card>
                    ))}
                </div>
            )
        case 'futuro':
            return (
                <div className="max-w-5xl mx-auto pb-32 md:pb-24 space-y-4 animate-[fade-in_0.5s_ease-out]">
                    <div className="flex justify-between items-end">
                        <h2 className={`text-3xl md:text-4xl font-black ${isDark ? 'text-white' : 'text-zinc-900'}`}>Contas Futuras</h2>
                        <button onClick={() => { setPrefillMeta(null); setShowNovaMetaModal('futuro'); }} className="text-sm font-bold bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-3 rounded-xl transition-colors">+ Nova Conta</button>
                    </div>

                    {/* EDUCATIONAL EXAMPLES */}
                    <div className="space-y-4">
                        {!dismissedExamples.includes('ipva') && (
                            <EducationalCard 
                                title="IPVA 2026"
                                subtitle="Não deixe para a última hora"
                                icon={Car}
                                color="#f59e0b"
                                isDark={isDark}
                                details={
                                    <div>
                                        <h4 className="font-bold mb-2">🚗 IPVA PLANEJADO</h4>
                                        <p className="mb-2">Todo ano tem IPVA. Se você guardar um pouquinho por mês, em janeiro paga à vista com desconto!</p>
                                        <div className="bg-zinc-800/50 p-3 rounded-lg text-xs space-y-1 mb-2">
                                            <p>✓ Não compromete salário de janeiro</p>
                                            <p>✓ Paga à vista (desconto!)</p>
                                            <p>✓ Evita juros e multas</p>
                                        </div>
                                        <p className="text-xs text-zinc-400">Exemplo: Juntar R$ 1.500 até 10/01/26 (R$ 188/mês)</p>
                                    </div>
                                }
                                actionLabel="Criar Esta Conta"
                                onAction={() => { 
                                    setPrefillMeta({title: 'IPVA 2026', valor: '1500', desc: 'Guardar R$ 150/mês'}); 
                                    setShowNovaMetaModal('futuro'); 
                                }}
                            >
                                <button onClick={(e) => {e.stopPropagation(); dismissExample('ipva')}} className="absolute top-4 right-12 text-zinc-500 hover:text-red-500"><Trash2 size={18}/></button>
                            </EducationalCard>
                        )}
                        
                        {!dismissedExamples.includes('material') && (
                             <EducationalCard 
                                title="Material Escolar 2026"
                                subtitle="Volta às aulas sem dívidas"
                                icon={Book}
                                color="#3b82f6"
                                isDark={isDark}
                                details={
                                    <div>
                                        <h4 className="font-bold mb-2">📚 MATERIAL ESCOLAR</h4>
                                        <p className="mb-2">Comece a juntar agora para comprar tudo à vista no início do ano.</p>
                                        <div className="bg-zinc-800/50 p-3 rounded-lg text-xs space-y-1 mb-2">
                                            <p>✓ Compra à vista (sem parcelar)</p>
                                            <p>✓ Aproveita promoções Black Friday</p>
                                            <p>✓ Não pesa no início do ano</p>
                                        </div>
                                        <p className="text-xs text-zinc-400">Exemplo: Juntar R$ 800 até 15/01/26 (R$ 89/mês)</p>
                                    </div>
                                }
                                actionLabel="Criar Esta Conta"
                                onAction={() => { 
                                    setPrefillMeta({title: 'Material Escolar', valor: '800', desc: 'Guardar R$ 80/mês'}); 
                                    setShowNovaMetaModal('futuro'); 
                                }}
                            >
                                <button onClick={(e) => {e.stopPropagation(); dismissExample('material')}} className="absolute top-4 right-12 text-zinc-500 hover:text-red-500"><Trash2 size={18}/></button>
                            </EducationalCard>
                        )}
                    </div>

                    <div className="border-t border-zinc-800 my-6"></div>
                    <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Minhas Contas Futuras</h3>

                    {/* USER LIST */}
                    {futuro.length === 0 && <p className="text-zinc-600 italic text-sm">Nenhuma conta planejada ainda.</p>}
                    {futuro.map(i => (
                        <Card key={i.id} isDark={isDark} className="space-y-3 border-l-4 border-l-cyan-500 bg-[#242424]">
                            <div className="flex justify-between">
                                <span className="font-bold text-white">{i.nome}</span>
                                <span className="font-bold text-cyan-500">{formatCurrency(i.guardado, isPrivacyMode)}</span>
                            </div>
                            <ProgressBar atual={i.guardado} total={i.valorTotal} cor="#06b6d4" />
                            <div className="flex justify-between text-xs text-[#b8b8b8]">
                                <span>Alvo: {formatCurrency(i.valorTotal, isPrivacyMode)} {i.dataVencimento ? `em ${i.dataVencimento}` : ''}</span>
                                <button onClick={() => handleDelete(i.id, 'futuro')} className="hover:text-red-500"><Trash2 size={16}/></button>
                            </div>
                        </Card>
                    ))}
                </div>
            )
        default: return null;
        }
    };

    return (
        <div className={`flex h-screen overflow-hidden font-sans ${isDark ? 'bg-[#09090A] text-white' : 'bg-zinc-50 text-zinc-900'}`}>
        
        {/* Header */}
        <Header
            isDark={isDark}
            isPrivacyMode={isPrivacyMode}
            togglePrivacy={() => setIsPrivacyMode(!isPrivacyMode)}
            themeColor={themeColor}
            levelName={levelName}
            onLogout={logout}
            toggleTheme={() => setIsDark(!isDark)}
        />

        {/* Sidebar */}
        <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            isDark={isDark}
            toggleTheme={() => setIsDark(!isDark)}
            isExpanded={isSidebarExpanded} 
            toggleSidebar={() => setIsSidebarExpanded(!isSidebarExpanded)} 
            themeColor={themeColor}
        />

        {/* Mobile Floating Nav */}
        <MobileNav 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            themeColor={themeColor}
            isDark={isDark}
        />

        {/* Main Content Area */}
        <div className={`flex-1 flex flex-col relative transition-all duration-300 ease-in-out ${isSidebarExpanded ? 'md:ml-56' : 'md:ml-20'} ml-0`}>
            <main
                className="flex-1 overflow-y-auto pt-28 px-4 md:px-10 pb-32 md:pb-24"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {renderContent()}
            </main>
        </div>

        {/* Floating Action Button (+). Adjusted bottom for mobile vs desktop */}
        <div className="fixed bottom-24 md:bottom-8 right-6 md:right-8 z-[60] pointer-events-auto">
            <button 
                onClick={handleNovoRegistroClick}
                className="hover:opacity-90 text-zinc-900 font-bold p-4 rounded-full transition-all active:scale-95 flex items-center justify-center duration-500"
                style={{ backgroundColor: themeColor, boxShadow: `0 8px 30px ${themeColor}60` }}
                title="Novo Registro"
            >
                <Plus size={28} strokeWidth={3} />
            </button>
        </div>

        {showRegisterModal && <ModalRegistrar onClose={() => setShowRegisterModal(false)} isDark={isDark} onConfirm={handleRegistrar} investimentos={investimentos} contasFuturas={futuro} saldoAtual={saldoAtual} themeColor={themeColor} />}
        {showNovaMetaModal && <ModalCriarMeta onClose={() => setShowNovaMetaModal(false)} isDark={isDark} prefill={prefillMeta} onConfirm={(d) => { 
            if(showNovaMetaModal === 'investimento') {
                setInvestimentos(p => [...p, {id: Date.now(), nome: d.nome, atual: 0, meta: d.valor, tipo: 'meta'}]);
                if (prefillMeta) setDismissedExamples(p => [...p, prefillMeta.title.includes('Tesouro') ? 'tesouro' : 'acoes']);
            }
            else {
                setFuturo(p => [...p, {id: Date.now(), nome: d.nome, guardado: 0, valorTotal: d.valor, dataVencimento: d.data}]); 
                if (prefillMeta) setDismissedExamples(p => [...p, prefillMeta.title.includes('IPVA') ? 'ipva' : 'material']);
            }
        }} tipo={showNovaMetaModal} themeColor={themeColor} />}
        
        {showVerTudoModal && (
            <div className="fixed inset-0 bg-black/80 z-[60] backdrop-blur-md flex items-center justify-center animate-[fade-in_0.2s_ease-out]">
                <div className={`w-[600px] h-[80vh] rounded-3xl p-6 ${isDark ? 'bg-[#121214]' : 'bg-white'} flex flex-col`}>
                    <div className="flex justify-between mb-4">
                        <h3 className="font-bold text-2xl">Histórico Completo</h3>
                        <button onClick={() => setShowVerTudoModal(false)}><X/></button>
                    </div>
                    <div className="overflow-y-auto space-y-2 flex-1 pr-2">
                        {transacoes.map(t => (
                            <div key={t.id} className="flex justify-between p-4 border-b border-zinc-800">
                                <div>
                                    <p className="font-bold">{t.categoria}</p>
                                    <p className="text-xs text-zinc-500">{t.data}</p>
                                </div>
                                <span className={t.tipoPrincipal === 'ganho' ? 'text-green-500' : 'text-red-500'}>
                                    {formatCurrency(t.valor, isPrivacyMode)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
        </div>
    );
};

export default function App() {
    return (
        <AuthProvider>
            <MainApp />
        </AuthProvider>
    );
}
