
import { useState, useEffect } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getBandwidth } from '../../api'
import ChartContainer from '../ChartContainer'

export default function BandwidthChart({ instance, duration = '1h' }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getBandwidth(instance, { duration, step: '60s' })
        if (res.data.success) {
          const inData = res.data.data.utilizationIn[0]?.values || []
          const outData = res.data.data.utilizationOut[0]?.values || []
          const formatted = inData.map((p, i) => ({
            time: new Date(p.timestamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            in: Math.min(parseFloat(p.value.toFixed(2)), 100),
            out: Math.min(parseFloat((outData[i]?.value || 0).toFixed(2)), 100)
          }))
          setData(formatted)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetch()
    const id = setInterval(fetch, 60000)
    return () => clearInterval(id)
  }, [instance, duration])

  return (
    <ChartContainer title="Bandwidth Utilization (%)" loading={loading} error={error}>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} formatter={(v) => `${v}%`} />
          <Legend />
          <Area type="monotone" dataKey="in" stroke="#10B981" fill="#10B981" fillOpacity={0.4} name="In %" />
          <Area type="monotone" dataKey="out" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.4} name="Out %" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
