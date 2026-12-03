import {
  Cog,
  Disc,
  Factory,
  Globe,
  Layers3,
  Mail,
  MessageSquare,
  Phone,
  Scissors,
  ShieldCheck,
} from 'lucide-react'

function ProductsBackdrop() {
  const rolls = [
    { top: '12%', right: '7%', size: 'h-24 w-24', delay: '0s', label: '3M-SERIES' },
    { top: '46%', left: '5%', size: 'h-20 w-20', delay: '1.4s', label: 'FOAM CORE' },
    { top: '72%', right: '12%', size: 'h-16 w-16', delay: '2.2s', label: 'MASKING' },
  ]
  return (
    <>
      {rolls.map((r) => (
        <div
          key={r.label}
          className="animate-float-drift absolute flex flex-col items-center gap-2 rounded-2xl border border-[#8A692F]/35 bg-[#101F3D]/45 p-4 opacity-35 shadow-lg"
          style={{ top: r.top, left: r.left, right: r.right, animationDelay: r.delay }}
        >
          <div className="animate-spin-3d flex items-center justify-center">
            <svg viewBox="0 0 80 80" className={r.size}>
              <circle cx="40" cy="40" r="34" fill="#D4A843" fillOpacity="0.28" stroke="#FFC857" strokeWidth="2.5" />
              <circle cx="40" cy="40" r="22" fill="none" stroke="#8A692F" strokeWidth="1.5" strokeDasharray="5 4" />
              <circle cx="40" cy="40" r="12" fill="#050D24" stroke="#C3CBD9" strokeWidth="2" />
            </svg>
          </div>
          <span className="text-[10px] font-semibold tracking-widest text-[#FFC857]">{r.label}</span>
        </div>
      ))}
      <div className="animate-float-drift absolute left-[76%] top-[28%] flex items-center gap-2 rounded-xl border border-[#8A692F]/30 bg-[#101F3D]/40 px-3.5 py-2 opacity-25">
        <Layers3 className="h-4 w-4 text-[#D4A843]" />
        <span className="text-[11px] font-medium text-[#C3CBD9]">Precision Coated</span>
      </div>
    </>
  )
}

function IndustriesBackdrop() {
  return (
    <>
      <div className="absolute inset-x-0 top-[26%] overflow-hidden opacity-20">
        <div className="animate-conveyor flex w-[150%] items-center gap-16 border-y border-[#8A692F]/50 py-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="flex items-center gap-2 rounded border border-[#D4A843]/40 bg-[#101F3D] px-3 py-1 text-[10px] font-semibold text-[#FFC857]">
              <Factory className="h-3.5 w-3.5" />
              <span>LINE 0{n}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="animate-float-rotate absolute right-[7%] top-[14%] opacity-25">
        <Cog className="h-28 w-28 text-[#D4A843]" strokeWidth={1.2} />
      </div>
      <div
        className="animate-float-rotate absolute bottom-[14%] left-[6%] opacity-20"
        style={{ animationDirection: 'reverse' }}
      >
        <Cog className="h-24 w-24 text-[#C3CBD9]" strokeWidth={1.2} />
      </div>
      <div className="animate-float-rotate absolute bottom-[22%] right-[16%] opacity-20">
        <Cog className="h-16 w-16 text-[#FFC857]" strokeWidth={1.4} />
      </div>
    </>
  )
}

function CapabilitiesBackdrop() {
  return (
    <>
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 1200 800" preserveAspectRatio="none">
        {[220, 290, 360, 430].map((y, idx) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="1200"
            y2={y}
            stroke={idx % 2 === 0 ? '#FFC857' : '#D4A843'}
            strokeWidth="2"
            className="animate-dash-flow"
          />
        ))}
      </svg>

      <div className="animate-float-rotate absolute left-[10%] top-[20%] opacity-30">
        <Disc className="h-20 w-20 text-[#C3CBD9]" strokeWidth={1.3} />
      </div>
      <div className="animate-float-rotate absolute right-[10%] top-[24%] opacity-30" style={{ animationDirection: 'reverse' }}>
        <Disc className="h-24 w-24 text-[#FFC857]" strokeWidth={1.2} />
      </div>
      <div className="animate-float-drift absolute bottom-[18%] left-[14%] flex items-center gap-2 rounded-xl border border-[#8A692F]/40 bg-[#101F3D]/55 px-4 py-2 opacity-30">
        <Scissors className="h-4 w-4 text-[#FFC857]" />
        <span className="text-[11px] font-semibold text-[#C3CBD9]">PRECISION SLITTING</span>
      </div>
    </>
  )
}

function AboutBackdrop() {
  return (
    <>
      <div className="animate-float-rotate absolute right-[9%] top-[16%] h-40 w-40 rounded-full border border-dashed border-[#D4A843]/30 p-5 opacity-30">
        <div className="h-full w-full rounded-full border border-[#C3CBD9]/25" />
      </div>
      <div className="animate-float-drift absolute bottom-[18%] left-[7%] flex items-center gap-3 rounded-2xl border border-[#8A692F]/35 bg-[#101F3D]/50 px-4 py-3 opacity-30">
        <Factory className="h-7 w-7 text-[#D4A843]" strokeWidth={1.4} />
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#FFC857]">MOTOBOND PLANT</div>
          <div className="text-[10px] text-[#C3CBD9]">ISO-GRADE WORKFLOW</div>
        </div>
      </div>
      <div className="animate-float-drift absolute right-[14%] bottom-[22%] flex items-center gap-2 rounded-xl border border-[#8A692F]/30 bg-[#101F3D]/45 px-3.5 py-2 opacity-25" style={{ animationDelay: '1.5s' }}>
        <ShieldCheck className="h-4 w-4 text-[#D4A843]" />
        <span className="text-[11px] font-medium text-[#C3CBD9]">Quality Verified</span>
      </div>
    </>
  )
}

function ContactBackdrop() {
  const nodes = [
    { top: '16%', left: '8%', icon: Mail, label: 'Enquiries' },
    { top: '20%', right: '9%', icon: Phone, label: 'Direct Line' },
    { top: '62%', left: '10%', icon: MessageSquare, label: 'Support' },
    { top: '66%', right: '11%', icon: Globe, label: 'Supply Network' },
  ]
  return (
    <>
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <line x1="140" y1="150" x2="600" y2="380" stroke="#D4A843" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="1040" y1="180" x2="600" y2="380" stroke="#FFC857" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="160" y1="520" x2="600" y2="380" stroke="#D4A843" strokeWidth="1.5" className="animate-dash-flow" />
        <line x1="1020" y1="540" x2="600" y2="380" stroke="#FFC857" strokeWidth="1.5" className="animate-dash-flow" />
      </svg>
      {nodes.map((n, i) => {
        const Icon = n.icon
        return (
          <div
            key={n.label}
            className="animate-float-drift absolute flex items-center gap-2 rounded-full border border-[#8A692F]/45 bg-[#101F3D]/60 px-3.5 py-2 opacity-35"
            style={{ top: n.top, left: n.left, right: n.right, animationDelay: `${i * 0.8}s` }}
          >
            <Icon className="h-4 w-4 text-[#FFC857]" />
            <span className="text-[11px] font-medium text-[#C3CBD9]">{n.label}</span>
          </div>
        )
      })}
    </>
  )
}

export default function PublicPageBackdrop({ section }) {
  if (section === 'home') return null

  let layer
  if (section === 'products') layer = <ProductsBackdrop />
  else if (section === 'industries') layer = <IndustriesBackdrop />
  else if (section === 'capabilities') layer = <CapabilitiesBackdrop />
  else if (section === 'about') layer = <AboutBackdrop />
  else if (section === 'contact') layer = <ContactBackdrop />
  else return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #8A692F 1px, transparent 1px), linear-gradient(to bottom, #8A692F 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      {layer}
    </div>
  )
}
