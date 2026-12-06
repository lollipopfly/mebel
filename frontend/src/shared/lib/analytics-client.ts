import { track } from './analytics'

const appWindow = window as Window & {
  __mebelAnalyticsBound?: boolean
  ym?: (...args: unknown[]) => void
}

if (!appWindow.__mebelAnalyticsBound) {
  appWindow.__mebelAnalyticsBound = true
  let previousUrl = location.href
  let trackedUrl: string | null = null

  const onPageLoad = () => {
    const currentUrl = location.href

    if (trackedUrl === currentUrl)
      return
    const metrikaId = Number(import.meta.env.PUBLIC_METRIKA_ID || 0)

    if (
      currentUrl !== previousUrl
      && import.meta.env.PROD
      && import.meta.env.PUBLIC_ANALYTICS_ENABLED === 'true'
      && metrikaId
      && appWindow.ym
    ) {
      appWindow.ym(metrikaId, 'hit', currentUrl, {
        title: document.title,
        referer: previousUrl,
      })
    }
    previousUrl = currentUrl
    trackedUrl = currentUrl
    const project = document.querySelector<HTMLElement>('[data-project-id]')

    if (project) {
      track('project_view', {
        project_id: Number(project.dataset.projectId),
      })
    }
  }

  document.addEventListener('astro:page-load', onPageLoad)
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null
    const cta = target?.closest<HTMLElement>('[data-analytics="project_calculate_click"]')

    if (cta) {
      const projectId = cta.dataset.projectId || cta.dataset.projectAnalyticsId

      track('project_calculate_click', {
        project_id: Number(projectId),
        cta_placement: cta.dataset.ctaPlacement || 'project_detail',
      })
    }
  })

  onPageLoad()
}
