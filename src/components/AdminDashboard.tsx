import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard,
  Boxes,
  Building,
  Mail,
  Image as ImageIcon,
  Settings as SettingsIcon,
  Search,
  Edit,
  Save,
  X,
  Check,
  Phone,
  Globe,
  MapPin,
  Menu,
  Building2,
  AlertCircle,
  LogOut,
  Plus,
  Trash2,
  RefreshCw,
  ExternalLink,
  CheckCircle2
} from "lucide-react";
import { Lot, LotStatus, Language } from "../types";
import { translations } from "../data/translations";

interface AdminDashboardProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  lots: Lot[];
  onUpdateLots: (updatedLots: Lot[]) => void;
  onCloseAdmin: () => void;
}

// In-app sample messages if none in localStorage
const DEFAULT_INQUIRIES = [
  {
    id: 1,
    name: "Hassan Alami",
    company: "Souss Agro SARL",
    email: "h.alami@soussagro.ma",
    phone: "+212 661 45 90 12",
    lotRequested: "Lot 82",
    message: "Nous sommes vivement intéressés par le Lot 82 pour étendre notre unité de conditionnement d'agrumes. Merci de nous envoyer la fiche de prix détaillée.",
    date: "2026-07-16",
    status: "new"
  },
  {
    id: 2,
    name: "Jean-Pierre Laurent",
    company: "Atlas Logistique",
    email: "jp.laurent@atlaslog.com",
    phone: "+33 6 12 34 56 78",
    lotRequested: "Lot 154",
    message: "Demande d'information concernant les raccordements en fibre optique et la puissance électrique disponible pour la Tranche II.",
    date: "2026-07-15",
    status: "responded"
  },
  {
    id: 3,
    name: "Laila Bennani",
    company: "Bennani Chimie",
    email: "l.bennani@bennanichimie.ma",
    phone: "+212 522 98 45 31",
    lotRequested: "Lot 205",
    message: "Est-il possible de fusionner deux parcelles adjacentes dans la Tranche III pour un projet d'unité industrielle d'emballages biodégradables ?",
    date: "2026-07-12",
    status: "new"
  }
];

export default function AdminDashboard({
  language,
  setLanguage,
  lots,
  onUpdateLots,
  onCloseAdmin
}: AdminDashboardProps) {
  const t = translations[language];
  const isRtl = language === "AR";

  // Navigation tab inside admin panel: "dashboard" | "lots" | "companies" | "contacts" | "gallery" | "settings"
  const [adminTab, setAdminTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Search and Filter states for Lot Management
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterTranche, setFilterTranche] = useState<string>("all");

  // Edit Drawer state
  const [editingLot, setEditingLot] = useState<Lot | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form Fields State
  const [formStatus, setFormStatus] = useState<LotStatus>(LotStatus.AVAILABLE);
  const [formCompany, setFormCompany] = useState<string>("");
  const [formActivity, setFormActivity] = useState<string>("");
  const [formSector, setFormSector] = useState<string>("");
  const [formSurface, setFormSurface] = useState<number>(1000);
  const [formRoad, setFormRoad] = useState<string>("");
  const [formSituation, setFormSituation] = useState<"Angle" | "Standard" | "Double Façade">("Standard");
  const [formPhone, setFormPhone] = useState<string>("");
  const [formEmail, setFormEmail] = useState<string>("");
  const [formWebsite, setFormWebsite] = useState<string>("");
  const [formAddress, setFormAddress] = useState<string>("");
  const [formLogoText, setFormLogoText] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");
  const [formGalleryInput, setFormGalleryInput] = useState<string>("");

  // Inquiries State
  const [inquiries, setInquiries] = useState<any[]>(() => {
    const saved = localStorage.getItem("sidi_bou_othmane_messages");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_INQUIRIES;
      }
    }
    return DEFAULT_INQUIRIES;
  });

  // Settings State (Local state)
  const [settingsPrice, setSettingsPrice] = useState<string>(() => localStorage.getItem("admin_setting_price") || "Sur demande / On Demand");
  const [settingsContactEmail, setSettingsContactEmail] = useState<string>(() => localStorage.getItem("admin_setting_email") || "contact@rehamna-invest.ma");
  const [settingsContactPhone, setSettingsContactPhone] = useState<string>(() => localStorage.getItem("admin_setting_phone") || "+212 524 31 62 00");
  const [settingsAddress, setSettingsAddress] = useState<string>(() => localStorage.getItem("admin_setting_address") || "Siège de la Province de Rehamna, Division de l'Investissement, Ben Guerir, Maroc");
  const [settingsStatusMessage, setSettingsStatusMessage] = useState<string>("");

  // Auto-dismiss notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Compute stats
  const stats = useMemo(() => {
    const total = lots.length;
    let available = 0;
    let occupied = 0;
    let reserved = 0;
    let underConstruction = 0;
    let equipment = 0;
    let totalSurface = 0;

    lots.forEach((l) => {
      totalSurface += l.surface;
      if (l.status === LotStatus.AVAILABLE) available++;
      else if (l.status === LotStatus.OCCUPIED) occupied++;
      else if (l.status === LotStatus.RESERVED) reserved++;
      else if (l.status === LotStatus.UNDER_CONSTRUCTION) underConstruction++;
      else if (l.status === LotStatus.EQUIPMENT) equipment++;
    });

    return { total, available, occupied, reserved, underConstruction, equipment, totalSurface };
  }, [lots]);

  // Filtered lots list
  const filteredLots = useMemo(() => {
    return lots.filter((lot) => {
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        const numMatch = lot.number.toLowerCase().includes(query);
        const compMatch = lot.companyName?.toLowerCase().includes(query) || false;
        const sectMatch = lot.sector?.toLowerCase().includes(query) || false;
        if (!numMatch && !compMatch && !sectMatch) return false;
      }
      if (filterStatus !== "all" && lot.status !== filterStatus) return false;
      if (filterTranche !== "all" && lot.tranche !== filterTranche) return false;
      return true;
    });
  }, [lots, searchQuery, filterStatus, filterTranche]);

  // Companies List (Only occupied/reserved/under construction with actual company name)
  const activeCompanies = useMemo(() => {
    return lots.filter((l) => l.companyName && l.companyName.trim() !== "");
  }, [lots]);

  // Unique Sectors represented
  const allSectors = useMemo(() => {
    const sectors = new Set<string>();
    lots.forEach((l) => {
      if (l.sector) sectors.add(l.sector);
    });
    return Array.from(sectors);
  }, [lots]);

  // Handle open Edit Lot Drawer
  const handleEditLot = (lot: Lot) => {
    setEditingLot(lot);
    setFormStatus(lot.status);
    setFormCompany(lot.companyName || "");
    setFormActivity(lot.activity || "");
    setFormSector(lot.sector || "");
    setFormSurface(lot.surface);
    setFormRoad(lot.road || "Voie 20 m");
    setFormSituation(lot.situation || "Standard");
    setFormPhone(lot.contact?.phone || "");
    setFormEmail(lot.contact?.email || "");
    setFormWebsite(lot.contact?.website || "");
    setFormAddress(lot.road ? `${lot.road}, Sidi Bou Othmane` : "Zone Industrielle Sidi Bou Othmane");
    setFormLogoText(lot.logoText || "");
    setFormDescription(lot.description || "");
    setFormGalleryInput(lot.gallery ? lot.gallery.join(", ") : "");
  };

  // Handle Save Lot
  const handleSaveLotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLot) return;

    setIsSaving(true);

    const updatedLots = lots.map((l) => {
      if (l.id === editingLot.id) {
        // Construct the updated contact object
        const contact = (formPhone || formEmail || formWebsite) ? {
          phone: formPhone,
          email: formEmail,
          website: formWebsite
        } : undefined;

        // Process gallery list
        const gallery = formGalleryInput
          ? formGalleryInput.split(",").map(url => url.trim()).filter(url => url !== "")
          : undefined;

        // Force occupied/reserved status adjustments if company is assigned
        let computedStatus = formStatus;
        if (formCompany && computedStatus === LotStatus.AVAILABLE) {
          computedStatus = LotStatus.OCCUPIED; // Auto occupy if we set a company
        } else if (!formCompany && computedStatus === LotStatus.OCCUPIED) {
          computedStatus = LotStatus.AVAILABLE; // Auto available if we remove company
        }

        return {
          ...l,
          status: computedStatus,
          companyName: formCompany.trim() || undefined,
          activity: formActivity.trim() || undefined,
          sector: formSector.trim() || "Industriel",
          surface: formSurface,
          road: formRoad,
          situation: formSituation,
          logoText: formLogoText.trim() || (formCompany ? formCompany.substring(0, 2).toUpperCase() : undefined),
          description: formDescription.trim() || undefined,
          contact: contact,
          gallery: gallery
        };
      }
      return l;
    });

    onUpdateLots(updatedLots);
    localStorage.setItem("sidi_bou_othmane_lots", JSON.stringify(updatedLots));

    setTimeout(() => {
      setIsSaving(false);
      setEditingLot(null);
      setNotification({
        type: "success",
        text: isRtl
          ? `تم تحديث البقعة رقم ${editingLot.number} بنجاح!`
          : `Le Lot ${editingLot.number} a été mis à jour avec succès !`
      });
    }, 450);
  };

  // Save Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("admin_setting_price", settingsPrice);
    localStorage.setItem("admin_setting_email", settingsContactEmail);
    localStorage.setItem("admin_setting_phone", settingsContactPhone);
    localStorage.setItem("admin_setting_address", settingsAddress);
    
    setSettingsStatusMessage(isRtl ? "تم حفظ الإعدادات بنجاح!" : "Configuration enregistrée !");
    setTimeout(() => setSettingsStatusMessage(""), 3000);
  };

  // Mark Inquiries Status
  const toggleInquiryStatus = (id: number) => {
    const updated = inquiries.map((inq) => {
      if (inq.id === id) {
        return { ...inq, status: inq.status === "new" ? "responded" : "new" };
      }
      return inq;
    });
    setInquiries(updated);
    localStorage.setItem("sidi_bou_othmane_messages", JSON.stringify(updated));
  };

  // Delete inquiry
  const deleteInquiry = (id: number) => {
    const updated = inquiries.filter((inq) => inq.id !== id);
    setInquiries(updated);
    localStorage.setItem("sidi_bou_othmane_messages", JSON.stringify(updated));
  };

  // Status visual label generators
  const getStatusDisplay = (status: LotStatus) => {
    switch (status) {
      case LotStatus.AVAILABLE:
        return { text: t.legendAvailable, badge: "bg-emerald-50 text-emerald-700 border-emerald-200" };
      case LotStatus.OCCUPIED:
        return { text: t.legendOccupied, badge: "bg-red-50 text-red-700 border-red-200" };
      case LotStatus.RESERVED:
        return { text: t.legendReserved, badge: "bg-yellow-50 text-yellow-700 border-yellow-200" };
      case LotStatus.UNDER_CONSTRUCTION:
        return { text: t.legendUnderConstruction, badge: "bg-purple-50 text-purple-700 border-purple-200" };
      case LotStatus.EQUIPMENT:
        return { text: t.legendEquipment, badge: "bg-blue-50 text-blue-700 border-blue-200" };
    }
  };

  // Admin menu links
  const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, label: isRtl ? "لوحة التحكم" : "Tableau de Bord" },
    { id: "lots", icon: Boxes, label: isRtl ? "إدارة البقع" : "Gestion des Lots" },
    { id: "companies", icon: Building, label: isRtl ? "إدارة الشركات" : "Entreprises" },
    { id: "contacts", icon: Mail, label: isRtl ? "الرسائل والاستفسارات" : "Inquiries & Messages" },
    { id: "gallery", icon: ImageIcon, label: isRtl ? "معرض الصور" : "Médiathèque" },
    { id: "settings", icon: SettingsIcon, label: isRtl ? "الإعدادات العامة" : "Configuration" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" dir={isRtl ? "rtl" : "ltr"}>
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-100 flex items-center gap-2 px-5 py-3.5 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-800 text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* Top Header bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/10">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 leading-none">
                {isRtl ? "منصة تسيير المنطقة الصناعية" : "Sidi Bou Othmane"}
              </h1>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block mt-0.5">
                {isRtl ? "لوحة الإدارة والمواكبة" : "PORTAL ADMINISTRATION"}
              </span>
            </div>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-4">
          {/* Language Selector */}
          <button
            onClick={() => setLanguage(language === "FR" ? "AR" : "FR")}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            {language === "FR" ? "العربية" : "FR"}
          </button>

          {/* Return to public site */}
          <button
            onClick={onCloseAdmin}
            className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer border border-blue-200/25"
          >
            <LogOut className="w-4 h-4" />
            <span>{isRtl ? "العودة للموقع العام" : "Retour au site public"}</span>
          </button>
        </div>
      </header>

      {/* Primary Workspace container */}
      <div className="flex-1 flex relative">
        
        {/* Left Sidebar Layout */}
        <aside
          className={`bg-white border-r border-slate-200 w-64 shrink-0 flex flex-col justify-between py-6 px-4 absolute lg:static top-0 bottom-0 z-30 transition-transform duration-300 ${
            isRtl ? "right-0 border-l lg:border-r-0 border-r-0" : "left-0 border-r"
          } ${mobileMenuOpen ? "translate-x-0" : isRtl ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        >
          <div className="flex flex-col gap-6">
            <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase px-3">
              {isRtl ? "القائمة الرئيسية" : "NAVIGATION GENERAL"}
            </span>

            <nav className="flex flex-col gap-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setAdminTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    } ${isRtl ? "flex-row-reverse text-right" : "text-left"}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick System Info badge */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">
              {isRtl ? "بيانات المنصة" : "LOCAL CACHE DATA"}
            </span>
            <span className="text-xs font-bold text-slate-700 font-mono">
              {lots.length} {isRtl ? "بقعة مسجلة" : "lots référencés"}
            </span>
            <span className="text-[9px] text-slate-400 leading-normal">
              {isRtl
                ? "تستخدم المنصة ذاكرة التخزين المحلية للحفظ الفوري"
                : "Synchronisation instantanée avec le stockage local."}
            </span>
          </div>
        </aside>

        {/* Mobile menu backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-20 lg:hidden"
          />
        )}

        {/* Dynamic Workspace Workspace Panels */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 bg-slate-50">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {adminTab === "dashboard" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              {/* Header block */}
              <div className={isRtl ? "text-right" : "text-left"}>
                <h2 className="text-2xl font-black text-slate-900">
                  {isRtl ? "لوحة القيادة والأرقام المفتاحية" : "Tableau de Bord Administratif"}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isRtl
                    ? "مؤشرات أداء المنطقة الصناعية، نسب الاستغلال والطلبات الواردة."
                    : "Suivi en temps réel de l'occupation foncière de Sidi Bou Othmane."}
                </p>
              </div>

              {/* KPI Blocks */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    {isRtl ? "إجمالي المساحة" : "Surface Totale"}
                  </span>
                  <span className="text-xl font-black text-slate-800 font-mono">
                    {stats.totalSurface.toLocaleString()} m²
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {stats.total} {isRtl ? "بقعة صناعية مفرزة" : "lots cadastrés"}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    {isRtl ? "البقع المستغلة" : "Occupés / Actifs"}
                  </span>
                  <span className="text-xl font-black text-red-600 font-mono">
                    {stats.occupied}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {((stats.occupied / stats.total) * 100).toFixed(1)}% {isRtl ? "معدل الاستقرار" : "taux d'occupation"}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    {isRtl ? "البقع الشاغرة" : "Lots Disponibles"}
                  </span>
                  <span className="text-xl font-black text-emerald-600 font-mono">
                    {stats.available}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {((stats.available / stats.total) * 100).toFixed(1)}% {isRtl ? "جاهزة للبيع" : "opportunités d'achat"}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    {isRtl ? "قيد الدراسة والتحضير" : "Réservés & Travaux"}
                  </span>
                  <span className="text-xl font-black text-amber-600 font-mono">
                    {stats.reserved + stats.underConstruction}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {stats.reserved} {isRtl ? "محجوز" : "réservés"} • {stats.underConstruction} {isRtl ? "في البناء" : "en chantier"}
                  </span>
                </div>
              </div>

              {/* Grid with visual metrics and quick overview table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Visual Occupancy Progress Bars */}
                <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-2xl flex flex-col gap-4 shadow-xs">
                  <h3 className={`text-sm font-extrabold text-slate-900 ${isRtl ? "text-right" : ""}`}>
                    {isRtl ? "توزيع البقع حسب الوضعية" : "Statistiques de Répartition"}
                  </h3>
                  
                  <div className="flex flex-col gap-3">
                    {/* Available */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>{t.legendAvailable}</span>
                        <span className="font-mono">{stats.available} ({((stats.available / stats.total) * 100).toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(stats.available / stats.total) * 100}%` }} />
                      </div>
                    </div>

                    {/* Occupied */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>{t.legendOccupied}</span>
                        <span className="font-mono">{stats.occupied} ({((stats.occupied / stats.total) * 100).toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${(stats.occupied / stats.total) * 100}%` }} />
                      </div>
                    </div>

                    {/* Reserved */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>{t.legendReserved}</span>
                        <span className="font-mono">{stats.reserved} ({((stats.reserved / stats.total) * 100).toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${(stats.reserved / stats.total) * 100}%` }} />
                      </div>
                    </div>

                    {/* Under Construction */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>{t.legendUnderConstruction}</span>
                        <span className="font-mono">{stats.underConstruction} ({((stats.underConstruction / stats.total) * 100).toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${(stats.underConstruction / stats.total) * 100}%` }} />
                      </div>
                    </div>

                    {/* Equipment */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>{t.legendEquipment}</span>
                        <span className="font-mono">{stats.equipment} ({((stats.equipment / stats.total) * 100).toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(stats.equipment / stats.total) * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Summary advisory notice */}
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-[11px] text-blue-700 leading-relaxed font-semibold flex gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-blue-500" />
                    <span>
                      {isRtl 
                        ? "تحتوي هذه المنصة على لوحة التحكم العامة لإقليم الرحامنة العمران لتعديل ملفات المستثمرين فورياً وبشكل مرن."
                        : "Cette interface d'administration est synchronisée en temps réel avec la base cartographique dynamique pour les investisseurs."}
                    </span>
                  </div>
                </div>

                {/* Recent Inquiries Panel */}
                <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-2xl flex flex-col gap-4 shadow-xs">
                  <div className={`flex items-center justify-between ${isRtl ? "flex-row-reverse" : ""}`}>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {isRtl ? "أحدث طلبات الاستثمار" : "Demandes récentes reçues"}
                    </h3>
                    <button
                      onClick={() => setAdminTab("contacts")}
                      className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      {isRtl ? "عرض الكل" : "Tout voir"}
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {inquiries.slice(0, 3).map((inq: any) => (
                      <div
                        key={inq.id}
                        className={`p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col gap-2 ${
                          isRtl ? "text-right" : "text-left"
                        }`}
                      >
                        <div className={`flex items-center justify-between ${isRtl ? "flex-row-reverse" : ""}`}>
                          <div className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <span className="font-bold text-xs text-slate-800">{inq.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">• {inq.company}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                            inq.status === "new" ? "bg-blue-100 text-blue-700 border border-blue-200/20" : "bg-slate-100 text-slate-500"
                          }`}>
                            {inq.status === "new" ? (isRtl ? "جديد" : "Nouveau") : (isRtl ? "تمت الإجابة" : "Traité")}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 italic leading-relaxed">
                          "{inq.message}"
                        </p>
                        <div className={`flex items-center justify-between text-[10px] text-slate-400 font-mono mt-0.5 ${
                          isRtl ? "flex-row-reverse" : ""
                        }`}>
                          <span>{inq.date}</span>
                          <span className="text-blue-600 font-semibold">{inq.lotRequested}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: LOTS MANAGEMENT */}
          {adminTab === "lots" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 flex flex-col gap-6 animate-fade-in">
              
              {/* Header section with search controls */}
              <div className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-5 ${
                isRtl ? "md:flex-row-reverse" : ""
              }`}>
                <div className={isRtl ? "text-right" : "text-left"}>
                  <h2 className="text-xl font-extrabold text-slate-900">{isRtl ? "إدارة وتعديل البقع الصناعية" : "Gestion du Plan Cadastral"}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isRtl
                      ? "اضغط على تعديل لتحديث معلومات الشركة والأنشطة والصور الخاصة بكل بقعة."
                      : "Recherchez et modifiez instantanément les fiches d'activité et de contact de vos parcelles."}
                  </p>
                </div>

                {/* Active counts */}
                <span className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-150 px-3.5 py-1.5 rounded-xl">
                  {filteredLots.length} {isRtl ? "بقعة مطابقة للبحث" : "lots affichés"}
                </span>
              </div>

              {/* Filters Block */}
              <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 border border-slate-200/50 rounded-2xl ${
                isRtl ? "text-right" : "text-left"
              }`}>
                {/* Search query */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase">
                    {isRtl ? "بحث نصي" : "Recherche"}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={isRtl ? "رقم البقعة، اسم الشركة..." : "N° de lot, entreprise..."}
                      className={`w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right pr-8" : "text-left pl-8"
                      }`}
                    />
                    <Search className={`absolute top-2.5 w-3.5 h-3.5 text-slate-400 ${isRtl ? "right-3" : "left-3"}`} />
                  </div>
                </div>

                {/* Filter by Status */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase">
                    {isRtl ? "الوضعية" : "Filtrer par Statut"}
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="all">{isRtl ? "الكل" : "Tous les statuts"}</option>
                    <option value={LotStatus.AVAILABLE}>{t.legendAvailable}</option>
                    <option value={LotStatus.OCCUPIED}>{t.legendOccupied}</option>
                    <option value={LotStatus.RESERVED}>{t.legendReserved}</option>
                    <option value={LotStatus.UNDER_CONSTRUCTION}>{t.legendUnderConstruction}</option>
                    <option value={LotStatus.EQUIPMENT}>{t.legendEquipment}</option>
                  </select>
                </div>

                {/* Filter by Tranche */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase">
                    {isRtl ? "الشطر" : "Filtrer par Tranche"}
                  </label>
                  <select
                    value={filterTranche}
                    onChange={(e) => setFilterTranche(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="all">{isRtl ? "الكل" : "Toutes les tranches"}</option>
                    <option value="TR I">TR I</option>
                    <option value="TR II">TR II</option>
                    <option value="TR III">TR III</option>
                  </select>
                </div>
              </div>

              {/* Editable Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">
                        <th className={`px-4 py-3 ${isRtl ? "text-right" : ""}`}>{isRtl ? "رقم البقعة" : "Lot N°"}</th>
                        <th className={`px-4 py-3 ${isRtl ? "text-right" : ""}`}>{isRtl ? "الوضعية" : "Statut"}</th>
                        <th className={`px-4 py-3 ${isRtl ? "text-right" : ""}`}>{isRtl ? "اسم الشركة" : "Entreprise"}</th>
                        <th className={`px-4 py-3 ${isRtl ? "text-right" : ""}`}>{isRtl ? "النشاط والقطاع" : "Secteur"}</th>
                        <th className={`px-4 py-3 ${isRtl ? "text-right" : ""}`}>{isRtl ? "المساحة" : "Surface"}</th>
                        <th className={`px-4 py-3 ${isRtl ? "text-right" : ""}`}>{isRtl ? "الشطر والموقع" : "Tranche"}</th>
                        <th className={`px-4 py-3 text-center ${isRtl ? "text-center" : ""}`}>{isRtl ? "الإجراءات" : "Actions"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                      {filteredLots.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center font-bold text-slate-400">
                            {t.noResults}
                          </td>
                        </tr>
                      ) : (
                        filteredLots.map((lot) => {
                          const statusDetails = getStatusDisplay(lot.status);
                          return (
                            <tr key={lot.id} className="hover:bg-slate-50/50 transition-colors">
                              {/* Lot Number */}
                              <td className={`px-4 py-3.5 font-bold text-slate-900 font-mono ${isRtl ? "text-right" : ""}`}>
                                #{lot.number}
                              </td>
                              
                              {/* Status Badge */}
                              <td className={`px-4 py-3.5 ${isRtl ? "text-right" : ""}`}>
                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold border ${statusDetails?.badge}`}>
                                  {statusDetails?.text}
                                </span>
                              </td>

                              {/* Company Name */}
                              <td className={`px-4 py-3.5 font-bold text-slate-800 ${isRtl ? "text-right" : ""}`}>
                                {lot.companyName || <span className="text-slate-300 font-normal">—</span>}
                              </td>

                              {/* Sector & Activity */}
                              <td className={`px-4 py-3.5 ${isRtl ? "text-right" : ""}`}>
                                <div className="flex flex-col">
                                  <span className="text-slate-800 font-bold">{lot.sector}</span>
                                  {lot.activity && <span className="text-slate-400 text-[10px]">{lot.activity}</span>}
                                </div>
                              </td>

                              {/* Surface area */}
                              <td className={`px-4 py-3.5 font-mono text-slate-800 font-bold ${isRtl ? "text-right" : ""}`}>
                                {lot.surface} m²
                              </td>

                              {/* Tranche & Situation */}
                              <td className={`px-4 py-3.5 ${isRtl ? "text-right" : ""}`}>
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-700">{lot.tranche}</span>
                                  <span className="text-slate-400 text-[10px]">{lot.situation}</span>
                                </div>
                              </td>

                              {/* Edit Action */}
                              <td className="px-4 py-3.5 text-center">
                                <button
                                  onClick={() => handleEditLot(lot)}
                                  className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/20 rounded-lg inline-flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                  <span>{isRtl ? "تعديل" : "Modifier"}</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COMPANIES DIRECTORY */}
          {adminTab === "companies" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 flex flex-col gap-6 animate-fade-in">
              <div className={`flex items-center justify-between border-b border-slate-100 pb-5 ${
                isRtl ? "flex-row-reverse" : ""
              }`}>
                <div className={isRtl ? "text-right" : "text-left"}>
                  <h2 className="text-xl font-extrabold text-slate-900">{isRtl ? "دليل ومصانع المستثمرين" : "Répertoire des Entreprises"}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isRtl
                      ? "إدارة معلومات الهوية للشركات المثبتة بالمنطقة الصناعية."
                      : "Liste consolidée des investisseurs actifs ayant une parcelle affectée."}
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-150 px-3.5 py-1.5 rounded-xl">
                  {activeCompanies.length} {isRtl ? "شركة نشطة" : "entreprises actives"}
                </span>
              </div>

              {/* Grid of companies */}
              {activeCompanies.length === 0 ? (
                <div className="text-center py-10 font-bold text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  {isRtl ? "لا توجد شركات مثبتة حالياً في البقع المحددة" : "Aucune entreprise configurée sur le plan."}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeCompanies.map((c) => (
                    <div
                      key={c.id}
                      className="border border-slate-200 p-5 rounded-2xl bg-white flex flex-col justify-between gap-4 shadow-xs hover:border-blue-300 transition-colors"
                    >
                      <div className={`flex items-start gap-4.5 ${isRtl ? "flex-row-reverse text-right" : "text-left"}`}>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 shrink-0 font-bold flex items-center justify-center text-lg">
                          {c.logoText || "CO"}
                        </div>
                        <div className="flex-1">
                          <span className="text-[9px] font-extrabold text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded-md">
                            Lot #{c.number}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-900 mt-1">{c.companyName}</h3>
                          <p className="text-xs text-slate-400">{c.sector}</p>
                        </div>
                      </div>

                      {c.description && (
                        <p className={`text-xs text-slate-500 line-clamp-2 leading-relaxed ${isRtl ? "text-right" : "text-left"}`}>
                          {c.description}
                        </p>
                      )}

                      {/* Contact metadata */}
                      {c.contact && (
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150/50 flex flex-col gap-1 text-[10px] text-slate-600 font-mono">
                          {c.contact.phone && <div className={`flex items-center gap-1.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{c.contact.phone}</span>
                          </div>}
                          {c.contact.email && <div className={`flex items-center gap-1.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{c.contact.email}</span>
                          </div>}
                          {c.contact.website && <div className={`flex items-center gap-1.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{c.contact.website}</span>
                          </div>}
                        </div>
                      )}

                      <div className={`flex items-center justify-between border-t border-slate-100 pt-3 ${isRtl ? "flex-row-reverse" : ""}`}>
                        <span className="text-[10px] text-slate-400 font-mono font-bold">
                          {c.surface} m² • {c.tranche}
                        </span>
                        <button
                          onClick={() => handleEditLot(c)}
                          className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isRtl ? "تعديل الهوية" : "Modifier"}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CONTACTS INQUIRY MANAGEMENT */}
          {adminTab === "contacts" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 flex flex-col gap-6 animate-fade-in">
              <div className={`flex items-center justify-between border-b border-slate-100 pb-5 ${
                isRtl ? "flex-row-reverse" : ""
              }`}>
                <div className={isRtl ? "text-right" : "text-left"}>
                  <h2 className="text-xl font-extrabold text-slate-900">{isRtl ? "طلبات الاستثمار والرسائل" : "Demandes de Renseignements"}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isRtl
                      ? "تابع رسائل المستثمرين الواردة من استمارة الاتصال بالموقع العام."
                      : "Historique des formulaires de contact soumis par les porteurs de projet."}
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-150 px-3.5 py-1.5 rounded-xl">
                  {inquiries.length} {isRtl ? "رسائل واردة" : "messages enregistrés"}
                </span>
              </div>

              {/* Message list */}
              {inquiries.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-bold bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                  {isRtl ? "لا توجد رسائل حالياً" : "Aucune demande reçue pour le moment."}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {inquiries.map((inq: any) => (
                    <div
                      key={inq.id}
                      className={`border p-5 rounded-2xl flex flex-col gap-3 transition-colors ${
                        inq.status === "new"
                          ? "bg-blue-50/20 border-blue-100"
                          : "bg-white border-slate-200"
                      } ${isRtl ? "text-right" : "text-left"}`}
                    >
                      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5 ${
                        isRtl ? "sm:flex-row-reverse" : ""
                      }`}>
                        <div>
                          <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <h3 className="text-sm font-extrabold text-slate-900">{inq.name}</h3>
                            {inq.company && (
                              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                                {inq.company}
                              </span>
                            )}
                          </div>
                          
                          {/* contact details */}
                          <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-xs mt-1.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <span className="font-mono">{inq.phone}</span>
                            <span>•</span>
                            <span>{inq.email}</span>
                          </div>
                        </div>

                        {/* Status controls */}
                        <div className={`flex items-center gap-2 mt-2 sm:mt-0 ${isRtl ? "flex-row-reverse" : ""}`}>
                          <button
                            onClick={() => toggleInquiryStatus(inq.id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                              inq.status === "new"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {inq.status === "new"
                              ? (isRtl ? "تحديد كمقروء" : "Marquer traité")
                              : (isRtl ? "تحديد كجديد" : "Marquer nouveau")}
                          </button>
                          
                          <button
                            onClick={() => deleteInquiry(inq.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg cursor-pointer transition-all"
                            title={isRtl ? "حذف" : "Supprimer"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Content message block */}
                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-150/40 font-medium">
                        {inq.message}
                      </p>

                      {/* Footer reference metadata */}
                      <div className={`flex items-center justify-between text-[10px] text-slate-400 font-mono ${
                        isRtl ? "flex-row-reverse" : ""
                      }`}>
                        <span>{inq.date}</span>
                        {inq.lotRequested && (
                          <div className={`flex items-center gap-1 text-blue-600 font-extrabold ${isRtl ? "flex-row-reverse" : ""}`}>
                            <span>{isRtl ? "البقعة المطلوبة:" : "Lot concerné :"}</span>
                            <span className="bg-blue-50 px-2 py-0.5 rounded-md font-bold">{inq.lotRequested}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: GALLERY MEDIATHEQUE */}
          {adminTab === "gallery" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 flex flex-col gap-6 animate-fade-in">
              <div className={isRtl ? "text-right" : "text-left"}>
                <h2 className="text-xl font-extrabold text-slate-900">{isRtl ? "المعرض والملفات البصرية" : "Médiathèque et Galerie Lots"}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isRtl
                    ? "مراجعة كافة صور البنية التحتية والمصانع المرفقة بالبقع المفرزة."
                    : "Visualisez l'ensemble des photos d'usines et d'infrastructures associées aux lots."}
                </p>
              </div>

              {/* Gallery loop */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {lots.filter(l => l.gallery && l.gallery.length > 0).flatMap(l => 
                  (l.gallery || []).map((imgUrl, idx) => ({
                    url: imgUrl,
                    lotNumber: l.number,
                    companyName: l.companyName,
                    index: idx
                  }))
                ).map((imgData, index) => (
                  <div
                    key={index}
                    className="group border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs relative aspect-video hover:shadow-md transition-shadow"
                  >
                    <img
                      src={imgData.url}
                      alt={`Lot ${imgData.lotNumber}`}
                      className="w-full h-full object-cover pointer-events-none group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent p-3 flex flex-col justify-end opacity-90 group-hover:opacity-100 transition-opacity">
                      <span className="text-[10px] font-black font-mono text-blue-400 bg-slate-900/60 px-2 py-0.5 rounded-md w-max">
                        Lot #{imgData.lotNumber}
                      </span>
                      <h4 className="text-[11px] font-bold text-white truncate mt-1 leading-none">
                        {imgData.companyName || (isRtl ? "بنية تحتية" : "Infrastructure")}
                      </h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: GLOBAL CONFIGURATION SETTINGS */}
          {adminTab === "settings" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 flex flex-col gap-6 animate-fade-in">
              <div className={`border-b border-slate-100 pb-5 ${isRtl ? "text-right" : "text-left"}`}>
                <h2 className="text-xl font-extrabold text-slate-900">{isRtl ? "الإعدادات والبيانات العامة للمنصة" : "Configuration de la Zone Industrielle"}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isRtl
                    ? "تعديل البيانات العامة التي تظهر في تذييل الموقع والاستمارات العامة."
                    : "Ajustez les coordonnées administratives et les options d'affichage globales."}
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="flex flex-col gap-5">
                {/* Save status alert */}
                {settingsStatusMessage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>{settingsStatusMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Default pricing text */}
                  <div className={`flex flex-col gap-1.5 ${isRtl ? "text-right" : "text-left"}`}>
                    <label className="text-xs font-bold text-slate-500">
                      {isRtl ? "سعر المتر المربع الافتراضي" : "Tarification par défaut (m²)"}
                    </label>
                    <input
                      type="text"
                      value={settingsPrice}
                      onChange={(e) => setSettingsPrice(e.target.value)}
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>

                  {/* General Email */}
                  <div className={`flex flex-col gap-1.5 ${isRtl ? "text-right" : "text-left"}`}>
                    <label className="text-xs font-bold text-slate-500">
                      {isRtl ? "البريد الإلكتروني المعتمد لتلقي الطلبات" : "Email de réception administratif"}
                    </label>
                    <input
                      type="email"
                      value={settingsContactEmail}
                      onChange={(e) => setSettingsContactEmail(e.target.value)}
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>

                  {/* Phone */}
                  <div className={`flex flex-col gap-1.5 ${isRtl ? "text-right" : "text-left"}`}>
                    <label className="text-xs font-bold text-slate-500">
                      {isRtl ? "هاتف استقبال المستثمرين" : "Téléphone d'accueil investisseurs"}
                    </label>
                    <input
                      type="text"
                      value={settingsContactPhone}
                      onChange={(e) => setSettingsContactPhone(e.target.value)}
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>

                  {/* Address */}
                  <div className={`flex flex-col gap-1.5 ${isRtl ? "text-right" : "text-left"}`}>
                    <label className="text-xs font-bold text-slate-500">
                      {isRtl ? "عنوان عمالة الرحامنة" : "Adresse physique officielle"}
                    </label>
                    <input
                      type="text"
                      value={settingsAddress}
                      onChange={(e) => setSettingsAddress(e.target.value)}
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>
                </div>

                <div className={`flex ${isRtl ? "justify-start" : "justify-end"} mt-2`}>
                  <button
                    type="submit"
                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isRtl ? "حفظ الإعدادات" : "Sauvegarder les paramètres"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* 2. RIGHT SIDE SLIDING DRAWER: EDITABLE FORM */}
      {editingLot && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/20 backdrop-blur-xs z-50 transition-opacity"
            onClick={() => setEditingLot(null)}
          />

          {/* Form Drawer Panel */}
          <div
            className={`fixed top-0 bottom-0 z-100 w-full max-w-[500px] bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full transform transition-transform duration-300 ease-out ${
              isRtl ? "left-0 border-r border-l-0" : "right-0"
            }`}
          >
            {/* Drawer Header */}
            <div className={`p-5 border-b border-slate-100 flex items-center justify-between bg-white ${isRtl ? "flex-row-reverse" : ""}`}>
              <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                <span className="p-2 bg-blue-600 text-white rounded-lg text-xs font-black font-mono shadow-xs">
                  Lot #{editingLot.number}
                </span>
                <h2 className="text-base font-extrabold text-slate-900">
                  {isRtl ? "تعديل تفاصيل البقعة" : "Édition de la Parcelle"}
                </h2>
              </div>
              <button
                onClick={() => setEditingLot(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveLotSubmit} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5 bg-white custom-scrollbar">
              
              {/* STATUS CARD SELECTOR */}
              <div className={`flex flex-col gap-2 ${isRtl ? "text-right" : ""}`}>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  {isRtl ? "الوضعية القانونية للبقعة" : "Statut d'occupation foncière"} *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { status: LotStatus.AVAILABLE, color: "border-emerald-200 text-emerald-700 bg-emerald-50/10 hover:bg-emerald-50/30", label: t.legendAvailable },
                    { status: LotStatus.OCCUPIED, color: "border-red-200 text-red-700 bg-red-50/10 hover:bg-red-50/30", label: t.legendOccupied },
                    { status: LotStatus.RESERVED, color: "border-yellow-200 text-yellow-700 bg-yellow-50/10 hover:bg-yellow-50/30", label: t.legendReserved },
                    { status: LotStatus.UNDER_CONSTRUCTION, color: "border-purple-200 text-purple-700 bg-purple-50/10 hover:bg-purple-50/30", label: t.legendUnderConstruction },
                    { status: LotStatus.EQUIPMENT, color: "border-blue-200 text-blue-700 bg-blue-50/10 hover:bg-blue-50/30", label: t.legendEquipment }
                  ].map((btn) => {
                    const isSelected = formStatus === btn.status;
                    return (
                      <button
                        key={btn.status}
                        type="button"
                        onClick={() => setFormStatus(btn.status)}
                        className={`p-2.5 rounded-xl border text-[11px] font-bold text-center transition-all cursor-pointer ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10"
                            : btn.color
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* COMPANY BRANDING SECTION */}
              <div className={`flex flex-col gap-4 ${isRtl ? "text-right" : ""}`}>
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  {isRtl ? "هوية المستثمر والشركة" : "Identité de l'Entreprise"}
                </h4>

                {/* Company Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "اسم الشركة" : "Nom complet"}</label>
                  <input
                    type="text"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    placeholder="Ex: Maroc Ciment"
                    className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isRtl ? "text-right" : ""
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Sector */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "القطاع الرئيسي" : "Secteur d'activité"}</label>
                    <input
                      type="text"
                      value={formSector}
                      onChange={(e) => setFormSector(e.target.value)}
                      placeholder="Ex: Agro-alimentaire"
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>

                  {/* Logo letters */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "الحروف المختصرة للرمز" : "Initiales Logo (2 lettres)"}</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={formLogoText}
                      onChange={(e) => setFormLogoText(e.target.value)}
                      placeholder="Ex: MC"
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Activity Detail */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "النشاط الدقيق" : "Activité spécifique"}</label>
                  <input
                    type="text"
                    value={formActivity}
                    onChange={(e) => setFormActivity(e.target.value)}
                    placeholder="Ex: Embouteillage et logistique"
                    className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isRtl ? "text-right" : ""
                    }`}
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "الوصف التعريفي للشركة" : "Présentation de l'activité (Description)"}</label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Entrez un court paragraphe de présentation..."
                    className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 leading-normal ${
                      isRtl ? "text-right" : ""
                    }`}
                  />
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* TECHNICAL CAD METADATA */}
              <div className={`flex flex-col gap-4 ${isRtl ? "text-right" : ""}`}>
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  {isRtl ? "البيانات والخصائص التقنية" : "Propriétés Géométriques & CAD"}
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  {/* Surface area */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "المساحة بالمتر المربع" : "Surface (m²)"} *</label>
                    <input
                      type="number"
                      required
                      value={formSurface}
                      onChange={(e) => setFormSurface(parseFloat(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Road */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "نوع الطريق المتاخم" : "Voie d'accès"}</label>
                    <input
                      type="text"
                      value={formRoad}
                      onChange={(e) => setFormRoad(e.target.value)}
                      placeholder="Ex: Voie 20 m"
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isRtl ? "text-right" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Situation */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "توجيه الواجهة" : "Situation de parcelle"}</label>
                  <select
                    value={formSituation}
                    onChange={(e) => setFormSituation(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Angle">{isRtl ? "زاوية" : "Angle"}</option>
                    <option value="Standard">{isRtl ? "عادي" : "Standard"}</option>
                    <option value="Double Façade">{isRtl ? "واجهتان" : "Double Façade"}</option>
                  </select>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* CONTACT DETAILS */}
              <div className={`flex flex-col gap-4 ${isRtl ? "text-right" : ""}`}>
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  {isRtl ? "بيانات الاتصال بالمستثمر" : "Fiche de Contact"}
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  {/* Phone */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "رقم الهاتف" : "Téléphone"}</label>
                    <input
                      type="tel"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+212 524..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "البريد الإلكتروني" : "Email"}</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="contact@entreprise.ma"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Website */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "الموقع الإلكتروني" : "Site internet (URL)"}</label>
                  <input
                    type="text"
                    value={formWebsite}
                    onChange={(e) => setFormWebsite(e.target.value)}
                    placeholder="www.entreprise.ma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* MEDIA GALLERY SECTION */}
              <div className={`flex flex-col gap-2.5 ${isRtl ? "text-right" : ""}`}>
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  {isRtl ? "صور المعرض الفني" : "Fichiers & Images Galerie"}
                </h4>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? "روابط الصور (مفصولة بفاصلة)" : "Liens HTTP d'images (séparés par virgules)"}</label>
                  <textarea
                    rows={2}
                    value={formGalleryInput}
                    onChange={(e) => setFormGalleryInput(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-1, https://images.unsplash.com/photo-2"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 leading-normal"
                  />
                  <span className="text-[9px] text-slate-400">
                    {isRtl 
                      ? "أدخل روابط Unsplash أو روابط صور مباشرة للتمثيل البصري."
                      : "Insérez des adresses web directes d'images pour alimenter la fiche de présentation."}
                  </span>
                </div>
              </div>

              {/* Form Footer Action */}
              <div className="sticky bottom-0 bg-white pt-4 pb-2 border-t border-slate-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingLot(null)}
                  className="w-1/2 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  {isRtl ? "إلغاء" : "Annuler"}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-1/2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/15 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSaving ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isRtl ? "حفظ التعديلات" : "Sauvegarder"}</span>
                </button>
              </div>

            </form>

          </div>
        </>
      )}

    </div>
  );
}
