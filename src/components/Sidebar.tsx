import './Sidebar.css';
import rbsLogo from '../assets/rbs-logo.svg';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const Sidebar = ({ activeView, setActiveView }: SidebarProps) => {
  const menuItems = [
    'Dashboard Geral',
    'RBS TV',
    'G1',
    'GZH',
    'ATLTV',
    'Gaúcha',
    'Atlântida',
    '102.3',
    '92',
    'Zero Hora',
    'Diário Gaúcho',
    'Pioneiro',
    'Donna',
    'Destemperados',
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo-container">
          <img src={rbsLogo} alt="Grupo RBS" className="logo-image" />
        </div>
        <p className="sidebar-subtitle">RBS TV - Previsão de Vendas</p>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item}
            className={`nav-item ${activeView === item ? 'active' : ''}`}
            onClick={() => setActiveView(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;

