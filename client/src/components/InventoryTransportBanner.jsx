export default function InventoryTransportBanner() {
  return (
    <section
      aria-label="Inventory dispatch status"
      className="surface-card mb-6 overflow-hidden rounded-xl border border-[#8A692F]/45 bg-[#0A1733] shadow-md"
    >
      <div className="flex flex-col gap-3 px-5 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4A843]">
            LIVE DISPATCH &amp; LOGISTICS
          </p>
          <h2 className="mt-1 text-base font-semibold text-[#FFFFFF] sm:text-lg">
            Your Inventory Is on the Move!
          </h2>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#8A692F]/50 bg-[#101F3D] px-3 py-1 text-xs font-medium text-[#FFC857]">
          <span className="h-2 w-2 rounded-full bg-[#FFC857]" />
          Dispatching Your Orders
        </div>
      </div>

      {/* Cute Animated Transport Roadway & Dock Conveyor */}
      <div className="relative mt-3 h-28 w-full overflow-hidden border-t border-[#8A692F]/25 bg-[#050D24]/80 sm:h-32">
        {/* Compact warehouse conveyor belt on the left (desktop & tablet) */}
        <div
          aria-hidden="true"
          className="absolute bottom-5 left-4 z-10 hidden w-28 sm:block"
        >
          <div className="relative h-6 overflow-hidden">
            <div className="animate-parcel-convey absolute bottom-0 left-0 flex h-5 w-7 items-center justify-center rounded border border-[#8A692F] bg-[#A87920] text-[7px] font-bold text-[#050D24]">
              MB
            </div>
            <div
              className="animate-parcel-convey absolute bottom-0 left-0 flex h-4 w-4 items-center justify-center rounded-full border border-[#FFC857] bg-[#D4A843]"
              style={{ animationDelay: '1.7s' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#050D24]" />
            </div>
          </div>
          <div className="h-2 w-full rounded-full border border-[#8A692F]/50 bg-[#101F3D]" />
          <div className="mt-0.5 flex justify-between px-2">
            <span className="h-2 w-1 rounded-b bg-[#C3CBD9]/50" />
            <span className="h-2 w-1 rounded-b bg-[#C3CBD9]/50" />
          </div>
        </div>

        {/* Road & Dashed Lane Markings */}
        <svg
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-8 w-full"
          preserveAspectRatio="none"
          viewBox="0 0 1000 32"
        >
          <rect x="0" y="0" width="1000" height="32" fill="#0A1733" />
          <line x1="0" y1="1" x2="1000" y2="1" stroke="#8A692F" strokeOpacity="0.45" strokeWidth="1.5" />
          <line
            x1="0"
            y1="16"
            x2="1000"
            y2="16"
            stroke="#D4A843"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            className="animate-road-dash"
          />
        </svg>

        {/* Moving Cute Mini Delivery Truck */}
        <div aria-hidden="true" className="animate-truck-drive absolute bottom-3 left-0 w-full">
          <div className="animate-truck-bounce inline-block">
            <svg viewBox="0 0 185 88" className="h-20 w-40 drop-shadow-md sm:h-24 sm:w-48">
              {/* Soft ground shadow */}
              <ellipse cx="92" cy="81" rx="72" ry="5" fill="#050D24" fillOpacity="0.7" />

              {/* Open Cargo Bed Frame */}
              <rect x="12" y="42" width="104" height="22" rx="4" fill="#101F3D" stroke="#8A692F" strokeWidth="2" />

              {/* Stacked Kraft-Brown Boxes ("Motobond Industries") & Tape Rolls in Cargo */}
              <rect x="18" y="18" width="44" height="26" rx="3" fill="#A87920" stroke="#FFC857" strokeWidth="1.2" />
              <text x="40" y="30" textAnchor="middle" fill="#050D24" fontSize="6.5" fontWeight="700">
                MOTOBOND
              </text>
              <text x="40" y="38" textAnchor="middle" fill="#050D24" fontSize="5" fontWeight="600">
                INDUSTRIES
              </text>

              <rect x="65" y="24" width="32" height="20" rx="3" fill="#8A692F" stroke="#D4A843" strokeWidth="1.2" />
              <text x="81" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="600">
                TAPE
              </text>

              {/* Cute Tape Rolls perched on top */}
              <circle cx="80" cy="16" r="8" fill="#D4A843" stroke="#FFC857" strokeWidth="1.5" />
              <circle cx="80" cy="16" r="3" fill="#050D24" />
              <circle cx="102" cy="34" r="9" fill="#FFC857" stroke="#A87920" strokeWidth="1.5" />
              <circle cx="102" cy="34" r="3.5" fill="#050D24" />

              {/* Cute Rounded Truck Cab */}
              <path
                d="M 116 24 Q 116 18 122 18 L 146 18 Q 156 18 162 30 L 168 42 L 168 64 Q 168 67 164 67 L 116 67 Z"
                fill="#101F3D"
                stroke="#D4A843"
                strokeWidth="2"
              />
              {/* Cab Windshield */}
              <path
                d="M 124 23 L 145 23 Q 151 23 155 32 L 158 38 L 124 38 Z"
                fill="#C3CBD9"
                fillOpacity="0.9"
              />
              {/* Gold Trim Stripe & Headlight */}
              <rect x="118" y="47" width="48" height="4" rx="2" fill="#D4A843" />
              <circle cx="165" cy="56" r="3.5" fill="#FFC857" />

              {/* Rotating Rear Wheel */}
              <g className="animate-wheel-spin">
                <circle cx="44" cy="68" r="11" fill="#050D24" stroke="#C3CBD9" strokeWidth="2.5" />
                <circle cx="44" cy="68" r="4.5" fill="#D4A843" />
                <line x1="44" y1="60" x2="44" y2="76" stroke="#8A692F" strokeWidth="1.5" />
                <line x1="36" y1="68" x2="52" y2="68" stroke="#8A692F" strokeWidth="1.5" />
              </g>

              {/* Rotating Front Wheel */}
              <g className="animate-wheel-spin">
                <circle cx="144" cy="68" r="11" fill="#050D24" stroke="#C3CBD9" strokeWidth="2.5" />
                <circle cx="144" cy="68" r="4.5" fill="#D4A843" />
                <line x1="144" y1="60" x2="144" y2="76" stroke="#8A692F" strokeWidth="1.5" />
                <line x1="136" y1="68" x2="152" y2="68" stroke="#8A692F" strokeWidth="1.5" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}
