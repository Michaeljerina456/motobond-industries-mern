import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Box,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  Clock3,
  LayoutDashboard,
  Layers,
  Menu,
  PackagePlus,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  Settings2,
  Truck,
  Users,
  X,
} from 'lucide-react'
import {
  Bar as RechartsBar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line as RechartsLine,
  LineChart,
  Pie as RechartsPie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchInventory, postOperation } from '../api/client.js'
import AdminWorkspaceBackdrop from './AdminWorkspaceBackdrop.jsx'
import InventoryTransportBanner from './InventoryTransportBanner.jsx'
import { Badge, Button, Dialog, Field, Heading, Logo, Pagination, Table, inputClass } from './ui.jsx'

const employeeNav = [
  ['Dashboard', '', LayoutDashboard],
  ['Inventory', 'inventory', Box],
  ['Receive Stock', 'receive-stock', PackagePlus],
  ['Tape Cutting', 'tape-cutting', Scissors],
  ['Stock History', 'stock-history', Clock3],
]

const adminNav = [
  ['Dashboard', '', LayoutDashboard],
  ['Inventory', 'inventory', Box],
  ['Product Management', 'products', Layers],
  ['Vendor Management', 'vendors', Users],
  ['Purchase History', 'purchases', Truck],
  ['Stock Adjustments', 'adjustments', Settings2],
  ['Low-Stock Alerts', 'low-stock', Bell],
  ['Analytics and Reports', 'analytics', ChartNoAxesCombined],
]

const categories = [
  'Double-sided tapes',
  'Foam tapes',
  'Masking tapes',
  'Transfer tapes',
  'Protection films',
]

const productImages = [
  ['/images/products/adhesive-materials.png', 'Adhesive & double-sided tape rolls'],
  ['/images/products/foam-tape.jpg', 'Acrylic foam bonding tape'],
  ['/images/products/masking-protection.jpg', 'Masking & surface protection film'],
]

const numericFields = [
  'width',
  'thickness',
  'standardRollLength',
  'purchasePrice',
  'sellingPrice',
  'minimumStockLevel',
]

const relationID = (v) =>
  typeof v === 'object' && v !== null && ('id' in v || '_id' in v)
    ? String(v.id ?? v._id)
    : String(v || '')

const format = (v) => Number(v || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })

function Bar(props) {
  return <RechartsBar {...props} isAnimationActive={false} />
}

function Line(props) {
  return <RechartsLine {...props} isAnimationActive={false} />
}

function Pie(props) {
  return <RechartsPie {...props} isAnimationActive={false} />
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="surface-card min-w-0 rounded-xl border border-[#8A692F]/45 p-5 shadow-md transition hover:border-[#D4A843] md:p-6">
      <h2 className="text-lg font-semibold text-[#FFFFFF]">{title}</h2>
      {subtitle && <p className="mt-2 text-sm font-normal text-[#C3CBD9]">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

function KPI({ title, value, icon: Icon }) {
  return (
    <div className="surface-card rounded-xl border border-[#8A692F]/45 p-5 shadow-md transition hover:border-[#D4A843]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#C3CBD9]">{title}</p>
        <span className="rounded-lg border border-[#8A692F]/50 bg-[#0A1733] p-2">
          <Icon className="h-5 w-5 shrink-0 text-[#D4A843]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-[#FFC857]">
        {value}
      </p>
      <p className="mt-2 text-xs font-normal text-[#C3CBD9]">Calculated from MongoDB inventory</p>
    </div>
  )
}

export default function Workspace({ admin = false }) {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()
  const splat = params['*'] ? params['*'].split('/').filter(Boolean) : []
  const base = admin ? '/workspace/admin' : '/employee'
  const view = splat[0] || ''

  const [data, setData] = useState({
    products: [],
    vendors: [],
    rolls: [],
    purchases: [],
    transactions: [],
  })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [menu, setMenu] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All categories')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState('name')
  const [date, setDate] = useState('')
  const [type, setType] = useState('All types')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [productId, setProductId] = useState('')
  const [rollId, setRollId] = useState('')
  const [amount, setAmount] = useState('')
  const [adjustment, setAdjustment] = useState('Remove')
  const [lengths, setLengths] = useState(['100'])
  const pending = useRef(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const next = await fetchInventory()
      const normalized = {
        products: Array.isArray(next?.products) ? next.products : [],
        vendors: Array.isArray(next?.vendors) ? next.vendors : [],
        rolls: Array.isArray(next?.rolls) ? next.rolls : [],
        purchases: Array.isArray(next?.purchases) ? next.purchases : [],
        transactions: Array.isArray(next?.transactions) ? next.transactions : [],
      }
      setData(normalized)
      setProductId((prev) => prev || normalized.products[0]?.id || '')
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the Motobond Express API. Ensure the backend server and MongoDB are running.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const { products, vendors, rolls, purchases, transactions } = data

  useEffect(() => {
    const rollParam = searchParams.get('roll')
    if (rollParam && rolls.length) {
      const chosen = rolls.find((r) => r.id === rollParam)
      if (chosen) {
        setRollId(chosen.id)
        setProductId(relationID(chosen.productId))
      }
    }
    const vendorParam = searchParams.get('vendor')
    if (vendorParam && vendors.length) {
      const chosenVendor = vendors.find((v) => v.id === vendorParam)
      if (chosenVendor) setSearch(chosenVendor.vendorName)
    }
    setPage(1)
  }, [view, rolls, vendors, searchParams])

  const product = (id) => products.find((p) => p.id === relationID(id))
  const vendor = (id) => vendors.find((v) => v.id === relationID(id))
  const rollCount = (id) =>
    rolls.filter(
      (r) => relationID(r.productId) === id && r.status !== 'Pending' && Number(r.remainingLength) > 0,
    ).length
  const productMetres = (id) =>
    rolls
      .filter((r) => relationID(r.productId) === id && r.status !== 'Pending')
      .reduce((s, r) => s + Number(r.remainingLength || 0), 0)
  const stockStatus = (p) =>
    !p.isActive
      ? 'Inactive'
      : rollCount(p.id) === 0
        ? 'Critical'
        : rollCount(p.id) < p.minimumStockLevel
          ? 'Low stock'
          : 'Healthy'

  const low = products.filter((p) => p.isActive && rollCount(p.id) < p.minimumStockLevel)
  const totalMetres = rolls
    .filter((r) => r.status !== 'Pending')
    .reduce((s, r) => s + Number(r.remainingLength || 0), 0)
  const availableRolls = rolls.filter(
    (r) => r.status !== 'Pending' && Number(r.remainingLength) > 0,
  ).length
  const valuation = rolls.reduce(
    (s, r) => s + Number(r.remainingLength || 0) * (product(r.productId)?.purchasePrice || 0),
    0,
  )

  const filtered = products
    .filter(
      (p) =>
        `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()) &&
        (category === 'All categories' || p.category === category),
    )
    .sort((a, b) =>
      sort === 'sku'
        ? a.sku.localeCompare(b.sku)
        : sort === 'stock'
          ? productMetres(a.id) - productMetres(b.id)
          : a.name.localeCompare(b.name),
    )

  const selectedRoll = rolls.find((r) => r.id === rollId)
  const length = Number(amount)
  const next = selectedRoll
    ? Math.round(
      (selectedRoll.remainingLength +
        (view === 'adjustments' && adjustment === 'Add' ? length : -length)) *
      1000,
    ) / 1000
    : 0
  const validCut =
    !!selectedRoll &&
    Number.isFinite(length) &&
    length > 0 &&
    next >= 0 &&
    next <= selectedRoll.originalLength

  const nav = admin ? adminNav : employeeNav
  const title =
    splat[1] === 'add'
      ? `Add ${view === 'products' ? 'Product' : 'Vendor'}`
      : splat[1] === 'edit'
        ? 'Edit Product'
        : nav.find((n) => n[1] === view)?.[0] ||
        (view === 'receive-stock'
          ? 'Receive Stock'
          : view === 'tape-cutting'
            ? 'Tape Cutting'
            : 'Dashboard')

  useEffect(() => {
    document.title = `${title} | ${admin ? 'Admin' : 'Employee'} Portal | Motobond Industries`
  }, [title, admin])

  async function mutate(path, body, redirect) {
    if (pending.current) return false
    pending.current = true
    setBusy(true)
    setNotice('')
    try {
      const result = await postOperation(path, body)
      setError(false)
      setNotice(result.message)
      setDialog(null)
      setAmount('')
      await loadData()
      if (redirect) navigate(redirect)
      return true
    } catch (err) {
      setError(true)
      setNotice(err instanceof Error ? err.message : 'Connection failed. Please retry.')
      return false
    } finally {
      setBusy(false)
      pending.current = false
    }
  }

  function resetFilters() {
    setSearch('')
    setCategory('All categories')
    setPage(1)
    setDate('')
    setType('All types')
  }

  const filters = (
    <div className="mb-6 flex flex-wrap gap-3">
      <div className="relative min-w-0 flex-1">
        <Search className="absolute left-3.5 top-3.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        <input
          aria-label="Search name or SKU"
          className={`${inputClass} pl-11`}
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>
      <select
        aria-label="Category filter"
        value={category}
        onChange={(e) => {
          setCategory(e.target.value)
          setPage(1)
        }}
        className={`${inputClass} sm:w-52`}
      >
        {['All categories', ...categories].map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      {view === 'products' && (
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={`${inputClass} sm:w-44`}
        >
          <option value="name">Sort: Name</option>
          <option value="sku">Sort: SKU</option>
          <option value="stock">Sort: Low stock</option>
        </select>
      )}
    </div>
  )

  function ProductForm({ edit }) {
    const labels = [
      ['name', 'Product name'],
      ['sku', 'SKU'],
      ['width', 'Width (mm)'],
      ['thickness', 'Thickness (mm)'],
      ['brand', 'Brand / manufacturer'],
      ['standardRollLength', 'Standard roll length (m)'],
      ['purchasePrice', 'Purchase price / metre*'],
      ['sellingPrice', 'Selling price / metre*'],
      ['minimumStockLevel', 'Minimum stock (rolls)'],
    ]

    return (
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          const body = Object.fromEntries(new FormData(e.currentTarget))
          numericFields.forEach((k) => {
            body[k] = Number(body[k])
          })
          if (edit) {
            body.id = edit.id
            body.isActive = edit.isActive
          }
          void mutate('products/save', body, `${base}/products`)
        }}
      >
        {labels.map(([name, label]) => (
          <Field key={name} label={label}>
            <input
              name={name}
              className={`${inputClass} ${name === 'sku' && edit ? 'bg-slate-100 text-slate-600' : ''}`}
              required
              defaultValue={String(edit?.[name] ?? '')}
              readOnly={name === 'sku' && !!edit}
              type={numericFields.includes(name) ? 'number' : 'text'}
              min={['width', 'thickness', 'standardRollLength'].includes(name) ? '0.001' : '0'}
              step={name === 'minimumStockLevel' ? '1' : 'any'}
            />
          </Field>
        ))}

        <Field label="Category">
          <select name="category" defaultValue={edit?.category || categories[0]} className={inputClass}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field label="Product photography">
          <select
            name="image"
            defaultValue={edit?.image || productImages[0][0]}
            className={inputClass}
          >
            {productImages.map(([path, desc]) => (
              <option key={path} value={path}>
                {desc}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save product'}
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Button>
          <Button secondary type="button" onClick={() => navigate(`${base}/products`)}>
            Cancel
          </Button>
        </div>
        <p className="text-xs text-slate-600 sm:col-span-2">
          *Illustrative currency units. Set real commercial prices before operational use. SKU is
          immutable after creation.
        </p>
      </form>
    )
  }

  function VendorForm({ edit }) {
    return (
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const body = {
            ...Object.fromEntries(form),
            productsSupplied: form.getAll('productsSupplied'),
            ...(edit ? { id: edit.id } : {}),
          }
          void mutate('vendors/save', body, `${base}/vendors`)
        }}
      >
        {[
          ['vendorName', 'Vendor name'],
          ['contactPerson', 'Contact person'],
          ['email', 'Email'],
          ['phone', 'Phone'],
          ['address', 'Address'],
        ].map(([name, label]) => (
          <Field label={label} key={name}>
            <input
              name={name}
              className={inputClass}
              required={name === 'vendorName'}
              defaultValue={String(edit?.[name] || '')}
              type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'}
            />
          </Field>
        ))}

        <Field label="Products supplied (Ctrl/Cmd + click for multiple)">
          <select
            name="productsSupplied"
            multiple
            defaultValue={(edit?.productsSupplied || []).map(relationID)}
            className={`${inputClass} min-h-32`}
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>

        <p className="text-xs leading-6 text-slate-600 sm:col-span-2">
          This is an open demo workspace. Do not enter real private contact information.
        </p>
        <div className="sm:col-span-2">
          <Button disabled={busy} type="submit">
            {busy ? 'Saving…' : 'Save vendor'}
          </Button>
        </div>
      </form>
    )
  }

  const movementRows = transactions.filter(
    (t) =>
      (type === 'All types' || t.transactionType === type) &&
      (!date || String(t.timestamp || '').startsWith(date)) &&
      `${t.transactionId} ${product(t.productId)?.name} ${product(t.productId)?.sku} ${rolls.find((r) => r.id === relationID(t.rollId))?.rollId
        }`
        .toLowerCase()
        .includes(search.toLowerCase()),
  )

  const movementTable = (items = movementRows) => (
    <Table
      headers={[
        'Transaction / time',
        'Product / SKU',
        'Roll ID',
        'Type',
        'Added',
        'Consumed',
        'Remaining',
      ]}
      rows={items.map((t) => [
        <span key={t.id} title={t.transactionId}>
          {String(t.transactionId || '').slice(0, 15)}
          <small className="mt-1 block whitespace-nowrap text-xs text-slate-600">
            {new Date(t.timestamp).toLocaleString()}
          </small>
        </span>,
        <span key={`${t.id}-p`}>
          {product(t.productId)?.name || 'Product unavailable'}
          <small className="mt-1 block text-xs text-slate-600">
            {product(t.productId)?.sku}
          </small>
        </span>,
        rolls.find((r) => r.id === relationID(t.rollId))?.rollId || '—',
        t.transactionType,
        `${format(t.addedLength)} m`,
        `${format(t.consumedLength)} m`,
        `${format(t.remainingLength)} m`,
      ])}
    />
  )

  const chartData = filtered.map((p) => ({
    name: p.name.split(' ').slice(0, 2).join(' '),
    metres: productMetres(p.id),
    value: productMetres(p.id) * p.purchasePrice,
  }))

  const monthly = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      return {
        month: d.toLocaleDateString(undefined, { month: 'short' }),
        received: transactions
          .filter((t) => String(t.timestamp || '').startsWith(key))
          .reduce((s, t) => s + Number(t.addedLength || 0), 0),
        consumed: transactions
          .filter((t) => String(t.timestamp || '').startsWith(key))
          .reduce((s, t) => s + Number(t.consumedLength || 0), 0),
      }
    })
  }, [transactions])

  const consumption = products.map((p) => ({
    name: p.name.split(' ').slice(0, 2).join(' '),
    metres: productMetres(p.id),
    value: productMetres(p.id) * p.purchasePrice,
    consumed: transactions
      .filter((t) => relationID(t.productId) === p.id)
      .reduce((s, t) => s + Number(t.consumedLength || 0), 0),
  }))

  function bars(value, values = chartData) {
    return (
      <div
        className="h-72 min-w-0"
        role="img"
        aria-label={
          value === 'metres'
            ? `${totalMetres} metres across ${products.length} products`
            : value === 'value'
              ? `Inventory valuation ${format(valuation)} illustrative units`
              : `${transactions.reduce((s, t) => s + t.consumedLength, 0)} metres consumed`
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={values} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#8A692F" strokeOpacity={0.28} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#C3CBD9' }}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={68}
            />
            <YAxis tick={{ fontSize: 12, fill: '#C3CBD9' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0A1733',
                borderColor: '#8A692F',
                color: '#FFFFFF',
              }}
              labelStyle={{ color: '#FFC857' }}
            />
            <Bar
              dataKey={value}
              fill={value === 'consumed' ? '#A87920' : '#D4A843'}
              radius={[5, 5, 0, 0]}
              maxBarSize={42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  let content
  if (loading && !products.length && !loadError) {
    content = (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-36 animate-pulse rounded-xl border border-[#8A692F]/35 bg-[#101F3D]" />
        ))}
      </div>
    )
  } else if (!view || view === 'analytics') {
    const categoryData = categories
      .map((c) => ({ name: c, value: products.filter((p) => p.category === c).length }))
      .filter((c) => c.value > 0)

    content = (
      <>
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KPI title="Total Products" value={products.length} icon={Box} />
          <KPI title="Available Rolls" value={availableRolls} icon={Layers} />
          <KPI title="Available Metres" value={`${format(totalMetres)} m`} icon={Scissors} />
          {admin && (
            <>
              <KPI
                title="Inventory Value*"
                value={format(valuation)}
                icon={ChartNoAxesCombined}
              />
              <KPI title="Low-Stock Products" value={low.length} icon={Bell} />
            </>
          )}
          <KPI title="Stock Movements" value={transactions.length} icon={Clock3} />
        </div>

        <div className="mb-7 flex flex-wrap gap-3">
          <Link
            to={`${base}/receive-stock`}
            className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Receive stock
          </Link>
          <Link
            to={`${base}/tape-cutting`}
            className="btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            <Scissors className="h-4 w-4 shrink-0" aria-hidden="true" />
            Cut tape
          </Link>
          {admin && (
            <Link
              to={`${base}/products/add`}
              className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-[#D4A843] transition hover:text-[#FFC857]"
            >
              Add product
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>

        {filters}

        <div className="mb-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Panel title="Inventory overview" subtitle="Available metres by product">
            {bars('metres')}
          </Panel>
          <Panel title="Stock health" subtitle={`${low.length} products need your attention`}>
            <div className="space-y-5">
              {low.length ? (
                low.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[#FFFFFF]">{p.name}</p>
                      <p className="mt-1 text-xs font-normal text-[#C3CBD9]">
                        {rollCount(p.id)} rolls · minimum {p.minimumStockLevel}
                      </p>
                    </div>
                    <Badge status={stockStatus(p)} />
                  </div>
                ))
              ) : (
                <p className="text-sm font-normal text-[#C3CBD9]">All active products meet minimum stock.</p>
              )}
              <Link
                to={`${base}/inventory`}
                className="flex min-h-11 items-center gap-2 border-t border-[#8A692F]/35 pt-4 text-sm font-semibold text-[#D4A843] transition hover:text-[#FFC857]"
              >
                View inventory
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </Panel>
        </div>

        {admin && (
          <div className="mb-6 grid gap-6 xl:grid-cols-2">
            <Panel
              title="Monthly stock movement"
              subtitle="Recorded receipts and consumption · metres"
            >
              <div
                className="h-72"
                role="img"
                aria-label={`Six-month stock trend: ${transactions.length} transactions`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly} margin={{ left: -20, right: 10 }}>
                    <CartesianGrid stroke="#8A692F" strokeOpacity={0.28} vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#C3CBD9' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#C3CBD9' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A1733',
                        borderColor: '#8A692F',
                        color: '#FFFFFF',
                      }}
                      labelStyle={{ color: '#FFC857' }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#C3CBD9' }} />
                    <Line type="monotone" dataKey="received" stroke="#FFC857" strokeWidth={3} />
                    <Line type="monotone" dataKey="consumed" stroke="#C3CBD9" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Category distribution" subtitle="Number of products by tape category">
              <div className="grid items-center gap-5 sm:grid-cols-2">
                <div
                  className="h-56"
                  role="img"
                  aria-label={categoryData.map((c) => `${c.name}: ${c.value} products`).join(', ')}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={4}
                      >
                        {categoryData.map((c, i) => (
                          <Cell
                            key={c.name}
                            fill={['#FFC857', '#D4A843', '#A87920', '#C3CBD9', '#8A692F'][i % 5]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A1733',
                          borderColor: '#8A692F',
                          color: '#FFFFFF',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                  {categoryData.map((c, i) => (
                    <div
                      key={c.name}
                      className="flex items-center justify-between gap-2 text-xs text-[#C3CBD9]"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            background: ['#FFC857', '#D4A843', '#A87920', '#C3CBD9', '#8A692F'][
                              i % 5
                            ],
                          }}
                        />
                        {c.name}
                      </span>
                      <strong className="text-[#FFC857]">{c.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          </div>
        )}

        {view === 'analytics' && (
          <>
            <div className="mb-6 grid gap-6 xl:grid-cols-2">
              <Panel
                title="Inventory valuation"
                subtitle="Current remaining stock × current purchase price"
              >
                {bars('value')}
              </Panel>
              <Panel title="Product-wise consumption" subtitle="Recorded consumption in metres">
                {bars('consumed', consumption)}
              </Panel>
            </div>
            <div className="mb-6 grid gap-6 xl:grid-cols-2">
              <Panel title="Vendor-wise purchases">
                {vendors.length ? (
                  vendors.map((v) => (
                    <div
                      className="flex justify-between gap-3 border-b border-[#8A692F]/25 py-4 text-sm text-[#C3CBD9]"
                      key={v.id}
                    >
                      <span>{v.vendorName}</span>
                      <strong className="text-[#FFC857]">
                        {format(
                          purchases
                            .filter((p) => relationID(p.vendorId) === v.id)
                            .reduce((s, p) => s + Number(p.totalValue || 0), 0),
                        )}{' '}
                        units
                      </strong>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#C3CBD9]">No vendors recorded yet.</p>
                )}
              </Panel>
              <Panel title="Stock received report">
                {monthly.map((m) => (
                  <div
                    key={m.month}
                    className="flex justify-between gap-3 border-b border-[#8A692F]/25 py-4 text-sm text-[#C3CBD9]"
                  >
                    <span>{m.month}</span>
                    <span className="text-[#D4A843]">
                      {format(m.received)} m in / {format(m.consumed)} m out
                    </span>
                  </div>
                ))}
              </Panel>
            </div>
          </>
        )}

        <Panel title="Recent transactions" subtitle="The latest recorded changes to your materials">
          {movementTable(transactions.slice(0, 5))}
        </Panel>

        {admin && (
          <div className="mt-6">
            <Panel title="Recent purchases">
              <Table
                headers={['Reference', 'Vendor', 'Rolls', 'Metres', 'Value*']}
                rows={purchases.slice(0, 4).map((p) => [
                  p.purchaseReference,
                  vendor(p.vendorId)?.vendorName || '—',
                  p.totalRolls,
                  `${format(p.totalMetres)} m`,
                  format(p.totalValue),
                ])}
              />
            </Panel>
          </div>
        )}
        <p className="mt-6 text-xs text-[#C3CBD9]">
          *Illustrative currency units. Charts use saved MongoDB records, not simulated trends.
        </p>
      </>
    )
  } else if (view === 'inventory') {
    const items = rolls.filter((r) => filtered.some((p) => p.id === relationID(r.productId)))
    content = (
      <>
        <InventoryTransportBanner />
        {filters}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Badge status="Available" />
          <p className="text-sm text-[#C3CBD9]">
            {items.filter((r) => r.remainingLength > 0).length} available rolls ·{' '}
            {format(items.reduce((s, r) => s + Number(r.remainingLength || 0), 0))} metres
          </p>
        </div>
        <div className="grid gap-4 md:hidden">
          {items.slice((page - 1) * 8, page * 8).map((r) => (
            <article key={r.id} className="surface-card rounded-xl border border-[#8A692F]/45 p-5 shadow-md">
              <div className="flex justify-between gap-3">
                <p className="text-sm font-semibold text-[#D4A843]">{r.rollId}</p>
                <Badge status={r.status || 'Available'} />
              </div>
              <h2 className="mt-4 font-semibold text-[#FFFFFF]">{product(r.productId)?.name}</h2>
              <p className="mt-2 text-sm text-[#C3CBD9]">{product(r.productId)?.sku}</p>
              <p className="mt-4 text-sm text-[#C3CBD9]">
                {r.remainingLength} m remaining / {r.originalLength} m original
              </p>
              <p className="mt-2 text-sm text-[#D4A843]">{vendor(r.vendorId)?.vendorName}</p>
              <Button
                secondary
                className="mt-4"
                onClick={() => {
                  setProductId(relationID(r.productId))
                  setRollId(r.id)
                  navigate(`${base}/tape-cutting?roll=${r.id}`)
                }}
              >
                Cut roll
              </Button>
            </article>
          ))}
        </div>
        <div className="hidden md:block">
          <Table
            headers={[
              'Roll ID',
              'Product / SKU',
              'Original',
              'Remaining',
              'Vendor',
              'Status',
              'Actions',
            ]}
            rows={items.slice((page - 1) * 8, page * 8).map((r) => [
              r.rollId,
              <span key={`${r.id}-p`}>
                {product(r.productId)?.name}
                <small className="mt-1 block text-xs text-[#C3CBD9]">
                  {product(r.productId)?.sku}
                </small>
              </span>,
              `${r.originalLength} m`,
              `${r.remainingLength} m`,
              vendor(r.vendorId)?.vendorName || '—',
              <Badge key={`${r.id}-b`} status={r.status || 'Available'} />,
              <Link
                key={`${r.id}-l`}
                className="inline-flex min-h-11 items-center font-semibold text-[#D4A843] hover:text-[#FFC857]"
                to={`${base}/tape-cutting?roll=${r.id}`}
              >
                Cut roll ↗
              </Link>,
            ])}
          />
        </div>
        <Pagination page={page} total={items.length} onChange={setPage} />
      </>
    )
  } else if (view === 'products' && splat[1] === 'add') {
    content = (
      <Panel title="Product specifications">
        <ProductForm />
      </Panel>
    )
  } else if (view === 'products' && splat[1] === 'edit') {
    const edit = products.find((p) => p.id === splat[2])
    content = edit ? (
      <Panel title={`Edit ${edit.sku}`}>
        <ProductForm edit={edit} />
      </Panel>
    ) : (
      <p className="text-sm">
        Product not found.{' '}
        <Link to={`${base}/products`} className="underline">
          Return to products.
        </Link>
      </p>
    )
  } else if (view === 'products') {
    content = (
      <>
        {filters}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-[#C3CBD9]">{filtered.length} products in your catalogue</p>
          <Link
            to={`${base}/products/add`}
            className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Add product
          </Link>
        </div>
        <Table
          headers={[
            'Product / SKU',
            'Category',
            'Width / thickness',
            'Brand',
            'Roll length',
            'Buy / sell*',
            'Minimum',
            'Status',
            'Actions',
          ]}
          rows={filtered.slice((page - 1) * 8, page * 8).map((p) => [
            <span key={p.id} className="font-medium text-[#FFFFFF]">
              {p.name}
              <small className="mt-1 block text-xs text-[#C3CBD9]">{p.sku}</small>
            </span>,
            p.category,
            `${p.width} / ${p.thickness} mm`,
            p.brand,
            `${p.standardRollLength} m`,
            `${p.purchasePrice} / ${p.sellingPrice}`,
            `${p.minimumStockLevel} rolls`,
            <Badge key={`${p.id}-s`} status={p.isActive ? 'Active' : 'Inactive'} />,
            <div key={`${p.id}-a`} className="flex gap-4">
              <Link
                to={`${base}/products/edit/${p.id}`}
                className="inline-flex min-h-11 items-center font-semibold text-[#D4A843] hover:text-[#FFC857]"
              >
                Edit
              </Link>
              <button
                type="button"
                className="min-h-11 font-medium text-[#C3CBD9] hover:text-[#FFC857]"
                onClick={() =>
                  setDialog({
                    title: `${p.isActive ? 'Deactivate' : 'Activate'} product?`,
                    content: (
                      <>
                        <p className="mb-6 text-sm leading-7">
                          Existing stock and transaction history will be preserved. Deactivated
                          products cannot receive new stock.
                        </p>
                        <Button
                          disabled={busy}
                          onClick={() =>
                            void mutate('products/deactivate', {
                              id: p.id,
                              isActive: !p.isActive,
                            })
                          }
                        >
                          Confirm
                        </Button>
                      </>
                    ),
                  })
                }
              >
                {p.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>,
          ])}
        />
        <Pagination total={filtered.length} page={page} onChange={setPage} />
        <p className="mt-5 text-xs text-[#C3CBD9]">*Illustrative units per metre.</p>
      </>
    )
  } else if (view === 'vendors' && splat[1] === 'add') {
    content = (
      <Panel title="Vendor details">
        <VendorForm />
      </Panel>
    )
  } else if (view === 'vendors') {
    content = (
      <>
        <div className="mb-6 flex flex-wrap gap-3">
          <input
            className={`${inputClass} sm:flex-1`}
            aria-label="Search vendors"
            placeholder="Search vendor or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Link
            to={`${base}/vendors/add`}
            className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Add vendor
          </Link>
        </div>
        <Table
          headers={[
            'Vendor',
            'Contact person',
            'Email / phone',
            'Address',
            'Products supplied',
            'Status',
            'Actions',
          ]}
          rows={vendors
            .filter((v) =>
              `${v.vendorName} ${v.contactPerson}`.toLowerCase().includes(search.toLowerCase()),
            )
            .map((v) => [
              v.vendorName,
              v.contactPerson || '—',
              `${v.email || 'Not provided'} / ${v.phone || 'Not provided'}`,
              v.address || 'Not provided',
              (v.productsSupplied || [])
                .map((p) => product(p)?.name)
                .filter(Boolean)
                .join(', ') || 'Not specified',
              <Badge key={`${v.id}-b`} status={v.isActive ? 'Active' : 'Inactive'} />,
              <div key={`${v.id}-a`} className="flex gap-4">
                <button
                  type="button"
                  className="min-h-11 font-semibold text-[#D4A843] hover:text-[#FFC857]"
                  onClick={() =>
                    setDialog({ title: 'Edit vendor', content: <VendorForm edit={v} /> })
                  }
                >
                  Edit
                </button>
                <Link
                  className="inline-flex min-h-11 items-center font-semibold text-[#D4A843] hover:text-[#FFC857]"
                  to={`${base}/purchases?vendor=${v.id}`}
                >
                  Purchases
                </Link>
              </div>,
            ])}
        />
      </>
    )
  } else if (view === 'receive-stock') {
    content = (
      <div className="max-w-3xl">
        <Panel
          title="Receive new materials"
          subtitle="Every roll gets its own unique Roll ID and independent remaining length."
        >
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault()
              const body = Object.fromEntries(new FormData(e.currentTarget))
              void mutate(
                'rolls/receive',
                { ...body, productId, lengths: lengths.map(Number) },
                `${base}/inventory`,
              )
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Product">
                <select
                  required
                  className={inputClass}
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="">Choose product</option>
                  {products
                    .filter((p) => p.isActive)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </Field>
              <Field label="Vendor">
                <select name="vendorId" required className={inputClass}>
                  <option value="">Choose vendor</option>
                  {vendors
                    .filter((v) => v.isActive)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.vendorName}
                      </option>
                    ))}
                </select>
              </Field>
              <Field label="Purchase date">
                <input
                  name="purchaseDate"
                  type="date"
                  required
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  max={new Date().toISOString().slice(0, 10)}
                  className={inputClass}
                />
              </Field>
              <Field label="Purchase reference (unique)">
                <input
                  name="purchaseReference"
                  required
                  className={inputClass}
                  placeholder="e.g. PO-2026-001"
                />
              </Field>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-semibold">Individual rolls</h3>
                <span className="text-sm text-slate-600">{lengths.length} rolls</span>
              </div>
              {lengths.map((l, i) => (
                <div key={i} className="mb-4 flex items-end gap-3">
                  <div className="flex-1">
                    <Field label={`Roll ${i + 1} length (m)`}>
                      <input
                        className={inputClass}
                        type="number"
                        min="0.01"
                        step="0.001"
                        required
                        value={l}
                        onChange={(e) =>
                          setLengths((old) => old.map((v, n) => (n === i ? e.target.value : v)))
                        }
                      />
                    </Field>
                  </div>
                  <Button
                    type="button"
                    secondary
                    aria-label={`Remove roll ${i + 1}`}
                    disabled={lengths.length === 1}
                    onClick={() => setLengths((old) => old.filter((_, n) => n !== i))}
                  >
                    <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                secondary
                disabled={lengths.length >= 100}
                onClick={() =>
                  setLengths((old) => [
                    ...old,
                    String(product(productId)?.standardRollLength || 100),
                  ])
                }
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                Add another roll
              </Button>
            </div>

            <Field label="Notes">
              <textarea name="notes" maxLength={3000} rows={3} className={inputClass} />
            </Field>

            <div className="flex flex-wrap justify-between gap-3 rounded-lg border border-[#8A692F]/45 bg-[#0A1733] p-5 text-sm text-[#FFFFFF]">
              <span>{lengths.length} individual rolls</span>
              <strong>
                {format(lengths.reduce((s, l) => s + (Number(l) || 0), 0))} total metres
              </strong>
            </div>

            <Button type="submit" disabled={busy}>
              {busy ? 'Receiving stock…' : 'Submit stock receipt'}
              <ArrowDownToLine className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          </form>
        </Panel>
      </div>
    )
  } else if (view === 'tape-cutting' || view === 'adjustments') {
    content = (
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Panel
          title={
            view === 'tape-cutting'
              ? 'A precise cut. An accurate record.'
              : 'Correct stock with a clear audit trail.'
          }
        >
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault()
              if (!validCut || !selectedRoll) return
              const body = Object.fromEntries(new FormData(e.currentTarget))
              setDialog({
                title: `Confirm ${view === 'tape-cutting' ? 'tape cut' : 'stock adjustment'}`,
                content: (
                  <>
                    <p className="mb-6 text-sm leading-7">
                      {selectedRoll.rollId}: {selectedRoll.remainingLength} m →{' '}
                      <strong>{next} m</strong>. Original length stays {selectedRoll.originalLength}{' '}
                      m. Other rolls will not change.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        disabled={busy}
                        onClick={async () => {
                          const ok = await mutate(
                            `rolls/${view === 'tape-cutting' ? 'cut' : 'adjust'}`,
                            {
                              ...body,
                              rollId,
                              length,
                              revision: selectedRoll.revision ?? 0,
                              ...(view === 'adjustments' ? { adjustmentType: adjustment } : {}),
                            },
                          )
                          if (ok && view === 'tape-cutting' && next === 0) {
                            setRollId('')
                          }
                        }}
                      >
                        Confirm change
                      </Button>
                      <Button secondary onClick={() => setDialog(null)}>
                        Cancel
                      </Button>
                    </div>
                  </>
                ),
              })
            }}
          >
            <Field label="Product">
              <select
                className={inputClass}
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value)
                  setRollId('')
                  setAmount('')
                }}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Available roll">
              <select
                className={inputClass}
                required
                value={rollId}
                onChange={(e) => {
                  setRollId(e.target.value)
                  setAmount('')
                }}
              >
                <option value="">Select a roll</option>
                {rolls
                  .filter(
                    (r) =>
                      relationID(r.productId) === productId &&
                      (view === 'adjustments' || r.remainingLength > 0),
                  )
                  .map((r) => (
                    <option value={r.id} key={r.id}>
                      {r.rollId} · {r.remainingLength} m remaining
                    </option>
                  ))}
              </select>
            </Field>

            {view === 'adjustments' && (
              <Field label="Adjustment type">
                <select
                  className={inputClass}
                  value={adjustment}
                  onChange={(e) => setAdjustment(e.target.value)}
                >
                  <option>Remove</option>
                  <option>Add</option>
                </select>
              </Field>
            )}

            <Field label={`${view === 'tape-cutting' ? 'Cutting' : 'Adjustment'} length (metres)`}>
              <input
                type="number"
                required
                min="0.01"
                step="0.001"
                className={inputClass}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>

            {view === 'adjustments' && (
              <>
                <Field label="Reason">
                  <input name="reason" required maxLength={200} className={inputClass} />
                </Field>
                <Field label="Notes">
                  <textarea name="notes" className={inputClass} rows={3} maxLength={3000} />
                </Field>
              </>
            )}

            {amount && !validCut && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                Select a roll and enter a positive finite length. Remaining stock must stay between
                zero and the original roll length.
              </p>
            )}

            <Button type="submit" disabled={!validCut || busy}>
              {view === 'tape-cutting' ? 'Review cut' : 'Review adjustment'}
              <Scissors className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          </form>
        </Panel>

        <section className="surface-card h-fit rounded-xl border border-[#8A692F]/55 p-7 shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A843]">
            LIVE LENGTH PREVIEW
          </p>
          <h2 className="mt-7 text-2xl font-semibold text-[#FFFFFF]">
            {selectedRoll?.rollId || 'Select a roll'}
          </h2>
          <p className="mt-2 text-sm font-normal text-[#C3CBD9]">
            {product(productId)?.name || 'Choose your material'}
          </p>
          <div
            className="my-8 h-5 overflow-hidden rounded-full bg-[#050D24]"
            role="img"
            aria-label={`Remaining after change: ${Math.max(0, next)} metres`}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${validCut ? 'bg-[#D4A843]' : 'bg-[#8A692F]/60'
                }`}
              style={{
                width: `${selectedRoll
                  ? Math.max(0, Math.min(100, (next / selectedRoll.originalLength) * 100))
                  : 0
                  }%`,
              }}
            />
          </div>
          {[
            ['Original length', selectedRoll?.originalLength || 0],
            ['Current remaining', selectedRoll?.remainingLength || 0],
            ['Requested length', length || 0],
            ['Remaining after change', Math.max(0, next)],
          ].map(([label, value]) => (
            <div
              className="flex justify-between gap-3 border-b border-[#8A692F]/30 py-4 text-sm"
              key={label}
            >
              <span className="text-[#C3CBD9]">{label}</span>
              <strong className="text-[#FFC857]">{format(Number(value))} m</strong>
            </div>
          ))}
          <p className="mt-6 text-xs font-normal leading-6 text-[#C3CBD9]">
            Original roll identity is preserved. Each confirmed change updates only this roll and
            appends an immutable transaction record.
          </p>
        </section>
      </div>
    )
  } else if (view === 'stock-history' || view === 'purchases') {
    const rows = purchases.filter(
      (p) =>
        (!date || String(p.purchaseDate || '').startsWith(date)) &&
        `${p.purchaseReference} ${vendor(p.vendorId)?.vendorName} ${product(p.productId)?.name}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )

    content = (
      <>
        <div className="mb-6 flex flex-wrap gap-3">
          <input
            className={`${inputClass} sm:flex-1`}
            aria-label="Search records"
            placeholder="Search records..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
          <input
            aria-label="Filter date"
            type="date"
            className={`${inputClass} sm:w-44`}
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setPage(1)
            }}
          />
          {view === 'stock-history' && (
            <select
              aria-label="Transaction type"
              className={`${inputClass} sm:w-48`}
              value={type}
              onChange={(e) => {
                setType(e.target.value)
                setPage(1)
              }}
            >
              {['All types', 'Received', 'Cut', 'Adjustment added', 'Adjustment removed'].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          )}
          <Button secondary onClick={resetFilters}>
            Clear
          </Button>
        </div>
        {view === 'stock-history' ? (
          movementTable(movementRows.slice((page - 1) * 8, page * 8))
        ) : (
          <Table
            headers={[
              'Purchase reference',
              'Vendor',
              'Product',
              'Rolls',
              'Total metres',
              'Purchase value*',
              'Purchase date',
            ]}
            rows={rows.slice((page - 1) * 8, page * 8).map((p) => [
              p.purchaseReference,
              vendor(p.vendorId)?.vendorName || '—',
              product(p.productId)?.name || '—',
              p.totalRolls,
              `${format(p.totalMetres)} m`,
              format(p.totalValue),
              new Date(p.purchaseDate).toLocaleDateString(),
            ])}
          />
        )}
        <Pagination
          page={page}
          total={view === 'stock-history' ? movementRows.length : rows.length}
          onChange={setPage}
        />
        <p className="mt-5 text-xs text-slate-600">
          {view === 'purchases'
            ? '*Purchase value is captured at receipt time, not recalculated from later price changes.'
            : 'Append-only records. Use stock adjustments to correct stock, never rewrite history.'}
        </p>
      </>
    )
  } else if (view === 'low-stock') {
    content = (
      <div className="grid gap-5">
        {low.length ? (
          low.map((p) => (
            <div
              key={p.id}
              className="surface-card flex flex-wrap items-center justify-between gap-5 rounded-xl border border-[#8A692F]/45 p-6 shadow-md"
            >
              <div>
                <Badge status={stockStatus(p)} />
                <h2 className="mt-4 text-lg font-semibold text-[#FFFFFF]">
                  {p.name}
                </h2>
                <p className="mt-2 text-sm font-normal text-[#C3CBD9]">
                  {p.sku} · {rollCount(p.id)} rolls / minimum {p.minimumStockLevel}
                </p>
              </div>
              <Link
                to={`${base}/receive-stock`}
                className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold"
              >
                Receive stock
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          ))
        ) : (
          <Panel title="Stock is healthy">
            <p className="text-sm text-[#C3CBD9]">
              All active products meet their minimum roll thresholds.
            </p>
          </Panel>
        )}
      </div>
    )
  } else {
    content = (
      <Panel title="Page not found">
        <Link to={base} className="text-sm font-semibold text-[#D4A843] underline">
          Return to dashboard
        </Link>
      </Panel>
    )
  }

  return (
    <div className="section-midnight mb-portal relative flex min-h-screen overflow-x-hidden">
      <AdminWorkspaceBackdrop view={view} admin={admin} />
      {menu && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setMenu(false)}
          className="fixed inset-0 z-30 bg-[#050D24]/80 lg:hidden"
        />
      )}

      <aside
        className={`${menu ? 'fixed inset-y-0 left-0 z-40 flex' : 'hidden'} ${collapsed ? 'lg:w-20' : 'lg:w-64'
          } section-deep relative z-20 w-64 shrink-0 flex-col border-r border-[#8A692F]/35 transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen`}
      >
        <div className="flex h-20 items-center justify-between gap-2 border-b border-[#8A692F]/35 px-5">
          {collapsed ? (
            <Link
              to="/"
              aria-label="Motobond home"
              className="flex h-10 w-10 items-center justify-center rounded-lg font-bold text-[#050D24]"
              style={{ background: 'linear-gradient(135deg, #FFC857, #D4A843, #A87920)' }}
            >
              M
            </Link>
          ) : (
            <Logo light />
          )}
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMenu(false)}
            className="flex h-11 w-11 items-center justify-center text-[#C3CBD9] lg:hidden"
          >
            <X className="h-5 w-5 shrink-0" />
          </button>
        </div>

        {!collapsed && (
          <p className="mx-5 my-4 rounded-lg border border-[#8A692F]/55 bg-[#101F3D] px-3 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#D4A843]">
            {admin ? 'Admin' : 'Employee'} workspace
          </p>
        )}

        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {nav.map(([name, slug, Icon]) => {
            const active = view === slug
            return (
              <Link
                key={slug}
                to={`${base}${slug ? `/${slug}` : ''}`}
                title={collapsed ? name : undefined}
                aria-label={name}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setMenu(false)
                  resetFilters()
                }}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${active
                  ? 'border-l-[3px] border-[#FFC857] bg-[#101F3D] text-[#FFC857]'
                  : 'text-[#C3CBD9] hover:bg-[#101F3D]/70 hover:text-[#FFC857]'
                  }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${active ? 'text-[#FFC857]' : 'text-[#D4A843]'}`}
                  aria-hidden="true"
                />
                {!collapsed && name}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-[#8A692F]/35 p-4">
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed(!collapsed)}
            className="hidden min-h-11 items-center gap-3 text-sm font-medium text-[#C3CBD9] transition hover:text-[#FFC857] lg:flex"
          >
            <Menu className="h-5 w-5 shrink-0 text-[#D4A843]" aria-hidden="true" />
            {!collapsed && 'Collapse sidebar'}
          </button>
          {!collapsed && (
            <>
              <Link
                to={admin ? '/employee' : '/workspace/admin'}
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-[#D4A843] transition hover:text-[#FFC857]"
              >
                Switch to {admin ? 'Employee' : 'Admin'}
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/"
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-[#C3CBD9] transition hover:text-[#FFC857]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#D4A843]" aria-hidden="true" />
                Back to website
              </Link>
              <p className="mt-3 text-xs font-normal leading-5 text-[#C3CBD9]/80">
                MongoDB backend
                <br />
                Direct access · no login required
              </p>
            </>
          )}
        </div>
      </aside>

      <div className="relative z-10 min-w-0 flex-1">
        <header className="flex min-h-20 items-center justify-between gap-3 border-b border-[#8A692F]/35 bg-[#0A1733] px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#8A692F]/50 text-[#D4A843] lg:hidden"
            >
              <Menu className="h-5 w-5 shrink-0" />
            </button>
            <p className="truncate text-sm text-[#C3CBD9]">
              {admin ? 'Admin' : 'Employee'} Portal <span className="mx-2 text-[#8A692F]">/</span>
              <span className="font-semibold text-[#D4A843]">{title}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              aria-label="Refresh live inventory"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#8A692F]/50 bg-[#101F3D] text-[#D4A843] transition hover:border-[#FFC857]"
              onClick={() => void loadData()}
            >
              <RefreshCw
                className={`h-4 w-4 shrink-0 text-[#D4A843] ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-[#050D24]"
              style={{ background: 'linear-gradient(135deg, #FFC857, #D4A843, #A87920)' }}
            >
              {admin ? 'AD' : 'EM'}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-7 md:px-8 lg:p-10">
          <div className="surface-card mb-7 rounded-lg border border-[#8A692F]/45 border-l-4 border-l-[#D4A843] px-4 py-3 text-xs font-normal leading-6 text-[#C3CBD9]">
            Open operational workspace. Records are shared and editable without login credentials as
            specified.
          </div>

          <div className="mb-9">
            <div key={`${admin ? 'admin' : 'emp'}-hdr-${view || 'dashboard'}`} className="animate-page-reveal">
              <p className="mb-3 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A843]">
                <span className="h-px w-6 bg-[#D4A843]" />
                {`${admin ? 'ADMIN' : 'EMPLOYEE'} WORKSPACE`}
              </p>
              <h1 className="text-3xl font-bold leading-tight tracking-[-0.03em] text-[#FFFFFF] md:text-4xl">
                {!view ? (
                  <>
                    Your inventory, <span className="text-[#D4A843]">in focus.</span>
                  </>
                ) : (
                  title
                )}
              </h1>
              <p className="mt-4 max-w-2xl text-sm font-normal leading-7 text-[#C3CBD9]">
                {!view
                  ? 'A clear view of your materials, stock movements and daily operations.'
                  : 'Accurate records. Clear decisions. Every change saved to MongoDB.'}
              </p>
            </div>
          </div>

          {loadError && (
            <div
              role="alert"
              className="surface-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#8A692F] p-4 text-sm text-[#FFC857]"
            >
              <p>{loadError}</p>
              <button
                type="button"
                onClick={() => void loadData()}
                className="btn-primary inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold"
              >
                Retry connection
              </button>
            </div>
          )}

          {notice && (
            <div
              role={error ? 'alert' : 'status'}
              className={`surface-card mb-6 flex items-start justify-between gap-3 rounded-lg border p-4 text-sm font-medium leading-6 ${error
                ? 'border-[#8A692F] text-[#FFC857]'
                : 'border-[#8A692F]/60 text-[#D4A843]'
                }`}
            >
              <p>{notice}</p>
              <button
                type="button"
                aria-label="Dismiss message"
                className="flex h-11 w-11 shrink-0 items-center justify-center"
                onClick={() => setNotice('')}
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}

          <div key={`${admin ? 'admin' : 'emp'}-${view || 'dashboard'}`} className="animate-admin-view">
            {content}
          </div>
        </main>
      </div>

      {dialog && (
        <Dialog title={dialog.title} close={() => !busy && setDialog(null)}>
          {dialog.content}
          {error && notice && (
            <p role="alert" className="mt-5 text-sm font-medium text-[#FFC857]">
              {notice}
            </p>
          )}
        </Dialog>
      )}
    </div>
  )
}
