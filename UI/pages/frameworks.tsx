import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Layers,
  Shield,
  CheckCircle,
  AlertTriangle,
  Server,
  Monitor,
  Cpu,
  Wifi,
  HardDrive,
  Printer,
  Cloud,
  Lock,
  Database,
  Globe,
  Zap,
  FileText,
  ChevronDown,
  ChevronRight,
  Info,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';

// RISA IT Procurement Frameworks - Based on Rwanda ICT Standards
const RISA_FRAMEWORKS = [
  {
    id: 'fw-001',
    name: 'Desktop Computers & Laptops',
    icon: Monitor,
    category: 'Hardware',
    description: 'Standards for procurement of desktop computers and laptops for government use',
    lastUpdated: '2024-12-15',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Minimum Intel Core i5 or AMD Ryzen 5 processor (or equivalent)', priority: 'high' },
      { id: 'r2', text: 'Minimum 8GB RAM (16GB recommended for power users)', priority: 'high' },
      { id: 'r3', text: 'Minimum 256GB SSD storage', priority: 'high' },
      { id: 'r4', text: 'Energy Star certified or equivalent energy efficiency rating', priority: 'medium' },
      { id: 'r5', text: 'Minimum 3-year manufacturer warranty with on-site support', priority: 'high' },
      { id: 'r6', text: 'TPM 2.0 security chip required', priority: 'medium' },
      { id: 'r7', text: 'Windows 11 Pro or approved Linux distribution compatible', priority: 'high' },
    ],
  },
  {
    id: 'fw-002',
    name: 'Server Infrastructure',
    icon: Server,
    category: 'Hardware',
    description: 'Standards for server hardware procurement including rack and tower servers',
    lastUpdated: '2024-11-20',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Enterprise-grade Intel Xeon or AMD EPYC processors', priority: 'high' },
      { id: 'r2', text: 'ECC (Error Correcting Code) RAM required', priority: 'high' },
      { id: 'r3', text: 'Hot-swappable redundant power supplies', priority: 'high' },
      { id: 'r4', text: 'RAID controller with battery backup', priority: 'high' },
      { id: 'r5', text: 'Remote management capability (iLO, iDRAC, or equivalent)', priority: 'medium' },
      { id: 'r6', text: 'Minimum 5-year warranty with 4-hour response time', priority: 'high' },
      { id: 'r7', text: 'Compatible with government-approved virtualization platforms', priority: 'medium' },
    ],
  },
  {
    id: 'fw-003',
    name: 'UPS Systems (6-1000 KVA)',
    icon: Zap,
    category: 'Power & Infrastructure',
    description: 'Uninterruptible Power Supply standards for critical IT infrastructure',
    lastUpdated: '2024-10-05',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Online double-conversion topology required', priority: 'high' },
      { id: 'r2', text: 'Minimum 95% efficiency at full load', priority: 'medium' },
      { id: 'r3', text: 'Network management card with SNMP support', priority: 'high' },
      { id: 'r4', text: 'Minimum 15 minutes runtime at full load', priority: 'high' },
      { id: 'r5', text: 'Automatic bypass switch', priority: 'high' },
      { id: 'r6', text: 'Sealed lead-acid or lithium-ion batteries', priority: 'medium' },
      { id: 'r7', text: 'ISO 9001 certified manufacturer', priority: 'medium' },
    ],
  },
  {
    id: 'fw-004',
    name: 'Network Equipment',
    icon: Wifi,
    category: 'Networking',
    description: 'Standards for routers, switches, firewalls, and wireless access points',
    lastUpdated: '2024-09-18',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Managed switches with VLAN support required', priority: 'high' },
      { id: 'r2', text: 'Gigabit Ethernet minimum (10GbE for backbone)', priority: 'high' },
      { id: 'r3', text: 'SNMPv3 and SSH management protocols', priority: 'high' },
      { id: 'r4', text: 'IEEE 802.1X port-based authentication', priority: 'medium' },
      { id: 'r5', text: 'Quality of Service (QoS) support', priority: 'medium' },
      { id: 'r6', text: 'Wi-Fi 6 (802.11ax) for wireless access points', priority: 'medium' },
      { id: 'r7', text: 'Next-generation firewall capabilities for security appliances', priority: 'high' },
    ],
  },
  {
    id: 'fw-005',
    name: 'Storage Solutions',
    icon: HardDrive,
    category: 'Storage',
    description: 'Enterprise storage systems including SAN, NAS, and backup solutions',
    lastUpdated: '2024-08-22',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'RAID 5, 6, or 10 support minimum', priority: 'high' },
      { id: 'r2', text: 'Hot-swappable drives', priority: 'high' },
      { id: 'r3', text: 'Data-at-rest encryption (AES-256)', priority: 'high' },
      { id: 'r4', text: 'Replication support for disaster recovery', priority: 'medium' },
      { id: 'r5', text: 'Deduplication and compression capabilities', priority: 'medium' },
      { id: 'r6', text: 'iSCSI or Fibre Channel connectivity', priority: 'medium' },
      { id: 'r7', text: 'Minimum 99.999% availability SLA from vendor', priority: 'high' },
    ],
  },
  {
    id: 'fw-006',
    name: 'Printers & Multifunction Devices',
    icon: Printer,
    category: 'Peripherals',
    description: 'Standards for office printing equipment and multifunction devices',
    lastUpdated: '2024-07-10',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Network connectivity (Ethernet and Wi-Fi)', priority: 'high' },
      { id: 'r2', text: 'Secure print release functionality', priority: 'medium' },
      { id: 'r3', text: 'Duplex printing standard', priority: 'medium' },
      { id: 'r4', text: 'Energy Star certified', priority: 'medium' },
      { id: 'r5', text: 'Support for standard paper sizes (A4, A3, Legal)', priority: 'high' },
      { id: 'r6', text: 'Monthly duty cycle matching organizational needs', priority: 'high' },
      { id: 'r7', text: 'Locally available consumables and parts', priority: 'high' },
    ],
  },
  {
    id: 'fw-007',
    name: 'Cloud Services',
    icon: Cloud,
    category: 'Services',
    description: 'Requirements for cloud computing services (IaaS, PaaS, SaaS)',
    lastUpdated: '2024-11-30',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Data sovereignty - primary data center in Rwanda or approved region', priority: 'high' },
      { id: 'r2', text: 'ISO 27001 certified provider', priority: 'high' },
      { id: 'r3', text: 'SOC 2 Type II compliance', priority: 'high' },
      { id: 'r4', text: 'Minimum 99.9% uptime SLA', priority: 'high' },
      { id: 'r5', text: 'Data encryption in transit and at rest', priority: 'high' },
      { id: 'r6', text: 'Clear data portability and exit strategy', priority: 'medium' },
      { id: 'r7', text: 'Multi-factor authentication support', priority: 'high' },
    ],
  },
  {
    id: 'fw-008',
    name: 'Cybersecurity Solutions',
    icon: Lock,
    category: 'Security',
    description: 'Security software, services, and hardware requirements',
    lastUpdated: '2025-01-05',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Real-time threat detection and response', priority: 'high' },
      { id: 'r2', text: 'Integration with SIEM systems', priority: 'medium' },
      { id: 'r3', text: 'Automated patch management capabilities', priority: 'high' },
      { id: 'r4', text: 'Endpoint Detection and Response (EDR) features', priority: 'high' },
      { id: 'r5', text: 'Regular signature/definition updates', priority: 'high' },
      { id: 'r6', text: 'Centralized management console', priority: 'medium' },
      { id: 'r7', text: '24/7 security operations center support available', priority: 'medium' },
    ],
  },
  {
    id: 'fw-009',
    name: 'Software Licenses',
    icon: FileText,
    category: 'Software',
    description: 'Requirements for enterprise software procurement and licensing',
    lastUpdated: '2024-12-01',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Volume licensing for government organizations', priority: 'high' },
      { id: 'r2', text: 'Clear license terms and usage rights', priority: 'high' },
      { id: 'r3', text: 'Software Assurance or equivalent update program', priority: 'medium' },
      { id: 'r4', text: 'Audit-compliant license tracking', priority: 'high' },
      { id: 'r5', text: 'Compatibility with existing IT infrastructure', priority: 'high' },
      { id: 'r6', text: 'Local technical support availability', priority: 'medium' },
      { id: 'r7', text: 'Data format interoperability (open standards preferred)', priority: 'medium' },
    ],
  },
  {
    id: 'fw-010',
    name: 'CCTV & Surveillance Systems',
    icon: Globe,
    category: 'Security',
    description: 'Video surveillance and access control system standards',
    lastUpdated: '2024-06-15',
    status: 'active',
    requirements: [
      { id: 'r1', text: 'Minimum 2MP (1080p) resolution cameras', priority: 'high' },
      { id: 'r2', text: 'IP-based cameras with PoE support', priority: 'high' },
      { id: 'r3', text: 'H.265/HEVC video compression', priority: 'medium' },
      { id: 'r4', text: 'Minimum 30 days video retention storage', priority: 'high' },
      { id: 'r5', text: 'ONVIF Profile S compliance', priority: 'medium' },
      { id: 'r6', text: 'Weather-resistant for outdoor installations (IP66+)', priority: 'medium' },
      { id: 'r7', text: 'Integration capability with existing security systems', priority: 'medium' },
    ],
  },
];

export default function Frameworks() {
  const router = useRouter();
  const [expandedFramework, setExpandedFramework] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const categories = ['all', ...Array.from(new Set(RISA_FRAMEWORKS.map(f => f.category)))];

  const filteredFrameworks = selectedCategory === 'all'
    ? RISA_FRAMEWORKS
    : RISA_FRAMEWORKS.filter(f => f.category === selectedCategory);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">RISA IT Frameworks</h1>
            <p className="text-gray-600">
              IT procurement compliance frameworks and technical specifications for Rwanda
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-blue-100 text-blue-800">
            <Shield className="w-4 h-4" />
            {RISA_FRAMEWORKS.length} Active Frameworks
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">About RISA IT Frameworks</p>
              <p className="text-sm text-blue-700 mt-1">
                These frameworks define the minimum technical requirements for IT procurement in Rwanda.
                All government IT tenders should comply with these standards to ensure quality, security,
                and interoperability of IT systems across government institutions.
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {category === 'all' ? 'All Categories' : category}
            </button>
          ))}
        </div>

        {/* Frameworks Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{RISA_FRAMEWORKS.length}</p>
            <p className="text-sm text-gray-600">Total Frameworks</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-3xl font-bold text-green-600">
              {RISA_FRAMEWORKS.filter(f => f.category === 'Hardware').length}
            </p>
            <p className="text-sm text-gray-600">Hardware</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-3xl font-bold text-purple-600">
              {RISA_FRAMEWORKS.filter(f => f.category === 'Security' || f.category === 'Services').length}
            </p>
            <p className="text-sm text-gray-600">Security & Services</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-3xl font-bold text-orange-600">
              {RISA_FRAMEWORKS.reduce((sum, f) => sum + f.requirements.length, 0)}
            </p>
            <p className="text-sm text-gray-600">Total Requirements</p>
          </div>
        </div>

        {/* Frameworks List */}
        <div className="space-y-4">
          {filteredFrameworks.map((framework) => {
            const Icon = framework.icon;
            const isExpanded = expandedFramework === framework.id;

            return (
              <div
                key={framework.id}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden"
              >
                {/* Framework Header */}
                <button
                  onClick={() => setExpandedFramework(isExpanded ? null : framework.id)}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">{framework.name}</h3>
                      <p className="text-sm text-gray-600">{framework.description}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                          {framework.category}
                        </span>
                        <span className="text-xs text-gray-500">
                          Updated: {new Date(framework.lastUpdated).toLocaleDateString()}
                        </span>
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          {framework.requirements.length} requirements
                        </span>
                      </div>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </button>

                {/* Expanded Requirements */}
                {isExpanded && (
                  <div className="border-t border-gray-200 p-4 bg-gray-50">
                    <h4 className="font-medium text-gray-900 mb-3">Technical Requirements</h4>
                    <div className="space-y-2">
                      {framework.requirements.map((req, index) => (
                        <div
                          key={req.id}
                          className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-200"
                        >
                          <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </span>
                          <p className="flex-1 text-sm text-gray-700">{req.text}</p>
                          <span className={`flex-shrink-0 px-2 py-1 rounded text-xs font-medium border ${getPriorityColor(req.priority)}`}>
                            {req.priority}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-medium text-gray-900 mb-3">Priority Legend</h4>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                High
              </span>
              <span className="text-sm text-gray-600">Must be met for compliance</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                Medium
              </span>
              <span className="text-sm text-gray-600">Strongly recommended</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                Low
              </span>
              <span className="text-sm text-gray-600">Nice to have</span>
            </div>
          </div>
        </div>

        {/* Data Source */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Layers className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">RISA IT Procurement Standards</p>
              <p className="text-sm text-gray-600">
                Rwanda Information Society Authority - Ministry of ICT & Innovation
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
