
export interface Transaction {
    id: number;
    categoria: string;
    valor: number;
    data: string;
    tipoPrincipal: 'ganho' | 'gasto' | 'entrada' | 'saida' | 'investir';
    subTipo?: 'avista' | 'fixo' | 'parcelado' | 'investimento' | 'estorno';
    parcelaAtual?: number;
    parcelasTotal?: number;
    isFixoBase?: boolean;
    isSimulado?: boolean;
    originalFixoId?: number;
}

export interface Investment {
    id: number;
    nome: string;
    atual: number;
    meta?: number;
    tipo?: string;
}

export interface FutureAccount {
    id: number;
    nome: string;
    guardado: number;
    valorTotal: number;
    dataVencimento?: string;
}

export interface ThemeConfig {
    color: string;
    level: string;
    name: string;
}

export interface User {
    id: string;
    username: string; // Used for login
    password?: string;
    fullName: string;
    email?: string;
    phone?: string;
    isAdmin: boolean;
    isBlocked: boolean;
    isFirstLogin: boolean; // Forces password change
    expirationDate?: string; // ISO String
    createdAt: string;
}

export interface AdminLog {
    id: string;
    action: 'create' | 'reset' | 'renew' | 'delete' | 'block';
    adminId: string;
    targetUserId: string;
    targetUserName: string;
    details: string;
    timestamp: string;
}
