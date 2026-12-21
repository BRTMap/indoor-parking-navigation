import request from "@/api/request"

export function getSearchTerms(projectId = "") {
  return request(`/map-nav/atom/projects/${projectId}/search-terms`)
}
