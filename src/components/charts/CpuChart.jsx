import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getCpu } from '../../api'
import ChartContainer from '../ChartContainer'

export default function CpuChart({ instance, duration = '1h' }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getCpu(instance, { duration, step: '60s' })
        if (res.data.success) {
          const avgData = res.data.data.cpuAverage[0]?.values || []
          const formatted = avgData.map((p) => ({
            time: new Date(p.timestamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            cpu: parseFloat(p.value.toFixed(1))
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
    <ChartContainer title="CPU Utilization (%)" loading={loading} error={error}>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} formatter={(v) => `${v}%`} />
          <Line type="monotone" dataKey="cpu" stroke="#F59E0B" strokeWidth={2} dot={false} name="CPU %" />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
