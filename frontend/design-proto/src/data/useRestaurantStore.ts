import { useSyncExternalStore } from 'react'
import { restaurantStore } from './store'

export function useRestaurantStore() {
  return useSyncExternalStore(restaurantStore.subscribe, restaurantStore.getSnapshot)
}
