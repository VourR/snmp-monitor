import { useState, useEffect, useCallback } from 'react'

export function useApi(apiFn, deps = [], options = {}) {
  const { autoFetch = true, interval = null } = options
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await apiFn()
      if (res.data.success) {
        setData(res.data.data)
      } else {
        setError(res.data.error || 'Unknown error')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => {
    if (autoFetch) fetch()
  }, [fetch, autoFetch])

  useEffect(() => {
    if (!interval) return
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { data, loading, error, refetch: fetch }
}

export function useChartData(apiFn, deps = [], options = {}) {
  const { duration = '1h', step = '60s', interval = 60000 } = options
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      const res = await apiFn({ duration, step })
      if (res.data.success) {
        setData(res.data.data)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [...deps, duration, step])

  useEffect(() => { fetch() }, [fetch])

  useEffect(() => {
    if (!interval) return
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { data, loading, error, refetch: fetch }
}