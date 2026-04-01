/**
 * OCDS (Open Contracting Data Standard) Type Definitions
 * Based on OCDS 1.1 specification and Umucyo API responses
 */

// ============================================================================
// Core OCDS Types
// ============================================================================

export interface OCDSValue {
  amount: number;
  currency: string;
}

export interface OCDSPeriod {
  startDate?: string;
  endDate?: string;
  durationInDays?: number;
}

export interface OCDSIdentifier {
  scheme: string;
  id: string;
  legalName?: string;
  uri?: string;
}

export interface OCDSAddress {
  streetAddress?: string;
  locality?: string;
  region?: string;
  postalCode?: string;
  countryName?: string;
}

export interface OCDSContactPoint {
  name?: string;
  email?: string;
  telephone?: string;
  faxNumber?: string;
  url?: string;
}

export interface OCDSOrganization {
  id: string;
  name: string;
  identifier?: OCDSIdentifier;
  address?: OCDSAddress;
  contactPoint?: OCDSContactPoint;
}

export interface OCDSParty extends OCDSOrganization {
  roles: string[];
}

export interface OCDSDocument {
  id: string;
  documentType?: string;
  title?: string;
  description?: string;
  url?: string;
  datePublished?: string;
  dateModified?: string;
  format?: string;
  language?: string;
}

export interface OCDSItem {
  id: string;
  description?: string;
  classification?: {
    scheme?: string;
    id?: string;
    description?: string;
  };
  quantity?: number;
  unit?: {
    scheme?: string;
    id?: string;
    name?: string;
    value?: OCDSValue;
  };
}

export interface OCDSLot {
  id: string;
  title?: string;
  description?: string;
  status?: string;
  value?: OCDSValue;
}

export interface OCDSMilestone {
  id: string;
  title?: string;
  type?: string;
  description?: string;
  code?: string;
  dueDate?: string;
  dateMet?: string;
  dateModified?: string;
  status?: string;
}

// ============================================================================
// Planning
// ============================================================================

export interface OCDSBudget {
  id?: string;
  description?: string;
  amount?: OCDSValue;
  project?: string;
  projectID?: string;
  uri?: string;
}

export interface OCDSPlanning {
  rationale?: string;
  budget?: OCDSBudget;
  documents?: OCDSDocument[];
  milestones?: OCDSMilestone[];
}

// ============================================================================
// Tender
// ============================================================================

export interface OCDSSubmissionTerms {
  electronicSubmissionPolicy?: string;
}

export interface OCDSTender {
  id: string;
  title?: string;
  description?: string;
  status?: 'planning' | 'planned' | 'active' | 'cancelled' | 'unsuccessful' | 'complete' | 'withdrawn';
  procuringEntity?: OCDSOrganization;
  items?: OCDSItem[];
  value?: OCDSValue;
  minValue?: OCDSValue;
  procurementMethod?: 'open' | 'selective' | 'limited' | 'direct';
  procurementMethodDetails?: string;
  procurementMethodRationale?: string;
  mainProcurementCategory?: 'goods' | 'works' | 'services';
  additionalProcurementCategories?: string[];
  awardCriteria?: string;
  awardCriteriaDetails?: string;
  submissionMethod?: string[];
  submissionMethodDetails?: string;
  tenderPeriod?: OCDSPeriod;
  enquiryPeriod?: OCDSPeriod;
  hasEnquiries?: boolean;
  eligibilityCriteria?: string;
  awardPeriod?: OCDSPeriod;
  contractPeriod?: OCDSPeriod;
  numberOfTenderers?: number;
  tenderers?: OCDSOrganization[];
  documents?: OCDSDocument[];
  milestones?: OCDSMilestone[];
  amendments?: any[];
  lots?: OCDSLot[];
  lotDetails?: any;
  lotGroups?: any[];
  participationFees?: any[];
  submissionTerms?: OCDSSubmissionTerms;
}

// ============================================================================
// Award
// ============================================================================

export interface OCDSAward {
  id: string;
  title?: string;
  description?: string;
  status?: 'pending' | 'active' | 'cancelled' | 'unsuccessful';
  date?: string;
  value?: OCDSValue;
  suppliers?: OCDSOrganization[];
  items?: OCDSItem[];
  contractPeriod?: OCDSPeriod;
  documents?: OCDSDocument[];
  amendments?: any[];
  milestones?: OCDSMilestone[];
}

// ============================================================================
// Contract
// ============================================================================

export interface OCDSContract {
  id: string;
  awardID?: string;
  title?: string;
  description?: string;
  status?: 'pending' | 'active' | 'cancelled' | 'terminated';
  period?: OCDSPeriod;
  value?: OCDSValue;
  items?: OCDSItem[];
  dateSigned?: string;
  documents?: OCDSDocument[];
  implementation?: {
    status?: string;
    transactions?: any[];
    milestones?: OCDSMilestone[];
    documents?: OCDSDocument[];
  };
  amendments?: any[];
}

// ============================================================================
// Release
// ============================================================================

export interface OCDSRelatedProcess {
  id?: string;
  relationship?: string[];
  title?: string;
  scheme?: string;
  identifier?: string;
  uri?: string;
}

export interface OCDSRelease {
  ocid: string;
  id: string;
  date: string;
  tag: string[];
  initiationType: 'tender' | 'planning';
  language?: string;
  planning?: OCDSPlanning;
  tender?: OCDSTender;
  awards?: OCDSAward[];
  contracts?: OCDSContract[];
  parties?: OCDSParty[];
  buyer?: OCDSOrganization;
  relatedProcesses?: OCDSRelatedProcess[];
}

// ============================================================================
// Release Package (API Response)
// ============================================================================

export interface OCDSPublisher {
  name: string;
  scheme?: string;
  uid?: string;
  uri?: string;
}

export interface OCDSLink {
  rel: string;
  href: string;
}

export interface OCDSReleasePackage {
  uri?: string;
  version?: string;
  publishedDate?: string;
  publisher?: OCDSPublisher;
  license?: string;
  publicationPolicy?: string;
  extensions?: string[];
  releases: OCDSRelease[];
  links?: OCDSLink[];
  total?: number;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface APIResponse<T> {
  status: number;
  returnCode: number;
  message: string;
  data?: T;
}

export interface YearSummary {
  status: number;
  returnCode: number;
  message: string;
  awarded_procurement_value: number;
  published_procurement_entities: number;
  registered_suppliers: number;
  awarded_suppliers: number;
  published_tenders: number;
  procurement_plans: number;
  awards: number;
}

export interface RankingItem {
  entity: string;
  value: number;
}

export interface RankingResponse {
  status: number;
  returnCode: number;
  message: string;
  entity_type: 'supplier' | 'buyer';
  data: RankingItem[];
}

export interface EntitiesResponse {
  status: number;
  returnCode: number;
  message: string;
  pe_list: string[];
}

export interface DatasetsResponse {
  status: number;
  returnCode: number;
  message: string;
  datasets: Record<string, string[]>;
}

export interface SearchReleasesResponse {
  status: number;
  returnCode: number;
  message: string;
  total?: number;
  page?: number;
  page_size?: number;
  releases: OCDSRelease[];
}

export interface SystemHealth {
  status: string;
  timestamp: string;
  components?: {
    system?: {
      status: string;
      python_version?: string;
      platform?: string;
    };
    database?: {
      status: string;
      type?: string;
      details?: {
        version?: string;
        latency_ms?: number;
      };
    };
    cache?: {
      status: string;
      type?: string;
      details?: {
        version?: string;
        used_memory?: string;
        connected_clients?: number;
        latency_ms?: number;
      };
    };
  };
  response_time_ms?: number;
}

// ============================================================================
// UI Types (transformed for frontend display)
// ============================================================================

export type TenderType = 'Government' | 'Private' | 'NGO';
export type ComplianceStatus = 'compliant' | 'non-compliant' | 'under-review' | 'pending';

export interface UITender {
  id: string;
  title: string;
  source: string;
  organization: string;
  type: TenderType;
  publishedAt: string;
  deadline: string | null;
  budget: number;
  currency: string;
  complianceStatus: ComplianceStatus;
  complianceScore: number | null;
  frameworksChecked: string[];
  violations: string[];
  documentsAttached: number;
  category: string;
  procurementMethod: string;
  status: string;
}

export interface UIDashboardStats {
  totalTendersScraped: number;
  governmentTenders: number;
  privateTenders: number;
  ngoTenders: number;
  complianceViolations: number;
  awardedValue: number;
  registeredSuppliers: number;
  weeklyGrowth: {
    scrapedTenders: number;
    violations: number;
    processingSpeed: number;
    complianceRate: number;
  };
}

export interface UIRanking {
  rank: number;
  name: string;
  value: number;
  formattedValue: string;
}

// ============================================================================
// Query Parameters
// ============================================================================

export interface ReleasesQueryParams {
  offset?: number;
  limit?: number;
  date_from?: string;
  date_to?: string;
  sort_field?: string;
  sort_direction?: 'asc' | 'desc';
}

export interface SearchQueryParams {
  query: string;
  year?: number;
  procuring_entity?: string;
  procuring_type: string;
  page?: number;
  page_size?: number;
}

export interface RankingQueryParams {
  financial_year: string;
  quantity: number;
}
