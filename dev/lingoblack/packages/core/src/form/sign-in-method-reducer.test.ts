import { describe, expect, it } from "vitest"

import {
  idleSignInMethod,
  signInMethodReducer,
  startSignInMethod,
  type SignInMethodEvent,
  type SignInMethodState,
} from "./sign-in-method-reducer"

const working: SignInMethodState = { status: "working", method: "passkey" }
const failed: SignInMethodState = {
  status: "failed",
  method: "google",
  code: "access_denied",
}

describe("startSignInMethod", () => {
  it("starts idle", () => {
    expect(startSignInMethod(undefined)).toEqual(idleSignInMethod)
  })

  it("starts with Google's refusal from the URL", () => {
    expect(startSignInMethod("signup_disabled")).toEqual({
      status: "failed",
      method: "google",
      code: "signup_disabled",
    })
  })
})

describe("signInMethodReducer", () => {
  const started: SignInMethodEvent = { type: "STARTED", method: "google" }

  it.each([
    ["idle", idleSignInMethod],
    ["failed", failed],
  ])("starts a method from %s", (_label, state) => {
    expect(signInMethodReducer(state, started)).toEqual({
      status: "working",
      method: "google",
    })
  })

  it("starts nothing while one is out", () => {
    expect(signInMethodReducer(working, started)).toBe(working)
  })

  it("fails the method that was out, with its code", () => {
    expect(
      signInMethodReducer(working, { type: "FAILED", code: "AUTH_CANCELLED" })
    ).toEqual({ status: "failed", method: "passkey", code: "AUTH_CANCELLED" })
  })

  it.each([
    ["idle", idleSignInMethod],
    ["failed", failed],
  ])("ignores a failure from %s, with nothing out", (_label, state) => {
    expect(signInMethodReducer(state, { type: "FAILED", code: "X" })).toBe(
      state
    )
  })

  it.each([
    ["idle", idleSignInMethod],
    ["working", working],
    ["failed", failed],
  ])("stays put on success from %s", (_label, state) => {
    expect(signInMethodReducer(state, { type: "SUCCEEDED" })).toBe(state)
  })

  it.each(["PASSKEY_NOT_FOUND", "AUTHENTICATION_FAILED"])(
    "shows an autofill passkey the API refused: %s",
    (code) => {
      expect(
        signInMethodReducer(failed, { type: "AUTOFILL_REFUSED", code })
      ).toEqual({ status: "failed", method: "passkey", code })
    }
  )

  it.each(["ERROR_CEREMONY_ABORTED", "AUTH_CANCELLED", "TOO_MANY_REQUESTS"])(
    "stays quiet when autofill ends with no passkey picked: %s",
    (code) => {
      expect(
        signInMethodReducer(idleSignInMethod, {
          type: "AUTOFILL_REFUSED",
          code,
        })
      ).toBe(idleSignInMethod)
    }
  )

  it("leaves a running sign-in to report its own result", () => {
    expect(
      signInMethodReducer(working, {
        type: "AUTOFILL_REFUSED",
        code: "PASSKEY_NOT_FOUND",
      })
    ).toBe(working)
  })
})
