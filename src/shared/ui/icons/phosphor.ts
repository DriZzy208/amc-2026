import type { Icon as PhosphorIcon } from 'phosphor-react-native';
import { ArrowRightIcon as ArrowRight } from 'phosphor-react-native/src/icons/ArrowRight';
import { ClipboardTextIcon as ClipboardText } from 'phosphor-react-native/src/icons/ClipboardText';
import { EngineIcon as Engine } from 'phosphor-react-native/src/icons/Engine';
import { PipeIcon as Pipe } from 'phosphor-react-native/src/icons/Pipe';
import { PipeWrenchIcon as PipeWrench } from 'phosphor-react-native/src/icons/PipeWrench';
import { WallIcon as Wall } from 'phosphor-react-native/src/icons/Wall';
import { ArrowSquareOutIcon as ArrowSquareOut } from 'phosphor-react-native/src/icons/ArrowSquareOut';
import { CalendarBlankIcon as CalendarBlank } from 'phosphor-react-native/src/icons/CalendarBlank';
import { CameraIcon as Camera } from 'phosphor-react-native/src/icons/Camera';
import { CaretLeftIcon as CaretLeft } from 'phosphor-react-native/src/icons/CaretLeft';
import { CaretRightIcon as CaretRight } from 'phosphor-react-native/src/icons/CaretRight';
import { QuestionMarkIcon as QuestionMark } from 'phosphor-react-native/src/icons/QuestionMark';
import { CheckIcon as Check } from 'phosphor-react-native/src/icons/Check';
import { CheckSquareIcon as CheckSquare } from 'phosphor-react-native/src/icons/CheckSquare';
import { ClockCounterClockwiseIcon as ClockCounterClockwise } from 'phosphor-react-native/src/icons/ClockCounterClockwise';
import { CloudRainIcon as CloudRain } from 'phosphor-react-native/src/icons/CloudRain';
import { CloudSlashIcon as CloudSlash } from 'phosphor-react-native/src/icons/CloudSlash';
import { CurrencyDollarIcon as CurrencyDollar } from 'phosphor-react-native/src/icons/CurrencyDollar';
import { DropIcon as Drop } from 'phosphor-react-native/src/icons/Drop';
import { FileTextIcon as FileText } from 'phosphor-react-native/src/icons/FileText';
import { GearIcon as Gear } from 'phosphor-react-native/src/icons/Gear';
import { HouseIcon as House } from 'phosphor-react-native/src/icons/House';
import { HouseLineIcon as HouseLine } from 'phosphor-react-native/src/icons/HouseLine';
import { InfoIcon as Info } from 'phosphor-react-native/src/icons/Info';
import { ListBulletsIcon as ListBullets } from 'phosphor-react-native/src/icons/ListBullets';
import { MagnifyingGlassIcon as MagnifyingGlass } from 'phosphor-react-native/src/icons/MagnifyingGlass';
import { MapPinIcon as MapPin } from 'phosphor-react-native/src/icons/MapPin';
import { MapTrifoldIcon as MapTrifold } from 'phosphor-react-native/src/icons/MapTrifold';
import { PhoneIcon as Phone } from 'phosphor-react-native/src/icons/Phone';
import { PlusIcon as Plus } from 'phosphor-react-native/src/icons/Plus';
import { SealCheckIcon as SealCheck } from 'phosphor-react-native/src/icons/SealCheck';
import { ShareNetworkIcon as ShareNetwork } from 'phosphor-react-native/src/icons/ShareNetwork';
import { ShieldCheckIcon as ShieldCheck } from 'phosphor-react-native/src/icons/ShieldCheck';
import { SlidersHorizontalIcon as SlidersHorizontal } from 'phosphor-react-native/src/icons/SlidersHorizontal';
import { SquareIcon as Square } from 'phosphor-react-native/src/icons/Square';
import { TrashIcon as Trash } from 'phosphor-react-native/src/icons/Trash';
import { TrayIcon as Tray } from 'phosphor-react-native/src/icons/Tray';
import { TrendDownIcon as TrendDown } from 'phosphor-react-native/src/icons/TrendDown';
import { WarningIcon as Warning } from 'phosphor-react-native/src/icons/Warning';
import { WarningCircleIcon as WarningCircle } from 'phosphor-react-native/src/icons/WarningCircle';
import { WrenchIcon as Wrench } from 'phosphor-react-native/src/icons/Wrench';
import { XIcon as X } from 'phosphor-react-native/src/icons/X';
import { ThermometerHotIcon as ThermometerHot } from 'phosphor-react-native/src/icons/ThermometerHot';
import { WindIcon as Wind } from 'phosphor-react-native/src/icons/Wind';
import { SunIcon as Sun } from 'phosphor-react-native/src/icons/Sun';
import { ShovelIcon as Shovel } from 'phosphor-react-native/src/icons/Shovel';
import { FlaskIcon as Flask } from 'phosphor-react-native/src/icons/Flask';

import type { IconName } from './names';

// Phosphor icons (phosphor-react-native, MIT license): see docs/CREDITS.md.
// One import per icon, so the bundle only holds these and not the ~1,500 of the package.
// Drawn in the 'regular' weight, and 'fill' when the icon is active (selected tab, pressed filter).
export const PHOSPHOR_ICONS: Record<IconName, PhosphorIcon> = {
  home: House,
  search: MagnifyingGlass,
  location: MapPin,
  map: MapTrifold,
  list: ListBullets,
  rain: CloudRain,
  flood: Drop,
  basin: TrendDown,
  house: HouseLine,
  calendar: CalendarBlank,
  document: FileText,
  camera: Camera,
  add: Plus,
  check: Check,
  verified: SealCheck,
  warning: Warning,
  info: Info,
  help: QuestionMark,
  'chevron-right': CaretRight,
  'chevron-left': CaretLeft,
  close: X,
  'external-link': ArrowSquareOut,
  phone: Phone,
  money: CurrencyDollar,
  tool: Wrench,
  history: ClockCounterClockwise,
  share: ShareNetwork,
  empty: Tray,
  error: WarningCircle,
  delete: Trash,
  filter: SlidersHorizontal,
  settings: Gear,
  checkbox: Square,
  'checkbox-checked': CheckSquare,
  offline: CloudSlash,
  shield: ShieldCheck,
  heat: ThermometerHot,
  storm: Wind,
  drought: Sun,
  pipe: Pipe,
  ground: Shovel,
  contamination: Flask,
  'backflow-valve': PipeWrench,
  'sump-pump': Engine,
  barrier: Wall,
  drain: Pipe,
  diagnosis: ClipboardText,
  'arrow-right': ArrowRight,
};
