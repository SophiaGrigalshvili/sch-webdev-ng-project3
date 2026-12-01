export interface IRegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface IRegisterResponce {
  token: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginResponse {
  accessToken: string;
  refreshToken: string;
  isVerified: boolean;
}

export interface IVerifyMailRequest {
  email: string | null;
  code: string;
}

export interface IResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface IRefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  isVerified: boolean;
}

export interface ILoginMetaDataResp {
  data: ILoginResponse;
  meta: {};
}
