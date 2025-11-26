import { useNavigate } from 'react-router-dom'
import { Server, Wifi, WifiOff } from 'lucide-react'

export default function DeviceCard({ device }) {
  const navigate = useNavigate()
  const isOnline = device.status === 'online'

  return (
    <div
      onClick={() => navigate(`/devices/${encodeURIComponent(device.instance)}`)}
      className="bg-gray-800 rounded-xl p-5 border border-gray-700 hover:border-emerald-500/50 
                 cursor-pointer transition-all hover:shadow-lg hover:shadow-emerald-500/10"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg ${isOnline ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
          <Server className={`w-6 h-6 ${isOnline ? 'text-emerald-400' : 'text-red-400'}`} />
        </div>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium
          ${isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}
        >
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </div>

      <h3 className="font-semibold text-lg mb-1 truncate">{device.name}</h3>
      <p className="text-sm text-gray-400">{device.ip}</p>
      
      {device.lastScrape && (
        <p className="text-xs text-gray-500 mt-3">
          Last seen: {new Date(device.lastScrape).toLocaleString()}
        </p>
      )}
    </div>
  )
}
