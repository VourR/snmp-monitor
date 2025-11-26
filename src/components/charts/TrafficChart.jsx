import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getTrafficBytes } from '../../api'
import ChartContainer from '../ChartContainer'

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B/s'
  const k = 1024
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export default function TrafficChart({ instance, duration = '1h' }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getTrafficBytes(instance, { duration, step: '60s' })
        if (res.data.success) {
          const inData = res.data.data.trafficIn[0]?.values || []
          const outData = res.data.data.trafficOut[0]?.values || []
          const formatted = inData.map((p, i) => ({
            time: new Date(p.timestamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            in: p.value,
            out: outData[i]?.value || 0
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
    <ChartContainer title="Traffic In/Out (Bytes)" loading={loading} error={error}>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} tickFormatter={formatBytes} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
            formatter={(val) => formatBytes(val)}
          />
          <Legend />
          <Line type="monotone" dataKey="in" stroke="#10B981" strokeWidth={2} dot={false} name="Traffic In" />
          <Line type="monotone" dataKey="out" stroke="#3B82F6" strokeWidth={2} dot={false} name="Traffic Out" />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
