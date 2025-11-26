import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Server, Wifi, WifiOff, Clock, Cpu, HardDrive, Thermometer, Info } from 'lucide-react'
import { getDevice, getSystemOverview, getDeviceInterfaces } from '../api'
import StatsCard from '../components/cards/StatsCard'
import TimeRangeSelector from '../components/TimeRangeSelector'
import TrafficChart from '../components/charts/TrafficChart'
import PacketChart from '../components/charts/PacketChart'
import BandwidthChart from '../components/charts/BandwidthChart'
import ErrorChart from '../components/charts/ErrorChart'
import CpuChart from '../components/charts/CpuChart'
import MemoryChart from '../components/charts/MemoryChart'
import TemperatureChart from '../components/charts/TemperatureChart'

export default function DeviceDetail() {
  const { instance } = useParams()
  const navigate = useNavigate()
  const decodedInstance = decodeURIComponent(instance)
  
  const [device, setDevice] = useState(null)
  const [overview, setOverview] = useState(null)
  const [interfaces, setInterfaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [duration, setDuration] = useState('1h')
  const [activeTab, setActiveTab] = useState('traffic')

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [devRes, overRes, ifRes] = await Promise.all([
          getDevice(decodedInstance),
          getSystemOverview(decodedInstance),
          getDeviceInterfaces(decodedInstance)
        ])
        if (devRes.data.success) setDevice(devRes.data.data)
        if (overRes.data.success) setOverview(overRes.data.data)
        if (ifRes.data.success) setInterfaces(ifRes.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
    const id = setInterval(fetchData, 60000)
    return () => clearInterval(id)
  }, [decodedInstance])

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    return `${days}d ${hours}h ${mins}m`
  }

  if (loading && !device) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  const isOnline = device?.status === 'online'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/devices')} className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{device?.name || decodedInstance}</h1>
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium
                ${isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            <p className="text-gray-400">{device?.ip} • {device?.description || 'No description'}</p>
          </div>
        </div>
        <TimeRangeSelector value={duration} onChange={setDuration} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="CPU" value={overview?.cpu?.toFixed(1) || '0'} unit="%" icon={Cpu} color="amber" />
        <StatsCard title="Memory" value={overview?.memory?.toFixed(1) || '0'} unit="%" icon={HardDrive} color="purple" />
        <StatsCard title="Uptime" value={formatUptime(overview?.uptime || 0)} icon={Clock} color="blue" />
        <StatsCard title="Interfaces" value={interfaces.filter(i => i.operStatus === 'up').length} unit={`/ ${interfaces.length}`} icon={Server} color="emerald" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-700 pb-2">
        {[
          { id: 'traffic', label: 'Traffic Status', icon: Activity },
          { id: 'system', label: 'System Metrics', icon: Cpu },
          { id: 'interfaces', label: 'Interfaces', icon: Server },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.id ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-400 hover:bg-gray-800'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'traffic' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TrafficChart instance={decodedInstance} duration={duration} />
          <PacketChart instance={decodedInstance} duration={duration} />
          <BandwidthChart instance={decodedInstance} duration={duration} />
          <ErrorChart instance={decodedInstance} duration={duration} />
        </div>
      )}

      {activeTab === 'system' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CpuChart instance={decodedInstance} duration={duration} />
          <MemoryChart instance={decodedInstance} duration={duration} />
          <TemperatureChart instance={decodedInstance} duration={duration} />
          {/* System Info Card */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-emerald-400" />
              System Information
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Name</span>
                <span>{device?.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">IP Address</span>
                <span>{device?.ip}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Uptime</span>
                <span>{formatUptime(overview?.uptime || 0)}</span>
              </div>
              <div className="py-2">
                <span className="text-gray-400 block mb-2">Description</span>
                <span className="text-sm">{device?.description || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'interfaces' && (
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="text-left p-4 font-medium">Interface</th>
                <th className="text-left p-4 font-medium">Name</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">Speed</th>
              </tr>
            </thead>
            <tbody>
              {interfaces.map((iface, idx) => (
                <tr key={iface.ifIndex} className={idx % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'}>
                  <td className="p-4">{iface.ifDescr || `Interface ${iface.ifIndex}`}</td>
                  <td className="p-4 text-gray-400">{iface.ifName || iface.ifAlias || '-'}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium
                      ${iface.operStatus === 'up' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${iface.operStatus === 'up' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                      {iface.operStatus}
                    </span>
                  </td>
                  <td className="p-4 text-gray-400">{iface.speed ? `${iface.speed} Mbps` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// Import Activity for tabs (add at top of DeviceDetail)
import { Activity } from 'lucide-react'
