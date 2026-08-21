import { useState } from 'react'
import { loadStore, saveStore, type Store } from '../storage/store'
export function useStore() {
  const [store, setStore] = useState<Store>(() => loadStore())
  const update = (fn: (s: Store)=> Store) => {
    setStore(prev => {
      const next = fn(structuredClone(prev))
      saveStore(next)
      return next
    })
  }
  return { store, update, setStore }
}
