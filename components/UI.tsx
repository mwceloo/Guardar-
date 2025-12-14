
import React, { useState } from 'react';
import { X, AlertTriangle, TrendingUp, Plane, Shield, Book, Landmark, Info, Calculator, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { Transaction, Investment, FutureAccount } from '../types';

// --- HELPERS ---
export const formatCurrency = (value: number, isPrivacyMode: boolean) => {
    if (isPrivacyMode) return 'R$ ▬▬▬▬▬▬▬';
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

export const formatInputCurrency = (value: string) => {
    let v = value.replace(/\D/g, '');
    v = (parseInt(v) / 100).toFixed(2) + '';
    v = v.replace(".", ",");
    v = v.replace(/(\d)(\d{3})(\d{3}),/g, "$1.$2.$3,");
    v = v.replace(/(\d)(\d{3}),/g, "$1.$2,");
    return v;
};

export const parseCurrencyInput = (value: string) => {
    if (!value) return 0;
    return parseFloat(value.replace(/\./g, '').replace(',', '.'));
};

export const formatDateInput = (value: string) => {
    // Remove non-digits and limit to 8 chars (DDMMAAAA)
    const v = value.replace(/\D/g, '').slice(0, 8);

    if (v.length >= 5) {
        // DD/MM/AAAA (year may still be partially typed if < 8)
        return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    } else if (v.length >= 3) {
        // DD/MM
        return `${v.slice(0, 2)}/${v.slice(2)}`;
    }

    return v;
};

// --- PRIVACY MASK COMPONENT ---

interface PrivacyCurrencyProps {
    value: number;
    isPrivate: boolean;
    className?: string;
    style?: React.CSSProperties;
}

export const PrivacyCurrency: React.FC<PrivacyCurrencyProps> = ({ value, isPrivate, className = '', style = {} }) => {
    if (!isPrivate) {
        return <span className={className} style={style}>{formatCurrency(value, false)}</span>;
    }

    // Extrair a cor do estilo ou usar currentColor
    const textColor = (style as any)?.color || 'currentColor';

    return (
        <span
            className={`inline-flex items-center gap-3 ${className}`}
            style={style}
            role="img"
            aria-label="Valor monetário oculto por privacidade"
        >
            <span
                style={{
                    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                    fontWeight: '800',
                    fontSize: '1em',
                    color: textColor,
                    letterSpacing: '-0.02em',
                    lineHeight: '1',
                    flexShrink: 0
                }}
            >
                R$
            </span>
            <span
                style={{
                    display: 'block',
                    height: '0.4em',
                    minWidth: '4em',
                    flex: '1',
                    maxWidth: '8em',
                    borderRadius: '100px',
                    background: textColor,
                    opacity: 0.9
                }}
            />
        </span>
    );
};

// --- DATA: PRESETS FOR WIZARD ---

const PRESETS = {
    metas: [
        { title: 'IPVA 2026', icon: Landmark, color: '#f59e0b', desc: 'Guarde mensalmente para não comprometer seu orçamento no início do ano.', risk: 'Baixo' },
        { title: 'Material Escolar', icon: Book, color: '#3b82f6', desc: 'Prepare-se para o início das aulas sem surpresas financeiras.', risk: 'Baixo' },
        { title: 'Viagem de Férias', icon: Plane, color: '#0ea5e9', desc: 'Realize aquela viagem dos sonhos com planejamento antecipado.', risk: 'Médio' },
        { title: 'Fundo de Emergência', icon: Shield, color: '#10b981', desc: 'Sua rede de segurança para imprevistos e tranquilidade.', risk: 'Zero' },
    ],
    investimentos: [
        { title: 'Ações', icon: TrendingUp, color: '#8b5cf6', desc: 'Compre pequenas partes de grandes empresas. Torne-se sócio.', risk: 'Alto' },
        { title: 'Tesouro Direto', icon: Landmark, color: '#0ea5e9', desc: 'Empreste dinheiro para o governo e receba juros. Seguro e prático.', risk: 'Baixo' },
        { title: 'Fundos Imobiliários', icon: Landmark, color: '#f43f5e', desc: 'Invista em imóveis sem precisar comprar um. Receba "aluguel".', risk: 'Médio' },
        { title: 'Previdência', icon: Shield, color: '#10b981', desc: 'Garanta seu futuro e aposentadoria com benefícios fiscais.', risk: 'Baixo' },
    ]
};

// --- COMPONENTS ---

export const Card = ({ children, className = "", onClick, isDark, noPadding = false }: any) => (
    <div
        onClick={onClick}
        className={`
      rounded-3xl shadow-sm backdrop-blur-md transition-all
      ${noPadding ? '' : 'p-5'}
      ${isDark
                ? 'bg-[#121214] border border-white/5 text-white'
                : 'bg-white border-2 border-zinc-300 text-zinc-900 shadow-lg'}
      ${className}
    `}
    >
        {children}
    </div>
);

export const EducationalCard = ({ title, subtitle, icon: Icon, color, details, onAction, actionLabel, isDark }: any) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className={`rounded-3xl border-2 transition-all duration-300 overflow-hidden mb-4 ${isDark ? 'bg-[#121214] border-zinc-800' : 'bg-white border-zinc-300 shadow-md'}`}>
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-zinc-500/5 transition-colors"
            >
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0`} style={{ backgroundColor: color }}>
                        <Icon size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h3 className={`font-bold text-lg leading-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>{title}</h3>
                        <p className={`text-xs font-medium mt-0.5 ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>{subtitle}</p>
                    </div>
                </div>
                <div className={`p-2 rounded-full transition-colors ${isDark ? 'text-zinc-500 bg-zinc-900 group-hover:bg-zinc-800' : 'text-zinc-600 bg-zinc-200'}`}>
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
            </div>

            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className={`p-6 pt-0 border-t-2 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
                   <div className={`mt-4 space-y-4 text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>
                        {details}
                   </div>

                   <button
                        onClick={(e) => { e.stopPropagation(); onAction(); }}
                        className="mt-6 w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg"
                        style={{ backgroundColor: color }}
                   >
                        {actionLabel || "Criar Meta"}
                        <ArrowRight size={18} />
                   </button>
                </div>
            </div>
        </div>
    );
};

export const ButtonPrimary = ({ children, onClick, icon: Icon, className = "", disabled, themeColor }: any) => (
    <button
        onClick={onClick}
        disabled={disabled}
        style={{
            backgroundColor: disabled ? 'rgb(63 63 70)' : themeColor,
            transition: 'background-color 0.5s ease, transform 0.1s ease'
        }}
        className={`w-full font-bold py-3 sm:py-4 px-4 sm:px-6 rounded-2xl flex items-center justify-center gap-2 sm:gap-3 active:scale-95 shadow-lg
      ${disabled
                ? 'text-zinc-500 cursor-not-allowed opacity-50'
                : 'text-zinc-900'}
      ${className}`}
    >
        {Icon && <Icon size={22} strokeWidth={2.5} />}
        <span className="text-base sm:text-lg tracking-wide">{children}</span>
    </button>
);

export const ButtonSecondary = ({ children, onClick, className = "", isDark }: any) => (
    <button
        onClick={onClick}
        className={`w-full font-bold py-3 px-5 rounded-2xl border-2 transition-all active:scale-95 ${className}
      ${isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border-zinc-400'}
    `}
    >
        {children}
    </button>
);

export const ProgressBar = ({ atual, total, cor, altura = "h-3" }: any) => {
    const porcentagem = Math.min(100, Math.max(0, (atual / total) * 100));
    return (
        <div className={`w-full ${altura} bg-zinc-800 rounded-full overflow-hidden`}>
            <div
                className={`h-full transition-all duration-700 ease-out`}
                style={{ width: `${porcentagem}%`, backgroundColor: cor }}
            />
        </div>
    );
};

// --- MODALS ---

interface RegisterModalProps {
    onClose: () => void;
    isDark: boolean;
    onConfirm: (data: any) => void;
    investimentos: Investment[];
    contasFuturas: FutureAccount[];
    saldoAtual: number;
    themeColor: string;
}

export const ModalRegistrar = ({ onClose, isDark, onConfirm, investimentos, contasFuturas, saldoAtual, themeColor }: RegisterModalProps) => {
    const [tipoPrincipal, setTipoPrincipal] = useState<'ganho' | 'gasto' | 'investir'>('ganho');
    const [subTipo, setSubTipo] = useState('avista');
    const [valor, setValor] = useState('');
    const [nome, setNome] = useState('');
    const [data, setData] = useState(() => {
        const today = new Date();
        const yy = String(today.getFullYear()).slice(-2);
        return `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${yy}`;
    });
    const [parcelasTotal, setParcelasTotal] = useState('');
    const [alvoId, setAlvoId] = useState<number | string>('');

    const valorNumerico = parseCurrencyInput(valor);
    const temSaldoParaInvestir = saldoAtual >= valorNumerico;
    const totalMetas: (Investment | FutureAccount)[] = [...investimentos, ...contasFuturas];

    const podeSalvar = valorNumerico > 0 && nome.trim().length > 0 && (
        tipoPrincipal !== 'investir' || (temSaldoParaInvestir && !!alvoId)
    );

    const handleSubmit = () => {
        if (!podeSalvar) return;

        let parcelasInfo = {};
        if (tipoPrincipal === 'gasto' && subTipo === 'parcelado') {
            const total = parseInt(parcelasTotal);
            if (total > 0) {
                parcelasInfo = { parcelaAtual: 1, parcelasTotal: total };
            }
        }

        onConfirm({
            tipoPrincipal,
            subTipo: tipoPrincipal === 'investir' ? 'investimento' : subTipo,
            valor: valorNumerico,
            nome,
            data,
            alvoId,
            ...parcelasInfo,
        });
        onClose();
    };

    const inputStyle = isDark
        ? `w-full bg-zinc-900/50 border border-zinc-700 rounded-2xl py-3 sm:py-4 px-3 sm:px-4 text-white focus:outline-none focus:border-opacity-100`
        : `w-full bg-white border-2 border-zinc-400 rounded-2xl py-3 sm:py-4 px-3 sm:px-4 text-zinc-900 focus:outline-none focus:border-zinc-500`;

    return (
        <div className="fixed inset-0 bg-black/80 z-[120] backdrop-blur-md flex items-end sm:items-center justify-center animate-[fade-in_0.2s_ease-out]">
            <div className={`relative w-full sm:w-[450px] sm:rounded-3xl rounded-t-3xl flex flex-col animate-[slide-up_0.3s_ease-out] max-h-[85vh] sm:max-h-[90vh] ${isDark ? 'bg-[#121214] border border-zinc-800' : 'bg-white border border-zinc-200'}`}>

                {/* Header do Modal */}
                <div className="p-4 sm:p-6 pb-2 flex justify-between items-center shrink-0">
                    <h3 className={`font-black text-xl sm:text-2xl ${isDark ? 'text-white' : 'text-zinc-900'}`}>Novo Registro</h3>
                    <button onClick={onClose} className={`p-2 rounded-full transition-colors ${isDark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'}`}><X size={20} /></button>
                </div>

                {/* Conteúdo com Scroll */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 pt-2 pb-32 sm:pb-28 no-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>

                    <div className="flex items-center gap-2 mb-4 sm:mb-6">
                        <span className="text-zinc-500 text-sm">Em mãos:</span>
                        <span className={`font-bold transition-colors duration-500 ${saldoAtual < 0 ? 'text-red-500' : ''}`} style={{ color: saldoAtual >= 0 ? themeColor : undefined }}>
                            {formatCurrency(saldoAtual, false)}
                        </span>
                    </div>

                    <div className="flex p-1 rounded-xl mb-4 sm:mb-6" style={{ backgroundColor: isDark ? '#1f2937' : '#d4d4d8' }}>
                        {(['ganho', 'gasto', 'investir'] as const).map((t) => (
                            <button
                                key={t}
                                onClick={() => setTipoPrincipal(t)}
                                className={`flex-1 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                                    tipoPrincipal === t
                                        ? t === 'ganho'
                                            ? `text-zinc-900`
                                            : t === 'gasto'
                                                ? 'bg-[#FF3366] text-white'
                                                : 'bg-blue-500 text-white'
                                        : isDark
                                            ? 'text-zinc-400 hover:bg-zinc-700/50'
                                            : 'text-zinc-700 hover:bg-zinc-300'
                                }`}
                                style={{ backgroundColor: tipoPrincipal === t && t === 'ganho' ? themeColor : undefined }}
                            >
                                {t.charAt(0).toUpperCase() + t.slice(1)}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                        <div className="relative">
                            <span className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-base sm:text-lg font-bold">R$</span>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={valor}
                                onChange={e => setValor(formatInputCurrency(e.target.value))}
                                placeholder="0,00"
                                className={`w-full rounded-2xl py-3 sm:py-4 pl-10 sm:pl-12 pr-3 sm:pr-4 text-xl sm:text-2xl font-bold focus:outline-none focus:border-opacity-100 ${isDark ? 'bg-zinc-900/50 border border-zinc-700 text-white' : 'bg-white border-2 text-zinc-900'}`}
                                style={{ borderColor: tipoPrincipal === 'ganho' ? themeColor : tipoPrincipal === 'gasto' ? '#FF3366' : '#3b82f6' }}
                            />
                        </div>

                        <input type="text" value={nome} onChange={e => setNome(e.target.value)} placeholder="Descrição" className={inputStyle} />
                        <input
                            type="text"
                            value={data}
                            onChange={e => setData(formatDateInput(e.target.value))}
                            placeholder="DD/MM/AA"
                            maxLength={8}
                            className={inputStyle}
                        />

                        {tipoPrincipal !== 'investir' && (
                            <div className="grid grid-cols-3 gap-2">
                                {['avista', 'fixo', 'parcelado'].map((st) => (
                                    (tipoPrincipal === 'ganho' && st === 'parcelado') ? null :
                                        <button
                                            key={st}
                                            onClick={() => setSubTipo(st)}
                                            className={`p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                                                subTipo === st
                                                    ? 'text-white'
                                                    : isDark
                                                        ? 'border-zinc-700 text-zinc-500'
                                                        : 'border-zinc-400 text-zinc-700'
                                            }`}
                                            style={{
                                                borderColor: subTipo === st ? themeColor : '',
                                                backgroundColor: subTipo === st ? `${themeColor}20` : ''
                                            }}
                                        >
                                            {st === 'avista' ? 'À Vista' : st.charAt(0).toUpperCase() + st.slice(1)}
                                        </button>
                                ))}
                            </div>
                        )}

                        {tipoPrincipal === 'gasto' && subTipo === 'parcelado' && (
                            <input type="number" value={parcelasTotal} onChange={e => setParcelasTotal(e.target.value)} placeholder="Total parcelas (ex: 5)" className={inputStyle} />
                        )}

                        {tipoPrincipal === 'investir' && (
                            <div className="space-y-3">
                                {saldoAtual <= 0 || valorNumerico > saldoAtual ? (
                                    <div className="bg-red-500/10 p-3 rounded-xl border-2 border-red-500/50 text-red-400 text-sm flex items-center gap-2">
                                        <AlertTriangle size={16} />
                                        Saldo insuficiente.
                                    </div>
                                ) : (
                                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                        {totalMetas.length === 0 && <p className={`text-xs ${isDark ? 'text-zinc-600' : 'text-zinc-600'}`}>Crie metas primeiro.</p>}
                                        {totalMetas.map(item => (
                                            <button
                                                key={item.id}
                                                onClick={() => { setAlvoId(item.id); setNome(`Aporte: ${item.nome}`); setSubTipo('investimento'); }}
                                                className={`w-full text-left p-3 rounded-xl border-2 flex flex-col items-start transition-all ${
                                                    alvoId === item.id
                                                        ? `border-blue-500 bg-blue-500/10 ${isDark ? 'text-white' : 'text-blue-700'}`
                                                        : isDark
                                                            ? 'border-zinc-700 text-zinc-400 hover:bg-zinc-800/50'
                                                            : 'border-zinc-400 text-zinc-800 hover:bg-zinc-100'
                                                }`}
                                            >
                                                <span className="font-bold text-sm">{item.nome}</span>
                                                <span className={`text-xs ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>Total: {formatCurrency((item as Investment).meta || (item as FutureAccount).valorTotal || 0, false)}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Sticky com Gradiente para garantir visibilidade */}
                <div
                    className={`absolute bottom-0 left-0 w-full p-4 sm:p-6 pt-8 sm:pt-10 rounded-b-3xl z-10`}
                    style={{ background: isDark ? 'linear-gradient(to top, #121214 70%, transparent)' : 'linear-gradient(to top, #ffffff 70%, transparent)' }}
                >
                    <ButtonPrimary onClick={handleSubmit} disabled={!podeSalvar} themeColor={themeColor}>Confirmar</ButtonPrimary>
                </div>
            </div>
            <style>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
};

interface CreateMetaModalProps {
    onClose: () => void;
    isDark: boolean;
    onConfirm: (data: any) => void;
    tipo: 'investimento' | 'futuro' | boolean; 
    themeColor: string;
    prefill?: any; // Added to support "Create from Example"
}

export const ModalCriarMeta = ({ onClose, isDark, onConfirm, tipo, themeColor, prefill }: CreateMetaModalProps) => {
    const [step, setStep] = useState(prefill ? 2 : 1); // Skip to form if prefill exists
    
    const [nome, setNome] = useState(prefill?.title || '');
    const [valor, setValor] = useState(prefill?.valor || '');
    const [data, setData] = useState('');
    const [presetInfo, setPresetInfo] = useState<any>(prefill ? { desc: prefill.desc } : null);

    const handleSelectPreset = (p: any) => {
        setPresetInfo(p);
        setNome(p.title);
        setStep(2);
    };

    const isInvestment = tipo === 'investimento';
    const presets = isInvestment ? PRESETS.investimentos : PRESETS.metas;
    const title = isInvestment ? 'Nova Meta de Investimento' : 'Conta Futura';
    const subtitle = isInvestment ? 'Planeje seu futuro financeiro' : 'Objetivos de curto e médio prazo';

    return (
        <div className="fixed inset-0 bg-black/80 z-[120] backdrop-blur-md flex items-end sm:items-center justify-center animate-[fade-in_0.2s_ease-out]">
            <div className={`w-full sm:w-[600px] sm:rounded-3xl rounded-t-3xl p-4 sm:p-6 pb-8 sm:pb-6 animate-[slide-up_0.3s_ease-out] max-h-[85vh] sm:max-h-[90vh] overflow-y-auto ${isDark ? 'bg-[#121214] border border-zinc-800' : 'bg-white border-2 border-zinc-300'}`}>

                <div className="flex justify-between items-start mb-4 sm:mb-6">
                    <div>
                        <h3 className={`font-black text-xl sm:text-2xl ${isDark ? 'text-white' : 'text-zinc-900'}`}>{title}</h3>
                        <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>{subtitle}</p>
                    </div>
                    <button onClick={onClose} className={`p-2 rounded-full transition-colors shrink-0 ${isDark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-200 text-zinc-700 hover:text-zinc-900'}`}><X size={20}/></button>
                </div>

                {step === 1 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {presets.map((p, i) => {
                            const Icon = p.icon;
                            return (
                                <button
                                    key={i}
                                    onClick={() => handleSelectPreset(p)}
                                    className={`
                                        text-left p-5 rounded-2xl border-2 transition-all group
                                        ${isDark
                                            ? 'border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800'
                                            : 'border-zinc-300 bg-zinc-50 hover:bg-zinc-100'
                                        }
                                    `}
                                >
                                    <div className={`mb-3 p-3 w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'bg-zinc-800 group-hover:bg-zinc-700' : 'bg-zinc-200 group-hover:bg-zinc-300'}`}>
                                        <Icon size={24} style={{ color: p.color }} />
                                    </div>
                                    <h4 className={`font-bold mb-1 ${isDark ? 'text-white' : 'text-zinc-900'}`}>{p.title}</h4>
                                    <p className={`text-xs leading-relaxed mb-3 ${isDark ? 'text-zinc-400' : 'text-zinc-700'}`}>{p.desc}</p>

                                    <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider">
                                        <span className={`px-2 py-1 rounded ${isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-300 text-zinc-700'}`}>Risco: {p.risk}</span>
                                    </div>
                                </button>
                            )
                        })}
                        <button
                            onClick={() => setStep(2)}
                            className={`col-span-1 sm:col-span-2 p-4 rounded-xl border-2 border-dashed transition-all font-bold flex items-center justify-center gap-2 ${
                                isDark
                                    ? 'border-zinc-700 text-zinc-500 hover:text-white hover:border-zinc-500 hover:bg-zinc-900'
                                    : 'border-zinc-500 text-zinc-700 hover:text-zinc-900 hover:border-zinc-600 hover:bg-zinc-100'
                            }`}
                        >
                            <Calculator size={20} />
                            Criar Personalizado
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6 animate-[fade-in_0.3s_ease-out]">
                        {presetInfo && (
                            <div className={`p-4 rounded-2xl border-2 flex gap-4 items-start ${isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-blue-50 border-blue-300'}`}>
                                <Info className="text-blue-500 flex-shrink-0 mt-1" size={20} />
                                <div>
                                    <h5 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-zinc-900'}`}>Dica Financeira</h5>
                                    <p className={`text-xs mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-800'}`}>{presetInfo.desc}</p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className={`text-xs font-bold uppercase ml-1 block mb-2 ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>Nome do Objetivo</label>
                                <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Minha Aposentadoria" className={`w-full border-2 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-colors ${isDark ? 'bg-zinc-900/50 border-zinc-700 text-white' : 'bg-white border-zinc-400 text-zinc-900'}`} />
                            </div>

                            <div>
                                <label className={`text-xs font-bold uppercase ml-1 block mb-2 ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>Valor Alvo</label>
                                <div className="relative">
                                    <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-bold ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>R$</span>
                                    <input value={valor} type="text" onChange={e => setValor(formatInputCurrency(e.target.value))} placeholder="0,00" className={`w-full border-2 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-blue-500 transition-colors font-bold text-lg ${isDark ? 'bg-zinc-900/50 border-zinc-700 text-white' : 'bg-white border-zinc-400 text-zinc-900'}`} />
                                </div>
                            </div>

                            {!isInvestment && (
                                <div>
                                    <label className={`text-xs font-bold uppercase ml-1 block mb-2 ${isDark ? 'text-zinc-500' : 'text-zinc-600'}`}>Data Alvo (Opcional)</label>
                                    <input value={data} onChange={e => setData(formatDateInput(e.target.value))} placeholder="DD/MM/AA" maxLength={8} className={`w-full border-2 rounded-2xl p-4 focus:outline-none focus:border-blue-500 transition-colors ${isDark ? 'bg-zinc-900/50 border-zinc-700 text-white' : 'bg-white border-zinc-400 text-zinc-900'}`} />
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 pt-4">
                            <ButtonSecondary onClick={() => setStep(1)} isDark={isDark}>Voltar</ButtonSecondary>
                            <ButtonPrimary onClick={() => { onConfirm({ nome, valor: parseCurrencyInput(valor), data }); onClose(); }} disabled={!nome || parseCurrencyInput(valor) <= 0} themeColor={themeColor}>
                                Criar Objetivo
                            </ButtonPrimary>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
