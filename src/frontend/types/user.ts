export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin";
}

export interface AuthStatus {
  authenticated: boolean;
  user?: User;
}
