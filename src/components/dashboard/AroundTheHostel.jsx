import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, BellRing, Wrench, Sparkles, ArrowRight } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';

export const AroundTheHostel = () => {
  const navigate = useNavigate();
  const { mess, notices, complaints } = useHostel();

  const dinnerItems = mess?.today?.dinner?.items || ['Rajma Masala', 'Jeera Rice', 'Butter Roti', 'Boondi Raita', 'Fresh Salad'];
  const upcomingNotice = notices[0] || { title: 'Hostel inspection this Friday', category: 'General' };
  const openIssuesCount = complaints.filter(c => c.status !== 'Resolved').length;

  return (
    <div className="bg-card dark:bg-darkCard border border-ink-900/[0.06] dark:border-darkBorder rounded-3xl p-6 shadow-subtle space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-sand-200/80 dark:bg-sand-900/40 text-sand-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink-900 dark:text-cream-50 font-heading">
              Around the Hostel
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-400">
              Everyday living, dining & circulars today
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/mess')}
          className="text-xs font-semibold text-sage-700 dark:text-sage-300 hover:text-sage-800 flex items-center gap-1 group"
        >
          <span>Mess Menu</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
        {/* Dining Card */}
        <div
          onClick={() => navigate('/mess')}
          className="p-4 rounded-2xl bg-cream-50/70 dark:bg-darkBg/50 border border-ink-900/[0.04] dark:border-darkBorder hover:bg-cream-100 dark:hover:bg-darkBorder/40 transition-all cursor-pointer space-y-2 hover-lift"
        >
          <div className="flex items-center gap-2 text-sage-700 dark:text-sage-400">
            <UtensilsCrossed className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Dinner Tonight</span>
          </div>
          <p className="text-xs text-ink-800 dark:text-cream-100 font-semibold line-clamp-1">
            {mess?.today?.dinner?.highlight || 'North Indian Feast'}
          </p>
          <p className="text-[11px] text-ink-500 dark:text-ink-400 line-clamp-2 leading-relaxed">
            {dinnerItems.join(' • ')}
          </p>
        </div>

        {/* Notice Card */}
        <div
          onClick={() => navigate('/notices')}
          className="p-4 rounded-2xl bg-cream-50/70 dark:bg-darkBg/50 border border-ink-900/[0.04] dark:border-darkBorder hover:bg-cream-100 dark:hover:bg-darkBorder/40 transition-all cursor-pointer space-y-2 hover-lift"
        >
          <div className="flex items-center gap-2 text-sand-500 dark:text-sand-300">
            <BellRing className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Latest Circular</span>
          </div>
          <p className="text-xs text-ink-800 dark:text-cream-100 font-semibold line-clamp-1">
            {upcomingNotice.title}
          </p>
          <p className="text-[11px] text-ink-500 dark:text-ink-400 line-clamp-2 leading-relaxed">
            {upcomingNotice.description || 'Target: All Residents'}
          </p>
        </div>

        {/* Active Maintenance Status */}
        <div
          onClick={() => navigate('/complaints')}
          className="p-4 rounded-2xl bg-cream-50/70 dark:bg-darkBg/50 border border-ink-900/[0.04] dark:border-darkBorder hover:bg-cream-100 dark:hover:bg-darkBorder/40 transition-all cursor-pointer space-y-2 hover-lift"
        >
          <div className="flex items-center gap-2 text-clay-600 dark:text-clay-400">
            <Wrench className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Maintenance Status</span>
          </div>
          <p className="text-xs text-ink-800 dark:text-cream-100 font-semibold">
            {openIssuesCount} issues being handled
          </p>
          <p className="text-[11px] text-ink-500 dark:text-ink-400">
            Duty electricians & plumbers on campus
          </p>
        </div>
      </div>
    </div>
  );
};
