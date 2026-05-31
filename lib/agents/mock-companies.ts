// A small built-in universe of companies the Prospecting Agent draws from
// when no real data provider (Apollo / Hunter / SerpAPI) key is configured.
// Real, recognizable industries so the demo feels believable.

export interface MockCompany {
  company: string;
  domain: string;
  industry: string;
  employees: string;
  location: string;
  contact_name: string;
  contact_title: string;
}

export const MOCK_COMPANIES: MockCompany[] = [
  { company: "Northwind Dental Group", domain: "northwinddental.com", industry: "Healthcare", employees: "51-200", location: "Austin, TX", contact_name: "Dr. Alicia Romero", contact_title: "Practice Owner" },
  { company: "BrightPath Logistics", domain: "brightpathlogistics.com", industry: "Logistics", employees: "201-500", location: "Chicago, IL", contact_name: "Marcus Reed", contact_title: "VP Operations" },
  { company: "Lumen Property Management", domain: "lumenpm.com", industry: "Real Estate", employees: "11-50", location: "Denver, CO", contact_name: "Sofia Nakamura", contact_title: "Managing Director" },
  { company: "Apex HVAC Services", domain: "apexhvac.com", industry: "Home Services", employees: "11-50", location: "Phoenix, AZ", contact_name: "Daniel Owens", contact_title: "Founder & CEO" },
  { company: "Meridian Family Law", domain: "meridianlaw.com", industry: "Legal", employees: "11-50", location: "Seattle, WA", contact_name: "Karen Whitfield", contact_title: "Managing Partner" },
  { company: "Coastal Veterinary Partners", domain: "coastalvet.com", industry: "Healthcare", employees: "51-200", location: "San Diego, CA", contact_name: "Dr. Emily Chen", contact_title: "Regional Director" },
  { company: "Ironclad Roofing Co.", domain: "ironcladroofing.com", industry: "Construction", employees: "11-50", location: "Dallas, TX", contact_name: "Tyler Brooks", contact_title: "Owner" },
  { company: "Vantage Wealth Advisors", domain: "vantagewealth.com", industry: "Financial Services", employees: "11-50", location: "Boston, MA", contact_name: "Priya Anand", contact_title: "Principal" },
  { company: "GreenLeaf Landscaping", domain: "greenleafscapes.com", industry: "Home Services", employees: "11-50", location: "Portland, OR", contact_name: "Jordan Maxwell", contact_title: "Co-Founder" },
  { company: "Summit Orthodontics", domain: "summitortho.com", industry: "Healthcare", employees: "11-50", location: "Salt Lake City, UT", contact_name: "Dr. Nathan Pierce", contact_title: "Practice Owner" },
  { company: "Cobalt Auto Group", domain: "cobaltauto.com", industry: "Automotive", employees: "201-500", location: "Atlanta, GA", contact_name: "Rachel Simmons", contact_title: "General Manager" },
  { company: "Harbor Point Insurance", domain: "harborpointins.com", industry: "Insurance", employees: "51-200", location: "Tampa, FL", contact_name: "Gregory Lin", contact_title: "Agency Principal" },
  { company: "Pinnacle Med Spa", domain: "pinnaclemedspa.com", industry: "Wellness", employees: "11-50", location: "Scottsdale, AZ", contact_name: "Bianca Torres", contact_title: "Owner" },
  { company: "Cedar & Stone Interiors", domain: "cedarstone.design", industry: "Interior Design", employees: "1-10", location: "Nashville, TN", contact_name: "Hannah Wells", contact_title: "Founder" },
  { company: "TrueNorth Accounting", domain: "truenorthcpa.com", industry: "Accounting", employees: "11-50", location: "Minneapolis, MN", contact_name: "Victor Hale", contact_title: "Managing CPA" },
  { company: "Riverside Physical Therapy", domain: "riversidept.com", industry: "Healthcare", employees: "11-50", location: "Sacramento, CA", contact_name: "Dr. Olivia Grant", contact_title: "Clinic Director" },
  { company: "Forge Fitness Collective", domain: "forgefitness.com", industry: "Fitness", employees: "11-50", location: "Miami, FL", contact_name: "Andre Coleman", contact_title: "Owner" },
  { company: "Beacon Home Care", domain: "beaconhomecare.com", industry: "Healthcare", employees: "51-200", location: "Columbus, OH", contact_name: "Teresa Boyd", contact_title: "Executive Director" },
  { company: "Stratus Cloud Consulting", domain: "stratuscloud.io", industry: "IT Services", employees: "11-50", location: "Raleigh, NC", contact_name: "Kevin Park", contact_title: "Managing Partner" },
  { company: "Willow Creek Veterinary", domain: "willowcreekvet.com", industry: "Healthcare", employees: "11-50", location: "Boise, ID", contact_name: "Dr. Sarah Lindqvist", contact_title: "Practice Owner" },
  { company: "Atlas Moving & Storage", domain: "atlasmoving.com", industry: "Logistics", employees: "51-200", location: "Houston, TX", contact_name: "Carlos Mendez", contact_title: "Operations Director" },
  { company: "Evergreen Pediatrics", domain: "evergreenpeds.com", industry: "Healthcare", employees: "11-50", location: "Spokane, WA", contact_name: "Dr. Megan Foster", contact_title: "Lead Physician" },
  { company: "Keystone Electrical", domain: "keystoneelectric.com", industry: "Home Services", employees: "11-50", location: "Pittsburgh, PA", contact_name: "Frank Delgado", contact_title: "Owner" },
  { company: "Sapphire Events Co.", domain: "sapphireevents.com", industry: "Events", employees: "11-50", location: "Las Vegas, NV", contact_name: "Naomi Carter", contact_title: "Founder" },
  { company: "Redwood Mortgage Partners", domain: "redwoodmortgage.com", industry: "Financial Services", employees: "11-50", location: "San Jose, CA", contact_name: "Aaron Goldberg", contact_title: "Branch Manager" },
];

// First names / last names to synthesize additional contacts when we need more
// leads than the static list provides.
const FIRST = ["Jamie", "Morgan", "Taylor", "Casey", "Riley", "Jordan", "Avery", "Quinn", "Reese", "Drew", "Cameron", "Hayden", "Elliot", "Logan", "Skyler"];
const LAST = ["Patel", "Nguyen", "Garcia", "Murphy", "Cohen", "Watson", "Ferreira", "Kowalski", "Osei", "Rivera", "Schmidt", "Tanaka", "Ali", "Bennett", "Russo"];
const TITLES = ["Founder & CEO", "Owner", "VP of Operations", "Managing Director", "Head of Growth", "General Manager", "Director of Sales", "Principal"];

export function syntheticCompany(i: number): MockCompany {
  const base = MOCK_COMPANIES[i % MOCK_COMPANIES.length];
  const fn = FIRST[i % FIRST.length];
  const ln = LAST[(i * 3) % LAST.length];
  return {
    ...base,
    company: `${base.company} ${Math.floor(i / MOCK_COMPANIES.length) + 2}`,
    domain: base.domain.replace(/\./, `${(i % 7) + 1}.`),
    contact_name: `${fn} ${ln}`,
    contact_title: TITLES[i % TITLES.length],
  };
}
