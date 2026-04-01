/**
 * Claude AI Service
 * Handles tender classification and compliance checking using Claude API
 */

import Anthropic from '@anthropic-ai/sdk';
import type { ClassificationResult, ComplianceResult, ComplianceViolation } from './analysisCache';

// Initialize Anthropic client (server-side only)
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY || '',
});

// Model configuration - Using Haiku for cost efficiency
// Haiku: $0.25/1M input, $1.25/1M output (vs Sonnet: $3/1M input, $15/1M output)
const MODEL = process.env.CLAUDE_MODEL || 'claude-3-5-haiku-20241022';
const MAX_TOKENS = parseInt(process.env.CLAUDE_MAX_TOKENS || '2048', 10);

// IT Categories for classification
const IT_CATEGORIES = [
  'Computers & Laptops',
  'Servers & Data Centers',
  'Network Equipment',
  'Software & Licenses',
  'Cloud Services',
  'Cybersecurity',
  'IT Services & Consulting',
  'CCTV & Surveillance',
  'UPS & Power Systems',
  'Storage Solutions',
  'Printers & Peripherals',
  'Internet & Connectivity',
  'IT Training',
  'Database Systems',
  'Enterprise Applications',
];

// RISA Frameworks with requirements
export const RISA_FRAMEWORKS = [
  {
    id: 'fw-001',
    name: 'Desktop Computers & Laptops',
    category: 'Hardware',
    keywords: ['laptop', 'computer', 'desktop', 'pc', 'workstation'],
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
    category: 'Hardware',
    keywords: ['server', 'rack', 'blade', 'data center', 'virtualization'],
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
    category: 'Power & Infrastructure',
    keywords: ['ups', 'uninterruptible', 'power supply', 'battery', 'backup power'],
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
    category: 'Networking',
    keywords: ['router', 'switch', 'firewall', 'wifi', 'wireless', 'network', 'lan', 'wan'],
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
    category: 'Storage',
    keywords: ['storage', 'san', 'nas', 'backup', 'hard drive', 'ssd', 'disk'],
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
    category: 'Peripherals',
    keywords: ['printer', 'multifunction', 'scanner', 'copier', 'printing'],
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
    category: 'Services',
    keywords: ['cloud', 'saas', 'paas', 'iaas', 'hosting', 'azure', 'aws'],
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
    category: 'Security',
    keywords: ['security', 'antivirus', 'firewall', 'cyber', 'protection', 'threat'],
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
    category: 'Software',
    keywords: ['software', 'license', 'application', 'erp', 'crm', 'database'],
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
    category: 'Security',
    keywords: ['cctv', 'camera', 'surveillance', 'video', 'monitoring', 'security camera'],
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

// Input types
export interface TenderInput {
  ocid: string;
  title: string;
  description: string;
  items?: string[];
  procuringEntity: string;
  mainCategory?: string;
}

/**
 * Classify a tender using Claude AI
 */
export async function classifyTender(tender: TenderInput): Promise<ClassificationResult> {
  const systemPrompt = `You are an IT procurement classifier for Rwanda government tenders. Your job is to determine if a tender is IT-related and categorize it accurately.

IT Categories you can assign:
${IT_CATEGORIES.map((cat, i) => `${i + 1}. ${cat}`).join('\n')}

IMPORTANT:
- Be strict about IT classification. Construction, cleaning, furniture, vehicles, and general supplies are NOT IT.
- Look for IT keywords: computer, laptop, server, software, network, database, cloud, cybersecurity, etc.
- If the tender is about building/construction projects that mention "ICT" incidentally, it's still NOT an IT tender.
- Only classify as IT if the PRIMARY purpose is IT equipment, software, or services.

Respond ONLY with valid JSON, no markdown or explanations.`;

  const userPrompt = `Analyze this tender and determine if it's IT-related:

OCID: ${tender.ocid}
Title: ${tender.title}
Description: ${tender.description}
Items: ${tender.items?.join(', ') || 'Not specified'}
Procuring Entity: ${tender.procuringEntity}
Main Category: ${tender.mainCategory || 'Not specified'}

Respond in this exact JSON format:
{
  "isITRelated": true/false,
  "confidence": 0-100,
  "category": "category name or null if not IT",
  "subcategory": "more specific type or null",
  "reasoning": "Brief explanation of your decision",
  "keywords": ["detected", "IT", "keywords"]
}`;

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [
        { role: 'user', content: userPrompt }
      ],
      system: systemPrompt,
    });

    // Extract text content from response
    const textContent = response.content.find(block => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    // Parse JSON response
    const result = JSON.parse(textContent.text);

    return {
      isITRelated: result.isITRelated ?? false,
      confidence: result.confidence ?? 0,
      category: result.category ?? null,
      subcategory: result.subcategory ?? null,
      reasoning: result.reasoning ?? 'No reasoning provided',
      keywords: result.keywords ?? [],
    };
  } catch (error) {
    console.error('Claude classification error:', error);
    // Return non-IT classification on error
    return {
      isITRelated: false,
      confidence: 0,
      category: null,
      subcategory: null,
      reasoning: `Classification error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      keywords: [],
    };
  }
}

/**
 * Determine which RISA frameworks apply to a tender based on its category
 */
export function getApplicableFrameworks(category: string | null): typeof RISA_FRAMEWORKS {
  if (!category) return [];

  const categoryLower = category.toLowerCase();

  return RISA_FRAMEWORKS.filter(framework => {
    // Check if any keyword matches
    return framework.keywords.some(keyword =>
      categoryLower.includes(keyword) || keyword.includes(categoryLower.split(' ')[0])
    );
  });
}

/**
 * Check compliance of a tender against RISA frameworks using Claude AI
 */
export async function checkCompliance(
  tender: TenderInput,
  classification: ClassificationResult
): Promise<ComplianceResult> {
  // If not IT-related, return not-applicable
  if (!classification.isITRelated) {
    return {
      overallScore: 0,
      status: 'not-applicable',
      applicableFrameworks: [],
      violations: [],
      compliantItems: [],
      summary: 'This tender is not IT-related, so RISA IT frameworks do not apply.',
    };
  }

  // Get applicable frameworks
  const applicableFrameworks = getApplicableFrameworks(classification.category);

  if (applicableFrameworks.length === 0) {
    return {
      overallScore: 100,
      status: 'compliant',
      applicableFrameworks: [],
      violations: [],
      compliantItems: [],
      summary: 'No specific RISA framework requirements apply to this IT tender category.',
    };
  }

  // Build requirements list for prompt
  const frameworksText = applicableFrameworks.map(fw => {
    const reqs = fw.requirements.map((r, i) => `  ${i + 1}. [${r.priority.toUpperCase()}] ${r.text}`).join('\n');
    return `Framework: ${fw.name} (${fw.id})\nRequirements:\n${reqs}`;
  }).join('\n\n');

  const systemPrompt = `You are a compliance auditor for Rwanda IT procurement. Your job is to check tender specifications against RISA framework requirements.

For each requirement, assess:
- COMPLIANT: The tender explicitly meets or exceeds the requirement
- VIOLATION: The tender fails to meet the requirement or specifies something below standard
- UNCLEAR: The tender doesn't provide enough information to determine compliance

Be thorough but fair. If a tender doesn't mention a specific requirement, mark it as UNCLEAR, not as a violation.
High priority violations are more serious than medium/low priority ones.

Respond ONLY with valid JSON, no markdown or explanations.`;

  const userPrompt = `Check this IT tender for compliance with RISA frameworks:

Tender Description: ${tender.description}
Items: ${tender.items?.join(', ') || 'Not specified'}
IT Category: ${classification.category}

APPLICABLE FRAMEWORKS:
${frameworksText}

Respond in this exact JSON format:
{
  "overallScore": 0-100,
  "status": "compliant" | "non-compliant" | "partial",
  "violations": [
    {
      "frameworkId": "fw-xxx",
      "frameworkName": "Framework Name",
      "requirement": "The requirement text",
      "severity": "critical" | "high" | "medium" | "low",
      "explanation": "Why this is a violation",
      "recommendation": "How to fix it"
    }
  ],
  "compliantItems": [
    {
      "frameworkId": "fw-xxx",
      "requirement": "The requirement text"
    }
  ],
  "summary": "Brief compliance summary"
}`;

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [
        { role: 'user', content: userPrompt }
      ],
      system: systemPrompt,
    });

    // Extract text content from response
    const textContent = response.content.find(block => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    // Parse JSON response
    const result = JSON.parse(textContent.text);

    return {
      overallScore: result.overallScore ?? 0,
      status: result.status ?? 'partial',
      applicableFrameworks: applicableFrameworks.map(f => f.id),
      violations: result.violations ?? [],
      compliantItems: result.compliantItems ?? [],
      summary: result.summary ?? 'Compliance check completed.',
    };
  } catch (error) {
    console.error('Claude compliance check error:', error);
    return {
      overallScore: 0,
      status: 'partial',
      applicableFrameworks: applicableFrameworks.map(f => f.id),
      violations: [],
      compliantItems: [],
      summary: `Compliance check error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Analyze a tender completely (classification + compliance)
 */
export async function analyzeTender(tender: TenderInput): Promise<{
  classification: ClassificationResult;
  compliance: ComplianceResult;
}> {
  // First classify the tender
  const classification = await classifyTender(tender);

  // Then check compliance
  const compliance = await checkCompliance(tender, classification);

  return { classification, compliance };
}

/**
 * Batch analyze multiple tenders with rate limiting
 */
export async function batchAnalyzeTenders(
  tenders: TenderInput[],
  onProgress?: (completed: number, total: number) => void
): Promise<Map<string, { classification: ClassificationResult; compliance: ComplianceResult }>> {
  const results = new Map<string, { classification: ClassificationResult; compliance: ComplianceResult }>();

  for (let i = 0; i < tenders.length; i++) {
    const tender = tenders[i];

    try {
      const analysis = await analyzeTender(tender);
      results.set(tender.ocid, analysis);
    } catch (error) {
      console.error(`Error analyzing tender ${tender.ocid}:`, error);
      // Continue with next tender
    }

    // Progress callback
    if (onProgress) {
      onProgress(i + 1, tenders.length);
    }

    // Rate limiting: 1 second delay between requests
    if (i < tenders.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return results;
}

export default {
  classifyTender,
  checkCompliance,
  analyzeTender,
  batchAnalyzeTenders,
  getApplicableFrameworks,
  RISA_FRAMEWORKS,
  IT_CATEGORIES,
};
