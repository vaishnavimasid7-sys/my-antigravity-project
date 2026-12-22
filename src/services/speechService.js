// Speech Service: Web Speech API wrapper for STT (Speech-to-Text) and TTS (Text-to-Speech)

class SpeechService {
  constructor() {
    this.recognition = null;
    this.synthesis = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.isListening = false;
    this.isSpeaking = false;
    this.currentUtterance = null;
    this.voices = [];
    this.audioContext = null;
    this.analyser = null;
    this.microphoneStream = null;
    this.frequencyData = new Uint8Array(32);
    this.onResultCallback = null;
    this.onInterimCallback = null;
    this.onEndCallback = null;
    this.onErrorCallback = null;
    this.onSpeakingStateChange = null;
    this.speechRate = 1.0;
    this.selectedVoice = null;
    this.isMuted = false;

    if (typeof window !== 'undefined') {
      this.initSpeechRecognition();
      this.loadVoices();
      if (this.synthesis) {
        this.synthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (interimTranscript && this.onInterimCallback) {
          this.onInterimCallback(interimTranscript);
        }

        if (finalTranscript && this.onResultCallback) {
          this.onResultCallback(finalTranscript.trim());
        }
      };

      this.recognition.onerror = (event) => {
        console.warn('Speech recognition event/error:', event.error);
        if (this.onErrorCallback) {
          this.onErrorCallback(event.error);
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onEndCallback) {
          this.onEndCallback();
        }
      };
    }
  }

  loadVoices() {
    if (!this.synthesis) return;
    this.voices = this.synthesis.getVoices() || [];
  }

  getBestVoiceForTutor(tutor) {
    if (!this.voices.length) this.loadVoices();
    const config = tutor.voiceConfig || {};
    const lang = config.lang || 'en-US';
    const preferred = config.preferredVoices || [];

    // Search by preferred name match
    for (const name of preferred) {
      const match = this.voices.find(v => v.name.toLowerCase().includes(name.toLowerCase()));
      if (match) return match;
    }

    // Search by language match
    const langMatch = this.voices.find(v => v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
    if (langMatch) return langMatch;

    // Fallback to any English voice
    const anyEnglish = this.voices.find(v => v.lang.toLowerCase().includes('en'));
    return anyEnglish || this.voices[0] || null;
  }

  startListening({ onResult, onInterim, onError, onEnd, lang = 'en-US' }) {
    this.onResultCallback = onResult;
    this.onInterimCallback = onInterim;
    this.onErrorCallback = onError;
    this.onEndCallback = onEnd;

    // Stop speaking if currently active so mic doesn't catch own voice
    this.stopSpeaking();

    if (!this.recognition) {
      this.initSpeechRecognition();
    }

    if (!this.recognition) {
      if (onError) onError('Speech recognition not supported in this browser. Please use Chrome/Edge or type your response.');
      return false;
    }

    try {
      this.recognition.lang = lang;
      this.recognition.start();
      this.isListening = true;
      return true;
    } catch (e) {
      // If already started, ignore error
      if (e.name !== 'InvalidStateError') {
        console.warn('Start listening error:', e);
      }
      return false;
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.warn('Error stopping recognition:', e);
      }
      this.isListening = false;
    }
  }

  speak(text, tutor = {}, onEnd = null) {
    if (this.isMuted || !this.synthesis) {
      if (onEnd) onEnd();
      return;
    }

    this.stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = this.getBestVoiceForTutor(tutor);
    if (voice) {
      utterance.voice = voice;
    }

    const config = tutor.voiceConfig || {};
    utterance.pitch = config.pitch || 1.0;
    utterance.rate = (config.rate || 1.0) * this.speechRate;
    utterance.lang = config.lang || 'en-US';

    this.isSpeaking = true;
    this.currentUtterance = utterance;

    if (this.onSpeakingStateChange) {
      this.onSpeakingStateChange(true);
    }

    utterance.onend = () => {
      this.isSpeaking = false;
      this.currentUtterance = null;
      if (this.onSpeakingStateChange) {
        this.onSpeakingStateChange(false);
      }
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      this.isSpeaking = false;
      this.currentUtterance = null;
      if (this.onSpeakingStateChange) {
        this.onSpeakingStateChange(false);
      }
      if (onEnd) onEnd();
    };

    this.synthesis.speak(utterance);
  }

  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
      if (this.onSpeakingStateChange) {
        this.onSpeakingStateChange(false);
      }
    }
  }

  setSpeechRate(rate) {
    this.speechRate = rate;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopSpeaking();
    }
    return this.isMuted;
  }

  // Audio meter for live frequency bars visualizer
  async initAudioVisualizer(onFrequencyData) {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      this.microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(this.microphoneStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 64;
      source.connect(this.analyser);

      const updateMeter = () => {
        if (!this.analyser) return;
        this.analyser.getByteFrequencyData(this.frequencyData);
        if (onFrequencyData) {
          onFrequencyData(this.frequencyData);
        }
        if (this.microphoneStream && this.microphoneStream.active) {
          requestAnimationFrame(updateMeter);
        }
      };
      updateMeter();
    } catch (e) {
      console.warn('Microphone stream access for visualizer:', e.message);
    }
  }

  stopAudioVisualizer() {
    if (this.microphoneStream) {
      this.microphoneStream.getTracks().forEach(track => track.stop());
      this.microphoneStream = null;
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
  }
}

export const speechService = new SpeechService();
