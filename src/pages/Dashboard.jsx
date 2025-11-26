import { useState, useEffect } from 'react'
import { Activity, Server, Wifi, WifiOff, TrendingUp, TrendingDown } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { getDevices, getTrafficBytes } from '../api'
import StatsCard from '../components/cards/StatsCard'
import ChartContainer from '../components/ChartContainer'
import TimeRangeSelector from '../components/TimeRangeSelector'

export default function Dashboard() {
  const [devices, setDevices] = useState([])
  const [trafficData, setTrafficData] = useState([])
  const [loading, setLoading] = useState(true)
  const [duration, setDuration] = useState('1h')
  const [stats, setStats] = useState({ total: 0, online: 0, offline: 0, avgIn: 0, avgOut: 0 })

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const res = await getDevices()
        if (res.data.success) {
          const devs = res.data.data
          setDevices(devs)
          const online = devs.filter(d => d.status === 'online').length
          setStats(s => ({ ...s, total: devs.length, online, offline: devs.length - online }))
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchDevices()
    const id = setInterval(fetchDevices, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const fetchTraffic = async () => {
      if (devices.length === 0) return
      setLoading(true)
      try {
        // Ambil traffic dari semua device online, aggregate
        const onlineDevices = devices.filter(d => d.status === 'online').slice(0, 5)
        const allData = await Promise.all(
          onlineDevices.map(d => getTrafficBytes(d.instance, { duration, step: '60s' }).catch(() => null))
        )
        
        // Aggregate data
        const aggregated = {}
        let totalIn = 0, totalOut = 0, count = 0
        
        allData.forEach(res => {
          if (!res?.data?.success) return
          const inVals = res.data.data.trafficIn[0]?.values || []
          const outVals = res.data.data.trafficOut[0]?.values || []
          
          inVals.forEach((p, i) => {
            const key = p.timestamp
            if (!aggregated[key]) aggregated[key] = { time: key, in: 0, out: 0 }
            aggregated[key].in += p.value
            aggregated[key].out += outVals[i]?.value || 0
          })
          
          inVals.forEach(p => { totalIn += p.value; count++ })
          outVals.forEach(p => { totalOut += p.value })
        })
        
        const formatted = Object.values(aggregated)
          .sort((a, b) => a.time - b.time)
          .map(p => ({
            time: new Date(p.time * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            in: p.in,
            out: p.out
          }))
        
        setTrafficData(formatted)
        setStats(s => ({
          ...s,
          avgIn: count > 0 ? totalIn / count : 0,
          avgOut: count > 0 ? totalOut / count : 0
        }))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchTraffic()
    const id = setInterval(fetchTraffic, 60000)
    return () => clearInterval(id)
  }, [devices, duration])

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B/s'
    const k = 1024
    const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-400">Monitoring overview jaringan</p>
        </div>
        <TimeRangeSelector value={duration} onChange={setDuration} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Perangkat" value={stats.total} icon={Server} color="blue" />
        <StatsCard title="Online" value={stats.online} icon={Wifi} color="emerald" />
        <StatsCard title="Offline" value={stats.offline} icon={WifiOff} color="red" />
        <StatsCard title="Avg Traffic In" value={formatBytes(stats.avgIn)} icon={TrendingDown} color="purple" />
      </div>

      {/* Main Traffic Chart */}
      <ChartContainer title="Total Network Traffic (Aggregated)" loading={loading} className="col-span-2">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={trafficData}>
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

      {/* Device Status Summary */}
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="font-semibold mb-4">Status Perangkat</h3>
        <div className="space-y-3">
          {devices.slice(0, 6).map(device => (
            <div key={device.instance} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${device.status === 'online' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                <span className="font-medium">{device.name}</span>
                <span className="text-sm text-gray-400">{device.ip}</span>
              </div>
              <span className={`text-sm ${device.status === 'online' ? 'text-emerald-400' : 'text-red-400'}`}>
                {device.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
