import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Box,
  Building2,
  ClipboardCheck,
  Clock3,
  FileText,
  Layers,
  Package,
  PackagePlus,
  Receipt,
  Scissors,
  TrendingUp,
  Users,
} from 'lucide-react'

function EmployeeBackdrop() {
  const tasks = [
    { top: '14%', right: '9%', icon: PackagePlus, label: 'Roll Receipt' },
    { top: '42%', left: '7%', icon: Scissors, label: 'Floor Cutting' },
    { top: '68%', right: '12%', icon: ClipboardCheck, label: 'Shift Log' },
    { top: '26%', left: '76%', icon: Clock3, label: 'Live Sync' },
  ]
  return (
    <>
      <div className="absolute inset-x-0 top-[34%] overflow-hidden opacity-20">
        <div className="animate-timeline-glide flex w-40 items-center gap-2 rounded-lg border border-[#8A692F]/45 bg-[#101F3D]/70 px-3 py-1.5 text-[11px] font-medium text-[#FFC857]">
          <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
          <span>Active Shift</span>
        </div>
      </div>
      {tasks.map((t, i) => {
        const Icon = t.icon
        return (
          <div
            key={t.label}
            className="animate-float-drift absolute flex items-center gap-2 rounded-xl border border-[#8A692F]/35 bg-[#101F3D]/55 px-3.5 py-2.5 opacity-30 shadow-md"
            style={{ top: t.top, left: t.left, right: t.right, animationDelay: `${i * 0.9}s` }}
          >
            <Icon className="h-4 w-4 text-[#FFC857]" />
            <span className="text-[11px] font-medium text-[#C3CBD9]">{t.label}</span>
          </div>
        )
      })}
    </>
  )
}

function DashboardBackdrop() {
  return (
    <>
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <line x1="180" y1="160" x2="540" y2="260" stroke="#D4A843" strokeWidth="1.2" className="animate-dash-flow" />
        <line x1="980" y1="200" x2="540" y2="260" stroke="#FFC857" strokeWidth="1.2" className="animate-dash-flow" />
        <line x1="540" y1="260" x2="860" y2="540" stroke="#D4A843" strokeWidth="1.2" className="animate-dash-flow" />
        <circle cx="180" cy="160" r="4" fill="#FFC857" />
        <circle cx="540" cy="260" r="5" fill="#FFC857" />
        <circle cx="980" cy="200" r="4" fill="#D4A843" />
        <circle cx="860" cy="540" r="4" fill="#FFC857" />
      </svg>

      {[
        { top: '12%', right: '8%', title: 'ROLL EFFICIENCY', val: '98.4%' },
        { bottom: '16%', left: '9%', title: 'ACTIVE LINES', val: 'LIVE' },
      ].map((k, i) => (
        <div
          key={k.title}
          className="animate-float-drift absolute w-40 rounded-xl border border-[#8A692F]/40 bg-[#101F3D]/55 p-3 opacity-30 shadow-lg"
          style={{ top: k.top, bottom: k.bottom, left: k.left, right: k.right, animationDelay: `${i * 1.4}s` }}
        >
          <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider text-[#D4A843]">
            <span>{k.title}</span>
            <TrendingUp className="h-3.5 w-3.5 text-[#FFC857]" />
          </div>
          <div className="mt-2 text-lg font-bold text-[#FFFFFF]">{k.val}</div>
        </div>
      ))}
    </>
  )
}

function InventoryBackdrop() {
  const boxes = [
    { top: '8%', left: '6%', size: 'h-12 w-12', delay: '0s', duration: '9s' },
    { top: '20%', right: '8%', size: 'h-16 w-16', delay: '1.2s', duration: '11s' },
    { top: '52%', left: '12%', size: 'h-14 w-14', delay: '2.4s', duration: '10s' },
    { top: '64%', right: '14%', size: 'h-12 w-12', delay: '0.8s', duration: '12s' },
    { top: '38%', left: '78%', size: 'h-10 w-10', delay: '1.8s', duration: '8.5s' },
  ]
  return (
    <>
      <svg className="absolute inset-0 h-full w-full opacity-[0.12]" preserveAspectRatio="none" viewBox="0 0 1200 800">
        <line x1="0" y1="180" x2="1200" y2="180" stroke="#8A692F" strokeWidth="1" strokeDasharray="10 10" />
        <line x1="0" y1="420" x2="1200" y2="420" stroke="#8A692F" strokeWidth="1" strokeDasharray="10 10" />
        <line x1="0" y1="640" x2="1200" y2="640" stroke="#8A692F" strokeWidth="1" strokeDasharray="10 10" />
      </svg>
      {boxes.map((b, i) => (
        <div
          key={i}
          className="animate-float-drift absolute flex items-center justify-center rounded-xl border border-[#8A692F]/30 bg-[#101F3D]/45 p-3 shadow-lg"
          style={{
            top: b.top,
            left: b.left,
            right: b.right,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        >
          {i % 2 === 0 ? (
            <Package className={`${b.size} text-[#D4A843]/35`} strokeWidth={1.4} />
          ) : (
            <Box className={`${b.size} text-[#FFC857]/30`} strokeWidth={1.4} />
          )}
        </div>
      ))}
      <div className="absolute inset-x-0 top-[29%] overflow-hidden opacity-25">
        <div className="animate-timeline-glide flex w-28 items-center gap-2 rounded-lg border border-[#D4A843]/40 bg-[#101F3D]/70 px-3 py-1.5 text-[11px] font-medium text-[#FFC857]">
          <Package className="h-3.5 w-3.5 shrink-0" />
          <span>Rack Transfer</span>
        </div>
      </div>
    </>
  )
}

function ProductsBackdrop() {
  const cards = [
    { top: '10%', right: '7%', delay: '0s', label: 'SKU SPEC' },
    { top: '44%', left: '5%', delay: '1.5s', label: 'WIDTH / MM' },
    { top: '70%', right: '11%', delay: '2.6s', label: 'ROLL CORE' },
  ]
  return (
    <>
      {cards.map((c) => (
        <div
          key={c.label}
          className="animate-float-drift absolute w-40 rounded-xl border border-[#8A692F]/30 bg-[#101F3D]/45 p-3.5 opacity-35 shadow-lg"
          style={{ top: c.top, left: c.left, right: c.right, animationDelay: c.delay }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-widest text-[#D4A843]">
              {c.label}
            </span>
            <Layers className="h-3.5 w-3.5 text-[#FFC857]" />
          </div>
          <div className="mt-2.5 h-1.5 w-3/4 rounded-full bg-[#D4A843]/35" />
          <div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-[#C3CBD9]/25" />
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-block h-5 w-5 rounded-full border-2 border-[#FFC857]/70 bg-[#D4A843]/25" />
            <span className="text-[10px] text-[#C3CBD9]/70">Catalogue Item</span>
          </div>
        </div>
      ))}
      <div className="animate-float-rotate absolute left-[72%] top-[18%] h-28 w-28 rounded-full border border-dashed border-[#D4A843]/25 p-4 opacity-40">
        <div className="h-full w-full rounded-full border border-[#FFC857]/25" />
      </div>
    </>
  )
}

function VendorsBackdrop() {
  const nodes = [
    { top: '14%', left: '12%', label: 'Supplier Hub' },
    { top: '18%', left: '78%', label: 'Logistics' },
    { top: '54%', left: '8%', label: 'Raw Material' },
    { top: '58%', left: '82%', label: 'Distribution' },
    { top: '34%', left: '48%', label: 'Motobond Core' },
  ]
  return (
    <>
      <svg className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <line x1="160" y1="130" x2="580" y2="280" stroke="#D4A843" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="940" y1="160" x2="580" y2="280" stroke="#FFC857" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="110" y1="450" x2="580" y2="280" stroke="#D4A843" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="980" y1="480" x2="580" y2="280" stroke="#FFC857" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="160" y1="130" x2="940" y2="160" stroke="#8A692F" strokeWidth="1" className="animate-dash-flow" />
      </svg>
      {nodes.map((n, i) => (
        <div
          key={n.label}
          className="animate-float-drift absolute flex items-center gap-2 rounded-full border border-[#8A692F]/40 bg-[#101F3D]/60 px-3 py-2 opacity-35"
          style={{ top: n.top, left: n.left, animationDelay: `${i * 0.7}s` }}
        >
          {i % 2 === 0 ? (
            <Building2 className="h-4 w-4 text-[#D4A843]" />
          ) : (
            <Users className="h-4 w-4 text-[#FFC857]" />
          )}
          <span className="text-[11px] font-medium text-[#C3CBD9]">{n.label}</span>
        </div>
      ))}
    </>
  )
}

function PurchasesBackdrop() {
  return (
    <>
      <div className="absolute inset-x-0 top-[22%] h-px bg-gradient-to-r from-transparent via-[#D4A843]/35 to-transparent" />
      <div className="absolute inset-x-0 top-[62%] h-px bg-gradient-to-r from-transparent via-[#FFC857]/30 to-transparent" />

      {[
        { top: '17%', delay: '0s', icon: Receipt, text: 'PO Receipt' },
        { top: '57%', delay: '4.5s', icon: FileText, text: 'Vendor Invoice' },
      ].map((item) => {
        const Icon = item.icon
        return (
          <div key={item.text} className="absolute inset-x-0 overflow-hidden opacity-30" style={{ top: item.top }}>
            <div
              className="animate-timeline-glide flex w-36 items-center gap-2 rounded-xl border border-[#8A692F]/45 bg-[#101F3D]/70 px-3.5 py-2 text-xs font-medium text-[#FFC857]"
              style={{ animationDelay: item.delay }}
            >
              <Icon className="h-4 w-4 shrink-0 text-[#D4A843]" />
              <span>{item.text}</span>
            </div>
          </div>
        )
      })}

      <div className="animate-float-drift absolute right-[7%] top-[34%] w-36 rounded-xl border border-[#8A692F]/35 bg-[#101F3D]/45 p-3 opacity-30">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#D4A843]">
          <Receipt className="h-3.5 w-3.5" />
          <span>LEDGER SYNC</span>
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-1.5 w-full rounded bg-[#D4A843]/30" />
          <div className="h-1.5 w-4/5 rounded bg-[#C3CBD9]/25" />
          <div className="h-1.5 w-2/3 rounded bg-[#FFC857]/30" />
        </div>
      </div>
    </>
  )
}

function AdjustmentsBackdrop() {
  const arrows = [
    { left: '10%', top: '24%', up: true, delay: '0s' },
    { left: '24%', top: '58%', up: false, delay: '0.8s' },
    { left: '78%', top: '22%', up: true, delay: '1.4s' },
    { left: '88%', top: '54%', up: false, delay: '0.4s' },
    { left: '52%', top: '16%', up: true, delay: '1.9s' },
  ]
  return (
    <>
      {arrows.map((a, i) => (
        <div
          key={i}
          className={`${a.up ? 'animate-arrow-up' : 'animate-arrow-down'} absolute flex items-center gap-1.5 rounded-lg border border-[#8A692F]/40 bg-[#101F3D]/55 px-2.5 py-1.5 opacity-30`}
          style={{ left: a.left, top: a.top, animationDelay: a.delay }}
        >
          {a.up ? (
            <ArrowUp className="h-4 w-4 text-[#FFC857]" />
          ) : (
            <ArrowDown className="h-4 w-4 text-[#D4A843]" />
          )}
          <span className="text-[11px] font-semibold text-[#C3CBD9]">
            {a.up ? '+ m' : '- m'}
          </span>
        </div>
      ))}
      <div className="absolute bottom-[10%] left-[8%] flex h-20 items-end gap-2 opacity-25">
        {[0, 0.5, 1.1, 1.6, 0.3].map((delay, idx) => (
          <div
            key={idx}
            className="animate-bar-equalize h-full w-3 rounded-t bg-[#D4A843]"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </div>
    </>
  )
}

function LowStockBackdrop() {
  const beacons = [
    { top: '16%', right: '10%', delay: '0s' },
    { top: '56%', left: '8%', delay: '1.1s' },
    { top: '72%', right: '18%', delay: '1.8s' },
  ]
  return (
    <>
      {beacons.map((b, i) => (
        <div
          key={i}
          className="absolute flex h-16 w-16 items-center justify-center opacity-35"
          style={{ top: b.top, left: b.left, right: b.right }}
        >
          <span
            className="animate-pulse-ring absolute inset-0 rounded-full border border-[#FFC857]"
            style={{ animationDelay: b.delay }}
          />
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4A843]/60 bg-[#101F3D]/80">
            <AlertTriangle className="h-4 w-4 text-[#FFC857]" />
          </span>
        </div>
      ))}
      <div className="absolute right-[8%] top-[40%] w-44 space-y-3 opacity-25">
        {[0, 1.2, 2.4].map((delay, i) => (
          <div key={i} className="h-2 w-full overflow-hidden rounded-full bg-[#101F3D]">
            <div
              className="animate-stock-drain h-full rounded-full bg-[#FFC857]"
              style={{ animationDelay: `${delay}s` }}
            />
          </div>
        ))}
      </div>
    </>
  )
}

function AnalyticsBackdrop() {
  return (
    <>
      <svg className="absolute inset-x-0 bottom-[10%] h-52 w-full opacity-25" viewBox="0 0 1200 260" preserveAspectRatio="none">
        <path
          d="M 40 210 Q 220 150 380 170 T 720 100 T 1140 50"
          fill="none"
          stroke="#D4A843"
          strokeWidth="2"
          className="animate-dash-flow"
        />
        <circle cx="380" cy="170" r="5" fill="#FFC857" />
        <circle cx="720" cy="100" r="5" fill="#FFC857" />
        <circle cx="1140" cy="50" r="5" fill="#FFC857" />
      </svg>

      <div className="absolute bottom-[12%] right-[7%] flex h-28 items-end gap-2.5 opacity-25">
        {[0.1, 0.7, 0.3, 1.2, 0.5, 1.5].map((delay, idx) => (
          <div
            key={idx}
            className="animate-bar-equalize h-full w-3.5 rounded-t bg-gradient-to-t from-[#A87920] to-[#FFC857]"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </div>

      <div className="animate-float-rotate absolute right-[12%] top-[14%] h-24 w-24 opacity-25">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#8A692F" strokeWidth="4" strokeOpacity="0.35" />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#FFC857"
            strokeWidth="4"
            strokeDasharray="175 90"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </>
  )
}

export default function AdminWorkspaceBackdrop({ view, admin = true }) {
  let layer
  if (!admin) layer = <EmployeeBackdrop />
  else if (!view) layer = <DashboardBackdrop />
  else if (view === 'inventory' || view === 'receive-stock') layer = <InventoryBackdrop />
  else if (view === 'products') layer = <ProductsBackdrop />
  else if (view === 'vendors') layer = <VendorsBackdrop />
  else if (view === 'purchases') layer = <PurchasesBackdrop />
  else if (view === 'adjustments' || view === 'tape-cutting') layer = <AdjustmentsBackdrop />
  else if (view === 'low-stock') layer = <LowStockBackdrop />
  else layer = <AnalyticsBackdrop />

  return (
    <div
      aria-hidden="true"
      className="admin-bg-animated pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #8A692F 1px, transparent 1px), linear-gradient(to bottom, #8A692F 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#D4A843]/10 blur-[120px]" />
      <div className="absolute -bottom-24 left-1/4 h-96 w-96 rounded-full bg-[#101F3D]/70 blur-[120px]" />
      {layer}
    </div>
  )
}
