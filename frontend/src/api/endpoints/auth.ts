import { apiRequest } from '@/api/client'
import type {
  LoginRequest,
  RefreshTokenLoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '@/types/api'

export const authApi = {
  register(body: RegisterRequest) {
    return apiRequest<RegisterResponse>('/AuthEndPoint/register', {
      method: 'POST',
      body,
      auth: false,
    })
  },

  login(body: LoginRequest) {
    return apiRequest<RefreshTokenLoginResponse>(
      '/RefreshTokenEndpoint/login',
      {
        method: 'POST',
        body,
        auth: false,
      },
    )
  },

  revoke(refreshToken: string) {
    return apiRequest<void>('/RefreshTokenEndpoint/revoke', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    })
  },
}
