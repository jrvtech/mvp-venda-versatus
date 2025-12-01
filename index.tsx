import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

// --- TYPES ---
interface User {
  name: string;
  role: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

interface Client {
  id: number;
  name: string;
  document: string;
  ie: string;
  city: string;
  uf: string;
  phone: string;
}

interface Product {
  id: number;
  description: string;
  unit: string;
  price: number;
  stock: number; // Added stock
}

interface DropdownItem {
  id: number;
  label: string;
}

interface DropdownData {
  docTypes: DropdownItem[];
  operations: DropdownItem[];
  natureza: DropdownItem[];
  pagamentos: DropdownItem[];
  priceTables: DropdownItem[]; // Added price tables
  cfops: DropdownItem[]; // Added CFOPs
}

interface OrderItem {
  id: number;
  description: string;
  complement: string;
  unit: string;
  qty: number;
  price: number;
  discount: number;
  total: number;
  cfop: number;
  application: string;
}

// --- ICONS (Inline SVG for zero dependencies) ---
const Icons = {
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Lock: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Save: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  LogOut: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Copy: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  RotateCcw: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>,
  FileText: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
};

// --- MOCK API ---
const mockApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (username === 'admin' && password === 'admin') {
          resolve({ token: 'abc-123', user: { name: 'Admin User', role: 'Manager' } });
        } else {
          reject('Credenciais inválidas');
        }
      }, 800);
    });
  },
  
  searchClients: async (query: string): Promise<Client[]> => {
    return new Promise(resolve => setTimeout(() => resolve([
      { id: 1, name: 'Mercado Silva LTDA', document: '12.345.678/0001-90', ie: '123.456.789', city: 'São Paulo', uf: 'SP', phone: '(11) 98765-4321' },
      { id: 2, name: 'Padaria Central', document: '98.765.432/0001-10', ie: '987.654.321', city: 'Rio de Janeiro', uf: 'RJ', phone: '(21) 91234-5678' },
    ].filter(c => c.name.toLowerCase().includes(query.toLowerCase()))), 300));
  },

  searchProducts: async (query: string): Promise<Product[]> => {
    return new Promise(resolve => setTimeout(() => resolve([
      { id: 101, description: 'Refrigerante Cola 2L', unit: 'UN', price: 8.50, stock: 150 },
      { id: 102, description: 'Arroz Branco 5kg', unit: 'PCT', price: 24.90, stock: 45 },
      { id: 103, description: 'Sabão em Pó 1kg', unit: 'CX', price: 12.30, stock: 89 },
      { id: 104, description: 'Leite Integral 1L', unit: 'UN', price: 4.50, stock: 200 },
    ].filter(p => p.description.toLowerCase().includes(query.toLowerCase()))), 300));
  },

  getDataForDropdowns: async (): Promise<DropdownData> => {
    return Promise.resolve({
      docTypes: [{ id: 13, label: 'Pedido de Venda' }, { id: 14, label: 'Orçamento' }],
      operations: [{ id: 33, label: 'Venda s/ Movto Fiscal' }, { id: 34, label: 'Venda c/ Nota Fiscal' }],
      natureza: [{ id: 3, label: 'Venda de mercadoria' }, { id: 4, label: 'Bonificação' }],
      pagamentos: [{ id: 1, label: 'A vista' }, { id: 2, label: '30 Dias' }, { id: 3, label: '30/60/90 Dias' }],
      priceTables: [{ id: 1, label: 'Varejo' }, { id: 2, label: 'Atacado' }, { id: 3, label: 'Promocional' }],
      cfops: [{ id: 5102, label: 'Venda mercadoria adquirida de terceiros' }, { id: 5405, label: 'Venda merc. ST' }]
    });
  }
};

// --- COMPONENTS ---

// 1. LOGIN SCREEN
const LoginScreen = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await mockApi.login(username, password);
      onLogin(data.user);
    } catch (err) {
      setError(err as string);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1e293b 0%, #2563eb 100%)' }}>
      <div className="card" style={{ width: '400px', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: 'var(--primary)', margin: 0 }}>Gestão de Vendas</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Faça login para continuar</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Usuário</label>
            <div style={{ position: 'relative' }}>
              <input 
                className="form-control" 
                style={{ paddingLeft: '2.5rem' }}
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
              />
              <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Icons.User />
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Senha</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="password" 
                className="form-control"
                style={{ paddingLeft: '2.5rem' }}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="admin"
              />
              <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Icons.Lock />
              </div>
            </div>
          </div>
          {error && <div style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#94a3b8' }}>
            <p style={{ margin: 0 }}>Credenciais de teste:</p>
            <p style={{ margin: '0.25rem 0 0', fontWeight: 500, color: '#cbd5e1' }}>Usuário: admin / Senha: admin</p>
          </div>
        </form>
      </div>
    </div>
  );
};

// 2. MAIN APPLICATION COMPONENT
const App = () => {
  const [user, setUser] = useState<User | null>(null);

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return <SalesOrder user={user} onLogout={() => setUser(null)} />;
};

// 3. SALES ORDER PAGE
interface GeneralState {
  natureza: number;
  formaOp: number;
  docNum: string;
  date: string;
  client: Client | null;
  clientSearch: string;
  commissioned: string;
}

interface ItemInputState {
  product: Product | null;
  search: string;
  qty: number | string;
  unit: string;
  price: number | string;
  complement: string;
  stock: number;
  priceTable: number;
  application: string;
  cfop: number;
  discount: number;
}

const SalesOrder = ({ user, onLogout }: { user: User; onLogout: () => void }) => {
  const [activeTab, setActiveTab] = useState('items'); // Start on items for demo purposes
  const [dropdowns, setDropdowns] = useState<DropdownData>({ docTypes: [], operations: [], natureza: [], pagamentos: [], priceTables: [], cfops: [] });
  
  // Form State
  const [header, setHeader] = useState({ id: '00123', docType: 13, operation: 33, status: 'Normal' });
  const [general, setGeneral] = useState<GeneralState>({
    natureza: 3, formaOp: 1, docNum: '', date: new Date().toISOString().slice(0, 10),
    client: null, clientSearch: '', commissioned: ''
  });
  const [items, setItems] = useState<OrderItem[]>([]);
  const [payment, setPayment] = useState<{ condition: number; installments: any[] }>({ condition: 1, installments: [] });
  const [obs, setObs] = useState('');

  // Item Input State
  const [itemInput, setItemInput] = useState<ItemInputState>({
    product: null, search: '', qty: 1, unit: 'UN', price: 0,
    complement: '', stock: 0, priceTable: 1, application: '', cfop: 5102, discount: 0
  });
  
  const [activeItemSubTab, setActiveItemSubTab] = useState('item');

  // Load dropdown data
  useEffect(() => {
    mockApi.getDataForDropdowns().then(setDropdowns);
  }, []);

  // Update installments when payment condition changes
  useEffect(() => {
    // Simple mock logic for installments
    if (payment.condition == 1) { // A vista
      setPayment(prev => ({ ...prev, installments: [{ n: 1, date: new Date().toISOString().slice(0, 10), value: calculateTotal() }] }));
    } else if (payment.condition == 2) { // 30 Dias
      const d = new Date(); d.setDate(d.getDate() + 30);
      setPayment(prev => ({ ...prev, installments: [{ n: 1, date: d.toISOString().slice(0, 10), value: calculateTotal() }] }));
    } else { // 30/60/90 (Simplified to 3)
      const total = calculateTotal();
      const part = total / 3;
      const arr = [];
      for(let i=1; i<=3; i++) {
        const d = new Date(); d.setDate(d.getDate() + (i*30));
        arr.push({ n: i, date: d.toISOString().slice(0, 10), value: part });
      }
      setPayment(prev => ({ ...prev, installments: arr }));
    }
  }, [payment.condition, items]);

  const calculateTotal = () => items.reduce((acc, item) => acc + item.total, 0);

  const handleAddItem = () => {
    if (!itemInput.product) return;
    const price = parseFloat(itemInput.price as string);
    const qty = parseFloat(itemInput.qty as string);
    const totalRaw = qty * price;
    const total = totalRaw - (totalRaw * (itemInput.discount / 100));

    const newItem: OrderItem = {
      id: itemInput.product.id,
      description: itemInput.product.description,
      complement: itemInput.complement,
      unit: itemInput.unit,
      qty: qty,
      price: price,
      discount: itemInput.discount,
      total: total,
      cfop: itemInput.cfop,
      application: itemInput.application
    };
    setItems([...items, newItem]);
    // Reset inputs but keep context if needed
    setItemInput({ 
      product: null, search: '', qty: 1, unit: 'UN', price: 0,
      complement: '', stock: 0, priceTable: 1, application: '', cfop: 5102, discount: 0
    });
  };

  const handleProductSearch = async (val: string) => {
    setItemInput(prev => ({ ...prev, search: val }));
    if (val.length > 2) {
      // Mock search trigger
    }
  };

  const selectProduct = (prod: Product) => {
    setItemInput({ 
      ...itemInput, 
      product: prod, 
      search: prod.description, 
      price: prod.price, 
      unit: prod.unit,
      stock: prod.stock,
      complement: '' 
    });
  };

  const handleClientSearch = async (val: string) => {
    setGeneral(prev => ({ ...prev, clientSearch: val }));
    // Simulate search logic here, ideally a dropdown appears
    if (val.length > 2) {
       const res = await mockApi.searchClients(val);
       if(res.length > 0) setGeneral(prev => ({...prev, client: res[0]})); // Auto-select first for demo
    }
  };

  const total = calculateTotal();

  // Helper for input style in the dense form
  const denseInputStyle = { padding: '0.35rem 0.5rem', fontSize: '0.8rem' };
  const denseLabelStyle = { fontSize: '0.7rem', marginBottom: '0.1rem', color: '#64748b' };

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', height: '95vh' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexShrink: 0 }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: 'var(--text-main)', fontSize: '1.25rem' }}>Documento de Venda</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Operador: {user.name}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
           <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} onClick={onLogout}><Icons.LogOut /> Sair</button>
        </div>
      </div>

      {/* Primary Info Card */}
      <div className="card" style={{ marginBottom: '0.5rem', padding: '0.75rem', flexShrink: 0 }}>
        <div className="row" style={{ alignItems: 'end' }}>
          <div className="col-auto" style={{ width: '80px' }}>
             <label className="form-label" style={{ fontSize: '0.7rem' }}>ID</label>
             <input className="form-control" style={denseInputStyle} value={header.id} readOnly />
          </div>
          <div className="col">
             <label className="form-label" style={{ fontSize: '0.7rem' }}>Tipo documento</label>
             <select className="form-control" style={denseInputStyle} value={header.docType} onChange={e => setHeader({...header, docType: Number(e.target.value)})}>
               {dropdowns.docTypes.map(d => <option key={d.id} value={d.id}>{d.id} - {d.label}</option>)}
             </select>
          </div>
          <div className="col">
             <label className="form-label" style={{ fontSize: '0.7rem' }}>Operação</label>
             <select className="form-control" style={denseInputStyle} value={header.operation} onChange={e => setHeader({...header, operation: Number(e.target.value)})}>
               {dropdowns.operations.map(d => <option key={d.id} value={d.id}>{d.id} - {d.label}</option>)}
             </select>
          </div>
          <div className="col-auto">
             <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Situação documento</div>
             <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '0.9rem' }}>{header.status}</div>
          </div>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="tabs">
          <div className={`tab ${activeTab === 'geral' ? 'active' : ''}`} onClick={() => setActiveTab('geral')}>Geral</div>
          <div className={`tab ${activeTab === 'items' ? 'active' : ''}`} onClick={() => setActiveTab('items')}>Item de estoque</div>
          <div className={`tab ${activeTab === 'fechamento' ? 'active' : ''}`} onClick={() => setActiveTab('fechamento')}>Fechamento</div>
          <div className={`tab ${activeTab === 'obs' ? 'active' : ''}`} onClick={() => setActiveTab('obs')}>Observação</div>
        </div>

        <div style={{ padding: '0', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          
          {/* GERAL TAB */}
          {activeTab === 'geral' && (
            <div className="animate-fade" style={{ padding: '1.5rem', overflowY: 'auto' }}>
              <div className="row form-group">
                 <div className="col">
                    <label className="form-label">Documento atender</label>
                    <input className="form-control" placeholder="Buscar documento..." />
                 </div>
              </div>
              
              <div className="row form-group">
                 <div className="col-6">
                    <label className="form-label">Natureza de operação</label>
                    <select className="form-control" value={general.natureza} onChange={e => setGeneral({...general, natureza: Number(e.target.value)})}>
                      {dropdowns.natureza.map(n => <option key={n.id} value={n.id}>{n.id} - {n.label}</option>)}
                    </select>
                 </div>
                 <div className="col-3">
                    <label className="form-label">Forma operação</label>
                    <select className="form-control"><option>Padrão</option></select>
                 </div>
              </div>

              <div className="row form-group">
                 <div className="col-4">
                    <label className="form-label">Nº Documento</label>
                    <input className="form-control" value={general.docNum} onChange={e => setGeneral({...general, docNum: e.target.value})} />
                 </div>
                 <div className="col-4">
                    <label className="form-label">Data Emissão</label>
                    <input type="date" className="form-control" value={general.date} onChange={e => setGeneral({...general, date: e.target.value})} />
                 </div>
              </div>

              <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border)' }} />
              
              <div className="row form-group">
                 <div className="col">
                    <label className="form-label">Cliente (Busque por nome)</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        className="form-control" 
                        value={general.clientSearch}
                        onChange={e => handleClientSearch(e.target.value)}
                        placeholder="Digite para buscar..."
                      />
                      <button className="btn btn-secondary" onClick={() => handleClientSearch('a')}><Icons.Search /></button>
                    </div>
                 </div>
              </div>

              {general.client && (
                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                    <div className="row form-group">
                        <div className="col-4">
                            <label className="form-label">CNPJ/CPF</label>
                            <input className="form-control" readOnly value={general.client.document} />
                        </div>
                        <div className="col-8">
                            <label className="form-label">UF / Cidade</label>
                            <input className="form-control" readOnly value={`${general.client.uf} - ${general.client.city}`} />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-4">
                            <label className="form-label">Inscrição Estadual</label>
                            <input className="form-control" readOnly value={general.client.ie} />
                        </div>
                        <div className="col-8">
                            <label className="form-label">Razão Social</label>
                            <input className="form-control" readOnly value={general.client.name} />
                        </div>
                    </div>
                </div>
              )}
            </div>
          )}

          {/* ITEMS TAB (REDESIGNED) */}
          {activeTab === 'items' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
               
               {/* TOP: GRID / TABLE */}
               <div className="table-container" style={{ flex: 1, borderBottom: '1px solid var(--border)', overflowY: 'auto' }}>
                  <table style={{ borderTop: 'none' }}>
                    <thead style={{ position: 'sticky', top: 0, zIndex: 1, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                      <tr>
                        <th style={{ width: '50px' }}>Id</th>
                        <th>Descrição</th>
                        <th style={{ width: '60px' }}>Un.</th>
                        <th style={{ width: '80px', textAlign: 'right' }}>Qtd</th>
                        <th style={{ width: '100px', textAlign: 'right' }}>Vlr Unit.</th>
                        <th style={{ width: '100px', textAlign: 'right' }}>Total</th>
                        <th style={{ width: '80px', textAlign: 'right' }}>% Desc</th>
                        <th style={{ width: '100px', textAlign: 'right' }}>Total Líq.</th>
                        <th style={{ width: '50px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 && (
                          <tr><td colSpan={9} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Nenhum item lançado. Utilize o formulário abaixo.</td></tr>
                      )}
                      {items.map((item, idx) => (
                        <tr key={idx} style={{ backgroundColor: idx === items.length - 1 ? '#eff6ff' : 'transparent' }}>
                          <td>{item.id}</td>
                          <td>
                            {item.description}
                            {item.complement && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.complement}</div>}
                          </td>
                          <td>{item.unit}</td>
                          <td style={{ textAlign: 'right' }}>{item.qty}</td>
                          <td style={{ textAlign: 'right' }}>{item.price.toFixed(2)}</td>
                          <td style={{ textAlign: 'right' }}>{(item.qty * item.price).toFixed(2)}</td>
                          <td style={{ textAlign: 'right' }}>{item.discount.toFixed(2)}</td>
                          <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{item.total.toFixed(2)}</td>
                          <td>
                             <button className="btn btn-danger" style={{ padding: '0.25rem', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                               <div style={{ transform: 'scale(0.8)' }}><Icons.Trash /></div>
                             </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>

               {/* MIDDLE: STATUS BAR */}
               <div style={{ padding: '0.5rem 1rem', background: '#f1f5f9', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}><Icons.FileText /> Novo</button>
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}><Icons.Trash /> Excluir</button>
                  </div>
                  <div style={{ display: 'flex', gap: '2rem' }}>
                      <span>Situação do item: <strong>Normal</strong></span>
                      <span>Nr. Itens: <strong>{items.length}</strong></span>
                  </div>
                  <div>
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Seleção F9</button>
                  </div>
               </div>

               {/* BOTTOM: FORM DETAILS */}
               <div style={{ height: '320px', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
                  
                  {/* Internal Tabs */}
                  <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: '#fff', paddingLeft: '1rem' }}>
                      {['Item', 'Rateio', 'Localização', 'Comissionado'].map(tab => (
                          <div 
                            key={tab} 
                            onClick={() => setActiveItemSubTab(tab.toLowerCase())}
                            style={{ 
                                padding: '0.5rem 1rem', 
                                cursor: 'pointer', 
                                fontSize: '0.8rem',
                                borderBottom: activeItemSubTab === tab.toLowerCase() ? '2px solid var(--primary)' : '2px solid transparent',
                                color: activeItemSubTab === tab.toLowerCase() ? 'var(--primary)' : 'var(--text-secondary)',
                                fontWeight: activeItemSubTab === tab.toLowerCase() ? 600 : 400
                            }}
                          >
                              {tab}
                          </div>
                      ))}
                  </div>

                  {/* Form Content */}
                  <div style={{ padding: '1rem', flex: 1, overflowY: 'auto' }}>
                     {activeItemSubTab === 'item' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            
                            {/* Row 1: Item Search, Complement, Stock */}
                            <div className="row" style={{ gap: '1rem' }}>
                                <div style={{ flex: 3 }}>
                                    <label style={denseLabelStyle}>Item (Busque "Arroz")</label>
                                    <div style={{ position: 'relative' }}>
                                        <input 
                                            className="form-control"
                                            style={denseInputStyle}
                                            value={itemInput.search}
                                            onChange={e => handleProductSearch(e.target.value)}
                                            placeholder="Código ou descrição..."
                                        />
                                        <button style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', color: '#64748b', cursor: 'pointer' }}>
                                            <Icons.Search />
                                        </button>
                                        {/* Dropdown Results */}
                                        {itemInput.search.length > 2 && !itemInput.product && (
                                           <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, background: 'white', border: '1px solid var(--border)', zIndex: 100, borderRadius: '0.25rem', boxShadow: 'var(--shadow-md)', marginBottom: '4px' }}>
                                               <div style={{ padding: '0.5rem', fontSize: '0.7rem', color: '#64748b', borderBottom: '1px solid #f1f5f9' }}>Resultados encontrados:</div>
                                               <div 
                                                 style={{ padding: '0.5rem', cursor: 'pointer', fontSize: '0.8rem' }}
                                                 onClick={() => selectProduct({ id: 101, description: 'Refrigerante Cola 2L', unit: 'UN', price: 8.50, stock: 150 })}
                                               >
                                                 101 - Refrigerante Cola 2L
                                               </div>
                                               <div 
                                                 style={{ padding: '0.5rem', cursor: 'pointer', fontSize: '0.8rem' }}
                                                 onClick={() => selectProduct({ id: 102, description: 'Arroz Branco 5kg', unit: 'PCT', price: 24.90, stock: 45 })}
                                               >
                                                 102 - Arroz Branco 5kg
                                               </div>
                                           </div>
                                        )}
                                    </div>
                                </div>
                                <div style={{ flex: 3 }}>
                                    <label style={denseLabelStyle}>Descrição complementar</label>
                                    <input 
                                        className="form-control" 
                                        style={denseInputStyle} 
                                        value={itemInput.complement} 
                                        onChange={e => setItemInput({...itemInput, complement: e.target.value})}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>Saldo de estoque</label>
                                    <input className="form-control" style={{...denseInputStyle, textAlign: 'right', background: '#f1f5f9'}} readOnly value={itemInput.stock} />
                                </div>
                            </div>

                            {/* Row 2: Qty, Unit, Price Table, Unit Price, Total */}
                            <div className="row" style={{ gap: '1rem' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>Quantidade</label>
                                    <input 
                                        type="number" 
                                        className="form-control" 
                                        style={{...denseInputStyle, textAlign: 'right'}} 
                                        value={itemInput.qty} 
                                        onChange={e => setItemInput({...itemInput, qty: e.target.value})}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>Unidade</label>
                                    <input className="form-control" style={denseInputStyle} value={itemInput.unit} readOnly />
                                </div>
                                <div style={{ flex: 2 }}>
                                    <label style={denseLabelStyle}>Tabela de preço</label>
                                    <select 
                                        className="form-control" 
                                        style={denseInputStyle} 
                                        value={itemInput.priceTable} 
                                        onChange={e => setItemInput({...itemInput, priceTable: Number(e.target.value)})}
                                    >
                                        {dropdowns.priceTables.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                                    </select>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>Preço unitário</label>
                                    <input 
                                        type="number" 
                                        className="form-control" 
                                        style={{...denseInputStyle, textAlign: 'right'}} 
                                        value={itemInput.price} 
                                        onChange={e => setItemInput({...itemInput, price: e.target.value})}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>Preço total</label>
                                    <input 
                                        className="form-control" 
                                        style={{...denseInputStyle, textAlign: 'right', fontWeight: 'bold'}} 
                                        readOnly 
                                        value={(parseFloat(itemInput.qty as string) * parseFloat(itemInput.price as string)).toFixed(2)} 
                                    />
                                </div>
                            </div>

                            {/* Row 3: Application, CFOP, Discount, Final Price */}
                            <div className="row" style={{ gap: '1rem' }}>
                                <div style={{ flex: 3 }}>
                                    <label style={denseLabelStyle}>Aplicação</label>
                                    <input 
                                        className="form-control" 
                                        style={denseInputStyle} 
                                        value={itemInput.application} 
                                        onChange={e => setItemInput({...itemInput, application: e.target.value})}
                                    />
                                </div>
                                <div style={{ flex: 2 }}>
                                    <label style={denseLabelStyle}>CFOP</label>
                                    <select 
                                        className="form-control" 
                                        style={denseInputStyle} 
                                        value={itemInput.cfop} 
                                        onChange={e => setItemInput({...itemInput, cfop: Number(e.target.value)})}
                                    >
                                        {dropdowns.cfops.map(c => <option key={c.id} value={c.id}>{c.id} - {c.label}</option>)}
                                    </select>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>% Desconto</label>
                                    <input 
                                        type="number" 
                                        className="form-control" 
                                        style={{...denseInputStyle, textAlign: 'right', color: 'var(--danger)'}} 
                                        value={itemInput.discount} 
                                        onChange={e => setItemInput({...itemInput, discount: Number(e.target.value)})}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={denseLabelStyle}>Preço final</label>
                                    <input 
                                        className="form-control" 
                                        style={{...denseInputStyle, textAlign: 'right', fontWeight: 'bold', background: '#ecfdf5', color: '#047857'}} 
                                        readOnly 
                                        value={(
                                            (parseFloat(itemInput.qty as string) * parseFloat(itemInput.price as string)) * (1 - itemInput.discount/100)
                                        ).toFixed(2)} 
                                    />
                                </div>
                            </div>
                        </div>
                     )}
                  </div>
                  
                  {/* Action Bar inside form */}
                  <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', background: '#fff' }}>
                        <button className="btn btn-secondary" onClick={() => setItemInput({ 
                            product: null, search: '', qty: 1, unit: 'UN', price: 0,
                            complement: '', stock: 0, priceTable: 1, application: '', cfop: 5102, discount: 0
                        })}>Cancelar</button>
                        <button className="btn btn-primary" onClick={handleAddItem} disabled={!itemInput.product}>
                            <Icons.Check /> Confirmar Item
                        </button>
                  </div>
               </div>
            </div>
          )}

          {/* FECHAMENTO TAB */}
          {activeTab === 'fechamento' && (
            <div className="row" style={{ padding: '1.5rem', overflowY: 'auto' }}>
               <div className="col-4">
                  <h4 style={{ marginTop: 0 }}>Condições</h4>
                  <div className="form-group">
                     <label className="form-label">Condição de pagamento</label>
                     <select className="form-control" value={payment.condition} onChange={e => setPayment({...payment, condition: Number(e.target.value)})}>
                        {dropdowns.pagamentos.map(p => <option key={p.id} value={p.id}>{p.id} - {p.label}</option>)}
                     </select>
                  </div>
                  <div className="form-group">
                     <label className="form-label">Índice Econômico</label>
                     <select className="form-control"><option>1 - Real</option></select>
                  </div>
               </div>
               <div className="col-8">
                  <h4 style={{ marginTop: 0 }}>Parcelas</h4>
                  <div className="table-container" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', maxHeight: '300px', overflowY: 'auto' }}>
                     <table>
                       <thead>
                         <tr>
                           <th>Nº</th>
                           <th>Vencimento</th>
                           <th style={{ textAlign: 'right' }}>Valor</th>
                           <th>Cobrança</th>
                         </tr>
                       </thead>
                       <tbody>
                          {payment.installments.map((inst, idx) => (
                             <tr key={idx}>
                                <td>{inst.n}</td>
                                <td>{new Date(inst.date).toLocaleDateString()}</td>
                                <td style={{ textAlign: 'right' }}>{inst.value.toFixed(2)}</td>
                                <td>Boleto</td>
                             </tr>
                          ))}
                       </tbody>
                     </table>
                  </div>
                  <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                     <div>
                        <label className="form-label">Total a Pagar</label>
                        <input className="form-control" readOnly value={total.toFixed(2)} />
                     </div>
                     <div>
                        <label className="form-label">Troco</label>
                        <input className="form-control" readOnly value="0.00" />
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* OBSERVATION TAB */}
          {activeTab === 'obs' && (
            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
               <label className="form-label">Observações do pedido</label>
               <textarea 
                  className="form-control" 
                  style={{ flex: 1, resize: 'none' }}
                  value={obs} 
                  onChange={e => setObs(e.target.value)}
                  placeholder="Insira informações adicionais aqui..."
                />
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '0.75rem', background: '#f8fafc', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flexShrink: 0 }}>
           <button className="btn btn-secondary"><Icons.Copy /> Copiar</button>
           <button className="btn btn-secondary"><Icons.RotateCcw /> Desfazer</button>
           <div style={{ flex: 1 }}></div>
           <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Final:</span>
             <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)' }}>R$ {total.toFixed(2)}</span>
           </div>
           <button className="btn btn-primary"><Icons.Save /> Salvar Pedido</button>
        </div>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);