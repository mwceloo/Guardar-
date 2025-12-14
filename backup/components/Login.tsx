
import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { Lock, User, ArrowRight, ShieldCheck, KeyRound, CheckCircle } from 'lucide-react';

export const Login = () => {
    const { login, changePassword } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    // First Login Flow State
    const [isChangePasswordStep, setIsChangePasswordStep] = useState(false);
    const [tempUserId, setTempUserId] = useState(''); // Store user ID while changing password
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        const result = login(username, password);
        
        if (!result.success) {
            setError(result.message || 'Erro ao entrar');
        } else if (result.requirePasswordChange && result.userId) {
            // Switch UI to Change Password Mode WITHOUT logging in yet
            setTempUserId(result.userId);
            setIsChangePasswordStep(true);
            setError('');
        }
    };

    const validatePassword = (pwd: string) => {
        if (pwd.length < 8) return "A senha deve ter no mínimo 8 caracteres.";
        if (!/[A-Z]/.test(pwd)) return "A senha deve ter pelo menos 1 letra maiúscula.";
        if (!/[0-9]/.test(pwd)) return "A senha deve ter pelo menos 1 número.";
        return null;
    }

    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (newPassword !== confirmPassword) {
            setError("As senhas não coincidem.");
            return;
        }

        const validationError = validatePassword(newPassword);
        if (validationError) {
            setError(validationError);
            return;
        }
        
        // Call change password with the stored temp ID
        changePassword(tempUserId, newPassword);
        // AuthContext will handle the login and App.tsx will switch screens automatically
    };

    // --- SCREEN: FORCE PASSWORD CHANGE ---
    if (isChangePasswordStep) {
        return (
            <div className="min-h-screen bg-[#09090A] flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-[#121214] border border-zinc-800 rounded-3xl p-8 shadow-2xl animate-[fade-in_0.5s_ease-out]">
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 bg-[#8b5cf6] rounded-full mx-auto flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(139,92,246,0.4)] animate-pulse">
                            <KeyRound className="text-white" size={40} strokeWidth={2} />
                        </div>
                        <h1 className="text-2xl font-black text-white tracking-tight mb-2">Crie Sua Senha Pessoal</h1>
                        <p className="text-zinc-400 text-sm leading-relaxed px-2">
                            Por segurança, defina uma nova senha para seu acesso definitivo.
                        </p>
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#8b5cf6] uppercase ml-1 tracking-wider">Nova Senha</label>
                            <input 
                                type="password" 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-700 rounded-2xl py-4 px-4 text-white focus:outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6] transition-all placeholder:text-zinc-600"
                                placeholder="Mínimo 8 caracteres"
                                autoFocus
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#8b5cf6] uppercase ml-1 tracking-wider">Confirmar Senha</label>
                            <input 
                                type="password" 
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-700 rounded-2xl py-4 px-4 text-white focus:outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6] transition-all placeholder:text-zinc-600"
                                placeholder="Repita a senha"
                                required
                            />
                        </div>

                        <div className="text-xs text-zinc-500 space-y-1 pl-1">
                            <p className={newPassword.length >= 8 ? "text-green-500" : ""}>✓ Mínimo 8 caracteres</p>
                            <p className={/[A-Z]/.test(newPassword) ? "text-green-500" : ""}>✓ Pelo menos 1 letra maiúscula</p>
                            <p className={/[0-9]/.test(newPassword) ? "text-green-500" : ""}>✓ Pelo menos 1 número</p>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                                <ShieldCheck className="text-red-500 shrink-0" size={20} />
                                <span className="text-red-400 text-sm font-medium leading-tight">{error}</span>
                            </div>
                        )}

                        <button 
                            type="submit"
                            className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-black py-4 rounded-2xl text-lg flex items-center justify-center gap-3 transition-all active:scale-95 mt-4 shadow-lg shadow-[#8b5cf6]/20"
                        >
                            <span>Confirmar Nova Senha</span>
                            <CheckCircle size={22} strokeWidth={3} />
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // --- SCREEN: STANDARD LOGIN ---
    return (
        <div className="min-h-screen bg-[#09090A] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#121214] border border-zinc-800 rounded-3xl p-8 shadow-2xl animate-[fade-in_0.5s_ease-out]">
                
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-[#04D361] rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(4,211,97,0.2)]">
                        <Lock className="text-[#09090A]" size={32} strokeWidth={2.5} />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight mb-2">Guarda+</h1>
                    <p className="text-zinc-500">Seu Futuro Financeiro</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Usuário</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                            <input 
                                type="text" 
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-[#04D361] transition-colors"
                                placeholder="Seu usuário"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2 animate-[slide-up_0.2s_ease-out]">
                        <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Senha</label>
                        <div className="relative">
                            <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                            <input 
                                type="password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-[#04D361] transition-colors"
                                placeholder="Sua senha"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-medium text-center">
                            {error}
                        </div>
                    )}

                    <button 
                        type="submit"
                        className="w-full bg-[#04D361] hover:bg-[#04d361]/90 text-[#09090A] font-black py-4 rounded-2xl text-lg flex items-center justify-center gap-2 transition-all active:scale-95 mt-4 shadow-[0_0_20px_rgba(4,211,97,0.3)]"
                    >
                        <span>Entrar no App</span>
                        <ArrowRight size={20} strokeWidth={3} />
                    </button>
                    
                    <p className="text-center text-zinc-600 text-xs mt-4">Esqueceu a senha?</p>
                </form>
            </div>
        </div>
    );
}
