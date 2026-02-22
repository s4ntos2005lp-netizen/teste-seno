import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../hooks/AuthContext';
import { useState } from 'react';

export default function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, signOut } = useAuthContext();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { path: '/admin', icon: 'ri-dashboard-line', label: 'Dashboard' },
    { path: '/admin/planilha', icon: 'ri-file-excel-2-line', label: 'Planilha de Vendas' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Erro ao sair:', err);
    }
  };

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Botão Hamburger - Mobile/Tablet */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-[#0f1f33] border border-white/20 rounded-lg flex items-center justify-center shadow-md cursor-pointer hover:bg-[#1a2f47] transition-colors"
      >
        <i className="ri-menu-line text-xl text-white"></i>
      </button>

      {/* Overlay - Mobile/Tablet */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-screen w-64 bg-[#0f1f33] flex flex-col z-50 transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        {/* Botão Fechar - Mobile/Tablet */}
        <button
          onClick={closeSidebar}
          className="lg:hidden absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <i className="ri-close-line text-xl text-gray-400"></i>
        </button>

        <div className="p-6 border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-3 cursor-pointer" onClick={closeSidebar}>
            <img
              src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7b210ff9cd1e7cf7e09.png"
              alt="Seno Logo"
              className="h-10 w-10 object-contain rounded-lg"
            />
            <div>
              <h1 className="text-xl font-bold text-white">Seno</h1>
              <span className="text-xs text-[#f5941e] font-medium">ADMIN</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                isActive(item.path)
                  ? 'bg-[#f5941e] text-white shadow-md'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="w-5 h-5 flex items-center justify-center">
                <i className={`${item.icon} text-lg`}></i>
              </div>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#f5941e] flex items-center justify-center text-white font-bold text-sm">
                AD
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-white text-sm truncate">{profile?.name || 'Administrador'}</p>
                <p className="text-xs text-gray-500 truncate">{profile?.email || 'Admin'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 w-full text-gray-400 hover:text-red-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-logout-box-line text-lg"></i>
            </div>
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
