import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../api/axios'

const chartData = [
  { mois: 'يناير', hizb: 45 },
  { mois: 'فبراير', hizb: 62 },
  { mois: 'مارس',  hizb: 58 },
  { mois: 'أبريل', hizb: 80 },
  { mois: 'مايو',  hizb: 75 },
  { mois: 'يونيو', hizb: 90 },
]

const activitesInit = [
  { nom: 'أبوبكر الصديق',   action: 'الإجازة',              temps: 'منذ ساعة',    type: 'success' },
  { nom: 'محمد مصطفى',     action: 'أتم سورة البقرة كاملة', temps: 'منذ ساعتين',  type: 'success' },
  { nom: 'فاطمة الزهراء',  action: 'مراجعة سورة آل عمران',  temps: 'منذ 3 ساعات', type: 'info'    },
  { nom: 'عبدالله المؤمن', action: 'تم تسجيل الدروس',        temps: 'منذ 4 ساعات', type: 'info'    },
  { nom: 'أبوهريرة',       action: 'دفع الرسوم الدراسية',   temps: 'منذ 5 ساعات', type: 'warning' },
]

const enseignantsEnAttenteInit = [
  { id: 9,  nom: 'سلمى المعلمين', date: '2024-02-24' },
  { id: 10, nom: 'محمد المعلمين', date: '2024-02-24' },
]

export default function Dashboard() {
  const nom     = localStorage.getItem('user_nom') || 'المدير'
  const [stats, setStats]   = useState({
    nb_eleves: 250, nb_enseignants: 13,
    hizb_termines: 600, revenus: 200,
  })
  const [activites,           setActivites]           = useState(activitesInit)
  const [enseignantsEnAttente, setEnseignantsEnAttente] = useState(enseignantsEnAttenteInit)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    chargerDonnees()
  }, [])

  async function chargerDonnees() {
    try {
      const res = await api.get('/api/gerant/dashboard/')
      if (res.data) setStats(res.data)
    } catch {
      // garde les données fictives si API pas encore prête
    }
    try {
      const res = await api.get('/api/gerant/enseignants/?statut=en_attente')
      if (res.data) setEnseignantsEnAttente(res.data)
    } catch {}
  }

  async function valider(id) {
    setLoading(true)
    try {
      await api.put(`/api/gerant/enseignants/${id}/valider/`, { valide: true })
      setEnseignantsEnAttente(prev => prev.filter(e => e.id !== id))
    } catch {
      setEnseignantsEnAttente(prev => prev.filter(e => e.id !== id))
    } finally {
      setLoading(false)
    }
  }

  async function rejeter(id) {
    setLoading(true)
    try {
      await api.put(`/api/gerant/enseignants/${id}/valider/`, { valide: false })
      setEnseignantsEnAttente(prev => prev.filter(e => e.id !== id))
    } catch {
      setEnseignantsEnAttente(prev => prev.filter(e => e.id !== id))
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      valeur: stats.nb_eleves,
      label:  'إجمالي الطلاب',
      icon:   '👨‍🎓',
      bg:     'bg-green-500',
      trend:  '+12%',
    },
    {
      valeur: stats.nb_enseignants,
      label:  'إجمالي المعلمين',
      icon:   '👨‍🏫',
      bg:     'bg-teal-500',
      trend:  '+2',
    },
    {
      valeur: stats.hizb_termines,
      label:  'الأحزاب المكتملة',
      icon:   '📖',
      bg:     'bg-green-600',
      trend:  '+45',
    },
    {
      valeur: `${stats.revenus} MRU`,
      label:  'الإيرادات الشهرية (الأوقية)',
      icon:   '💰',
      bg:     'bg-orange-400',
      trend:  '+8%',
    },
  ]

  return (
    <div className="p-6 space-y-6" dir="rtl">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">مرحباً</h1>
        <div className="flex items-center gap-3">
          <button className="relative p-2 text-gray-500 hover:text-gray-700">
            <span className="text-xl">🔔</span>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">
            {nom.charAt(0)}
          </div>
        </div>
      </div>

        <h2 className="text-xl font-semibold text-gray-700">
        مرحباً، {localStorage.getItem('user_nom') || 'المدير'} 👋
        </h2>
      {/* ── Stat Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        {statCards.map((card, i) => (
          <div key={i}
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center text-lg`}>
                {card.icon}
              </span>
              <span className="text-green-600 text-xs font-semibold bg-green-50 px-2 py-1 rounded-full">
                ↑ {card.trend}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{card.valeur}</p>
            <p className="text-gray-500 text-xs mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* ── Graphique ──────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">
          تقدم محضرة القرآن الشهري
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="mois"
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="hizb" fill="#1B5E20" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Activités récentes ─────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">النشاط الأخير</h3>
        <div className="space-y-3">
          {activites.map((a, i) => (
            <div key={i}
              className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white
                  ${a.type === 'success' ? 'bg-green-500'
                  : a.type === 'warning' ? 'bg-orange-400'
                  : 'bg-blue-500'}`}
                >
                  {a.nom.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">{a.nom}</p>
                  <p className="text-xs text-gray-400">{a.action}</p>
                </div>
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-400">{a.temps}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full
                  ${a.type === 'success' ? 'bg-green-50 text-green-600'
                  : a.type === 'warning' ? 'bg-orange-50 text-orange-600'
                  : 'bg-blue-50 text-blue-600'}`}
                >
                  {a.type === 'success' ? 'إنجاز'
                   : a.type === 'warning' ? 'دفع'
                   : 'نشاط'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Enseignants en attente ─────────────────────────── */}
      {enseignantsEnAttente.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 text-sm">
            طلبات المعلمين المعلقة
          </h3>
          <div className="space-y-3">
            {enseignantsEnAttente.map((e) => (
              <div key={e.id}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                    {e.nom.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{e.nom}</p>
                    <p className="text-xs text-gray-400">{e.date}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => valider(e.id)}
                    disabled={loading}
                    className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-all font-medium"
                  >
                    قبول
                  </button>
                  <button
                    onClick={() => rejeter(e.id)}
                    disabled={loading}
                    className="px-3 py-1.5 bg-red-50 text-red-600 text-xs rounded-lg hover:bg-red-100 transition-all font-medium border border-red-200"
                  >
                    رفض
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}