<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

const selector = '[data-reveal]'
const hiddenClasses = ['motion-safe:translate-y-12', 'motion-safe:opacity-0']
const transitionClasses = [
  'motion-safe:transition-[opacity,translate]',
  'motion-safe:duration-[900ms]',
  'motion-safe:ease-gratto-reveal',
]
const animationDuration = 900
const observed = new Set<HTMLElement>()
const cleanupTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>()
let motionQuery: MediaQueryList | null = null
let observer: IntersectionObserver | null = null

function finishReveal(target: HTMLElement) {
  const timer = cleanupTimers.get(target)

  if (timer)
    clearTimeout(timer)
  cleanupTimers.delete(target)
  target.classList.remove(...transitionClasses)
  target.removeEventListener('transitionend', onTransitionEnd)
}

function onTransitionEnd(event: TransitionEvent) {
  const target = event.currentTarget as HTMLElement

  if (event.target === target && (event.propertyName === 'opacity' || event.propertyName === 'translate'))
    finishReveal(target)
}

function reveal(target: HTMLElement) {
  if (target.dataset.revealState !== 'pending')
    return

  target.dataset.revealState = 'visible'
  requestAnimationFrame(() => {
    target.classList.remove(...hiddenClasses)
  })

  target.addEventListener('transitionend', onTransitionEnd)
  cleanupTimers.set(target, setTimeout(finishReveal, animationDuration + 100, target))
}

function prepare(target: HTMLElement) {
  if (target.dataset.revealState)
    return

  target.dataset.revealState = 'pending'
  target.classList.add(...transitionClasses, ...hiddenClasses)
}

function clearTargets() {
  observer?.disconnect()
  observer = null
  observed.forEach((target) => {
    finishReveal(target)
    target.classList.remove(...hiddenClasses)
    delete target.dataset.revealState
  })

  observed.clear()
}

function setup() {
  clearTargets()

  if (motionQuery?.matches)
    return

  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.15)
        return

      const target = entry.target as HTMLElement

      reveal(target)
      observer?.unobserve(target)
      observed.delete(target)
    })
  }, { threshold: 0.15 })

  document.querySelectorAll<HTMLElement>(selector).forEach((target) => {
    if (target.dataset.revealState)
      return
    if (target.getBoundingClientRect().top < window.innerHeight) {
      target.dataset.revealState = 'visible'

      return
    }

    prepare(target)
    observer?.observe(target)
    observed.add(target)
  })
}

function onMotionChange() {
  setup()
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  setup()
  motionQuery.addEventListener('change', onMotionChange)
})

onBeforeUnmount(() => {
  motionQuery?.removeEventListener('change', onMotionChange)
  clearTargets()
})
</script>
