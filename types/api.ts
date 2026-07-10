// Shared response shapes for the Restful-Booker-Platform API, used to type
// response.json() calls in tests rather than leaving them as implicit `any`
// (caught by @typescript-eslint/no-unsafe-assignment - see eslint.config.mjs).

export interface Room {
  roomid: number;
  roomName: string;
  type: string;
  accessible: boolean;
  roomPrice: number;
  features: string[];
  image: string;
  description: string;
}

export interface RoomsResponse {
  rooms: Room[];
}

export interface AuthLoginResponse {
  token: string;
}
