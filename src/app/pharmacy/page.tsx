'use client'

import { useMemo, useState } from 'react'
import StaffShell, { StatCard } from '@/components/StaffShell'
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

const INITIAL_RX: Prescription[] = [
  {
    id: 'RX-2026-041',
    patient: 'Anil Sharma',
    patientPhone: '98••• ••210',
    doctor: 'Dr. Suman Nag',
    status: 'pending',
    issuedTime: '09:25 AM',
    items: [
      { name: 'Tab. Telmisartan 40mg', dosage: '40mg', frequency: 'OD (Morning)', days: 30, pricePerUnit: 12, quantity: 30 },
      { name: 'Tab. Atorvastatin 10mg', dosage: '10mg', frequency: 'HS (Night)', days: 30, pricePerUnit: 28, quantity: 30 },
      { name: 'Tab. Aspirin 75mg', dosage: '75mg', frequency: 'OD (Afternoon)', days: 30, pricePerUnit: 2, quantity: 30 },
    ],
  },
  {
    id: 'RX-2026-042',
    patient: 'Ramesh Verma',
    patientPhone: '94••• ••876',
    doctor: 'Dr. O.P. Nag',
    status: 'pending',
    issuedTime: '10:02 AM',
    items: [
      { name: 'Tab. Metformin 500mg', dosage: '500mg', frequency: 'BID (Before meals)', days: 30, pricePerUnit: 3, quantity: 60 },
      { name: 'Insulin Glargine 100u/ml (Vial)', dosage: '10u SC', frequency: 'Once daily (Before bed)', days: 30, pricePerUnit: 450, quantity: 1 },
    ],
  },
  {
    id: 'RX-2026-043',
    patient: 'Kavita Singh',
    patientPhone: '97••• ••045',
    doctor: 'Dr. Suman Nag',
    status: 'pending',
    issuedTime: '10:18 AM',
    items: [
      { name: 'Salbutamol Inhaler 200mcg', dosage: '200mcg', frequency: 'BDS (As needed)', days: 30, pricePerUnit: 280, quantity: 2 },
      { name: 'Tab. Prednisolone 10mg', dosage: '10mg', frequency: 'Tapering dose over 7 days', days: 7, pricePerUnit: 2, quantity: 21 },
    ],
  },
  {
    id: 'RX-2026-038',
    patient: 'Mohan Gupta',
    patientPhone: '90••• ••332',
    doctor: 'Dr. O.P. Nag',
    status: 'dispensed',
    issuedTime: '08:40 AM',
    items: [
      { name: 'Tab. Amlodipine 5mg', dosage: '5mg', frequency: 'OD', days: 30, pricePerUnit: 4, quantity: 30 },
      { name: 'Tab. Metoprolol 25mg', dosage: '25mg', frequency: 'BID', days: 30, pricePerUnit: 6, quantity: 60 },
    ],
  },
]

const INITIAL_STOCK: StockRow[] = [
  { id: 's1', medicine: 'Tab. Telmisartan 40mg', batch: 'TL-40-0924', expiry: '2027-09-15', stock: 240, reorderPoint: 50, pricePerUnit: 12, status: 'in_stock' },
  { id: 's2', medicine: 'Tab. Atorvastatin 10mg', batch: 'AT-10-0824', expiry: '2027-08-22', stock: 120, reorderPoint: 40, pricePerUnit: 28, status: 'in_stock' },
  { id: 's3', medicine: 'Tab. Metformin 500mg', batch: 'MF-500-1223', expiry: '2027-12-01', stock: 38, reorderPoint: 100, pricePerUnit: 3, status: 'critical' },
  { id: 's4', medicine: 'Insulin Glargine 100u/ml', batch: 'IG-100-1124', expiry: '2026-08-10', stock: 18, reorderPoint: 15, pricePerUnit: 450, status: 'low_stock' },
  { id: 's5', medicine: 'Salbutamol Inhaler 200mcg', batch: 'SB-200-0624', expiry: '2026-11-30', stock: 12, reorderPoint: 10, pricePerUnit: 280, status: 'low_stock' },
  { id: 's6', medicine: 'Tab. Aspirin 75mg', batch: 'AS-75-1024', expiry: '2028-02-05', stock: 450, reorderPoint: 100, pricePerUnit: 2, status: 'in_stock' },
  { id: 's7', medicine: 'Tab. Prednisolone 10mg', batch: 'PD-10-0525', expiry: '2027-03-18', stock: 28, reorderPoint: 30, pricePerUnit: 2, status: 'low_stock' },
]

const REORDERED: Set<string> = new Set()

export default function PharmacyPanel() {
  const [tab, setTab] = useState('queue')
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(INITIAL_RX)
  const [stock, setStock] = useState<StockRow[]>(INITIAL_STOCK)
  const [dispensedReceipt, setDispensedReceipt] = useState<Prescription | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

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
    setPrescriptions((prev) =>
      prev.map((p) => (p.id === rx.id ? { ...p, status: 'dispensed' as const } : p))
    )
    setDispensedReceipt(rx)

    // deduct stock
    setStock((prev) =>
      prev.map((s) => {
        const matchedItem = rx.items.find((i) => s.medicine.includes(i.name.split(' ')[0]) || i.name.includes(s.medicine.split(' ')[1] || ''))
        if (matchedItem) {
          const newStock = Math.max(0, s.stock - matchedItem.quantity)
          const status: StockRow['status'] = newStock <= s.reorderPoint * 0.5 ? 'critical' : newStock <= s.reorderPoint ? 'low_stock' : 'in_stock'
          return { ...s, stock: newStock, status }
        }
        return s
      })
    )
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
                  {filteredStock.map((row) => (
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
                        {row.status !== 'in_stock' ? (
                          <button
                            onClick={() => {
                              setStock((prev) =>
                                prev.map((s) =>
                                  s.id === row.id
                                    ? { ...s, stock: s.stock + 100, status: 'in_stock' as const }
                                    : s
                                )
                              )
                            }}
                            className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-full hover:bg-teal-100 transition flex items-center gap-1"
                          >
                            <RefreshCwIcon size={12} /> Restock +100
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  )
}
