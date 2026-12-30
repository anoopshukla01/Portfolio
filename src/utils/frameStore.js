// Shared frame event bus to coordinate background and foreground subject canvases
class FrameStore {
  constructor() {
    this.activeSet = 'desktop';
    this.currentIndex = 0;
    this.currentFrame = null;
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    if (this.currentFrame) {
      listener(this.currentFrame, this.currentIndex, this.activeSet);
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  setFrame(frame, index, set) {
    this.currentFrame = frame;
    this.currentIndex = index;
    this.activeSet = set;
    this.listeners.forEach((listener) => {
      try {
        listener(frame, index, set);
      } catch (err) {
        console.error('FrameStore listener error:', err);
      }
    });
  }
}

export const frameStore = new FrameStore(); 
