
import { renderWithProviders } from '../../../test/utils'
import NavTree from '../components/NavTree.vue' // adjust path
import { describe, it, beforeAll, expect } from 'vitest'
import { screen } from '@testing-library/vue'
import { server } from '@/test/testServer'
import { navTreeHandlers } from '../mocks/navTree.handler'

describe('NavTree.vue', () => {
  beforeAll(() => {
      server.use(...navTreeHandlers) // add feature mocks just for this suite
  })
    
  it('renders assets and their labels', async () => {
    // simulate a parent v-model providing the selected collection
    const selectedData = { collectionId: '21', name: 'Collection X' }

    const { findByText } = renderWithProviders(NavTree, {
      props: { selectedData }  // works with defineModel in SFC as prop in tests
    })

    // waits for row content rendered
    await screen.findByText('Collection X')

  })
})
