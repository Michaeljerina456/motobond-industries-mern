import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Layers3,
  Menu,
  Scissors,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react'
import { fetchCatalogue, postOperation } from '../api/client.js'
import PublicPageBackdrop from './PublicPageBackdrop.jsx'
import { Dialog, Logo, Pagination, Photo, inputClass } from './ui.jsx'

const Scene3DStage = lazy(() => import('./Scene3DStage.jsx'))

const navigation = [
  ['Home', '/'],
  ['Products', '/products'],
  ['Industries', '/industries'],
  ['Capabilities', '/capabilities'],
  ['About Us', '/about'],
  ['Contact', '/contact'],
]

const localImages = {
  products: '/images/products/adhesive-materials.png',
  foam: '/images/products/foam-tape.jpg',
  masking: '/images/products/masking-protection.jpg',
  industry: '/images/industries/automotive-manufacturing.png',
  cutting: '/images/capabilities/precision-cutting.png',
  warehouse: '/images/about/warehouse-logistics.jpg',
}

const industries = [
  [
    'Automotive manufacturing',
    'High-shear bonding and surface protection materials engineered for OEM production and finishing lines.',
  ],
  [
    'Tier 1 automotive suppliers',
    'Consistent, dimensionally accurate tape materials for sub-assembly and component processing.',
  ],
  [
    'Tier 2 automotive suppliers',
    'Reliable masking, holding, and transfer tapes for component handling and surface preparation.',
  ],
  [
    'Automotive branding',
    'Conformable acrylic foam and double-sided solutions for emblems, trim, and exterior badging.',
  ],
  [
    'Vehicle stickering',
    'Clean-release masking and carrier materials for fleet graphics, decals, and precision detailing.',
  ],
]

const capabilities = [
  [
    'Adhesive material supply',
    'Curated industrial tape portfolios matched to surface energy, temperature range, and shear load.',
  ],
  [
    'Precision tape cutting',
    'Application-specific slitting and custom widths from master rolls to minimize trim waste.',
  ],
  [
    'Material handling',
    'Structured storage, batch labeling, and clean handling protocols across every warehouse rack.',
  ],
  [
    'Roll inventory tracking',
    'Unique roll-level identification from supplier receipt through every metre cut on the floor.',
  ],
  [
    'Stock management',
    'Real-time roll availability, minimum threshold alerts, and complete append-only audit trails.',
  ],
]

const sectionTitles = {
  home: 'Motobond Industries | Precision In Every Bond.',
  products: 'Products | Motobond Industries',
  industries: 'Industries | Motobond Industries',
  capabilities: 'Capabilities | Motobond Industries',
  about: 'About Us | Motobond Industries',
  contact: 'Contact | Motobond Industries',
}

function resolveProductImage(product) {
  if (product?.image && typeof product.image === 'string') return product.image
  if (product?.category === 'Foam tapes') return localImages.foam
  if (product?.category === 'Masking tapes' || product?.category === 'Protection films') {
    return localImages.masking
  }
  return localImages.products
}

function ProductCard({ product, onSelect }) {
  return (
    <article className="surface-card group overflow-hidden rounded-xl border border-[#8A692F]/45 shadow-md transition duration-300 hover:-translate-y-1 hover:border-[#D4A843]">
      <button
        type="button"
        aria-label={`View ${product.name}`}
        onClick={onSelect}
        className="block w-full text-left"
      >
        <Photo
          src={resolveProductImage(product)}
          alt={product.name}
          className="h-56"
          imgClassName="transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D4A843]">
              {product.category}
            </span>
            <span className="rounded border border-[#8A692F]/50 bg-[#050D24] px-2.5 py-0.5 text-xs font-medium text-[#C3CBD9]">
              {product.sku}
            </span>
          </div>
          <h3 className="text-lg font-semibold tracking-tight text-[#FFFFFF]">
            {product.name}
          </h3>
          <p className="mt-2.5 text-sm font-normal text-[#C3CBD9]">
            {product.width} mm × {product.thickness} mm · {product.standardRollLength} m roll
          </p>
          <span className="mt-6 flex min-h-11 items-center justify-between border-t border-[#8A692F]/35 pt-4 text-sm font-semibold text-[#D4A843] transition group-hover:text-[#FFC857]">
            Explore specifications
            <ArrowUpRight
              className="h-5 w-5 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </button>
    </article>
  )
}

function SubpageHero({ eyebrow, title, description, section }) {
  const show3D = section === 'products'
  return (
    <section className="border-b border-[#8A692F]/35 bg-[#0A1733]/75 px-5 py-10 backdrop-blur-[1px] md:px-10 md:py-12 lg:px-12">
      <div
        key={section}
        className={`animate-page-reveal mx-auto max-w-[1440px] ${
          show3D ? 'grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]' : ''
        }`}
      >
        <div>
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A843]">
            <span className="h-px w-8 bg-[#D4A843]" />
            {eyebrow}
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#FFFFFF] sm:text-5xl lg:text-[52px]">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl text-base font-normal leading-7 text-[#C3CBD9] sm:text-lg">
              {description}
            </p>
          )}
        </div>
        {show3D && (
          <div className="min-w-0 rounded-2xl border border-[#8A692F]/40 bg-[#050D24]/60 p-2 shadow-lg">
            <Suspense
              fallback={
                <div className="flex h-[300px] w-full items-center justify-center text-sm text-[#C3CBD9] sm:h-[360px] lg:h-[420px]">
                  Loading 3D Environment…
                </div>
              }
            >
              <Scene3DStage scene="products" />
            </Suspense>
          </div>
        )}
      </div>
    </section>
  )
}

function PageWrap({ children }) {
  return (
    <section className="bg-transparent">
      <div className="mx-auto min-h-[55vh] max-w-[1440px] px-5 py-12 md:px-10 lg:px-12 lg:py-16">
        {children}
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="border-t border-[#8A692F]/35 bg-[#0A1733]/85 px-5 py-14 backdrop-blur-[2px] md:px-10 lg:px-12">
      <div className="mx-auto flex max-w-[1344px] flex-wrap items-center justify-between gap-6">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#D4A843]">
            LET’S BUILD A STRONGER BOND
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] md:text-4xl">
            Your next application. <span className="text-[#D4A843]">Our next conversation.</span>
          </h2>
          <p className="mt-3 text-base font-normal text-[#C3CBD9]">
            Tell us what you need. Start with the right materials.
          </p>
        </div>
        <Link
          to="/contact"
          className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold"
        >
          Discuss your requirements
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

export default function PublicSite({ section = 'home' }) {
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(
    section === 'home' || section === 'products',
  )
  const [loadError, setLoadError] = useState('')
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All categories')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.title = sectionTitles[section] || sectionTitles.home
    setMenu(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [section])

  useEffect(() => {
    if (section !== 'home' && section !== 'products') {
      setLoadingProducts(false)
      return
    }
    let active = true
    setLoadingProducts(true)
    setLoadError('')
    fetchCatalogue()
      .then((res) => {
        if (!active) return
        setProducts(Array.isArray(res.products) ? res.products : [])
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err instanceof Error ? err.message : 'Unable to load product catalogue.')
      })
      .finally(() => {
        if (active) setLoadingProducts(false)
      })
    return () => {
      active = false
    }
  }, [section])

  const filtered = products.filter(
    (p) =>
      `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All categories' || p.category === category),
  )

  const isHome = section === 'home'

  const grid = (items) => (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} onSelect={() => setDetail(p)} />
      ))}
    </div>
  )

  return (
    <div className="section-midnight relative min-h-screen overflow-x-hidden">
      <PublicPageBackdrop section={section} />
      {!isHome && (
        <div className="relative z-10 border-b border-[#8A692F]/35 bg-[#0A1733] px-5 py-2.5 text-center text-xs font-medium tracking-wide text-[#D4A843]">
          PURPOSE-BUILT MATERIALS. EVERYDAY RELIABILITY.
        </div>
      )}

      <header
        className={`top-0 z-30 border-b transition-colors duration-300 ${isHome
          ? scrolled
            ? 'fixed inset-x-0 border-[#8A692F]/35 bg-[#050D24]/95 text-[#FFFFFF] backdrop-blur-md'
            : 'fixed inset-x-0 border-transparent bg-transparent text-[#FFFFFF]'
          : 'sticky border-[#8A692F]/35 bg-[#050D24]/95 text-[#FFFFFF] backdrop-blur-md'
          }`}
      >
        <div className="mx-auto flex min-h-20 max-w-[1440px] items-center justify-between gap-5 px-5 md:px-10 lg:px-12">
          <Logo light />
          <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
            {navigation.map(([n, href]) => {
              const active = href === '/' ? isHome : href === `/${section}`
              return (
                <Link
                  key={href}
                  to={href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center border-b-2 text-sm font-medium transition ${active
                    ? 'border-[#D4A843] text-[#FFC857]'
                    : 'border-transparent text-[#C3CBD9] hover:text-[#FFC857]'
                    }`}
                >
                  {n}
                </Link>
              )
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/employee"
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#C3CBD9] transition hover:text-[#FFC857]"
            >
              Employee Portal
            </Link>
            <Link
              to="/workspace/admin"
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#C3CBD9] transition hover:text-[#FFC857]"
            >
              Admin Portal
            </Link>
            <Link
              to="/contact"
              className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold"
            >
              Get a Quote
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenu(!menu)}
            aria-label={menu ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menu}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#8A692F]/55 text-[#D4A843] xl:hidden"
          >
            {menu ? <X className="h-5 w-5 shrink-0" /> : <Menu className="h-5 w-5 shrink-0" />}
          </button>
        </div>

        {menu && (
          <nav
            aria-label="Mobile navigation"
            className="grid border-t border-[#8A692F]/35 bg-[#0A1733] p-5 text-[#FFFFFF] xl:hidden"
          >
            {[
              ...navigation,
              ['Get a Quote', '/contact'],
              ['Employee Portal', '/employee'],
              ['Admin Portal', '/workspace/admin'],
            ].map(([n, href]) => (
              <Link
                onClick={() => setMenu(false)}
                to={href}
                key={n}
                className="flex min-h-11 items-center text-sm font-medium text-[#C3CBD9] hover:text-[#FFC857]"
              >
                {n}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="relative z-10">
        {isHome ? (
          <>
            {/* HERO SECTION */}
            <section className="section-deep relative isolate overflow-hidden pt-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 top-12 -z-10 h-[480px] w-[480px] rounded-full bg-[#D4A843]/8 blur-[140px]"
              />

              <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 pb-12 pt-2 md:px-10 md:pb-14 md:pt-4 lg:grid-cols-[0.86fr_1.14fr] lg:gap-10 lg:px-12 lg:pb-16 lg:pt-6">
                <div className="animate-rise relative z-10 max-w-[600px]">
                  <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#D4A843]">
                    <span className="h-px w-9 bg-[#D4A843]" />
                    MOTOBOND INDUSTRIES
                  </p>
                  <h1 className="text-[40px] font-bold leading-[1.06] tracking-[-0.03em] text-[#FFFFFF] sm:text-5xl lg:text-[62px]">
                    PRECISION IN <span className="text-[#D4A843]">EVERY BOND.</span>
                  </h1>
                  <p className="mt-6 max-w-[520px] text-base font-normal leading-8 text-[#C3CBD9] sm:text-lg">
                    Engineering high-performance adhesive tape solutions for modern industries.
                    Reliable materials. Precision cutting. Exceptional bonding.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link
                      to="/products"
                      className="btn-primary inline-flex min-h-12 items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold"
                    >
                      Explore Our Products
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/capabilities"
                      className="btn-secondary inline-flex min-h-12 items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold"
                    >
                      Discover Our Capabilities
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#8A692F]/35 pt-6 text-xs font-medium tracking-wide text-[#C3CBD9]">
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FFC857]" />
                      CHAMPAGNE GOLD INDUSTRIAL SERIES
                    </span>
                    <span className="text-[#D4A843]">AUTOMATED DISPENSING &amp; CUTTING</span>
                  </div>
                </div>

                <div className="relative z-0 min-w-0">
                  <div className="overflow-hidden rounded-2xl border border-[#8A692F]/45 bg-[#101F3D] shadow-2xl">
                    <img
                      src="/images/hero/gold-tape-hero.jpg"
                      alt="Motobond Industries metallic champagne-gold industrial adhesive tape rolls"
                      loading="eager"
                      className="aspect-[3/2] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 1 – OUR EXPERTISE */}
            <section className="section-midnight border-t border-[#8A692F]/35">
              <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 lg:px-12 lg:py-20">
                <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                  <div className="max-w-2xl">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A843]">
                      SECTION 01 · OUR EXPERTISE
                    </p>
                    <h2 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] md:text-[40px]">
                      Engineered Adhesive Systems &amp; <span className="text-[#D4A843]">Custom Converting</span>
                    </h2>
                    <p className="mt-4 text-base font-normal leading-7 text-[#C3CBD9]">
                      Purpose-built tape constructions for high-shear assembly, thermal masking,
                      and clean-release protection.
                    </p>
                  </div>
                  <Link
                    to="/products"
                    className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                  >
                    View Full Catalogue
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    [
                      'Industrial Adhesive Tapes',
                      'High-tack acrylic and rubber-based tapes engineered for demanding production lines.',
                      localImages.products,
                    ],
                    [
                      'Automotive Tapes',
                      'Conformable foam and trim-bonding solutions built for OEM and Tier-1 assembly.',
                      localImages.foam,
                    ],
                    [
                      'Double-Sided Tapes',
                      'Precision carrier tapes delivering uniform bond thickness across dissimilar substrates.',
                      localImages.masking,
                    ],
                    [
                      'Custom Tape Converting',
                      'Exact width slitting, roll-length control, and batch-level roll traceability.',
                      localImages.cutting,
                    ],
                  ].map(([title, desc, img]) => (
                    <article
                      key={title}
                      className="surface-card group overflow-hidden rounded-xl border border-[#8A692F]/45 shadow-md transition duration-300 hover:-translate-y-1 hover:border-[#D4A843]"
                    >
                      <Photo
                        src={img}
                        alt={title}
                        className="h-44"
                        imgClassName="transition duration-500 group-hover:scale-105"
                      />
                      <div className="p-6">
                        <span className="inline-block rounded border border-[#8A692F]/50 bg-[#0A1733] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#D4A843]">
                          Motobond Core
                        </span>
                        <h3 className="mt-4 text-lg font-semibold text-[#FFFFFF]">
                          {title}
                        </h3>
                        <p className="mt-2.5 text-sm font-normal leading-6 text-[#C3CBD9]">{desc}</p>
                      </div>
                    </article>
                  ))}
                </div>

                {!loadingProducts && !loadError && products.length > 0 && (
                  <div className="mt-12 border-t border-[#8A692F]/35 pt-10">
                    <div className="mb-6 flex items-center justify-between">
                      <h3 className="text-xl font-semibold text-[#FFFFFF]">
                        Featured Catalogue <span className="text-[#D4A843]">Specifications</span>
                      </h3>
                      <span className="rounded border border-[#8A692F]/45 bg-[#101F3D] px-3 py-1 text-xs font-medium text-[#D4A843]">
                        Live from MongoDB
                      </span>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {products.slice(0, 3).map((p) => (
                        <article
                          key={p.id}
                          className="surface-card group overflow-hidden rounded-xl border border-[#8A692F]/45 shadow-md transition hover:border-[#D4A843]"
                        >
                          <button
                            type="button"
                            onClick={() => setDetail(p)}
                            className="block w-full text-left"
                          >
                            <Photo
                              src={resolveProductImage(p)}
                              alt={p.name}
                              className="h-48"
                              imgClassName="transition duration-500 group-hover:scale-105"
                            />
                            <div className="p-5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#D4A843]">
                                  {p.category}
                                </span>
                                <span className="rounded border border-[#8A692F]/50 bg-[#050D24] px-2 py-0.5 text-xs font-medium text-[#C3CBD9]">
                                  {p.sku}
                                </span>
                              </div>
                              <h4 className="mt-2.5 text-lg font-medium text-[#FFFFFF]">
                                {p.name}
                              </h4>
                              <p className="mt-2 text-sm font-normal text-[#C3CBD9]">
                                {p.width} mm × {p.thickness} mm · {p.standardRollLength} m roll
                              </p>
                            </div>
                          </button>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* SECTION 2 – INDUSTRIES WE SERVE */}
            <section className="section-deep border-t border-[#8A692F]/35">
              <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 lg:px-12 lg:py-20">
                <div className="mb-12 max-w-2xl">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A843]">
                    SECTION 02 · INDUSTRIES WE SERVE
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] md:text-[40px]">
                    Built for <span className="text-[#D4A843]">Demanding Industrial</span> Environments
                  </h2>
                  <p className="mt-4 text-base font-normal leading-7 text-[#C3CBD9]">
                    Consistent adhesive performance across high-volume assembly, electrical
                    insulation, packaging, and architectural bonding.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    [
                      'Automotive',
                      'Exterior trim, emblems, NVH foam, and OEM paint-line masking.',
                      localImages.industry,
                    ],
                    [
                      'Electrical',
                      'Dielectric insulation, coil wrapping, and thermal-resistant carrier films.',
                      localImages.products,
                    ],
                    [
                      'Manufacturing',
                      'Precision slitting and surface protection for automated production lines.',
                      localImages.cutting,
                    ],
                    [
                      'Packaging',
                      'High-tack carton sealing, strapping, and tamper-evident transit tapes.',
                      localImages.warehouse,
                    ],
                    [
                      'Construction',
                      'Weather-sealed glazing, vapor barrier, and structural facade bonding.',
                      localImages.foam,
                    ],
                  ].map(([name, desc, img], idx) => (
                    <Link
                      key={name}
                      to="/industries"
                      className="surface-card group flex flex-col overflow-hidden rounded-xl border border-[#8A692F]/45 shadow-md transition duration-300 hover:-translate-y-1 hover:border-[#D4A843]"
                    >
                      <Photo
                        src={img}
                        alt={name}
                        className="h-40"
                        imgClassName="transition duration-500 group-hover:scale-105"
                      />
                      <div className="flex flex-1 flex-col p-5">
                        <span className="text-xs font-semibold text-[#D4A843]">0{idx + 1}</span>
                        <h3 className="mt-2 text-lg font-semibold text-[#FFFFFF]">
                          {name}
                        </h3>
                        <p className="mt-2 flex-1 text-sm font-normal leading-6 text-[#C3CBD9]">{desc}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 3 – PRECISION MANUFACTURING */}
            <section className="section-midnight border-t border-[#8A692F]/35">
              <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-12 lg:py-20">
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A843]">
                    SECTION 03 · PRECISION MANUFACTURING
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] md:text-[40px]">
                    Controlled From Master Roll <span className="text-[#D4A843]">to Final Cut</span>
                  </h2>
                  <p className="mt-4 text-base font-normal leading-7 text-[#C3CBD9]">
                    Every roll is received, slit, inspected, and tracked by individual Roll ID so
                    production teams always know exact remaining metres.
                  </p>

                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {[
                      [
                        Scissors,
                        'Tape Cutting',
                        'Accurate metre-level cuts with real-time remaining length verification.',
                      ],
                      [
                        Layers3,
                        'Converting',
                        'Custom width slitting and multi-layer lamination for industrial specs.',
                      ],
                      [
                        Truck,
                        'Material Handling',
                        'Structured rack storage and batch identification across every roll.',
                      ],
                      [
                        ShieldCheck,
                        'Quality Inspection',
                        'Immutable transaction history and strict tolerance verification.',
                      ],
                    ].map(([Icon, title, desc]) => {
                      const IconComp = Icon
                      return (
                        <div
                          key={title}
                          className="surface-card rounded-xl border border-[#8A692F]/45 p-5 shadow-sm transition hover:border-[#D4A843]"
                        >
                          <IconComp className="h-5 w-5 text-[#D4A843]" aria-hidden="true" />
                          <h3 className="mt-4 text-base font-semibold text-[#FFFFFF]">
                            {title}
                          </h3>
                          <p className="mt-2 text-xs font-normal leading-6 text-[#C3CBD9]">{desc}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="grid gap-5">
                  <Photo
                    src={localImages.cutting}
                    alt="Precision tape slitting and converting equipment"
                    className="h-72 rounded-2xl border border-[#8A692F]/45"
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Photo
                      src={localImages.warehouse}
                      alt="Motobond organized industrial tape warehouse"
                      className="h-48 rounded-2xl border border-[#8A692F]/45"
                    />
                    <div className="surface-card flex flex-col justify-between rounded-2xl border border-[#8A692F]/55 p-6 shadow-md">
                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A843]">
                        ROLL TRACEABILITY
                      </span>
                      <div>
                        <p className="text-3xl font-bold text-[#FFC857]">100%</p>
                        <p className="mt-2 text-xs font-normal leading-5 text-[#C3CBD9]">
                          Individual Roll ID tracking from supplier receipt to shop-floor cut.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 4 – WHY MOTOBOND */}
            <section className="section-deep border-t border-[#8A692F]/35">
              <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 lg:px-12 lg:py-20">
                <div className="mb-12 max-w-2xl">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A843]">
                    SECTION 04 · WHY MOTOBOND
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] md:text-[40px]">
                    Industrial Reliability <span className="text-[#D4A843]">Without Compromise</span>
                  </h2>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    [
                      'Precision Cutting',
                      'Exact widths and lengths tailored to reduce material waste on the line.',
                    ],
                    [
                      'Quality Materials',
                      'Consistent tack, shear strength, and temperature stability across batches.',
                    ],
                    [
                      'Reliable Performance',
                      'Tested inventory workflows that keep minimum stock thresholds protected.',
                    ],
                    [
                      'Custom Solutions',
                      'Application-matched adhesive specifications for specialized substrates.',
                    ],
                  ].map(([title, desc], i) => (
                    <div
                      key={title}
                      className="surface-card rounded-xl border border-[#8A692F]/45 p-6 shadow-md transition hover:border-[#D4A843]"
                    >
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-[#050D24]"
                        style={{ background: 'linear-gradient(135deg, #FFC857, #D4A843, #A87920)' }}
                      >
                        0{i + 1}
                      </span>
                      <h3 className="mt-5 text-lg font-semibold text-[#FFFFFF]">
                        {title}
                      </h3>
                      <p className="mt-2.5 text-sm font-normal leading-6 text-[#C3CBD9]">{desc}</p>
                      <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#D4A843]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" /> Verified workflow
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 5 – CONTACT CTA */}
            <section className="section-midnight border-t border-[#8A692F]/35">
              <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-8 px-5 py-16 md:px-10 lg:px-12 lg:py-20">
                <div className="max-w-2xl">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#D4A843]">
                    SECTION 05 · START A CONVERSATION
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] sm:text-4xl lg:text-5xl">
                    LET&apos;S BUILD A <span className="text-[#D4A843]">STRONGER BOND.</span>
                  </h2>
                  <p className="mt-4 text-base font-normal leading-7 text-[#C3CBD9]">
                    Speak with our engineering and supply team for custom tape converting, samples,
                    or bulk roll requirements.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <Link
                    to="/contact"
                    className="btn-primary inline-flex min-h-12 items-center gap-2.5 rounded-lg px-7 py-3 text-sm font-semibold"
                  >
                    Contact Our Team
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/employee"
                    className="btn-secondary inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
                  >
                    Employee Portal
                  </Link>
                </div>
              </div>
            </section>
          </>
        ) : section === 'products' ? (
          <>
            <SubpageHero
              section="products"
              eyebrow="THE MATERIALS COLLECTION"
              title="Made for your next application."
              description="Discover adhesive materials for bonding, masking, protection and finishing. Sample specifications are illustrative; confirm suitability before ordering."
            />
            <PageWrap>
              <div className="mb-8 flex flex-wrap gap-3">
                <input
                  aria-label="Search product name or SKU"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  className={`${inputClass} sm:flex-1`}
                  placeholder="Search product name or SKU..."
                />
                <select
                  aria-label="Product category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value)
                    setPage(1)
                  }}
                  className={`${inputClass} sm:w-60`}
                >
                  {['All categories', ...Array.from(new Set(products.map((p) => p.category)))].map(
                    (c) => (
                      <option key={c} className="bg-[#0A1733] text-[#FFFFFF]">
                        {c}
                      </option>
                    ),
                  )}
                </select>
              </div>
              {loadingProducts ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div
                      key={n}
                      className="h-96 animate-pulse rounded-xl border border-[#8A692F]/35 bg-[#101F3D]"
                    />
                  ))}
                </div>
              ) : loadError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-[#8A692F] bg-[#101F3D] p-6 text-sm font-normal text-[#FFC857]"
                >
                  {loadError}
                </p>
              ) : filtered.length ? (
                grid(filtered.slice((page - 1) * 9, page * 9))
              ) : (
                <p className="surface-card rounded-xl border border-[#8A692F]/45 p-10 text-sm text-[#C3CBD9]">
                  No products found. Try another search or category.
                </p>
              )}
              <Pagination
                total={filtered.length}
                size={9}
                page={page}
                onChange={setPage}
              />
            </PageWrap>
            <CTA />
          </>
        ) : section === 'contact' ? (
          <>
            <SubpageHero
              section="contact"
              eyebrow="LET’S FIND THE RIGHT SOLUTION"
              title="A good bond starts with a conversation."
              description="Tell us about your application, material requirements or stock needs. Our enquiry form stores your request securely."
            />
            <PageWrap>
              <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
                <form
                  className="surface-card grid gap-5 rounded-2xl border border-[#8A692F]/45 p-6 shadow-md sm:grid-cols-2 sm:p-8"
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const form = e.currentTarget
                    setSending(true)
                    setMessage('')
                    const body = Object.fromEntries(new FormData(form))
                    try {
                      const data = await postOperation('enquiries', body)
                      setError(false)
                      setMessage(data.message)
                      form.reset()
                    } catch (err) {
                      setError(true)
                      setMessage(
                        err instanceof Error ? err.message : 'Submission failed. Please retry.',
                      )
                    } finally {
                      setSending(false)
                    }
                  }}
                >
                  {['Name', 'Email', 'Phone', 'Company', 'Subject'].map((n) => (
                    <label
                      key={n}
                      className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[#C3CBD9]"
                    >
                      {n}
                      <input
                        className={inputClass}
                        name={n.toLowerCase()}
                        required={n !== 'Phone'}
                        maxLength={n === 'Phone' ? 40 : n === 'Subject' ? 200 : 160}
                        type={n === 'Email' ? 'email' : n === 'Phone' ? 'tel' : 'text'}
                      />
                    </label>
                  ))}
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    name="website"
                    aria-label="Leave empty"
                    className="hidden"
                  />
                  <div className="sm:col-span-2">
                    <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[#C3CBD9]">
                      Message
                      <textarea
                        name="message"
                        required
                        maxLength={5000}
                        rows={5}
                        className={inputClass}
                      />
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sending ? 'Sending enquiry…' : 'Submit enquiry'}
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                    {message && (
                      <p
                        role={error ? 'alert' : 'status'}
                        className={`mt-4 rounded-lg border p-4 text-sm font-semibold ${error
                          ? 'border-[#8A692F] bg-[#050D24] text-[#FFC857]'
                          : 'border-[#8A692F] bg-[#0A1733] text-[#D4A843]'
                          }`}
                      >
                        {message}
                      </p>
                    )}
                  </div>
                </form>

                <aside className="surface-card h-fit rounded-2xl border border-[#8A692F]/45 p-7 shadow-md">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#D4A843]">
                    CONTACT MOTOBOND
                  </p>
                  <h2 className="mt-5 text-2xl font-semibold text-[#FFFFFF]">
                    Let’s talk <span className="text-[#D4A843]">materials.</span>
                  </h2>
                  {['Business email', 'Telephone', 'Office address'].map((n) => (
                    <div key={n} className="mt-7 border-t border-[#8A692F]/35 pt-5">
                      <h3 className="text-sm font-semibold text-[#D4A843]">{n}</h3>
                      <p className="mt-2 text-sm font-normal leading-6 text-[#C3CBD9]">
                        To be provided by Motobond Industries.
                      </p>
                    </div>
                  ))}
                  <p className="mt-6 border-t border-[#8A692F]/35 pt-5 text-xs font-normal leading-6 text-[#C3CBD9]">
                    Enquiries are saved privately to MongoDB. Automated email notifications are not
                    currently configured.
                  </p>
                </aside>
              </div>
            </PageWrap>
          </>
        ) : (
          <>
            <SubpageHero
              section={section}
              eyebrow={section === 'about' ? 'MEET MOTOBOND INDUSTRIES' : section.toUpperCase()}
              title={
                section === 'industries'
                  ? 'Engineered around your world.'
                  : section === 'capabilities'
                    ? 'Precision, from supply to application.'
                    : 'The details matter. So does your material partner.'
              }
              description={
                section === 'about'
                  ? 'Motobond Industries focuses on dependable adhesive tape solutions for automotive branding, stickering and industrial applications. Materials, processing and stock visibility — working together.'
                  : 'Thoughtful material selection, careful processing and clear stock visibility for demanding automotive and industrial applications.'
              }
            />
            <PageWrap>
              <Photo
                src={
                  section === 'industries'
                    ? localImages.industry
                    : section === 'capabilities'
                      ? localImages.cutting
                      : localImages.warehouse
                }
                alt={
                  section === 'industries'
                    ? 'Automotive manufacturing facility'
                    : section === 'capabilities'
                      ? 'Adhesive tape precision cutting equipment'
                      : 'Motobond adhesive tape warehouse and organized racking'
                }
                loading="eager"
                className="mb-12 h-64 rounded-2xl border border-[#8A692F]/45 md:h-[420px]"
              />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(section === 'industries'
                  ? industries
                  : section === 'capabilities'
                    ? capabilities
                    : [
                      [
                        'Application-first thinking',
                        'The right material begins with understanding the surface, environment and end use.',
                      ],
                      [
                        'A practical materials partner',
                        'Adhesive tape supply and precision processing built around your application requirements.',
                      ],
                      [
                        'Visibility at every stage',
                        'Individual roll tracking supports a clear picture of available materials and consumption.',
                      ],
                    ]
                ).map(([h, d], i) => (
                  <article
                    key={h}
                    className="surface-card group rounded-xl border border-[#8A692F]/45 p-7 shadow-md transition duration-200 hover:-translate-y-0.5 hover:border-[#D4A843]"
                  >
                    <span className="text-xs font-semibold tracking-widest text-[#D4A843]">
                      0{i + 1} / MOTOBOND
                    </span>
                    <h2 className="mb-4 mt-7 text-xl font-semibold text-[#FFFFFF]">
                      {h}
                    </h2>
                    <p className="text-sm font-normal leading-7 text-[#C3CBD9]">{d}</p>
                    <Link
                      to="/contact"
                      className="mt-6 flex min-h-11 items-center gap-2 text-sm font-semibold text-[#D4A843] transition hover:text-[#FFC857]"
                    >
                      Discuss requirements
                      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
              {section === 'about' && (
                <p className="surface-card mt-8 rounded-xl border border-[#8A692F]/45 p-6 text-sm font-normal leading-7 text-[#C3CBD9]">
                  We do not publish unverified company history, certifications, client relationships
                  or performance claims. Contact information and final product specifications are
                  awaiting company confirmation.
                </p>
              )}
            </PageWrap>
            <CTA />
          </>
        )}
      </main>

      <footer className="section-midnight relative z-10 border-t border-[#8A692F]/35 px-5 pb-7 pt-14 md:px-10 lg:px-12">
        <div className="mx-auto grid max-w-[1344px] gap-10 pb-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm text-sm font-normal leading-7 text-[#C3CBD9]">
              Precision materials.
              <br />
              Dependable solutions.
              <br />A stronger bond for what comes next.
            </p>
          </div>
          {[
            ['Explore', ...navigation.slice(1, 4)],
            ['Company', ...navigation.slice(4)],
            ['Workspaces', ['Employee Portal', '/employee'], ['Admin Portal', '/workspace/admin']],
          ].map(([heading, ...items]) => (
            <div key={heading}>
              <h3 className="mb-4 text-sm font-semibold text-[#D4A843]">{heading}</h3>
              {items.map(([name, href]) => (
                <Link
                  to={href}
                  key={href}
                  className="flex min-h-11 items-center text-sm font-medium text-[#C3CBD9] transition hover:text-[#FFC857]"
                >
                  {name}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="mx-auto flex max-w-[1344px] flex-wrap justify-between gap-3 border-t border-[#8A692F]/35 pt-6 text-xs font-normal text-[#C3CBD9]">
          <p>© {new Date().getFullYear()} Motobond Industries</p>
          <p>Illustrative catalogue · Open demo workspaces · Standalone MERN Platform</p>
        </div>
      </footer>

      {detail && (
        <Dialog title={detail.name} close={() => setDetail(null)}>
          <Photo
            src={resolveProductImage(detail)}
            alt={detail.name}
            className="mb-6 h-60 rounded-xl border border-[#8A692F]/45"
          />
          <dl className="grid grid-cols-2 gap-5">
            {Object.entries({
              SKU: detail.sku,
              Category: detail.category,
              Width: `${detail.width} mm`,
              Thickness: `${detail.thickness} mm`,
              Brand: detail.brand,
              'Standard roll': `${detail.standardRollLength} metres`,
            }).map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-medium text-[#D4A843]">{label}</dt>
                <dd className="mt-1 text-sm font-semibold text-[#FFFFFF]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="my-6 text-sm font-normal leading-6 text-[#C3CBD9]">
            Illustrative specification. Please confirm material suitability and availability before
            ordering.
          </p>
          <Link
            to="/contact"
            className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            Enquire about this product
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </Dialog>
      )}
    </div>
  )
}
