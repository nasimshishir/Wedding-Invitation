"use client";

import { createContext, useContext } from "react";

export const InvitationMotionContext = createContext(false);

export function useInvitationReducedMotion() {
  return useContext(InvitationMotionContext);
}
