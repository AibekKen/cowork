import Image from 'next/image';
import { MapPin, Wifi, Clock, ArrowRight } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Coworking, LocalizedString } from '@/types/coworking';
import WhatsAppButton from './WhatsAppButton';
import CallButton from './CallButton';

interface CoworkingCardProps {
  coworking: Coworking & { distance?: number };
}

export default function CoworkingCard({ coworking }: CoworkingCardProps) {
  const t = useTranslations('Card');
  const locale = useLocale() as 'ru' | 'kk' | 'en';
  
  const getLocalized = (str: LocalizedString) => str[locale] || str.ru;
  
  const has247 = coworking.amenities.some(a => getLocalized(a).includes("24/7"));
  const hasWifi = coworking.amenities.some(a => getLocalized(a).includes("Wi-Fi"));

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col h-full">
      <Link href={`/coworkings/${coworking.slug}`} className="block relative aspect-[4/3] overflow-hidden m-2.5 rounded-xl">
        <Image
          src={coworking.photos[0]}
          alt={coworking.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {/* <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-gray-900 shadow-sm flex items-center gap-1">
          ★ {coworking.rating}
        </div> */}
      </Link>
      
      <div className="px-5 pb-5 pt-2 flex flex-col flex-grow">
        <div className="flex items-start justify-between mb-2 gap-2">
          <Link href={`/coworkings/${coworking.slug}`}>
            <h3 className="font-bold text-xl text-gray-900 hover:text-emerald-500 transition-colors line-clamp-1">
              {coworking.name}
            </h3>
          </Link>
        </div>
        
        <div className="flex items-start justify-between mb-4 gap-2">
          <div className="flex flex-col gap-0.5 overflow-hidden">
            <p className="text-gray-600 text-sm flex items-center gap-1.5 line-clamp-1">
              <MapPin size={14} className="text-gray-400 shrink-0" />
              {getLocalized(coworking.district)}
              {coworking.distance !== undefined && (
                <span className="text-emerald-600 font-medium ml-1">
                  • {coworking.distance < 1 ? `${Math.round(coworking.distance * 1000)} м` : `${coworking.distance.toFixed(1)} км`}
                </span>
              )}
            </p>
            <p className="text-gray-400 text-xs pl-5 line-clamp-1">
              {getLocalized(coworking.address)}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
            <a 
              href={`https://2gis.kz/almaty/search/${encodeURIComponent(getLocalized(coworking.address))}`}
              target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-bold !text-white bg-[#a3c33b] px-1.5 py-0.5 rounded shadow-sm hover:bg-[#8da731] transition-colors"
              title="Маршрут в 2GIS"
            >
              2GIS
            </a>
            <a 
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(getLocalized(coworking.address) + ', Алматы')}`}
              target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-bold !text-white bg-blue-500 px-1.5 py-0.5 rounded shadow-sm hover:bg-blue-600 transition-colors"
              title="Маршрут в Google Maps"
            >
              Google
            </a>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {has247 && (
            <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md font-medium">
              <Clock size={12} /> 24/7
            </span>
          )}
          {hasWifi && (
            <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 text-xs px-2.5 py-1 rounded-md font-medium">
              <Wifi size={12} /> Wi-Fi
            </span>
          )}
          <span className="inline-flex items-center bg-gray-50 text-gray-600 text-xs px-2.5 py-1 rounded-md font-medium border border-gray-100">
            {coworking.amenities.length > 2 
              ? t('amenities_more', { count: coworking.amenities.length - 2 }) 
              : getLocalized(coworking.amenities[0])}
          </span>
        </div>
        
        <div className="mt-auto pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex flex-col">
              <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{t('day_from')}</span>
              {coworking.isFree ? (
                <span className="text-xl font-extrabold text-emerald-600">{t('free')}</span>
              ) : Number(coworking.priceFrom) > 0 ? (
                <span className="text-xl font-extrabold text-gray-900">{Number(coworking.priceFrom).toLocaleString('ru-RU')} <span className="text-sm font-medium text-gray-500">{t('currency')}</span></span>
              ) : (
                <span className="text-lg font-bold text-gray-900">{t('on_request')}</span>
              )}
            </div>
            
            {!coworking.isFree && (
            <div className="flex flex-col items-end">
              <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{t('meeting_from')}</span>
              {Number(coworking.priceMeetingRoom) > 0 ? (
                <span className="text-xl font-extrabold text-gray-900">{Number(coworking.priceMeetingRoom).toLocaleString('ru-RU')} <span className="text-sm font-medium text-gray-500">{t('currency_hour')}</span></span>
              ) : (
                <span className="text-lg font-bold text-gray-900">{t('on_request')}</span>
              )}
            </div>
            )}
          </div>
          
          <div className="flex gap-2">
            <Link 
              href={`/coworkings/${coworking.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1 bg-gray-100 hover:bg-gray-200 !text-gray-900 font-bold rounded-xl px-4 py-2.5 transition-colors text-sm"
            >
              {t('details')}
            </Link>
            {coworking.whatsappNumber ? (
              <WhatsAppButton 
                number={coworking.whatsappNumber} 
                message={t('wa_message', { name: coworking.name })}
                className="!px-3 flex-[0.3]"
                title={t('whatsapp')}
                coworkingName={coworking.name}
              />
            ) : coworking.phone ? (
              <CallButton phone={coworking.phone} coworkingName={coworking.name} title={t('call')} className="!px-3 flex-[0.3]" />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
