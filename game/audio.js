// All voices are synthesized on a user gesture, including filtered tyre noise.
export class MotorAudio{
  enabled=true;
  start(){
    if(this.ctx){this.ctx.resume();return;}
    this.ctx=new AudioContext();const c=this.ctx;
    this.master=c.createGain();this.master.gain.value=this.enabled?.22:0;this.master.connect(c.destination);
    this.motor=c.createOscillator();this.motor.type='sawtooth';
    this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=240;
    this.volume=c.createGain();this.volume.gain.value=0;
    this.motor.connect(this.filter).connect(this.volume).connect(this.master);this.motor.start();
    const data=c.createBuffer(1,c.sampleRate,c.sampleRate),buffer=data.getChannelData(0);
    let seed=92381;
    for(let k=0;k<buffer.length;k++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;buffer[k]=seed/2147483648-1;}
    const noise=c.createBufferSource(),band=this.noiseBand=c.createBiquadFilter();noise.buffer=data;noise.loop=true;band.type='bandpass';band.frequency.value=1540;
    this.hiss=c.createGain();this.hiss.gain.value=0;noise.connect(band).connect(this.hiss).connect(this.master);const splash=c.createBiquadFilter();splash.type='highpass';splash.frequency.value=2380;
    this.splash=c.createGain();this.splash.gain.value=0;noise.connect(splash).connect(this.splash).connect(this.master);
    noise.start();
  }
  update(car,active,wet=false){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    this.motor.frequency.setTargetAtTime(40+car.speed*.21+(car.speed%66)*.85,t,.055);
    this.volume.gain.setTargetAtTime(active?.12:0,t,.08);
    this.noiseBand.frequency.setTargetAtTime(1540-880*car.kerb+650*Math.abs(car.yaw),t,.05);
    const kerbPulse=car.kerb*(.58+.42*Math.sin(car.s*.51));
    this.hiss.gain.setTargetAtTime(active?Math.min(.24,car.slip*.09+Math.abs(car.yaw)*.28+kerbPulse*.17):0,t,.035);
    this.splash.gain.setTargetAtTime(active&&wet?Math.min(.13,.018+car.speed*.00022+Math.abs(car.yaw)*.045):0,t,.11);
  }
  cue(kind){
    if(!this.ctx||!this.enabled)return;
    const notes=kind==='finish'?[[392,0,.23],[523,.12,.24],[659,.25,.35],[784,.24,.34]]:
      kind==='apex'?[[784,0,.17],[1175,.025,.24]]:[[587,0,.12],[880,.063,.15]];
    const c=this.ctx;
    for(const [frequency,delay,length] of notes){
      const start=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
      o.type=kind==='finish'?'triangle':'sine';o.frequency.value=frequency;
      g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(.19,start+.012);
      g.gain.exponentialRampToValueAtTime(.001,start+length);
      o.connect(g).connect(this.master);o.start(start);o.stop(start+length+.01);
    }
  }
  ping(high){
    if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();
    o.frequency.value=high?920:480;o.connect(g).connect(this.master);g.gain.setValueAtTime(.22,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.22);o.start();o.stop(c.currentTime+.23);
  }
  mute(){this.enabled=!this.enabled;if(this.master)this.master.gain.value=this.enabled?.22:0;return this.enabled;}
}
