import { Loader2 } from 'lucide-react'

export default function ChartContainer({ title, children, loading, error, className = '' }) {
  return (
    <div className={`bg-gray-800 rounded-xl p-6 border border-gray-700 ${className}`}>
      <h3 className="font-semibold mb-4">{title}</h3>
      
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      ) : error ? (
        <div className="h-64 flex items-center justify-center text-red-400">
          Error: {error}
        </div>
      ) : (
        children
      )}
    </div>
  )
}
