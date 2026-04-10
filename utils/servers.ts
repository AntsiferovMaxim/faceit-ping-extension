export interface FaceitRegion {
  id: string;
  /** Full label shown in popup */
  label: string;
  /** Short label for compact sidebar display */
  shortLabel: string;
  /**
   * AWS S3 endpoint in the same region as the FACEIT datacenter.
   * Used as a reliable HTTPS ping target — S3 responds fast with a 403/405,
   * giving an accurate RTT to that AWS region.
   */
  pingUrl: string;
  flag: string;
}

export const FACEIT_REGIONS: FaceitRegion[] = [
  {
    id: 'nl',
    label: 'Netherlands',
    shortLabel: 'NL',
    pingUrl: 'https://s3.eu-west-1.amazonaws.com',
    flag: '🇳🇱',
  },
  {
    id: 'uk',
    label: 'UK',
    shortLabel: 'UK',
    pingUrl: 'https://s3.eu-west-2.amazonaws.com',
    flag: '🇬🇧',
  },
  {
    id: 'de',
    label: 'Germany',
    shortLabel: 'DE',
    pingUrl: 'https://s3.eu-central-1.amazonaws.com',
    flag: '🇩🇪',
  },
  {
    id: 'se',
    label: 'Sweden',
    shortLabel: 'SE',
    pingUrl: 'https://s3.eu-north-1.amazonaws.com',
    flag: '🇸🇪',
  },
  {
    id: 'fr',
    label: 'France',
    shortLabel: 'FR',
    pingUrl: 'https://s3.eu-west-3.amazonaws.com',
    flag: '🇫🇷',
  },
  {
    id: 'fi',
    label: 'Finland',
    shortLabel: 'FI',
    pingUrl: 'https://s3.eu-north-1.amazonaws.com',
    flag: '🇫🇮',
  },
];
