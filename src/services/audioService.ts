export class AudioEngine {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private noise: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  start(type: string) {
    this.init();
    if (!this.ctx) return;
    this.stop();

    this.gain = this.ctx.createGain();
    this.gain.gain.value = 0; // Start silent
    this.gain.connect(this.ctx.destination);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.connect(this.gain);

    if (type === 'brake' || type === 'noise') {
      // White noise for braking/hissing
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noise = this.ctx.createBufferSource();
      this.noise.buffer = buffer;
      this.noise.loop = true;
      
      this.filter.type = 'bandpass';
      this.filter.frequency.value = type === 'brake' ? 2000 : 1000;
      this.filter.Q.value = 0.5;
      
      this.noise.connect(this.filter);
      this.noise.start();
    } else {
      // Oscillator for engine, collision, pulse
      this.osc = this.ctx.createOscillator();
      
      if (type === 'engine') {
        this.osc.type = 'sawtooth';
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 150;
        this.osc.frequency.value = 30;
      } else if (type === 'collision') {
        this.osc.type = 'square';
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 300;
        this.osc.frequency.value = 60;
      } else {
        // pulse / default
        this.osc.type = 'sine';
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 400;
        this.osc.frequency.value = 80;
      }
      
      this.osc.connect(this.filter);
      this.osc.start();
    }
  }

  update(intensity: number, type: string) {
    if (!this.gain || !this.ctx) return;
    
    // Smooth volume change, clamp to avoid blowing out speakers
    const safeIntensity = Math.max(0, Math.min(1, intensity));
    
    // Use setTargetAtTime for smooth transitions without clicking
    this.gain.gain.setTargetAtTime(safeIntensity * 0.5, this.ctx.currentTime, 0.03);

    // Modulate frequency/filter based on intensity for realism
    if (this.osc && this.filter) {
      if (type === 'engine') {
        this.osc.frequency.setTargetAtTime(30 + safeIntensity * 50, this.ctx.currentTime, 0.03);
        this.filter.frequency.setTargetAtTime(150 + safeIntensity * 200, this.ctx.currentTime, 0.03);
      } else if (type === 'collision') {
        this.osc.frequency.setTargetAtTime(40 + safeIntensity * 100, this.ctx.currentTime, 0.02);
        this.filter.frequency.setTargetAtTime(200 + safeIntensity * 800, this.ctx.currentTime, 0.02);
      } else {
        this.osc.frequency.setTargetAtTime(80 + safeIntensity * 20, this.ctx.currentTime, 0.03);
      }
    } else if (this.noise && this.filter) {
      if (type === 'brake') {
        this.filter.frequency.setTargetAtTime(1000 + safeIntensity * 2000, this.ctx.currentTime, 0.03);
      }
    }
  }

  stop() {
    if (this.osc) {
      try { this.osc.stop(); } catch(e) {}
      this.osc.disconnect();
      this.osc = null;
    }
    if (this.noise) {
      try { this.noise.stop(); } catch(e) {}
      this.noise.disconnect();
      this.noise = null;
    }
    if (this.gain) {
      this.gain.disconnect();
      this.gain = null;
    }
    if (this.filter) {
      this.filter.disconnect();
      this.filter = null;
    }
  }
}

export const audioEngine = new AudioEngine();
