export class SoundManager {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private musicGain: GainNode | null = null;
    private isMuted: boolean = false;
    private musicInterval: number | null = null;
  
    constructor() {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 0.5; // Overall volume

        this.musicGain = this.ctx.createGain();
        this.musicGain.connect(this.masterGain);
        this.musicGain.gain.value = 0.3; // Background music lower
      } catch (e) {
        console.error('Web Audio API not supported', e);
      }
    }
  
    private ensureContext() {
       if (this.ctx?.state === 'suspended') {
          this.ctx.resume();
       }
    }

    private createReverb(duration: number = 2, decay: number = 2.0, reverse: boolean = false) {
        if (!this.ctx) return null;
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.ctx.createBuffer(2, length, sampleRate);
        const impulseL = impulse.getChannelData(0);
        const impulseR = impulse.getChannelData(1);
        
        for (let i = 0; i < length; i++) {
            const n = reverse ? length - i : i;
            impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
            impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
        }
        
        const convolver = this.ctx.createConvolver();
        convolver.buffer = impulse;
        return convolver;
    }
  
    public playMove() {
      if (this.isMuted || !this.ctx || !this.masterGain) return;
      this.ensureContext();
  
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
  
      osc.connect(gain);
      gain.connect(this.masterGain);
  
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    }
  
    public playEat() {
      if (this.isMuted || !this.ctx || !this.masterGain) return;
      this.ensureContext();
  
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      // Chime sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1000, this.ctx.currentTime + 0.1);
  
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
  
      osc.connect(gain);
      gain.connect(this.masterGain);
  
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    }
  
    public playCrash() {
      if (this.isMuted || !this.ctx || !this.masterGain) return;
      this.ensureContext();
  
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(20, this.ctx.currentTime + 0.5);
  
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
  
      osc.connect(gain);
      gain.connect(this.masterGain);
  
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    }
    
    // Rhythmic Game Music (Synthwave style)
    public startBackgroundMusic() {
        if (this.isMuted || !this.ctx || !this.musicGain || this.musicInterval) return;
        this.ensureContext();

        let step = 0;
        const notes = [65.41, 65.41, 77.78, 87.31, 98.00, 87.31, 77.78, 58.27]; // C Eb F G F Eb Bb
        
        const playBeat = () => {
             if(!this.ctx || !this.musicGain) return;
             const osc = this.ctx.createOscillator();
             const gain = this.ctx.createGain();
             
             // Bass sequence
             const freq = notes[step % notes.length];
             step++;

             osc.type = 'sawtooth'; // Gritty sound
             osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
             
             // Low pass filter for "muffled" bass sound
             const filter = this.ctx.createBiquadFilter();
             filter.type = 'lowpass';
             filter.frequency.setValueAtTime(400, this.ctx.currentTime);

             const now = this.ctx.currentTime;
             const duration = 0.2; // Fast 16th notes
             
             gain.gain.setValueAtTime(0.3, now);
             gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
             
             osc.connect(filter);
             filter.connect(gain);
             gain.connect(this.musicGain);
             
             osc.start(now);
             osc.stop(now + duration);

             // Add a high hat tick every other beat
             if (step % 2 === 0) {
                 const hatOsc = this.ctx.createOscillator();
                 const hatGain = this.ctx.createGain();
                 hatOsc.type = 'square';
                 // High pitch noise simulation
                 hatOsc.frequency.setValueAtTime(Math.random() * 3000 + 4000, now);
                 hatGain.gain.setValueAtTime(0.05, now);
                 hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                 
                 hatOsc.connect(hatGain);
                 hatGain.connect(this.musicGain);
                 hatOsc.start(now);
                 hatOsc.stop(now + 0.05);
             }
        }

        playBeat(); 
        this.musicInterval = window.setInterval(playBeat, 250); // 120 beats per minute approx (250ms per 8th note)
    }

    public stopBackgroundMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    }

    public toggleMute() {
        this.isMuted = !this.isMuted;
        if(this.isMuted) this.stopBackgroundMusic();
        else this.startBackgroundMusic();
    }
  }
  
  export const soundManager = new SoundManager();
