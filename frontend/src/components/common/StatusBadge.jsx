import React from 'react';

export default function StatusBadge({ status, daysRemaining, showDays = true, size = 'md' }) {
  const normStatus = (status || '').toLowerCase().trim();

  let config = {
    label: 'No warranty',
    bg: 'bg-[#F4F3EE] text-[#52525B] border-[#E4E2DC]',
    dot: 'bg-[#A1A1AA]',
  };

  if (normStatus === 'active') {
    config = {
      label: 'Active',
      bg: 'bg-[#ECF7EF] text-[#15803D] border-[#15803D]/15',
      dot: 'bg-[#15803D]',
    };
  } else if (normStatus === 'expiring soon') {
    config = {
      label: 'Expiring soon',
      bg: 'bg-[#FEF7E0] text-[#A16207] border-[#A16207]/20',
      dot: 'bg-[#A16207]',
    };
  } else if (normStatus === 'expired') {
    config = {
      label: 'Expired',
      bg: 'bg-[#FDECEC] text-[#B91C1C] border-[#B91C1C]/15',
      dot: 'bg-[#B91C1C]',
    };
  }

  const isSm = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-[6px] border whitespace-nowrap ${config.bg} ${
        isSm ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
      title={
        daysRemaining !== undefined && daysRemaining !== null
          ? `${daysRemaining} days remaining`
          : config.label
      }
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
      <span>{config.label}</span>
      {showDays && daysRemaining !== undefined && daysRemaining !== null && (
        <span className="font-mono text-[11px] opacity-80 tabular-nums">
          {daysRemaining >= 0 ? `${daysRemaining}d left` : `${Math.abs(daysRemaining)}d ago`}
        </span>
      )}
    </span>
  );
}
