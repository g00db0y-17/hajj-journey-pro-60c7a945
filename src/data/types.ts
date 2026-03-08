export interface HajjPackage {
  id: string;
  name: string;
  price: number;
  duration: string;
  description: string;
  facilities: string[];
  featured: boolean;
  image?: string;
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'file' | 'select' | 'number' | 'date';
  placeholder: string;
  required: boolean;
  options?: string[]; // for select type
  halfWidth?: boolean; // display in half row
  order: number;
}

export interface Application {
  id: string;
  trackingId: string;
  packageId: string;
  data: Record<string, string>;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  adminNotes?: string;
}

export interface SiteSettings {
  agencyName: string;
  phone: string;
  email: string;
  address: string;
  mapEmbed: string;
  reapplyCooldownMonths: number;
  duplicateCheckField: string;
  logoUrl: string;
  faviconUrl: string;
  heroSlides: string[];
  colors: {
    primary: string;
    secondary: string;
    gold: string;
  };
  socialLinks: {
    facebook: string;
    twitter: string;
    instagram: string;
    youtube: string;
  };
}

export const defaultFormFields: FormField[] = [
  { id: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', required: true, halfWidth: true, order: 1 },
  { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+966 XXX XXX XXXX', required: true, halfWidth: true, order: 2 },
  { id: 'email', label: 'Email Address', type: 'email', placeholder: 'your@email.com', required: true, halfWidth: false, order: 3 },
  { id: 'passportNumber', label: 'Passport Number', type: 'text', placeholder: 'Passport number', required: true, halfWidth: true, order: 4 },
  { id: 'address', label: 'Address', type: 'textarea', placeholder: 'Your full address', required: true, halfWidth: false, order: 6 },
  { id: 'passportCopy', label: 'Passport Copy (Upload)', type: 'file', placeholder: '', required: false, halfWidth: false, order: 7 },
];

export const defaultPackages: HajjPackage[] = [
  {
    id: '1',
    name: 'Economy Hajj Package',
    price: 4500,
    duration: '15 Days',
    description: 'An affordable Hajj package with all essential services included. Experience the spiritual journey with comfortable accommodation and guided rituals.',
    facilities: ['Shared Accommodation', 'Ground Transport', 'Visa Processing', 'Guided Rituals', 'Meals Included', '24/7 Support'],
    featured: false,
  },
  {
    id: '2',
    name: 'Premium Hajj Package',
    price: 7500,
    duration: '21 Days',
    description: 'Our most popular package offering premium comfort with proximity to the Haram. Includes luxury hotels and personalized guidance throughout your journey.',
    facilities: ['5-Star Hotel near Haram', 'Private Transport', 'Visa Processing', 'Scholar-Guided Rituals', 'All Meals', 'Ziyarat Tours', 'Laundry Service', '24/7 Dedicated Support'],
    featured: true,
  },
  {
    id: '3',
    name: 'VIP Hajj Package',
    price: 12000,
    duration: '25 Days',
    description: 'The ultimate luxury Hajj experience. Stay in the finest hotels with direct Haram views, private scholar guidance, and exclusive VIP services.',
    facilities: ['Suite with Haram View', 'Private Luxury Vehicle', 'Fast-Track Visa', 'Private Scholar Guide', 'Gourmet Dining', 'Full Ziyarat Program', 'Concierge Service', 'Medical Support', 'Premium Gift Package'],
    featured: false,
  },
];

export const defaultSettings: SiteSettings = {
  agencyName: 'Al-Safar Hajj Services',
  phone: '+8801721455144',
  email: 'info@alsafarhajj.com',
  address: '123 Madinah Road, Jeddah, Saudi Arabia',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3710.4815695291347!2d39.82563231541592!3d21.42273298578559!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x15c204b74c5f5d1f%3A0xfa7c89b45e3c43e7!2sMecca%2C+Saudi+Arabia!5e0!3m2!1sen!2s!4v1',
  reapplyCooldownMonths: 3,
  duplicateCheckField: 'passportNumber',
  logoUrl: '',
  faviconUrl: '',
  heroSlides: [],
  colors: {
    primary: '150 63% 18%',
    secondary: '43 55% 55%',
    gold: '43 55% 55%',
  },
  socialLinks: {
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
  },
};
