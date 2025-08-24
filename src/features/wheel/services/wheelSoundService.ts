/**
 * Çark ses efektleri servisi
 * Oyun içi ses efektlerini yönetir
 */
export class WheelSoundService {
  private static audioContext: AudioContext | null = null;

  /**
   * AudioContext'i başlat
   */
  private static async getAudioContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    
    return this.audioContext;
  }

  /**
   * Çark dönüş sesi çal
   */
  static async playSpinSound(): Promise<void> {
    try {
      const audioContext = await this.getAudioContext();
      
      this.createSpinSound(audioContext);
      this.createTickSounds(audioContext);
      
      console.log('🔊 Çark sesi çalınıyor...');
    } catch (error) {
      console.log('🔇 Ses çalma hatası:', error);
    }
  }

  /**
   * Ana çark dönüş sesini oluştur
   */
  private static createSpinSound(audioContext: AudioContext): void {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filterNode = audioContext.createBiquadFilter();
    
    oscillator.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Sürtünme sesine benzer beyaz gürültü
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(80, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 3);
    
    // Filtre ile ses karakterini ayarla
    filterNode.type = 'lowpass';
    filterNode.frequency.setValueAtTime(1000, audioContext.currentTime);
    filterNode.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 3);
    
    // Ses seviyesi - başta yüksek, sonra azalan
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 3);
  }

  /**
   * Çark segment tık seslerini oluştur
   */
  private static createTickSounds(audioContext: AudioContext): void {
    for (let i = 0; i < 12; i++) {
      setTimeout(() => {
        try {
          const tickOsc = audioContext.createOscillator();
          const tickGain = audioContext.createGain();
          
          tickOsc.connect(tickGain);
          tickGain.connect(audioContext.destination);
          
          tickOsc.type = 'square';
          tickOsc.frequency.value = 600 + Math.random() * 200;
          
          tickGain.gain.setValueAtTime(0.15, audioContext.currentTime);
          tickGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
          
          tickOsc.start(audioContext.currentTime);
          tickOsc.stop(audioContext.currentTime + 0.1);
        } catch (e) {
          // Ses bitti, devam et
        }
      }, i * 250); // Her 250ms'de bir tık
    }
  }

  /**
   * Kazanan ses efekti çal
   */
  static async playWinnerSound(): Promise<void> {
    try {
      const audioContext = await this.getAudioContext();
      
      // Zafer melodisi çal
      this.playVictoryMelody(audioContext);
      
      // Parlama efekti ekle
      setTimeout(() => this.playSparkleEffect(audioContext), 200);
      
      console.log('🎉 Kazanan sesi çalınıyor...');
    } catch (error) {
      console.log('🔇 Kazanan ses hatası:', error);
    }
  }

  /**
   * Zafer melodisini çal
   */
  private static playVictoryMelody(audioContext: AudioContext): void {
    const playNote = (frequency: number, startTime: number, duration: number = 0.3, volume: number = 0.3) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    // Zafer melodisi: C-E-G-C (Do-Mi-Sol-Do yüksek)
    const currentTime = audioContext.currentTime;
    playNote(523.25, currentTime, 0.2, 0.4); // C5
    playNote(659.25, currentTime + 0.15, 0.2, 0.4); // E5
    playNote(783.99, currentTime + 0.3, 0.2, 0.4); // G5
    playNote(1046.5, currentTime + 0.45, 0.5, 0.5); // C6 (uzun)
  }

  /**
   * Parlama efekti ses çal
   */
  private static playSparkleEffect(audioContext: AudioContext): void {
    try {
      const sparkleOsc = audioContext.createOscillator();
      const sparkleGain = audioContext.createGain();
      
      sparkleOsc.connect(sparkleGain);
      sparkleGain.connect(audioContext.destination);
      
      sparkleOsc.type = 'sine';
      sparkleOsc.frequency.setValueAtTime(1200, audioContext.currentTime);
      sparkleOsc.frequency.exponentialRampToValueAtTime(2000, audioContext.currentTime + 0.3);
      
      sparkleGain.gain.setValueAtTime(0.2, audioContext.currentTime);
      sparkleGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
      
      sparkleOsc.start(audioContext.currentTime);
      sparkleOsc.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      // Sparkle ses bitti
    }
  }

  /**
   * AudioContext'i temizle
   */
  static cleanup(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
