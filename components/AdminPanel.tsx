
import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { Trash2, Lock, Unlock, RefreshCw, UserPlus, LogOut, Calendar, Copy, Check, KeyRound, AlertTriangle, Search, History, Users, PlusCircle } from 'lucide-react';
import { User } from '../types';

export const AdminPanel = () => {
    const { users, createUser, deleteUser, toggleBlockUser, renewUser, resetPassword, logout, adminLogs } = useAuth();
    
    // View State for Mobile (List vs Create)
    const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');

    // Form Create State
    const [formData, setFormData] = useState({
        username: '',
        fullName: '',
        email: '',
        phone: '',
        daysValid: '30'
    });

    // --- ACTION MODAL STATES ---
    type ActionType = 'reset' | 'renew' | 'delete' | 'create_success' | 'logs' | null;
    const [activeModal, setActiveModal] = useState<ActionType>(null);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Auxiliary states for modals
    const [newPassword, setNewPassword] = useState('');
    const [deleteConfirmation, setDeleteConfirmation] = useState('');

    const openModal = (type: ActionType, user: User | null = null) => {
        setSelectedUser(user);
        setActiveModal(type);
        setDeleteConfirmation('');
        setNewPassword(''); // Clear prev password
    };

    const closeModal = () => {
        setActiveModal(null);
        setSelectedUser(null);
        setDeleteConfirmation('');
    };

    // --- HANDLERS ---

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const pwd = createUser({
                username: formData.username,
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                daysValid: parseInt(formData.daysValid)
            });
            setNewPassword(pwd);
            setSelectedUser({ fullName: formData.fullName, username: formData.username } as User);
            setFormData({ username: '', fullName: '', email: '', phone: '', daysValid: '30' });
            setActiveModal('create_success');
        } catch (err: any) {
            alert(err.message);
        }
    };

    const confirmResetPassword = () => {
        if (!selectedUser) return;
        const pwd = resetPassword(selectedUser.id);
        setNewPassword(pwd);
        // Modal stays open to show password
    };

    const confirmRenew = () => {
        if (!selectedUser) return;
        renewUser(selectedUser.id, 30);
        closeModal();
    };

    const confirmDelete = () => {
        if (!selectedUser) return;
        if (deleteConfirmation !== 'EXCLUIR') return;
        deleteUser(selectedUser.id);
        closeModal();
    };

    const filteredUsers = users.filter(u => !u.isAdmin).filter(u => 
        u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('pt-BR');
    };

    const isExpired = (dateStr?: string) => {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date();
    };

    return (
        <div className="min-h-screen bg-[#09090A] text-white font-sans pb-24 md:pb-0">
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-center bg-[#121214] p-6 rounded-3xl border border-zinc-800 shadow-lg gap-4">
                    <div className="text-center md:text-left">
                        <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center justify-center md:justify-start gap-3">
                            🛡️ Painel Admin
                        </h1>
                        <p className="text-zinc-500 mt-1 text-sm">Gerencie clientes do Guarda+</p>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                         <button onClick={() => openModal('logs')} className="flex-1 md:flex-none justify-center px-4 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold flex items-center gap-2 transition-colors text-sm">
                            <History size={18} /> Logs
                        </button>
                        <button onClick={logout} className="flex-1 md:flex-none justify-center px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl font-bold flex items-center gap-2 transition-colors text-sm">
                            <LogOut size={18} /> Sair
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Create User Panel (Visible on Desktop OR if activeTab is 'create') */}
                    <div className={`bg-[#121214] p-6 rounded-3xl border border-zinc-800 shadow-lg h-fit ${activeTab === 'create' ? 'block' : 'hidden lg:block'}`}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                                <UserPlus size={24} />
                            </div>
                            <h2 className="text-xl font-bold">Novo Cadastro</h2>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1 block mb-1">Nome Completo</label>
                                <input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" placeholder="Ex: João Silva" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1 block mb-1">Usuário (Login)</label>
                                <input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" placeholder="Ex: @joao.silva" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1 block mb-1">Email</label>
                                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" placeholder="cliente@email.com" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1 block mb-1">Telefone / WhatsApp</label>
                                <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none" placeholder="(00) 00000-0000" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1 block mb-1">Plano de Acesso</label>
                                <select value={formData.daysValid} onChange={e => setFormData({...formData, daysValid: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500 outline-none">
                                    <option value="30">30 Dias (Mensal)</option>
                                    <option value="60">60 Dias (Bimestral)</option>
                                    <option value="90">90 Dias (Trimestral)</option>
                                    <option value="180">180 Dias (Semestral)</option>
                                    <option value="365">365 Dias (Anual)</option>
                                </select>
                            </div>

                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all mt-4">
                                Criar Acesso & Gerar Senha
                            </button>
                        </form>
                    </div>

                    {/* User List Panel (Visible on Desktop OR if activeTab is 'list') */}
                    <div className={`lg:col-span-2 bg-[#121214] p-6 rounded-3xl border border-zinc-800 shadow-lg flex flex-col ${activeTab === 'list' ? 'block' : 'hidden lg:flex'}`}>
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                            <h2 className="text-xl font-bold">Clientes Ativos</h2>
                            <div className="relative w-full sm:w-auto">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                                <input 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Buscar cliente..." 
                                    className="bg-zinc-900 border border-zinc-800 rounded-full py-2 pl-10 pr-4 text-sm focus:border-blue-500 outline-none w-full sm:w-64"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr className="text-zinc-500 text-xs uppercase border-b border-zinc-800">
                                        <th className="pb-3 pl-2">Cliente</th>
                                        <th className="pb-3">Contato</th>
                                        <th className="pb-3">Status</th>
                                        <th className="pb-3">Expira Em</th>
                                        <th className="pb-3 text-right pr-2">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-zinc-500">Nenhum cliente encontrado.</td>
                                        </tr>
                                    )}
                                    {filteredUsers.map(u => {
                                        const expired = isExpired(u.expirationDate);
                                        return (
                                            <tr key={u.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
                                                <td className="py-4 pl-2">
                                                    <p className="font-bold text-white">{u.fullName}</p>
                                                    <p className="text-zinc-500 text-xs">@{u.username}</p>
                                                </td>
                                                <td className="py-4 text-zinc-400">
                                                    <p>{u.email}</p>
                                                    <p className="text-xs">{u.phone}</p>
                                                </td>
                                                <td className="py-4">
                                                    {u.isBlocked ? (
                                                        <span className="px-2 py-1 rounded bg-red-500/10 text-red-500 text-xs font-bold border border-red-500/20">BLOQUEADO</span>
                                                    ) : expired ? (
                                                        <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-500 text-xs font-bold border border-orange-500/20">EXPIRADO</span>
                                                    ) : (
                                                        <span className="px-2 py-1 rounded bg-green-500/10 text-green-500 text-xs font-bold border border-green-500/20">ATIVO</span>
                                                    )}
                                                </td>
                                                <td className={`py-4 font-medium ${expired ? 'text-orange-500' : 'text-zinc-300'}`}>
                                                    {formatDate(u.expirationDate)}
                                                </td>
                                                <td className="py-4 text-right pr-2">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button onClick={() => openModal('reset', u)} title="Resetar Senha" className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"><KeyRound size={18} /></button>
                                                        <button onClick={() => openModal('renew', u)} title="Renovar Assinatura" className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-blue-500 transition-colors"><RefreshCw size={18} /></button>
                                                        <button onClick={() => openModal('delete', u)} title="Excluir Cliente" className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Bottom Navigation for Admin */}
            <div className="lg:hidden fixed bottom-0 left-0 w-full h-16 bg-[#121214] border-t border-zinc-800 flex items-center z-40">
                <button 
                    onClick={() => setActiveTab('list')}
                    className={`flex-1 flex flex-col items-center justify-center h-full transition-colors ${activeTab === 'list' ? 'text-blue-500' : 'text-zinc-500'}`}
                >
                    <Users size={24} />
                    <span className="text-[10px] font-bold uppercase mt-1">Clientes</span>
                </button>
                <button 
                    onClick={() => setActiveTab('create')}
                    className={`flex-1 flex flex-col items-center justify-center h-full transition-colors ${activeTab === 'create' ? 'text-blue-500' : 'text-zinc-500'}`}
                >
                    <PlusCircle size={24} />
                    <span className="text-[10px] font-bold uppercase mt-1">Novo</span>
                </button>
            </div>

            {/* --- MODALS --- */}

            {/* 1. Created Success Modal */}
            {activeModal === 'create_success' && selectedUser && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-[fade-in_0.2s]">
                    <div className="bg-[#121214] border border-zinc-700 p-8 rounded-3xl w-full max-w-md shadow-2xl relative">
                        <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check size={32} strokeWidth={3} />
                        </div>
                        <h3 className="text-2xl font-black text-center mb-6">Cliente Criado!</h3>
                        
                        <div className="space-y-4 bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
                            <div>
                                <p className="text-xs text-zinc-500 uppercase font-bold">Nome</p>
                                <p className="text-white font-medium">{selectedUser.fullName}</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 uppercase font-bold">Login</p>
                                <p className="text-white font-medium">@{selectedUser.username}</p>
                            </div>
                            <div className="pt-2 border-t border-zinc-800">
                                <p className="text-xs text-blue-400 uppercase font-bold mb-1">Senha Temporária</p>
                                <div className="flex items-center gap-2 bg-black/30 p-3 rounded-lg border border-zinc-700/50">
                                    <code className="text-xl font-mono text-white tracking-wider flex-1">{newPassword}</code>
                                    <button onClick={() => navigator.clipboard.writeText(newPassword)} className="text-zinc-500 hover:text-white"><Copy size={18}/></button>
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-zinc-500 mt-4 text-center leading-relaxed">
                            ⚠️ Esta senha deve ser informada ao cliente.<br/>
                            Ele será obrigado a criar uma nova senha no primeiro acesso.
                        </p>

                        <button onClick={closeModal} className="mt-6 w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl transition-colors">
                            Fechar
                        </button>
                    </div>
                </div>
            )}

            {/* 2. Reset Password Modal */}
            {activeModal === 'reset' && selectedUser && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-[fade-in_0.2s]">
                    <div className="bg-[#121214] border border-zinc-700 p-8 rounded-3xl w-full max-w-md shadow-2xl">
                        {!newPassword ? (
                            <>
                                <h3 className="text-xl font-bold mb-2">Resetar Senha?</h3>
                                <p className="text-zinc-400 text-sm mb-6">
                                    Tem certeza que deseja gerar uma nova senha para <span className="text-white font-bold">{selectedUser.fullName}</span>?
                                    O cliente precisará redefinir no próximo acesso.
                                </p>
                                <div className="flex gap-3">
                                    <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-zinc-700 text-zinc-400 font-bold hover:bg-zinc-800">Cancelar</button>
                                    <button onClick={confirmResetPassword} className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500">Confirmar</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <h3 className="text-xl font-bold mb-4 text-center">Nova Senha Gerada!</h3>
                                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 mb-6">
                                    <div className="flex items-center gap-2">
                                        <code className="text-xl font-mono text-white tracking-wider flex-1 text-center">{newPassword}</code>
                                        <button onClick={() => navigator.clipboard.writeText(newPassword)} className="text-zinc-500 hover:text-white"><Copy size={18}/></button>
                                    </div>
                                </div>
                                <button onClick={closeModal} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl">Fechar</button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* 3. Renew Modal */}
            {activeModal === 'renew' && selectedUser && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-[fade-in_0.2s]">
                     <div className="bg-[#121214] border border-zinc-700 p-8 rounded-3xl w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold mb-6">Renovar Assinatura</h3>
                        
                        <div className="space-y-3 mb-6 text-sm">
                            <div className="flex justify-between">
                                <span className="text-zinc-500">Cliente:</span>
                                <span className="font-bold">{selectedUser.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-zinc-500">Expiração Atual:</span>
                                <span className="font-mono">{formatDate(selectedUser.expirationDate)}</span>
                            </div>
                            <div className="flex justify-between text-green-500">
                                <span>Adicionar:</span>
                                <span className="font-bold">+30 Dias</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-zinc-700 text-zinc-400 font-bold hover:bg-zinc-800">Cancelar</button>
                            <button onClick={confirmRenew} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-500">Confirmar Renovação</button>
                        </div>
                     </div>
                </div>
            )}

            {/* 4. Delete Modal */}
            {activeModal === 'delete' && selectedUser && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-[fade-in_0.2s]">
                    <div className="bg-[#121214] border border-red-900/50 p-8 rounded-3xl w-full max-w-md shadow-2xl">
                        <div className="flex items-center gap-3 text-red-500 mb-4">
                            <AlertTriangle size={32} />
                            <h3 className="text-xl font-black">ATENÇÃO: Exclusão Permanente</h3>
                        </div>
                        
                        <div className="bg-red-500/10 p-4 rounded-xl border border-red-500/20 mb-6 text-sm text-red-200">
                            <p className="mb-2">Você está prestes a excluir <strong>{selectedUser.fullName}</strong> (@{selectedUser.username}).</p>
                            <p className="font-bold">❌ ESTA AÇÃO NÃO PODE SER DESFEITA!</p>
                            <ul className="list-disc list-inside mt-2 opacity-80">
                                <li>Histórico de pagamentos</li>
                                <li>Metas criadas</li>
                                <li>Investimentos registrados</li>
                            </ul>
                        </div>

                        <p className="text-sm text-zinc-400 mb-2">Para confirmar, digite: <strong>EXCLUIR</strong></p>
                        <input 
                            value={deleteConfirmation}
                            onChange={(e) => setDeleteConfirmation(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-white focus:border-red-500 outline-none mb-6"
                            placeholder="Digite EXCLUIR"
                        />

                        <div className="flex gap-3">
                            <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-zinc-700 text-zinc-400 font-bold hover:bg-zinc-800">Cancelar</button>
                            <button 
                                onClick={confirmDelete} 
                                disabled={deleteConfirmation !== 'EXCLUIR'}
                                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 5. Logs Modal */}
            {activeModal === 'logs' && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-[fade-in_0.2s]">
                    <div className="bg-[#121214] border border-zinc-700 rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[80vh]">
                        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2"><History size={20}/> Logs de Auditoria</h3>
                            <button onClick={closeModal} className="text-zinc-500 hover:text-white">✕</button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {adminLogs.length === 0 && <p className="text-zinc-500 text-center">Nenhum registro encontrado.</p>}
                            {adminLogs.map(log => (
                                <div key={log.id} className="flex gap-4 items-start text-sm border-b border-zinc-800/50 pb-4 last:border-0">
                                    <div className="min-w-[140px] text-zinc-500 text-xs font-mono pt-1">
                                        {new Date(log.timestamp).toLocaleString('pt-BR')}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded border ${
                                                log.action === 'delete' ? 'border-red-500/30 text-red-400 bg-red-500/10' :
                                                log.action === 'create' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' :
                                                'border-zinc-700 text-zinc-400 bg-zinc-800'
                                            }`}>
                                                {log.action}
                                            </span>
                                            <span className="font-bold text-white">{log.targetUserName}</span>
                                        </div>
                                        <p className="text-zinc-400">{log.details}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
