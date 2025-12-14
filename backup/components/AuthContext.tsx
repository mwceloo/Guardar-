
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User, AdminLog } from '../types';

interface UserStats {
    saldo: number;
    totalInvestido: number;
    totalTransacoes: number;
}

interface AuthContextType {
    user: User | null;
    login: (username: string, password?: string) => { success: boolean; message?: string; requirePasswordChange?: boolean; userId?: string };
    changePassword: (userId: string, newPassword: string) => void;
    logout: () => void;
    
    // Admin Actions
    users: User[];
    adminLogs: AdminLog[];
    createUser: (data: { username: string; fullName: string; email: string; phone: string; daysValid: number }) => string;
    deleteUser: (id: string) => void;
    toggleBlockUser: (id: string) => void;
    renewUser: (id: string, days: number) => void;
    resetPassword: (id: string) => string;
    getUserStats: (id: string) => UserStats;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children?: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);

    // --- INITIAL LOAD ---
    useEffect(() => {
        const storedUsers = localStorage.getItem('guardar_users');
        const storedSession = localStorage.getItem('guardar_session');
        const storedLogs = localStorage.getItem('guardar_admin_logs');
        
        let parsedUsers: User[] = [];

        if (storedUsers) {
            parsedUsers = JSON.parse(storedUsers);
        } else {
            // Default Admin
            const adminUser: User = {
                id: 'admin-master',
                username: 'admin',
                password: '82645440Mrc!', 
                fullName: 'Administrador',
                isAdmin: true,
                isBlocked: false,
                isFirstLogin: false,
                createdAt: new Date().toISOString()
            };
            parsedUsers = [adminUser];
            localStorage.setItem('guardar_users', JSON.stringify(parsedUsers));
        }
        setUsers(parsedUsers);

        if (storedLogs) {
            setAdminLogs(JSON.parse(storedLogs));
        }

        if (storedSession) {
            const sessionUser = parsedUsers.find(u => u.id === storedSession);
            if (sessionUser) {
                if (checkExpiration(sessionUser)) {
                   setUser(sessionUser);
                } else {
                   localStorage.removeItem('guardar_session');
                }
            }
        }
    }, []);

    const saveLogs = (newLogs: AdminLog[]) => {
        setAdminLogs(newLogs);
        localStorage.setItem('guardar_admin_logs', JSON.stringify(newLogs));
    };

    const addLog = (action: AdminLog['action'], targetUser: User, details: string) => {
        const newLog: AdminLog = {
            id: Date.now().toString(),
            action,
            adminId: user?.id || 'admin',
            targetUserId: targetUser.id,
            targetUserName: targetUser.username,
            details,
            timestamp: new Date().toISOString()
        };
        saveLogs([newLog, ...adminLogs]);
    };

    const checkExpiration = (u: User) => {
        if (u.isAdmin) return true;
        if (u.isBlocked) return false;
        if (!u.expirationDate) return true; 
        const now = new Date();
        const exp = new Date(u.expirationDate);
        return now < exp;
    };

    // --- AUTH ACTIONS ---

    const login = (username: string, password?: string) => {
        // Reload users from storage to ensure we have latest data
        const currentUsers = JSON.parse(localStorage.getItem('guardar_users') || '[]');
        const foundUser = currentUsers.find((u: User) => u.username === username);
        
        if (!foundUser) return { success: false, message: 'Usuário não encontrado' };
        
        if (foundUser.password !== password) {
            return { success: false, message: 'Senha incorreta' };
        }

        if (foundUser.isBlocked) {
             return { success: false, message: 'Acesso bloqueado pelo administrador.' };
        }

        if (!checkExpiration(foundUser)) {
             return { success: false, message: 'Seu acesso expirou. Contate o administrador.' };
        }

        if (foundUser.isFirstLogin) {
            return { success: true, requirePasswordChange: true, userId: foundUser.id };
        }

        setUser(foundUser);
        setUsers(currentUsers); 
        localStorage.setItem('guardar_session', foundUser.id);
        return { success: true };
    };

    const changePassword = (userId: string, newPassword: string) => {
        setUsers(prev => {
            const updated = prev.map(u => u.id === userId ? { ...u, password: newPassword, isFirstLogin: false } : u);
            localStorage.setItem('guardar_users', JSON.stringify(updated));
            
            // If updating current user, update session too
            const updatedUser = updated.find(u => u.id === userId);
            if (updatedUser) {
                setUser(updatedUser);
                localStorage.setItem('guardar_session', updatedUser.id);
            }
            return updated;
        });
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('guardar_session');
    };

    // --- ADMIN ACTIONS ---

    const generateRandomPassword = () => {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let password = "";
        for (let i = 0; i < 10; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    };

    const createUser = (data: { username: string; fullName: string; email: string; phone: string; daysValid: number }) => {
        if (users.some(u => u.username === data.username)) {
            throw new Error('Usuário já existe');
        }

        const password = generateRandomPassword();
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + data.daysValid);

        const newUser: User = {
            id: Date.now().toString(),
            username: data.username,
            password,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            isAdmin: false,
            isBlocked: false,
            isFirstLogin: true, // Forces password change
            expirationDate: expirationDate.toISOString(),
            createdAt: new Date().toISOString()
        };

        setUsers(prev => {
            const updated = [...prev, newUser];
            localStorage.setItem('guardar_users', JSON.stringify(updated));
            return updated;
        });

        addLog('create', newUser, `Plano de ${data.daysValid} dias`);
        return password;
    };

    const deleteUser = (id: string) => {
        const target = users.find(u => u.id === id);
        if (target) {
            addLog('delete', target, 'Exclusão permanente');
        }

        setUsers(prev => {
            const updated = prev.filter(u => u.id !== id);
            localStorage.setItem('guardar_users', JSON.stringify(updated));
            return updated;
        });
        // Cleanup data
        localStorage.removeItem(`guardar_data_${id}`);
    };

    const toggleBlockUser = (id: string) => {
        const target = users.find(u => u.id === id);
        if (!target) return;
        
        const newState = !target.isBlocked;
        setUsers(prev => {
            const updated = prev.map(u => u.id === id ? { ...u, isBlocked: newState } : u);
            localStorage.setItem('guardar_users', JSON.stringify(updated));
            return updated;
        });
        addLog('block', target, newState ? 'Bloqueado' : 'Desbloqueado');
    };

    const renewUser = (id: string, days: number) => {
        const target = users.find(u => u.id === id);
        if (!target) return;

        let newExpDate = new Date();
        setUsers(prev => {
            const updated = prev.map(u => {
                if (u.id === id) {
                    const currentExp = u.expirationDate ? new Date(u.expirationDate) : new Date();
                    // If already expired, start from now. If not, add to current.
                    const baseDate = currentExp < new Date() ? new Date() : currentExp;
                    baseDate.setDate(baseDate.getDate() + days);
                    newExpDate = baseDate;
                    return { ...u, expirationDate: baseDate.toISOString(), isBlocked: false }; // Unblock on renew
                }
                return u;
            });
            localStorage.setItem('guardar_users', JSON.stringify(updated));
            return updated;
        });

        addLog('renew', target, `Renovado por ${days} dias. Nova exp: ${newExpDate.toLocaleDateString()}`);
    };

    const resetPassword = (id: string) => {
        const target = users.find(u => u.id === id);
        if (!target) return '';

        const newPassword = generateRandomPassword();
        setUsers(prev => {
            const updated = prev.map(u => u.id === id ? { ...u, password: newPassword, isFirstLogin: true } : u);
            localStorage.setItem('guardar_users', JSON.stringify(updated));
            return updated;
        });
        
        addLog('reset', target, 'Senha resetada pelo admin');
        return newPassword;
    };

    const getUserStats = (id: string): UserStats => {
        const dataStr = localStorage.getItem(`guardar_data_${id}`);
        if (!dataStr) return { saldo: 0, totalInvestido: 0, totalTransacoes: 0 };
        
        const data = JSON.parse(dataStr);
        const transacoes = data.transacoes || [];
        const investimentos = data.investimentos || [];
        const futuro = data.futuro || [];

        const ganhos = transacoes.filter((t: any) => t.tipoPrincipal === 'ganho' || t.tipoPrincipal === 'entrada').reduce((acc: number, cur: any) => acc + Number(cur.valor), 0);
        const gastos = transacoes.filter((t: any) => t.tipoPrincipal === 'gasto' || t.tipoPrincipal === 'saida').reduce((acc: number, cur: any) => acc + Number(cur.valor), 0);
        const investido = investimentos.reduce((acc: number, i: any) => acc + i.atual, 0) + futuro.reduce((acc: number, i: any) => acc + i.guardado, 0);

        return {
            saldo: ganhos - gastos,
            totalInvestido: investido,
            totalTransacoes: transacoes.length
        };
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            changePassword,
            logout,
            users,
            adminLogs,
            createUser,
            deleteUser,
            toggleBlockUser,
            renewUser,
            resetPassword,
            getUserStats
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
