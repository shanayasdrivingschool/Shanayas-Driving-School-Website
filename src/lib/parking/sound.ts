/** Original non-musical engine/impact effects. Created only after the sound toggle is used. */
export class ParkingSound {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private engine: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private enabled = false;
  private nextBeep = 0;

  async enable(enabled: boolean): Promise<boolean> {
    this.enabled = enabled;
    if (!enabled) { this.silence(); return false; }
    try {
      if (!this.context) {
        const Context = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Context) { this.enabled = false; return false; }
        this.context = new Context();
        this.master = this.context.createGain(); this.master.gain.value = 0.22;
        this.master.connect(this.context.destination);
        this.engine = this.context.createOscillator(); this.engine.type = 'triangle';
        this.engineGain = this.context.createGain(); this.engineGain.gain.value = 0;
        const filter = this.context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 180;
        this.engine.connect(filter); filter.connect(this.engineGain); this.engineGain.connect(this.master);
        this.engine.start();
      }
      await this.context.resume();
      return this.enabled;
    } catch { this.enabled = false; return false; }
  }
  update(speed: number, throttle: boolean, quiet: boolean) {
    if (!this.context || !this.engine || !this.engineGain) return;
    const t = this.context.currentTime;
    this.master?.gain.setTargetAtTime(this.enabled && !quiet ? 0.22 : 0, t, 0.025);
    this.engine.frequency.setTargetAtTime(43 + Math.abs(speed) * 19 + (throttle ? 8 : 0), t, 0.08);
    this.engineGain.gain.setTargetAtTime(this.enabled && !quiet ? 0.09 + (throttle ? 0.05 : 0) : 0, t, 0.04);
  }
  impact(strength: number) {
    const c = this.context;
    if (!this.enabled || !c || !this.master || c.state !== 'running') return;
    const now = c.currentTime, duration = 0.16 + strength * 0.12;
    const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * duration), c.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / channel.length, 2);
    const noise = c.createBufferSource(); noise.buffer = buffer;
    const filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 650 + strength * 900;
    const gain = c.createGain(); gain.gain.setValueAtTime(0.22 + strength * 0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter); filter.connect(gain); gain.connect(this.master);
    noise.onended = () => { noise.disconnect(); filter.disconnect(); gain.disconnect(); };
    noise.start(now); noise.stop(now + duration);
    const thud = c.createOscillator(), thudGain = c.createGain(); thud.type = 'sine';
    thud.frequency.setValueAtTime(95, now); thud.frequency.exponentialRampToValueAtTime(36, now + duration);
    thudGain.gain.setValueAtTime(0.25 + strength * 0.4, now); thudGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    thud.connect(thudGain); thudGain.connect(this.master);
    thud.onended = () => { thud.disconnect(); thudGain.disconnect(); };
    thud.start(now); thud.stop(now + duration);
  }
  sensor(distance: number) {
    const c=this.context;
    if(!this.enabled || !c || !this.master || c.state!=='running' || distance>1.5 || c.currentTime<this.nextBeep)return;
    const period=distance<.3?.09:distance<.6?.18:distance<1?.38:.7;
    const duration=distance<.3?.1:.075, now=c.currentTime;
    this.nextBeep=now+period;
    const tone=c.createOscillator(), gain=c.createGain();tone.frequency.value=780;
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.13,now+.008);
    gain.gain.setValueAtTime(.13,now+duration-.015);gain.gain.linearRampToValueAtTime(0,now+duration);
    tone.connect(gain);gain.connect(this.master);tone.onended=()=>{tone.disconnect();gain.disconnect();};
    tone.start(now);tone.stop(now+duration);
  }
  silence() {
    if (!this.context || !this.engineGain) return;
    this.engineGain.gain.cancelScheduledValues(this.context.currentTime);
    this.engineGain.gain.setValueAtTime(0, this.context.currentTime);
    this.master?.gain.cancelScheduledValues(this.context.currentTime);
    this.master?.gain.setValueAtTime(0, this.context.currentTime);
  }
  dispose() {
    this.enabled = false;
    if (this.context) void this.context.close().catch(() => undefined);
    this.context = null; this.master = null; this.engine = null; this.engineGain = null;
  }
}
