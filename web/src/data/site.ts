export type NavItem = { label: string; to: string };

export const site = {
  name: 'GS Engineering',
  professionalNote: 'Professional services, stamps, and opinions are provided only within the scope and jurisdiction of appropriately qualified professionals.',
};

export const primaryNavigation: NavItem[] = [
  { label: 'Engineering', to: '/engineering' },
  { label: 'Real Estate', to: '/real-estate' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Database Checker', to: '/database-checker' },
];
