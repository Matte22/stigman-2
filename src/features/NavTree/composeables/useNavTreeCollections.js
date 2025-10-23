import { ref, inject, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import config from '../../../config'

export function useNavTreeCollections () {
  const oidcWorker = inject('worker')

  const collectionsQuery = useQuery({
    queryKey: ['collections'],
    queryFn: async () => {
      const response = await fetch(`${config.apiBase}/collections`, {
        headers: { Authorization: `Bearer ${oidcWorker?.token}` }
      })
      if (!response.ok) throw new Error(`Collections ${response.status} ${response.statusText}`)
      return response.json()
    },
  })

  const nodes = computed(() => {
    if (!collectionsQuery.data?.value) return []
    const collections = collectionsQuery.data.value
   
  const collectionChildren = collections.map(col => ({
    key: String(col.collectionId),
    component: String(col.collectionId),
    label: col.name,
    data: col,
    icon: 'icon-collection'
  }))
  const createNewChild = {
    key: 'NewCollectionAction',
    label: 'Create New Collection…',
    component: 'CollectionView',
    data: { type: 'new', italic: true },
    icon: 'icon-add'
  };

  return [
    {
      key: 'AppManagement',
      label: 'App Management',
      data: {},
      icon: 'icon-app-management',
      children: [
        {
          key: 'CollectionManage',
          component: 'CollectionManage',
          label: 'Collections',
          data: {},
          icon: 'icon-collection' 
        },
        {
          key: 'UsersManage',
          component: 'UsersManage',
          label: 'Users',
          data: {},
          icon: 'icon-user' 
        },
        {
          key: 'UserGroupManage',
          component: 'UserGroupManage',
          label: 'User Groups',
          data: {},
          icon: 'icon-user-group' 
        },
        {
          key: 'StigManage',
          component: 'StigManage',
          label: 'STIG Benchmarks',
          data: {},
          icon: 'icon-green-shield' 
        },
        {
          key: 'ServiceJobs',
          component: 'ServiceJobs',
          label: 'Service Jobs',
          data: {},
          icon: 'icon-wrench' 
        },
        {
          key: 'AppInfo',
          component: 'AppInfo',
          label: 'Application Info',
          data: {},
          icon: 'icon-info-circle' 
        },
        {
          key: 'ExportImportManage',
          component: 'ExportImportManage',
          label: 'Export/Import Data',
          data: {},
          icon: 'icon-database' 
        }
      ]
    },
    {
      key: 'Collections',
      label: 'Collections',
      data: { type: 'root' },
      icon: 'icon-collection-color',
      children: [createNewChild, ...collectionChildren] 
    },
    {
      key: 'Stig',
      label: 'STIG Library',
      data: {},
      icon: 'icon-stig-library',
      children: [
        {
          key: 'StigAE',
          component: 'StigAE',
          label: 'A-E',
          data: {},
          icon: 'icon-folder'
        },
        {
          key: 'StigFM',
          component: 'StigFM',
          label: 'F-M',
          data: {},
          icon: 'icon-folder' 
        },
        {
          key: 'StigNV',
          component: 'StigNV',
          label: 'N-V',
          data: {},
          icon: 'icon-folder' 
        },
        {
          key: 'StigWZ',
          component: 'StigWZ',
          label: 'W-Z',
          data: {},
          icon: 'icon-folder' 
        }
      ]
    },
    {
      key: 'Settings',
      label: 'Display Settings',
      data: {},
      icon: 'icon-app-management',
      children: [
        {
          key: 'WhatsNew',
          component: 'WhatsNew',
          label: "What's New",
          data: {},
          icon: 'icon-green-shield'
        },
        {
          key: 'ThemeSettings',
          component: 'ThemeSettings',
          label: 'Theme Settings',
          data: {},
          icon: 'icon-moon'
        }
      ]
    }
  ]
  })
  const loading = computed(() => collectionsQuery.isFetching?.value)
  const error = computed(() => collectionsQuery.error?.value)

  return {
    nodes,
    loading,
    error,
    collectionsQuery,
  }
}
