"use client";

/**
 * cn(), from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef, type ComponentType, type RefAttributes } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";
import {
  Archive as LucideArchive,
  ArrowDown as LucideArrowDown,
  ArrowDownWideNarrow as LucideArrowDownWideNarrow,
  ArrowLeft as LucideArrowLeft,
  ArrowRight as LucideArrowRight,
  ArrowUp as LucideArrowUp,
  ArrowUpDown as LucideArrowUpDown,
  ArrowUpNarrowWide as LucideArrowUpNarrowWide,
  ArrowUpRight as LucideArrowUpRight,
  Ban as LucideBan,
  BookMarked as LucideBookMarked,
  BookUser as LucideBookUser,
  Bookmark as LucideBookmark,
  Bot as LucideBot,
  Braces as LucideBraces,
  Brain as LucideBrain,
  Bug as LucideBug,
  Calendar as LucideCalendar,
  CalendarCheck as LucideCalendarCheck,
  CalendarDays as LucideCalendarDays,
  Captions as LucideCaptions,
  ChartColumn as LucideChartColumn,
  ChartColumnBig as LucideChartColumnBig,
  ChartLine as LucideChartLine,
  ChartPie as LucideChartPie,
  Check as LucideCheck,
  ChevronDown as LucideChevronDown,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  ChevronUp as LucideChevronUp,
  ChevronsLeft as LucideChevronsLeft,
  ChevronsRight as LucideChevronsRight,
  Circle as LucideCircle,
  CircleAlert as LucideCircleAlert,
  CircleCheck as LucideCircleCheck,
  CircleDollarSign as LucideCircleDollarSign,
  CircleDot as LucideCircleDot,
  CircleHelp as LucideCircleHelp,
  CirclePause as LucideCirclePause,
  CirclePlay as LucideCirclePlay,
  CircleStop as LucideCircleStop,
  CircleX as LucideCircleX,
  Clock as LucideClock,
  CodeXml as LucideCodeXml,
  Copy as LucideCopy,
  CornerDownLeft as LucideCornerDownLeft,
  CornerDownRight as LucideCornerDownRight,
  CreditCard as LucideCreditCard,
  Download as LucideDownload,
  Ellipsis as LucideEllipsis,
  Eraser as LucideEraser,
  ExternalLink as LucideExternalLink,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  File as LucideFile,
  FileCode as LucideFileCode,
  FilePen as LucideFilePen,
  FilePlus as LucideFilePlus,
  FileText as LucideFileText,
  FileType as LucideFileType,
  Flag as LucideFlag,
  FoldVertical as LucideFoldVertical,
  Folder as LucideFolder,
  FolderInput as LucideFolderInput,
  FolderOpen as LucideFolderOpen,
  FolderPlus as LucideFolderPlus,
  Forward as LucideForward,
  GitBranch as LucideGitBranch,
  GitPullRequest as LucideGitPullRequest,
  Globe as LucideGlobe,
  GraduationCap as LucideGraduationCap,
  HandCoins as LucideHandCoins,
  Headphones as LucideHeadphones,
  History as LucideHistory,
  House as LucideHouse,
  Image as LucideImage,
  ImagePlus as LucideImagePlus,
  Inbox as LucideInbox,
  Info as LucideInfo,
  KeyRound as LucideKeyRound,
  Layers as LucideLayers,
  LayoutDashboard as LucideLayoutDashboard,
  Lightbulb as LucideLightbulb,
  Link2 as LucideLink2,
  ListChecks as LucideListChecks,
  LoaderCircle as LucideLoaderCircle,
  Lock as LucideLock,
  LogOut as LucideLogOut,
  Mail as LucideMail,
  MapPin as LucideMapPin,
  Maximize as LucideMaximize,
  MessageCircle as LucideMessageCircle,
  MessageSquarePlus as LucideMessageSquarePlus,
  MessageSquareText as LucideMessageSquareText,
  MessagesSquare as LucideMessagesSquare,
  Mic as LucideMic,
  Minimize as LucideMinimize,
  Minus as LucideMinus,
  Monitor as LucideMonitor,
  Newspaper as LucideNewspaper,
  PanelLeft as LucidePanelLeft,
  PanelLeftClose as LucidePanelLeftClose,
  PanelLeftOpen as LucidePanelLeftOpen,
  PanelRight as LucidePanelRight,
  Paperclip as LucidePaperclip,
  Pause as LucidePause,
  PenLine as LucidePenLine,
  Pencil as LucidePencil,
  Phone as LucidePhone,
  Play as LucidePlay,
  Plug as LucidePlug,
  Plus as LucidePlus,
  Presentation as LucidePresentation,
  RefreshCw as LucideRefreshCw,
  Reply as LucideReply,
  RotateCcw as LucideRotateCcw,
  RotateCw as LucideRotateCw,
  ScanSearch as LucideScanSearch,
  Search as LucideSearch,
  Send as LucideSend,
  Settings as LucideSettings,
  Share2 as LucideShare2,
  ShoppingBag as LucideShoppingBag,
  Smartphone as LucideSmartphone,
  Square as LucideSquare,
  SquareTerminal as LucideSquareTerminal,
  Star as LucideStar,
  StickyNote as LucideStickyNote,
  Table as LucideTable,
  Tablet as LucideTablet,
  Tag as LucideTag,
  Terminal as LucideTerminal,
  ThumbsDown as LucideThumbsDown,
  ThumbsUp as LucideThumbsUp,
  Trash as LucideTrash,
  TriangleAlert as LucideTriangleAlert,
  UnfoldVertical as LucideUnfoldVertical,
  Upload as LucideUpload,
  User as LucideUser,
  UserCheck as LucideUserCheck,
  UserMinus as LucideUserMinus,
  Users as LucideUsers,
  Video as LucideVideo,
  Workflow as LucideWorkflow,
  X as LucideX,
} from "lucide-react";
import { cn } from "./utils";

/** An icon a Wideset component takes as a prop (any component that draws an svg from these props). */
export type IconComponent = ComponentType<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

/**
 * The icons Wideset draws with lucide, as their lucide equivalents. Like Wideset's
 * `.remixicon` rule, an icon takes the size of the text around it (1em) unless a class sizes it.
 */
function sized(Icon: LucideIcon, filled = false): LucideIcon {
  const Sized = forwardRef<SVGSVGElement, LucideProps>(({ className, ...props }, ref) => (
    <Icon ref={ref} className={cn("ws-icon", className)} {...(filled ? { fill: "currentColor" } : {})} {...props} />
  ));
  Sized.displayName = Icon.displayName;
  return Sized as LucideIcon;
}

export const ArchiveIcon = sized(LucideArchive);
export const ArrowDownIcon = sized(LucideArrowDown);
export const ArrowDownWideNarrowIcon = sized(LucideArrowDownWideNarrow);
export const ArrowLeftIcon = sized(LucideArrowLeft);
export const ArrowRightIcon = sized(LucideArrowRight);
export const ArrowUpIcon = sized(LucideArrowUp);
export const ArrowUpDownIcon = sized(LucideArrowUpDown);
export const ArrowUpNarrowWideIcon = sized(LucideArrowUpNarrowWide);
export const ArrowUpRightIcon = sized(LucideArrowUpRight);
export const BanIcon = sized(LucideBan);
export const BookMarkedIcon = sized(LucideBookMarked);
export const BookUserIcon = sized(LucideBookUser);
export const BookmarkIcon = sized(LucideBookmark);
export const BookmarkFilledIcon = sized(LucideBookmark, true);
export const BotIcon = sized(LucideBot);
export const BracesIcon = sized(LucideBraces);
export const BrainIcon = sized(LucideBrain);
export const BugIcon = sized(LucideBug);
export const CalendarIcon = sized(LucideCalendar);
export const CalendarCheckIcon = sized(LucideCalendarCheck);
export const CalendarDaysIcon = sized(LucideCalendarDays);
export const CaptionsIcon = sized(LucideCaptions);
export const ChartColumnIcon = sized(LucideChartColumn);
export const ChartColumnBigIcon = sized(LucideChartColumnBig);
export const ChartLineIcon = sized(LucideChartLine);
export const ChartPieIcon = sized(LucideChartPie);
export const CheckIcon = sized(LucideCheck);
export const ChevronDownIcon = sized(LucideChevronDown);
export const ChevronLeftIcon = sized(LucideChevronLeft);
export const ChevronRightIcon = sized(LucideChevronRight);
export const ChevronUpIcon = sized(LucideChevronUp);
export const ChevronsLeftIcon = sized(LucideChevronsLeft);
export const ChevronsRightIcon = sized(LucideChevronsRight);
export const CircleIcon = sized(LucideCircle);
export const CircleAlertIcon = sized(LucideCircleAlert);
export const CircleCheckIcon = sized(LucideCircleCheck);
export const CircleDollarSignIcon = sized(LucideCircleDollarSign);
export const CircleDotIcon = sized(LucideCircleDot);
export const CircleHelpIcon = sized(LucideCircleHelp);
export const CirclePauseIcon = sized(LucideCirclePause);
export const CirclePlayIcon = sized(LucideCirclePlay);
export const CircleStopIcon = sized(LucideCircleStop);
export const CircleXIcon = sized(LucideCircleX);
export const ClockIcon = sized(LucideClock);
export const CodeXmlIcon = sized(LucideCodeXml);
export const CopyIcon = sized(LucideCopy);
export const CornerDownLeftIcon = sized(LucideCornerDownLeft);
export const CornerDownRightIcon = sized(LucideCornerDownRight);
export const CreditCardIcon = sized(LucideCreditCard);
export const CreditCardFilledIcon = sized(LucideCreditCard, true);
export const DownloadIcon = sized(LucideDownload);
export const EllipsisIcon = sized(LucideEllipsis);
export const EraserIcon = sized(LucideEraser);
export const ExternalLinkIcon = sized(LucideExternalLink);
export const EyeIcon = sized(LucideEye);
export const EyeOffIcon = sized(LucideEyeOff);
export const FileIcon = sized(LucideFile);
export const FileCodeIcon = sized(LucideFileCode);
export const FilePenIcon = sized(LucideFilePen);
export const FilePlusIcon = sized(LucideFilePlus);
export const FileTextIcon = sized(LucideFileText);
export const FileTextFilledIcon = sized(LucideFileText, true);
export const FileTypeIcon = sized(LucideFileType);
export const FlagIcon = sized(LucideFlag);
export const FlagFilledIcon = sized(LucideFlag, true);
export const FoldVerticalIcon = sized(LucideFoldVertical);
export const FolderIcon = sized(LucideFolder);
export const FolderFilledIcon = sized(LucideFolder, true);
export const FolderInputIcon = sized(LucideFolderInput);
export const FolderOpenIcon = sized(LucideFolderOpen);
export const FolderPlusIcon = sized(LucideFolderPlus);
export const ForwardIcon = sized(LucideForward);
export const GitBranchIcon = sized(LucideGitBranch);
export const GitPullRequestIcon = sized(LucideGitPullRequest);
export const GlobeIcon = sized(LucideGlobe);
export const GraduationCapIcon = sized(LucideGraduationCap);
export const HandCoinsIcon = sized(LucideHandCoins);
export const HeadphonesIcon = sized(LucideHeadphones);
export const HistoryIcon = sized(LucideHistory);
export const HouseIcon = sized(LucideHouse);
export const ImageIcon = sized(LucideImage);
export const ImagePlusIcon = sized(LucideImagePlus);
export const InboxIcon = sized(LucideInbox);
export const InfoIcon = sized(LucideInfo);
export const KeyRoundIcon = sized(LucideKeyRound);
export const LayersIcon = sized(LucideLayers);
export const LayoutDashboardIcon = sized(LucideLayoutDashboard);
export const LightbulbIcon = sized(LucideLightbulb);
export const Link2Icon = sized(LucideLink2);
export const ListChecksIcon = sized(LucideListChecks);
export const LoaderCircleIcon = sized(LucideLoaderCircle);
export const LockIcon = sized(LucideLock);
export const LogOutIcon = sized(LucideLogOut);
export const MailIcon = sized(LucideMail);
export const MapPinIcon = sized(LucideMapPin);
export const MaximizeIcon = sized(LucideMaximize);
export const MessageCircleIcon = sized(LucideMessageCircle);
export const MessageCircleFilledIcon = sized(LucideMessageCircle, true);
export const MessageSquarePlusIcon = sized(LucideMessageSquarePlus);
export const MessageSquareTextIcon = sized(LucideMessageSquareText);
export const MessagesSquareIcon = sized(LucideMessagesSquare);
export const MicIcon = sized(LucideMic);
export const MinimizeIcon = sized(LucideMinimize);
export const MinusIcon = sized(LucideMinus);
export const MonitorIcon = sized(LucideMonitor);
export const NewspaperIcon = sized(LucideNewspaper);
export const PanelLeftIcon = sized(LucidePanelLeft);
export const PanelLeftCloseIcon = sized(LucidePanelLeftClose);
export const PanelLeftOpenIcon = sized(LucidePanelLeftOpen);
export const PanelRightIcon = sized(LucidePanelRight);
export const PaperclipIcon = sized(LucidePaperclip);
export const PauseFilledIcon = sized(LucidePause, true);
export const PenLineIcon = sized(LucidePenLine);
export const PencilIcon = sized(LucidePencil);
export const PhoneIcon = sized(LucidePhone);
export const PlayIcon = sized(LucidePlay);
export const PlayFilledIcon = sized(LucidePlay, true);
export const PlugIcon = sized(LucidePlug);
export const PlusIcon = sized(LucidePlus);
export const PresentationIcon = sized(LucidePresentation);
export const RefreshCwIcon = sized(LucideRefreshCw);
export const ReplyIcon = sized(LucideReply);
export const RotateCcwIcon = sized(LucideRotateCcw);
export const RotateCwIcon = sized(LucideRotateCw);
export const ScanSearchIcon = sized(LucideScanSearch);
export const SearchIcon = sized(LucideSearch);
export const SendIcon = sized(LucideSend);
export const SettingsIcon = sized(LucideSettings);
export const Share2Icon = sized(LucideShare2);
export const ShoppingBagIcon = sized(LucideShoppingBag);
export const SmartphoneIcon = sized(LucideSmartphone);
export const SquareIcon = sized(LucideSquare);
export const SquareFilledIcon = sized(LucideSquare, true);
export const SquareTerminalIcon = sized(LucideSquareTerminal);
export const StarIcon = sized(LucideStar);
export const StarFilledIcon = sized(LucideStar, true);
export const StickyNoteIcon = sized(LucideStickyNote);
export const TableIcon = sized(LucideTable);
export const TabletIcon = sized(LucideTablet);
export const TagIcon = sized(LucideTag);
export const TerminalIcon = sized(LucideTerminal);
export const ThumbsDownIcon = sized(LucideThumbsDown);
export const ThumbsDownFilledIcon = sized(LucideThumbsDown, true);
export const ThumbsUpIcon = sized(LucideThumbsUp);
export const ThumbsUpFilledIcon = sized(LucideThumbsUp, true);
export const TrashIcon = sized(LucideTrash);
export const TriangleAlertIcon = sized(LucideTriangleAlert);
export const TriangleAlertFilledIcon = sized(LucideTriangleAlert, true);
export const UnfoldVerticalIcon = sized(LucideUnfoldVertical);
export const UploadIcon = sized(LucideUpload);
export const UserIcon = sized(LucideUser);
export const UserCheckIcon = sized(LucideUserCheck);
export const UserMinusIcon = sized(LucideUserMinus);
export const UsersIcon = sized(LucideUsers);
export const VideoIcon = sized(LucideVideo);
export const WorkflowIcon = sized(LucideWorkflow);
export const XIcon = sized(LucideX);
