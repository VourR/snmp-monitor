import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getTemperature } from '../../api'
import ChartContainer from '../ChartContainer'

export default function TemperatureChart({ instance, duration = '1h' }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getTemperature(instance, { duration, step: '300s' })
        if (res.data.success && res.data.data.length > 0) {
          const sensors = res.data.data
          const firstSensor = sensors[0]?.values || []
          const formatted = firstSensor.map((p, i) => {
            const point = { time: new Date(p.timestamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }
            sensors.forEach((sensor, idx) => {
              point[`sensor${idx}`] = sensor.values[i]?.value || 0
            })
            return point
          })
          setData({ formatted, sensorCount: sensors.length })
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

  const colors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6']

  return (
    <ChartContainer title="Temperature Sensors (°C)" loading={loading} error={error}>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data.formatted || []}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} tickFormatter={(v) => `${v}°C`} />
          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} formatter={(v) => `${v}°C`} />
          <Legend />
          {Array.from({ length: data.sensorCount || 0 }).map((_, i) => (
            <Line key={i} type="monotone" dataKey={`sensor${i}`} stroke={colors[i % colors.length]} strokeWidth={2} dot={false} name={`Sensor ${i + 1}`} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}