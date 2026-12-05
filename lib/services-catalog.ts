export interface CatalogServiceItem {
  id: string;
  verticalId: "satellite" | "security" | "hydrology" | "network" | "metering" | "amc";
  verticalTitle: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  image: string;
  keyFeatures: string[];
  standards: string;
  applications: string[];
}

export const SERVICE_VERTICALS = [
  { id: "all", label: "All Services" },
  { id: "satellite", label: "Satellite & Telemetry" },
  { id: "security", label: "Security & CCTV" },
  { id: "hydrology", label: "Hydrometrology (AWS)" },
  { id: "network", label: "IT & OFC Network" },
  { id: "metering", label: "Energy & Flow Meters" },
  { id: "amc", label: "Turnkey AMC Services" },
] as const;

export const FULL_SERVICES_CATALOG: CatalogServiceItem[] = [
  // 1. Satellite & Telemetry
  {
    id: "vsat-services",
    verticalId: "satellite",
    verticalTitle: "Satellite & Telemetry",
    title: "V-SAT Services",
    subtitle: "Satellite-Based Communication Solutions",
    description:
      "High-reliability satellite communication terminals designed for extreme offshore platforms, remote river basins, and un-networked industrial locations.",
    iconName: "Radio",
    image: "/images/industrial-facility.jpg",
    keyFeatures: [
      "High-throughput satellite uplinks",
      "Deepwater offshore & remote deployment",
      "Ku/Ka-band stabilized transceivers",
      "24/7 dedicated link budget monitoring",
    ],
    standards: "ISRO / INSAT & Global Satcom",
    applications: ["Offshore Oil Basins", "Remote Weather Telemetry", "Disaster Command Centers"],
  },
  {
    id: "scada-data-transfer",
    verticalId: "satellite",
    verticalTitle: "Satellite & Telemetry",
    title: "SCADA Data Transfer",
    subtitle: "Central & Remote Station Data Transmission",
    description:
      "Fail-safe telemetry bridges streaming real-time supervisory data from distributed plant PLCs, offshore rigs, and pipelines to central control rooms.",
    iconName: "Cpu",
    image: "/images/automation-hero.jpg",
    keyFeatures: [
      "Modbus RTU/TCP, Profinet & OPC-UA",
      "Sub-second failover telemetry",
      "Encrypted point-to-point tunneling",
      "Redundant telemetry routing",
    ],
    standards: "IEC 60870-5-104 / DNP3",
    applications: ["Refinery Pipelines", "Electrical Substations", "Water Distribution Grids"],
  },
  {
    id: "epabx-microwave",
    verticalId: "satellite",
    verticalTitle: "Satellite & Telemetry",
    title: "EPABX/PBX & Microwave Links",
    subtitle: "Enterprise Communication Solutions",
    description:
      "Turnkey supply, tower alignment, and commissioning of enterprise voice PBX systems and high-capacity wireless microwave transmission links.",
    iconName: "Radio",
    image: "/images/network-cabling.jpg",
    keyFeatures: [
      "Point-to-point microwave RF alignment",
      "Hybrid IP-PBX telephony architectures",
      "Extreme line-of-sight range coverage",
      "Clear voice & data duplex channels",
    ],
    standards: "DoT / TEC Standards",
    applications: ["Carrier Cellular Towers", "Corporate Industrial Campuses", "Mining Sites"],
  },
  {
    id: "p2p-pml-equipment",
    verticalId: "satellite",
    verticalTitle: "Satellite & Telemetry",
    title: "P2P / PML Equipment",
    subtitle: "Point-to-Point & Point-to-Multipoint Wireless",
    description:
      "Ruggedized unlicensed and licensed wireless radios enabling long-range broadband links between disparate industrial facilities.",
    iconName: "Network",
    image: "/images/network-cabling.jpg",
    keyFeatures: [
      "P2P & P2MP long-range wireless backbones",
      "Carrier-grade throughput & low jitter",
      "Weatherproof IP67 rated outdoor units",
      "Adaptive frequency modulation",
    ],
    standards: "IEEE 802.11ay / Microwave Specs",
    applications: ["Plant Security Perimeters", "Remote Substation Uplinks", "Smart City Nodes"],
  },

  // 2. Security & Surveillance
  {
    id: "cctv-surveillance",
    verticalId: "security",
    verticalTitle: "Security & Surveillance",
    title: "CCTV Surveillance",
    subtitle: "Hazardous-Zone & Video Monitoring Systems",
    description:
      "End-to-end design, civil cabling, installation, and multi-tier monitoring for high-security facilities, explosion-proof plants, and statewide police networks.",
    iconName: "Camera",
    image: "/images/industrial-facility.jpg",
    keyFeatures: [
      "PESO flameproof & explosion-proof cameras",
      "Centralized Video Management Systems (VMS)",
      "Statewide multi-zone network rollouts",
      "AI perimeter breach analytics",
    ],
    standards: "PESO / OISD / ATEX Zone 1 & 2",
    applications: ["Refineries & Gas Plants", "232+ State Police Stations", "Container Depots & Ports"],
  },
  {
    id: "fire-alarm-systems",
    verticalId: "security",
    verticalTitle: "Security & Surveillance",
    title: "Fire Alarm Systems",
    subtitle: "Industrial Detection & Alert Systems",
    description:
      "Integrated addressable and conventional fire detection, smoke aspiration, flame sensors, and automated emergency alarm sirens.",
    iconName: "Flame",
    image: "/images/automation-hero.jpg",
    keyFeatures: [
      "Addressable optical & thermal detectors",
      "Integration with plant SCADA & suppression",
      "Multi-zone central fire alarm panels",
      "Audio-visual evacuation strobes",
    ],
    standards: "NFPA 72 / BIS 2189",
    applications: ["Control Rooms & Data Centers", "Chemical Warehouses", "Commercial Complexes"],
  },
  {
    id: "automated-boom-barriers",
    verticalId: "security",
    verticalTitle: "Security & Surveillance",
    title: "Automated Boom Barriers & Access Control",
    subtitle: "Secure Facility Access Management",
    description:
      "Heavy-duty automatic boom barriers, RFID long-range vehicle tags, biometric access control turnstiles, and automated toll systems.",
    iconName: "Shield",
    image: "/images/industrial-facility.jpg",
    keyFeatures: [
      "High-speed brushless DC motor barriers",
      "RFID UHF vehicle reader integration",
      "Anti-crash safety loop detectors",
      "Centralized access logging & audit",
    ],
    standards: "IP54 / CE Certified Mechanisms",
    applications: ["Logistics Parks & CONCOR Depots", "Industrial Plant Gates", "Corporate Tech Parks"],
  },

  // 3. Hydrometrology & Environmental
  {
    id: "automatic-weather-stations",
    verticalId: "hydrology",
    verticalTitle: "Hydrometrology",
    title: "Automatic Weather Stations (AWS)",
    subtitle: "Real-Time Weather Monitoring",
    description:
      "Autonomous solar-powered weather telemetry stations measuring rainfall, air temperature, relative humidity, wind velocity, and solar radiation.",
    iconName: "CloudSun",
    image: "/images/industrial-facility.jpg",
    keyFeatures: [
      "Autonomous solar panel & battery backup",
      "Ultrasonic wind & tipping bucket rain gauges",
      "INSAT / 4G cellular telemetry options",
      "Satellite Earth Receiving Station (ERS) link",
    ],
    standards: "WMO / CWC Telemetry Specs",
    applications: ["Central Water Commission (CWC)", "River Basin Authorities", "Disaster Response Units"],
  },
  {
    id: "water-level-recorders",
    verticalId: "hydrology",
    verticalTitle: "Hydrometrology",
    title: "Automatic Water Level Recorders (AWLR)",
    subtitle: "Water Level Monitoring & Flood Telemetry",
    description:
      "Non-contact radar and hydrostatic pressure water level transmitters logging reservoir levels, canal discharge, and river flood telemetry in real-time.",
    iconName: "Waves",
    image: "/images/industrial-facility.jpg",
    keyFeatures: [
      "High-accuracy millimeter-wave radar",
      "Submersible stainless steel pressure sensors",
      "Automated flood warning alert triggers",
      "Continuous remote data display",
    ],
    standards: "CWC / ISO 4373 Hydrometry",
    applications: ["Dam & Reservoir Monitoring", "River Basin Hydrology", "Irrigation Canal Networks"],
  },

  // 4. Network & IT Infrastructure
  {
    id: "wireless-networks",
    verticalId: "network",
    verticalTitle: "Network & IT Infrastructure",
    title: "Wireless Networks",
    subtitle: "Industrial Design, Implementation & Management",
    description:
      "Enterprise Wi-Fi 6/6E coverage and private wireless networking designed for high-density warehouses, outdoor process yards, and executive campuses.",
    iconName: "Radio",
    image: "/images/network-cabling.jpg",
    keyFeatures: [
      "High-density industrial access points",
      "RF propagation mapping & heatmaps",
      "Seamless client roaming & QoS",
      "Enterprise WPA3 security protocols",
    ],
    standards: "Wi-Fi 6 / 802.11ax Standards",
    applications: ["Manufacturing Floors", "Campuses & Universities", "Airport Cargo Terminals"],
  },
  {
    id: "lan-switches",
    verticalId: "network",
    verticalTitle: "Network & IT Infrastructure",
    title: "LAN Switches & Routing",
    subtitle: "Installation & Configuration",
    description:
      "Deployment and hardening of Layer-2 and Layer-3 industrial switches, VLAN segregation, link aggregation, and high-availability core routing.",
    iconName: "Server",
    image: "/images/network-cabling.jpg",
    keyFeatures: [
      "Managed Layer-2/3 switching & PoE+",
      "Redundant ring topologies (ERPS / RSTP)",
      "Hardened wide-temperature DIN-rail switches",
      "VLAN segregation for SCADA & CCTV",
    ],
    standards: "IEEE 802.3 / TIA-568",
    applications: ["Substation Control Rooms", "Plant Edge Networks", "Corporate LANs"],
  },
  {
    id: "structured-cabling",
    verticalId: "network",
    verticalTitle: "Network & IT Infrastructure",
    title: "Structured Cabling",
    subtitle: "Professional Enterprise Cabling Solutions",
    description:
      "End-to-end design and installation of Cat-6/Cat-6A copper structured cabling, patch panels, server rack management, and Fluke certified testing.",
    iconName: "Cable",
    image: "/images/network-cabling.jpg",
    keyFeatures: [
      "Fluke DSX certified link budgets",
      "Neat cable management & labeling",
      "High-density patch panel termination",
      "Zero-crosstalk twisted pair standards",
    ],
    standards: "ANSI/TIA-568-D / ISO 11801",
    applications: ["Corporate Data Centers", "Administrative Head Offices", "Industrial Control Centers"],
  },
  {
    id: "ofc-network",
    verticalId: "network",
    verticalTitle: "Network & IT Infrastructure",
    title: "OFC Network Establishment",
    subtitle: "Fiber Optic Backbone & Splicing",
    description:
      "Turnkey laying of armored Single-Mode/Multi-Mode Optical Fiber Cables (OFC), trenching, precision fusion splicing, OTDR testing, and ring formation.",
    iconName: "Activity",
    image: "/images/network-cabling.jpg",
    keyFeatures: [
      "Armored direct-buried & aerial OFC laying",
      "Precision core-alignment fusion splicing",
      "OTDR trace certification & loss budgets",
      "Ring redundancy for uninterrupted uptime",
    ],
    standards: "ITU-T G.652D / TIA-455",
    applications: ["Telecom Carrier Backhauls", "Inter-building Campus Links", "Railways Signalling"],
  },
  {
    id: "ups-products",
    verticalId: "network",
    verticalTitle: "Network & IT Infrastructure",
    title: "UPS Products & Power Systems",
    subtitle: "Uninterruptible Power Supply Systems",
    description:
      "Industrial-grade online double-conversion UPS systems, battery bank racks, static transfer switches, and continuous clean power protection.",
    iconName: "Zap",
    image: "/images/automation-hero.jpg",
    keyFeatures: [
      "True online double-conversion topology",
      "Extended battery runtime configurations",
      "SNMP remote power telemetry cards",
      "Surge and transient voltage suppression",
    ],
    standards: "IEC 62040 / ISO 9001",
    applications: ["SCADA Server Racks", "CCTV Video Recording Rooms", "Continuous Process Lines"],
  },

  // 5. Metering & Monitoring Services
  {
    id: "energy-meters",
    verticalId: "metering",
    verticalTitle: "Metering & Monitoring",
    title: "Energy Meter Installation & Data Display",
    subtitle: "Smart Energy Monitoring Telemetry",
    description:
      "Multi-function digital energy meters, sub-metering grids, power quality analysis, and real-time dashboard display for energy optimization.",
    iconName: "Gauge",
    image: "/images/automation-hero.jpg",
    keyFeatures: [
      "Class 0.2s / 0.5s high-accuracy meters",
      "RS485 Modbus telemetry connectivity",
      "Harmonics, voltage, and power factor logs",
      "Real-time LED & web dashboard display",
    ],
    standards: "IS 14697 / IEC 62053",
    applications: ["Commercial Utility Grids", "Factory Production Floors", "Green Energy Parks"],
  },
  {
    id: "flow-meters",
    verticalId: "metering",
    verticalTitle: "Metering & Monitoring",
    title: "Flow Meter Installation & Data Display",
    subtitle: "Precise Flow Measurement & Monitoring",
    description:
      "Electromagnetic, ultrasonic, and turbine flow meters calibrated for water, hydrocarbons, and chemicals with digital totalizers and remote telemetry.",
    iconName: "Droplets",
    image: "/images/automation-hero.jpg",
    keyFeatures: [
      "Electromagnetic & ultrasonic sensors",
      "Bypass piping & in-line flanged mounting",
      "Digital flow rate & cumulative totalizers",
      "4-20mA & pulse output to SCADA",
    ],
    standards: "OIML R49 / ISO 4064",
    applications: ["Water Treatment Plants", "Chemical Batch Processing", "Petroleum Transfer Lines"],
  },

  // 6. Annual Maintenance Contract (AMC) Services
  {
    id: "comprehensive-amc",
    verticalId: "amc",
    verticalTitle: "Turnkey AMC Services",
    title: "Comprehensive AMC Services",
    subtitle: "Full-Risk Equipment & Parts Coverage",
    description:
      "All-inclusive Annual Maintenance Contracts covering routine preventive inspections, emergency breakdown repair, spare parts replacement, and committed SLA response times.",
    iconName: "Wrench",
    image: "/images/industrial-facility.jpg",
    keyFeatures: [
      "100% spare parts & component coverage",
      "Guaranteed 4-hour emergency response SLA",
      "Quarterly scheduled preventive servicing",
      "Dedicated resident engineer deployment",
    ],
    standards: "ISO 9001:2015 Quality SLA",
    applications: ["Statewide CCTV Surveillance", "SCADA Plant Infrastructure", "Critical Satcom Links"],
  },
  {
    id: "non-comprehensive-amc",
    verticalId: "amc",
    verticalTitle: "Turnkey AMC Services",
    title: "Non-Comprehensive AMC Services",
    subtitle: "Routine Engineering & On-Call Maintenance",
    description:
      "Cost-effective annual maintenance contracts providing scheduled engineering audits, sensor recalibration, system health checks, and rapid on-call technician dispatch.",
    iconName: "FileCheck2",
    image: "/images/automation-hero.jpg",
    keyFeatures: [
      "Scheduled periodic system health audits",
      "Sensor calibration & optical cleaning",
      "Discounted spare parts procurement",
      "Priority technical helpdesk access",
    ],
    standards: "Standard Industrial SLA",
    applications: ["Weather Stations (AWS)", "Campus IT LAN Infrastructure", "Access Control Barriers"],
  },
];
