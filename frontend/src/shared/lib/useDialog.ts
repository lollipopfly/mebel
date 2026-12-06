import type { Ref } from 'vue'
import { computed, ref } from 'vue'

const states = new Map<string, Ref<boolean>>()

function stateFor(name: string): Ref<boolean> {
  const existing = states.get(name)

  if (existing)
    return existing

  const state = ref(false)

  states.set(name, state)

  return state
}

export function useDialog(name: string) {
  const state = stateFor(name)
  const isOpen = computed({
    get: () => state.value,
    set: (value: boolean) => {
      state.value = value
    },
  })

  return {
    isOpen,
    show: () => {
      state.value = true
    },
    hide: () => {
      state.value = false
    },
    toggle: () => {
      state.value = !state.value
    },
  }
}
