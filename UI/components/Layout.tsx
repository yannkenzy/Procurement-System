import { ReactNode, useState } from 'react';
import { useRouter } from 'next/router';
import {
  LayoutDashboard,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  FileText,
  Shield,
  Monitor,
  BarChart3,
  Trophy,
  Building,
  Download,
  Layers,
  Globe,
  Building2,
  Brain,
  Beaker,
} from 'lucide-react';
import { getCurrentUser, logout } from '../lib/auth';
import { toast } from 'react-hot-toast';

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

// Menu section type
interface MenuSection {
  title: string;
  badge?: string;
  items: {
    icon: any;
    label: string;
    href: string;
  }[];
}

// Organized menu sections - IT Tender Compliance System
const menuSections: MenuSection[] = [
  {
    title: 'Main',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
      { icon: Search, label: 'IT Tender Search', href: '/tender-search' },
      { icon: FileText, label: 'All IT Tenders', href: '/tenders' },
    ]
  },
  {
    title: 'Compliance',
    items: [
      { icon: Shield, label: 'Compliance Review', href: '/compliance-review' },
      { icon: Layers, label: 'RISA Frameworks', href: '/frameworks' },
    ]
  },
  {
    title: 'Private Sector',
    badge: 'Demo',
    items: [
      { icon: Globe, label: 'Web Scraping', href: '/scraping' },
      { icon: Building2, label: 'Private Tenders', href: '/private-tenders' },
      { icon: Brain, label: 'AI Insights', href: '/ai-insights' },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { icon: BarChart3, label: 'Analytics', href: '/analytics' },
      { icon: Trophy, label: 'Rankings', href: '/rankings' },
    ]
  },
  {
    title: 'Directory',
    items: [
      { icon: Building, label: 'Entities', href: '/entities' },
      { icon: Monitor, label: 'Live Monitor', href: '/live-monitoring' },
    ]
  },
  {
    title: 'System',
    items: [
      { icon: Download, label: 'Data Export', href: '/export' },
      { icon: Settings, label: 'Settings', href: '/settings' },
    ]
  }
];

export default function Layout({ children, title }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:relative lg:flex
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <img
              src="/risalogo.jpg"
              alt="RISA Logo"
              className="w-10 h-10 object-contain rounded-lg"
            />
            <div className="flex flex-col">
              <span className="text-xl font-bold text-gray-900">A.R.C</span>
              <span className="text-[10px] text-gray-500 font-medium leading-tight">AI Review for Compliance</span>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <div className="space-y-6">
            {menuSections.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <div className="px-3 mb-2 flex items-center gap-2">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {section.title}
                  </h3>
                  {section.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-amber-100 text-amber-700 rounded">
                      {section.badge}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const isActive = router.pathname === item.href;
                    return (
                      <button
                        key={item.href}
                        onClick={() => {
                          router.push(item.href);
                          setIsSidebarOpen(false);
                        }}
                        className={`
                          flex items-center w-full px-3 py-2 text-left text-sm font-medium rounded-lg transition-all duration-200
                          ${isActive 
                            ? 'bg-primary-50 text-primary-700 border-r-4 border-primary-600 shadow-sm' 
                            : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600'
                          }
                        `}
                      >
                        <item.icon className={`w-4 h-4 mr-3 flex-shrink-0 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* User info at bottom */}
        <div className="border-t border-gray-200 p-4 flex-shrink-0">
          <div className="flex items-center space-x-3 mb-3">
            <img
              src={user?.avatar || 'https://via.placeholder.com/40'}
              alt={user?.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.role}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors duration-200"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0 z-10">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="ml-4 lg:ml-0 text-2xl font-semibold text-gray-900">
                {title || 'Dashboard'}
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                />
              </div>
              <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 block h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="hidden sm:flex items-center space-x-3">
                <img
                  src={user?.avatar || 'https://via.placeholder.com/32'}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                />
                <span className="text-sm font-medium text-gray-700">{user?.name}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
} 