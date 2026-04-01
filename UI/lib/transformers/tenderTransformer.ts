/**
 * Tender Data Transformer
 * Converts OCDS Release data to UI Tender format
 */

import type {
  OCDSRelease,
  UITender,
  TenderType,
  ComplianceStatus,
} from '../api/types';
import { categorizeEntity } from '../api/endpoints/entities';

/**
 * IT-related keywords for filtering tenders
 */
const IT_KEYWORDS = [
  // Hardware
  'computer', 'laptop', 'desktop', 'server', 'printer', 'scanner', 'ups',
  'hardware', 'monitor', 'keyboard', 'mouse', 'router', 'switch', 'firewall',
  'storage', 'disk', 'ssd', 'hdd', 'memory', 'ram', 'cpu', 'processor',
  'network', 'cable', 'fiber', 'optic', 'ethernet', 'wifi', 'wireless',
  'cctv', 'camera', 'surveillance', 'access control', 'biometric',
  // Software
  'software', 'license', 'application', 'system', 'database', 'erp', 'crm',
  'antivirus', 'security', 'backup', 'cloud', 'saas', 'paas', 'iaas',
  'microsoft', 'oracle', 'sap', 'windows', 'linux', 'office', 'adobe',
  // Services
  'it service', 'ict', 'information technology', 'digital', 'cyber',
  'website', 'web development', 'mobile app', 'development', 'programming',
  'maintenance', 'support', 'helpdesk', 'training', 'consulting',
  'data center', 'datacenter', 'hosting', 'domain', 'email',
  'internet', 'connectivity', 'bandwidth', 'isp',
  // Categories
  'informatique', 'ordinateur', 'logiciel', 'réseau', // French terms
  'technology', 'electronic', 'telecommunication', 'telecom',
];

/**
 * Check if a tender is IT-related based on title and description
 */
export function isITRelatedTender(title: string, description?: string): boolean {
  const textToSearch = `${title} ${description || ''}`.toLowerCase();
  return IT_KEYWORDS.some(keyword => textToSearch.includes(keyword.toLowerCase()));
}

/**
 * Get IT category based on tender content
 */
function getITCategory(title: string, description?: string): string {
  const text = `${title} ${description || ''}`.toLowerCase();

  // Hardware categories
  if (text.includes('laptop') || text.includes('desktop') || text.includes('computer')) return 'Computers & Laptops';
  if (text.includes('server')) return 'Servers';
  if (text.includes('printer') || text.includes('scanner')) return 'Printers & Scanners';
  if (text.includes('ups') || text.includes('power')) return 'UPS & Power Systems';
  if (text.includes('network') || text.includes('router') || text.includes('switch')) return 'Networking Equipment';
  if (text.includes('cctv') || text.includes('camera') || text.includes('surveillance')) return 'CCTV & Security';
  if (text.includes('storage') || text.includes('disk') || text.includes('backup')) return 'Storage Solutions';

  // Software categories
  if (text.includes('software') || text.includes('license')) return 'Software & Licenses';
  if (text.includes('cloud') || text.includes('saas')) return 'Cloud Services';
  if (text.includes('security') || text.includes('antivirus') || text.includes('cyber')) return 'Cybersecurity';
  if (text.includes('erp') || text.includes('database')) return 'Enterprise Systems';

  // Services categories
  if (text.includes('website') || text.includes('web development') || text.includes('app')) return 'Software Development';
  if (text.includes('maintenance') || text.includes('support')) return 'IT Support & Maintenance';
  if (text.includes('training')) return 'IT Training';
  if (text.includes('consulting')) return 'IT Consulting';
  if (text.includes('internet') || text.includes('connectivity')) return 'Internet & Connectivity';

  return 'General IT';
}

/**
 * Map OCDS procurement category to UI category
 * Note: For AI-analyzed tenders, the category will be overridden by AI classification
 */
function mapProcurementCategory(category?: string, title?: string, description?: string): string {
  // Don't try to guess IT category here - let AI do it
  // Just return the basic OCDS category
  if (!category) return 'Other';

  const categoryMap: Record<string, string> = {
    'goods': 'Goods',
    'works': 'Construction',
    'services': 'Services',
  };

  return categoryMap[category.toLowerCase()] || category;
}

/**
 * Extract organization type from buyer/entity
 */
function getOrganizationType(release: OCDSRelease): TenderType {
  const orgName =
    release.buyer?.name ||
    release.tender?.procuringEntity?.name ||
    '';

  const category = categorizeEntity(orgName);

  if (category === 'Government') return 'Government';
  if (category === 'NGO') return 'NGO';
  if (category === 'Private') return 'Private';

  // Default to Government for Rwanda public procurement
  return 'Government';
}

/**
 * Map OCDS tender status to compliance status
 * Since OCDS doesn't have compliance data, we set as pending
 */
function getComplianceStatus(release: OCDSRelease): ComplianceStatus {
  // All tenders from OCDS start as pending compliance review
  // Actual compliance is determined by the compliance engine
  return 'pending';
}

/**
 * Get source name from release
 */
function getSourceName(release: OCDSRelease): string {
  // Extract from procuringEntity or default to UMUCYO
  if (release.tender?.procuringEntity?.name) {
    return release.tender.procuringEntity.name;
  }
  return 'Umucyo Procurement Portal';
}

/**
 * Get budget from tender - checks tender.value first, then falls back to lots
 */
function getTenderBudget(tender?: OCDSRelease['tender']): { amount: number; currency: string } {
  // First try tender.value
  if (tender?.value?.amount) {
    return { amount: tender.value.amount, currency: tender.value.currency || 'RWF' };
  }

  // Fall back to sum of lot values (or first lot if single)
  if (tender?.lots && tender.lots.length > 0) {
    const totalAmount = tender.lots.reduce((sum, lot) => {
      return sum + (lot.value?.amount || 0);
    }, 0);
    const currency = tender.lots[0]?.value?.currency || 'RWF';
    return { amount: totalAmount, currency };
  }

  return { amount: 0, currency: 'RWF' };
}

/**
 * Get the most appropriate publish date
 * Uses tenderPeriod.startDate if available, otherwise release.date
 */
function getPublishDate(release: OCDSRelease): string {
  const tender = release.tender;

  // Prefer tender period start date as the actual publish date
  if (tender?.tenderPeriod?.startDate) {
    return tender.tenderPeriod.startDate;
  }

  // Fall back to release date
  return release.date;
}

/**
 * Validate and fix date inconsistencies
 * If deadline is before publish date, it's a data issue - return null for deadline
 */
function getValidatedDeadline(publishDate: string, deadline?: string): string | null {
  if (!deadline) return null;

  const pubDate = new Date(publishDate);
  const deadlineDate = new Date(deadline);

  // If deadline is before publish date, the data is inconsistent
  if (deadlineDate < pubDate) {
    return null; // Don't show invalid deadline
  }

  return deadline;
}

/**
 * Transform a single OCDS Release to UI Tender format
 */
export function transformOCDSToTender(release: OCDSRelease): UITender {
  const tender = release.tender;
  const buyer = release.buyer;
  const procuringEntity = tender?.procuringEntity;

  // Use description as the display title (what's actually being purchased)
  // The tender.title field contains just a reference code
  const displayTitle = tender?.description || tender?.title || 'Untitled Tender';

  // Get budget from tender.value or lots
  const budget = getTenderBudget(tender);

  // Get validated dates
  const publishDate = getPublishDate(release);
  const deadline = getValidatedDeadline(publishDate, tender?.tenderPeriod?.endDate);

  return {
    id: release.ocid,
    title: displayTitle,
    source: getSourceName(release),
    organization: buyer?.name || procuringEntity?.name || 'Unknown Organization',
    type: getOrganizationType(release),
    publishedAt: publishDate,
    deadline: deadline,
    budget: budget.amount,
    currency: budget.currency,
    complianceStatus: getComplianceStatus(release),
    complianceScore: null, // To be computed by compliance engine
    frameworksChecked: [], // To be populated by compliance engine
    violations: [], // To be populated by compliance engine
    documentsAttached: tender?.documents?.length || 0,
    category: mapProcurementCategory(tender?.mainProcurementCategory, displayTitle, tender?.description),
    procurementMethod: tender?.procurementMethod || 'open',
    status: tender?.status || 'active',
  };
}

/**
 * Transform multiple releases to UI Tenders
 */
export function transformOCDSToTenders(releases: OCDSRelease[]): UITender[] {
  return releases.map(transformOCDSToTender);
}

/**
 * Group tenders by type
 */
export function groupTendersByType(tenders: UITender[]): {
  government: UITender[];
  private: UITender[];
  ngo: UITender[];
} {
  return {
    government: tenders.filter(t => t.type === 'Government'),
    private: tenders.filter(t => t.type === 'Private'),
    ngo: tenders.filter(t => t.type === 'NGO'),
  };
}

/**
 * Count tenders by type
 */
export function countTendersByType(tenders: UITender[]): {
  government: number;
  private: number;
  ngo: number;
  total: number;
} {
  const grouped = groupTendersByType(tenders);
  return {
    government: grouped.government.length,
    private: grouped.private.length,
    ngo: grouped.ngo.length,
    total: tenders.length,
  };
}

/**
 * Calculate total budget from tenders
 */
export function calculateTotalBudget(tenders: UITender[]): number {
  return tenders.reduce((sum, tender) => sum + (tender.budget || 0), 0);
}

/**
 * Get tenders by compliance status
 */
export function getTendersByComplianceStatus(
  tenders: UITender[],
  status: ComplianceStatus
): UITender[] {
  return tenders.filter(t => t.complianceStatus === status);
}

/**
 * Sort tenders by date (newest first)
 */
export function sortTendersByDate(tenders: UITender[], ascending: boolean = false): UITender[] {
  return [...tenders].sort((a, b) => {
    const dateA = new Date(a.publishedAt).getTime();
    const dateB = new Date(b.publishedAt).getTime();
    return ascending ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Filter tenders by search query
 */
export function filterTendersByQuery(tenders: UITender[], query: string): UITender[] {
  if (!query.trim()) return tenders;

  const lowerQuery = query.toLowerCase();
  return tenders.filter(tender =>
    tender.title.toLowerCase().includes(lowerQuery) ||
    tender.organization.toLowerCase().includes(lowerQuery) ||
    tender.id.toLowerCase().includes(lowerQuery) ||
    tender.category.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Filter tenders to only IT-related ones
 */
export function filterITTenders(tenders: UITender[]): UITender[] {
  return tenders.filter(tender =>
    isITRelatedTender(tender.title, tender.category)
  );
}

/**
 * Get IT category statistics
 */
export function getITCategoryStats(tenders: UITender[]): Record<string, number> {
  const itTenders = filterITTenders(tenders);
  const stats: Record<string, number> = {};

  itTenders.forEach(tender => {
    const category = tender.category;
    stats[category] = (stats[category] || 0) + 1;
  });

  return stats;
}

export default {
  transform: transformOCDSToTender,
  transformMany: transformOCDSToTenders,
  groupByType: groupTendersByType,
  countByType: countTendersByType,
  calculateTotalBudget,
  getByComplianceStatus: getTendersByComplianceStatus,
  sortByDate: sortTendersByDate,
  filterByQuery: filterTendersByQuery,
  filterIT: filterITTenders,
  isIT: isITRelatedTender,
  getITCategoryStats,
};
