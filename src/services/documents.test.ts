import { message } from 'antd'
import { expect, it, vi } from 'vitest'
import axiosInstance from '@/integrations/axios/axios-instance'
import { documentsService } from '@/services'

it('stays quiet when loading documents fails, because it repeats while a PDF is processing', async () => {
  const toast = vi.spyOn(message, 'open')
  vi.spyOn(axiosInstance, 'get').mockRejectedValue(new Error('down'))
  await expect(documentsService.getDocuments()).rejects.toThrow('down')
  await expect(documentsService.getDocument('d1')).rejects.toThrow('down')
  expect(toast).not.toHaveBeenCalled()
})
