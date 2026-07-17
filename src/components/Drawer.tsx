import React from "react";
import { X, Phone, Mail, Globe, MapPin, Download, Building } from "lucide-react";
import { Lot, LotStatus, Language } from "../types";
import { translations } from "../data/translations";

interface DrawerProps {
  language: Language;
  lot: Lot | null;
  onClose: () => void;
}

export default function Drawer({ language, lot, onClose }: DrawerProps) {
  const t = translations[language];
  const isRtl = language === "AR";

  if (!lot) return null;

  const isAvailable = lot.status === LotStatus.AVAILABLE || !lot.companyName;

  const getStatusBadge = (status: LotStatus) => {
    const commonClass = "px-3 py-1.5 rounded-full text-xs font-bold shadow-sm inline-flex items-center gap-1.5";
    switch (status) {
      case LotStatus.AVAILABLE:
        return (
          <span className={`${commonClass} bg-emerald-500/10 text-emerald-700 border border-emerald-500/25`}>
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            {t.legendAvailable}
          </span>
        );
      case LotStatus.OCCUPIED:
        return (
          <span className={`${commonClass} bg-red-500/10 text-red-700 border border-red-500/25`}>
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
            {t.legendOccupied}
          </span>
        );
      case LotStatus.RESERVED:
        return (
          <span className={`${commonClass} bg-yellow-500/10 text-yellow-700 border border-yellow-500/25`}>
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
            {t.legendReserved}
          </span>
        );
      case LotStatus.UNDER_CONSTRUCTION:
        return (
          <span className={`${commonClass} bg-purple-500/10 text-purple-700 border border-purple-500/25`}>
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
            {t.legendUnderConstruction}
          </span>
        );
      case LotStatus.EQUIPMENT:
        return (
          <span className={`${commonClass} bg-blue-500/10 text-blue-700 border border-blue-500/25`}>
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
            {t.legendEquipment}
          </span>
        );
      default:
        return null;
    }
  };

  const getSituationLabel = (situation: string) => {
    if (situation === "Angle") return t.lotSituationAngle;
    if (situation === "Standard") return t.lotSituationStandard;
    return t.lotSituationDouble;
  };

  return (
    <>
      {/* Backdrop overlay (completely transparent and non-blurring to keep map 100% visible) */}
      <div
        className="fixed inset-0 bg-transparent z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Right Drawer Panel with premium bright white theme */}
      <div
        className={`fixed top-0 bottom-0 z-50 w-full max-w-[440px] bg-white shadow-2xl border-l border-gray-150 flex flex-col h-full transform transition-transform duration-300 ease-out ${
          isRtl ? "left-0 border-r" : "right-0"
        }`}
      >
        {/* Drawer Header */}
        <div className={`p-5 border-b border-gray-100 flex items-center justify-between bg-white ${isRtl ? "flex-row-reverse" : ""}`}>
          <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
            <span className="p-2 bg-blue-500 text-white rounded-lg text-sm font-black font-mono">
              #{lot.number}
            </span>
            <h2 className="text-lg font-bold text-gray-900">
              {t.lotDetailsTitle}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
            aria-label={t.drawerClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-6 custom-scrollbar bg-white">
          {/* Company branding or Available Header */}
          <div className={`flex items-start gap-4 ${isRtl ? "flex-row-reverse text-right" : "text-left"}`}>
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 shadow-sm flex items-center justify-center text-blue-600 shrink-0 font-bold text-xl font-sans">
              {isAvailable ? "—" : lot.logoText || (
                <Building className="w-8 h-8 text-blue-500" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 leading-tight">
                {isAvailable 
                  ? (isRtl ? "لا توجد شركة مثبتة" : "Aucune entreprise installée")
                  : lot.companyName}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {isAvailable 
                  ? (isRtl ? "معلومات المسح العقاري الرسمية فقط" : "Information cadastrale officielle uniquement")
                  : (lot.activity || t.legendRoadGreen)}
              </p>
              <div className="mt-2.5">{getStatusBadge(lot.status)}</div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Lot Attributes Grid */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-6">
            <div className={isRtl ? "text-right" : "text-left"}>
              <span className="text-xs font-semibold text-gray-400 block tracking-wide">
                {t.lotTranche}
              </span>
              <span className="text-sm font-bold text-gray-800">{lot.tranche}</span>
            </div>
            <div className={isRtl ? "text-right" : "text-left"}>
              <span className="text-xs font-semibold text-gray-400 block tracking-wide">
                {t.lotSurface}
              </span>
              <span className="text-sm font-bold text-gray-800 font-mono">{lot.surface} m²</span>
            </div>
            <div className={isRtl ? "text-right" : "text-left"}>
              <span className="text-xs font-semibold text-gray-400 block tracking-wide">
                {t.lotRoad}
              </span>
              <span className="text-sm font-bold text-gray-800">{lot.road}</span>
            </div>
            <div className={isRtl ? "text-right" : "text-left"}>
              <span className="text-xs font-semibold text-gray-400 block tracking-wide">
                {t.lotSituation}
              </span>
              <span className="text-sm font-bold text-gray-800">{getSituationLabel(lot.situation)}</span>
            </div>
            <div className={isRtl ? "text-right" : "text-left"}>
              <span className="text-xs font-semibold text-gray-400 block tracking-wide">
                {t.lotPrice}
              </span>
              <span className="text-sm font-black text-blue-600">{t.lotPriceOnDemand}</span>
            </div>
            <div className={isRtl ? "text-right" : "text-left"}>
              <span className="text-xs font-semibold text-gray-400 block tracking-wide">
                {t.filterStatus}
              </span>
              <div className="mt-0.5">{getStatusBadge(lot.status)}</div>
            </div>
          </div>

          {/* Description Section */}
          {!isAvailable && lot.description && (
            <div className={`flex flex-col gap-1.5 ${isRtl ? "text-right" : "text-left"}`}>
              <h4 className="text-xs font-bold text-gray-400 tracking-wider">
                {t.lotDescription.toUpperCase()}
              </h4>
              <p className="text-sm text-gray-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {lot.description}
              </p>
            </div>
          )}

          {/* Services Section */}
          {!isAvailable && lot.services && lot.services.length > 0 && (
            <div className={`flex flex-col gap-2 ${isRtl ? "text-right" : "text-left"}`}>
              <h4 className="text-xs font-bold text-gray-400 tracking-wider">
                {t.lotServices.toUpperCase()}
              </h4>
              <div className={`flex flex-wrap gap-1.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                {lot.services.map((service, index) => (
                  <span
                    key={index}
                    className="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 shadow-sm"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Section */}
          {!isAvailable && lot.gallery && lot.gallery.length > 0 && (
            <div className={`flex flex-col gap-2.5 ${isRtl ? "text-right" : "text-left"}`}>
              <h4 className="text-xs font-bold text-gray-400 tracking-wider">
                {t.lotGallery.toUpperCase()}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {lot.gallery.map((imgUrl, index) => (
                  <div key={index} className="aspect-video bg-gray-100 rounded-xl overflow-hidden border border-gray-150 shadow-inner hover:scale-105 transition-transform duration-200">
                    <img
                      src={imgUrl}
                      alt={`Lot ${lot.number} facility ${index + 1}`}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact Section */}
          {!isAvailable && lot.contact && (
            <div className={`flex flex-col gap-2.5 ${isRtl ? "text-right" : "text-left"}`}>
              <h4 className="text-xs font-bold text-gray-400 tracking-wider">
                {t.lotContact.toUpperCase()}
              </h4>
              <div className="flex flex-col gap-2 bg-slate-50 p-4 border border-gray-100 rounded-xl">
                <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                  <Phone className="w-4 h-4 text-blue-500 shrink-0" />
                  <span className="text-sm text-gray-700 font-mono">{lot.contact.phone}</span>
                </div>
                <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                  <Mail className="w-4 h-4 text-blue-500 shrink-0" />
                  <span className="text-sm text-gray-700">{lot.contact.email}</span>
                </div>
                <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                  <Globe className="w-4 h-4 text-blue-500 shrink-0" />
                  <a
                    href={`https://${lot.contact.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {lot.contact.website}
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-5 border-t border-gray-100 bg-white flex flex-col gap-2">
          {/* Google Maps directions */}
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${lot.lat},${lot.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-red-500" />
            {t.btnGoogleMaps}
          </a>

          {/* Download Brochure */}
          <button
            onClick={() => {
              alert(
                isRtl
                  ? `جاري تحميل بطاقة البقعة ${lot.number} بصيغة PDF...`
                  : `Téléchargement de la fiche technique du Lot ${lot.number} au format PDF...`
              );
            }}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all duration-150 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t.btnDownloadProfile}
          </button>
        </div>
      </div>
    </>
  );
}
