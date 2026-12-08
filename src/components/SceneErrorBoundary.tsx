import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-0 flex flex-col items-center justify-center bg-[#111210] px-6 text-center">
          <div className="max-w-md border-l-2 border-[#c48b4b] pl-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#c48b4b]">
              Architectural Study
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal text-[#f2efe9]">
              3D Viewport Unavailable
            </h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#b8b3a8]">
              Hardware-accelerated WebGL is unavailable on this device. You can continue reviewing
              STRATA&apos;s architectural portfolio, structural sequences, and studio commission
              brief below.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
