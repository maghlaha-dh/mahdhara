import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../api/axios'

const paiementsInit = [
  { id: 1, parent: 'Fatima Mint Ahmed', montant: 500,  type: 'FRAIS',  date: '2026-04-18', statut: 'PAYE'       },
  { id: 2, parent: 'Mohamed Teslem',    montant: 1000, type: 'SADAQA', date: '2026-04-17', statut: 'PAYE'       },
  { id: 3, parent: 'Aminata Ba',        montant: 500,  type: 'FRAIS',  date: '2026-04-16', statut: 'EN_ATTENTE' },
  { id: 4, parent: 'Omar Diallo',       montant: 750,  type: 'FRAIS',  date: '2026-04-15', statut: 'PAYE'       },
  { id: 5, parent: 'Fatima Mint Ahmed', montant: 200,  type: 'SADAQA', date: '2026-04-14', statut: 'EN_ATTENTE' },
  { id: 6, parent: 'Mohamed Teslem',    montant: 500,  type: 'FRAIS',  date: '2026-04-13', statut: 'REFUSE'     },
]

export default function Finances() {
  const [paiements, setPaiements] = useState(paiementsInit)
  const [filtre, setFiltre]       = useState('TOUS')

  useEffect(() => {
    async function charger() {
      try {
        const res = await api.get('/api/gerant/paiements/')
        if (res.data) setPaiements(res.data)
      } catch {}
    }
    charger()
  }, [])

  const totalFrais  = paiements.filter(p => p.type === 'FRAIS'  && p.statut === 'PAYE').reduce((s, p) => s + p.montant, 0)
  const totalSadaqa = paiements.filter(p => p.type === 'SADAQA' && p.statut === 'PAYE').reduce((s, p) => s + p.montant, 0)
  const enAttente   = paiements.filter(p => p.statut === 'EN_ATTENTE').reduce((s, p) => s + p.montant, 0)

  const pieData = [
    { name: 'الرسوم',  value: totalFrais  },
    { name: 'الصدقة',  value: totalSadaqa },
  ]

  const affiche = paiements.filter(p =>
    filtre === 'TOUS' || p.statut === filtre
  )

  function badgeStatut(statut) {
    switch (statut) {
      case 'PAYE':        return 'bg-green-50 text-green-700'
      case 'EN_ATTENTE':  return 'bg-orange-50 text-orange-700'
      case 'REFUSE':      return 'bg-red-50 text-red-700'
      default:            return 'bg-gray-50 text-gray-700'
    }
  }

  function labelStatut(statut) {
    switch (statut) {
      case 'PAYE':       return 'مدفوع'
      case 'EN_ATTENTE': return 'في الانتظار'
      case 'REFUSE':     return 'مرفوض'
      default:           return statut
    }
  }

  return (
    <div className="p-6" dir="rtl">

      {/* ── Header ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">المالية</h1>
        <p className="text-gray-500 text-sm mt-1">إدارة المدفوعات والصدقات</p>
      </div>

      {/* ── بطاقات ملخص ── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">💵</span>
            <span className="text-green-600 text-xs bg-green-50 px-2 py-1 rounded-full">مدفوع</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{totalFrais} MRU</p>
          <p className="text-gray-500 text-xs mt-1">إجمالي الرسوم</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl">🤲</span>
            <span className="text-blue-600 text-xs bg-blue-50 px-2 py-1 rounded-full">مدفوع</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{totalSadaqa} MRU</p>
          <p className="text-gray-500 text-xs mt-1">إجمالي الصدقات</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl">⏳</span>
            <span className="text-orange-600 text-xs bg-orange-50 px-2 py-1 rounded-full">معلق</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{enAttente} MRU</p>
          <p className="text-gray-500 text-xs mt-1">في الانتظار</p>
        </div>
      </div>

      {/* ── رسم بياني دائري ── */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">توزيع المدفوعات</h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              dataKey="value"
            >
              <Cell fill="#1B5E20" />
              <Cell fill="#F9A825" />
            </Pie>
            <Tooltip formatter={(val) => `${val} MRU`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* ── فلتر ── */}
      <div className="flex gap-2 mb-4">
        {[
          { val: 'TOUS',       label: 'الكل'         },
          { val: 'PAYE',       label: 'مدفوع'        },
          { val: 'EN_ATTENTE', label: 'في الانتظار'  },
          { val: 'REFUSE',     label: 'مرفوض'        },
        ].map(f => (
          <button
            key={f.val}
            onClick={() => setFiltre(f.val)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
            style={filtre === f.val
              ? { background: '#1B5E20', color: 'white' }
              : { background: '#f3f4f6', color: '#6b7280' }
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── جدول المدفوعات ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">ولي الأمر</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">المبلغ</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">النوع</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">التاريخ</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {affiche.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                      {p.parent.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{p.parent}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm font-bold text-gray-800">
                  {p.montant} MRU
                </td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium
                    ${p.type === 'FRAIS'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-purple-50 text-purple-700'}`}
                  >
                    {p.type === 'FRAIS' ? 'رسوم' : 'صدقة'}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">{p.date}</td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${badgeStatut(p.statut)}`}>
                    {labelStatut(p.statut)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}