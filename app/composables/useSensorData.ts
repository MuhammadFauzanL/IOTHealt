import { createClient } from '@supabase/supabase-js'

export interface SensorReading {
  id: number
  created_at: string
  temperature: number
  humidity: number
  water_weight_ml: number
  hydration_status: number
}

const temperature = ref<number | null>(null)
const humidity = ref<number | null>(null)
const waterMl = ref<number | null>(null)
const hydrationStatus = ref<number | null>(null)

const isConnected = ref(false)
const hasData = ref(false)
const isStale = ref(false)
const lastUpdated = ref<Date | null>(null)
const connectionError = ref<string | null>(null)

const STALE_MS = 5 * 60 * 1_000

let _initialized = false
let _staleTimer: ReturnType<typeof setInterval> | null = null

function applyRow(row: SensorReading) {
  temperature.value = row.temperature
  humidity.value = row.humidity
  waterMl.value = row.water_weight_ml
  hydrationStatus.value = row.hydration_status
  lastUpdated.value = new Date(row.created_at)
  hasData.value = true
  isStale.value = false
}

function checkStale() {
  if (!lastUpdated.value) {
    isStale.value = false
    return
  }
  isStale.value = Date.now() - lastUpdated.value.getTime() > STALE_MS
}

export function useSensorData() {
  const config = useRuntimeConfig()

  if (import.meta.client && !_initialized) {
    _initialized = true

    onMounted(async () => {
      connectionError.value = null

      const url = config.public.supabaseUrl as string
      const key = config.public.supabaseAnonKey as string

      if (!url || !key) {
        connectionError.value = 'ERR_CONFIG_MISSING'
        return
      }

      try {
        const supabase = createClient(url, key)

        const { data, error } = await supabase
          .from('sensor_data')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        if (data && !error) {
          applyRow(data as SensorReading)
          checkStale()
        } else if (error && error.code !== 'PGRST116') {
          connectionError.value = 'ERR_FETCH_INITIAL'
          console.error('[System] Error syncing initial IoT data:', error.message)
        }

        supabase
          .channel('sensor_data_realtime')
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'sensor_data' },
            (payload: { new: SensorReading }) => {
              applyRow(payload.new)
            },
          )
          .subscribe((status) => {
            isConnected.value = status === 'SUBSCRIBED'
            if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              connectionError.value = 'ERR_REALTIME_DOWN'
              console.error(`[System] Realtime connection dropped. Status: ${status}`)
            } else if (status === 'SUBSCRIBED') {
              connectionError.value = null
            }
          })

        _staleTimer = setInterval(checkStale, 60_000)

      } catch (err: any) {
        connectionError.value = 'ERR_CLIENT_INIT'
        console.error('[System] Unable to initialize database client:', err?.message)
        isConnected.value = false
      }
    })
  }

  return {
    temperature,
    humidity,
    waterMl,
    hydrationStatus,
    isConnected,
    hasData,
    isStale,
    lastUpdated,
    connectionError,
  }
}
