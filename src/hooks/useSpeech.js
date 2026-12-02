import { useCallback, useEffect, useRef, useState } from 'react'

export function useSpeech() {
  const [supported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window)
  const [voices, setVoices] = useState([])
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('')
  const [rate, setRate] = useState(1.25)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentId, setCurrentId] = useState(null)
  const [currentLabel, setCurrentLabel] = useState('')
  const onEndCallbackRef = useRef(null)

  useEffect(() => {
    if (!supported) return
    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices()
      const ptVoices = all.filter((v) => v.lang.toLowerCase().startsWith('pt'))
      const list = ptVoices.length ? ptVoices : all
      setVoices(list)
      if (!selectedVoiceURI && list.length) {
        const ptBr = list.find((v) => v.lang.toLowerCase() === 'pt-br') || list[0]
        setSelectedVoiceURI(ptBr.voiceURI)
      }
    }
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
    return () => {
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [supported, selectedVoiceURI])

  const stop = useCallback(() => {
    if (!supported) return
    onEndCallbackRef.current = null
    window.speechSynthesis.cancel()
    setIsPlaying(false)
    setIsPaused(false)
    setCurrentId(null)
    setCurrentLabel('')
  }, [supported])

  const speak = useCallback(
    ({ id, label, text, onEnd }) => {
      if (!supported || !text) return
      window.speechSynthesis.cancel()
      onEndCallbackRef.current = onEnd || null

      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = 'pt-BR'
      utter.rate = rate
      const voice = voices.find((v) => v.voiceURI === selectedVoiceURI)
      if (voice) utter.voice = voice

      utter.onstart = () => {
        setIsPlaying(true)
        setIsPaused(false)
        setCurrentId(id)
        setCurrentLabel(label)
      }
      utter.onend = () => {
        setIsPlaying(false)
        setIsPaused(false)
        const cb = onEndCallbackRef.current
        onEndCallbackRef.current = null
        if (cb) cb()
      }
      utter.onerror = () => {
        setIsPlaying(false)
        setIsPaused(false)
      }

      window.speechSynthesis.speak(utter)
    },
    [supported, rate, voices, selectedVoiceURI],
  )

  const togglePause = useCallback(() => {
    if (!supported || !isPlaying) return
    if (isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
    } else {
      window.speechSynthesis.pause()
      setIsPaused(true)
    }
  }, [supported, isPlaying, isPaused])

  return {
    supported,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    isPlaying,
    isPaused,
    currentId,
    currentLabel,
    speak,
    stop,
    togglePause,
  }
}
