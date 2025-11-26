import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getTrafficErrors } from '../../api'
import ChartContainer from '../ChartContainer'

export default function ErrorChart({ instance, duration = '1h' }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getTrafficErrors(instance, { duration, step: '300s' })
        if (res.data.success) {
          const errIn = res.data.data.errorsIn[0]?.values || []
          const errOut = res.data.data.errorsOut[0]?.values || []
          const discIn = res.data.data.discardsIn[0]?.values || []
          const discOut = res.data.data.discardsOut[0]?.values || []
          const formatted = errIn.map((p, i) => ({
            time: new Date(p.timestamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            errIn: Math.round(p.value),
            errOut: Math.round(errOut[i]?.value || 0),
            discIn: Math.round(discIn[i]?.value || 0),
            discOut: Math.round(discOut[i]?.value || 0),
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
    <ChartContainer title="Errors & Discards" loading={loading} error={error}>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} />
          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
          <Legend />
          <Bar dataKey="errIn" fill="#EF4444" name="Errors In" />
          <Bar dataKey="errOut" fill="#F97316" name="Errors Out" />
          <Bar dataKey="discIn" fill="#A855F7" name="Discards In" />
          <Bar dataKey="discOut" fill="#EC4899" name="Discards Out" />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
