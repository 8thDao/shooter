export class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.5; // Master Volume
        this.masterGain.connect(this.ctx.destination);
    }

    resume() {
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playShoot() {
        this.resume();
        const t = this.ctx.currentTime;

        // 1. KICK (Sub-bass impact)
        const kickOsc = this.ctx.createOscillator();
        kickOsc.frequency.setValueAtTime(150, t);
        kickOsc.frequency.exponentialRampToValueAtTime(0.01, t + 0.2);
        const kickEnv = this.ctx.createGain();
        kickEnv.gain.setValueAtTime(0.8, t);
        kickEnv.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
        kickOsc.connect(kickEnv);
        kickEnv.connect(this.masterGain);
        kickOsc.start(t); kickOsc.stop(t + 0.2);

        // 2. BODY (Mid-range blast)
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(1000, t);
        noiseFilter.frequency.linearRampToValueAtTime(100, t + 0.15);

        const noiseEnv = this.ctx.createGain();
        noiseEnv.gain.setValueAtTime(0.5, t);
        noiseEnv.gain.exponentialRampToValueAtTime(0.01, t + 0.15);

        noise.connect(noiseFilter); noiseFilter.connect(noiseEnv);
        noiseEnv.connect(this.masterGain);
        noise.start(t);

        // 3. CRACK (High-end snap)
        const crackBufSize = this.ctx.sampleRate * 0.05;
        const crackBuf = this.ctx.createBuffer(1, crackBufSize, this.ctx.sampleRate);
        const crackData = crackBuf.getChannelData(0);
        for (let i = 0; i < crackBufSize; i++) crackData[i] = Math.random() * 2 - 1;

        const crack = this.ctx.createBufferSource();
        crack.buffer = crackBuf;
        const crackFilter = this.ctx.createBiquadFilter();
        crackFilter.type = 'highpass';
        crackFilter.frequency.value = 5000;

        const crackEnv = this.ctx.createGain();
        crackEnv.gain.setValueAtTime(0.3, t);
        crackEnv.gain.exponentialRampToValueAtTime(0.01, t + 0.05);

        crack.connect(crackFilter); crackFilter.connect(crackEnv);
        crackEnv.connect(this.masterGain);
        crack.start(t);
    }
}
