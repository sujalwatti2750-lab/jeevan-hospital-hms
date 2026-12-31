'use client'

import { useEffect, useMemo, useState } from 'react'
import StaffShell, { StatCard } from '@/components/StaffShell'
import StaffProfileBanner from '@/components/StaffProfileBanner'
import {
  useHmsState,
  useActiveSession,
  dispensePrescriptionInStore,
  restockMedicineInStore,
  addStockItemInStore,
} from '@/lib/hms-store'
import { getRegistry } from '@/lib/registry'
import {
  PillIcon,
  ReceiptIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  RefreshCwIcon,
  PackageIcon,
  SearchIcon,
} from '@/components/icons/MedicalIcons'

interface Prescription {
  id: string
  patient: string
  patientPhone: string
  doctor: string
  status: 'pending' | 'dispensed'
  issuedTime: string
  items: PrescriptionItem[]
}

interface PrescriptionItem {
  name: string
  dosage: string
  frequency: string
  days: number
  pricePerUnit: number
  quantity: number
}

interface StockRow {
  id: string
  medicine: string
  batch: string
  expiry: string
  stock: number
  reorderPoint: number
  pricePerUnit: number
  status: 'in_stock' | 'low_stock' | 'critical'
}



const REORDERED: Set<string> = new Set()

export default function PharmacyPanel() {
  const hms = useHmsState()
  const { session } = useActiveSession()
  const [tab, setTab] = useState('queue')
  const prescriptions: Prescription[] = hms.prescriptions
  const stock: StockRow[] = hms.pharmacyStock
  const [dispensedReceipt, setDispensedReceipt] = useState<Prescription | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [canManageStock, setCanManageStock] = useState(false)
  const [showAddStock, setShowAddStock] = useState(false)
  const [stockMsg, setStockMsg] = useState<string | null>(null)
  const [stockForm, setStockForm] = useState({
    medicine: '',
    batch: '',
    expiry: '',
    stock: '',
    reorderPoint: '20',
    pricePerUnit: '',
    entryDate: '',
  })

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    setStockForm((prev) => (prev.entryDate ? prev : { ...prev, entryDate: today }))
  }, [])

  useEffect(() => {
    if (!session) {
      setCanManageStock(false)
      return
    }
    if (session.role === 'admin') {
      setCanManageStock(true)
      return
    }
    const entry = getRegistry().find((e) => e.id.toUpperCase() === session.id.toUpperCase())
    setCanManageStock(Boolean(entry?.canManageStock))
  }, [session])

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canManageStock) return
    if (!stockForm.medicine.trim() || !stockForm.batch.trim() || !stockForm.stock) {
      setStockMsg('Please fill in Medicine name, Batch number, and Quantity.')
      return
    }
    const qty = Number(stockForm.stock)
    if (!Number.isFinite(qty) || qty <= 0) {
      setStockMsg('Quantity must be greater than zero.')
      return
    }
    addStockItemInStore({
      medicine: stockForm.medicine,
      batch: stockForm.batch,
      expiry: stockForm.expiry || '—',
      stock: qty,
      reorderPoint: Number(stockForm.reorderPoint) || 20,
      pricePerUnit: Number(stockForm.pricePerUnit) || 0,
      entryDate: stockForm.entryDate,
      enteredByStaffId: session?.id || 'PHAR-001',
      enteredByName: session?.name || 'Hospital Pharmacy',
    })
    setStockMsg(`Added ${stockForm.medicine.trim()} (+${qty} units) and logged entry date ${stockForm.entryDate || 'today'}.`)
    setStockForm((prev) => ({
      ...prev,
      medicine: '',
      batch: '',
      expiry: '',
      stock: '',
      reorderPoint: '20',
      pricePerUnit: '',
    }))
    setShowAddStock(false)
  }

  const tabs = [
    { id: 'queue', label: 'Prescription Queue' },
    { id: 'dispensed', label: 'Dispensed Today' },
    { id: 'inventory', label: 'Stock & Inventory' },
  ]

  const totalRxPrice = (rx: Prescription) =>
    rx.items.reduce((sum, item) => sum + item.pricePerUnit * item.quantity, 0)

  const stats = useMemo(() => {
    const pendingCount = prescriptions.filter((p) => p.status === 'pending').length
    const dispensedCount = prescriptions.filter((p) => p.status === 'dispensed').length
    const lowStock = stock.filter((s) => s.status !== 'in_stock').length
    const revenue = prescriptions
      .filter((p) => p.status === 'dispensed')
      .reduce((sum, p) => sum + totalRxPrice(p), 0)

    return { pendingCount, dispensedCount, lowStock, revenue }
  }, [prescriptions, stock])

  const markDispensed = (rx: Prescription) => {
    dispensePrescriptionInStore(rx.id)
    setDispensedReceipt({ ...rx, status: 'dispensed' })
  }

  const filteredStock = stock.filter((s) =>
    s.medicine.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <StaffShell
      role="pharmacy"
      roleLabel="Pharmacy"
      title="Pharmacy & Drug Management"
      subtitle="Verify e-prescriptions, dispense medicines, manage batch inventory and generate receipts."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'queue' && (
        <div className="space-y-6">
          <StaffProfileBanner
            fallbackName="Hospital Pharmacy"
            fallbackId="PHAR-001"
            fallbackRole="Pharmacy"
            department="E-Prescription Dispensing · Batch Inventory · Billing"
            meshClass="card-mesh-coral"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Pending Prescriptions" value={stats.pendingCount} accent="blue" />
            <StatCard label="Dispensed Today" value={stats.dispensedCount} accent="teal" />
            <StatCard label="Low Stock Items" value={stats.lowStock} accent="red" />
            <StatCard label="Pharmacy Revenue" value={`₹${stats.revenue.toLocaleString('en-IN')}`} />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">E-Prescription Dispensing Worklist</h3>
              <span className="text-xs text-slate-400">All verified by registered medical practitioner</span>
            </div>
            <div className="divide-y divide-slate-100">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="px-5 py-4 hover:bg-slate-50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        rx.status === 'pending' ? 'bg-teal-50 border border-teal-100 text-teal-600' : 'bg-emerald-50 border border-emerald-100 text-emerald-600'
                      }`}>
                        <PillIcon size={20} />
                      </span>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">
                          {rx.patient} <span className="text-slate-400 font-normal">({rx.patientPhone})</span>
                        </p>
                        <p className="text-xs text-slate-500">{rx.doctor} · {rx.id} · {rx.issuedTime}</p>
                      </div>
                    </div>
                    {rx.status === 'pending' ? (
                      <button
                        onClick={() => markDispensed(rx)}
                        className="bg-lime-500 hover:bg-lime-600 text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl transition shrink-0"
                      >
                        Verify & Dispense
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-1.5 rounded-full flex items-center gap-1 shrink-0">
                        <CheckCircleIcon size={12} /> Dispensed
                      </span>
                    )}
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {rx.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-xs">
                          <span className="text-slate-600">
                            <strong className="text-slate-900">{item.name}</strong> · {item.frequency} · {item.days} days
                          </span>
                          <span className="text-slate-400 shrink-0">₹{item.pricePerUnit * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Prescription Total</span>
                      <span className="text-slate-900">₹{totalRxPrice(rx).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {dispensedReceipt && (
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="font-bold text-lg flex items-center gap-2">
                  <ReceiptIcon size={18} className="text-teal-400" /> Dispensing Receipt — {dispensedReceipt.id}
                </h4>
                <button onClick={() => setDispensedReceipt(null)} className="text-slate-400 hover:text-white text-xs font-bold">Dismiss</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <p className="text-slate-400">Patient: <strong className="text-white">{dispensedReceipt.patient}</strong></p>
                  <p className="text-slate-400">Ref. Doctor: <strong className="text-white">{dispensedReceipt.doctor}</strong></p>
                  <p className="text-slate-400">Items: <strong className="text-white">{dispensedReceipt.items.length} lines</strong></p>
                </div>
                <div className="space-y-1.5 text-right">
                  <p className="text-slate-400">Total Amount</p>
                  <p className="text-3xl font-black text-teal-400">₹{totalRxPrice(dispensedReceipt).toLocaleString('en-IN')}</p>
                  <p className="text-slate-500">Paid via Cash / UPI</p>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 border-t border-slate-800 pt-3">
                Dispensed by: Jeevan Hospital Central Pharmacy · Kondagaon, Chhattisgarh · 02:45 PM, 29 Dec 2026 · Batch numbers recorded for traceability
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'dispensed' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Dispensed Prescriptions Today</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {prescriptions
                .filter((p) => p.status === 'dispensed')
                .map((rx) => (
                  <div key={rx.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div>
                      <p className="font-bold text-sm text-slate-900">{rx.patient} <span className="text-slate-400 font-normal">({rx.patientPhone})</span></p>
                      <p className="text-xs text-slate-500">{rx.id} · {rx.doctor} · {rx.items.length} medicines</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-900">₹{totalRxPrice(rx).toLocaleString('en-IN')}</p>
                      <p className="text-[11px] text-emerald-600 font-bold">Paid</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="space-y-4">
          {canManageStock ? (
            <div className="bg-teal-50 border border-teal-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-teal-800">
                <CheckCircleIcon size={15} className="shrink-0 text-teal-600" />
                <span>
                  <strong>Authorized Stock Manager:</strong> You can add new medicines and restock batches. Every change is logged with date, time, and your staff ID.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddStock((v) => !v)
                  setStockMsg(null)
                }}
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition shrink-0"
              >
                {showAddStock ? 'Close Form' : '+ Add New Stock'}
              </button>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-amber-800">
              <AlertTriangleIcon size={15} className="shrink-0 text-amber-600 mt-0.5" />
              <div>
                <p className="font-bold">Stock Management Locked (View Only)</p>
                <p className="text-amber-700 mt-0.5">
                  Only the pharmacist selected as <strong>Stock Manager</strong> by Admin in the Registry can add or restock medicines. You can still search inventory and dispense prescriptions.
                </p>
              </div>
            </div>
          )}

          {stockMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium px-4 py-2.5 rounded-xl flex items-center justify-between">
              <span>{stockMsg}</span>
              <button onClick={() => setStockMsg(null)} className="text-emerald-600 hover:text-emerald-900 font-bold ml-3">Dismiss</button>
            </div>
          )}

          {canManageStock && showAddStock && (
            <form onSubmit={handleAddStock} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <PackageIcon size={16} className="text-teal-600" /> Add New Medicine Stock Entry
                </h3>
                <span className="text-[11px] text-slate-400">
                  Logged under {session?.name || 'Pharmacy'} ({session?.id || 'PHAR-001'})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Medicine Name *</label>
                  <input
                    value={stockForm.medicine}
                    onChange={(e) => setStockForm({ ...stockForm, medicine: e.target.value })}
                    placeholder="e.g. Tab. Paracetamol 500mg"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Batch No. *</label>
                  <input
                    value={stockForm.batch}
                    onChange={(e) => setStockForm({ ...stockForm, batch: e.target.value })}
                    placeholder="e.g. B-2026-04"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={stockForm.expiry}
                    onChange={(e) => setStockForm({ ...stockForm, expiry: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Entry Date *</label>
                  <input
                    type="date"
                    value={stockForm.entryDate}
                    onChange={(e) => setStockForm({ ...stockForm, entryDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={stockForm.stock}
                    onChange={(e) => setStockForm({ ...stockForm, stock: e.target.value })}
                    placeholder="e.g. 200"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Reorder Point</label>
                  <input
                    type="number"
                    min="1"
                    value={stockForm.reorderPoint}
                    onChange={(e) => setStockForm({ ...stockForm, reorderPoint: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Price / Unit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={stockForm.pricePerUnit}
                    onChange={(e) => setStockForm({ ...stockForm, pricePerUnit: e.target.value })}
                    placeholder="e.g. 2.50"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-lg transition"
                  >
                    Save Stock Entry
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-64">
              <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicine / batch..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-lime-500 outline-none"
              />
            </div>
            <div className="flex gap-3 text-xs">
              <span className="text-slate-500">In Stock: <strong className="text-emerald-700">{stock.filter((s) => s.status === 'in_stock').length}</strong></span>
              <span className="text-slate-500">Low: <strong className="text-amber-700">{stock.filter((s) => s.status === 'low_stock').length}</strong></span>
              <span className="text-slate-500">Critical: <strong className="text-red-700">{stock.filter((s) => s.status === 'critical').length}</strong></span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Medicine</th>
                    <th className="px-4 py-3">Batch No.</th>
                    <th className="px-4 py-3">Expiry Date</th>
                    <th className="px-4 py-3">Current Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStock.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                        No medicines in stock yet.
                      </td>
                    </tr>
                  ) : (
                    filteredStock.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50 text-sm">
                        <td className="px-4 py-3 font-semibold text-slate-900">{row.medicine}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{row.batch}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{row.expiry}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">{row.stock} units</td>
                        <td className="px-4 py-3">
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                            row.status === 'in_stock' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            row.status === 'low_stock' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-red-50 text-red-700 border-red-200'
                          }`}>
                            {row.status === 'in_stock' ? 'Healthy' : row.status === 'low_stock' ? 'Reorder Soon' : 'CRITICAL'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {canManageStock && row.status !== 'in_stock' ? (
                            <button
                              onClick={() =>
                                restockMedicineInStore(row.id, 100, {
                                  staffId: session?.id || 'PHAR-001',
                                  staffName: session?.name || 'Hospital Pharmacy',
                                })
                              }
                              className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-full hover:bg-teal-100 transition inline-flex items-center gap-1"
                            >
                              <RefreshCwIcon size={12} /> Restock +100
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">{canManageStock ? '—' : 'Locked'}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Stock Entry History</h3>
                <span className="text-xs text-slate-400">{hms.stockEntries.length} logged</span>
              </div>
              {hms.stockEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const headers = ['Date', 'Time', 'Medicine', 'Batch', 'QtyAdded', 'PricePerUnit', 'Type', 'EnteredBy', 'StaffId']
                    const rows = hms.stockEntries.map((entry) => [
                      entry.entryDate,
                      entry.entryTime,
                      entry.medicine,
                      entry.batch,
                      entry.quantityAdded,
                      entry.pricePerUnit,
                      entry.type,
                      entry.enteredByName,
                      entry.enteredByStaffId,
                    ])
                    const csv = [headers, ...rows]
                      .map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))
                      .join('\n')
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `jeevan-hospital-stock-entries-${new Date().toISOString().slice(0, 10)}.csv`
                    a.click()
                    URL.revokeObjectURL(url)
                  }}
                  className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg transition"
                >
                  Export CSV (Marg ERP)
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Entry Date & Time</th>
                    <th className="px-4 py-3">Medicine</th>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Qty Added</th>
                    <th className="px-4 py-3">Price / Unit</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Entered By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hms.stockEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                        No stock entries logged yet.
                      </td>
                    </tr>
                  ) : (
                    hms.stockEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          <span className="font-semibold text-slate-900">{entry.entryDate}</span> · {entry.entryTime}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{entry.medicine}</td>
                        <td className="px-4 py-3 font-mono text-slate-500">{entry.batch || '—'}</td>
                        <td className="px-4 py-3 font-bold text-emerald-700">+{entry.quantityAdded}</td>
                        <td className="px-4 py-3 text-slate-700">₹{entry.pricePerUnit}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                            entry.type === 'new' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-teal-50 text-teal-700 border-teal-200'
                          }`}>
                            {entry.type === 'new' ? 'New Stock' : 'Restock'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <span className="font-semibold">{entry.enteredByName}</span>{' '}
                          <span className="font-mono text-slate-400">({entry.enteredByStaffId})</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  )
}
