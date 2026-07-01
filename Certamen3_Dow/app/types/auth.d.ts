import type { usuario } from "./usuario";

declare module "#auth-utils" {
  interface User extends Usuario {}
}
