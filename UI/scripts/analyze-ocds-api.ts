/**
 * OCDS API Analysis Script
 * Analyzes the Rwanda OCDS (Open Contracting Data Standard) API
 * API Docs: https://ocds.umucyo.gov.rw/opendata/api/docs
 */

const BASE_URL = 'https://ocds.umucyo.gov.rw/opendata/api/v1';

interface ApiResponse<T> {
  success: boolean;
  endpoint: string;
  data?: T;
  error?: string;
  status?: number;
}

async function fetchEndpoint<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value));
  }

  try {
    const response = await fetch(url.toString());
    const data = await response.json();
    return {
      success: response.ok,
      endpoint: url.toString(),
      data: data as T,
      status: response.status
    };
  } catch (error) {
    return {
      success: false,
      endpoint: url.toString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

function logSection(title: string) {
  console.log('\n' + '='.repeat(80));
  console.log(`  ${title}`);
  console.log('='.repeat(80));
}

function logSubSection(title: string) {
  console.log('\n' + '-'.repeat(60));
  console.log(`  ${title}`);
  console.log('-'.repeat(60));
}

async function analyzeSystemHealth() {
  logSection('1. SYSTEM HEALTH CHECK');

  const endpoints = [
    '/system/ping',
    '/system/health',
    '/system/ready',
    '/system/live'
  ];

  for (const endpoint of endpoints) {
    const result = await fetchEndpoint(endpoint);
    console.log(`\n${endpoint}:`);
    console.log(`  Status: ${result.success ? '✓ OK' : '✗ FAILED'} (${result.status})`);
    if (result.data) {
      console.log(`  Response:`, JSON.stringify(result.data, null, 2).split('\n').map(l => '    ' + l).join('\n'));
    }
  }
}

async function analyzeReleases() {
  logSection('2. OCDS RELEASES');

  // Get sample releases with pagination
  logSubSection('2.1 Get All Releases (sample)');
  const releasesResult = await fetchEndpoint<any>('/releases/all', {
    limit: '5',
    sort_field: 'date',
    sort_direction: 'desc'
  });

  if (releasesResult.success && releasesResult.data) {
    const pkg = releasesResult.data;
    console.log(`\n  Package Info:`);
    console.log(`    - Total Releases: ${pkg.total || 'N/A'}`);
    console.log(`    - Publisher: ${pkg.publisher?.name || 'N/A'}`);
    console.log(`    - License: ${pkg.license || 'N/A'}`);
    console.log(`    - Version: ${pkg.version || 'N/A'}`);

    if (pkg.releases && pkg.releases.length > 0) {
      console.log(`\n  Sample Releases (${pkg.releases.length}):`);
      pkg.releases.forEach((release: any, idx: number) => {
        console.log(`\n    [${idx + 1}] OCID: ${release.ocid}`);
        console.log(`        Date: ${release.date}`);
        console.log(`        Tag: ${release.tag?.join(', ')}`);
        if (release.tender) {
          console.log(`        Tender Title: ${release.tender.title?.substring(0, 60)}...`);
          console.log(`        Procurement Method: ${release.tender.procurementMethod}`);
          console.log(`        Status: ${release.tender.status}`);
          if (release.tender.value) {
            console.log(`        Value: ${release.tender.value.amount?.toLocaleString()} ${release.tender.value.currency}`);
          }
        }
        if (release.buyer) {
          console.log(`        Buyer: ${release.buyer.name}`);
        }
      });
    }
  } else {
    console.log(`  Error: ${releasesResult.error}`);
  }
}

async function analyzeSummaries() {
  logSection('3. PROCUREMENT SUMMARIES');

  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  for (const year of years) {
    logSubSection(`3.1 Summary for ${year}`);
    const result = await fetchEndpoint<any>(`/ui/summaries/${year}`);

    if (result.success && result.data) {
      const summary = result.data;
      console.log(`\n  Procurement Summary ${year}:`);
      console.log(`    - Awarded Procurement Value: ${summary.awarded_procurement_value?.toLocaleString() || summary.awarded_value?.toLocaleString() || 'N/A'}`);
      console.log(`    - Published Procuring Entities: ${summary.published_procurement_entities || summary.entities_count || 'N/A'}`);
      console.log(`    - Registered Suppliers: ${summary.registered_suppliers || summary.suppliers || 'N/A'}`);
      console.log(`    - Awarded Suppliers: ${summary.awarded_suppliers || 'N/A'}`);
      console.log(`    - Published Tenders: ${summary.published_tenders || summary.tenders || 'N/A'}`);
      console.log(`    - Total Awards: ${summary.awards || 'N/A'}`);
      console.log(`    - Procurement Plans: ${summary.procurement_plans || 'N/A'}`);

      // Show raw data for debugging
      console.log(`\n    Raw Data:`);
      Object.entries(summary).forEach(([key, value]) => {
        if (key !== 'status' && key !== 'returnCode' && key !== 'message') {
          console.log(`      ${key}: ${typeof value === 'number' ? value.toLocaleString() : value}`);
        }
      });
    } else {
      console.log(`  No data for ${year} or error: ${result.error}`);
    }
  }
}

async function analyzeRankings() {
  logSection('4. RANKINGS');

  const currentYear = new Date().getFullYear();
  // Try different financial year formats
  const financialYearFormats = [
    `${currentYear - 1}-${currentYear}`,
    `${currentYear - 1}/${currentYear}`,
    `${currentYear - 1}`,
    `${currentYear}`
  ];

  // Top Suppliers
  logSubSection('4.1 Top Suppliers');
  for (const fy of financialYearFormats) {
    const suppliersResult = await fetchEndpoint<any>('/ui/ranking/supplier', {
      financial_year: fy,
      quantity: '10'
    });

    console.log(`\n  Trying FY format: ${fy}`);
    console.log(`    Status: ${suppliersResult.status}`);

    if (suppliersResult.success && suppliersResult.data) {
      console.log(`    Raw Response (first 500 chars):`);
      console.log(`    ${JSON.stringify(suppliersResult.data).substring(0, 500)}`);

      const rankings = Array.isArray(suppliersResult.data) ? suppliersResult.data :
                       suppliersResult.data.rankings || suppliersResult.data.data || [];

      if (Array.isArray(rankings) && rankings.length > 0) {
        console.log(`\n  Top 10 Suppliers (FY ${fy}):`);
        rankings.slice(0, 10).forEach((item: any, idx: number) => {
          console.log(`    ${idx + 1}. ${item.name || item.supplier_name || item.supplier || JSON.stringify(item).substring(0, 100)}`);
        });
        break; // Found working format
      }
    }
  }

  // Top Buyers
  logSubSection('4.2 Top Buyers (Procuring Entities)');
  for (const fy of financialYearFormats) {
    const buyersResult = await fetchEndpoint<any>('/ui/ranking/buyer', {
      financial_year: fy,
      quantity: '10'
    });

    if (buyersResult.success && buyersResult.data) {
      const rankings = Array.isArray(buyersResult.data) ? buyersResult.data :
                       buyersResult.data.rankings || buyersResult.data.data || [];

      if (Array.isArray(rankings) && rankings.length > 0) {
        console.log(`\n  Top 10 Buyers (FY ${fy}):`);
        rankings.slice(0, 10).forEach((item: any, idx: number) => {
          console.log(`    ${idx + 1}. ${item.name || item.buyer_name || item.buyer || JSON.stringify(item).substring(0, 100)}`);
        });
        break;
      }
    }
  }
}

async function analyzeEntities() {
  logSection('5. PROCURING & SUPPLYING ENTITIES');

  // Procuring Entities
  logSubSection('5.1 Procuring Entities');
  const peResult = await fetchEndpoint<any>('/ui/search_pe/procuring_entities');

  if (peResult.success && peResult.data) {
    console.log(`\n  Raw Response Structure:`);
    console.log(`    ${JSON.stringify(peResult.data, null, 2).substring(0, 1000)}`);

    const entities = Array.isArray(peResult.data) ? peResult.data :
                     peResult.data.entities || peResult.data.data || peResult.data.procuring_entities || [];

    if (Array.isArray(entities) && entities.length > 0) {
      console.log(`\n  Total Procuring Entities: ${entities.length}`);
      console.log(`\n  Sample Entities (first 10):`);
      entities.slice(0, 10).forEach((entity: any, idx: number) => {
        console.log(`    ${idx + 1}. ${entity.name || entity.id || JSON.stringify(entity).substring(0, 100)}`);
      });
    }
  } else {
    console.log(`  Error: ${peResult.error}`);
  }

  // Supplying Entities
  logSubSection('5.2 Supplying Entities');
  const seResult = await fetchEndpoint<any>('/ui/search_pe/supplying_entities');

  if (seResult.success && seResult.data) {
    console.log(`\n  Raw Response Structure:`);
    console.log(`    ${JSON.stringify(seResult.data, null, 2).substring(0, 1000)}`);

    const entities = Array.isArray(seResult.data) ? seResult.data :
                     seResult.data.entities || seResult.data.data || seResult.data.supplying_entities || [];

    if (Array.isArray(entities) && entities.length > 0) {
      console.log(`\n  Total Supplying Entities: ${entities.length}`);
      console.log(`\n  Sample Entities (first 10):`);
      entities.slice(0, 10).forEach((entity: any, idx: number) => {
        console.log(`    ${idx + 1}. ${entity.name || entity.id || JSON.stringify(entity).substring(0, 100)}`);
      });
    }
  } else {
    console.log(`  Error: ${seResult.error}`);
  }
}

async function analyzeDatasets() {
  logSection('6. AVAILABLE DATASETS');

  const result = await fetchEndpoint<any>('/ui/data_set/available_datasets');

  if (result.success && result.data) {
    console.log(`\n  Raw Response Structure:`);
    console.log(`    ${JSON.stringify(result.data, null, 2).split('\n').slice(0, 20).join('\n    ')}`);

    const datasets = Array.isArray(result.data) ? result.data :
                     result.data.datasets ? result.data.datasets :
                     result.data.data ? result.data.data : [];

    if (Array.isArray(datasets) && datasets.length > 0) {
      console.log(`\n  Available Datasets: ${datasets.length}`);
      console.log(`\n  Dataset Details:`);
      datasets.forEach((ds: any, idx: number) => {
        console.log(`    ${idx + 1}. Year: ${ds.year || ds.name || 'N/A'}`);
        if (ds.months) console.log(`       Months: ${ds.months.join(', ')}`);
        if (ds.files) console.log(`       Files: ${ds.files.length}`);
      });
    } else {
      console.log(`\n  Data format: ${typeof result.data}`);
    }
  } else {
    console.log(`  Error: ${result.error}`);
  }
}

async function analyzeSearch() {
  logSection('7. SEARCH CAPABILITIES');

  logSubSection('7.1 Search Releases by Query');
  const searchResult = await fetchEndpoint<any>('/ui/releases/search', {
    query: 'IT',
    year: new Date().getFullYear().toString(),
    page: '1',
    page_size: '5'
  });

  if (searchResult.success && searchResult.data) {
    const results = searchResult.data;
    console.log(`\n  Search Results for "IT":`);
    console.log(`    - Total Results: ${results.total || results.count || 'N/A'}`);
    console.log(`    - Page: ${results.page || 1}`);

    const releases = results.releases || results.items || results.data || [];
    if (releases.length > 0) {
      console.log(`\n  Sample Results:`);
      releases.slice(0, 5).forEach((release: any, idx: number) => {
        console.log(`    ${idx + 1}. ${release.tender?.title || release.title || 'N/A'}`);
        console.log(`       OCID: ${release.ocid}`);
        console.log(`       Status: ${release.tender?.status || release.status || 'N/A'}`);
      });
    }
  } else {
    console.log(`  Error: ${searchResult.error}`);
    console.log(`  Full response:`, JSON.stringify(searchResult, null, 2));
  }
}

async function analyzeDataStructures() {
  logSection('8. DATA STRUCTURE ANALYSIS');

  // Get a single release to analyze its structure
  const releasesResult = await fetchEndpoint<any>('/releases/all', { limit: '1' });

  if (releasesResult.success && releasesResult.data?.releases?.[0]) {
    const release = releasesResult.data.releases[0];

    console.log('\n  Release Object Structure:');
    analyzeObject(release, '    ');

    if (release.tender) {
      logSubSection('8.1 Tender Structure');
      analyzeObject(release.tender, '    ');
    }

    if (release.awards && release.awards.length > 0) {
      logSubSection('8.2 Award Structure');
      analyzeObject(release.awards[0], '    ');
    }

    if (release.parties && release.parties.length > 0) {
      logSubSection('8.3 Party Structure');
      analyzeObject(release.parties[0], '    ');
    }
  }
}

function analyzeObject(obj: any, indent: string = '') {
  for (const [key, value] of Object.entries(obj)) {
    const type = Array.isArray(value) ? `array[${value.length}]` : typeof value;
    if (type === 'object' && value !== null) {
      console.log(`${indent}${key}: object`);
      // Only go one level deep
      for (const [subKey, subValue] of Object.entries(value as object)) {
        const subType = Array.isArray(subValue) ? `array[${(subValue as any[]).length}]` : typeof subValue;
        console.log(`${indent}  - ${subKey}: ${subType}`);
      }
    } else {
      console.log(`${indent}${key}: ${type}`);
    }
  }
}

async function generateSummaryReport() {
  logSection('9. SUMMARY REPORT');

  console.log('\n  API Base URL: https://ocds.umucyo.gov.rw/opendata/api/v1');
  console.log('\n  Available Endpoints:');
  console.log('    System:');
  console.log('      - GET /system/ping, /health, /ready, /live');
  console.log('    Releases:');
  console.log('      - GET /releases/all (paginated, filterable by date)');
  console.log('      - GET /releases/?ocid={ocid}');
  console.log('    UI/Summaries:');
  console.log('      - GET /ui/summaries/{year}');
  console.log('      - GET /ui/ranking/supplier');
  console.log('      - GET /ui/ranking/buyer');
  console.log('    Entities:');
  console.log('      - GET /ui/search_pe/procuring_entities');
  console.log('      - GET /ui/search_pe/supplying_entities');
  console.log('      - GET /ui/search_pe/contract_values');
  console.log('    Datasets:');
  console.log('      - GET /ui/data_set/available_datasets');
  console.log('      - GET /ui/data_set/download');
  console.log('    Search:');
  console.log('      - GET /ui/releases/search');
  console.log('      - GET /ui/releases/search_by_ocid');

  console.log('\n  Data Standard: OCDS (Open Contracting Data Standard)');
  console.log('  Documentation: https://standard.open-contracting.org/');
}

// Main execution
async function main() {
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════════════════════════════╗');
  console.log('║           RWANDA OCDS API ANALYSIS - UMUCYO PROCUREMENT PORTAL               ║');
  console.log('║                    https://ocds.umucyo.gov.rw/opendata                       ║');
  console.log('╚══════════════════════════════════════════════════════════════════════════════╝');

  try {
    await analyzeSystemHealth();
    await analyzeReleases();
    await analyzeSummaries();
    await analyzeRankings();
    await analyzeEntities();
    await analyzeDatasets();
    await analyzeSearch();
    await analyzeDataStructures();
    await generateSummaryReport();

    console.log('\n\n✓ Analysis complete!\n');
  } catch (error) {
    console.error('\n✗ Analysis failed:', error);
  }
}

main();
