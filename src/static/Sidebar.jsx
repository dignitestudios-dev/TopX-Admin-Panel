import {
  UserPlus,
  MessageSquareWarning,
  ShieldAlert,
  House,
  Trophy,
  BookOpen,
  Layers2,
  BellPlus,
  Smile,
} from 'lucide-react';

export const sidebarData = [
  {
    title: "Dashboard",
    icon: <House />,
    link: "/app/dashboard",
  },
  {
    title: "User Management",
    icon: <UserPlus />,
    link: "/app/users",
  },
  {
    title: "Page & Post Management",
    icon: <BookOpen />,
    link: "/app/pages",
  },
  {
    title: "Reports",
    icon: <MessageSquareWarning />,
    link: "/app/reports",
  },
  {
    title: "Child Safety Reports",
    icon: <ShieldAlert />,
    link: "/app/child-safety-reports",
  },
  {
    title: "Referral Contests",
    icon: <Trophy />,
    link: "/app/referral-contests",
  },
  {
    title: "Categories",
    icon: <Layers2 />,
    link: "/app/categories",
  },
  {
    title: "Emojis",
    icon: <Smile />,
    link: "/app/emojis",
  },
  {
    title: "Expert Requests",
    icon: <BellPlus />,
    link: "/app/expert-requests",
  },
];

