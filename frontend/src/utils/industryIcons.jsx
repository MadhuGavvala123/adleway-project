import React from 'react';
import {
  HeartPulse,
  Stethoscope,
  Activity,
  ShieldCheck,
  MessageSquareHeart,
  Hospital,
  Cpu,
  Code2,
  TrendingUp,
  Rocket,
  MessageSquareQuote,
  Terminal,
  Globe,
  Building2,
  KeyRound,
  Award,
  Home,
  Quote,
  Compass,
  UtensilsCrossed,
  ChefHat,
  Flame,
  Sparkles,
  Star,
  MapPin,
  PhoneCall,
  Briefcase,
  Layers,
} from 'lucide-react';

const ICON_MAP = {
  HeartPulse,
  Stethoscope,
  Activity,
  ShieldCheck,
  MessageSquareHeart,
  Hospital,
  Cpu,
  Code2,
  TrendingUp,
  Rocket,
  MessageSquareQuote,
  Terminal,
  Globe,
  Building2,
  KeyRound,
  Award,
  Home,
  Quote,
  Compass,
  UtensilsCrossed,
  ChefHat,
  Flame,
  Sparkles,
  Star,
  MapPin,
  PhoneCall,
  Briefcase,
  Layers,
};

export function DynamicIcon({ name, size = 20, className = '', style }) {
  const Icon = ICON_MAP[name] || Building2;
  return <Icon size={size} className={className} style={style} />;
}

export const INDUSTRY_OPTIONS = [
  { key: 'hospital', label: 'Hospital / Healthcare', icon: 'HeartPulse' },
  { key: 'it-software', label: 'IT & Software', icon: 'Cpu' },
  { key: 'real-estate', label: 'Real Estate', icon: 'Building2' },
  { key: 'restaurant', label: 'Restaurant', icon: 'UtensilsCrossed' },
];
