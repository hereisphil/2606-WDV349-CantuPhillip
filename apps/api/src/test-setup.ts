import { beforeEach } from "vitest"

import { stubBreachedPasswords } from "./lib/test-breach-list"

beforeEach(() => {
  stubBreachedPasswords()
})
