export interface User {
  username: string
  email: string
  password: string
  profileImage?: string
}

export interface AuthTokens {
  token: string
  refreshToken: string
}
