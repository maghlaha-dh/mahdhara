import { useState, useEffect } from 'react'
import api from '../api/axios'

const elevesInit = [
  { id: 1, nom: 'أحمد ولد سيدي',    enseignant: 'أحمد ولد محمد',   hizb: 'البقرة — حزب 3',   progression: 65, derniere_session: 'اليوم'       },
  { id: 2, nom: 'فاطمة بنت عمر',    enseignant: 'محمد ولد أحمد',   hizb: 'آل عمران — حزب 6', progression: 82, derniere_session: 'أمس'         },
  { id: 3, nom: 'إبراهيم ولد محمد', enseignant: 'أحمد ولد محمد',   hizb: 'الفاتحة — حزب 1',  progression: 30, derniere_session: 'منذ يومين'   },
  { id: 4, nom: 'مريم بنت أحمد',    enseignant: 'محمد الأمين',     hizb: 'النساء — حزب 4',   progression: 50, derniere_session: 'اليوم'       },
  { id: 5, nom: 'يوسف ولد إبراهيم', enseignant: 'محمد الحافظ',     hizb: 'الأنفال — حزب 10', progression: 91, derniere_session: 'اليوم'       },
  { id: 6, nom: 'خديجة بنت محمد',   enseignant: 'النعمة',          hizb: 'البقرة — حزب 2',   progression: 45, derniere_session: 'منذ 3 أيام'  },
]

export default function Eleves() {
  const [eleves, setEleves]       = useState(elevesInit)
  const [recherche, setRecherche] = useState('')
  const [filtre, setFiltre]       = useState('TOUS')

  useEffect(() => {
    async function charger() {
      try {
        const res = await api.get('/api/gerant/eleves/')
        if (res.data) setEleves(res.data)
      } catch {}
    }
    charger()
  }, [])

  const affiche = eleves.filter(e => {
    const matchRecherche = e.nom.includes(recherche) ||
                           e.enseignant?.includes(recherche)
    const matchFiltre =
      filtre === 'TOUS'    ? true :
      filtre === 'AVANCE'  ? e.progression >= 75 :
      filtre === 'MOYEN'   ? e.progression >= 40 && e.progression < 75 :
                             e.progression < 40
    return matchRecherche && matchFiltre
  })

  function couleurProgression(p) {
    if (p >= 75) return '#16a34a'
    if (p >= 40) return '#d97706'
    return '#dc2626'
  }

  return (
    <div className="p-6" dir="rtl">

      {/* ── Header ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">الطلاب</h1>
        <p className="text-gray-500 text-sm mt-1">{eleves.length} طالب مسجل</p>
      </div>

      {/* ── إحصاءات سريعة ── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'إجمالي الطلاب', val: eleves.length,                                    color: '#1B5E20' },
          { label: 'تقدم ممتاز',    val: eleves.filter(e => e.progression >= 75).length,   color: '#7c3aed' },
          { label: 'يحتاج متابعة',  val: eleves.filter(e => e.progression < 40).length,   color: '#dc2626' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.val}</p>
            <p className="text-gray-500 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── بحث وفلتر ── */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="ابحث عن طالب أو معلم..."
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 outline-none text-right text-sm focus:border-green-500"
        />
        <select
          value={filtre}
          onChange={e => setFiltre(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-gray-200 outline-none text-sm"
        >
          <option value="TOUS">الكل</option>
          <option value="AVANCE">متقدم (+75%)</option>
          <option value="MOYEN">متوسط (40-75%)</option>
          <option value="FAIBLE">يحتاج دعم (-40%)</option>
        </select>
      </div>

      {/* ── جدول الطلاب ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الطالب</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">المعلم</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الحزب الحالي</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">التقدم</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">آخر جلسة</th>
            </tr>
          </thead>
          <tbody>
            {affiche.map((e, i) => (
              <tr key={e.id}
                className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: '#1B5E20' }}
                    >
                      {e.nom.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-800 text-sm">{e.nom}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{e.enseignant}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{e.hizb}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${e.progression}%`,
                          background: couleurProgression(e.progression)
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold w-10"
                      style={{ color: couleurProgression(e.progression) }}
                    >
                      {e.progression}%
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">{e.derniere_session}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}