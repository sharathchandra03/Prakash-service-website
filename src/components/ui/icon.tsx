import {
  Smartphone, Laptop, Tablet, Watch, BatteryCharging, Droplets, Plug, Bug, Camera, Keyboard, HardDrive,
  ShieldCheck, Clock, BadgeCheck, Wallet, Wrench, Users, MessageCircle, MapPin, Phone, Mail, Sparkles, Star,
  Zap, Truck, Store, House, CalendarCheck, FileText, Heart, Search, Thermometer, Cpu, Volume2, RefreshCw, Lock,
  ScanSearch, PackageCheck, Bell, Percent, type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/cms/icons";

const MAP: Record<IconName, LucideIcon> = {
  smartphone: Smartphone, laptop: Laptop, tablet: Tablet, watch: Watch, "battery-charging": BatteryCharging,
  droplets: Droplets, plug: Plug, bug: Bug, camera: Camera, keyboard: Keyboard, "hard-drive": HardDrive,
  "shield-check": ShieldCheck, clock: Clock, "badge-check": BadgeCheck, wallet: Wallet, wrench: Wrench, users: Users,
  "message-circle": MessageCircle, "map-pin": MapPin, phone: Phone, mail: Mail, sparkles: Sparkles, star: Star, zap: Zap,
  truck: Truck, store: Store, house: House, "calendar-check": CalendarCheck, "file-text": FileText, heart: Heart,
  search: Search, thermometer: Thermometer, cpu: Cpu, "volume-2": Volume2, "refresh-cw": RefreshCw, lock: Lock,
  "scan-search": ScanSearch, "package-check": PackageCheck, bell: Bell, percent: Percent,
};
export function Icon({ name, className, size = 22 }: { name?: string; className?: string; size?: number }) {
  const C = MAP[(name as IconName) ?? "sparkles"] ?? Sparkles;
  return <C aria-hidden className={className} size={size} strokeWidth={1.75} />;
}
