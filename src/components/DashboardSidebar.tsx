import { LayoutDashboard, FileText, FolderOpen, Users, LogOut, Home, Briefcase, Tags, Mail, Send, Menu as MenuIcon, UserSquare2, Handshake } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import sightLogo from "@/assets/sight-logo.png";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const DashboardSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut, isAdmin } = useAuth();
  const { t, i18n } = useTranslation();

  const items = [
    { title: t("dashboard.overview"), url: "/dashboard", icon: LayoutDashboard },
    { title: t("products.title"), url: "/dashboard/produits", icon: Briefcase },
    { title: t("partners.adminTitle"), url: "/dashboard/partenaires", icon: Handshake },
    { title: ({ fr: "Dépliant", en: "Brochure", sw: "Kipeperushi", de: "Broschüre", es: "Folleto", it: "Dépliant", ja: "パンフレット" } as Record<string, string>)[i18n.resolvedLanguage?.split("-")[0] || "en"] || "Brochure", url: "/dashboard/depliant", icon: FileText },
    { title: t("dashboard.articles"), url: "/dashboard/articles", icon: FileText },
    { title: t("pageEditor.title"), url: "/dashboard/pages", icon: FileText },
    { title: t("dashboard.programs"), url: "/dashboard/programmes", icon: FolderOpen },
    { title: t("dashboard.portfolio"), url: "/dashboard/portfolio", icon: Briefcase },
    { title: t("dashboard.categories"), url: "/dashboard/categories", icon: Tags },
    { title: t("dashboard.messages"), url: "/dashboard/messages", icon: Mail },
    { title: t("dashboard.newsletter"), url: "/dashboard/newsletter", icon: Send },
    { title: t("dashboard.menu", "Menu"), url: "/dashboard/menu", icon: MenuIcon },
    { title: t("dashboard.team", "Équipe"), url: "/dashboard/equipe", icon: UserSquare2 },
    { title: t("dashboard.users"), url: "/dashboard/utilisateurs", icon: Users },
  ];

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            <div className="flex items-center gap-2">
              <img src={sightLogo} alt="SIGHT" className="h-6 w-auto" />
              {!collapsed && <span className="font-semibold text-foreground text-xs">{t("dashboard.title")}</span>}
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.filter(i => i.url !== "/dashboard/utilisateurs" || isAdmin).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className="hover:bg-muted/50" activeClassName="bg-muted text-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/" className="hover:bg-muted/50">
                    <Home className="mr-2 h-4 w-4" />
                    {!collapsed && <span>{t("dashboard.backToSite")}</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={signOut} className="hover:bg-muted/50 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  {!collapsed && <span>{t("dashboard.logout")}</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default DashboardSidebar;
