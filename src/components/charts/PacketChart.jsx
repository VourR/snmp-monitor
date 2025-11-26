import { useState, useEffect } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getTrafficPackets } from '../../api'
import ChartContainer from '../ChartContainer'

export default function PacketChart({ instance, duration = '1h' }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getTrafficPackets(instance, { duration, step: '60s' })
        if (res.data.success) {
          const inData = res.data.data.packetsIn[0]?.values || []
          const outData = res.data.data.packetsOut[0]?.values || []
          const formatted = inData.map((p, i) => ({
            time: new Date(p.timestamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            in: Math.round(p.value),
            out: Math.round(outData[i]?.value || 0)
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
    <ChartContainer title="Packets In/Out" loading={loading} error={error}>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} />
          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
          <Legend />
          <Area type="monotone" dataKey="in" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.3} name="Packets In" />
          <Area type="monotone" dataKey="out" stroke="#EC4899" fill="#EC4899" fillOpacity={0.3} name="Packets Out" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
