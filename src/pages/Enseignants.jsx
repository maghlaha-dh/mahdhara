import { useState, useEffect } from 'react'
import api from '../api/axios'

const enseignantsInit = [
  { id: 7,  nom: 'أحمد ولد محمد',   telephone: '20000001', nb_eleves: 12, statut: 'ACTIF',      score: 88 },
  { id: 8,  nom: 'محمد ولد أحمد',   telephone: '20000002', nb_eleves: 10, statut: 'ACTIF',      score: 92 },
  { id: 9,  nom: 'عبدالله ولد إبراهيم', telephone: '20000003', nb_eleves: 0, statut: 'EN_ATTENTE', score: 75 },
  { id: 10, nom: 'محمد الأمين',      telephone: '20000004', nb_eleves: 14, statut: 'ACTIF',      score: 95 },
  { id: 11, nom: 'بداه',             telephone: '20000005', nb_eleves: 8,  statut: 'ACTIF',      score: 80 },
  { id: 12, nom: 'سيدي محمد',        telephone: '20000006', nb_eleves: 0,  statut: 'EN_ATTENTE', score: 71 },
  { id: 13, nom: 'النعمة',           telephone: '20000007', nb_eleves: 9,  statut: 'ACTIF',      score: 85 },
  { id: 14, nom: 'محمد الحافظ',      telephone: '20000008', nb_eleves: 11, statut: 'ACTIF',      score: 90 },
]

export default function Enseignants() {
  const [enseignants, setEnseignants] = useState(enseignantsInit)
  const [recherche, setRecherche]     = useState('')
  const [filtre, setFiltre]           = useState('TOUS')
  const [loading, setLoading]         = useState(false)
  const [motifRejet, setMotifRejet]   = useState('')
  const [showRejet, setShowRejet]     = useState(null)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    try {
      const res = await api.get('/api/gerant/enseignants/')
      if (res.data) setEnseignants(res.data)
    } catch {}
  }

  async function valider(id) {
    setLoading(true)
    try {
      await api.put(`/api/gerant/enseignants/${id}/valider/`, { valide: true })
    } catch {}
    setEnseignants(prev =>
      prev.map(e => e.id === id ? { ...e, statut: 'ACTIF' } : e)
    )
    setLoading(false)
  }

  async function rejeter(id) {
    setLoading(true)
    try {
      await api.put(`/api/gerant/enseignants/${id}/valider/`,
        { valide: false, motif: motifRejet })
    } catch {}
    setEnseignants(prev => prev.filter(e => e.id !== id))
    setShowRejet(null)
    setMotifRejet('')
    setLoading(false)
  }

  const filtres = [
    { val: 'TOUS',       label: 'الكل'         },
    { val: 'ACTIF',      label: 'نشط'          },
    { val: 'EN_ATTENTE', label: 'في الانتظار'  },
  ]

  const affiche = enseignants.filter(e => {
    const matchRecherche = e.nom.includes(recherche) ||
                           e.telephone.includes(recherche)
    const matchFiltre    = filtre === 'TOUS' || e.statut === filtre
    return matchRecherche && matchFiltre
  })

  return (
    <div className="p-6" dir="rtl">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">المعلمون</h1>
          <p className="text-gray-500 text-sm mt-1">
            {enseignants.length} معلم · {enseignants.filter(e => e.statut === 'EN_ATTENTE').length} في الانتظار
          </p>
        </div>
      </div>

      {/* ── بحث وفلتر ── */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="ابحث عن معلم..."
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 outline-none text-right text-sm focus:border-green-500"
        />
        <div className="flex gap-2">
          {filtres.map(f => (
            <button
              key={f.val}
              onClick={() => setFiltre(f.val)}
              className="px-3 py-2 rounded-xl text-xs font-medium transition-all"
              style={filtre === f.val
                ? { background: '#1B5E20', color: 'white' }
                : { background: '#f3f4f6', color: '#6b7280' }
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── قائمة المعلمين ── */}
      <div className="grid grid-cols-1 gap-4">
        {affiche.map(e => (
          <div key={e.id}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between">

              {/* معلومات المعلم */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                  style={{ background: e.statut === 'ACTIF' ? '#1B5E20' : '#F9A825' }}
                >
                  {e.nom.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-800">{e.nom}</p>
                  <p className="text-gray-500 text-sm">+222 {e.telephone}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500">
                      👨‍🎓 {e.nb_eleves} طالب
                    </span>
                    <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                      ⭐ {e.score}%
                    </span>
                  </div>
                </div>
              </div>

              {/* الحالة والأزرار */}
              <div className="flex items-center gap-3">
                <span className={`text-xs px-3 py-1 rounded-full font-medium
                  ${e.statut === 'ACTIF'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-orange-50 text-orange-700'}`}
                >
                  {e.statut === 'ACTIF' ? 'نشط' : 'في الانتظار'}
                </span>

                {e.statut === 'EN_ATTENTE' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => valider(e.id)}
                      disabled={loading}
                      className="px-4 py-2 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
                      style={{ background: '#1B5E20' }}
                    >
                      قبول ✓
                    </button>
                    <button
                      onClick={() => setShowRejet(e.id)}
                      disabled={loading}
                      className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                      style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3' }}
                    >
                      رفض ✗
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── نافذة الرفض ── */}
      {showRejet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-80 shadow-2xl" dir="rtl">
            <h3 className="font-bold text-gray-800 mb-4">سبب الرفض</h3>
            <textarea
              value={motifRejet}
              onChange={e => setMotifRejet(e.target.value)}
              placeholder="اكتب سبب الرفض..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none mb-4 resize-none"
              rows={3}
            />
            <div className="flex gap-3">
              <button
                onClick={() => rejeter(showRejet)}
                className="flex-1 py-2 rounded-xl text-white text-sm font-medium"
                style={{ background: '#e11d48' }}
              >
                تأكيد الرفض
              </button>
              <button
                onClick={() => { setShowRejet(null); setMotifRejet('') }}
                className="flex-1 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-600"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}