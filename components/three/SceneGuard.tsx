"use client";

import { Component, type ReactNode } from "react";

/** If the 3D scene fails (a file that will not load, a lost GPU), show the still instead of breaking the page. */
export default class SceneGuard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
