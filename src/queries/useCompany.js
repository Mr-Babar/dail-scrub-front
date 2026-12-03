import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPublicConfig } from '../api/config'
import * as companyApi from '../api/company'
import { DEFAULT_LOGO, assetUrl, initialsOf, readStoredBrand, storeBrand } from '../utils/brand'
import { queryKeys } from './queryKeys'

// Company brand (name, logo, favicon, color). Set by the Company Admin in the app.
// Starts from the copy kept in the browser (no flash), then checks the server.
export function useCompany() {
  const { data } = useQuery({
    queryKey: queryKeys.config,
    queryFn: async ({ signal }) => {
      const config = await getPublicConfig(signal)
      storeBrand(config)
      return config
    },
    initialData: readStoredBrand,
    initialDataUpdatedAt: 0, // always check the server once
    staleTime: 5 * 60 * 1000,
    gcTime: Infinity,
  })
  const name = data?.company_name ?? ''
  const logoUrl = assetUrl(data?.logo_url)
  return {
    name,
    initials: initialsOf(name),
    logoUrl,
    logoSrc: logoUrl ?? DEFAULT_LOGO, // uploaded logo, or the designed default
    faviconUrl: assetUrl(data?.favicon_url),
    primaryColor: data?.primary_color,
  }
}

export function useCompanySettings() {
  return useQuery({
    queryKey: queryKeys.companySettings,
    queryFn: ({ signal }) => companyApi.getCompanySettings(signal),
  })
}

export function useUpdateCompanySettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: companyApi.updateCompanySettings,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.companySettings, data)
      // the whole app (sidebar, tab title, favicon, colors) picks up the new brand
      return queryClient.invalidateQueries({ queryKey: queryKeys.config })
    },
  })
}
